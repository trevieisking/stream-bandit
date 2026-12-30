import {createHash} from 'node:crypto';
import {creatorGenreScript,creatorGenreHash} from './private-creator-genres018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';
const path='/v11/connected/stream-bandit-genres-v11.0.001-build-018-test.html';
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Genre locator anchor changed');return s.replace(a,()=>b);};
export function privateGenreLocator(id){
 if(typeof id!=='string'||!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id))return null;
 return 'https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/stream-bandit-library-v11.0.001-build-018-test.html?'+new URLSearchParams({genre:'@private-genre:'+id});
}
const helper=String.raw`
 let shareDialog=null,shareGeneration=0;
 function closeShare(){shareGeneration++;if(shareDialog){const d=shareDialog;shareDialog=null;for(const el of d.querySelectorAll('input'))el.value='';if(d.open)d.close();d.remove();}}
 async function shareGenre(row,n){
  if(!same(n)||dlg.open||shareDialog||!privateGenreLocator(row.id))return;
  const current=++shareGeneration;
  const matches=d=>Array.isArray(d.genres)&&d.genres.length<=100&&d.genres.some(g=>g.id===row.id&&g.name===row.name&&g.assignedCount===row.assignedCount);
  const guard=()=>same(n)&&shareGeneration===current&&!dlg.open;
  try{
   const latest=await call({action:'read'},n);if(!guard())return;
   if(!matches(latest)){status.textContent='This genre changed. Show your custom genres again.';return;}
   const d=make('dialog','','panel v11-genre-dialog'),title=make('h2','Copy private genre link'),content=make('div','','v11-genre-content');
   const label=make('label','Private Library link'),field=make('input');field.readOnly=true;field.type='url';field.value=privateGenreLocator(row.id);label.append(field);
   const note=make('p');note.setAttribute('role','status');
   content.append(make('h3',row.name),make('p',row.assignedCount+' tagged titles'),make('p','This link reopens your private genre in Library after authorization. It does not make any titles visible to another account.'),label,note);
   const footer=make('div','','actions v11-genre-footer'),cancel=make('button','Done','action'),copy=make('button','Copy private link','action primary');cancel.type=copy.type='button';footer.append(cancel,copy);d.append(title,content,footer);title.id='v11GenreShareTitle738';d.setAttribute('aria-labelledby',title.id);
   shareDialog=d;document.body.append(d);d.showModal();cancel.onclick=closeShare;d.addEventListener('close',()=>{if(shareDialog===d)closeShare();});d.addEventListener('cancel',e=>{e.preventDefault();closeShare();});
   copy.onclick=async()=>{if(!guard()||shareDialog!==d||!d.open)return;copy.disabled=true;field.value='';note.textContent='Checking this genre again…';
    try{const fresh=await call({action:'read'},n);if(!guard()||shareDialog!==d||!d.open)return;if(!matches(fresh))throw Error('changed');
     const link=privateGenreLocator(row.id);field.value=link;
     if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(link);if(!guard()||shareDialog!==d)return;note.textContent='Private link copied.';}
     else{field.select();note.textContent='Select and copy the verified private link.';}
    }catch(e){if(guard()&&shareDialog===d){if(e.message==='changed'||!field.value){field.value='';note.textContent='Could not verify this genre. Close and refresh before copying.';copy.disabled=true;return;}field.select();note.textContent='Clipboard unavailable. Select and copy the verified private link.';}}
    finally{if(guard()&&shareDialog===d&&field.value)copy.disabled=false;}
   };
  }catch{if(guard())status.textContent='Could not verify this private genre. Refresh before copying.';}
 }
`;
let script=creatorGenreScript;
script=once(script,' function clear(){seq++;',' '+privateGenreLocator.toString()+'\n'+helper+'\n function clear(){closeShare();seq++;');
script=once(script,"actions.append(view,browse,manage,edit,del);","const share=make('button','Share','action');share.type='button';share.setAttribute('aria-label','Share private genre '+row.name);share.onclick=()=>void shareGenre(row,n);actions.append(view,browse,manage,edit,del,share);");
script=once(script," async function open(which,row=null){"," async function open(which,row=null){closeShare();");
script=once(script," document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});"," document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});window.addEventListener('storage',()=>{if(active&&!same(seq))clear();});const watchShare=setInterval(()=>{if(shareDialog&&!same(seq))closeShare();},250);window.addEventListener('pagehide',()=>clearInterval(watchShare),{once:true});");
export const genreLocatorScript=script,genreLocatorHash=hash(script);
export function mountPrivateGenreLocator738(inner){return{async fetch(req,env,ctx){
 const r=await inner.fetch(req,env,ctx),u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==origin||u.pathname!==path||u.searchParams.has('mode')||!env?.V11_PLAYLIST_DB||Date.now()>=Date.UTC(2027,0,24)||r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;
 const h=new Headers(r.headers),csp=h.get('content-security-policy')??'',html=await r.text(),old='<script>'+creatorGenreScript+'</script>';
 if(html.split(old).length!==2||csp.split(creatorGenreHash).length!==2)return new Response(html,r);
 h.set('content-security-policy',csp.replace(creatorGenreHash,genreLocatorHash));h.delete('content-length');h.delete('etag');
 return new Response(html.replace(old,()=>'<script>'+genreLocatorScript+'</script>'),{status:r.status,headers:h});
}};}
