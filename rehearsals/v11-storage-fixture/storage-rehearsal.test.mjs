import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeStorageRehearsal} from './storage-rehearsal.mjs';
import {createHash} from 'node:crypto';
const id='75186ccc-6494-4eb1-a97a-f30cbd68fed1';
const other='75186ccc-6494-4eb1-a97a-f30cbd68fed2';
function fixture(opts={}){
 const objects=new Map(),calls=[];
 let active=true,actorSession='lease-one',nextDelay=null;
 const account={current:async subject=>subject==='owner'?{id,role:'owner',active,session:actorSession}:subject==='other'?{id:other,role:'owner',active:true,session:'other-lease'}:null};
 const storage={describe:async()=>({project:'v11-storage-local-only',bucket:'v11-fixture-brand-private',public:false,...opts}),
 from:(bucket,subject)=>{
  assert.equal(bucket,'v11-fixture-brand-private');assert.equal(subject,'owner');
  const key='owners/'+id+'/header-logo-fixture.png';
  return {
   async upload(path,bytes,rules){
    calls.push('upload');assert.equal(path,key);assert.deepEqual(rules,{upsert:false,contentType:'image/png',cacheControl:'0'});
    if(objects.has(path))return {error:'Already present'};
    if(nextDelay)await nextDelay.promise;
    objects.set(path,Buffer.from(bytes));return {data:{path}};
   },
   async download(path){
    calls.push('download');assert.equal(path,key);const data=objects.get(path);if(nextDelay)await nextDelay.promise;
    return data?{data:{bytes:opts.corrupt?Buffer.alloc(data.length):data,contentType:'image/png'}}:{error:'Missing'};
   },
   async remove(paths){
    calls.push('remove');assert.deepEqual(paths,[key]);
    return objects.delete(key)?{data:[{name:key}]}:{data:[]};
   }
  };
 }};
 const k=makeStorageRehearsal({account,storage,expectedOwner:id});
 const call=(run,action,session='owner',extra={})=>k.perform({run,action,session,...extra});
 return {call,k,calls,objects,suspend:()=>active=false,replaceLease:()=>actorSession='lease-two',
  delay:()=>{let done;nextDelay={promise:new Promise(r=>{done=r})};return ()=>{done();nextDelay=null;}}};
}
test('connect, write, read, disconnect, reconnect and remove the exact fixture',async()=>{
 const {k,call,calls,objects}=fixture();
 assert.equal((await call(0,'upload-sample')).status,'closed');assert.deepEqual(calls,[]);
 const {run}=await k.connect();assert.equal((await call(run,'upload-sample')).status,'saved');
 assert.equal((await call(run,'upload-sample')).status,'check-result');assert.equal(objects.size,1);
 const saved=await call(run,'read-sample');assert.equal(saved.status,'read');
 assert.equal(createHash('sha256').update(saved.bytes).digest('hex'),'0829331e7195e34834d02aac9c20516ab9812995b57a66e12817c34c4f1086d8');
 k.disconnect();const count=calls.length;
 assert.equal((await call(run,'read-sample')).status,'closed');assert.equal(calls.length,count);
 const again=await k.connect();assert.notEqual(again.run,run);
 assert.equal((await call(run,'remove-sample')).status,'closed');
 assert.equal((await call(again.run,'read-sample')).status,'read');
 assert.equal((await call(again.run,'remove-sample')).status,'removed');
 assert.equal((await call(again.run,'read-sample')).status,'unavailable');assert.equal(objects.size,0);
});
test('wrong or public storage never connects and never receives a file',async()=>{
 for(const opts of [{public:true},{project:'production'},{bucket:'other'}]){
  const {k,call,calls}=fixture(opts);assert.equal((await k.connect()).status,'closed');assert.equal((await call(1,'upload-sample')).status,'closed');assert.deepEqual(calls,[]);
 }
});
test('second owner and signed-out visitor cannot read, upload or remove',async()=>{
 const {k,call,calls}=fixture();const {run}=await k.connect();
 for(const actor of ['other','signed-out'])for(const action of ['upload-sample','read-sample','remove-sample'])assert.equal((await call(run,action,actor)).status,'denied');
 assert.deepEqual(calls,[]);
});
test('storage response does not return unexpected bytes',async()=>{
 const {k,call}=fixture({corrupt:true});const {run}=await k.connect();assert.equal((await call(run,'upload-sample')).status,'saved');
 assert.deepEqual(await call(run,'read-sample'),{status:'unavailable'});
});
test('disconnect or replacement of the same owner session withholds an inflight read',async()=>{
 for(const method of ['disconnect','replace','suspend']){
  const {k,call,delay,replaceLease,suspend}=fixture();const {run}=await k.connect();await call(run,'upload-sample');
  const finish=delay(),pending=call(run,'read-sample');await Promise.resolve();await Promise.resolve();
  if(method==='disconnect')k.disconnect();if(method==='replace')replaceLease();if(method==='suspend')suspend();finish();
  assert.deepEqual(await pending,{status:'closed'});
 }
});
test('disconnect during upload does not pretend the provider failed or retry the write',async()=>{
 const {k,call,delay,calls,objects}=fixture();const {run}=await k.connect();
 const finish=delay(),pending=call(run,'upload-sample');await Promise.resolve();await Promise.resolve();
 assert.equal((await call(run,'upload-sample')).status,'busy');k.disconnect();finish();
 assert.deepEqual(await pending,{status:'check-result'});assert.deepEqual(calls,['upload']);assert.equal(objects.size,1);
 const again=await k.connect();assert.equal((await call(again.run,'remove-sample')).status,'removed');
});
