// Draft D1 adapter. A reserved row is provisioned separately, exactly once.
// No web operation can create, reset or re-arm a slot.
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const idOk=x=>typeof x==='string'&&uuid.test(x);
const valid=x=>idOk(x?.id)&&idOk(x?.ownerId)&&idOk(x?.fence);
const upload=/^[A-Za-z0-9]{8,128}$/;
const reasons=new Set(['access-ended','unverified-provider-response','unknown-result']);
const statements={
 issued:"SELECT upload_id AS uploadId FROM v11_fixture_slot WHERE slot_id=?1 AND owner_id=?2 AND state='issued'",
 claim:"UPDATE v11_fixture_slot SET state='claimed',fence=?3 WHERE slot_id=?1 AND owner_id=?2 AND state='reserved' RETURNING fence",
 complete:"UPDATE v11_fixture_slot SET state='issued',upload_id=?4,provider_started_at=?5 WHERE slot_id=?1 AND owner_id=?2 AND fence=?3 AND state='claimed' RETURNING slot_id",
 hold:"UPDATE v11_fixture_slot SET state='held',hold_reason=?4 WHERE slot_id=?1 AND owner_id=?2 AND fence=?3 AND state='claimed' RETURNING slot_id"
};
export function makeD1SlotLedger({db,nonce=()=>crypto.randomUUID()}={}){
 if(typeof db?.prepare!=='function'||typeof nonce!=='function')throw Error('V11 slot binding missing');
 const first=(stmt,values)=>db.prepare(statements[stmt]).bind(...values).first();
 return Object.freeze({
  async readIssued({id,ownerId}={}){
   if(!idOk(id)||!idOk(ownerId))return null;
   const row=await first('issued',[id,ownerId]);
   return typeof row?.uploadId==='string'&&upload.test(row.uploadId)?{uploadId:row.uploadId}:null;
  },
  async claim({id,ownerId}={}){
   if(!idOk(id)||!idOk(ownerId))return null;
   const fence=nonce();
   if(!idOk(fence))throw Error('Invalid V11 fence configuration');
   const row=await first('claim',[id,ownerId,fence]);
   return row?.fence===fence?{id,ownerId,fence}:null;
  },
  async complete(c,receipt={}){
   if(!valid(c)||typeof receipt?.uploadId!=='string'||!upload.test(receipt.uploadId)||
      !Number.isInteger(receipt.started)||receipt.started<0||receipt.started>8640000000000000)return false;
   const row=await first('complete',[c.id,c.ownerId,c.fence,receipt.uploadId,new Date(receipt.started).toISOString()]);
   return row?.slot_id===c.id;
  },
  async hold(c,reason){
   if(!valid(c)||!reasons.has(reason))return false;
   const row=await first('hold',[c.id,c.ownerId,c.fence,reason]);
   return row?.slot_id===c.id;
  }
 });
}
