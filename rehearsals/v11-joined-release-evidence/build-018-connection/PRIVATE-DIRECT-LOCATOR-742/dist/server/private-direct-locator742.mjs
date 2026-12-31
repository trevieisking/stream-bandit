import {createHash} from 'node:crypto';
import {hlsPlayerScript,hlsPlayerHash} from './private-hls-player741.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html',cutoff=Date.UTC(2027,0,24);
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Private direct locator anchor changed: '+a.slice(0,60));return s.replace(a,()=>b);};
export function directSelection742(params){
 const id=params.get('directLink'),rev=params.get('directRevision');
 if(params.getAll('directLink').length!==1||params.getAll('directRevision').length!==1||[...params.keys()].some(k=>!['directLink','directRevision'].includes(k))||typeof id!=='string'||!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)||typeof rev!=='string'||!/^[1-9][0-9]{0,15}$/.test(rev))return null;
 const revision=Number(rev);return Number.isSafeInteger(revision)&&revision<9007199254740990?{id,revision}:null;
}
export function directLocator742(x){
 if(!x||typeof x.id!=='string'||!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(x.id)||!Number.isSafeInteger(x.revision)||x.revision<1||x.revision>=9007199254740990)return null;
 return 'https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html?'+new URLSearchParams({directLink:x.id,directRevision:String(x.revision)});
}
export function sameDirectSummary742(a,b){
 const valid=x=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')==='description,id,provider,revision,title,updatedAt'&&typeof x.id==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(x.id)&&Number.isSafeInteger(x.revision)&&x.revision>=1&&x.revision<9007199254740990&&['mp4','webm','hls'].includes(x.provider)&&typeof x.title==='string'&&x.title===x.title.trim()&&x.title.length>=1&&x.title.length<=120&&!/[\x00-\x1f\x7f-\x9f]/.test(x.title)&&typeof x.description==='string'&&x.description.length<=2000&&!/[\x00-\x08\x0b-\x1f\x7f-\x9f]/.test(x.description)&&typeof x.updatedAt==='string'&&x.updatedAt.length<=40&&Number.isFinite(Date.parse(x.updatedAt));
 return valid(a)&&valid(b)&&['id','revision','provider','title','description','updatedAt'].every(k=>a[k]===b[k]);
}
let script=hlsPlayerScript;
script=once(script," const add=button('Save direct video source',()=>void open('create')),refresh=button('Show direct sources',()=>void load());",directSelection742.toString()+'\n'+directLocator742.toString()+'\n'+sameDirectSummary742.toString()+String.raw`
 let selection=directSelection742(new URL(location.href).searchParams);
 const add=button('Save direct video source',()=>void open('create')),refresh=button(selection?'Show all direct sources':'Show direct sources',()=>{if(selection){selection=null;refresh.textContent='Show direct sources';try{history.replaceState(history.state,'',location.pathname+location.hash);}catch{}}void load();});
`);
script=once(script,"current=s;panel.hidden=false;}}","current=s;panel.hidden=false;if(selection)queueMicrotask(()=>{if(current===s&&selection&&!loaded)void load();});}}");
script=once(script,"loaded=true;for(const x of d.drafts){",String.raw`
   if(selection&&!d.drafts.every(x=>sameDirectSummary742(x,x)))throw Error('Could not verify saved links.');
   const rows=selection?d.drafts.filter(x=>x.id===selection.id&&x.revision===selection.revision):d.drafts;
   loaded=true;for(const x of rows){`);
