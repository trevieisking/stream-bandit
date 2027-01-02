import {createHash} from 'node:crypto';
const O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',routes=new Set(['library','watch','search','saved','genres','details','playlists','channels','collections','media-library','site-preview'].map(k=>'/v11/connected/stream-bandit-'+k+'-v11.0.001-build-018-test.html')),h=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
export function patch950(s){
 if(!s.includes('function shareClient()')||!s.includes('canonicalPrivateShare(')||!s.includes("q('v11ShareImage').removeAttribute('src')"))return null;
 const a=" function button(label,handler){const b=make('button','Share','action v11-share-action');b.type='button';b.setAttribute('aria-label',label);b.title=label;b.dataset.shareButton='1';b.onclick=handler;return b;}";
 const b=String.raw`
 const controls950=new Map();let observed950=null,shareWatch950;
 const identity950=(a,b)=>!!a&&!!b&&a.token===b.token&&a.until===b.until;
 function retireShare950(b){if(b.tagName==='A')b.removeAttribute('href');else b.disabled=true;b.setAttribute('aria-disabled','true');b.title='Sign-in changed. Reopen this page to share.';}
 function checkShareSession950(){const current=validSession();if(observed950&&!identity950(observed950,current))automatic=false;if(current)observed950=current;
  if(dlg.open&&!still()){dlg.close();clear();}
  for(const [b,captured] of controls950){if(!b.isConnected){controls950.delete(b);continue;}if(!identity950(captured,current)){retireShare950(b);controls950.delete(b);}}
 }
 function bindShare950(b,handler=null){const captured=validSession();controls950.set(b,captured);b.onclick=e=>{if(!identity950(captured,validSession())||document.hidden||root.hidden||!b.isConnected){e?.preventDefault();retireShare950(b);checkShareSession950();return;}if(handler)handler();};}
 function button(label,handler){const b=make('button','Share','action v11-share-action');b.type='button';b.setAttribute('aria-label',label);b.title=label;b.dataset.shareButton='1';bindShare950(b,handler);return b;}`;
 const ca="b.dataset.shareCard='1';b.title='Share '+name;b.setAttribute('aria-label','Share '+name);";
 const cb=ca+"bindShare950(b);";
 const scan="scheduled=false;if(dlg.open&&!still()){dlg.close();clear();}";
 const scanNext="scheduled=false;checkShareSession950();";
 const tail="dlg.addEventListener('close',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden){if(dlg.open)dlg.close();clear();}});window.addEventListener('pagehide',()=>{if(dlg.open)dlg.close();clear();});schedule();";
 const next=String.raw`const startShareWatch950=()=>{clearInterval(shareWatch950);shareWatch950=setInterval(checkShareSession950,250);};startShareWatch950();
 dlg.addEventListener('close',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden){if(dlg.open)dlg.close();clear();}});
 window.addEventListener('storage',e=>{if(e.key===null||e.key==='sb-v11-build018-tab-session-v1')checkShareSession950();});
 window.addEventListener('pagehide',()=>{clearInterval(shareWatch950);if(dlg.open)dlg.close();clear();});
 window.addEventListener('pageshow',e=>{if(e.persisted){checkShareSession950();startShareWatch950();}});schedule();`;
 const edits=[[a,b],[ca,cb],[scan,scanNext],[tail,next]];if(edits.some(([x])=>s.split(x).length!==2))return null;return edits.reduce((v,[x,y])=>v.replace(x,()=>y),s);
}
export function mount950(inner){return{async fetch(req,env,ctx){const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==O||!routes.has(u.pathname)||!env?.V11_PLAYLIST_DB||!req.headers.get('oai-authenticated-user-id')?.trim()||r.status!==200||!r.headers.get('content-type')?.includes('text/html')||u.searchParams.has('mode')&&!(u.pathname.includes('site-preview')&&u.searchParams.get('mode')==='account-pages'))return r;const html=await r.text(),headers=new Headers(r.headers);let csp=headers.get('content-security-policy')??'',count=0;const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(full,s)=>{const n=patch950(s);if(!n||csp.split(h(s)).length!==2)return full;count++;csp=csp.replace(h(s),h(n));return '<script>'+n+'</script>';});if(count!==1)return new Response(html,r);headers.set('content-security-policy',csp);headers.delete('content-length');headers.delete('etag');return new Response(out,{status:r.status,headers});}}}
