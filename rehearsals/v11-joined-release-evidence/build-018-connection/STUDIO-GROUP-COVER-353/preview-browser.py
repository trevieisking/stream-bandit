from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit,parse_qs
import json,copy,base64
root=Path(__file__).parent;origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html';url=origin+path+'?mode=account-tool&tool=groups'
headers=json.loads((root/'groups-headers.json').read_text())
A='11111111-1111-4111-8111-111111111111';B='22222222-2222-4222-8222-222222222222';C='33333333-3333-4333-8333-333333333333';S='44444444-4444-4444-8444-444444444444';G='55555555-5555-4555-8555-555555555555';H='66666666-6666-4666-8666-666666666666';E='77777777-7777-4777-8777-777777777777';M='88888888-8888-4888-8888-888888888888'
P='99999999-9999-4999-8999-999999999999';Q='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';L='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';U='cccccccc-cccc-4ccc-8ccc-cccccccccccc';Z='dddddddd-dddd-4ddd-8ddd-dddddddddddd'
fixture={'ok':True,'siteId':S,'revision':10,'state':{'forms':[],'pages':[{'id':A,'createdByRequest':A,'title':'Home','mode':'website','placed':[],'blocks':[]}]}}
groups=[{'id':G,'kind':'channel','name':'Fictional channel','description':'Private channel','titleCount':2,'placementCount':0},{'id':H,'kind':'collection','name':'Fictional collection','description':'Private collection','titleCount':1,'placementCount':0},{'id':E,'kind':'channel','name':'Empty group','description':'','titleCount':0,'placementCount':0},{'id':M,'kind':'collection','name':'Unavailable group','description':'','titleCount':1,'placementCount':0}]
titles=[{'id':B,'title':'Fictional Alpha','year':'2026','privateUpload':False},{'id':C,'title':'Fictional Beta','year':'2025','privateUpload':True}]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for width in (320,390,1366):
  ctx=b.new_context(viewport={'width':width,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page();errors=[];calls=[];covers=[];held=[];cover_mode='good';red=base64.b64encode((root/'red.webp').read_bytes()).decode();blue=base64.b64encode((root/'blue.webp').read_bytes()).decode();mode='good';post_check=False;playlist_mode='good';playlist_checked=False
  def route(r):
   global post_check,playlist_checked
   req=r.request;u=urlsplit(req.url)
   if u.path==path and u.netloc==urlsplit(origin).netloc:r.fulfill(status=200,headers=headers,body=(root/'groups.html').read_text());return
   if u.path.endswith('stream-bandit-player-v11.0.001-build-018-test.html'):
    q=parse_qs(u.query);key='copy' if q.get('draft')==[Q] else 'playlist' if q.get('source')==['private-playlist-draft'] else q['kind'][0];assert q['return']==['studio-groups'];r.fulfill(status=200,headers=json.loads((root/(key+'-headers.json')).read_text()),body=(root/(key+'.html')).read_text());return
   if u.path=='/favicon.ico' :r.fulfill(status=204);return
   if u.path=='/v11/api/accessibility-preferences':r.fulfill(status=200,json={'ok':True,'revision':1,'preferences':{'font':100,'contrast':0,'motion':False,'sound':100}});return
   if u.path=='/v11/api/private-group-cover':
    assert req.all_headers()['authorization']=='Bearer a.b.c';v=req.post_data_json;assert set(v)=={'action','id','kind'} and v['action']=='read';covers.append(v)
    assert v['kind']=={G:'private-channel',H:'private-collection',E:'private-channel',M:'private-collection',P:'private-playlist',Q:'private-playlist'}[v['id']]
    webp=red if v['id'] in [G,P] else blue if v['id']==Q else None
    d={'ok':True,'id':v['id'],'kind':v['kind'],'revision':1 if webp else 0,'webp':webp,'changed':False}
    if cover_mode=='hold':held.append((r,d));return
    if cover_mode=='denied':r.fulfill(status=403,json={'ok':False});return
    if cover_mode=='bad':d['webp']='bad'
    if cover_mode=='foreign':d['id']=Z
    r.fulfill(status=200,json=d);return
   if u.path=='/v11/api/private-studio-sites':
    v=req.post_data_json;assert v['action']=='read';r.fulfill(status=200,json=fixture);return
   if u.path=='/v11/api/private-mixed-playlist-draft':
    assert req.all_headers()['authorization']=='Bearer a.b.c';v=req.post_data_json;calls.append(v)
    drafts=[{'id':P,'legacyId':None,'name':'Fictional playlist','parentAvailable':True,'placementCount':0,'revision':10},{'id':Q,'legacyId':L,'name':'Fictional copy','parentAvailable':True,'placementCount':0,'revision':12},{'id':U,'legacyId':Z,'name':'Unavailable playlist','parentAvailable':False,'placementCount':0,'revision':2}]
    if v['action']=='choices':
     r.fulfill(status=200,json={'ok':True,'parents':[{'id':L,'name':'Original'}],'drafts':drafts,'titles':[{'id':t['id'],'title':t['title'],'privateUpload':t['privateUpload']} for t in titles],'moreParents':False,'moreTitles':False});return
    d=P if v.get('draftId')==P else Q;order=[C,B] if d==P else [B];legacy=None if d==P else L;rev=10 if d==P else 12
    if v['action'] in ['standalone-read','read']:
     if playlist_mode=='stale' or playlist_mode=='post-stale' and playlist_checked:rev+=1
     r.fulfill(status=200,json={'ok':True,'draftId':d,'legacyId':legacy,'base':[] if legacy is None else [B],'ordered':order,'revision':rev,'state':'private-draft'});return
    if v['action']=='playback-check' and page.url.startswith(origin+'/v11/connected/stream-bandit-player-'):
     r.fulfill(status=403,json={'ok':False});return
    if v['action']=='playback-check':
     assert v['draftId']==d and v['legacyId']==legacy and v['revision']==rev and v['order']==order
     if playlist_mode=='deny':r.fulfill(status=403,json={'ok':False});return
     items=[{'id':i,'title':next(t['title'] for t in titles if t['id']==i),'privateUpload':next(t['privateUpload'] for t in titles if t['id']==i)} for i in order]
     if playlist_mode=='bad':items[0]['id']=M
     unchecked=1 if playlist_mode=='unchecked' else 0;playlist_checked=True
     r.fulfill(status=200,json={'ok':True,'draftId':d,'revision':rev,'groupType':'draft-playlist','expectedCount':len(order),'blocks':[{'blockId':d,'items':[] if unchecked else items}],'queue':[] if unchecked else items,'unchecked':unchecked});return
    r.fulfill(status=403,json={'ok':False});return
   if u.path=='/v11/api/private-creator-groups':
    assert req.all_headers()['authorization']=='Bearer a.b.c';v=req.post_data_json;calls.append(v)
    if v['action']=='read':r.fulfill(status=200,json={'ok':True,'groups':[g for g in groups if g['kind']==v['kind']]});return
    group=next(g for g in groups if g['id']==v['id']);order={G:[C,B],H:[B],E:[],M:[M]}[group['id']]
    if v['action']=='titles':
     if mode=='stale' or (mode=='post-stale' and post_check):order=order[::-1]
     r.fulfill(status=200,json={'ok':True,'id':group['id'],'kind':group['kind'],'name':group['name'],'ordered':order,'titles':titles});return
    if v['action']=='playback-check' and page.url.startswith(origin+'/v11/connected/stream-bandit-player-'):
     r.fulfill(status=403,json={'ok':False});return
    if v['action']=='playback-check':
     assert v['stamp'] is None and v['expectedName']==group['name'] and v['order']==order
     if mode=='deny':r.fulfill(status=403,json={'ok':False});return
     items=[{'id':i,'title':next(t['title'] for t in titles if t['id']==i),'privateUpload':next(t['privateUpload'] for t in titles if t['id']==i)} for i in order]
     if mode=='bad':items[0]['title']='Wrong title'
     unchecked=1 if mode=='unchecked' else 0;post_check=True
     r.fulfill(status=200,json={'ok':True,'id':group['id'],'kind':group['kind'],'stamp':'a'*64,'groupType':'draft-'+group['kind'],'expectedCount':len(order),'blocks':[{'blockId':group['id'],'items':[] if unchecked else items}],'queue':[] if unchecked else items,'unchecked':unchecked});return
    r.fulfill(status=403,json={'ok':False});return
   r.fulfill(status=403,json={'ok':False},headers={'Access-Control-Allow-Origin':origin})
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url)
  panel=page.locator('#v11StudioPrivateGroupPicker');expect(panel).to_be_visible();panel.get_by_role('button',name='Show my private groups').click()
  panel.get_by_role('button',name='View Empty group',exact=True).click();expect(panel.get_by_text('No titles assigned yet.')).to_be_visible();expect(panel.get_by_role('button',name='Check playback')).to_have_count(0)
  panel.get_by_role('button',name='View Unavailable group',exact=True).click();expect(panel.get_by_text('One or more linked titles are unavailable.',exact=False)).to_be_visible();expect(panel.get_by_role('button',name='Check playback')).to_have_count(0)
  expect(panel.locator('[data-studio-group-cover]')).to_contain_text('No saved cover assigned.')
  cover_mode='hold';panel.get_by_role('button',name='View Fictional channel',exact=True).click();expect(panel.locator('[data-studio-group-cover]')).to_contain_text('Checking saved cover');page.wait_for_timeout(100);assert held
  cover_mode='good';panel.get_by_role('button',name='View Fictional collection',exact=True).click();expect(panel.locator('[data-studio-group-cover]')).to_contain_text('No saved cover assigned.')
  try:held[0][0].fulfill(status=200,json=held[0][1])
  except Exception:pass
  expect(panel.locator('[data-studio-group-cover] img')).to_have_count(0)
  for cover_mode in ['bad','foreign','denied']:
   panel.get_by_role('button',name='View Fictional channel',exact=True).click();expect(panel.locator('[data-studio-group-cover]')).to_contain_text('Saved cover unavailable.');expect(panel.locator('[data-studio-group-cover] img')).to_have_count(0);expect(panel.get_by_role('button',name='Check playback')).to_be_visible()
  cover_mode='good'
  panel.get_by_role('button',name='View Fictional channel',exact=True).click();expect(panel.get_by_text('Fictional Beta · 2025 · Private upload')).to_be_visible();check=panel.get_by_role('button',name='Check playback');link=panel.get_by_role('link',name='Play All (2)')
  expect(panel.locator('[data-studio-group-cover] img')).to_have_attribute('src','data:image/webp;base64,'+red);expect(panel.locator('[data-studio-group-cover] img')).to_be_visible()
  mode='stale';check.click();expect(panel.get_by_text('The group or playback could not be verified.',exact=False)).to_be_visible();expect(link).to_have_count(0);assert not any(v['action']=='playback-check' for v in calls)
  for mode in ['deny','bad','unchecked','post-stale']:
   post_check=False;check.click()
   if mode=='unchecked':expect(panel.get_by_text('1 of 2 titles could not be verified.',exact=False)).to_be_visible()
   else:expect(panel.get_by_text('The group or playback could not be verified.',exact=False)).to_be_visible()
   expect(link).to_have_count(0)
  mode='good';post_check=False;check.click();expect(link).to_be_visible();dest=parse_qs(urlsplit(link.get_attribute('href')).query);assert dest=={'source':['private-creator-group'],'id':[C],'group':[G],'kind':['channel'],'stamp':['a'*64],'list':[C+','+B],'play':['1'],'return':['studio-groups']}
  panel.get_by_role('button',name='View Fictional collection',exact=True).click();expect(link).to_have_count(0);expect(check).to_be_visible();check.click();one=panel.get_by_role('link',name='Play saved group');expect(one).to_be_visible();assert parse_qs(urlsplit(one.get_attribute('href')).query)['kind']==['collection']
  expect(panel.get_by_text('Original playlist unavailable.',exact=False)).to_be_visible();expect(panel.get_by_role('button',name='View playlist Unavailable playlist')).to_have_count(0)
  panel.get_by_role('button',name='View playlist Fictional playlist',exact=True).click();expect(panel.get_by_text('Fictional playlist · saved playlist order')).to_be_visible();pc=panel.get_by_role('button',name='Check playlist playback');pl=panel.get_by_role('link',name='Play All (2)')
  for playlist_mode in ['stale','deny','bad','unchecked','post-stale']:
   playlist_checked=False;pc.click()
   if playlist_mode=='unchecked':expect(panel.get_by_text('1 of 2 titles could not be verified.',exact=False)).to_be_visible()
   else:expect(panel.get_by_text('The playlist or playback could not be verified.',exact=False)).to_be_visible()
   expect(pl).to_have_count(0)
  expect(panel.locator('[data-studio-group-cover] img')).to_have_attribute('src','data:image/webp;base64,'+red)
  playlist_mode='good';playlist_checked=False;pc.click();expect(pl).to_be_visible();dest=parse_qs(urlsplit(pl.get_attribute('href')).query);assert dest=={'source':['private-playlist-draft'],'id':[C],'draft':[P],'legacy':['none'],'draftRevision':['10'],'list':[C+','+B],'play':['1'],'return':['studio-groups']}
  panel.get_by_role('button',name='View playlist Fictional copy',exact=True).click();expect(pl).to_have_count(0);expect(panel.get_by_text('Fictional copy · saved playlist order')).to_be_visible();pc.click();copylink=panel.get_by_role('link',name='Play saved playlist');expect(copylink).to_be_visible();assert parse_qs(urlsplit(copylink.get_attribute('href')).query)=={'source':['private-playlist-draft'],'id':[B],'draft':[Q],'legacy':[L],'draftRevision':['12'],'list':[B],'play':['1'],'return':['studio-groups']}
  expect(panel.locator('[data-studio-group-cover] img')).to_have_attribute('src','data:image/webp;base64,'+blue)
  copylink.click();expect(page.get_by_role('link',name='Back to Studio Groups',exact=True)).to_be_visible();page.get_by_role('link',name='Back to Studio Groups',exact=True).click();expect(panel).to_be_visible();assert page.url==url
  for label,link_label,check_label in [('View playlist Fictional playlist','Play All (2)','Check playlist playback'),('View Fictional channel','Play All (2)','Check playback'),('View Fictional collection','Play saved group','Check playback')]:
   panel.get_by_role('button',name='Show my private groups').click();panel.get_by_role('button',name=label,exact=True).click();panel.get_by_role('button',name=check_label,exact=True).click();go=panel.get_by_role('link',name=link_label,exact=True);expect(go).to_be_visible();go.click();expect(page.get_by_role('link',name='Back to Studio Groups',exact=True)).to_be_visible();page.get_by_role('link',name='Back to Studio Groups',exact=True).click();expect(panel).to_be_visible();assert page.url==url
  panel.get_by_role('button',name='Show my private groups').click();panel.get_by_role('button',name='View playlist Fictional copy',exact=True).click();pc.click();expect(copylink).to_be_visible()
  page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(copylink).to_have_count(0,timeout=2500);expect(pc).to_have_count(0);expect(panel.locator('[data-studio-group-cover] img')).to_have_count(0)
  assert not errors,errors;assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1');print('PASS',width,'prior channel/collection regression plus standalone/copied playlist preview exact read/check/links, stale/denied/unchecked, session clears')
  ctx.close()
 b.close()
