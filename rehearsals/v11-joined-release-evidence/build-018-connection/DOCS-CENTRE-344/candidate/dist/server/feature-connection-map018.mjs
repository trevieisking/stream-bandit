// A read-only inventory keyed to the original researched matrix, never an entitlement or purchase API.
import {researchedMatrix} from './researched-platform-matrix018.mjs';
const route=(name,suffix='')=>'stream-bandit-'+name+'-v11.0.001-build-018-test.html'+suffix;
const home={
 watch:[route('watch'),'Watch'],search:[route('search'),'Search'],saved:[route('saved'),'Saved'],access:[route('settings','?tab=accessibility'),'Accessibility'],
 channel:[route('channels'),'Channels'],groups:[route('playlists'),'Playlists'],studio:[route('studio'),'Creator Studio'],hosting:[route('studio','?tool=hosting'),'Domain & Hosting'],forms:[route('studio','?tool=forms'),'Studio Forms'],
 review:['stream-bandit-creator-review-11.002.002-test.html','Creator Review'],upload:[route('media-library'),'Upload Video'],settings:[route('settings'),'Settings'],
 artwork:[route('artwork-prep'),'Artwork Prep'],members:[route('creator-admin'),'Creator Members'],owner:[route('platform-owner-admin'),'Platform Owner Admin'],
 release:[route('studio'),'Release preparation'],inbox:[route('site-inbox','?mode=account-pages'),'Creator Inbox'],tools:[route('tools'),'Tools'],
 contact:[route('site-contact'),'Site Contact'],policy:[route('policy-centre'),'Policy Centre'],docs:[route('about','#docs-centre'),'Help & Docs Centre'],pricing:[route('creator-pricing'),'Creator Pricing'],about:[route('about'),'About']
};
const preview=(where,detail)=>({state:'In private preview',where,detail});
const draft=(where,detail)=>({state:'Private draft connection',where,detail});
const planned=(where,detail)=>({state:'Planned · locked',where,detail});
export const addonConnections=Object.freeze({
 extra_channel:preview('channel','Channel views exist. Additional channel creation, allowance and public access are not yet verified.'),
 custom_domain:draft('hosting','Requested hostname saves privately. Registrar availability, purchase, ownership, routing and HTTPS are locked.'),
 web_builder:draft('studio','Account-backed design, page/block editing and private preview exist. Actual publishing and paid block entitlements are locked.'),
 form_builder:draft('forms','Saved forms, placement and private receipts exist. Public visitor submissions and consent/abuse controls are locked.'),
 submission_queue:draft('review','Private creator review is wired; delegated rights and actual publication are locked.'),
 mux_starter:preview('upload','Private upload and signed playback exist. Provider allowance and any paid bundle activation are locked.'),
 mux_growth:planned('settings','Account listing/runtime checks exist, not billed Mux delivery usage. Higher allowance and cost controls are locked.'),
 extra_storage:preview('artwork','Artwork tools and an attributed-size check exist. Real quota, full cost attribution and extra allocation are locked.'),
 live_events:planned('channel','Live event scheduling, broadcast keys, moderation and delivery cost need a separate connection.'),
 analytics_pro:planned('settings','Creator-specific analytics, exports, consent, retention and usage data need verification.'),
 team_seat:planned('members','Creator member views exist; staff invitations, scoped roles and paid seats are not enabled.'),
 backup_pack:draft('release','Private release copies and review exist. Automated backups, restore and actual rollback remain locked.'),
 branding_theme:draft('studio','Saved design and artwork editor exist; public branding rules and paid entitlement remain locked.'),
 user_management:draft('members','Creator member and plan draft controls exist; real enrollment, access and billing require verified permissions.'),
 permissions:draft('owner','Plan availability drafts and platform control preview exist. Actual creator-specific permission and entitlement changes are locked.'),
 collections:preview('groups','Playlists, channels, collections and Player 2 exist. Public group access and plan limits require verification.'),
 metadata_tools:preview('tools','Original metadata, runtime, rating and formatting tools are available in the private preview. Paid packaging is locked.'),
 help_bot_docs:preview('docs','Searchable private Help & Docs Centre explains current workflows and links to the exact tools, policies and contact paths. An automated help bot and premium support service are not active.'),
 business_messaging:draft('inbox','Private creator form/contact inbox exists. General business messaging and delivery are locked.'),
 domain_email_setup:planned('hosting','Mailbox provider, domain verification, delivery, pricing and explicit consent are required.'),
 white_label:draft('studio','Brand and theme settings exist; public white-label entitlement and free-plan fallback are locked.'),
 platform_builder:preview('owner','Platform Owner Admin and original matrix exist; internal role never for sale. Real platform-wide enforcement is locked.'),
 priority_support:planned('contact','Support contact exists. Paid priority contract, routing and response commitments are not active.'),
 migration_pack:planned('studio','Legacy page references exist; migration service and authorized, verified imports require separate work.')
});
const a=id=>addonConnections[id];
export const planConnections=Object.freeze({
 free:[preview('watch','Private playback works; public viewing remains release-locked.'),preview('search','Search exists in private preview.'),preview('saved','Saved list controls exist.'),preview('watch','Resume/history exist in private preview.'),preview('access','Accessibility and player controls exist; verify actual saved player preferences.')],
 viewer_plus:[planned('members','Real member-content access requires creator-scoped entitlements.'),preview('saved','Saved lists are present; no paid viewer activation.'),planned('about','Early access programme is not enabled.'),a('help_bot_docs')],
 creator_starter:[a('extra_channel'),a('submission_queue'),a('collections'),preview('channel','My Channel and Channels are in the preview; public page release pending.'),a('extra_storage')],
 creator_growth:[a('extra_channel'),a('custom_domain'),a('web_builder'),a('form_builder'),a('analytics_pro'),a('submission_queue')],
 creator_pro:[a('web_builder'),a('mux_starter'),a('extra_storage'),a('submission_queue'),a('collections'),a('priority_support')],
 studio_business:[a('team_seat'),a('user_management'),a('permissions'),a('backup_pack'),a('analytics_pro'),a('live_events')],
 platform_owner:[a('platform_builder'),a('platform_builder'),a('extra_channel'),a('permissions'),planned('pricing','Revenue tools and actual billing are locked.'),a('mux_growth')],
 enterprise:[a('priority_support'),a('migration_pack'),planned('studio','Dedicated backend contracts and isolation must be designed.'),planned('members','SSO and compliance need provider selection and verification.'),planned('policy','Custom contracts require separate legal and pricing review.'),a('migration_pack')]
});
export const releaseConnections=Object.freeze([
 ['Publish website',planned('studio','Private preview and release checks are ready; public publishing, rollback and site access must be verified.')],
 ['Account registration',planned('members','Public sign-up remains intentionally closed. Never create a signup path before approval.')],
 ['Creator subscriptions and checkout',draft('pricing','Creator plans are saved drafts. Payment, subscription lifecycle, charges and entitlements are locked.')],
 ['Moderation and suspension',draft('owner','Owner moderation controls exist; actual account restrictions need verified server rights.')],
 ['Usage allowances',preview('settings','Metadata checks exist. Actual billed video and complete storage costs, warnings and limits are pending.')],
 ['Domain purchasing & hosting',a('custom_domain')]
]);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const row=(name,item,kind='feature')=>{
 const [url,label]=home[item.where];
 return '<article class="card sb-feature-row"><h3>'+esc(name)+'</h3><p><span class="status">'+esc(item.state)+'</span></p><p>'+esc(item.detail)+'</p><div class="sb-feature-actions"><a href="'+esc(url)+'">'+esc('Open '+label)+'</a><button type="button" disabled aria-label="'+esc(name+' activation unavailable')+'">Locked</button></div></article>';
};
export const featureMapSection='<section id="connections" aria-labelledby="connections-title"><h2 id="connections-title">Feature connections &amp; locked actions</h2><p class="short">A home for every feature in the researched matrix. Linked screens are available for private review. Locked buttons are intentional: a preview or saved draft is not an activated paid feature or a public release.</p><details open><summary>Core release gates · '+releaseConnections.length+'</summary><div class="grid">'+releaseConnections.map(([n,v])=>row(n,v)).join('')+'</div></details><details><summary>All '+researchedMatrix.addons.length+' original add-ons · feature homes</summary><div class="grid">'+researchedMatrix.addons.map(x=>row(x.name,addonConnections[x.id],'addon')).join('')+'</div></details><details><summary>All '+researchedMatrix.plans.reduce((n,p)=>n+p.includes.length,0)+' original plan features · by plan</summary>'+researchedMatrix.plans.map(p=>'<details><summary>'+esc(p.name)+(p.id==='platform_owner'?' · internal reference, not for sale':'')+'</summary><div class="grid">'+p.includes.map((n,i)=>row(n,planConnections[p.id][i])).join('')+'</div></details>').join('')+'</details></section>';
// The original matrix remains intact; these three old status-summary sentences were overtaken by later wiring.
export const summaryUpdates=[
 ['Builder, menus, device previews and branding are in the private preview. Verify account-backed drafts, page publishing, custom domain setup and the free-plan brand before offering hosted sites.','Account-backed private designs, pages, forms and requested addresses exist. Verify real signed-in behavior, publishing, domain and hosting activation, and the free-plan brand before offering hosted sites.'],
 ['Playlists, channels, collections and Player 2 exist. Wire Upload/Edit placement, check it with signed-in accounts and finish real playlist playback checks. Do not publish private uploads.','Playlists, channels, collections and Player 2 exist, with private Upload/Edit grouping drafts. Verify real account membership, saved placement and playback; public visitor access remains locked.'],
 ['“Partial” means something works in the private preview, not that the full feature is ready to sell.','“Partial” means something works in the private preview, not that the full feature is ready to sell. The Feature connections map below records the latest wiring and remaining locked actions.'],
 ['The form designer, Add block → Form and sample receipts work in preview. Connect real submissions to the correct creator inbox and verify review queues are scoped per creator.','Account-backed forms, private receipt delivery and creator-review drafts exist. Verify real creator-specific isolation, public visitor delivery and delegated reviews before release.']
];
export const featureMapStyle='<style data-feature-connection-map>.sb-feature-row{display:flex;flex-direction:column}.sb-feature-actions{display:flex;align-items:center;flex-wrap:wrap;gap:.6rem;margin-top:auto}.sb-feature-actions a,.sb-feature-actions button{min-height:44px;display:inline-flex;align-items:center;padding:.48rem .7rem;border:1px solid var(--line);border-radius:10px;font:inherit;font-weight:700}.sb-feature-actions button:disabled{background:#edf1f6;color:#435273;cursor:not-allowed}.sb-feature-row h3{overflow-wrap:anywhere}</style>';
export function mountFeatureConnectionMap(existing){return {async fetch(req,env,ctx){
 const r=await existing.fetch(req,env,ctx),u=new URL(req.url);
 if(req.method!=='GET'||r.status!==200||u.pathname!=='/v11/connected/'+route('future-pricing')||!r.headers.get('content-type')?.includes('text/html'))return r;
 const html=await r.text(),headers=new Headers(r.headers);headers.delete('content-length');headers.delete('etag');
 if(!html.includes('<section id="research">')||html.includes('id="connections"'))return new Response(html,{status:r.status,headers});
 let current=html;for(const [before,after] of summaryUpdates)current=current.replace(before,after);
 return new Response(current.replace('</head>',featureMapStyle+'</head>').replace('<a href="#research">Researched matrix</a>','<a href="#connections">Feature connections</a><a href="#research">Researched matrix</a>').replace('<section id="research">',featureMapSection+'<section id="research">'),{status:r.status,headers});
}};}
