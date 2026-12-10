import assert from 'node:assert/strict';
import { runReferenceWorkflow, parseVisualReview } from '../worker/src/vision-workflow';
import { generateReferenceBackground } from '../worker/src/render';
import type { Env } from '../worker/src/env';
import { analyzeReferenceComposition, describeReferencePlate, parseComposition, reviewReferenceRender } from '../worker/src/vision-ai';
import { designDakwahFromReference } from '../worker/src/gemini';
import { VISION_INSPECTION_SCRIPT, KAJIAN_TITLE_FIT_SCRIPT, kajianTitleFit, referenceAnchors } from '../worker/src/vision-inspection';
import { mkdir, writeFile } from 'node:fs/promises';
import {assembleDakwahVisionHtml} from '../worker/src/dakwah-vision';

const ok = { matchesComposition:true, matchesTypography:true, readable:true, contentFits:true, issues:[] };
const frame = { name:'ig-01.png', bytes:new Uint8Array([1]) };
const analysis = { summary:'same layout' };
let rendered=0, composed=0;
const repairs: unknown[]=[];
const result=await runReferenceWorkflow({
  analyze:async()=>analysis,
  compose:async(_analysis,revision)=>{composed++;repairs.push(revision);return {version:composed};},
  render:async()=>{rendered++;return {shots:[frame],previews:[frame],issues:[]};},
  review:async()=>[{name:frame.name,...ok,matchesComposition:rendered>1,contentFits:rendered>1,issues:rendered>1?[]:['Title must stay in upper-left quarter']}],
});
assert.equal(result.attempts.length,2);
assert.equal(result.design.version,2);
assert.equal(composed,2);
assert.equal(rendered,2);
assert.match(JSON.stringify(repairs[1]),/upper-left/);

let attempts=0;
await assert.rejects(runReferenceWorkflow({
  analyze:async()=>analysis,compose:async()=>({}),
  render:async()=>({shots:[frame],previews:[frame],issues:['Arabic clipped']}),
  review:async()=>{attempts++;return [{name:frame.name,...ok}];},
}),/komposisi|composition/i);
assert.equal(attempts,3,'A model approval cannot override local clipping; revisions are bounded');

await assert.rejects(runReferenceWorkflow({
  analyze:async()=>analysis,compose:async()=>({}),
  render:async()=>({shots:[frame],previews:[frame],issues:[]}),
  review:async()=>[{name:frame.name,...ok,contentFits:false,issues:['Judul terlalu panjang']}],
}),/panjang|muat/i);

assert.throws(()=>parseVisualReview({frames:[{name:frame.name,...ok,matchesComposition:'true'}]},[frame.name]),/boolean|review/i);
assert.throws(()=>parseVisualReview({frames:[]},[frame.name]),/coverage|frame|review/i);
assert.throws(()=>parseVisualReview({frames:[{name:'wrong',...ok}]},[frame.name]),/coverage|frame|review/i);
assert.throws(()=>parseVisualReview({frames:[{name:frame.name,...ok},{name:frame.name,...ok}]},[frame.name]),/coverage|frame|review/i);
assert.deepEqual(parseVisualReview({frames:[{name:frame.name,...ok,issues:['', '  ']}]},[frame.name])[0]!.issues,[],'Empty issue strings are stripped instead of crashing review');
let imageCalls=0;
const imagePrompts:string[]=[];
const env={AI:{run:async(model:string,input:any)=>{
  imageCalls++;
  assert.match(model,/flux-2/);
  const form=await new Response(input.multipart.body,{headers:{'content-type':input.multipart.contentType}}).formData();
  if(!String(form.get('prompt')).includes('fresh background variation')) assert.ok(form.get('input_image_0') instanceof Blob,'Reference reconstruction receives the actual image');
  else assert.equal(form.get('input_image_0'),null,'Fresh variations must not copy original text pixels');
  assert.match(String(form.get('prompt')),/remove|erase/i);
  imagePrompts.push(String(form.get('prompt')));
  return {image:'iVBORw0KGgoAAA'};
}}} as unknown as Env;
assert.ok((await generateReferenceBackground(env,{base64:'AQID',mime:'image/png'},'Keep the same material scene','ig')).dataUrl);
assert.equal(imageCalls,1);
await generateReferenceBackground(env,{base64:'AQID',mime:'image/png'},'Same spatial layout','ig','Sage dawn garden');
assert.match(imagePrompts[1]!,/Sage dawn garden/);
assert.match(imagePrompts[1]!,/same light\/dark text zones/);

