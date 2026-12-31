# SB789 targeted verification: local only

Current actual snapshot467. Existing ordinary Media Library has separate owner-scoped lists with 100 external and 20 direct maximum active entries; current global search remains unchanged. Two precise current script hashes, filters in full-page overlay, own loaded metadata/title/description/source, no new API, source/provider contacts, duplicate lists, permission changes, or changes to existing row actions. The first browser attempt cleared old records but timed out trying to browse after an account-token change before fresh navigation; corrected only the test to reopen the existing route with new fictional token. All three widths pass. Two target tests passed; 61 routes 60 identical, only ordinary Media Library intended, exact CSP verified and 104 unsigned denials. Full cumulative running. No hosted update yet.

Index change: replace `export default mountSavedLinkCapacity788(beforeSavedLinkCapacity788);` with `export const beforeSavedLinkFilter789=mountSavedLinkCapacity788(beforeSavedLinkCapacity788);`, import `mountSavedLinkFilter789` from new module and export its mount.

## dist/server/media-saved-link-filter789.mjs
```
import {createHash} from 'node:crypto';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html';
const baseline={external:"'sha256-3qLqaVQ2aq7F3UCxpA+ZogVUnIaVMbNZFv8+RRAxncM='",direct:"'sha256-CppliPGGteYZINOfZON+a4f9iH0JmKFa53SFK+dkwFI='"};
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'",once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Saved-link filter anchor changed');return s.replace(a,()=>b)};
export function matchesSavedLink789(row,criteria){
 const clean=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase();
 const tokens=clean(criteria.term).trim().split(/\s+/).filter(Boolean),target=clean(row.title+' '+row.description);
 return (!criteria.provider||row.provider===criteria.provider)&&tokens.every(t=>target.includes(t));
}
export function enhance789(s,kind){
 const isDirect=kind==='direct',types=isDirect?[['mp4','MP4'],['webm','WebM'],['hls','HLS (M3U8)']]:[['youtube','YouTube'],['vimeo','Vimeo']],label=isDirect?'direct sources':'video links';
 const marker=isDirect?" const provider=x=>x==='hls'?'HLS (M3U8)':x.toUpperCase();":" const provider=x=>x==='youtube'?'YouTube':'Vimeo';";
 const add=String.raw`
 const matchSaved789=(${matchesSavedLink789.toString()});
 const sourceTypes789=${JSON.stringify(types)};let filterCriteria789={term:'',provider:''},filterRows789=[],filterReady789=false,filterDialog789=null;
 const filterSummary789=node('p','','muted small');filterSummary789.id=panel.id+'FilterSummary';filterSummary789.setAttribute('role','status');filterSummary789.hidden=true;
 const filterOpen789=button('Filter ${label}',()=>openFilter789()),filterClear789=button('Clear filters',()=>{if(!filterActive789()||previewCleanup||dialog)return;filterCriteria789={term:'',provider:''};paintFilter789();});
 filterOpen789.disabled=true;filterClear789.hidden=true;actions.append(filterOpen789,filterClear789);panel.insertBefore(filterSummary789,output);
 function filterActive789(){return filterReady789&&loaded&&!panel.hidden&&!!current&&same(current,seq)&&!refresh.disabled&&!add.disabled;}
 function closeFilter789(){if(!filterDialog789)return;const d=filterDialog789;filterDialog789=null;if(d.open)d.close();d.remove();}
 function resetFilter789(all=false){closeFilter789();filterRows789=[];filterReady789=false;filterOpen789.disabled=true;filterClear789.hidden=true;filterSummary789.hidden=true;filterSummary789.textContent='';if(all)filterCriteria789={term:'',provider:''};}
 function paintFilter789(){
  if(!filterReady789||!loaded||!current||!same(current,seq))return;
  let shown=0;for(const {row,record} of filterRows789){const keep=matchSaved789(record,filterCriteria789);row.hidden=!keep;if(keep){row.style.removeProperty('display');shown++;}else row.style.setProperty('display','none','important');}
  const active=!!(filterCriteria789.term||filterCriteria789.provider);filterSummary789.hidden=false;filterSummary789.textContent=shown+' of '+filterRows789.length+' saved ${label} shown.'+(active&&shown===0?' No matching links.':'');filterClear789.hidden=!active;
 }
 function openFilter789(){
  if(!filterActive789()||filterDialog789)return;if(previewCleanup||dialog){notify('Close the current player or editor before filtering.');return;}
  const prior=current,n=seq,d=node('dialog','','panel');filterDialog789=d;d.setAttribute('aria-label','Filter ${label}');
  for(const[k,v]of Object.entries({position:'fixed',inset:'0',width:'100vw',height:'100dvh','max-width':'none','max-height':'none',margin:'0','border-radius':'0','box-sizing':'border-box','overflow-y':'auto'}))d.style.setProperty(k,v,'important');
  const form=node('form','','sidefield'),termLabel=node('label','Title or description'),term=node('input'),providerLabel=node('label','Source type'),select=node('select'),buttons=node('div','','actions');
  term.type='search';term.maxLength=120;term.id=panel.id+'FilterTerm';termLabel.htmlFor=term.id;term.value=filterCriteria789.term;
  select.id=panel.id+'FilterProvider';providerLabel.htmlFor=select.id;for(const[v,t]of [['','All source types'],...sourceTypes789]){const o=node('option',t);o.value=v;select.append(o);}select.value=filterCriteria789.provider;
  const apply=node('button','Apply filters','action');apply.type='submit';const cancel=button('Cancel',()=>closeFilter789());buttons.append(apply,cancel);
  form.append(node('h2','Filter ${label}'),node('p','Filter only your currently verified saved links. This does not change any saved item or check playback.'),termLabel,term,providerLabel,select,buttons);d.append(form);document.body.append(d);
  form.onsubmit=e=>{e.preventDefault();if(filterDialog789!==d||!same(prior,n)||!filterActive789()||!['',...sourceTypes789.map(x=>x[0])].includes(select.value)){closeFilter789();return;}filterCriteria789={term:term.value.trim().slice(0,120),provider:select.value};closeFilter789();paintFilter789();filterOpen789.focus({preventScroll:true});};
  d.addEventListener('cancel',e=>{e.preventDefault();closeFilter789();});d.showModal();term.focus();
 }
 `;
 s=once(s,marker,marker+add);
 s=once(s,"const clear=()=>{seq++;controller?.abort();controller=null;close();output.replaceChildren();","const clear=()=>{seq++;controller?.abort();controller=null;close();resetFilter789(true);output.replaceChildren();");
 s=once(s,"async function load(){const ctx=start();if(!ctx)return;const {s,n}=ctx;close();output.replaceChildren();","async function load(){const ctx=start();if(!ctx)return;const {s,n}=ctx;close();resetFilter789();output.replaceChildren();");
 s=once(s,"row.append(a,groupSummary);output.append(row);}","row.append(a,groupSummary);output.append(row);filterRows789.push({row,record:{title:x.title,description:x.description,provider:x.provider}});}");
 // No display or action change outside the two known scoped lists.
 s=once(s,"}finally{if(same(s,n))refresh.disabled=add.disabled=false;}","}finally{if(same(s,n)){refresh.disabled=add.disabled=false;if(loaded){filterReady789=true;filterOpen789.disabled=false;paintFilter789();}else resetFilter789();}}");
 return s;
}
export function mountSavedLinkFilter789(inner){return {async fetch(req,env,ctx){
 const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==origin||u.pathname!==path||u.search||r.status!==200||!env?.V11_PLAYLIST_DB||!r.headers.get('content-type')?.includes('text/html'))return r;
 const raw=await r.text(),headers=new Headers(r.headers);let html=raw,csp=headers.get('content-security-policy')||'';
 try{for(const[k,h]of Object.entries(baseline)){const m=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(x=>hash(x[1])===h);if(!m||!csp.includes(h))throw Error('Unknown source script');const script=enhance789(m[1],k);html=html.replace(m[0],()=>'<script>'+script+'</script>');csp=csp.replace(h,hash(script));}}catch{return new Response(raw,r);}
 headers.set('content-security-policy',csp);headers.delete('content-length');headers.delete('etag');return new Response(html,{status:r.status,headers});
}};}

```

