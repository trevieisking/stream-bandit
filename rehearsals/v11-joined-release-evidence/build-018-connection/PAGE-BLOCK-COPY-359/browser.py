from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json,copy
root=Path(__file__).parent;origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html';url=origin+path+'?mode=account-tool&tool=pages'
def uid(n):return n*8+'-'+n*4+'-4111-8111-'+n*12
A,S,H,T,D,B=map(uid,['1','2','3','4','5','6']);F='form-a1'
fields=[{'id':'answer-0','type':'long','label':'Message','help':'','required':False,'url':'','options':[]}]
baseblocks=[{'id':H,'type':'heading','text':'Welcome'},{'id':T,'type':'text','text':'Original body'},{'id':F,'type':'form'},{'id':D,'type':'divider'}]
fixture={'ok':True,'siteId':S,'revision':10,'state':{'forms':[{'id':F,'title':'Contact','fields':fields}],'pages':[{'id':A,'createdByRequest':A,'title':'Home','mode':'website','placed':[F],'blocks':baseblocks,'inMenu':True}]}}
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for W in [320,390,1366]:
  ctx=browser.new_context(viewport={'width':W,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page();errors=[];calls=[];current=copy.deepcopy(fixture)
  def route(r):
   q=r.request;u=urlsplit(q.url)
   if f'{u.scheme}://{u.netloc}'!=origin:r.abort();return
   if u.path==path:r.fulfill(status=200,headers=json.loads((root/'pages-headers.json').read_text()),body=(root/'pages.html').read_text());return
   if u.path=='/v11/api/accessibility-preferences':r.fulfill(status=200,json={'ok':True,'revision':2,'preferences':{'font':100,'contrast':0,'motion':False,'sound':100}});return
   if u.path=='/v11/api/private-studio-sites':
    assert q.all_headers()['authorization']=='Bearer a.b.c';d=q.post_data_json;calls.append(copy.deepcopy(d))
    if d['action']=='read':r.fulfill(status=200,json=current);return
    if d['action']=='save-blocks':
     assert d['pageId']==A and d['expectedRevision']==10;bl=d['blocks'];assert bl[:2]==baseblocks[:2] and bl[3:]==baseblocks[2:];assert bl[2]['type']=='text' and bl[2]['text']=='Independent copy' and len(set(x['id'] for x in bl))==len(bl);current['state']['pages'][0]['blocks']=bl;current['revision']+=1;r.fulfill(status=200,json=current);return
    if d['action']=='compose-page':
     assert d['expectedRevision']==11;bl=d['blocks'];assert len(bl)==2 and all(x['type']=='heading' and x['text']=='New heading' for x in bl);assert bl[0]['id']!=bl[1]['id'];current['state']['pages'].append({'id':B,'createdByRequest':d['requestId'],'title':d['title'],'mode':d['mode'],'placed':[],'blocks':bl,'inMenu':d['inMenu']});current['revision']+=1;r.fulfill(status=200,json={**current,'selectedPageId':B});return
   r.fulfill(status=403,json={'ok':False})
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url)
  expect(page.locator('[data-block-copy="1"]')).to_be_visible();expect(page.locator('[data-block-copy="2"]')).to_have_count(0);d=page.locator('#contentBlockDialog');page.locator('[data-block-copy="1"]').click();expect(d).to_be_visible();expect(d.get_by_role('heading',name='Duplicate page block')).to_be_visible();expect(d.locator('#contentBlockText')).to_have_value('Original body');assert d.locator('#contentBlockType option[value=host]').evaluate('(x)=>x.disabled');assert d.evaluate('(x)=>x.getBoundingClientRect().width>=innerWidth-16 && x.getBoundingClientRect().height>=innerHeight-16')
  d.locator('#contentBlockText').fill('Cancelled version');d.get_by_role('button',name='Cancel',exact=True).click();assert all(x['action']=='read' for x in calls)
  page.locator('[data-block-copy="1"]').click();expect(d.locator('#contentBlockText')).to_have_value('Original body');d.locator('#contentBlockText').fill('Independent copy');d.get_by_role('button',name='Save duplicate',exact=True).click();expect(d).not_to_be_visible();expect(page.locator('[data-block-name="1"]')).to_contain_text('Original body');expect(page.locator('[data-block-name="2"]')).to_contain_text('Independent copy');assert current['state']['pages'][0]['placed']==[F];assert sum(x['action']=='save-blocks' for x in calls)==1
  page.reload();expect(page.locator('[data-block-name="2"]')).to_contain_text('Independent copy')
  page.locator('[data-block-edit="1"]').click();expect(d.get_by_role('heading',name='Page content block')).to_be_visible();expect(d.locator('#contentBlockText')).to_have_value('Original body');d.get_by_role('button',name='Cancel',exact=True).click()
  page.locator('#newAccountPage').click();co=page.locator('#accountPageDialog');expect(co).to_be_visible();co.locator('#accountPageTitle').fill('Copied blocks');co.locator('#composeKind').select_option('heading');co.locator('#composeBody').fill('New heading');co.locator('#composeAdd').click();co.get_by_role('button',name='Duplicate unsaved block 1').click();expect(co.locator('#composeBlocks li')).to_have_count(2);expect(co.locator('#composePreview').get_by_role('heading',name='New heading',exact=True)).to_have_count(2);assert sum(x['action']=='compose-page' for x in calls)==0;co.get_by_role('button',name='Save draft page').click();expect(co).not_to_be_visible();expect(page.locator('[data-block-name="0"]')).to_contain_text('New heading');assert sum(x['action']=='compose-page' for x in calls)==1
  page.locator('#newAccountPage').click();co.locator('#accountPageTitle').fill('Cancelled page');co.locator('#composeKind').select_option('heading');co.locator('#composeBody').fill('Temp');co.locator('#composeAdd').click()
  for i in range(28):co.get_by_role('button',name='Duplicate unsaved block 1',exact=True).click()
  expect(co.locator('#composeBlocks li')).to_have_count(29);expect(co.get_by_role('button',name='Duplicate unsaved block 1',exact=True)).to_be_disabled();page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')")
  # Existing Studio account toolbar session watch clears exact account view.
  expect(co).to_have_count(0,timeout=3000);assert sum(x['action']=='compose-page' for x in calls)==1;assert not errors,errors
  print('PASS',W,'saved duplicate editable/cancel and exact IDs/reopen; unsaved independent copy/cap; form link untouched; signout',flush=True);ctx.close()
 browser.close()
