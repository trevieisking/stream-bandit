from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit,parse_qs
import json,copy,uuid
root=Path(__file__).parent;origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html'
A='11111111-1111-4111-8111-111111111111';B='22222222-2222-4222-8222-222222222222';C='33333333-3333-4333-8333-333333333333';S='44444444-4444-4444-8444-444444444444';H='55555555-5555-4555-8555-555555555555';P='66666666-6666-4666-8666-666666666666';Q='77777777-7777-4777-8777-777777777777';F='form-a1'
fixture={'ok':True,'siteId':S,'revision':10,'state':{'forms':[{'id':F,'title':'Contact us','fields':[{'id':'answer-0','label':'Message','type':'long','required':True,'help':'','url':'','options':[]}]}],'pages':[{'id':A,'createdByRequest':A,'title':'Home','mode':'video','placed':[],'blocks':[],'inMenu':True}]}}
catalog={'video':[{'id':B,'title':'Alpha movie','type':'video'},{'id':C,'title':'Beta movie','type':'video'}],'draft-video':[{'id':H,'title':'Private holiday','type':'draft-video'},{'id':B,'title':'Private forest','type':'draft-video'}],'draft-playlist':[{'id':P,'title':'Family playlist','type':'draft-playlist'},{'id':Q,'title':'Forest playlist','type':'draft-playlist'}]}
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for width,tool in [(320,'pages'),(390,'library'),(1366,'groups')]:
  ctx=browser.new_context(viewport={'width':width,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page();errors=[];calls=[];current=copy.deepcopy(fixture);url=origin+path+'?mode=account-tool&tool='+tool
  def route(r):
   req=r.request;u=urlsplit(req.url)
   if f'{u.scheme}://{u.netloc}'!=origin:r.abort();return
   if u.path==path:
    h=json.loads((root/(tool+'-headers.json')).read_text());r.fulfill(status=200,headers=h,body=(root/(tool+'.html')).read_text());return
   if u.path=='/v11/api/private-studio-sites':
    assert req.all_headers()['authorization']=='Bearer a.b.c';d=req.post_data_json;calls.append(copy.deepcopy(d))
    if d['action']=='read':r.fulfill(status=200,json=current);return
    if d['action']=='media-candidates':
     assert d['pageId'] in [None,A];r.fulfill(status=200,json={'ok':True,'choices':[dict(x,items=[],titleCount=0) for x in catalog.get(d['kind'],[])]});return
    if d['action']=='save-blocks':
     assert d['pageId']==A and d['expectedRevision']==current['revision'] and d['blocks'][-1]['sourceId']==H and d['blocks'][-1]['type']=='draft-video'
     current['state']['pages'][0]['blocks']=d['blocks'];current['revision']+=1;r.fulfill(status=200,json=current);return
    if d['action']=='page-view':
     pg=current['state']['pages'][0];r.fulfill(status=200,json={'ok':True,'page':{**pg,'revision':current['revision'],'media':[]}});return
    if d['action']=='compose-page':
     assert d['expectedRevision']==current['revision'];assert [(b['type'],b.get('sourceId')) for b in d['blocks']]==[('draft-playlist',Q)]
     new=str(uuid.uuid4());current['state']['pages'].append({'id':new,'createdByRequest':d['requestId'],'title':d['title'],'mode':d['mode'],'placed':[],'blocks':d['blocks']});current['revision']+=1;r.fulfill(status=200,json={**current,'selectedPageId':new});return
    r.fulfill(status=403,json={'ok':False});return
   if u.path=='/favicon.ico':r.fulfill(status=204);return
   r.fulfill(status=403,json={'ok':False})
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url)
  page.locator('#addMediaBlock').click();dlg=page.locator('#mediaBlockDialog');expect(dlg).to_be_visible();dlg.locator('#mediaBlockType').select_option('draft-video');search=dlg.locator('input[type=search]');expect(search).to_be_enabled();source=dlg.locator('#mediaBlockSource');expect(source.locator('option')).to_have_count(3)
  source.select_option(H);expect(dlg.locator('#mediaBlockSave')).to_be_enabled();search.fill('forest');expect(source).to_have_value('');expect(dlg.locator('#mediaBlockSave')).to_be_disabled();expect(source.locator('option')).to_have_count(2)
  search.fill('nonexistent');expect(dlg.get_by_text('No items match your search.')).to_be_visible();expect(source).to_be_disabled()
  dlg.locator('#mediaBlockType').select_option('draft-playlist');expect(search).to_be_enabled();expect(search).to_have_value('');expect(source.locator('option')).to_have_count(3)
  dlg.locator('#mediaBlockType').select_option('draft-video');expect(source.locator('option')).to_have_count(3);search.fill('holiday');source.select_option(H);dlg.locator('#mediaBlockSave').click();expect(dlg).not_to_be_visible();assert len(current['state']['pages'][0]['blocks'])==1
  page.locator('#addMediaBlock').click();dlg.locator('#mediaBlockType').select_option('draft-video');expect(search).to_be_enabled();expect(source.locator('option')).to_have_count(2);expect(source.locator('option',has_text='Private holiday')).to_have_count(0);dlg.locator('#mediaBlockCancel').click()
  page.locator('#newAccountPage').click();compose=page.locator('#accountPageDialog');expect(compose).to_be_visible();compose.locator('#accountPageTitle').fill('New private page');compose.locator('#accountPageMode').select_option('video');compose.locator('#composeKind').select_option('draft-playlist');s=compose.locator('input[type=search]');expect(s).to_be_enabled();choose=compose.locator('#composeChoices');expect(choose.locator('option')).to_have_count(3)
  choose.select_option(P);s.fill('forest');expect(choose).to_have_value('');s.fill('no matches');expect(compose.get_by_text('No items match your search.')).to_be_visible();expect(compose.locator('#composeAdd')).to_be_disabled()
  compose.locator('#composeKind').select_option('form');expect(s).not_to_be_visible();expect(choose.locator('option',has_text='Contact us')).to_have_count(1)
  compose.locator('#composeKind').select_option('draft-playlist');expect(s).to_be_enabled();expect(s).to_have_value('');s.fill('forest');choose.select_option(Q);compose.locator('#composeAdd').click();expect(compose.locator('#composeBlocks')).to_contain_text('Forest playlist');expect(choose.locator('option',has_text='Forest playlist')).to_have_count(0)
  compose.get_by_role('button',name='Save draft page',exact=True).click();expect(compose).not_to_be_visible();assert current['state']['pages'][-1]['blocks'][0]['sourceId']==Q
  page.locator('#newAccountPage').click();compose.locator('#accountPageMode').select_option('video');compose.locator('#composeKind').select_option('draft-video');expect(s).to_be_enabled();page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(compose).to_have_count(0,timeout=3000);assert not errors,errors
  print('PASS',width,tool,'saved and unsaved media title search, clearing selection, no matches, category change, duplicates, exact save, form picker preserved, signout')
  ctx.close()
 browser.close()