## tests/media-saved-link-filter789.test.mjs
```
import {test} from 'node:test';import assert from 'node:assert/strict';import worker from '../dist/server/index.js';import {matchesSavedLink789} from '../dist/server/media-saved-link-filter789.mjs';import {createHash} from 'node:crypto';
test('789 own saved link filters title, description, words and selected source',()=>{const r={title:'Café clip',description:'A private garden',provider:'youtube'};assert(matchesSavedLink789(r,{term:'garden cafe',provider:'youtube'}));assert(!matchesSavedLink789(r,{term:'garden',provider:'vimeo'}));assert(!matchesSavedLink789(r,{term:'missing',provider:''}));assert(matchesSavedLink789(r,{term:'',provider:''}));});
test('789 only exact ordinary Media Library gets both composed script filters; deep locator and unsigned unaffected',async()=>{const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html',env={V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}},signed=url=>new Request(url,{headers:{'oai-authenticated-user-id':'fictional'}});const r=await worker.fetch(signed(origin+path),env),raw=await r.text();assert.equal(r.status,200);const scripts=[...raw.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).filter(x=>x.includes('filterReady789'));assert.equal(scripts.length,2);for(const s of scripts)assert(r.headers.get('content-security-policy').includes("'sha256-"+createHash('sha256').update(s).digest('base64')+"'"));const deep=await worker.fetch(signed(origin+path+'?directLink=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa&directRevision=1'),env);assert(!((await deep.text()).includes('filterReady789')));assert.equal((await worker.fetch(new Request(origin+path),env)).status,401);});

```

