// Pure parser only. Neither entry, classification nor saving contacts a provider.
// Store only canonical provider and opaque identifier; never a user-supplied URL.
// Direct media is deliberately not accepted until an exact owner-approved origin is configured.
const yt=/^[A-Za-z0-9_-]{11}$/;
const vimeo=/^[1-9][0-9]{0,14}$/;
const providerOrigins=new Set(['https://www.youtube.com','https://youtube.com','https://m.youtube.com','https://www.youtube-nocookie.com','https://youtube-nocookie.com']);
export function canonicalExternalDraft(provider,id){
 if(provider==='youtube'&&typeof id==='string'&&yt.test(id))return {provider,id,url:'https://www.youtube.com/watch?v='+id};
 if(provider==='vimeo'&&typeof id==='string'&&vimeo.test(id))return {provider,id,url:'https://vimeo.com/'+id};
 return null;
}
export function parseExternalDraftLink(raw){
 if(typeof raw!=='string'||raw.length>2048||raw!==raw.trim()||!raw.startsWith('https://')||/[^\x21-\x7e]|\\/.test(raw))return null;
 // Exact lexical authority rejects encoded hosts, ports (even explicit default port), credentials and dot-suffix tricks.
 if(!/^https:\/\/(?:www\.youtube\.com|youtube\.com|m\.youtube\.com|www\.youtube-nocookie\.com|youtube-nocookie\.com|youtu\.be|vimeo\.com|www\.vimeo\.com|player\.vimeo\.com)(?:\/|$)/.test(raw))return null;
 let u;try{u=new URL(raw)}catch{return null}
 if(u.protocol!=='https:'||u.username||u.password||u.port||u.hash||/%|\.{2}|\/\.\//.test(raw.slice(raw.indexOf('/',8))))return null;
 // Only recognised ordinary sharing metadata is ignored; never persist it.
 const keys=[...u.searchParams.keys()];if(new Set(keys).size!==keys.length)return null;
 const extra=keys.filter(k=>k!=='v');if(extra.some(k=>!['si','t','start','feature'].includes(k)))return null;
 if(u.origin==='https://youtu.be'){
  if(keys.includes('v'))return null;return canonicalExternalDraft('youtube',u.pathname.match(/^\/([A-Za-z0-9_-]{11})\/?$/)?.[1]);
 }
 if(providerOrigins.has(u.origin)){
  if(u.pathname==='/watch'){if(u.searchParams.getAll('v').length!==1)return null;return canonicalExternalDraft('youtube',u.searchParams.get('v'));}
  if(keys.includes('v'))return null;return canonicalExternalDraft('youtube',u.pathname.match(/^\/(?:embed|live|shorts)\/([A-Za-z0-9_-]{11})\/?$/)?.[1]);
 }
 // Vimeo private hashes, signed queries or path tokens are not accepted.
 if(keys.length||u.search)return null;
 if(['https://vimeo.com','https://www.vimeo.com'].includes(u.origin))return canonicalExternalDraft('vimeo',u.pathname.match(/^\/([1-9][0-9]{0,14})\/?$/)?.[1]);
 if(u.origin==='https://player.vimeo.com')return canonicalExternalDraft('vimeo',u.pathname.match(/^\/video\/([1-9][0-9]{0,14})\/?$/)?.[1]);
 return null;
}
