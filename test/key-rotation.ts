import assert from 'node:assert/strict';
import {parseApiKeys,configuredGeminiKeys,geminiKeyPoolStatus,sendWithRotation,draftCarousel} from '../worker/src/gemini';
import type {Env} from '../worker/src/env';

assert.deepEqual(parseApiKeys('["a","a","b"]'),['a','b']);
const mergedEnv={GEMINI_API_KEY:'["old-a","old-b"]',GEMINI_API_KEYS_EXTRA:'["old-b","new-a","new-b"]'} as Env;
assert.deepEqual(configuredGeminiKeys(mergedEnv),['old-a','old-b','new-a','new-b']);
assert.equal(geminiKeyPoolStatus(mergedEnv).configuredKeys,4);
const originalFetch=globalThis.fetch,originalNow=Date.now;
let now=100_000,calls=0;
Date.now=()=>now;
const env=(keys:string[])=>({GEMINI_API_KEY:JSON.stringify(keys)}) as Env;
const success=()=>Response.json({candidates:[{content:{parts:[{text:'{}'}]}}]});
try{
  globalThis.fetch=async()=>{calls++;return calls<=7?Response.json({error:{message:'Quota exceeded'}},{status:429}):success();};
  assert.equal((await sendWithRotation('pool',env(Array.from({length:8},(_,i)=>'key'+i)),{})).res.status,200);
  assert.equal(calls,8,'A healthy key beyond the first six must be reachable');

  const used:string[]=[];
  globalThis.fetch=async(_url,init)=>{
    const key=new Headers(init?.headers).get('x-goog-api-key')!;used.push(key);
    return key==='extra-valid'?success():Response.json({error:{message:'Quota exceeded'}},{status:429});
  };
  assert.equal((await sendWithRotation('supplemental-pool',{GEMINI_API_KEY:'base-exhausted',GEMINI_API_KEYS_EXTRA:'extra-valid'} as Env,{})).res.status,200);
  assert.ok(used.includes('extra-valid'),'The transport actually uses supplemental keys after the original pool');

  const {JobDO}=await import('../worker/src/session');
  let isolatedRequests=0,inGeminiInvocation=false;
  const isolatedEnv={...env(Array.from({length:16},(_,i)=>'isolated-'+i))} as Env;
  isolatedEnv.JOBS={idFromName:(name:string)=>name,get:()=>({fetch:async(url:string,init:RequestInit)=>{
    isolatedRequests++;
    assert.ok(!/"isolated-\d+"/.test(String(init.body)),'Internal requests carry key slots, never API key values');
    inGeminiInvocation=true;
    try{return await new JobDO({} as any,isolatedEnv).fetch(new Request(url,init));}
    finally{inGeminiInvocation=false;}
  }})} as unknown as Env['JOBS'];
  let isolatedExternal=0;
  globalThis.fetch=async(_url,init)=>{
    assert.ok(inGeminiInvocation,'Key retries must run in a separate Durable Object invocation, leaving the job request budget for rendering and Telegram');
    isolatedExternal++;
    return new Headers(init?.headers).get('x-goog-api-key')==='isolated-15'?success():Response.json({error:{message:'Quota exceeded'}},{status:429});
  };
  assert.equal((await sendWithRotation('isolated-model',isolatedEnv,{})).res.status,200);
  assert.equal(isolatedRequests,isolatedExternal);
  assert.ok(isolatedRequests>0);
  globalThis.fetch=async()=>{throw new Error('An invalid key slot must not reach Google');};
  const badSlot=await new JobDO({} as any,isolatedEnv).fetch(new Request('https://do/gemini_request',{method:'POST',body:JSON.stringify({op:'gemini_request',model:'test',keySlot:99})}));
  assert.equal(badSlot.status,400);
  globalThis.fetch=async(_url,init)=>new Promise((_resolve,reject)=>init?.signal?.addEventListener('abort',()=>reject(new DOMException('Aborted','AbortError')),{once:true}));
  const timedOut=await new JobDO({} as any,isolatedEnv).fetch(new Request('https://do/gemini_request',{method:'POST',body:JSON.stringify({op:'gemini_request',model:'test',keySlot:0,timeoutMs:1})}));
  assert.equal(timedOut.status,504,'The isolated request must retain a bounded upstream deadline');

  calls=0;
  globalThis.fetch=async(_url,init)=>{
    calls++;
    return JSON.parse(String(init?.body)).tools?Response.json({error:{message:'Quota exceeded'}},{status:429}):success();
  };
  const capabilityEnv=env(['search-quota-key']);
  await sendWithRotation('capabilities',capabilityEnv,{tools:[{googleSearch:{}}]});
  assert.equal((await sendWithRotation('capabilities',capabilityEnv,{})).res.status,200,'A Search quota must not disable text generation on the same key and model');

  calls=0;
  globalThis.fetch=async(_url,init)=>{
    calls++;
    if(JSON.parse(String(init?.body)).tools)return Response.json({error:{message:'Quota exceeded'}},{status:429});
    return Response.json({candidates:[{content:{parts:[{text:JSON.stringify({topic:'Example topic',format:'single',slides:[{role:'cover',headline:'Example headline'}],caption_ig:'A complete caption with useful text beyond the title.',caption_tiktok:'A useful caption.',hashtags:[]})}]}}]});
  };
  const withoutSearch=await draftCarousel({...env(['grounding-only-limit']),AI_MODEL:'search-limited-model',AI_FALLBACK_MODEL:'search-limited-model'},{kind:'topic',text:'Example topic',style:'sepia',format:'single',count:1});
  assert.equal(calls,2,'Search quota must retry the same model without Search before falling back locally');
  assert.equal(withoutSearch.webSearchUsed,false);
  assert.ok(withoutSearch.caption_ig.length>withoutSearch.topic.length);
  calls=0;
  globalThis.fetch=async(_url,init)=>{calls++;assert.ok(JSON.parse(String(init?.body)).tools,'Link jobs must not pretend to read a source without URL context');return Response.json({error:{message:'Quota exceeded'}},{status:429});};
  await assert.rejects(draftCarousel({...env(['link-context-key']),AI_MODEL:'link-context-model',AI_FALLBACK_MODEL:'link-context-model'},{kind:'link',text:'https://example.test/article',style:'sepia',format:'single',count:1}),/429/);
  assert.equal(calls,1);

  calls=0;
  globalThis.fetch=async()=>{calls++;return Response.json({error:{message:'Quota exceeded'}},{status:429,headers:{'retry-after':'120'}});};
  await sendWithRotation('cooling',env(['cooling-key']),{});
  now+=61_000;
  await sendWithRotation('cooling',env(['cooling-key']),{});
  assert.equal(calls,1,'Cooling keys must not be immediately retried');
  globalThis.fetch=async()=>{calls++;return success();};
  assert.equal((await sendWithRotation('different-model',env(['cooling-key']),{})).res.status,200,'A quota for one model must not disable another model');
  assert.equal(calls,2);
  now+=60_000;
  assert.equal((await sendWithRotation('cooling',env(['cooling-key']),{})).res.status,200,'Retry-After expiry restores eligibility');

  calls=0;
  globalThis.fetch=async()=>{calls++;return Response.json({error:{message:'Quota exceeded',details:[{'@type':'type.googleapis.com/google.rpc.RetryInfo',retryDelay:'120s'}]}},{status:429});};
  await sendWithRotation('retry-info',env(['retry-info-key']),{});
  now+=61_000;
  await sendWithRotation('retry-info',env(['retry-info-key']),{});
  assert.equal(calls,1,'Google RetryInfo must be respected');

  calls=0;
  globalThis.fetch=async()=>{calls++;return Response.json({error:{message:'High demand'}},{status:503});};
  await sendWithRotation('overloaded',env(['busy-a','busy-b','busy-c']),{});
  assert.equal(calls,1,'Model overload should switch models, not retry every key with sleeps');
  await sendWithRotation('overloaded',env(['busy-a','busy-b','busy-c']),{});
  assert.equal(calls,1,'A short model cooldown prevents repeating the same overload');

  calls=0;
  globalThis.fetch=async()=>{calls++;now+=11_000;return Response.json({error:{message:'Quota exceeded'}},{status:429});};
  await sendWithRotation('deadline',env(['budget-a','budget-b','budget-c']),{},10_000);
  assert.equal(calls,1,'Key attempts share a total deadline instead of resetting it for each key');

  calls=0;
  globalThis.fetch=async()=>{calls++;return Response.json({error:{message:'Quota exceeded'}},{status:429});};
  const draftEnv={...env(['draft-a','draft-b']),AI_MODEL:'draft-model',AI_FALLBACK_MODEL:'draft-backup'};
  await assert.rejects(draftCarousel(draftEnv,{kind:'topic',text:'Topic',style:'mist',format:'single',count:1}),/429|quota/i);
  assert.equal(calls,8,'Each model/key is tried once for Search and once for plain text, without duplicate grounded retries');
  const originalTimer=globalThis.setTimeout;
  const delays:number[]=[];
  globalThis.setTimeout=((fn:any,delay?:number,...args:any[])=>{delays.push(Number(delay));return originalTimer(fn,delay,...args);}) as typeof setTimeout;
  try{
    globalThis.fetch=async()=>success();
    await sendWithRotation('default-budget',env(['default-budget-key']),{});
    await sendWithRotation('vision-budget',env(['vision-budget-key']),{},90_000);
    assert.deepEqual(delays,[45_000,45_000],'Both default requests and old Vision overrides must respect the 45-second cap');
  }finally{globalThis.setTimeout=originalTimer;}
  console.log('Key pool, cooldown, overload and total-deadline checks passed.');
}finally{globalThis.fetch=originalFetch;Date.now=originalNow;}
