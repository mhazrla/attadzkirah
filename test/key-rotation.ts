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
  assert.equal(calls,4,'Exhausted models are not retried across repeated grounding passes');
  const originalTimer=globalThis.setTimeout;
  const delays:number[]=[];
  globalThis.setTimeout=((fn:any,delay?:number,...args:any[])=>{delays.push(Number(delay));return originalTimer(fn,delay,...args);}) as typeof setTimeout;
  try{
    globalThis.fetch=async()=>success();
    await sendWithRotation('default-budget',env(['default-budget-key']),{});
    await sendWithRotation('vision-budget',env(['vision-budget-key']),{},90_000);
    assert.deepEqual(delays,[15_000,15_000],'Both default requests and old Vision overrides must respect the 15-second cap');
  }finally{globalThis.setTimeout=originalTimer;}
  console.log('Key pool, cooldown, overload and total-deadline checks passed.');
}finally{globalThis.fetch=originalFetch;Date.now=originalNow;}
