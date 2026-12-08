import assert from 'node:assert/strict';
import {isAIUnavailable,localDakwahDraft,localKajianPoster,withAIAvailabilityFallback} from '../worker/src/capacity-fallback';
import {VisionRejectedError} from '../worker/src/vision-workflow';

for(const message of ['HTTP 429 quota exceeded','HTTP 503 high demand','4006: you have used up your daily free allocation of 10,000 neurons','request timed out after 90s'])assert.ok(isAIUnavailable(new Error(message)),message);
for(const message of ['Rendered HTML omitted title','Komposisi referensi belum dapat dipertahankan','Unsafe markup','HTTP 401 invalid API key'])assert.equal(isAIUnavailable(new Error(message)),false,message);
assert.equal(isAIUnavailable(new VisionRejectedError('Missing visible text HTTP 429 quota exceeded')),false);
assert.equal(isAIUnavailable(new Error('The headline moved to 429 pixels')),false);
let fallbacks=0;
assert.deepEqual(await withAIAvailabilityFallback(async()=>7,async()=>{fallbacks++;return 8;}),{value:7,fallback:false});
assert.deepEqual(await withAIAvailabilityFallback(async()=>{throw new Error('HTTP 429');},async()=>{fallbacks++;return 8;}),{value:8,fallback:true});
await assert.rejects(withAIAvailabilityFallback(async()=>{throw new Error('Unsafe markup');},async()=>{fallbacks++;return 0;}),/Unsafe/);
assert.equal(fallbacks,1,'Validation and review rejection must never silently enter capacity fallback');
const draft=localDakwahDraft('Menjaga Hati\n\nRaw wording supplied by the user.');
assert.equal(draft.slides[0]!.headline,'Menjaga Hati');
assert.equal(draft.slides[0]!.body,'Raw wording supplied by the user.');
assert.ok(draft.slides.every(s=>!s.citation&&!s.arabic),'No invented attribution or scripture when the writer is unavailable');
const topicOnly=localDakwahDraft('Topik tanpa isi lengkap');
assert.equal(topicOnly.caption_ig,'','A bare topic must not be presented as a generated caption');
assert.equal(topicOnly.captionOrigin,'unavailable');
assert.throws(()=>localDakwahDraft('https://example.test/article'),/isi|teks|link/i);
const poster=localKajianPoster('Tema: Menjaga Hati\nPemateri: Ustadz Contoh\nTanggal: 8 Desember 2026\nWaktu: Ba’da Maghrib\nTempat: Masjid Contoh\nAlamat: Bekasi\nKontak: 0812345678\nBank: BSI\nRekening: 12345\nAtas nama: Panitia');
assert.equal(poster.title,'Menjaga Hati');
assert.equal(poster.speaker,'Ustadz Contoh');
assert.equal(poster.date,'8 Desember 2026');
assert.equal(poster.infaq?.account,'12345');
assert.equal(poster.infaq?.holder,'Panitia');
assert.equal(poster.speakerHonorific,undefined);
assert.throws(()=>localKajianPoster('Kajian besok sore'),/Judul|Tema|Pemateri|Tanggal/);
assert.throws(()=>localKajianPoster('Tema: A\nTema: B'),/ganda|berbeda/i);
console.log('AI capacity fallback checks passed.');