## browser789.py
```
from playwright.sync_api import sync_playwright,expect
from pathlib import Path
from urllib.parse import urlsplit
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site'; U=O+'/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html'
def uid(n):return '00000000-0000-4000-8000-'+str(n).zfill(12)
def row(n,provider,title,desc):return dict(id=uid(n),revision=1,provider=provider,title=title,description=desc,updatedAt='2026-12-31T00:00:00Z')
rows={'external':[row(1,'youtube','Café clip','Private garden'),row(2,'youtube','Second video','mountain'),row(3,'vimeo','Café clip','Private garden')],'direct':[row(1,'mp4','Café clip','Private garden'),row(2,'webm','Garden view','a cafe'),row(3,'hls','Another video','mountain')]}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w in (320,390,1366):
  c=b.new_context(viewport={'width':w,'height':900},service_workers='block')
  c.add_init_script("if(window.top===window&&!sessionStorage.getItem('sb-v11-build018-tab-session-v1'))sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  pg=c.new_page();outside=[];errors=[];calls=[];denied=False
  def route(r):
   q=r.request;u=urlsplit(q.url)
   if q.url==U and q.is_navigation_request():r.fulfill(status=200,path='media.fixture.html',headers={'content-type':'text/html','content-security-policy':Path('media.fixture.csp').read_text()});return
   if q.method=='OPTIONS':r.fulfill(status=204,headers={'access-control-allow-origin':O,'access-control-allow-headers':'apikey,authorization,content-type','access-control-allow-methods':'POST,GET,OPTIONS'},body='');return
   if u.path in ('/v11/api/private-external-source-draft','/v11/api/private-direct-source-draft'):
    k='external' if 'external' in u.path else 'direct';cmd=q.post_data_json;tok=q.headers['authorization'];calls.append((k,cmd['action'],tok))
    assert cmd=={'action':'list'}
    r.fulfill(status=403 if denied and k=='direct' else 200,json={'ok':False} if denied and k=='direct' else {'ok':True,'drafts':rows[k] if tok=='Bearer a.b.c' else []});return
   if u.path.endswith('/sb-v11-library-read'):r.fulfill(status=200,json={'ok':True,'items':[],'next':None});return
   if u.path.endswith('/sb-v11-browse-read'):r.fulfill(status=200,json={'ok':True,'movies':[],'genres':[],'channels':[],'playlists':[],'collections':[]});return
   if u.path.endswith('/sb-v11-owner-upload'):r.fulfill(status=200,json={'ok':True,'items':[],'ready':True});return
   if not q.url.startswith(O+'/') and not q.url.startswith('https://xzxqfrvqdgkzwujbkdbk.supabase.co/'):outside.append(q.url)
   r.fulfill(status=404,json={'ok':False})
  c.route('**/*',route);pg.on('pageerror',lambda e:errors.append(str(e)));pg.goto(U)
  ext=pg.locator('#v11ExternalDrafts');direct=pg.locator('#v11DirectDrafts')
  for section,show,label,provider,action in [(ext,'Show saved links','video links','vimeo','Edit link'),(direct,'Show direct sources','direct sources','webm','Edit direct link')]:
   filter=section.get_by_role('button',name='Filter '+label);expect(filter).to_be_visible(timeout=15000);expect(filter).to_be_disabled()
   section.get_by_role('button',name=show).click();expect(section.locator('article:visible')).to_have_count(3);expect(filter).to_be_enabled()
   filter.click();dlg=pg.get_by_role('dialog',name='Filter '+label);expect(dlg).to_be_visible();assert dlg.evaluate('e=>e.getBoundingClientRect().width>=innerWidth-1')
   dlg.get_by_label('Title or description').fill('garden cafe');dlg.get_by_label('Source type').select_option(provider);dlg.get_by_role('button',name='Apply filters').click()
   expect(section.locator('article:visible')).to_have_count(1);expect(section.locator('article:visible').get_by_role('button',name=action)).to_be_visible()
   expect(section.get_by_text('1 of 3 saved '+label+' shown.',exact=True)).to_be_visible()
   filter.click();dlg.get_by_label('Title or description').fill('nothing');dlg.get_by_role('button',name='Cancel').click();expect(section.locator('article:visible')).to_have_count(1)
   filter.click();dlg.get_by_label('Title or description').fill('nothing');dlg.get_by_role('button',name='Apply filters').click();expect(section.locator('article:visible')).to_have_count(0);expect(section.get_by_text('No matching links.',exact=False)).to_be_visible()
   section.get_by_role('button',name='Clear filters').click();expect(section.locator('article:visible')).to_have_count(3)
   assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  denied=True;direct.get_by_role('button',name='Show direct sources').click();expect(direct.locator('article')).to_have_count(0);expect(direct.get_by_role('button',name='Filter direct sources')).to_be_disabled()
  denied=False;direct.get_by_role('button',name='Show direct sources').click();expect(direct.locator('article:visible')).to_have_count(3)
  ext.get_by_role('button',name='Filter video links').click();expect(pg.get_by_role('dialog',name='Filter video links')).to_be_visible()
  pg.evaluate("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'d.e.f',until:Date.now()+600000}))")
  expect(pg.get_by_role('dialog',name='Filter video links')).to_have_count(0,timeout=3000);expect(ext.locator('article')).to_have_count(0);expect(direct.locator('article')).to_have_count(0)
  pg.goto(U);expect(ext.get_by_role('button',name='Show saved links')).to_be_visible(timeout=15000);ext.get_by_role('button',name='Show saved links').click();expect(ext.get_by_text('0 of 0 saved video links shown.',exact=True)).to_be_visible();expect(ext.locator('article')).to_have_count(0)
  assert all(x[1]=='list' for x in calls);assert not outside,outside;assert not errors,errors
  print('PASS two exact own saved source list filters, provider/description/accents, cancel/clear, existing edit action, denial, other owner, no provider traffic width',w,flush=True);c.close()
 b.close()

```

