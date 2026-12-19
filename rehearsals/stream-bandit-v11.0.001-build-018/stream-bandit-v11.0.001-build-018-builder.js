/* Fictional Builder UI and adapter. No production identity, forms, or software publish. */
'use strict';
(()=>{
const q=(root,s)=>root.querySelector(s), qs=new URLSearchParams(location.search);
const ns='stream-bandit-v11-build-018-builders-fixture';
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
const currentPage=qs.get('page')??'home';
const link=(view,id)=>'stream-bandit-'+view+'-v11.0.001-build-018-test.html'+(id?'?site='+encodeURIComponent(id):'');
const pub=id=>catalog.get(id);
const own=id=>{const s=pub(id);return s?.owner===viewActor()?s:null};
const draft=s=>{const d=read('draft:'+s.id,{});return {...s,title:d.title??s.title,description:d.description??s.description,nav:d.nav??s.nav,revision:d.revision??0,pages:d.pages??[]};};
const pageLink=(id,slug)=>link('site-preview',id)+(slug==='home'?'':'&amp;page='+encodeURIComponent(slug));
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
 const mine=sites.filter(s=>s.owner===viewActor()), s=target?own(target):mine[0], d=s?draft(s):null;
 if(target&&!s)return safeUnavailable(root,'studio');
 root.innerHTML=bar('Creator Studio','Pick a site you own, edit its draft, or preview the public example without changing it.')+'<section class="panel sidefield">'+actorLabel()+
 (mine.length?'<div class="actions">'+mine.map(m=>btn(link('studio',m.id),escape(m.title))).join('')+'</div>':'<p>No sites owned by this fictional viewer.</p>')+'</section>'+
 (s?'<div class="detail" style="margin-top:1rem"><section class="panel sidefield"><h3>Draft settings</h3><form id="editor" class="sidefield"><label>Site title <input id="siteTitle" maxlength="80" required></label><label>Site description <textarea id="siteDesc" maxlength="300" required></textarea></label><label for="siteMenu">Menu placement</label><select id="siteMenu"><option value="top">Top</option><option value="left">Left</option><option value="right">Right</option></select><button class="action primary">Save draft</button></form><p role="status" id="draftStatus" class="muted"></p></section><section class="panel sidefield"><h3>Selected site</h3><p>'+escape(s.title)+'</p><div class="actions">'+btn(link('site-preview',s.id),'Preview draft')+btn(link('site-contact',s.id),'Contact page')+btn(link('site-inbox',s.id),'Host inbox')+'</div><p>Saving does not publish. The visitor’s contact page keeps using the public sample copy.</p>'+note+'</section></div>'+pageManager(d):'<section class="panel sidefield" style="margin-top:1rem"><h3>Visitor contact examples</h3><div class="actions">'+sites.map(m=>btn(link('site-contact',m.id),escape(m.title))).join('')+'</div></section>');
 bindActor(root,'studio');
 if(!s)return;
 q(root,'#siteTitle').value=d.title;q(root,'#siteDesc').value=d.description;q(root,'#siteMenu').value=d.nav;
 q(root,'#editor').onsubmit=e=>{
  e.preventDefault();const again=own(s.id);const status=q(root,'#draftStatus');
  if(!again){safeUnavailable(root,'studio');return;}
  if(d.revision!==draft(again).revision){status.textContent='This draft changed in another tab. Reload it before saving.';return;}
  const title=text(q(root,'#siteTitle').value,80),description=text(q(root,'#siteDesc').value,300),nav=q(root,'#siteMenu').value;
  if(!title||!description||!['top','left','right'].includes(nav)){status.textContent='Check the title, description and menu.';return;}
  if(write('draft:'+s.id,{title,description,nav,pages:d.pages,revision:d.revision+1})){d.revision++;status.textContent='Draft saved. Nothing published.'}else status.textContent='Draft was not saved.';
 };
 const report=message=>{const status=q(root,'#pageStatus');status.textContent=message;status.focus();};
 function savePages(pages,message,focus){
  const again=own(s.id);
  if(!again){safeUnavailable(root,'studio');return;}
  const latest=draft(again);
  if(latest.revision!==d.revision){report('This draft changed in another tab. Reload it before saving.');return;}
  if(!write('draft:'+s.id,{title:latest.title,description:latest.description,nav:latest.nav,pages,revision:latest.revision+1})){report('The page change was not saved.');return;}
  const pending=['#siteTitle','#siteDesc','#siteMenu'].map(id=>q(root,id).value);
  studio(root);
  ['#siteTitle','#siteDesc','#siteMenu'].forEach((id,i)=>q(root,id).value=pending[i]);
  q(root,'#pageStatus').textContent=message;
  if(focus)q(root,focus)?.focus();else q(root,'#pageStatus').focus();
 }
 const form=q(root,'#pageForm');
 form.onsubmit=e=>{
  e.preventDefault();
  const title=text(q(root,'#pageTitle').value,60), body=text(q(root,'#pageBody').value,650);
  const existing=form.dataset.edit;
  const slug=existing||title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  if(!title||!body||!slug||['home','contact'].includes(slug)||(!existing&&d.pages.some(p=>p.slug===slug))){report('Use a unique page name and enter its content. Home and Contact are reserved.');return;}
  if(!existing&&d.pages.length>=12){report('This sample supports up to 12 draft pages.');return;}
  const page={slug,title,body,inMenu:q(root,'#pageInMenu').checked};
  const pages=existing?d.pages.map(p=>p.slug===slug?page:p):[...d.pages,page];
  savePages(pages,'Page saved in the draft. Nothing published.');
 };
 for(const control of root.querySelectorAll('[data-page-action]'))control.onclick=()=>{
  const i=d.pages.findIndex(p=>p.slug===control.dataset.slug);if(i<0)return;
  const action=control.dataset.pageAction, page=d.pages[i];
  if(action==='edit'){
   form.dataset.edit=page.slug;q(root,'#pageTitle').value=page.title;q(root,'#pageBody').value=page.body;
   q(root,'#pageInMenu').checked=page.inMenu;q(root,'#pageSubmit').textContent='Save page edits';q(root,'#pageCancel').hidden=false;q(root,'#pageTitle').focus();return;
  }
  const j=i+(action==='up'?-1:1);if(j<0||j>=d.pages.length)return;
  const pages=[...d.pages];[pages[i],pages[j]]=[pages[j],pages[i]];
  savePages(pages,'Menu order saved in the draft.', '#edit-'+page.slug);
 };
 q(root,'#pageCancel').onclick=()=>{delete form.dataset.edit;form.reset();q(root,'#pageSubmit').textContent='Add draft page';q(root,'#pageCancel').hidden=true;q(root,'#pageTitle').focus()};
}
function pageManager(d){
 const control=(p,action,label,disabled=false)=>'<button type="button" class="action" '+(action==='edit'?'id="edit-'+p.slug+'" ':'')+'data-page-action="'+action+'" data-slug="'+p.slug+'" aria-label="'+label+' '+escape(p.title)+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
 return '<section class="panel sidefield page-manager"><h3>Pages &amp; menu</h3><p class="muted">Add pages to the draft, then choose what appears in the site menu.</p><ol class="page-order">'+d.pages.map((p,i)=>'<li><strong>'+escape(p.title)+'</strong> <span class="muted">'+(p.inMenu?'In menu':'Hidden from menu')+'</span><div class="actions">'+control(p,'edit','Edit')+control(p,'up','Move up',i===0)+control(p,'down','Move down',i===d.pages.length-1)+'</div></li>').join('')+'</ol><form id="pageForm" class="sidefield"><label>Page title <input id="pageTitle" maxlength="60" required></label><label>Page content <textarea id="pageBody" maxlength="650" required></textarea></label><label class="page-tick"><input type="checkbox" id="pageInMenu" checked> Show page in site menu</label><div class="actions"><button class="action primary" id="pageSubmit">Add draft page</button><button type="button" class="action" id="pageCancel" hidden>Cancel page edit</button></div></form><p role="status" id="pageStatus" tabindex="-1"></p></section>';
}
// Draft previews have no server-verified branding-removal entitlement.
const platformCredit=()=>'<footer class="builder-platform-credit"><a href="'+link('watch')+'">Powered by Stream Bandit</a></footer>';
function preview(root){
 const s=own(target);if(!s)return safeUnavailable(root,'site-preview');const d=draft(s);
 const page=d.pages.find(p=>p.slug===currentPage);
 const routes=[{slug:'home',title:'Home'},...d.pages.filter(p=>p.inMenu)];
 const menu=routes.map(p=>'<a class="button" '+(currentPage===p.slug?'aria-current="page" ':'')+'href="'+pageLink(s.id,p.slug)+'">'+escape(p.title)+'</a>').join('');
 const content=currentPage==='home'?'<h3>'+escape(d.title)+'</h3><p>'+escape(d.description)+'</p>':page?'<h3>'+escape(page.title)+'</h3><p class="draft-copy">'+escape(page.body)+'</p>':'<h3>Draft page unavailable</h3><p>That page is not part of this draft.</p>';
 root.innerHTML=bar('Draft preview','Only the fictional owner can open this draft.')+'<section class="panel sidefield"><p class="tag">Menu: '+escape(d.nav)+'</p><div class="site-layout site-menu-'+d.nav+'"><nav class="site-draft-menu" aria-label="Site draft navigation">'+menu+'</nav><article class="site-draft-copy">'+content+'</article></div><div class="actions">'+btn(link('studio',s.id),'Editor')+btn(link('site-contact',s.id),'View public sample contact')+'</div></section>'+platformCredit();

}
function contact(root){
 const s=pub(target);if(!s)return safeUnavailable(root,'site-contact');
 root.innerHTML=bar(s.title,s.description)+'<section class="panel sidefield"><h3>Contact this site’s host</h3><form id="contactForm" class="sidefield"><label>Message <textarea id="contactBody" required maxlength="250"></textarea></label><button class="action primary">Send fictional note</button></form><p id="contactStatus" role="status"></p>'+
 (viewActor()==='visitor'?'<h3>Your sample thread</h3><ul class="safe-list">'+tickets(s.id).filter(t=>t.actor==='visitor').map(t=>'<li>'+escape(t.body)+(t.reply?'<p>Host reply: '+escape(t.reply)+'</p>':'')+'</li>').join('')+'</ul>':'')+note+'<div>'+back()+'</div></section>'+platformCredit();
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
