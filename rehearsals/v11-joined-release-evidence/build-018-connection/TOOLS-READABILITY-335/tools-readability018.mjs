import {adminReadabilityHash,adminReadabilityScript} from './admin-readability018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',prefix='/v11/connected/stream-bandit-',tail='-v11.0.001-build-018-test.html';
export function toolsReadabilityRoute(u){
 if(u.origin!==origin)return false;
 const n=u.pathname.slice(prefix.length,-tail.length);
 if(u.pathname!==prefix+n+tail||!['tools','policy-centre'].includes(n))return false;
 const names=n==='tools'?['tool','utm_source']:['policy','utm_source'];
 return [...u.searchParams.keys()].every(k=>names.includes(k)&&u.searchParams.getAll(k).length===1&&u.searchParams.get(k).length<=100);
}
export const toolReadabilityCSS=String.raw`
:root[data-account-readability]{font-size:var(--comfort-font,100%)}
:root[data-comfort-contrast="1"]{--readable-line:#607da6;--readable-text:#354665}
:root[data-comfort-contrast="2"]{--readable-line:#233654;--readable-text:#182740}
:root:is([data-comfort-contrast="1"],[data-comfort-contrast="2"]) :is(main,dialog) :is(.card,.hero,button,input,textarea,select,nav a){border-color:var(--readable-line)}
:root:is([data-comfort-contrast="1"],[data-comfort-contrast="2"]) :is(main,dialog) :is(.muted,.quiet,.short,.eyebrow){color:var(--readable-text)}
:root[data-reduce-motion="true"] :is(main,dialog),:root[data-reduce-motion="true"] :is(main,dialog) *{animation-duration:.001ms!important;transition-duration:.001ms!important;scroll-behavior:auto!important}
:root[data-account-readability="enlarged"] :is(main,dialog,.card,.hero,.layout,.fields,.grid,nav,.tools,.actions){min-inline-size:0;overflow-wrap:anywhere}
:root[data-account-readability="enlarged"] :is(main,dialog,footer) :is(button,input,textarea,select,a){min-width:0;max-width:100%;white-space:normal;overflow-wrap:anywhere;box-sizing:border-box}
:root[data-account-readability="enlarged"] :is(main,dialog) :is(.tools,.actions,nav){flex-wrap:wrap}
:root[data-account-readability="enlarged"] textarea{white-space:pre-wrap}
@media(max-width:680px){:root[data-account-readability="enlarged"] .layout{grid-template-columns:minmax(0,1fr)}:root[data-account-readability="enlarged"] .fields{grid-template-columns:minmax(0,1fr)}:root[data-account-readability="enlarged"] .policy-phone-picker nav{grid-template-columns:minmax(0,1fr)}}
`;
export function mountToolsReadability(worker){return{async fetch(req,env,ctx){
 const r=await worker.fetch(req,env,ctx),u=new URL(req.url);
 if(req.method!=='GET'||!toolsReadabilityRoute(u)||r.status!==200||!env?.V11_PLAYLIST_DB||Date.now()>=Date.UTC(2027,0,24)||!r.headers.get('content-type')?.includes('text/html'))return r;
 const html=await r.text(),h=new Headers(r.headers),csp=h.get('content-security-policy')??'';
 if(!html.includes('<main')||html.includes('data-tools-readability')||!csp.includes("connect-src 'self'")||!csp.includes('; style-src'))return new Response(html,r);
 h.delete('content-length');h.delete('etag');h.set('content-security-policy',csp.replace(/(^|;\s*)script-src [^;]+/,m=>m+' '+adminReadabilityHash));
 return new Response(html.replace('</head>','<style data-tools-readability>'+toolReadabilityCSS+'</style></head>').replace('</body>','<script>'+adminReadabilityScript+'</script></body>'),{status:r.status,headers:h});
}};}