## browser789.txt
```
PASS two exact own saved source list filters, provider/description/accents, cancel/clear, existing edit action, denial, other owner, no provider traffic width 320
PASS two exact own saved source list filters, provider/description/accents, cancel/clear, existing edit action, denial, other owner, no provider traffic width 390
PASS two exact own saved source list filters, provider/description/accents, cancel/clear, existing edit action, denial, other owner, no provider traffic width 1366

```

## audit789.mjs
```
import base from '../recover-20261231-0512/.sites-checkout/dist/server/index.js';import worker from './dist/server/index.js';import assets from '../recover-20261231-0512/.sites-checkout/dist/server/preview018-assets.mjs';import {createHash} from 'node:crypto';import fs from 'node:fs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',prefix='/v11/connected/',p=x=>'stream-bandit-'+x+'-v11.0.001-build-018-test.html',id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const env={V11_PLAYLIST_DB:{prepare(){throw Error('No database access in audit')}}};globalThis.fetch=async()=>{throw Error('No network access in audit')};
const names=[...Object.keys(assets).filter(x=>x.endsWith('.html')),...['creator-pricing','creator-admin','platform-owner-admin','platform-moderation','policy-centre','future-pricing','tools','artwork-prep'].map(p),'stream-bandit-creator-review-11.002.002-test.html','stream-bandit-submit-video-11.002.001-test.html'];
const variants=[...names,...["playlists","channels","collections"].map(k=>p(k)+"?"+(k==="playlists"?"privateDraft":"privateGroup")+"="+id),p('search')+'?q=fictional&type=external&order=best',p('media-library')+'?savedLink='+id+'&revision=1',p('media-library')+'?savedLink='+id+'&revision=1&revision=1',...['privacy','accessibility'].map(t=>p('settings')+'?tab='+t),p('studio')+'?mode=legacy',p('studio')+'?mode=sample',p('studio')+'?mode=account-pages',...['pages','forms','groups','library'].map(t=>p('studio')+'?mode=account-tool&tool='+t),p('site-preview')+'?mode=account-pages&page='+id,p('site-contact')+'?mode=account-contact',p('site-inbox')+'?mode=account-pages',p('player')+'?id='+id+'&studioPage='+id+'&play=1',p('player')+'?source=private-playlist-draft&id='+id+'&draft='+id+'&legacy=none&draftRevision=1&list='+id,p('player')+'?source=private-creator-group&id='+id+'&group='+id+'&kind=channel&stamp='+('a'.repeat(64))+'&list='+id,p('player')+'?source=private-mixed-group&id='+id+'&group='+id+'&kind=channel&scope='+('a'.repeat(64))+'&revision=1&index=0',p('studio')+'?alerts=1',p('library')+'?utm_source=chatgpt.com',p('library')+'?genre=fictional',p('library')+'?mode=sample',p('library')+'?utm_source=other',p('library')+'?utm_source=chatgpt.com&utm_source=chatgpt.com',p('player')+'?source=private-studio-mixed-group&id='+id+'&group='+id+'&kind=channel&scope='+('a'.repeat(64))+'&revision=1&index=0&studioSite='+id+'&studioPage='+id+'&studioBlock='+id+'&studioRevision=1&studioStamp='+('b'.repeat(64))+'&bindingRevision=1'];
let unchanged=[],changed=[],fail=[],hashIssues=[];
for(const route of [...new Set(variants)]){
 const req=(signed=true)=>new Request(origin+prefix+route,{headers:signed?{'oai-authenticated-user-id':'fictional'}:{}});
 const a=await worker.fetch(req(),env),b=await base.fetch(req(),env);const x=await a.text(),y=await b.text(),csp=a.headers.get('content-security-policy')??'';
 if(a.status===200&&b.status===200)(x===y?unchanged:changed).push(route);else if(a.status===302&&b.status===302&&a.headers.get('location')===b.headers.get('location'))unchanged.push(route);else if(a.status!==b.status||a.status!==200)fail.push({route,current:a.status,baseline:b.status});
 if(a.status===200){const scripts=[...x.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m=>!(/\bsrc\s*=/i.test(m[1])||/type\s*=\s*["'](?:application\/json|application\/ld\+json)/i.test(m[1])));const bad=scripts.map(m=>"'sha256-"+createHash('sha256').update(m[2]).digest('base64')+"'").filter(h=>!csp.includes(h));if(bad.length)hashIssues.push({route,missing:bad.length});}
 if((await worker.fetch(req(false),env)).status!==401)fail.push({route,unsigned:true});
}
const modules=fs.readdirSync('./dist/server').filter(n=>n.endsWith('.mjs'));const endpoints=[...new Set(modules.flatMap(n=>[...fs.readFileSync('./dist/server/'+n,'utf8').matchAll(/export const \w+Path(?:\d+)?\s*=\s*['"](\/v11\/api\/[^'"]+)['"]/g)].map(x=>x[1])))].sort();
endpoints.push('/v11/api/private-creator-group-creation');const denials=[];for(const path of endpoints){const r=await worker.fetch(new Request(origin+path,{method:path.endsWith('policy-original')?'GET':'POST',headers:{origin,'content-type':'application/json'},...(path.endsWith('policy-original')?{}:{body:'{"action":"read"}'})}),env);denials.push([path,r.status]);}
console.log(JSON.stringify({routes:variants.length,unchanged,changed,fail,hashIssues,denials},null,2));

if(fail.length||hashIssues.length||changed.length!==1||changed[0]!==p('media-library')||denials.some(x=>![401,404].includes(x[1])))process.exitCode=1;

```

