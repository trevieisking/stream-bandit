# SB787 local exact target (no hosted change yet)
Actual starting snapshot465 source a1c698b217683a57f7bf893edc6dd0e47e6bd77e, separate read-only section on ordinary Library with existing scoped APIs and exact private source locator. Source590dbafb3b087e89e78b4c39bdab55c80efe683f1d772e406db6a8d8c66244a6; index16f266a7c5cd0b2389b6489cbaf362911462af25ef10d25262314143d6376cbc. Exact index change names previous default beforeLibrarySavedLinks787, imports mountLibrarySavedLinks787, exports mounted default. 61 route variants (59 unchanged, exactly 2 expected Library routes), 103 unsigned endpoints denied, CSP clean, local target1 pass and six browser cases. No real account, provider, new DB or permission change. Full cumulative running.

## dist/server/library-saved-links787.mjs
```
import {createHash} from 'node:crypto';
import {savedSourcesScript744} from './private-saved-source744.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-library-v11.0.001-build-018-test.html',cutoff=Date.UTC(2027,0,24);
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Library saved links anchor changed');return s.replace(a,()=>b);};
// Use the same owner-scoped list and strict projection that already powers Saved.
// Library titles, saved lists, filters, Play All, and existing provider locators remain untouched.
let s=savedSourcesScript744;
s=once(s,"cfg=document.getElementById('v11-browse-config')","cfg=document.getElementById('v11-library-config')");
s=once(s,"cfg?.dataset.scope!=='saved'","!cfg");
s=s.replaceAll('v11SavedSources744','v11LibrarySavedLinks787');
s=once(s,"panel=node('section','','panel sidefield')","panel=node('section','','shell panel sidefield')");
s=once(s,"'Private saved video links'","'Your private saved video links'");
s=once(s,"node('h2','Saved video links')","node('h2','Your saved video links')");
s=once(s,"Your own saved YouTube, Vimeo, MP4, WebM and HLS references, separate from favourites, likes and your watch list. Open a saved entry to decide whether to play it. Nothing is shared.","Your own saved YouTube, Vimeo, MP4, WebM and HLS video references. These are separate from your Library titles and Play All queue. Open a private saved entry to choose whether to play it; nothing is shared.");
s=once(s,"const card=node('article','','card')","const card=node('article','','card sidefield')");
export const librarySavedLinksScript787=s,librarySavedLinksHash787="'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
export function ordinaryLibrary787(u){return u.origin===origin&&u.pathname===path&&[...u.searchParams.keys()].every(k=>k==='utm_source')&&u.searchParams.getAll('utm_source').length<=1&&(!u.searchParams.has('utm_source')||u.searchParams.get('utm_source')==='chatgpt.com');}
export function mountLibrarySavedLinks787(inner){return{async fetch(req,env,ctx){
 const r=await inner.fetch(req,env,ctx),u=new URL(req.url);
 if(req.method!=='GET'||!ordinaryLibrary787(u)||r.status!==200||!env?.V11_PLAYLIST_DB||Date.now()>=cutoff||!r.headers.get('content-type')?.includes('text/html'))return r;
 const h=new Headers(r.headers),html=await r.text(),csp=h.get('content-security-policy')??'';
 if(html.split('</body>').length!==2||!html.includes('id="v11-library-config"')||!html.includes('id="content"')||!csp.includes("connect-src 'self'")||csp.split('; style-src').length!==2)return new Response(html,r);
 h.set('content-security-policy',csp.replace('; style-src',' '+librarySavedLinksHash787+'; style-src'));h.delete('content-length');h.delete('etag');
 return new Response(html.replace('</body>',()=>'<script>'+librarySavedLinksScript787+'</script></body>'),{status:r.status,headers:h});
}};}

```

