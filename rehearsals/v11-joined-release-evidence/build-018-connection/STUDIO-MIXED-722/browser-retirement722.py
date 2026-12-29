from playwright.sync_api import sync_playwright,expect
from pathlib import Path
from urllib.parse import urlsplit
import json
origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-site-inbox-v11.0.001-build-018-test.html';url=origin+path+'?mode=account-pages'
html=Path('retirement-browser-page.html').read_bytes();headers=json.loads(Path('retirement-browser-headers.json').read_text());site='00000000-0000-4000-8000-000000000900';block='00000000-0000-4000-8000-000000000902';page_id='00000000-0000-4000-8000-000000000901'
review={'siteId':site,'revision':2,'pausedRevision':1,'paused':True,'pristine':True,'dependenciesClear':True,'eligible':True,'reviewKey':'a'*64,'publicationAllowed':False}
expect.set_options(timeout=12000)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for width in [320,390,1366]:
  ctx=browser.new_context(viewport={'width':width,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  state={'mixed':'active','arm':False,'review':0,'retire':[],'summary':0};errors=[];external=[]
  pg=ctx.new_page();pg.on('pageerror',lambda e:errors.append(str(e)))
  def route(r):
   req=r.request;u=urlsplit(req.url)
   if f'{u.scheme}://{u.netloc}'!=origin:external.append(req.url);r.abort();return
   if u.path==path:r.fulfill(status=200,headers=headers,body=html);return
   if u.path=='/v11/api/accessibility-preferences':r.fulfill(status=200,json={'ok':True,'revision':1,'preferences':{'font':100,'contrast':0,'motion':False,'sound':100}});return
   if u.path=='/v11/api/private-studio-sites':r.fulfill(status=200,json={'ok':True,'siteId':site,'revision':2,'state':{'pages':[],'forms':[]},'selectedPageId':None});return
   if u.path=='/v11/api/private-studio-mixed-summary':
    assert req.headers.get('authorization')=='Bearer a.b.c';assert req.post_data_json=={'siteId':site,'siteRevision':2};state['summary']+=1
    if state['mixed']=='unavailable':r.fulfill(status=503,json={'ok':False});return
    bindings=[{'pageId':page_id,'blockId':block,'bindingRevision':1,'placementPresent':False,'designCurrent':False}] if state['mixed']=='active' else []
    r.fulfill(status=200,json={'ok':True,'siteId':site,'siteRevision':2,'bindings':bindings});return
   if u.path=='/v11/api/private-pristine-site-retirement':
    assert req.headers.get('authorization')=='Bearer a.b.c';d=req.post_data_json
    if d['action']=='review':
     state['review']+=1;assert d=={'action':'review','siteId':site,'revision':2};r.fulfill(status=200,json={'ok':True,**review})
     if state['arm']:state['mixed']='active';state['arm']=False
     return
    assert d['action']=='retire';assert d['siteId']==site and d['revision']==2 and d['confirm'] is True and d['pausedRevision']==1;state['retire'].append(d);r.fulfill(status=200,json={'ok':True,'siteId':site,'retired':True,'publicationAllowed':False});return
   r.fulfill(status=403,json={'ok':False})
  ctx.route('**/*',route);pg.goto(url);pane=pg.locator('#sbPristineRetirementPanel');check=pane.get_by_role('button',name='Check empty website cancellation');expect(check).to_be_visible();cancel=pane.get_by_role('button',name='Cancel empty website')
  check.click();expect(pane.get_by_text('Detach saved mixed playback placements',exact=False)).to_be_visible();expect(cancel).to_have_count(0);expect(pane.get_by_role('link',name='Open Studio Pages')).to_have_attribute('href','/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html?mode=account-tool&tool=pages');assert state['review']==0
  state['mixed']='unavailable';check.click();expect(pane.get_by_text('Current mixed playback placements could not be checked.',exact=False)).to_be_visible();expect(cancel).to_have_count(0);assert state['review']==0
  state['mixed']='empty';state['arm']=True;check.click();expect(pane.get_by_text('Detach saved mixed playback placements',exact=False)).to_be_visible();expect(cancel).to_have_count(0);assert state['review']==1
  state['mixed']='empty';check.click();expect(cancel).to_be_visible();cancel.click();dlg=pg.get_by_role('dialog',name='Cancel empty private website?');expect(dlg).to_be_visible();yes=dlg.get_by_role('button',name='Confirm cancellation');expect(yes).to_be_disabled();dlg.get_by_role('checkbox').check();state['mixed']='active';yes.click();expect(dlg.get_by_text('Detach saved mixed playback placements',exact=False)).to_be_visible();assert not state['retire'];dlg.get_by_role('button',name='Keep website').click();expect(dlg).to_have_count(0)
  state['mixed']='empty';check.click();expect(cancel).to_be_visible();cancel.click();dlg.get_by_role('checkbox').check();yes.click();expect(pane.get_by_text('Completely empty private website cancelled.',exact=False)).to_be_visible();assert len(state['retire'])==1
  assert not errors,errors;assert not external,external;assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth');ctx.close();print('PASS',width,'exact rendered cancellation overlay: active/unavailable hold, race after review caught, confirm recheck holds, explicit empty confirmation sends once; mock API only, native cancellation separately verified',flush=True)
 browser.close()
