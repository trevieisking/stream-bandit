from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json,copy
root=Path(__file__).parent;origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-creator-pricing-v11.0.001-build-018-test.html'
site='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';tier='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';headers=json.loads((root/'headers.json').read_text())
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for width in [320,390,1366]:
  ctx=browser.new_context(viewport={'width':width,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page(); errors=[];unexpected=[];saves=[];checks=[];counts=[31,3];denied=[False]
  state={'ok':True,'siteId':site,'revision':4,'catalogue':{'tiers':[{'id':tier,'name':'Fictional Starter','description':'Original','month':500,'year':5000}],'deals':[]}}
  def route(r):
   req=r.request;u=urlsplit(req.url)
   if f'{u.scheme}://{u.netloc}'!=origin:unexpected.append(req.url);r.abort();return
   if u.path==path:r.fulfill(status=200,headers=headers,body=(root/'pricing.html').read_text());return
   if u.path=='/v11/api/creator-pricing-draft':r.fulfill(status=200,json={'ok':True,'revision':1,'site':{'id':site,'title':'Fictional Site'},'month':500,'year':5000});return
   if u.path=='/v11/api/creator-subscription-drafts':
    v=req.post_data_json
    if v['action']=='save':
     assert v['siteId']==site and v['expectedRevision']==state['revision'];saves.append(copy.deepcopy(v));state['catalogue']=v['catalogue'];state['revision']+=1
    r.fulfill(status=200,json=state);return
   if u.path=='/v11/api/catalogue-quote-impact':
    v=req.post_data_json;checks.append(v);assert v['siteId']==site and v['revision']==state['revision'];assert req.all_headers()['authorization']=='Bearer a.b.c'
    if denied[0]:r.fulfill(status=409,json={'ok':False});return
    cur,stale=counts;total=cur+stale
    r.fulfill(status=200,json={'siteId':site,'catalogueRevision':state['revision'],'kind':v['kind'],'entryId':v['entryId'],'totalQuotes':total,'currentQuotes':cur,'staleQuotes':stale,'matchingQuotes':total,'matchingCurrentQuotes':cur,'billingEnabled':False,'accessEnabled':False});return
   if u.path=='/favicon.ico':r.fulfill(status=204);return
   unexpected.append(req.url);r.abort()
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(origin+path)
  edit=page.get_by_role('button',name='Edit Fictional Starter',exact=True);expect(edit).to_be_visible();edit.click()
  page.locator('#catName').fill('Fictional Revised');page.locator('#catalogueSave').click();expect(page.locator('#catalogueError')).to_contain_text('31 current quotes will require review');assert not saves
  counts[:]=[30,4];page.locator('#catalogueSave').click();expect(page.locator('#catalogueError')).to_contain_text('30 current quotes will require review');assert not saves
  page.locator('#catalogueSave').click();expect(page.get_by_role('button',name='Edit Fictional Revised',exact=True)).to_be_visible();assert len(saves)==1
  page.get_by_role('button',name='Edit Fictional Revised',exact=True).click();page.locator('#catalogueRemove').click();expect(page.locator('#catalogueError')).to_contain_text('Remove this private draft entry');denied[0]=True
  page.locator('#catalogueRemove').click();expect(page.locator('#catalogueError')).to_contain_text('Could not verify');assert len(saves)==1
  denied[0]=False;page.locator('#catalogueRemove').click();expect(page.locator('#catalogueError')).to_contain_text('refer to this tier');assert len(saves)==1
  page.locator('#catalogueRemove').click();expect(page.get_by_text('No custom subscription tiers yet.')).to_be_visible();assert len(saves)==2
  page.locator('#tierAdd').click();page.locator('#catName').fill('New fictional tier');page.locator('#catMonth').fill('2');page.locator('#catalogueSave').click();expect(page.locator('#catalogueError')).to_contain_text('Confirm to continue');page.locator('#catalogueSave').click();expect(page.get_by_role('button',name='Edit New fictional tier',exact=True)).to_be_visible();assert len(saves)==3
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(page.locator('#tierList')).to_be_empty()
  assert not errors,errors
  # Existing static navigation/icon resources may request same-origin paths; no external requests.
  assert all(x.startswith(origin) for x in unexpected),unexpected
  print('PASS',width,'exact overlay, fresh quote confirmation and changed count, denial no save, delete and new entry, signout clear')
  ctx.close()
 browser.close()
