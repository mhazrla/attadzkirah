import {readFile,mkdir,writeFile,rm} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {analyzeReferenceComposition,describeReferencePlate,reviewReferenceRender,type ReferenceComposition} from '../worker/src/vision-ai';
import {designKajianFromReference} from '../worker/src/gemini';
import {assembleKajianHtml,pickKajianBackground,type KajianVisionDesign} from '../worker/src/kajian';
import {generateReferenceBackground,renderSlides} from '../worker/src/render';
import {runReferenceWorkflow} from '../worker/src/vision-workflow';
import {referenceAnchors,kajianTitleFit} from '../worker/src/vision-inspection';
import type {Env} from '../worker/src/env';
import type {KajianPoster} from '../worker/src/types';

// Explicit integration preview: live AI calls and Browser Rendering, no Telegram calls.
const require=createRequire(new URL('../worker/package.json',import.meta.url));
const {getPlatformProxy}=require('wrangler');
const root=new URL('../worker/public/',import.meta.url);
const out=new URL('../preview/reference-live/',import.meta.url);
await mkdir(out,{recursive:true});
await rm(new URL('accepted.png',out),{force:true});
await rm(new URL('error.json',out),{force:true});
const local=await readFile(new URL('../worker/.dev.vars',import.meta.url),'utf8');
const secrets:Record<string,string>={};
for(const line of local.split(/\r?\n/)) {
  const match=line.match(/^\s*(GEMINI_API_KEY|GEMINI_API_KEYS_EXTRA|AI_MODEL|AI_FALLBACK_MODEL)\s*=\s*(.+)\s*$/);
  if(!match)continue;
  let value=match[2]!.trim();
  if(value.startsWith('"')&&value.endsWith('"'))value=JSON.parse(value);
  else if(value.startsWith("'")&&value.endsWith("'"))value=value.slice(1,-1);
  secrets[match[1]!]=value;
}
if(!secrets.GEMINI_API_KEY)throw new Error('GEMINI_API_KEY is missing from worker/.dev.vars');
const asset=async(path:string,mime:string)=>`data:${mime};base64,${(await readFile(new URL(path,root))).toString('base64')}`;
const fonts={arabic:await asset('fonts/amiri-quran.woff2','font/woff2'),latin:await asset('fonts/jakarta.woff2','font/woff2'),display:await asset('fonts/fraunces.woff2','font/woff2'),condensed:await asset('fonts/bebas.woff2','font/woff2'),impact:await asset('fonts/anton.woff2','font/woff2'),script:await asset('fonts/pinyon.woff2','font/woff2'),brush:await asset('fonts/kaushan.woff2','font/woff2'),hand:await asset('fonts/caveat.woff2','font/woff2'),signature:await asset('fonts/sacramento.woff2','font/woff2')};
const logos=await Promise.all(['logo-icon.png','kajian-logo-3.png','kajian-logo-1.png','kajian-logo-2.png'].map(name=>asset(`brand/${name}`,'image/png')));
const bismillah=await asset('brand/bismillah-kufi.png','image/png');
const reference={base64:(await readFile(new URL('kajian-styles/mist-serif.jpg',root))).toString('base64'),mime:'image/jpeg'};
const poster:KajianPoster={tag:'KAJIAN TEMATIK',title:'Menjaga Hati Saat Diuji',speaker:'Pemateri Contoh',date:'Selasa, 8 Desember 2026',time:'Ba’da Maghrib',venue:'Masjid Jami At-Tadzkirah',address:'Sindangmulya, Cibarusah, Bekasi',contact:'0812-1010-0616',infaq:{bank:'BSI',account:'721-936-8687',holder:'a.n. Masjid Jami At-Tadzkirah'},caption:'Data contoh pengujian, bukan pengumuman acara.',hashtags:[]};
const proxy=await getPlatformProxy({configPath:new URL('wrangler.vision-preview.toml',import.meta.url).pathname.replace(/^\/(\w:)/,'$1'),persist:false,remoteBindings:true});
const env={...proxy.env,...secrets} as Env;
const backgroundVariation=pickKajianBackground();
let attempt=0,plate:{prompt:string;url:string}|undefined,measured:ReferenceComposition;
try {
  const result=await runReferenceWorkflow<ReferenceComposition,KajianVisionDesign>({
    analyze:async()=>{console.log('Analyzing source composition');const value=await analyzeReferenceComposition(env,reference);measured=value;await writeFile(new URL('composition.json',out),JSON.stringify(value,null,2));return value;},
    compose:async(composition,revision)=>{console.log(revision?'Repairing actual render':'Reconstructing composition');return designKajianFromReference(env,poster,reference,'ig',{composition,revision,backgroundVariation});},
    render:async design=>{
      attempt++;
      console.log(`Preparing reference-guided plate and render ${attempt}`);
      if(plate?.prompt!==design.bgPrompt) {
        const bg=await generateReferenceBackground(env,reference,describeReferencePlate(measured),'ig',backgroundVariation);
        if(!bg.dataUrl)throw new Error(`Background: ${bg.error}`);
        plate={prompt:design.bgPrompt,url:bg.dataUrl};
      }
      const built=assembleKajianHtml({poster,design,ratio:'ig',bgDataUrl:plate.url,fonts,partnerLogos:logos,bismillahIcon:bismillah});
      await writeFile(new URL(`attempt-${attempt}.html`,out),built.html);
      const values=[poster.tag,poster.title,poster.speaker,poster.date,poster.time,poster.venue,poster.address!,poster.contact!,...Object.values(poster.infaq!),'Call Center','Rekening Infaq'];
      const rendered=await renderSlides(env,built.html,[built.selector],[{selector:built.selector.id,values,titleFit:kajianTitleFit(measured),anchors:referenceAnchors(measured,{headline:poster.title,speaker:poster.speaker,time:poster.date,venue:poster.venue})}]);
      await writeFile(new URL(`attempt-${attempt}.png`,out),rendered.shots[0]!.bytes);
      return rendered;
    },
    review:async(composition,rendered)=>{console.log(`Reviewing actual render ${attempt}`);return reviewReferenceRender(env,reference,composition,rendered,poster,{backgroundVariation,fitTitle:true});},
    onAttempt:async report=>{await writeFile(new URL(`review-${attempt}.json`,out),JSON.stringify(report,null,2));console.log(`Review ${attempt}: ${JSON.stringify(report)}`);},
  });
  await writeFile(new URL('accepted.png',out),result.rendered.shots[0]!.bytes);
  console.log(`Accepted after ${result.attempts.length} render(s). Files: preview/reference-live`);
} catch(error) {
  const message=error instanceof Error?error.message:String(error);
  await writeFile(new URL('error.json',out),JSON.stringify({error:message,attempts:attempt},null,2));
  console.error(message);process.exitCode=1;
} finally {await proxy.dispose();}
