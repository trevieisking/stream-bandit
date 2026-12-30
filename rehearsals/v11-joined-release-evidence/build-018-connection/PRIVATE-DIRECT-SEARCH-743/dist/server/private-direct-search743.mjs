import {createHash} from 'node:crypto';
import {externalFullSearchScript} from './private-external-search733.mjs';
import {headerPrivateDirectory736,headerPrivateDirectory736Hash} from './header-private-directory736.mjs';
import {sameDirectSummary742} from './private-direct-locator742.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',prefix='/v11/connected/',searchPath=prefix+'stream-bandit-search-v11.0.001-build-018-test.html',cutoff=Date.UTC(2027,0,24);
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Direct search anchor changed: '+a.slice(0,70));return s.replace(a,()=>b);};
export function projectDirectSearch743(d){
 if(!d||typeof d!=='object'||Array.isArray(d)||Object.keys(d).sort().join(',')!=='drafts,ok'||d.ok!==true||!Array.isArray(d.drafts)||d.drafts.length>20||!d.drafts.every(x=>sameDirectSummary742(x,x))||new Set(d.drafts.map(x=>x.id)).size!==d.drafts.length)throw Error('Unverified direct video links');
 return {rows:d.drafts.map(x=>({kind:'external',title:x.title,description:x.description,terms:x.provider==='hls'?'HLS M3U8':x.provider.toUpperCase(),url:'stream-bandit-media-library-v11.0.001-build-018-test.html?'+new URLSearchParams({directLink:x.id,directRevision:String(x.revision)}),privateDirectory:true})),atLimit:d.drafts.length===20};
}
export function projectQuickDirect743(d){
 const v=projectDirectSearch743(d);
 return {rows:v.rows.map(x=>({privateExternal:true,externalLink:x.url,title:x.title,description:x.description,providerLabel:x.terms,year:'',rating:'',runtime:'',director:'',cast:'',genres:[],artwork:''})),atLimit:v.atLimit};
}
let s=externalFullSearchScript;
s=once(s,' function globalSearch(data){',sameDirectSummary742.toString()+'\n'+projectDirectSearch743.toString()+'\n function globalSearch(data){');
s=once(s,"const sources=[['external',","const sources=[['direct','/v11/api/private-direct-source-draft',{action:'list'}],['external',");
s=once(s,"return type==='external'?projectPrivateExternalSearch(data):projectPrivateSearchRows(type,data);","return type==='direct'?projectDirectSearch743(data):type==='external'?projectPrivateExternalSearch(data):projectPrivateSearchRows(type,data);");
export const directFullSearch743=s,directFullSearchHash743=hash(s);
let h=headerPrivateDirectory736;
h=once(h,' function best(items,term){',sameDirectSummary742.toString()+'\n'+projectDirectSearch743.toString()+'\n'+projectQuickDirect743.toString()+'\n function best(items,term){');
h=once(h,"const sources=[['genre',","const sources=[['direct','/v11/api/private-direct-source-draft',{action:'list'}],['genre',");
h=once(h,"const {rows,atLimit}=projectQuickPrivateDirectory(entry.kind,entry.data);","const {rows,atLimit}=entry.kind==='direct'?projectQuickDirect743(entry.data):projectQuickPrivateDirectory(entry.kind,entry.data);");
export const directHeaderSearch743=h,directHeaderSearchHash743=hash(h);
export function mountDirectSearch743(inner){return{async fetch(req,env,ctx){
 const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==origin||!u.pathname.startsWith(prefix)||!u.pathname.endsWith('.html')||u.pathname.includes('site-preview')||u.pathname.includes('site-contact')||['sample','legacy','visitor'].includes(u.searchParams.get('mode'))||!env?.V11_PLAYLIST_DB||Date.now()>=cutoff||r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;
 const h=new Headers(r.headers);let csp=h.get('content-security-policy')??'',html=await r.text(),changed=false;
 const pairs=[[headerPrivateDirectory736,directHeaderSearch743,headerPrivateDirectory736Hash,directHeaderSearchHash743]];
 if(u.pathname===searchPath&&!u.searchParams.has('mode'))pairs.push([externalFullSearchScript,directFullSearch743,hash(externalFullSearchScript),directFullSearchHash743]);
 for(const [old,next,oldHash,newHash] of pairs){const needle='<script>'+old+'</script>';if(html.split(needle).length!==2||csp.split(oldHash).length!==2)continue;html=html.replace(needle,()=>'<script>'+next+'</script>');csp=csp.replace(oldHash,newHash);changed=true;}
 if(!changed)return new Response(html,r);
 h.set('content-security-policy',csp);h.delete('content-length');h.delete('etag');return new Response(html,{status:r.status,headers:h});
}};}