const composition={summary:'Headline upper left, quotation below',aspectRatio:.8,palette:['#202020'],background:'Wood in a forest',negativeSpace:'Upper left open',invariants:['Keep headline anchor'],regions:[{name:'Title',role:'headline',x:8,y:10,width:80,height:30,rotation:-3,zIndex:2,typography:'Condensed bold',fontSizePercent:10,alignment:'left',appearance:'Cream ink'}]};
assert.deepEqual(parseComposition(composition),composition);
const subtitleFirst={...composition,regions:[{...composition.regions[0]!,role:'subtitle',x:10,y:4,width:12,height:4},...composition.regions]};
assert.equal(kajianTitleFit(subtitleFirst).width,80,'Subtitle must never be selected as the main title area');
assert.equal(kajianTitleFit({...composition,regions:[{...composition.regions[0]!,role:'main_heading'}]}).width,80,'Fallback heading role resolves cleanly');
assert.equal(referenceAnchors(subtitleFirst,{headline:'Main title'})[0]!.y,10,'Headline guard must ignore subtitle zones');
const platePlan=describeReferencePlate({...composition,regions:[...composition.regions,{...composition.regions[0]!,role:'illustration',appearance:'Silhouette holding blue flowers',y:56}]});
assert.match(platePlan,/Silhouette holding blue flowers/);
assert.match(platePlan,/top 56%/);
assert.doesNotMatch(platePlan,/Condensed bold|Cream ink/,'Background generation must not receive typography instructions');
assert.throws(()=>parseComposition({...composition,regions:[{...composition.regions[0],x:90}]}),/bounds/);
const design={bgPrompt:'Same scene',googleFonts:[],css:'.dv-slide{color:white}',slidesHtml:['{{BG_LAYER}}{{HEADER_BRAND}}<h1>Headline exact</h1>{{FOOTER_SOCIAL}}']};
const requests:any[]=[];
const outputs=[composition,design,{frames:[{name:frame.name,...ok}]}];
const originalFetch=globalThis.fetch;
globalThis.fetch=async(_url,init)=>{
  requests.push(JSON.parse(String(init!.body)));
  return Response.json({candidates:[{content:{parts:[{thought:true,text:'private reasoning omitted'},{text:JSON.stringify(outputs.shift())}]}}]});
};
try {
  const aiEnv={...env,GEMINI_API_KEY:'test-key',AI_MODEL:'test-model',AI_FALLBACK_MODEL:'test-model'};
  const reference={base64:'AQID',mime:'image/png'};
  const measured=await analyzeReferenceComposition(aiEnv,reference);
  const draft={topic:'Example',angle:'',format:'single' as const,slides:[{role:'cover' as const,headline:'Headline exact'}],caption_ig:'',caption_tiktok:'',hashtags:[]};
  const repaired=await designDakwahFromReference(aiEnv,draft,reference,'ig',{composition:measured,revision:{previous:design,render:{shots:[frame],previews:[frame],issues:[]},feedback:{attempt:1,frames:[{name:frame.name,...ok}],localIssues:[]}}});
  await reviewReferenceRender(aiEnv,reference,measured,{shots:[frame],previews:[frame],issues:[]},draft);
  assert.equal(requests.length,3);
  assert.equal(requests[0].contents[0].parts.filter((p:any)=>p.inlineData).length,1,'Analysis sees original source');
  assert.equal(requests[1].contents[0].parts.filter((p:any)=>p.inlineData).length,2,'Repair sees source AND actual previous render');
  assert.match(JSON.stringify(requests[1]),/REFERENCE COMPOSITION/);
  assert.equal(requests[2].contents[0].parts.filter((p:any)=>p.inlineData).length,2,'Reviewer sees paired images');
  assert.equal(repaired.slidesHtml[0],design.slidesHtml[0]);
} finally {globalThis.fetch=originalFetch;}

new Function(`return (${VISION_INSPECTION_SCRIPT});`);
await mkdir('preview',{recursive:true});
await writeFile('preview/vision-inspection.js',VISION_INSPECTION_SCRIPT);
await writeFile('preview/kajian-title-fit.js',KAJIAN_TITLE_FIT_SCRIPT);
await writeFile('preview/dakwah-type.html',assembleDakwahVisionHtml({draft:{topic:'Menjaga Hati',angle:'',format:'single',slides:[{role:'cover',headline:'Menjaga Hati'}],caption_ig:'',caption_tiktok:'',hashtags:[]},design:{bgPrompt:'Plain',googleFonts:[],css:'.title{position:absolute;left:80px;top:140px;width:900px;font:180px/1.15 sans-serif}.title span{font-size:220px}.copy{position:absolute;left:80px;top:500px;font:64px/1.4 sans-serif}.dv-arab{position:absolute;left:80px;top:700px;font-size:90px}.small{position:absolute;left:80px;top:950px;font-size:24px}.dv-head{position:absolute;top:40px;left:80px}.dv-foot{position:absolute;bottom:40px;left:80px}',slidesHtml:['{{BG_LAYER}}{{HEADER_BRAND}}<h1 class="title">Menjaga <span>Hati</span></h1><p class="copy">Tetap tenang dan bersabar.</p><p class="dv-arab">الحمد لله</p><p class="small">Teks yang sudah proporsional.</p>{{FOOTER_SOCIAL}}']},ratio:'ig',bgDataUrl:'',fonts:{arabic:'',latin:'',display:'',condensed:'',impact:'',script:'',brush:'',hand:'',signature:''},logos:{icon:''}}).html);
console.log('Reference workflow checks passed.');
