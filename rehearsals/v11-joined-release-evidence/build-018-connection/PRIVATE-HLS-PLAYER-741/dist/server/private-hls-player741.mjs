import {createHash} from 'node:crypto';
import {directPlayerScript,directPlayerPath} from './private-direct-player740.mjs';
import {childHtml,childCsp} from './private-hls-player-child741.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html';
export const hlsPlayerPath='/v11/connected/private-hls-player-741-sandbox.html';
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const change=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Private HLS player anchor changed');return s.replace(a,()=>b);};
let script=directPlayerScript;
script=change(script,'MP4 and WebM can play in an isolated browser player if the source host allows it. HLS opens externally for now.','MP4, WebM and HLS can play in an isolated browser player if the source host allows it. HLS requires every playlist and segment to permit anonymous cross-origin access from the same HTTPS host.');
for(const v of ['summary','src','x'])script=change(script,"['mp4','webm'].includes("+v+".provider)","['mp4','webm','hls'].includes("+v+".provider)");
script=change(script,"frame.src='"+origin+directPlayerPath+"';","frame.src=src.provider==='hls'?'"+origin+hlsPlayerPath+"':'"+origin+directPlayerPath+"';");
export const hlsPlayerScript=script,hlsPlayerHash=hash(script);
const fixedHeaders={'cache-control':'private, no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff','x-robots-tag':'noindex, nofollow'};
const childHeaders={...fixedHeaders,'content-type':'text/html; charset=utf-8','content-security-policy':childCsp+'; sandbox allow-scripts; frame-ancestors '+origin};
export function mountHlsPlayer741(inner){return{async fetch(req,env,ctx){
 const u=new URL(req.url);
 if(u.pathname===hlsPlayerPath){
  if(u.origin!==origin||!req.headers.get('oai-authenticated-user-id')?.trim())return new Response('Unauthorized',{status:401,headers:fixedHeaders});
  if(!env?.V11_PLAYLIST_DB||Date.now()>=Date.UTC(2027,0,24)||u.search||!['GET','HEAD'].includes(req.method))return new Response('Unavailable',{status:404,headers:fixedHeaders});
  return new Response(req.method==='HEAD'?null:childHtml,{headers:childHeaders});
 }
 const r=await inner.fetch(req,env,ctx);
 if(req.method!=='GET'||u.origin!==origin||u.pathname!==route||u.searchParams.has('mode')||!env?.V11_PLAYLIST_DB||Date.now()>=Date.UTC(2027,0,24)||r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;
 const h=new Headers(r.headers),html=await r.text(),csp=h.get('content-security-policy')??'',old='<script>'+directPlayerScript+'</script>',frames='frame-src https://www.youtube-nocookie.com/embed/ https://player.vimeo.com/video/ '+origin+directPlayerPath;
 if(html.split(old).length!==2||csp.split(hash(directPlayerScript)).length!==2||csp.split(frames).length!==2)return new Response(html,r);
 h.set('content-security-policy',csp.replace(hash(directPlayerScript),hlsPlayerHash).replace(frames,frames+' '+origin+hlsPlayerPath));h.delete('content-length');h.delete('etag');
 return new Response(html.replace(old,()=>'<script>'+hlsPlayerScript+'</script>'),{status:r.status,headers:h});
}};}
