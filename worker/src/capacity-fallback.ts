import type {ClassicStyleId,Draft,KajianPoster} from './types';
import {VisionRejectedError} from './vision-workflow';

export const LOCAL_DAKWAH_STYLE:ClassicStyleId='sepia';

export function aiFailureLabel(error:unknown):string{
  const message=error instanceof Error?error.message:String(error);
  if(/timed out|timeout/i.test(message))return 'timeout AI';
  if(/503/i.test(message))return 'model AI sedang padat';
  if(/429|quota|cooling down|rate.?limit/i.test(message))return 'kuota/rate limit AI';
  return 'AI sedang tidak tersedia';
}

export function isAIUnavailable(error: unknown): boolean {
  if(error instanceof VisionRejectedError)return false;
  const message=error instanceof Error?error.message:String(error);
  return /\bHTTP\s+(?:429|503)\b|^\s*(?:429|503)\s*$|\b4006\s*:|quota\s+(?:exceeded|exhausted|limit)|exceeded[^.\n]*quota|rate[- ]?limit|used up[^.\n]*allocation|request timed out|request timeout|GEMINI_API_KEY[^.\n]*(?:missing|not configured)/i.test(message);
}

export async function withAIAvailabilityFallback<T>(primary:()=>Promise<T>,fallback:(error:unknown)=>Promise<T>):Promise<{value:T;fallback:boolean}> {
  try {return {value:await primary(),fallback:false};}
  catch(error){if(!isAIUnavailable(error))throw error;return {value:await fallback(error),fallback:true};}
}

export function localDakwahDraft(text: string): Draft {
  const input=text.trim();
  if(!input)throw new Error('Kirim teks untuk poster dakwah.');
  if(/^https?:\/\/\S+$/i.test(input))throw new Error('AI penulis sedang terbatas. Untuk mode cadangan /link, kirim isi teks artikelnya, bukan hanya link.');
  const lines=input.split(/\r?\n/);
  const headline=lines[0]!.length<=100?lines.shift()!:'Catatan Dakwah';
  const body=lines.join('\n').trim()||undefined;
  return {topic:headline,angle:'Teks kiriman pengguna',format:'single',slides:[{role:'cover',headline,body}],caption_ig:body?input:'',caption_tiktok:body?input:'',captionOrigin:body?'user':'unavailable',hashtags:[]};
}

export function localKajianPoster(text: string): KajianPoster {
  const fields:Record<string,string>={};
  const aliases:Record<string,string>={judul:'title',tema:'title',title:'title',topik:'title',pemateri:'speaker',ustadz:'speaker',penceramah:'speaker',speaker:'speaker',tanggal:'date',date:'date',hari:'day','hari/tanggal':'date',waktu:'time',jam:'time',pukul:'time',time:'time',tempat:'venue',lokasi:'venue',masjid:'venue',venue:'venue',alamat:'address',address:'address',kontak:'contact',contact:'contact',wa:'contact','call center':'contact',bank:'bank',rekening:'account','nomor rekening':'account','atas nama':'holder',kategori:'tag',tag:'tag',penyelenggara:'organizer',catatan:'footerNote',kitab:'kitab',subjudul:'subtitle'};
  const remaining:string[]=[];
  for(const line of text.trim().split(/\r?\n/)) {
    if(!line.trim())continue;
    const match=line.match(/^\s*([^:]+?)\s*:\s*(.+)\s*$/);
    const key=match?aliases[match[1]!.trim().toLowerCase()]:undefined;
    if(!key){remaining.push(line);continue;}
    const value=match![2]!.trim();
    if(fields[key]&&fields[key]!==value)throw new Error(`Data ganda berbeda untuk ${match![1]}. Gunakan satu nilai.`);
    fields[key]=value;
  }
  const missing=[['title','Tema'],['speaker','Pemateri'],['date','Tanggal'],['time','Waktu'],['venue','Tempat']].filter(([key])=>!fields[key!]).map(([,name])=>name);
  if(missing.length)throw new Error(`AI teks sedang terbatas. Mode cadangan membutuhkan data berlabel berikut (satu per baris): ${missing.map(name=>`${name}: ...`).join('\n')}`);
  if((fields.bank||fields.holder)&&!fields.account)throw new Error('Tambahkan Rekening: ... untuk data infaq yang diberikan.');
  return {tag:fields.tag||'KAJIAN',title:fields.title!,speaker:fields.speaker!,date:fields.day?`${fields.day}, ${fields.date}`:fields.date!,time:fields.time!,venue:fields.venue!,address:fields.address,contact:fields.contact,
    infaq:fields.account?{bank:fields.bank,account:fields.account,holder:fields.holder}:undefined,
    kitab:fields.kitab?{title:fields.kitab}:undefined,subtitle:fields.subtitle,organizer:fields.organizer,
    footerNote:[fields.footerNote,...remaining].filter(Boolean).join('\n')||undefined,
    caption:text.trim(),hashtags:[]};
}
