import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
const m=JSON.parse(readFileSync(new URL('./matrix.json',import.meta.url),'utf8'));
const dest=process.argv[2];assert(dest&&!dest.includes('.sites-checkout'));
const e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const price=n=>'£'+n.toLocaleString('en-GB',{maximumFractionDigits:2});
const page='stream-bandit-future-pricing-v11.0.001-build-018-test.html',about='stream-bandit-about-v11.0.001-build-018-test.html';
const sources=['dbae900d65fc9057814267aca5c6b5e954a09342','cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d'].map(sha=>'https://github.com/trevieisking/stream-bandit/blob/'+sha+'/plans-pricing-feature-shop-v7-11-3-test.html');
const groups=[
 ['01','Creator publishing','Partial','Builder, menus, device previews and branding are in the private preview. Verify account-backed drafts, page publishing, custom domain setup and the free-plan brand before offering hosted sites.'],
 ['02','Organise and play video','Partial','Playlists, channels, collections and Player 2 exist. Wire Upload/Edit placement, check it with signed-in accounts and finish real playlist playback checks. Do not publish private uploads.'],
 ['03','Forms and visitor submissions','Preview only','The form designer, Add block → Form and sample receipts work in preview. Connect real submissions to the correct creator inbox and verify review queues are scoped per creator.'],
 ['04','Storage and delivery allowances','Open','Signed Mux playback and owner uploads work in the private preview. Measure video delivery and image storage separately; verify warnings, limits and metering before giving either an allowance. No charge per subscriber.'],
 ['05','Team controls and paid extras','Open','Verify creator-scoped roles, billing eligibility, backups and usage evidence independently. Buying a plan must never grant platform Admin or Owner. Live events, support packages and white-label offers are later work.']
];
const map={
 extra_channel:['Partial','Channels exist; creator-controlled creation and tier caps are not verified.'],
 custom_domain:['Open','Test verified creator-owned DNS, HTTPS, routing and fallback.'],
 web_builder:['Partial','Studio previews exist; verify account-backed page edits and publication.'],
 form_builder:['Preview only','Connect published form blocks to the correct creator inbox.'],
 submission_queue:['Preview only','Verify submission → creator review → authorised publication.'],
 mux_starter:['Partial','Signed preview playback works; verify creator ownership and allowance enforcement.'],
 mux_growth:['Open','Prove delivery metering, renewal, warnings and caps before promising more hours.'],
 extra_storage:['Partial','Artwork is connected; verify per-creator usage and enforcement.'],
 live_events:['Later','No live events allowance is connected or verified.'],
 analytics_pro:['Open','Verify creator-scoped usage, totals and exports.'],
 team_seat:['Open','Verify invitations, team scope and access removal. No platform roles via plans.'],
 backup_pack:['Open','Prove creator data backup and restore; preview rollback is not sufficient.'],
 branding_theme:['Partial','Studio branding previews exist; verify saved/public output and free-plan branding.'],
 user_management:['Preview only','Carry over tested role controls with creator and platform-owner boundaries.'],
 permissions:['Preview only','Verify action-level server enforcement independently of pricing.'],
 collections:['Partial','Browse and queues exist; Upload/Edit placement awaits a signed hosted check.'],
 metadata_tools:['Partial','Private edit handles core metadata; check quality helpers and all authorised sources.'],
 help_bot_docs:['Partial','About and help references exist; verify creator help and any future bot.'],
 business_messaging:['Later','Scope creator contact separately; do not bring the social inbox back.'],
 domain_email_setup:['Later','Define and verify onboarding steps first.'],
 white_label:['Later','Verify paid branding rules without removing free-plan branding.'],
 platform_builder:['Internal','Platform operations only; never a paid platform role.'],
 priority_support:['Later','Define response coverage before offering it.'],
 migration_pack:['Later','Verify migration and rollback scope before offering it.']
};
assert.deepEqual(Object.keys(map).sort(),m.research.addons.map(a=>a.id).sort());
const badge=t=>'<span class="status">'+e(t)+'</span>';
const eligible=ids=>ids.map(id=>{const p=m.research.plans.find(x=>x.id===id);assert(p);return p.id==='platform_owner'?'Platform Owner (internal only)':p.name;}).join(', ');
const blocks=groups.map(([n,h,s,b])=>'<article class="card"><p class="kicker">'+n+' • '+badge(s)+'</p><h3>'+e(h)+'</h3><p>'+e(b)+'</p></article>').join('');
const plans=m.research.plans.map(p=>'<article class="card"><h3>'+e(p.name)+'</h3><p>'+ (p.id==='platform_owner'?badge('Internal role, not for sale'):badge(price(p.price)+' / month · historical'))+'</p><ul>'+p.includes.map(x=>'<li>'+e(x)+'</li>').join('')+'</ul></article>').join('');
const addons=m.research.addons.map(a=>'<article class="card"><p class="kicker">'+e(a.cat)+' • '+badge(map[a.id][0])+'</p><h3>'+e(a.name)+'</h3><p>'+e(map[a.id][1])+'</p><p class="history">Historical: '+(a.id==='platform_builder'?'internal only':price(a.price))+' · '+e(a.desc)+'</p><p class="history">Earlier plan mapping: '+e(eligible(a.plans))+'</p></article>').join('');
const later=m.placeholder.plans.map(([id,n,p])=>'<li>'+e(n)+' <strong>'+e(id==='owner'?'Internal role, not for sale':price(p))+'</strong></li>').join('');
const ideas=m.placeholder.names.map((n,i)=>'<li>'+e(n)+' <strong>'+e(price(m.placeholder.prices[i]))+'</strong></li>').join('');
const html=`<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Future Pricing · Stream Bandit V11</title><style>
:root{color-scheme:light;--ink:#15234d;--muted:#435273;--line:#cbd9ed;--blue:#174eaa}*{box-sizing:border-box}body{margin:0;background:linear-gradient(150deg,#e4f3ff,#f3eeff 46%,#effaf4);color:var(--ink);font:1rem/1.55 system-ui,sans-serif}main{max-width:72rem;margin:auto;padding:clamp(.85rem,3vw,2.5rem)}a{color:var(--blue);text-underline-offset:.2em}a:focus-visible,summary:focus-visible{outline:3px solid var(--blue);outline-offset:4px}.top{display:flex;gap:.75rem;align-items:center;justify-content:space-between;flex-wrap:wrap}.hero,.card,details{border:1px solid var(--line);background:#fff;border-radius:1.1rem;padding:clamp(.9rem,2.5vw,1.4rem);overflow-wrap:anywhere}.hero{margin:1rem 0;background:linear-gradient(110deg,#fff,#eef4ff)}h1{font-size:clamp(2rem,6vw,3.7rem);line-height:1.07;letter-spacing:-.03em;margin:.3rem 0}h2{margin-bottom:.25rem}h3,p{margin:.35rem 0 .65rem}.kicker,.history{color:var(--muted);font-size:.9rem}.status{font-size:.82rem;font-weight:700;display:inline-block;background:#e2edff;border:1px solid #bfd3f5;padding:.15rem .55rem;border-radius:999px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr));gap:.8rem;margin:.85rem 0}nav{display:flex;flex-wrap:wrap;gap:.55rem 1rem;margin-top:1rem}details{margin:1rem 0}summary{font-weight:750;cursor:pointer}summary a{display:inline-block}ul{padding-left:1.15rem}.short{max-width:68ch}li+li{margin-top:.25rem}
</style></head><body><main><header class="top"><a href="${about}">← Back to About</a>${badge('Private V11 · planning only')}</header>
<section class="hero" aria-labelledby="title"><p class="kicker">STREAM BANDIT / PRODUCT PLANNING</p><h1 id="title">Future Pricing</h1><p class="short">The original Pricing Matrix, brought into V11 as a checklist of what we need to build, connect or verify before selling anything.</p><p><strong>No charges, checkout or plan changes.</strong> The amounts below are historical, not current offers.</p><nav aria-label="On this page"><a href="#next">What needs work</a><a href="#research">Researched matrix</a><a href="#later">Later placeholder</a></nav></section>
<section id="next"><h2>What needs work first</h2><p class="short">“Partial” means something works in the private preview, not that the full feature is ready to sell.</p><div class="grid">${blocks}</div></section>
<section id="research"><h2>Researched matrix</h2><p><a href="${sources[0]}">Original 3 June source</a> · 8 historical entries · 24 add-ons</p><details><summary>Plan features</summary><div class="grid">${plans}</div></details><details><summary>24 add-ons and their V11 gaps</summary><div class="grid">${addons}</div></details></section>
<section id="later"><h2>Later placeholder</h2><p class="short">Kept separately so its lower figures never overwrite the researched ladder. <a href="${sources[1]}">Read the later source</a>.</p><details><summary>Later plans and add-on ideas</summary><div class="grid"><article class="card"><h3>Plan labels</h3><ul>${later}</ul></article><article class="card"><h3>24 add-on ideas</h3><ul>${ideas}</ul></article></div></details></section>
</main></body></html>`;
const server=join(dest,'connected018.mjs');
const old=readFileSync(server,'utf8');
const assets=(await import(pathToFileURL(join(dest,'preview018-assets.mjs')).href)).default;
assert.match(assets[about],/<h1>About<\/h1>/);
const swap=(s,a,b)=>{assert.equal(s.split(a).length,2,a);return s.replace(a,()=>b);};
let next="import {futurePricingPage} from './future-pricing018.mjs';\n"+old;
next=swap(next,"  if(name===submissionName||name===creatorReviewName){",
 `  if(name==='${page}')return new Response(request.method==='HEAD'?null:futurePricingPage,{headers:{...headers,'content-security-policy':"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"}});\n  if(name===submissionName||name===creatorReviewName){`);
next=swap(next,"   const sample=linked.replace(",`   const linkedPricing=name==='${about}'?linked.replace('<h1>About</h1>','<h1>About</h1><p><a class="button" href="${page}">Future Pricing</a></p>'):linked;\n   const sample=linkedPricing.replace(`);
writeFileSync(join(dest,'future-pricing018.mjs'),'export const futurePricingPage='+JSON.stringify(html)+';\n');
writeFileSync(server,next);
