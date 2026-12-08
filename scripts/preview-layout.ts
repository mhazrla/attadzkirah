import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {KAJIAN_TITLE_FIT_SCRIPT,VISION_INSPECTION_SCRIPT,kajianTitleFit,referenceAnchors} from '../worker/src/vision-inspection';
import type {ReferenceComposition} from '../worker/src/vision-ai';

// Re-render a saved AI design with local photos; no credentials or remote bindings.
const root=new URL('../',import.meta.url);
const out=new URL('preview/layout/',root);
await mkdir(out,{recursive:true});
const composition=JSON.parse(await readFile(new URL('test/fixtures/kajian-vision-composition.json',root),'utf8')) as ReferenceComposition;
let html=await readFile(new URL('test/fixtures/kajian-vision-layout.html',root),'utf8');
const paths=[...new Set(html.match(/\/a\/(?:fonts|brand)\/[\w.-]+/g))];
for(const path of paths) {
  const mime=path.endsWith('.woff2')?'font/woff2':'image/png';
  const bytes=await readFile(new URL(`worker/public/${path.slice(3)}`,root));
  html=html.replaceAll(path,`data:${mime};base64,${bytes.toString('base64')}`);
}
html=html.replace(/<link\b[^>]*fonts\.googleapis\.com[^>]*>/gi,'');
const font=async(path:string)=>(await readFile(new URL(`worker/public/fonts/${path}`,root))).toString('base64');
html=html.replace('</head>',`<style>
@font-face{font-family:'Plus Jakarta Sans';src:url('data:font/woff2;base64,${await font('jakarta.woff2')}');font-weight:200 800;font-display:block}
@font-face{font-family:'Amiri';src:url('data:font/woff2;base64,${await font('amiri-quran.woff2')}');font-weight:400 700;font-display:block}
</style></head>`);
await writeFile(new URL('source.html',out),html);
await writeFile(new URL('fit.js',out),KAJIAN_TITLE_FIT_SCRIPT);
await writeFile(new URL('inspect.js',out),VISION_INSPECTION_SCRIPT);
await writeFile(new URL('spacing.css',out),await readFile(new URL('scripts/kajian-spacing-preview.css',root),'utf8'));
const titles=['Menjaga Hati','Menjaga Hati Saat Diuji','Menjaga Hati dan Lisan Ketika Menghadapi Ujian Kehidupan'];
const cases=titles.map((title,index)=>({
  name:['short','medium','long'][index],title,
  inspection:{selector:'#kajian-poster',
    titleFit:kajianTitleFit(composition),
    anchors:referenceAnchors(composition,{headline:title,speaker:'Pemateri Contoh',time:'Selasa, 8 Desember 2026',venue:'Masjid Jami At-Tadzkirah'}),
    values:[title,'KAJIAN TEMATIK','Pemateri Contoh','Selasa, 8 Desember 2026','Ba’da Maghrib','Masjid Jami At-Tadzkirah','Sindangmulya, Cibarusah, Bekasi','Call Center','0812-1010-0616','Rekening Infaq','BSI','721-936-8687','a.n. Masjid Jami At-Tadzkirah'],
  },
}));
await writeFile(new URL('cases.json',out),JSON.stringify(cases,null,2));
const result=spawnSync('python',[fileURLToPath(new URL('scripts/shot-layout.py',root)),...process.argv.slice(2)],{cwd:fileURLToPath(root),stdio:'inherit'});
if(result.error)throw result.error;
process.exitCode=result.status??1;
