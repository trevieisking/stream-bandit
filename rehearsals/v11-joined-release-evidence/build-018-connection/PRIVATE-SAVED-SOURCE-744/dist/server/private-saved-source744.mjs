import {createHash} from 'node:crypto';
import {projectPrivateExternalSearch} from './private-external-search733.mjs';
import {projectDirectSearch743} from './private-direct-search743.mjs';
import {sameDirectSummary742} from './private-direct-locator742.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-saved-v11.0.001-build-018-test.html',cutoff=Date.UTC(2027,0,24);
function client(){
 const root=document.getElementById('content'),cfg=document.getElementById('v11-browse-config');if(!root||cfg?.dataset.scope!=='saved'||document.getElementById('v11SavedSources744'))return;
 const node=(tag,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e;};
 const panel=node('section','','panel sidefield');panel.id='v11SavedSources744';panel.hidden=true;panel.setAttribute('aria-label','Private saved video links');const status=node('p'),out=node('div'),refresh=node('button','Show saved video links','action');refresh.type='button';status.setAttribute('role','status');out.setAttribute('aria-live','polite');panel.append(node('h2','Saved video links'),node('p','Your own saved YouTube, Vimeo, MP4, WebM and HLS references, separate from favourites, likes and your watch list. Open a saved entry to decide whether to play it. Nothing is shared.'),refresh,status,out);root.after(panel);
 const session=()=>{try{const x=JSON.parse(sessionStorage.getItem('sb-v11-build018-tab-session-v1')||'null');return typeof x?.token==='string'&&x.token.length<=8185&&/^[\w-]+\.[\w-]+\.[\w-]+$/.test(x.token)&&Number.isFinite(x.until)&&x.until>Date.now()?x:null;}catch{return null;}};
 let current=null,seq=0,abort=null;
 const same=(s,n)=>{const live=session();return !document.hidden&&!root.hidden&&panel.isConnected&&seq===n&&current?.token===s.token&&current?.until===s.until&&live?.token===s.token&&live?.until===s.until;};
 function clear(){seq++;abort?.abort();abort=null;out.replaceChildren();status.textContent='';refresh.disabled=false;panel.hidden=true;current=null;}
 function sync(){const s=session();if(!s||document.hidden||root.hidden){if(current)clear();return;}if(s.token!==current?.token||s.until!==current?.until){clear();current=s;panel.hidden=false;}}
 refresh.onclick=async()=>{sync();if(!current)return;const s=current,n=++seq;abort?.abort();abort=new AbortController();const signal=AbortSignal.any([abort.signal,AbortSignal.timeout(20000)]);out.replaceChildren();refresh.disabled=true;status.textContent='Checking your saved video links…';
  try{
   const get=async(path,project)=>{const r=await fetch(path,{method:'POST',headers:{authorization:'Bearer '+s.token,'content-type':'application/json'},body:'{"action":"list"}',cache:'no-store',credentials:'same-origin',redirect:'error',signal});if(!same(s,n))throw Error();if(r.status===401||r.status===403)throw Error('denied');if(!r.ok)throw Error('unavailable');const d=await r.json();if(!same(s,n))throw Error();return project(d);};
   const [external,direct]=await Promise.all([get('/v11/api/private-external-source-draft',projectPrivateExternalSearch),get('/v11/api/private-direct-source-draft',projectDirectSearch743)]);if(!same(s,n))return;
   const rows=[...external.rows,...direct.rows].sort((a,b)=>a.title.localeCompare(b.title)||a.url.localeCompare(b.url));
   if(!rows.length){status.textContent='No saved video links yet. Add your own links in Media Library.';return;}
   for(const x of rows){const card=node('article','','card'),a=node('a','Open saved entry','action');a.href=x.url;a.onclick=e=>{if(!same(s,n))e.preventDefault();};card.append(node('h3',x.title),node('p',x.terms+' · Private saved link'),node('p',x.description),a);out.append(card);}
   status.textContent=rows.length+' saved video link'+(rows.length===1?'':'s')+(external.atLimit||direct.atLimit?' · At the current saved-link limit.':'.');
  }catch(e){if(same(s,n)){out.replaceChildren();status.textContent=e?.message==='denied'?'Your account could not be verified. Sign in again.':'Could not verify your current saved video links. Refresh to try again.';}}
  finally{if(same(s,n))refresh.disabled=false;}
 };
 new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['hidden']});setInterval(sync,400);sync();window.addEventListener('pagehide',clear);window.addEventListener('pageshow',e=>{if(e.persisted)clear();});window.addEventListener('storage',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
}
export const savedSourcesScript744=';(()=>{'+sameDirectSummary742.toString()+'\n'+projectPrivateExternalSearch.toString()+'\n'+projectDirectSearch743.toString()+'\n('+client.toString()+')();})();';
export const savedSourcesHash744="'sha256-"+createHash('sha256').update(savedSourcesScript744).digest('base64')+"'";
export function mountSavedSources744(inner){return{async fetch(req,env,ctx){
 const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==origin||u.pathname!==route||u.searchParams.has('mode')||r.status!==200||!env?.V11_PLAYLIST_DB||Date.now()>=cutoff||!r.headers.get('content-type')?.includes('text/html'))return r;
 const h=new Headers(r.headers),html=await r.text(),csp=h.get('content-security-policy')??'';if(html.split('</body>').length!==2||!html.includes('id="v11-browse-config"')||!html.includes('data-scope="saved"')||!html.includes('id="content"')||!csp.includes("connect-src 'self'")||csp.split('; style-src').length!==2)return new Response(html,r);
 h.set('content-security-policy',csp.replace('; style-src',' '+savedSourcesHash744+'; style-src'));h.delete('content-length');h.delete('etag');return new Response(html.replace('</body>',()=>'<script>'+savedSourcesScript744+'</script></body>'),{status:r.status,headers:h});
}};}
