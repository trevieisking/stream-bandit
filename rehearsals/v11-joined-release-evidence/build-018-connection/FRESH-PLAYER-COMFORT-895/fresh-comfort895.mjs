import {createHash} from 'node:crypto';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-player-v11.0.001-build-018-test.html';
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const exactly=(s,a,b)=>s.split(a).length===2?s.replace(a,()=>b):null;
export function patch895(s){
 if(!s.includes('const accountComfort=(')||!s.includes('function bindBlueMedia('))return null;
 // Explicit preference click rechecks the account before applying. Manual gain remains available.
 const old="return {current,start};",fresh="return {current,start,refresh};";
 let n=exactly(s,old,fresh);if(!n)return null;
 const oldClick="node('Boost').onchange=()=>void apply(Number(node('Boost').value));\n node('Preferred').onclick=()=>{const p=accountComfort.current();if(!p){if(visible())node('Gain').textContent='Account boost preference unavailable. Choose a manual setting if needed.';return;}void apply(p.sound/100);};";
 const next=`let preferredRequest895=0;
 node('Boost').onchange=()=>{preferredRequest895++;void apply(Number(node('Boost').value));};
 node('Preferred').onclick=async()=>{
  if(!visible()||applying)return;
  const n=++preferredRequest895,src=video.currentSrc,button=node('Preferred');
  button.disabled=true;node('Gain').textContent='Checking your current saved boost preference…';
  try{
   await accountComfort.refresh(true);
   if(n!==preferredRequest895||!visible()||button!==node('Preferred')||src!==video.currentSrc||document.hidden)return;
   const p=accountComfort.current();if(!p){node('Gain').textContent='Account boost preference unavailable. Choose a manual setting if needed.';return;}
   await apply(p.sound/100);
  }finally{if(visible()&&button===node('Preferred')&&!applying)button.disabled=false;}
 };`;
 return exactly(n,oldClick,next);
}
export function mount895(inner){return {async fetch(req,env,ctx){const r=await inner.fetch(req,env,ctx),u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==origin||u.pathname!==path||u.searchParams.has('mode')||!req.headers.get('oai-authenticated-user-id')?.trim()||r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;
 const html=await r.text(),h=new Headers(r.headers);let csp=h.get('content-security-policy')??'',count=0;
 const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(full,s)=>{const n=patch895(s);if(!n||csp.split(hash(s)).length!==2)return full;count++;csp=csp.replace(hash(s),hash(n));return '<script>'+n+'</script>';});
 if(count!==1)return new Response(html,r);h.delete('content-length');h.delete('etag');h.set('content-security-policy',csp);return new Response(out,{status:r.status,headers:h});}};}
