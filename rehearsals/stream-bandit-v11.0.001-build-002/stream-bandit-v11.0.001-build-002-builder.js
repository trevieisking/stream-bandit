/* Fictional Builder UI and adapter. No production identity, forms, or software publish. */
'use strict';
(()=>{
const q=(root,s)=>root.querySelector(s), qs=new URLSearchParams(location.search);
const ns='stream-bandit-v11-builders-fixture';
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(ns+':'+k))??f}catch{return f}};
const write=(k,v)=>{try{localStorage.setItem(ns+':'+k,JSON.stringify(v));return true}catch{return false}};
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sites=[
 {id:'garden-film-club', owner:'owner-a',title:'Garden Film Club',description:'A fictional community cinema with screenings and short films.',nav:'top'},
 {id:'riverside-pictures', owner:'owner-b',title:'Riverside Pictures',description:'A fictional studio collecting stories from the waterfront.',nav:'left'}
];
const catalog=new Map(sites.map(s=>[s.id,s]));
const actors={'owner-a':'Host: Garden Film Club','owner-b':'Host: Riverside Pictures','visitor':'Visitor'};
const viewActor=()=>{const a=read('viewer','owner-a');return Object.hasOwn(actors,a)?a:'visitor'};
const target=qs.get('site');
const link=(view,id)=>'stream-bandit-'+view+'-v11.0.001-build-002-test.html'+(id?'?site='+encodeURIComponent(id):'');
const pub=id=>catalog.get(id);
const own=id=>{const s=pub(id);return s?.owner===viewActor()?s:null};
const draft=s=>{const d=read('draft:'+s.id,{});return {...s,title:d.title??s.title,description:d.description??s.description,nav:d.nav??s.nav,revision:d.revision??0};};
const tickets=id=>read('contact:'+id,[]);
const text=(value,max)=>typeof value==='string'?value.trim().slice(0,max):'';
const bar=(title,desc)=>'<section class="intro"><div><p class="eyebrow">Creator Studio / Fictional Builder</p><h2>'+escape(title)+'</h2><p class="muted">'+escape(desc)+'</p></div></section>';
const btn=(url,label)=>'<a class="button" href="'+url+'">'+label+'</a>';
const back=()=>btn(link('studio'),'Back to Studio');
const actorLabel=()=>'<label for="identity">Fictional viewer</label><select id="identity">'+Object.entries(actors).map(([id,label])=>'<option value="'+id+'">'+label+'</option>').join('')+'</select>';
const note='<p class="mutebox">Local rehearsal: no real site, account, messages or publishing.</p>';
function bindActor(root,view){const sel=q(root,'#identity');if(sel){sel.value=viewActor();sel.onchange=()=>{write('viewer',sel.value);render(view,root);q(root,'#identity')?.focus()};}}
function safeUnavailable(root,view){
 root.innerHTML=bar('Site unavailable','This test viewer cannot open that site workspace.')+'<section class="panel sidefield">'+actorLabel()+'<div>'+back()+'</div></section>';bindActor(root,view);
}
function studio(root){
 const mine=sites.filter(s=>s.owner===viewActor()), s=target?own(target):mine[0];
 if(target&&!s)return safeUnavailable(root,'studio');
 root.innerHTML=bar('Creator Studio','Pick a site you own, edit its draft, or preview the public example without changing it.')+'<section class="panel sidefield">'+actorLabel()+
 (mine.length?'<div class="actions">'+mine.map(m=>btn(link('studio',m.id),escape(m.title))).join('')+'</div>':'<p>No sites owned by this fictional viewer.</p>')+'</section>'+
 (s?'<div class="detail" style="margin-top:1rem"><section class="panel sidefield"><h3>Draft settings</h3><form id="editor" class="sidefield"><label>Site title <input id="siteTitle" maxlength="80" required></label><label>Site description <textarea id="siteDesc" maxlength="300" required></textarea></label><label for="siteMenu">Menu placement</label><select id="siteMenu"><option value="top">Top</option><option value="left">Left</option><option value="right">Right</option></select><button class="action primary">Save draft</button></form><p role="status" id="draftStatus" class="muted"></p></section><section class="panel sidefield"><h3>Selected site</h3><p>'+escape(s.title)+'</p><div class="actions">'+btn(link('site-preview',s.id),'Preview draft')+btn(link('site-contact',s.id),'Contact page')+btn(link('site-inbox',s.id),'Host inbox')+'</div><p>Saving does not publish. The visitor’s contact page keeps using the public sample copy.</p>'+note+'</section></div>':'<section class="panel sidefield" style="margin-top:1rem"><h3>Visitor contact examples</h3><div class="actions">'+sites.map(m=>btn(link('site-contact',m.id),escape(m.title))).join('')+'</div></section>');
 bindActor(root,'studio');
 if(!s)return;
 const d=draft(s);q(root,'#siteTitle').value=d.title;q(root,'#siteDesc').value=d.description;q(root,'#siteMenu').value=d.nav;
 q(root,'#editor').onsubmit=e=>{
  e.preventDefault();const again=own(s.id);const status=q(root,'#draftStatus');
  if(!again){safeUnavailable(root,'studio');return;}
  if(d.revision!==draft(again).revision){status.textContent='This draft changed in another tab. Reload it before saving.';return;}
  const title=text(q(root,'#siteTitle').value,80),description=text(q(root,'#siteDesc').value,300),nav=q(root,'#siteMenu').value;
  if(!title||!description||!['top','left','right'].includes(nav)){status.textContent='Check the title, description and menu.';return;}
  if(write('draft:'+s.id,{title,description,nav,revision:d.revision+1})){d.revision++;status.textContent='Draft saved. Nothing published.'}else status.textContent='Draft was not saved.';
 };
}
function preview(root){
 const s=own(target);if(!s)return safeUnavailable(root,'site-preview');const d=draft(s);
 root.innerHTML=bar('Draft preview','Only the fictional owner can open this draft.')+'<section class="panel"><p class="tag">Menu: '+escape(d.nav)+'</p><h3>'+escape(d.title)+'</h3><p>'+escape(d.description)+'</p><div class="actions">'+btn(link('studio',s.id),'Editor')+btn(link('site-contact',s.id),'View public sample contact')+'</div></section>';
}
function contact(root){
 const s=pub(target);if(!s)return safeUnavailable(root,'site-contact');
 root.innerHTML=bar(s.title,s.description)+'<section class="panel sidefield"><h3>Contact this site’s host</h3><form id="contactForm" class="sidefield"><label>Message <textarea id="contactBody" required maxlength="250"></textarea></label><button class="action primary">Send fictional note</button></form><p id="contactStatus" role="status"></p>'+
 (viewActor()==='visitor'?'<h3>Your sample thread</h3><ul class="safe-list">'+tickets(s.id).filter(t=>t.actor==='visitor').map(t=>'<li>'+escape(t.body)+(t.reply?'<p>Host reply: '+escape(t.reply)+'</p>':'')+'</li>').join('')+'</ul>':'')+note+'<div>'+back()+'</div></section>';
 q(root,'#contactForm').onsubmit=e=>{
  e.preventDefault();const body=text(q(root,'#contactBody').value,250);if(!body)return;
  const list=tickets(s.id);const actor=viewActor();if(!write('contact:'+s.id,[...list,{id:Date.now()+':'+list.length,actor,body,reply:''}])){q(root,'#contactStatus').textContent='Nothing saved.';return}
  contact(root);q(root,'#contactStatus').textContent='Sample note saved for this site’s host. Nothing sent.';q(root,'#contactStatus').setAttribute('tabindex','-1');q(root,'#contactStatus').focus();
 };
}
function inbox(root){
 const s=own(target);if(!s)return safeUnavailable(root,'site-inbox');
 const rows=tickets(s.id);
 root.innerHTML=bar('Host inbox',s.title+' · messages for this site only')+'<section class="panel sidefield">'+actorLabel()+
 (rows.length?rows.map((t,i)=>'<article class="panel"><h3>Sample note '+(i+1)+'</h3><p>'+escape(t.body)+'</p>'+(t.reply?'<p>Host reply: '+escape(t.reply)+'</p>':'<form class="sidefield" data-ticket="'+escape(t.id)+'"><label>Reply to sample note '+(i+1)+' <textarea maxlength="250" required></textarea></label><button class="action">Save fictional reply</button></form>')+'</article>').join(''):'<p>No sample notes for this site.</p>')+'<p id="inboxStatus" role="status"></p><div>'+btn(link('studio',s.id),'Back to this site')+'</div></section>';
 bindActor(root,'site-inbox');
 for(const form of root.querySelectorAll('[data-ticket]'))form.onsubmit=e=>{
  e.preventDefault();if(!own(s.id)){safeUnavailable(root,'site-inbox');return;}
  const next=text(form.querySelector('textarea').value,250), latest=tickets(s.id), row=latest.find(t=>t.id===form.dataset.ticket);
  if(!next||!row||row.reply){q(root,'#inboxStatus').textContent='Reply not saved. Reopen the thread.';return;}
  row.reply=next;if(!write('contact:'+s.id,latest)){q(root,'#inboxStatus').textContent='Reply not saved.';return;}
  inbox(root);q(root,'#inboxStatus').textContent='Fictional reply saved. Nothing sent.';
 };
}
function render(view,root){({studio, 'site-preview':preview, 'site-contact':contact,'site-inbox':inbox}[view]??studio)(root)}
window.StreamBanditV11BuilderFixture={render};
window.addEventListener('storage',event=>{const view=document.body.dataset.view;if(event.key===ns+':viewer'&&['studio','site-preview','site-inbox','site-contact'].includes(view))render(view,document.querySelector('#content'));});
})();
