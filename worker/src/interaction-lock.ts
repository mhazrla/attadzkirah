import type {JobState} from './types';

export const INTERACTION_KEY='interaction';
const COMPLETED_KEY='completedInteractions';
export const INTERACTION_LEASE_MS=5*60_000;
const COMPLETED_TTL_MS=24*60*60_000;
export interface InteractionLease {token:string;requestId:string;source?:string;label:string;expiresAt:number}
interface Completed {requestId:string;source?:string;expiresAt:number}
type Claim={ok:true;token:string}|{ok:false;reason:'busy'|'done';label:string};

export async function acquireInteraction(storage:DurableObjectStorage,input:{requestId:string;source?:string;label:string},now=Date.now()):Promise<Claim> {
  return storage.transaction(async tx=>{
    const completed=(await tx.get<Completed[]>(COMPLETED_KEY)??[]).filter(item=>item.expiresAt>now);
    if(completed.some(item=>item.requestId===input.requestId||(input.source&&item.source===input.source))){
      return {ok:false,reason:'done',label:'Pilihan ini sudah diproses. Gunakan tombol pada pesan terbaru.'};
    }
    const current=await tx.get<InteractionLease>(INTERACTION_KEY);
    if(current&&current.expiresAt>now)return {ok:false,reason:'busy',label:current.label};
    const job=await tx.get<JobState>('job');
    if(job&&['queued','drafting','rendering'].includes(job.status)&&now-job.updatedAt<10*60_000){
      return {ok:false,reason:'busy',label:'Poster sedang diproses. Tunggu sampai selesai.'};
    }
    const lease:InteractionLease={...input,token:crypto.randomUUID(),expiresAt:now+INTERACTION_LEASE_MS};
    await tx.put(INTERACTION_KEY,lease);
    return {ok:true,token:lease.token};
  });
}

export async function finishInteraction(storage:DurableObjectStorage,token:string,success:boolean,now=Date.now()):Promise<boolean> {
  return storage.transaction(async tx=>{
    const lease=await tx.get<InteractionLease>(INTERACTION_KEY);
    if(!lease||lease.token!==token)return false;
    if(success){
      const completed=(await tx.get<Completed[]>(COMPLETED_KEY)??[]).filter(item=>item.expiresAt>now);
      completed.push({requestId:lease.requestId,source:lease.source,expiresAt:now+COMPLETED_TTL_MS});
      await tx.put(COMPLETED_KEY,completed.slice(-128));
    }
    await tx.delete(INTERACTION_KEY);
    return true;
  });
}