## audit789.txt
```
{
  "routes": 61,
  "unchanged": [
    "stream-bandit-about-v11.0.001-build-018-test.html",
    "stream-bandit-channels-v11.0.001-build-018-test.html",
    "stream-bandit-collections-v11.0.001-build-018-test.html",
    "stream-bandit-details-v11.0.001-build-018-test.html",
    "stream-bandit-genres-v11.0.001-build-018-test.html",
    "stream-bandit-library-v11.0.001-build-018-test.html",
    "stream-bandit-my-channel-v11.0.001-build-018-test.html",
    "stream-bandit-owner-v11.0.001-build-018-test.html",
    "stream-bandit-player-v11.0.001-build-018-test.html",
    "stream-bandit-playlists-v11.0.001-build-018-test.html",
    "stream-bandit-queue-v11.0.001-build-018-test.html",
    "stream-bandit-retired-v11.0.001-build-018-test.html",
    "stream-bandit-review-queue-v11.0.001-build-018-test.html",
    "stream-bandit-saved-v11.0.001-build-018-test.html",
    "stream-bandit-search-v11.0.001-build-018-test.html",
    "stream-bandit-settings-v11.0.001-build-018-test.html",
    "stream-bandit-site-contact-v11.0.001-build-018-test.html",
    "stream-bandit-site-inbox-v11.0.001-build-018-test.html",
    "stream-bandit-site-preview-v11.0.001-build-018-test.html",
    "stream-bandit-studio-v11.0.001-build-018-test.html",
    "stream-bandit-watch-v11.0.001-build-018-test.html",
    "stream-bandit-creator-pricing-v11.0.001-build-018-test.html",
    "stream-bandit-creator-admin-v11.0.001-build-018-test.html",
    "stream-bandit-platform-owner-admin-v11.0.001-build-018-test.html",
    "stream-bandit-platform-moderation-v11.0.001-build-018-test.html",
    "stream-bandit-policy-centre-v11.0.001-build-018-test.html",
    "stream-bandit-future-pricing-v11.0.001-build-018-test.html",
    "stream-bandit-tools-v11.0.001-build-018-test.html",
    "stream-bandit-artwork-prep-v11.0.001-build-018-test.html",
    "stream-bandit-creator-review-11.002.002-test.html",
    "stream-bandit-submit-video-11.002.001-test.html",
    "stream-bandit-playlists-v11.0.001-build-018-test.html?privateDraft=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "stream-bandit-channels-v11.0.001-build-018-test.html?privateGroup=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "stream-bandit-collections-v11.0.001-build-018-test.html?privateGroup=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "stream-bandit-search-v11.0.001-build-018-test.html?q=fictional&type=external&order=best",
    "stream-bandit-media-library-v11.0.001-build-018-test.html?savedLink=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa&revision=1",
    "stream-bandit-media-library-v11.0.001-build-018-test.html?savedLink=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa&revision=1&revision=1",
    "stream-bandit-settings-v11.0.001-build-018-test.html?tab=privacy",
    "stream-bandit-settings-v11.0.001-build-018-test.html?tab=accessibility",
    "stream-bandit-studio-v11.0.001-build-018-test.html?mode=legacy",
    "stream-bandit-studio-v11.0.001-build-018-test.html?mode=sample",
    "stream-bandit-studio-v11.0.001-build-018-test.html?mode=account-pages",
    "stream-bandit-studio-v11.0.001-build-018-test.html?mode=account-tool&tool=pages",
    "stream-bandit-studio-v11.0.001-build-018-test.html?mode=account-tool&tool=forms",
    "stream-bandit-studio-v11.0.001-build-018-test.html?mode=account-tool&tool=groups",
    "stream-bandit-studio-v11.0.001-build-018-test.html?mode=account-tool&tool=library",
    "stream-bandit-site-preview-v11.0.001-build-018-test.html?mode=account-pages&page=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "stream-bandit-site-contact-v11.0.001-build-018-test.html?mode=account-contact",
    "stream-bandit-site-inbox-v11.0.001-build-018-test.html?mode=account-pages",
    "stream-bandit-player-v11.0.001-build-018-test.html?id=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa&studioPage=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa&play=1",
    "stream-bandit-player-v11.0.001-build-018-test.html?source=private-playlist-draft&id=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa&draft=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa&legacy=none&draftRevision=1&list=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "stream-bandit-player-v11.0.001-build-018-test.html?source=private-creator-group&id=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa&group=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa&kind=channel&stamp=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa&list=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "stream-bandit-player-v11.0.001-build-018-test.html?source=private-mixed-group&id=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa&group=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa&kind=channel&scope=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa&revision=1&index=0",
    "stream-bandit-studio-v11.0.001-build-018-test.html?alerts=1",
    "stream-bandit-library-v11.0.001-build-018-test.html?utm_source=chatgpt.com",
    "stream-bandit-library-v11.0.001-build-018-test.html?genre=fictional",
    "stream-bandit-library-v11.0.001-build-018-test.html?mode=sample",
    "stream-bandit-library-v11.0.001-build-018-test.html?utm_source=other",
    "stream-bandit-library-v11.0.001-build-018-test.html?utm_source=chatgpt.com&utm_source=chatgpt.com",
    "stream-bandit-player-v11.0.001-build-018-test.html?source=private-studio-mixed-group&id=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa&group=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa&kind=channel&scope=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa&revision=1&index=0&studioSite=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa&studioPage=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa&studioBlock=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa&studioRevision=1&studioStamp=bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb&bindingRevision=1"
  ],
  "changed": [
    "stream-bandit-media-library-v11.0.001-build-018-test.html"
  ],
  "fail": [],
  "hashIssues": [],
  "denials": [
    [
      "/v11/api/accessibility-preferences",
      401
    ],
    [
      "/v11/api/account-appearance",
      401
    ],
    [
      "/v11/api/account-artwork-usage",
      401
    ],
    [
      "/v11/api/account-catalogue-usage",
      401
    ],
    [
      "/v11/api/account-channel-image-usage",
      401
    ],
    [
      "/v11/api/account-closure-impact",
      401
    ],
    [
      "/v11/api/account-closure-impact-v3",
      401
    ],
    [
      "/v11/api/account-closure-impact-v4",
      401
    ],
    [
      "/v11/api/account-closure-impact-v5",
      401
    ],
    [
      "/v11/api/account-closure-impact-v6",
      401
    ],
    [
      "/v11/api/account-closure-impact-v7",
      401
    ],
    [
      "/v11/api/account-cover-usage",
      401
    ],
    [
      "/v11/api/account-form-image-usage",
      401
    ],
    [
      "/v11/api/account-plan-status",
      401
    ],
    [
      "/v11/api/account-private-preferences",
      401
    ],
    [
      "/v11/api/account-profile-export",
      401
    ],
    [
      "/v11/api/account-saved-link-capacity-788",
      401
    ],
    [
      "/v11/api/account-status",
      401
    ],
    [
      "/v11/api/account-viewing-export",
      401
    ],
    [
      "/v11/api/catalogue-quote-impact",
      401
    ],
    [
      "/v11/api/catalogue-read",
      401
    ],
    [
      "/v11/api/creator-account-contact",
      401
    ],
    [
      "/v11/api/creator-invitation-drafts",
      401
    ],
    [
      "/v11/api/creator-invitation-forget",
      401
    ],
    [
      "/v11/api/creator-invitation-preflight",
      401
    ],
    [
      "/v11/api/creator-member-directory-filter",
      401
    ],
    [
      "/v11/api/creator-member-quote-review",
      401
    ],
    [
      "/v11/api/creator-members-draft",
      401
    ],
    [
      "/v11/api/creator-membership-forget",
      401
    ],
    [
      "/v11/api/creator-owned-page-read",
      401
    ],
    [
      "/v11/api/creator-pricing-draft",
      401
    ],
    [
      "/v11/api/creator-review",
      401
    ],
    [
      "/v11/api/creator-review-receipt-removal",
      401
    ],
    [
      "/v11/api/creator-site-activity",
      401
    ],
    [
      "/v11/api/creator-site-policy-drafts",
      401
    ],
    [
      "/v11/api/creator-site-policy-lifecycle-v2",
      401
    ],
    [
      "/v11/api/creator-subscription-drafts",
      401
    ],
    [
      "/v11/api/group-membership",
      401
    ],
    [
      "/v11/api/group-placement",
      404
    ],
    [
      "/v11/api/library",
      401
    ],
    [
      "/v11/api/my-channel-identity",
      401
    ],
    [
      "/v11/api/platform-account-directory",
      401
    ],
    [
      "/v11/api/platform-account-search",
      401
    ],
    [
      "/v11/api/platform-moderation-drafts",
      401
    ],
    [
      "/v11/api/platform-offers",
      401
    ],
    [
      "/v11/api/policy-draft",
      401
    ],
    [
      "/v11/api/policy-original",
      401
    ],
    [
      "/v11/api/private-channel-image",
      401
    ],
    [
      "/v11/api/private-contact-reply-draft",
      401
    ],
    [
      "/v11/api/private-copied-playlist-details",
      401
    ],
    [
      "/v11/api/private-creator-genres",
      401
    ],
    [
      "/v11/api/private-creator-groups",
      401
    ],
    [
      "/v11/api/private-direct-group-assignment",
      401
    ],
    [
      "/v11/api/private-direct-group-links",
      401
    ],
    [
      "/v11/api/private-direct-mixed-order",
      401
    ],
    [
      "/v11/api/private-direct-mixed-queue",
      401
    ],
    [
      "/v11/api/private-direct-source-draft",
      401
    ],
    [
      "/v11/api/private-draft-contact",
      401
    ],
    [
      "/v11/api/private-event-drafts",
      401
    ],
    [
      "/v11/api/private-external-group-assignment",
      401
    ],
    [
      "/v11/api/private-external-group-links",
      401
    ],
    [
      "/v11/api/private-external-source-draft",
      401
    ],
    [
      "/v11/api/private-form-reply-draft",
      401
    ],
    [
      "/v11/api/private-group-cover",
      401
    ],
    [
      "/v11/api/private-group-cover-navigation",
      401
    ],
    [
      "/v11/api/private-group-drafts",
      401
    ],
    [
      "/v11/api/private-group-impact",
      401
    ],
    [
      "/v11/api/private-inbox-reply-status",
      401
    ],
    [
      "/v11/api/private-mixed-group-order",
      401
    ],
    [
      "/v11/api/private-mixed-group-queue",
      401
    ],
    [
      "/v11/api/private-mixed-playlist-creation",
      401
    ],
    [
      "/v11/api/private-mixed-playlist-draft",
      401
    ],
    [
      "/v11/api/private-playlist-editor",
      401
    ],
    [
      "/v11/api/private-playlist-impact",
      401
    ],
    [
      "/v11/api/private-pristine-retirement-history",
      401
    ],
    [
      "/v11/api/private-pristine-site-retirement",
      401
    ],
    [
      "/v11/api/private-receipt-archive",
      401
    ],
    [
      "/v11/api/private-receipt-pause",
      401
    ],
    [
      "/v11/api/private-receipt-read-markers",
      401
    ],
    [
      "/v11/api/private-saved-forms",
      401
    ],
    [
      "/v11/api/private-site-draft-impact",
      401
    ],
    [
      "/v11/api/private-site-draft-impact-v2",
      401
    ],
    [
      "/v11/api/private-studio-direct-readiness",
      401
    ],
    [
      "/v11/api/private-studio-genre",
      401
    ],
    [
      "/v11/api/private-studio-mixed-binding",
      401
    ],
    [
      "/v11/api/private-studio-mixed-release-review",
      401
    ],
    [
      "/v11/api/private-studio-mixed-rights-review",
      401
    ],
    [
      "/v11/api/private-studio-mixed-summary",
      401
    ],
    [
      "/v11/api/private-studio-placement",
      401
    ],
    [
      "/v11/api/private-studio-sites",
      401
    ],
    [
      "/v11/api/private-upload-group-append",
      401
    ],
    [
      "/v11/api/private-upload-group-link",
      401
    ],
    [
      "/v11/api/private-upload-impact",
      401
    ],
    [
      "/v11/api/private-upload-playlist-append",
      401
    ],
    [
      "/v11/api/private-upload-playlist-detach",
      401
    ],
    [
      "/v11/api/site-receipts",
      404
    ],
    [
      "/v11/api/studio-notification-archive",
      401
    ],
    [
      "/v11/api/studio-notifications",
      401
    ],
    [
      "/v11/api/studio-policy-readiness",
      401
    ],
    [
      "/v11/api/studio-release-candidates",
      401
    ],
    [
      "/v11/api/video-rights-draft",
      401
    ],
    [
      "/v11/api/watch-progress-remove",
      401
    ],
    [
      "/v11/api/youtube-source",
      401
    ],
    [
      "/v11/api/private-creator-group-creation",
      401
    ]
  ]
}

```

