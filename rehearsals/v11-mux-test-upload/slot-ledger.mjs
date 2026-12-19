// Draft disposable ledger. The store is only reachable by a trusted server worker.
import {randomUUID} from 'node:crypto';
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const idOk=x=>typeof x==='string'&&uuid.test(x);
const valid=c=>idOk(c?.id)&&idOk(c?.ownerId)&&idOk(c?.fence);
const reasons=new Set(['access-ended','unverified-provider-response','unknown-result']);
const sql={
 issued:"select upload_id as \"uploadId\" from v11_upload_fixture.slots where slot_id=$1 and owner_id=$2 and state='issued'",
 claim:"update v11_upload_fixture.slots set state='claimed',fence=$3 where slot_id=$1 and owner_id=$2 and state='reserved' returning fence",
 complete:"update v11_upload_fixture.slots set state='issued',upload_id=$4,provider_started_at=$5 where slot_id=$1 and owner_id=$2 and fence=$3 and state='claimed' returning slot_id",
 hold:"update v11_upload_fixture.slots set state='held',hold_reason=$4 where slot_id=$1 and owner_id=$2 and fence=$3 and state='claimed' returning slot_id"
};
export function makeSlotLedger({query,nonce=randomUUID}){
 return {
  async readIssued({id,ownerId}){
   if(!idOk(id)||!idOk(ownerId))return null;
   const r=await query(sql.issued,[id,ownerId]);
   return r.rows.length===1?r.rows[0]:null;
  },
  async claim({id,ownerId}){
   if(!idOk(id)||!idOk(ownerId))return null;
   const fence=nonce();
   if(!idOk(fence))throw Error('Invalid fence configuration');
   const r=await query(sql.claim,[id,ownerId,fence]);
   return r.rows.length===1&&r.rows[0].fence===fence?{id,ownerId,fence}:null;
  },
  async complete(c,{uploadId,started}){
   if(!valid(c)||!/^[A-Za-z0-9]{8,128}$/.test(uploadId??'')||!Number.isFinite(started))return false;
   const r=await query(sql.complete,[c.id,c.ownerId,c.fence,uploadId,new Date(started).toISOString()]);
   return r.rows.length===1;
  },
  async hold(c,reason){
   if(!valid(c)||!reasons.has(reason))return false;
   return (await query(sql.hold,[c.id,c.ownerId,c.fence,reason])).rows.length===1;
  }
 };
}
