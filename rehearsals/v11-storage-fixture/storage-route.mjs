// Local evidence adapter only. This has no Supabase URL, network client or real session.
import {makeStorageRehearsal} from './storage-rehearsal.mjs';
export function mountFixtureStorage({owner,sessionIsActive,getSession,send}){
 let run=null;const objects=new Map();
 const name='v11-fixture-brand-private';
 const box=makeStorageRehearsal({expectedOwner:owner,account:{
  current:async session=>sessionIsActive(session)?{id:owner,role:'owner',active:true,session}:null
 },storage:{
  describe:async()=>({project:'v11-storage-local-only',bucket:name,public:false}),
  from(bucket,session){
   if(bucket!==name||!sessionIsActive(session))throw Error('Fixture permission required');
   return {
    async upload(path,bytes,opt){
     if(opt.contentType!=='image/png'||opt.upsert!==false||objects.has(path))return {error:'Unavailable'};
     objects.set(path,Buffer.from(bytes));return {data:{path}};
    },
    async download(path){const bytes=objects.get(path);return bytes?{data:{bytes:Buffer.from(bytes),contentType:'image/png'}}:{error:'Missing'};},
    async remove([path]){return {data:objects.delete(path)?[{name:path}]:[]};},
   };
  }
 }});
 const actions=new Map([['GET','read-sample'],['POST','upload-sample'],['DELETE','remove-sample']]);
 return {
  async connect(){const x=await box.connect();if(x.status==='ready')run=x.run;return x.status;},
  disconnect(){box.disconnect();run=null;},
  async route(req,res,url,origin){
   if(url.pathname!=='/fixture-storage/header-logo'||url.search)return send(res,404,'Not available');
   const action=actions.get(req.method);if(!action)return send(res,405,'Not available');
   if(req.method!=='GET'&&(req.headers.origin!==origin||req.headers['transfer-encoding']||Number(req.headers['content-length']??0)!==0))return send(res,403,'Not available');
   const session=getSession(req);
   if(!sessionIsActive(session))return send(res,401,'Not available');
   const reply=await box.perform({session,run,action});
   if(reply.status==='read')return send(res,200,reply.bytes,reply.contentType);
   if(reply.status==='saved'||reply.status==='removed')return send(res,reply.status==='saved'?201:204,'');
   if(reply.status==='closed')return send(res,503,'Storage disconnected');
   if(reply.status==='unavailable')return send(res,404,'Not available');
   return send(res,409,'Check storage before retrying');
  }
 };
}