## media.fixture.csp
```
default-src 'none'; script-src 'sha256-OIiLjxjjIfOlWrsOGFjievq2DA7J+/EzkNccRSdsL6E=' 'sha256-0h3ejW++pXzH51lO87Da75SDH1B2HcoU/aNT5AVenWg=' 'sha256-Q1azEMvpw188pT1hDAm1WcGOtS/iJY6ouMvEEaHEYMk=' 'sha256-iLe0KThQrt3dP+9zUY2Ajap+Nn53EvwyEIH6fV8NG+0=' 'sha256-5Aw3q3QgAjEvX+CNKDQ5XcvOzz2sZ+gARcgly7fAhp0=' 'sha256-ZQtqL4eVcqEt9rOzFhmmv+b5Q0/xukbpwCOEeOQJgnE=' 'sha256-t5KgeTbCYcWo+KGm/YrAjQ6EEVBi2KMEk2s4di2/W4Y=' 'sha256-7kWrb8QPwrM9lXImfT4futzyjxBJErZiSeh1FkMNN6M=' 'sha256-Kve7ICLJOXeiu+hgLxF1+XoHfs0IMJO+FaaMGcEgxFE=' 'sha256-y1FDy7PwKqRo58ZjVCHeDN3UAh3uDhA4wwe694obzsQ=' 'sha256-FsQR2VOZMldujjkou5eb2Qnqi50eWkLIz1M9t+gUIcg=' 'sha256-NWBPUhsy8/Thlt3UG0Od0N+X27/j6BldDFFL4FLiQ4E=' 'sha256-XMTLz2beAmhpd2gsVHGd9wHiWcWYFjv3zOtrPlVXHhA=' 'sha256-f/Z2eSrCzokdMH4tMuvC/+e7nKJRuBbD0gwQWa5qVBM=' 'sha256-kg/vQ5U/KWSfXl7r8MalRzOYSX9/FvCa8zlZfp8Mqu8=' 'sha256-F5iJpLro7E2zGgiwnz5FAez27XBE0asiiXQkUICO3fA=' 'sha256-chtw8xjCfRO6A3VzgBbAOHwUWf13qz42P7V/Tx2DhlA='; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://xzxqfrvqdgkzwujbkdbk.supabase.co; media-src 'self' data: blob:; connect-src 'self' https://xzxqfrvqdgkzwujbkdbk.supabase.co https://storage.googleapis.com https://*.mux.com; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src https://www.youtube-nocookie.com/embed/ https://player.vimeo.com/video/ https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/private-direct-player-740-sandbox.html https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/private-hls-player-741-sandbox.html
```
