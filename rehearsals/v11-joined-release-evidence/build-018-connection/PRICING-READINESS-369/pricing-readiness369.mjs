import {createHash} from 'node:crypto';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-future-pricing-v11.0.001-build-018-test.html',base='stream-bandit-studio-v11.0.001-build-018-test.html';
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Pricing checkpoint anchor changed: '+a.slice(0,100));return s.replace(a,()=>b)};
export const revisions=[
 ['Connection checkpoint · 26 December 2026 (verified through private snapshot 279).','Connection checkpoint · 27 December 2026 (verified through private snapshot 338).'],
 ['V11 owner-only connected snapshot 279 completed 313 automated checks; current approved designs and fallback remain preserved. Chatternet shared-backend rehearsal work is separately recorded.','V11 owner-only snapshot 338 completed 416 automated checks; approved private designs and rollback remain preserved. Chatternet local shared-backend checks are separately recorded; its protected hosted integration is not yet verified.'],
 ['Legacy title detachment is awaiting specific approval.','Any further unmatched source removal requires exact source and ownership checks.'],
 ['Own private channel creation and editing are connected; actual allowance and public access remain locked.','Own private channel creation and editing, saved group placement and exact My Channel group cover controls are connected; plan allowances and public access remain locked.'],
 ['My Channel and Channels are in the preview; public page release pending.','My Channel shows the current owned channels, private playlists and collections with their exact cover controls. Default avatar/banner and name edits passed locally but are not hosted; public channel pages remain locked.'],
 ['Owned private group creation/editing, placement and Player 2 are connected. Public access, actual hosted non-owner playback and plan limits remain unverified.','Own private playlist/channel/collection create/edit, saved placement, cover editing, Share and Player 2 are connected privately. Public access, real non-owner playback and plan limits remain unverified.'],
 ['Account-backed design, page/block editing, private group/video placement and saved release copies are connected. Public publishing and paid block entitlements are locked.','Account-backed design, page/block/form duplication, saved-page search and private group/video placement are connected. Public publishing and paid block entitlements remain locked.'],
 ['Saved forms, placement and private receipts exist. Public visitor submissions and consent/abuse controls are locked.','Saved form definitions, placement, private receipts, search and exact form-use/deletion review are connected. Public visitor submissions and consent/abuse controls remain locked.'],
 ['Private creator review and active-site receipt decisions are connected; proposed reviewer destinations are not actual delegated rights. Publication remains locked.','Private creator review and active-site receipt decisions, exact archive/restore and filters are connected. Proposed reviewer destinations are not delegated rights. Publication remains locked.'],
 ['Private creator form/contact inbox exists. General business messaging and delivery are locked.','Private creator form/contact inbox, exact receipt search and CSV/export controls are connected; general business messaging and external delivery remain locked.'],
 ['Live event scheduling, broadcast keys, moderation and delivery cost need a separate connection.','Private event schedule drafts passed local tests but are not hosted. Broadcast keys, moderation, viewer access and delivery cost remain locked.'],
 ['Creator member and plan draft controls exist; real enrollment, access and billing require verified permissions.','Creator member search, private plan quotes and outdated-quote review are connected. Real enrolment, access and billing remain locked.'],
 ['Creator plans are saved drafts. Payment, subscription lifecycle, charges and entitlements are locked.','Creator tiers/deals and private member quote impact are connected drafts. Payment, subscription lifecycle, charges and entitlements remain locked.'],
 ['Creator-specific 30-day activity counts and CSV export are connected privately; visitor analytics, consent, retention and billed usage still need verification.','Creator-specific 30-day activity counts and CSV export are connected privately; visitor analytics, consent, retention and billed usage remain unverified.']
];
const controls='<div id="v11FeatureFilters" class="sb-feature-actions"><button id="v11FeatureFilterOpen" type="button">Filter feature connections</button><button id="v11FeatureFilterClear" type="button" hidden>Clear filters</button><p id="v11FeatureFilterStatus" role="status">Showing all connection entries.</p></div><dialog id="v11FeatureFilterDialog" aria-labelledby="v11FeatureFilterTitle"><div class="v11-feature-filter-content"><h2 id="v11FeatureFilterTitle">Filter feature connections</h2><p>Search the existing connection checklist. Prices and plan entitlements do not change.</p><label for="v11FeatureQuery">Search features</label><input id="v11FeatureQuery" type="search" maxlength="150"><label for="v11FeatureState">Connection status</label><select id="v11FeatureState"><option value="">All statuses</option><option>In private preview</option><option>Private draft connection</option><option>Planned · locked</option></select><div class="sb-feature-actions"><button id="v11FeatureFilterCancel" type="button">Cancel</button><button id="v11FeatureFilterApply" type="button">Apply filters</button></div></div></dialog>';
const style='<style data-v11-feature-filter>#v11FeatureFilterDialog{position:fixed!important;inset:0!important;width:100vw!important;max-width:none!important;height:100dvh!important;max-height:none!important;margin:0!important;box-sizing:border-box;border:0;background:#f4f7ff;color:#17213b;padding:0;overflow:auto}#v11FeatureFilterDialog::backdrop{background:#f4f7ff}.v11-feature-filter-content{max-width:760px;margin:auto;padding:clamp(1rem,3vw,2rem);display:grid;gap:1rem}.v11-feature-filter-content input,.v11-feature-filter-content select{width:100%;box-sizing:border-box;min-width:0;min-height:44px}#connections [hidden]{display:none!important}#v11FeatureFilters{align-items:center;margin-block:.75rem}</style>';
export function featureFilterClient(){
 const root=document.getElementById('connections'),dialog=document.getElementById('v11FeatureFilterDialog');if(!root||!dialog)return;
 const query=document.getElementById('v11FeatureQuery'),state=document.getElementById('v11FeatureState'),status=document.getElementById('v11FeatureFilterStatus'),clear=document.getElementById('v11FeatureFilterClear');
 const rows=[...root.querySelectorAll('.sb-feature-row')],details=[...root.querySelectorAll('details')],normal=new Map(details.map(x=>[x,x.open]));let active={query:'',state:''};
 function apply(q,t){active={query:q,state:t};const words=q.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);let count=0;
  for(const r of rows){const text=r.textContent.toLocaleLowerCase(),match=(!t||r.querySelector('.status')?.textContent===t)&&words.every(w=>text.includes(w));r.hidden=!match;if(match)count++;}
  for(const d of details){const visible=[...d.querySelectorAll('.sb-feature-row')].some(r=>!r.hidden);d.hidden=!visible;d.open=q||t?visible:normal.get(d);}
  clear.hidden=!q&&!t;status.textContent=q||t?count+' of '+rows.length+' connection entries match.':rows.length+' connection entries. All activation controls remain locked.';
 }
 document.getElementById('v11FeatureFilterOpen').onclick=()=>{query.value=active.query;state.value=active.state;dialog.showModal();query.focus();};
 document.getElementById('v11FeatureFilterCancel').onclick=()=>dialog.close();
 document.getElementById('v11FeatureFilterApply').onclick=()=>{apply(query.value.slice(0,150).trim(),state.value);dialog.close();};
 clear.onclick=()=>apply('','');status.textContent=rows.length+' connection entries. All activation controls remain locked.';
}
const client='('+featureFilterClient.toString()+')();';
export function patchPricing(html){
 let updated=html;for(const [a,b] of revisions){if(!updated.includes(a))throw Error('Missing actual verified status: '+a);updated=updated.replaceAll(a,b);}
 // Change only exact rows/routes and one verified status category, never matrix prices or feature labels.
 updated=updated.replace(/<article class="card sb-feature-row">[\s\S]*?<\/article>/g,r=>{
  const label=/<h3>([^<]+)<\/h3>/.exec(r)?.[1]??'';
  if(['Analytics Pro','Analytics starter'].includes(label))r=r.replace('Planned · locked','Private draft connection');
  if(['Collections / Group Play','Collections'].includes(label))r=r.replace('stream-bandit-playlists-v11.0.001-build-018-test.html','stream-bandit-collections-v11.0.001-build-018-test.html').replace('Open Playlists','Open Collections');
  if(label==='Basic channel page')r=r.replace('stream-bandit-channels-v11.0.001-build-018-test.html','stream-bandit-my-channel-v11.0.001-build-018-test.html').replace('Open Channels','Open My Channel');
  if(['Publish website','Backup / Safety Pack','Backup safety pack'].includes(label))r=r.replace('href="'+base+'"','href="'+base+'?tool=release"');
  return r;
 });
 const anchor='<section id="connections" aria-labelledby="connections-title"><h2 id="connections-title">Feature connections &amp; locked actions</h2>';
 updated=once(updated,anchor,anchor+controls);
 return once(updated,'</head>',style+'</head>').replace('</body>','<script>'+client+'</script></body>');
}
export function mountPricingReadiness(next){return {async fetch(req,env,ctx){
 const r=await next.fetch(req,env,ctx),u=new URL(req.url);if(r.status!==200||u.origin!==origin||u.pathname!==path||u.searchParams.has('mode')||req.method!=='GET'||!env?.V11_PLAYLIST_DB)return r;
 const html=await r.text(),h=new Headers(r.headers),csp=h.get('content-security-policy')||'';if(!csp.includes("default-src 'none'")||csp.includes('script-src'))return new Response(html,r);
 let out;try{out=patchPricing(html);}catch{return new Response(html,r);}
 h.set('content-security-policy',csp+"; script-src "+hash(client));h.delete('content-length');h.delete('etag');return new Response(out,{status:r.status,headers:h});
}}}