// Exercise the real job pipeline with provider outages and mocked delivery/render transports.
const {default:puppeteer}=await import('../worker/node_modules/@cloudflare/puppeteer/lib/esm/puppeteer/puppeteer-cloudflare.js');
const {runJob}=await import('../worker/src/pipeline');
const {readFile,mkdir,writeFile}=await import('node:fs/promises');
const {mimeOf}=await import('../worker/src/env');
const originalFetch=globalThis.fetch,originalLaunch=puppeteer.launch;
let aiCalls=0;
const renderedHtml:string[]=[];
const sent:string[]=[];
const statuses:string[]=[];
const responses:unknown[]=[];
(puppeteer as any).launch=async()=>({newPage:async()=>({
  setViewport:async()=>{},setContent:async(html:string)=>{renderedHtml.push(html);},
  evaluate:async(script:string)=>script.includes('const issues=[]')?[]:false,
  $:async()=>({screenshot:async()=>new Uint8Array([137,80,78,71])}),
}),close:async()=>{}});
globalThis.fetch=async(url,init)=>{
  const target=String(url);
  if(target.includes('generativelanguage.googleapis.com')){
    if(responses.length)return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(responses.shift())}]}}]});
    return Response.json({error:{message:'Quota exceeded'}},{status:429});
  }
  assert.ok(target.startsWith('https://api.telegram.org/bottest/'),'Unexpected outbound request: '+target);
  if(init?.body instanceof FormData){
    const file=init.body.get('document') as File|null;
    if(file?.name.endsWith('.png'))sent.push(file.name);
  }else if(typeof init?.body==='string')statuses.push(JSON.parse(init.body).text||'');
  return Response.json({ok:true,result:target.endsWith('/sendMediaGroup')?[{message_id:1},{message_id:2},{message_id:3}]:{message_id:1}});
};
const env={GEMINI_API_KEY:'test-key',TELEGRAM_BOT_TOKEN:'test',AI_MODEL:'capacity-test',AI_FALLBACK_MODEL:'capacity-test',VISION_MODEL:'capacity-test',
  AI:{run:async()=>{aiCalls++;throw new Error('4006: used up your daily free allocation');}},
  ASSETS:{fetch:async(req:Request)=>{
    const path=new URL(req.url).pathname;
    return new Response(await readFile(new URL('../worker/public'+path,import.meta.url)),{headers:{'content-type':mimeOf(path)}});
  }},
} as any;
const job=(kind:'topic'|'kajian',text:string)=>({id:'capacity-123',chatId:1,kind,text,style:'wood-sign' as const,kajianStyle:'mist-serif' as const,format:'single' as const,count:0,messageId:1,status:'queued' as const,createdAt:0,updatedAt:0});
try{
  const dakwah=job('topic','Menjaga Hati\n\nKalimat asli dari pengguna.');
  let state:any={...dakwah};
  await runJob(env,dakwah,async patch=>(state={...state,...patch}));
  assert.equal(state.status,'done',state.error);
  assert.match(renderedHtml.at(-1)!,/Kalimat asli dari pengguna/);
  assert.equal(sent.length,1,'Dakwah still reaches image delivery when text AI is rate limited');
  assert.equal(aiCalls,0,'Offline route must skip image inference');
  assert.ok(statuses.some(text=>text.includes('Mode cadangan')));
  await mkdir('preview/capacity',{recursive:true});
  await writeFile('preview/capacity/dakwah.html',renderedHtml.at(-1)!);

  const kajian=job('kajian','Tema: Menjaga Hati\nPemateri: Ustadz Contoh\nTanggal: 8 Desember 2026\nWaktu: Ba’da Maghrib\nTempat: Masjid Contoh');
  state={...kajian};
  await runJob(env,kajian,async patch=>(state={...state,...patch}));
  assert.equal(state.status,'done',state.error);
  assert.equal(state.renderTemplate,'local-kajian');
  assert.equal(sent.length,2,'Kajian still reaches image delivery when text AI is rate limited');
  assert.match(renderedHtml.at(-1)!,/Ustadz Contoh/);
  assert.equal(aiCalls,0);
  await writeFile('preview/capacity/kajian.html',renderedHtml.at(-1)!);

  const reused={...job('topic','unused'),reuseDraft:true,draft,notes:[]};
  state={...reused};
  await runJob(env,reused,async patch=>(state={...state,...patch}));
  assert.equal(state.status,'done',state.error);
  assert.equal(sent.length,3,'Existing draft survives an unavailable Vision service');
  assert.equal(aiCalls,0);

  env.GEMINI_API_KEY='test-image-key';
  responses.push(JSON.parse(await readFile('test/fixtures/kajian-vision-composition.json','utf8')),
    {bgPrompt:'Text-free scenery',googleFonts:[],lightMode:true,css:'.dv-slide{color:white}',slidesHtml:['{{BG_LAYER}}{{HEADER_BRAND}}<h1>Menjaga Hati</h1><p>Raw wording supplied by the user.</p>{{FOOTER_SOCIAL}}']});
  state={...reused};
  await runJob(env,reused,async patch=>(state={...state,...patch}));
  assert.equal(state.status,'done',state.error);
  assert.equal(state.renderTemplate,'local-sepia');
  assert.equal(sent.length,4,'Image inference quota falls back to local assets after a valid Vision design');
  assert.equal(aiCalls,2,'Only the bounded image model chain is attempted before switching to local rendering');
  const reported={...reused,draft:{...draft,format:'carousel' as const,slides:[
    {role:'cover' as const,headline:'YANG DISIBUKKAN',accent:'Dunia',body:'Teks contoh untuk mereproduksi masalah layout.',citation:{type:'kitab' as const,ref:'Referensi contoh pengujian',status:'Mutiara Salaf'}},
    {role:'quote' as const,headline:'Catatan Pengujian',body:'Contoh isi yang harus tetap terlihat.',citation:{type:'kitab' as const,ref:'Sumber contoh pengujian',status:'Mutiara Salaf'}},
    {role:'cta' as const,headline:'Ajakan penutup dari draft',body:'Teks penutup pada draft'},
  ]}};
  state={...reported};
  await runJob(env,reported,async patch=>(state={...state,...patch}));
  assert.equal(state.status,'done',state.error);
  await writeFile('preview/capacity/reported-clipping.html',renderedHtml.at(-1)!);
  const bareTopic=job('topic','Topik tanpa isi lengkap');
  state={...bareTopic};
  const before=statuses.length;
  await runJob(env,bareTopic,async patch=>(state={...state,...patch}));
  assert.equal(state.status,'done',state.error);
  assert.equal(state.draft.captionOrigin,'unavailable');
  assert.ok(statuses.slice(before).some(text=>text.includes('Caption belum tersedia')));
  assert.ok(!statuses.slice(before).some(text=>text.startsWith('Instagram caption')),'No title-only fake caption message');
  assert.ok(statuses.slice(before).some(text=>text.includes('1 key terdaftar')),'Show the actual runtime key count in fallback status');
  assert.ok(!renderedHtml.at(-1)!.includes('s-mist'),'Retired Mist must not be used by the fallback');
  console.log('Capacity outage pipeline checks passed; all Telegram and browser calls were mocked.');
}finally{globalThis.fetch=originalFetch;(puppeteer as any).launch=originalLaunch;}