script=once(script,"button('Remove direct link',()=>void open('remove',x.id,x.revision)));row.append(a);output.append(row);}if(!d.drafts.length)output.append(node('p','No saved video links yet.'));notify(d.drafts.length+' saved link'+(d.drafts.length===1?'':'s')+'.');",String.raw`button('Remove direct link',()=>void open('remove',x.id,x.revision)));const copy=button('Copy private link',()=>void openLocator742(x,copy));a.append(copy);row.append(a);output.append(row);}if(!rows.length)output.append(node('p',selection?'This private link is not available in your current account or has changed.':'No saved video links yet.'));notify(selection?(rows.length?'Exact private saved link. Press Play only if you choose.':'Private link unavailable. Use Show all direct sources to browse your own links.'):rows.length+' saved link'+(rows.length===1?'':'s')+'.');`);
script=once(script," function field(label,tag='input')",String.raw`
 async function openLocator742(row,trigger){
  const url=directLocator742(row);if(!url||!sameDirectSummary742(row,row))return;const ctx=start();if(!ctx)return;const {s,n}=ctx;close();
  const d=node('dialog','','panel');dialog=d;d.setAttribute('aria-label','Copy private direct video link');d.style.setProperty('position','fixed','important');d.style.setProperty('inset','0','important');for(const [k,v] of Object.entries({width:'100vw',height:'100dvh','max-width':'none','max-height':'none',margin:'0','border-radius':'0','box-sizing':'border-box','overflow-y':'auto'}))d.style.setProperty(k,v,'important');
  const label=node('label','Private Stream Bandit link'),field=node('input'),note=node('p','Checking your exact saved link…'),foot=node('div','','actions');field.id='v11PrivateDirectLocator742';field.readOnly=true;field.style.width='100%';label.htmlFor=field.id;note.setAttribute('role','status');
  const done=button('Close',()=>{close();if(trigger?.isConnected)trigger.focus({preventScroll:true});}),copy=button('Copy private link',()=>void verify(true));copy.disabled=true;foot.append(done,copy);
  d.append(node('h2','Copy private direct video link'),node('p',row.title+' · '+provider(row.provider)),node('p','This opens the exact saved reference in your own account. Copying does not grant access, publish, open the external host or download the video.'),label,field,note,foot);document.body.append(d);d.addEventListener('cancel',e=>{e.preventDefault();done.click();});d.showModal();done.focus({preventScroll:true});
  const still=()=>same(s,n)&&dialog===d&&d.open;let busy=false;
  async function verify(write){if(!still()||busy)return;busy=true;copy.disabled=true;field.value='';note.textContent='Checking your exact saved link…';try{const r=await call({action:'list'},s,n);if(!still()||!Array.isArray(r.drafts)||r.drafts.length>20||!r.drafts.every(x=>sameDirectSummary742(x,x))||new Set(r.drafts.map(x=>x.id)).size!==r.drafts.length||!r.drafts.some(x=>sameDirectSummary742(x,row)))throw Error();field.value=url;if(write){try{await navigator.clipboard.writeText(url);if(still())note.textContent='Private link copied. No access has been granted.';}catch{if(still()){field.focus();field.select();note.textContent='Select and copy this private link.';}}}else note.textContent='Only your own current account can open this saved link.';if(still())copy.disabled=false;}catch{if(still()){field.value='';note.textContent='This saved link changed or is no longer available. Close and refresh your links.';}}finally{busy=false;}}
  void verify(false);
 }
 function field(label,tag='input')`);
export const directLocatorScript742=script,directLocatorHash742=hash(script);
export function mountDirectLocator742(inner){return{async fetch(req,env,ctx){
 const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==origin||u.pathname!==path||u.searchParams.has('mode')||r.status!==200||!env?.V11_PLAYLIST_DB||Date.now()>=cutoff||!r.headers.get('content-type')?.includes('text/html'))return r;
 const html=await r.text(),h=new Headers(r.headers),csp=h.get('content-security-policy')??'',needle='<script>'+hlsPlayerScript+'</script>';
 if(html.split(needle).length!==2||csp.split(hlsPlayerHash).length!==2)return new Response(html,r);
 h.set('content-security-policy',csp.replace(hlsPlayerHash,directLocatorHash742));h.delete('content-length');h.delete('etag');return new Response(html.replace(needle,()=>'<script>'+directLocatorScript742+'</script>'),{status:r.status,headers:h});
}};}
