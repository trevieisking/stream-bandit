from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json,copy
root=Path(__file__).parent;origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html'
def uid(n):return str(n)*8+'-'+str(n)*4+'-4111-8111-'+str(n)*12
A,B,C,S=map(uid,[1,2,3,4]);F,G,H='form-a1','form-b2','form-c3'
fields=[{'id':'answer-0','label':'Message','type':'long','required':True,'help':'','url':'','options':[]}]
fixture={'ok':True,'siteId':S,'revision':10,'state':{'forms':[{'id':F,'title':'Contact us','fields':fields},{'id':G,'title':'Garden feedback','fields':fields},{'id':H,'title':'Garden feedback','fields':fields}],'pages':[{'id':i,'createdByRequest':i,'title':t,'mode':'video','placed':[],'blocks':[],'inMenu':True} for i,t in [(A,'Home'),(B,'Garden page'),(C,'Garden page')]]}}
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for width in [320,390,1366]:
  for tool in ['pages','forms']:
   ctx=browser.new_context(viewport={'width':width,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
   page=ctx.new_page();errors=[];calls=[];current=copy.deepcopy(fixture);url=origin+path+'?mode=account-tool&tool='+tool
   def route(r):
    req=r.request;u=urlsplit(req.url)
    if f'{u.scheme}://{u.netloc}'!=origin:r.abort();return
    if u.path==path:
     r.fulfill(status=200,headers=json.loads((root/(tool+'-headers.json')).read_text()),body=(root/(tool+'.html')).read_text());return
    if u.path=='/v11/api/private-studio-sites':
     assert req.all_headers()['authorization']=='Bearer a.b.c';d=req.post_data_json;calls.append(copy.deepcopy(d))
     if d['action']=='read':r.fulfill(status=200,json=current);return
     if d['action']=='save-blocks':
      assert d['pageId']==C and d['expectedRevision']==10 and d['blocks'][-1]=={'type':'form','id':H};current['state']['pages'][2]['blocks']=d['blocks'];current['state']['pages'][2]['placed']=[H];current['revision']+=1;r.fulfill(status=200,json={**current,'selectedPageId':C});return
     r.fulfill(status=403,json={'ok':False});return
    r.fulfill(status=403,json={'ok':False})
   ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url)
   def search(kind,value):
    page.locator('#findSaved-'+kind).click();d=page.locator('#savedSearchDialog-'+kind);expect(d).to_be_visible(); assert d.evaluate('(e)=>e.getBoundingClientRect().width>=innerWidth-8 && e.getBoundingClientRect().height>=innerHeight-8')
    d.locator('input').fill(value);d.get_by_role('button',name='Apply filter').click();expect(d).not_to_be_visible()
   if tool=='pages':
    expect(page.locator('#findSaved-pages')).to_be_visible()
    search('pages','garden');expect(page.locator('#savedSearchCount-pages')).to_contain_text('2 of 3 saved pages');expect(page.locator('#savedSearchCount-pages')).to_contain_text('Current page remains selected');expect(page.locator('[data-account-page="'+A+'"]')).to_be_hidden()
    assert page.locator('[data-account-page="'+A+'"]').get_attribute('aria-pressed')=='true'
    page.locator('[data-account-page="'+C+'"]').click();expect(page.locator('[data-account-page="'+C+'"]')).to_have_attribute('aria-pressed','true');expect(page.locator('#savedSearchCount-pages')).to_contain_text('2 of 3')
    search('pages','nonsense');expect(page.locator('#savedSearchCount-pages')).to_contain_text('No saved pages match');page.locator('#clearSaved-pages').click();expect(page.locator('[data-account-page="'+A+'"]')).to_be_visible()
    page.locator('#newAccountPage').click();comp=page.locator('#accountPageDialog');expect(comp).to_be_visible();comp.locator('#composeKind').select_option('form');cs=comp.locator('input[type=search]');expect(cs).to_be_visible();cp=comp.locator('#composeChoices');cp.select_option(F);cs.fill('garden');expect(cp).to_have_value('');expect(cp.locator('option')).to_have_count(3);cs.fill('not existent');expect(comp.locator('#composeAdd')).to_be_disabled();cs.fill('garden');cp.select_option(G);comp.locator('#composeAdd').click();expect(comp.locator('#composeBlocks')).to_contain_text('Garden feedback');expect(cp.locator('option[value="'+G+'"]')).to_have_count(0);comp.get_by_role('button',name='Cancel',exact=True).click();expect(comp).not_to_be_visible()
    page.locator('#privateAddForm').click();dlg=page.locator('#accountPlaceDialog');expect(dlg).to_be_visible();picker=dlg.locator('#privatePlaceForm');picker.select_option(F);dlg.locator('input[type=search]').fill('garden');expect(picker).to_have_value('');expect(picker.locator('option')).to_have_count(3);picker.select_option(H);dlg.get_by_role('button',name='Save block').click();expect(dlg).not_to_be_visible();assert current['state']['pages'][2]['placed']==[H]
   else:
    expect(page.locator('#findSaved-forms')).to_be_visible();search('forms','garden');expect(page.locator('#savedSearchCount-forms')).to_contain_text('2 of 3 saved forms');expect(page.locator('[data-edit-form="'+F+'"]')).to_be_hidden();page.locator('[data-edit-form="'+H+'"]').click();dlg=page.locator('#formDesignerDialog');expect(dlg).to_be_visible();expect(dlg.locator('input').first).to_be_visible();dlg.get_by_role('button',name='Cancel',exact=True).click();expect(dlg).not_to_be_visible();search('forms','no result');expect(page.locator('#savedSearchCount-forms')).to_contain_text('No saved forms match');page.locator('#clearSaved-forms').click();expect(page.locator('[data-edit-form="'+F+'"]')).to_be_visible();assert all(d['action']=='read' for d in calls)
   page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(page.locator('#findSaved-'+tool)).to_have_count(0,timeout=3000);assert not errors,errors
   print('PASS',width,tool,'exact saved search, selected identity, no matches, clear, overlay, placement/edit, signout',flush=True);ctx.close()
 browser.close()
