import assert from 'node:assert/strict';
import {acquireInteraction,finishInteraction,INTERACTION_LEASE_MS} from '../worker/src/interaction-lock';

class Storage {
  values=new Map<string,unknown>();
  queue=Promise.resolve();
  async get<T>(key:string){return structuredClone(this.values.get(key)) as T|undefined;}
  async put(key:string,value:unknown){this.values.set(key,structuredClone(value));}
  async delete(key:string){return this.values.delete(key);}
  async setAlarm(_time:number){}
  async deleteAlarm(){}
  async transaction<T>(fn:(tx:Storage)=>Promise<T>):Promise<T>{
    const previous=this.queue;let release!:()=>void;
    this.queue=new Promise<void>(r=>{release=r;});await previous;
    try{return await fn(this);}finally{release();}
  }
}
const storage=new Storage();
const input={requestId:'callback-1',source:'message-1',label:'Memilih topik'};
const [first,duplicate]=await Promise.all([acquireInteraction(storage as any,input,100),acquireInteraction(storage as any,{...input,requestId:'callback-2'},100)]);
assert.equal(first.ok,true);
assert.equal(duplicate.ok,false,'Concurrent requests must have only one winner');
assert.equal(await finishInteraction(storage as any,'wrong-token',true,200),false);
if(!first.ok)throw new Error('Missing lease');
assert.equal(await finishInteraction(storage as any,first.token,true,200),true);
assert.equal((await acquireInteraction(storage as any,input,300)).ok,false,'Webhook delivery retry must not repeat work');
assert.equal((await acquireInteraction(storage as any,{...input,requestId:'new-click'},300)).ok,false,'Completed source buttons are consumed');
const next=await acquireInteraction(storage as any,{...input,requestId:'retry',source:'message-2'},400);
assert.equal(next.ok,true);
if(!next.ok)throw new Error('Missing retry lease');
await finishInteraction(storage as any,next.token,false,450);
assert.equal((await acquireInteraction(storage as any,{...input,requestId:'retry-new',source:'message-2'},500)).ok,true,'A failed action can be retried');
const expired=await acquireInteraction(storage as any,{...input,requestId:'after-expiry',source:'message-3'},501+INTERACTION_LEASE_MS);
assert.equal(expired.ok,true,'A dead worker must not leave a permanent lock');
assert.equal(await finishInteraction(storage as any,next.token,true,600+INTERACTION_LEASE_MS),false,'Old workers cannot release or complete a newer lease');
const jobStorage=new Storage();
await jobStorage.put('job',{status:'rendering',updatedAt:1000});
const busy=await acquireInteraction(jobStorage as any,input,1000);
assert.equal(busy.ok,false,'Running poster jobs must block new AI actions');

console.log('Interaction lease and duplicate-click checks passed.');

const {default:worker}=await import('../worker/src/index');
const {JobDO}=await import('../worker/src/session');
const {webhookSecretToken}=await import('../worker/src/telegram');
const chats=new Map<string,{storage:Storage;do:InstanceType<typeof JobDO>}>();
const env:any={TELEGRAM_BOT_TOKEN:'test',WEBHOOK_SECRET:'test-secret',GEMINI_API_KEY:'test-key',AI_MODEL:'test-model',AI_FALLBACK_MODEL:'test-model',
  JOBS:{idFromName:(id:string)=>id,get:(id:string)=>({fetch:(url:string,init?:RequestInit)=>chat(id).do.fetch(new Request(url,init))})}};
