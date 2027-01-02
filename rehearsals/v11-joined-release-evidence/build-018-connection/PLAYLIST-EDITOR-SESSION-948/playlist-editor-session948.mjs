import {createHash} from 'node:crypto';
const O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',P='/v11/connected/stream-bandit-playlists-v11.0.001-build-018-test.html',h=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
export function patch948(s){
 if(!s.includes('function playlistClient(){')||!s.includes('searchInput835')||!s.includes("q('v11PlaylistRemovalOutput').replaceChildren()"))return null;
 const a=" function clear(){seq++;";
 const b=String.raw`
 let messageSession948=null,playlistWatch948;
 function scrubPlaylistDialog948(){q('v11PlaylistName').value='';q('v11PlaylistDescription').value='';q('v11PlaylistDialogTitle').textContent='Create private playlist';q('v11PlaylistPrivateNotice').textContent='';q('v11PlaylistPrivateNotice').hidden=true;q('v11PlaylistSave').disabled=true;}
 function clear(){scrubPlaylistDialog948();seq++;`;
 const open="  clear();active=session();mode=which;if(!active)";
 const openNext="  if(messageSession948&&!playlistIdentity948(messageSession948))clearPlaylistSession948();clear();active=session();messageSession948=active;mode=which;if(!active)";
 const tail="dlg.addEventListener('close',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden){if(dlg.open)dlg.close();clear();message.textContent='';q('v11PlaylistReload').hidden=true;}});window.addEventListener('pagehide',clear);";
 const next=String.raw`
 function playlistIdentity948(s){const current=session();return !!s&&!!current&&current.token===s.token&&current.until===s.until;}
 function clearPlaylistSession948(){clear();if(dlg.open)dlg.close();message.textContent='';q('v11PlaylistReload').hidden=true;messageSession948=null;}
 function checkPlaylistSession948(){if(active&&!playlistIdentity948(active)||messageSession948&&!playlistIdentity948(messageSession948))clearPlaylistSession948();}
 function startPlaylistWatch948(){clearInterval(playlistWatch948);playlistWatch948=setInterval(checkPlaylistSession948,250);}
 startPlaylistWatch948();
 dlg.addEventListener('close',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clearPlaylistSession948();});window.addEventListener('storage',e=>{if(e.key===null||e.key==='sb-v11-build018-tab-session-v1')checkPlaylistSession948();});window.addEventListener('pagehide',()=>{clearInterval(playlistWatch948);clearPlaylistSession948();});window.addEventListener('pageshow',e=>{if(e.persisted){clearPlaylistSession948();startPlaylistWatch948();}});`;
 const edits=[[a,b],[open,openNext],[tail,next]];if(edits.some(([x])=>s.split(x).length!==2))return null;return edits.reduce((v,[x,y])=>v.replace(x,()=>y),s);
}
export function mount948(inner){return{async fetch(req,env,ctx){const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==O||u.pathname!==P||u.searchParams.has('mode')||!env?.V11_PLAYLIST_DB||!req.headers.get('oai-authenticated-user-id')?.trim()||r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;const html=await r.text(),headers=new Headers(r.headers);let csp=headers.get('content-security-policy')??'',count=0;const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(full,s)=>{const n=patch948(s);if(!n||csp.split(h(s)).length!==2)return full;count++;csp=csp.replace(h(s),h(n));return '<script>'+n+'</script>';});if(count!==1)return new Response(html,r);headers.set('content-security-policy',csp);headers.delete('content-length');headers.delete('etag');return new Response(out,{status:r.status,headers});}}}
