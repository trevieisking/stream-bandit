const {test}=require('node:test'), assert=require('node:assert/strict'), vm=require('node:vm'), {webcrypto}=require('node:crypto'), fs=require('node:fs');
const source=fs.readFileSync('owner-uploader-ui.js','utf8'), M=1024**2;
function harness({size=100*M, rate=4*M/1000, delay=100, life=900000, offset=0, store=new Map(), interrupt=null}={}){
 let now=0, token='test.session.initial', calls=[], chunks=[], status, title, file, fields=[], ui={}, xhrs=[];
 const id='595f65d3-3ab8-4567-9d3d-b67f57ca4125', uploadId='test-upload', url='https://direct-uploads-example.mux.com/test-upload';
 const el=(tag,text='')=>({tag,style:{},textContent:text,value:'',children:[],append(...n){this.children.push(...n)},replaceChildren(...n){this.children=n},setAttribute(){},addEventListener(){}}), make=(tag,t)=>{const n=el(tag,t);if(tag==='p'&&!status)status=n;if(tag==='input'||tag==='textarea')fields.push(n);return n;};
 const host=el('div'), signal=new AbortController(), doc={hidden:false,createTextNode:s=>s};
 class XHR {
  upload={};
  open(method,target){assert.equal(method,'PUT');assert.equal(target,url);xhrs.push(this);}
  setRequestHeader(k,v){if(k==='Content-Range')this.range=v;}
  getResponseHeader(){return this.responseRange;}
  send(blob){
   assert.equal(this.withCredentials,false);
   const [,a,b,total]=this.range.match(/^bytes (\d+)-(\d+)\/(\d+)$/).map(Number);
   chunks.push([a,b+1]); assert.equal(blob.size,b+1-a);assert.equal(total,size);
   now+=blob.size/rate+delay;
   if(interrupt==='expiry'&&chunks.length===1){now=life;this.onload();return;}
   if(interrupt==='token'&&chunks.length===1){token='test.session.changed';this.onerror();return;}
   if(interrupt==='hide'&&chunks.length===1){doc.hidden=true;this.onerror();return;}
   if(interrupt==='lost'&&chunks.length===2){this.onerror();return;}
   this.status=b+1===size?201:308;this.responseRange='bytes=0-'+b;this.onload();
  }
  abort(){this.onabort();}
 }
 const ctx={console,readSession:()=>token&&now<life?{token,until:life}:null,generation:0,controller:signal,document:doc,project:'https://example.test',key:'fake',AbortSignal,URL,TextEncoder,Uint8Array,performance:{now:()=>now},Date:{now:()=>now},crypto:webcrypto,sessionStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},XMLHttpRequest:XHR,uuid:/^[a-f0-9-]{36}$/,page:()=>'',make,link:()=>el('a'),row:(...n)=>el('row'),panel:(...n)=>el('panel'),button:(t,fn)=>ui[t]={fn},
  fetch:async (_,opts)=>{const b=JSON.parse(opts.body);calls.push(b.action);assert.equal(opts.headers.authorization,'Bearer test.session.initial');
   const replies={check:{ok:true,ready:true},list:{ok:true,items:[]},create:{ok:true,id,uploadId,uploadUrl:url,state:'waiting'},resume:{ok:true,id,uploadId,uploadUrl:url,state:'waiting',offset},status:{ok:true,id,uploadId,state:'ready'},save:{ok:true}};
   return {json:async()=>replies[b.action]};}};
 vm.runInNewContext(source+'\nmountOwnerUploader(host);',{...ctx,host});
 file=fields[0];title=fields[1];title.value='Synthetic';
 file.files=[{size,slice:(a,b)=>({size:b-a,arrayBuffer:async()=>new ArrayBuffer(b-a)})}];fields[5].checked=true;fields[6].checked=true;
 const settle=async fn=>{if(fn)fn();for(let i=0;i<25;i++)await new Promise(r=>setTimeout(r,1));};
 return {calls,chunks,store,elapsed:()=>now,status:()=>status.textContent, start:()=>settle(ui['Start signed Mux upload'].fn),resume:()=>settle(ui['Resume same file'].fn),save:()=>settle(ui['Save to my private Library'].fn),settle};
}
test('quick transfer grows chunks but remains contiguous and caps at 30 MiB',async()=>{
 const h=harness();await h.settle();await h.start();
 assert.deepEqual(h.chunks.map(([a,b])=>(b-a)/M),[5,30,30,30,5]);
 assert.deepEqual(h.calls,['check','list','create','status','list']);
 assert.match(h.status(),/ready/i);await h.save();assert.equal(h.store.size,0);
});
test('at a slow synthetic rate, stays at five MiB',async()=>{
 const h=harness({size:15*M,rate:.20*M/1000});await h.settle();await h.start();
 assert.deepEqual(h.chunks.map(([a,b])=>(b-a)/M),[5,5,5]);
});
test('insufficient time pauses before sending another chunk',async()=>{
 const h=harness({life:30000,rate:.3*M/1000});await h.settle();await h.start();
 assert.equal(h.chunks.length,1);assert.match(h.status(),/paused before sign-in expires/);
 assert.deepEqual(h.calls,['check','list','create']);assert.deepEqual([...h.store.values()],['transfer']);
});
test('near-expiry fresh session does not start a transfer',async()=>{
 const h=harness({life:25000});await h.settle();await h.start();
 assert.equal(h.chunks.length,0);assert.equal(h.calls.includes('create'),false);assert.match(h.status(),/nearly expired/);
});
test('lost chunk response then reload and reauthenticate: resume at Mux offset; no second reservation',async()=>{
 const h=harness({interrupt:'lost'});await h.settle();await h.start();assert.deepEqual([...h.store.values()],['transfer']);
 const r=harness({store:h.store,offset:22*M});await r.settle();assert.match(r.status(),/Resume same file/);await r.resume();
 assert.equal(r.chunks[0][0],22*M);assert.equal(r.chunks.at(-1)[1],100*M);assert.equal(r.calls.includes('create'),false);
 assert.deepEqual([...r.store.values()],['processing']);
});
for(const interrupt of ['token','hide','expiry'])test('stops on '+interrupt+' without status or save',async()=>{
 const h=harness({interrupt});await h.settle();await h.start();assert.equal(h.chunks.length,1);assert.deepEqual(h.calls,['check','list','create']);
});
test('impossible resume offset sends no bytes',async()=>{
 const h=harness({offset:101*M});await h.settle();await h.resume();assert.equal(h.chunks.length,0);assert.match(h.status(),/safely identify/);
});
test('processing hint shows after reauthentication without starting a new upload',async()=>{
 const h=harness({size:M});await h.settle();await h.start();
 const r=harness({store:h.store});await r.settle();assert.match(r.status(),/Check processing/);assert.deepEqual(r.calls,['check','list']);assert.equal(r.chunks.length,0);
});
test('compare request delay in fixed-rate lab, not real-world speed',async()=>{
 const h=harness({size:1024*M});await h.settle();await h.start();
 const fixed=Math.ceil(1024/5), fixedMs=1024*M/(4*M/1000)+fixed*100;
 assert.equal(h.chunks.length,35);assert(h.elapsed()<fixedMs);console.log({fixedRequests:fixed,draftRequests:h.chunks.length,modeledSavingsMs:fixedMs-h.elapsed()});
});