## tests/library-saved-links787.test.mjs
```
import test from 'node:test';import assert from 'node:assert/strict';import w,{beforeLibrarySavedLinks787 as prior} from '../dist/server/index.js';
import {librarySavedLinksScript787 as script,librarySavedLinksHash787 as h,ordinaryLibrary787} from '../dist/server/library-saved-links787.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',p=n=>'/v11/connected/stream-bandit-'+n+'-v11.0.001-build-018-test.html',env={V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}},req=(path,auth=true)=>new Request(origin+path,{headers:auth?{'oai-authenticated-user-id':'fixture'}:{}});
test('exact ordinary Library gets independent saved links section, all prior cards and CSP intact',async()=>{
 for(const path of [p('library'),p('library')+'?utm_source=chatgpt.com']){
  const a=await w.fetch(req(path),env),b=await prior.fetch(req(path),env);assert.equal(a.status,200);assert.equal((await a.text()).replace('<script>'+script+'</script>',''),await b.text());assert.equal(a.headers.get('content-security-policy'),b.headers.get('content-security-policy').replace('; style-src',' '+h+'; style-src'));assert.equal((await w.fetch(req(path,false),env)).status,401);
 }
 assert.match(script,/private-external-source-draft/);assert.match(script,/private-direct-source-draft/);assert.match(script,/directRevision/);assert.match(script,/savedLink/);assert.doesNotMatch(script,/https:\/\/www\.youtube|https:\/\/player\.vimeo/);
 for(const path of [p('watch'),p('saved'),p('search'),p('media-library'),p('library')+'?genre=fictional',p('library')+'?mode=sample',p('library')+'?utm_source=other',p('library')+'?utm_source=chatgpt.com&utm_source=chatgpt.com',p('library')+'?utm_source=chatgpt.com&genre=fictional']){const a=await w.fetch(req(path),env),b=await prior.fetch(req(path),env);assert.equal(await a.text(),await b.text(),path);assert.equal(a.headers.get('content-security-policy'),b.headers.get('content-security-policy'),path);}
 assert.equal(ordinaryLibrary787(new URL('https://other.invalid'+p('library'))),false);
});

```

## browser787.py
```
from playwright.sync_api import sync_playwright,expect
from pathlib import Path
from urllib.parse import urlsplit,parse_qs
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site'
U=O+'/v11/connected/stream-bandit-library-v11.0.001-build-018-test.html'
M=O+'/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html'
def uid(n):return '00000000-0000-4000-8000-'+str(n).zfill(12)
def row(n,provider,title=None):return dict(id=uid(n),revision=1,provider=provider,title=title or 'Fixture '+provider,description='Fictional link only',updatedAt='2026-12-31T00:00:00Z')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w in (320,390,1366):
  for account in ('own','other'):
   c=b.new_context(viewport={'width':w,'height':900},service_workers='block')
   token='a.b.c' if account=='own' else 'd.e.f'
   c.add_init_script("if(window.top===window&&!sessionStorage.getItem('sb-v11-build018-tab-session-v1'))sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'"+token+"',until:Date.now()+600000}));")
   pg=c.new_page();outside=[];actions=[];errors=[];navigated=[];denied=False
   def route(r):
    q=r.request;u=urlsplit(q.url)
    if q.url==U and q.is_navigation_request():r.fulfill(status=200,path='library.fixture.html',headers={'content-type':'text/html','content-security-policy':Path('library.fixture.csp').read_text()});return
    if q.url.startswith(M+'?') and q.is_navigation_request():
     navigated.append(q.url);kind='external' if 'savedLink=' in q.url else 'direct';r.fulfill(status=200,path=kind+'.fixture.html',headers={'content-type':'text/html','content-security-policy':Path(kind+'.fixture.csp').read_text()});return
    if q.method=='OPTIONS':r.fulfill(status=204,headers={'access-control-allow-origin':O,'access-control-allow-headers':'apikey,authorization,content-type','access-control-allow-methods':'POST,GET,OPTIONS'},body='');return
    if u.path in ('/v11/api/private-external-source-draft','/v11/api/private-direct-source-draft'):
     k='external' if 'external' in u.path else 'direct';assert q.post_data_json=={'action':'list'};assert q.headers['authorization']=='Bearer '+token;actions.append(k)
     rows=([row(1,'youtube','Equal title'),row(2,'vimeo')] if k=='external' else [row(1,'mp4','Equal title'),row(3,'webm'),row(4,'hls')]) if account=='own' else []
     r.fulfill(status=403 if denied and k=='direct' else 200,json={'ok':False} if denied and k=='direct' else {'ok':True,'drafts':rows});return
    if u.path.endswith('/sb-v11-library-read'):r.fulfill(status=200,json={'ok':True,'items':[],'next':None});return
    if u.path.endswith('/sb-v11-browse-read'):r.fulfill(status=200,json={'ok':True,'movies':[],'genres':[],'channels':[],'playlists':[],'collections':[]});return
    if u.path.endswith('/sb-v11-owner-upload'):r.fulfill(status=200,json={'ok':True,'items':[],'ready':True});return
    if not q.url.startswith(O+'/') and not q.url.startswith('https://xzxqfrvqdgkzwujbkdbk.supabase.co/'):outside.append(q.url)
    r.fulfill(status=404,json={'ok':False})
   c.route('**/*',route);pg.on('pageerror',lambda e:errors.append(str(e)));pg.goto(U);section=pg.locator('#v11LibrarySavedLinks787');show=section.get_by_role('button',name='Show saved video links');expect(show).to_be_visible(timeout=15000)
   assert not actions
   show.click()
   if account=='own':
    expect(section.get_by_text('5 saved video links.',exact=True)).to_be_visible()
    assert sorted(actions)==['direct','external'];expect(section.get_by_role('heading',name='Equal title')).to_have_count(2);expect(pg.locator('#content').get_by_text('Equal title',exact=True)).to_have_count(0)
    links=section.get_by_role('link',name='Open saved entry');expect(links).to_have_count(5)
    hrefs=links.evaluate_all('xs=>xs.map(x=>x.href)');assert all(x.startswith(M+'?') for x in hrefs);assert any(parse_qs(urlsplit(x).query)=={'savedLink':[uid(1)],'revision':['1']} for x in hrefs);assert any(parse_qs(urlsplit(x).query)=={'directLink':[uid(1)],'directRevision':['1']} for x in hrefs);assert not navigated
    denied=True;show.click();expect(section.get_by_text('Your account could not be verified.',exact=False)).to_be_visible();expect(links).to_have_count(0)
    denied=False;show.click();expect(links).to_have_count(5)
    assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    # A session change hides existing rows before another account chooses to load.
    pg.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')")
    expect(section).to_be_hidden(timeout=3000);expect(links).to_have_count(0);assert not navigated
    # Reopen with a fresh fictional session and prove both actual worker-rendered selected destination routes.
    pg.goto(U);expect(show).to_be_visible();show.click();expect(links).to_have_count(5)
    section.locator('a[href*="savedLink="]').first.click();expect(pg.locator('[data-selected-saved-link=true]')).to_be_visible(timeout=10000);expect(pg.get_by_text('Selected saved video link found.',exact=False)).to_be_visible()
    pg.goto(U);expect(show).to_be_visible();show.click();expect(links).to_have_count(5)
    section.locator('a[href*="directLink="]').filter(has_text='Open saved entry').first.click();expect(pg.get_by_text('Exact private saved link. Press Play only if you choose.',exact=False)).to_be_visible(timeout=10000);assert len(navigated)==2
   else:
    expect(section.get_by_text('No saved video links yet.',exact=False)).to_be_visible();expect(section.get_by_role('link',name='Open saved entry')).to_have_count(0);assert sorted(actions)==['direct','external']
   assert not errors,errors
   assert not outside,outside
   print('PASS saved link Library current scoped lists, no native-card merge, no provider traffic, denial/session clear and separate account',w,account,flush=True);c.close()
 b.close()

```

