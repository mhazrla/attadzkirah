import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { buildMistSerif, buildWoodSign, TEMPLATE_CHECK_SCRIPT } from '../worker/src/poster-templates';
import type { Draft, KajianPoster, Ratio } from '../worker/src/types';
const root = new URL('../worker/public/',import.meta.url);
const asset=async(path:string,mime:string)=>`data:${mime};base64,${(await readFile(new URL(path,root))).toString('base64')}`;
const fonts={arabic:await asset('fonts/amiri-quran.woff2','font/woff2'),latin:await asset('fonts/manrope.woff2','font/woff2'),display:await asset('fonts/lora.woff2','font/woff2'),condensed:await asset('fonts/bebas.woff2','font/woff2'),impact:await asset('fonts/barlow-condensed.woff2','font/woff2'),script:'',brush:'',hand:'',signature:''};
const logos=[await asset('brand/logo-icon.png','image/png')];
const draft:Draft={topic:'Husnuzan',angle:'',format:'carousel',caption_ig:'',caption_tiktok:'',hashtags:[],slides:[
 {role:'cover',headline:'Berbaik sangka kepada Allah',sub:'Harapan yang tumbuh bersama ketaatan'},
 {role:'poin',headline:'Tetap berharap',body:'Kesulitan tidak menutup pintu doa. Teruslah berusaha dan berharap kepada Allah.'},
 {role:'dalil',headline:'Bersama kesulitan ada kemudahan',arabic:'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا',translation:'Maka sesungguhnya beserta kesulitan ada kemudahan.',citation:{type:'quran',ref:'QS. Asy-Syarh: 5'}},
 {role:'quote',headline:'Jaga prasangka',body:'Berbaik sangka kepada Allah mendorong seorang hamba untuk memperbaiki amalnya.'},
 {role:'cta',headline:'At-Tadzkirah TV'}]};
const poster:KajianPoster={tag:'KAJIAN TEMATIK',title:'Bekal Hati Menjemput Pagi',speaker:'Ustadz Ahmad Fauzan, Lc.',speakerHonorific:'حفظه الله',date:'Selasa, 8 Desember 2026',hijriDate:'28 Jumadil Akhir 1448 H',time:"Ba’da Maghrib — selesai",venue:'Masjid Jami At-Tadzkirah',address:'Jl. Raya Utama No. 12, Jakarta',contact:'0812-1010-0616',infaq:{bank:'BSI',account:'721-936-8687',holder:'a.n. Masjid Jami At-Tadzkirah'},social:'@at-tadzkirahtv',caption:'',hashtags:[]};
await mkdir('preview/pilots',{recursive:true});
for(const ratio of ['ig','tiktok'] as Ratio[]) {
 for(const [name,built] of [
 ['wood',buildWoodSign({ratio,fonts,logos,draft,background:await asset('templates/forest-v3.jpg','image/jpeg'),panel:await asset('templates/board-v3.png','image/png'),foreground:await asset('templates/forest-front.png','image/png')})],
 ['overflow-wood',buildWoodSign({ratio,fonts,logos,draft:{...draft,slides:[{role:'dalil',headline:'Dalil',arabic:'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا '.repeat(50)}]},background:await asset('templates/forest-v3.jpg','image/jpeg'),panel:await asset('templates/board-v3.png','image/png')})],
 ['mist',buildMistSerif({ratio,fonts,logos,poster,background:await asset('templates/mist.jpg','image/jpeg')})],
 ['overflow',buildMistSerif({ratio,fonts,logos,poster:{...poster,title:'Judul sangat panjang '.repeat(45)},background:await asset('templates/mist.jpg','image/jpeg')})],
 ['dense',buildMistSerif({ratio,fonts,logos,poster:{...poster,scheduleTag:'TERBUKA UNTUK UMUM',subtitle:'Memperbaiki niat dan amal sehari-hari',kitab:{title:'Riyadhush Shalihin',author:'Imam An-Nawawi'},organizer:'DKM Masjid Jami At-Tadzkirah',footerNote:'Informasi kajian: hubungi panitia'},background:await asset('templates/mist.jpg','image/jpeg')})],
 ] as const) await writeFile(`preview/pilots/${name}-${ratio}.html`,built.html);
}
await writeFile('preview/pilots/check.js',TEMPLATE_CHECK_SCRIPT);
await writeFile('preview/pilots/expected.json',JSON.stringify({wood:draft.slides.map(s=>[s.role==='cta'?'At-Tadzkirah TV':s.headline,s.sub,s.body,s.arabic,s.translation,s.citation?.ref].filter(Boolean)),mist:[poster.title,poster.speaker,poster.date,poster.time,poster.venue,poster.contact,poster.infaq!.account]},null,2));
await writeFile('preview/pilots/index.html',`<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Review poster At-Tadzkirah</title><style>body{font:16px/1.5 system-ui;background:#ededeb;color:#1a2720;margin:0;padding:32px}main{max-width:1100px;margin:auto}section{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;margin:24px 0 48px}figure{margin:0}img{display:block;width:100%;height:auto}a{color:#174a55}figcaption{padding:12px 0;font-weight:600}h1{font-size:30px}h2{margin-top:48px}@media(max-width:600px){body{padding:20px}section{gap:12px}figcaption{font-size:13px}}</style><main><h1>Review poster At-Tadzkirah</h1><p>Perbandingan sebelum dan revisi. Seluruh tulisan tetap dirender sebagai teks asli. Ini contoh data pengujian, bukan pengumuman acara aktual.</p>${['wood','mist'].map(name=>`<h2>${name==='wood'?'Wood Sign':'Mist Serif'}</h2>${['ig','tiktok'].map(ratio=>`<h3>${ratio==='ig'?'Instagram 4:5':'TikTok 9:16'}</h3><section><figure><figcaption>Sebelum</figcaption><a href="../pilots-before-v3/${name}-${ratio}-0.png"><img src="../pilots-before-v3/${name}-${ratio}-0.png" alt="Versi sebelumnya"></a></figure><figure><figcaption>Revisi</figcaption><a href="${name}-${ratio}-0.png"><img src="${name}-${ratio}-0.png" alt="Revisi poster"></a></figure></section>`).join('')}`).join('')}<p><a href="dense-ig-0.png">Kajian dengan detail lengkap</a> · <a href="wood-ig-2.png">Slide dalil Arab</a> · <a href="report.json">Pemeriksaan layout</a> · <a href="contrast.json">Pemeriksaan kontras</a></p></main></html>`);