function chat(id:string){
  if(!chats.has(id)){const storage=new Storage();chats.set(id,{storage,do:new JobDO({storage} as any,env)});}
  return chats.get(id)!;
}
const originalFetch=globalThis.fetch;
let requests=0,sendFailure=false;
let started!:()=>void,release!:()=>void;
const startedAI=new Promise<void>(r=>{started=r;}),releaseAI=new Promise<void>(r=>{release=r;});
const telegram:{method:string;body:any}[]=[];
globalThis.fetch=async(url,init)=>{
  if(String(url).includes('generativelanguage.googleapis.com')){
    requests++;started();await releaseAI;
    return Response.json({candidates:[{content:{parts:[{text:JSON.stringify({topic:'Menjaga hati ketika menghadapi ujian dalam kehidupan sehari-hari'})}]}}]});
  }
  assert.ok(String(url).startsWith('https://api.telegram.org/bottest/'),'Unexpected outbound request');
  const method=String(url).split('/').at(-1)!;
  const body=JSON.parse(String(init?.body));telegram.push({method,body});
  if(method==='sendMessage'&&sendFailure){sendFailure=false;return Response.json({ok:false,description:'simulated send failure'});}
  return Response.json({ok:true,result:{message_id:200+telegram.length}});
};
const click=(id:string,data:string,messageId=44,chatId=1)=>worker.fetch(new Request('https://worker.test/webhook/test-secret',{
  method:'POST',headers:{'content-type':'application/json','x-telegram-bot-api-secret-token':webhookSecretToken(env)},
  body:JSON.stringify({callback_query:{id,data,message:{message_id:messageId,chat:{id:chatId},reply_markup:{inline_keyboard:[[{text:'Random Topic',callback_data:data}]]}}}}),
}),env);
try{
  const denied=await worker.fetch(new Request('https://worker.test/diagnostics/ai'),env);
  assert.equal(denied.status,403,'AI configuration diagnostics require admin authentication');
  const diagnostics=await worker.fetch(new Request('https://worker.test/diagnostics/ai',{headers:{authorization:'Bearer test-secret'}}),env);
  const pool=await diagnostics.json() as {configuredKeys:number};
  assert.equal(pool.configuredKeys,1);
  assert.ok(!JSON.stringify(pool).includes('test-key'),'Diagnostics must never expose key values');
  assert.equal((await worker.fetch(new Request('https://worker.test/diagnostics/job?chatId=1'),env)).status,403);
  const jobDiagnostics=await worker.fetch(new Request('https://worker.test/diagnostics/job?chatId=1',{headers:{authorization:'Bearer test-secret'}}),env);
  assert.equal(jobDiagnostics.status,200,'Authenticated job diagnostics must report current state without running the job');
  assert.equal((await jobDiagnostics.json() as any).job,null);
  assert.equal((await worker.fetch(new Request('https://worker.test/diagnostics/transport',{method:'POST'}),env)).status,403);
  assert.equal((await worker.fetch(new Request('https://worker.test/diagnostics/transport',{headers:{authorization:'Bearer test-secret'}}),env)).status,405);
  const firstClick=click('first','w:top:random');
  await startedAI;
  assert.ok(telegram.some(call=>call.method==='editMessageReplyMarkup'&&call.body.reply_markup.inline_keyboard[0]?.[0]?.callback_data==='ui:busy'),'Loading state is visible before the AI responds');
  await click('spam','w:top:random');
  assert.equal(requests,1,'Rapid double clicks do not multiply AI requests');
  assert.ok(telegram.some(call=>call.method==='answerCallbackQuery'&&call.body.callback_query_id==='spam'&&call.body.text.includes('Sedang')));
  const command=await chat('1').do.fetch(new Request('https://do/start',{method:'POST',body:JSON.stringify({op:'start',kind:'topic',text:'Command race',chatId:1})}));
  assert.equal(command.status,409,'A parallel command cannot bypass the live interaction lease');
  release();
  assert.equal((await firstClick).status,200);
  assert.ok(telegram.some(call=>call.method==='editMessageReplyMarkup'&&call.body.reply_markup.inline_keyboard.length===0),'Completed source keyboard is removed');
  await click('late-click','w:top:random');
  await click('first','w:top:random');
  assert.equal(requests,1,'Old menus and webhook retries remain consumed after completion');
  await click('focus','w:focus:auto',88);
  assert.equal((await chat('1').storage.get<any>('job'))?.status,'queued','The lease owner can hand off to the poster job');
  await click('job-spam','regen',99);
  assert.equal(requests,1);

  sendFailure=true;
  await click('failing','w:top:random',55,2);
  assert.equal(await chat('2').storage.get('interaction'),undefined,'Failure releases the lock');
  assert.ok(telegram.some(call=>call.method==='editMessageReplyMarkup'&&call.body.chat_id===2&&call.body.reply_markup.inline_keyboard[0]?.[0]?.callback_data==='w:top:random'),'Failure restores retry buttons');
  const before=requests;
  await click('retry','w:top:random',55,2);
  assert.equal(requests,before+1,'The same source may be retried after failure');
  console.log('Webhook loading, concurrent click, completed-menu and retry checks passed (all external calls mocked).');
}finally{globalThis.fetch=originalFetch;release();}