## render787.mjs
```
import w from './dist/server/index.js';import fs from 'node:fs';const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',url=origin+'/v11/connected/stream-bandit-library-v11.0.001-build-018-test.html',r=await w.fetch(new Request(url,{headers:{'oai-authenticated-user-id':'fictional'}}),{V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}});if(r.status!==200)throw Error('route unavailable');fs.writeFileSync('library.fixture.html',await r.text());fs.writeFileSync('library.fixture.csp',r.headers.get('content-security-policy'));
const id='00000000-0000-4000-8000-000000000001',m=origin+'/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html',env={V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}};
for(const [name,suffix] of [['external','?savedLink='+id+'&revision=1'],['direct','?directLink='+id+'&directRevision=1']]){
 const r=await w.fetch(new Request(m+suffix,{headers:{'oai-authenticated-user-id':'fictional'}}),env);
 if(r.status!==200)throw Error('locator unavailable');fs.writeFileSync(name+'.fixture.html',await r.text());fs.writeFileSync(name+'.fixture.csp',r.headers.get('content-security-policy'));
}

```

## audit787.mjs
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

if(fail.length||hashIssues.length||changed.length!==2||changed.some(x=>![p('library'),p('library')+'?utm_source=chatgpt.com'].includes(x))||denials.some(x=>![401,404].includes(x[1])))process.exitCode=1;

```

## browser787-final.txt
```
PASS saved link Library current scoped lists, no native-card merge, no provider traffic, denial/session clear and separate account 320 own
PASS saved link Library current scoped lists, no native-card merge, no provider traffic, denial/session clear and separate account 320 other
PASS saved link Library current scoped lists, no native-card merge, no provider traffic, denial/session clear and separate account 390 own
PASS saved link Library current scoped lists, no native-card merge, no provider traffic, denial/session clear and separate account 390 other
PASS saved link Library current scoped lists, no native-card merge, no provider traffic, denial/session clear and separate account 1366 own
PASS saved link Library current scoped lists, no native-card merge, no provider traffic, denial/session clear and separate account 1366 other

```
