from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json,copy,os
root=Path(__file__).parent;origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html';url=origin+path+'?mode=account-tool&tool=forms'
h=json.loads((root/'forms-headers.json').read_text());headers={k:v for k,v in h.items() if k.lower() in ['content-type','cache-control','content-security-policy','referrer-policy','x-content-type-options','x-robots-tag']}
A='11111111-1111-4111-8111-111111111111';B='22222222-2222-4222-8222-222222222222';C='33333333-3333-4333-8333-333333333333';S='44444444-4444-4444-8444-444444444444';H='55555555-5555-4555-8555-555555555555'
F='form-a1';OTHER='form-b2';UNUSED='form-c3'
def form(id,title):return {'id':id,'title':title,'fields':[{'id':'answer-0','label':'Message','type':'long','required':True,'help':'','url':'','options':[]}]}
fixture={'ok':True,'siteId':S,'revision':10,'state':{'forms':[form(F,'Contact us'),form(OTHER,'Other form'),form(UNUSED,'Unused form')],'pages':[{'id':A,'createdByRequest':A,'title':'Home','mode':'website','placed':[F,OTHER],'blocks':[{'type':'heading','id':H,'text':'Heading'},{'type':'form','id':F},{'type':'form','id':OTHER}]},{'id':B,'createdByRequest':B,'title':'Private <img src=x> page','mode':'website','inMenu':False,'placed':[F]},{'id':C,'createdByRequest':C,'title':'Other page','mode':'website','placed':[OTHER]}]}}
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CT_CHROMIUM','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 print('Browser',browser.version)
 for width in (320,390,1366):
  ctx=browser.new_context(viewport={'width':width,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page();errors=[];unexpected=[];calls=[];current=copy.deepcopy(fixture);deny=False
  def route(r):
   req=r.request;u=urlsplit(req.url)
   if f'{u.scheme}://{u.netloc}'!=origin:unexpected.append(req.url);r.abort();return
   if u.path==path:r.fulfill(status=200,headers=headers,body=(root/'forms.html').read_text());return
   if u.path=='/v11/api/private-studio-sites':
    assert req.method=='POST' and req.all_headers()['authorization']=='Bearer a.b.c';data=req.post_data_json;calls.append(copy.deepcopy(data))
    if deny:r.fulfill(status=403,content_type='application/json',body='{"ok":false}');return
    if data['action']=='read':r.fulfill(status=200,content_type='application/json',body=json.dumps(current));return
    assert data['action']=='save-forms' and data['expectedRevision']==current['revision'];ids={f['id'] for f in data['state']['forms']}; assert ids=={OTHER,UNUSED}
    before=copy.deepcopy(current['state']['pages'])
    current['state']['forms']=data['state']['forms']
    for v in current['state']['pages']:
     v['placed']=data['state']['placed'] if v['id']==data['pageId'] else [x for x in v['placed'] if x in ids]
     if 'blocks' in v:v['blocks']=[b for b in v['blocks'] if b['type']!='form' or b['id'] in v['placed']]
    assert current['state']['pages'][2]==before[2] and current['state']['pages'][0]['blocks'][0]==before[0]['blocks'][0]
    current['revision']+=1;r.fulfill(status=200,content_type='application/json',body=json.dumps(current));return
   if u.path=='/favicon.ico':r.fulfill(status=204);return
   unexpected.append(req.url);r.abort()
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url)
  usage=page.get_by_role('button',name='Where used: Contact us',exact=True)
  dialog=page.locator('#deleteFormDialog');yes=dialog.get_by_role('button',name='Delete form',exact=True)
  expect(usage).to_be_visible()
  usage.click();expect(dialog).to_be_visible();expect(dialog.get_by_text('2 saved draft pages use this form.')).to_be_visible();expect(dialog.get_by_text('Home · block 2')).to_be_visible();expect(dialog.get_by_text('Private <img src=x> page (hidden from menu) · block 1')).to_be_visible();expect(yes).to_be_hidden();assert dialog.locator('img').count()==0
  expect(page.locator('#formUsagePages')).to_contain_text('Earlier saved website copies and past inbox receipts are preserved.')
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1');assert dialog.evaluate('(d)=>d.getBoundingClientRect().width<=innerWidth+1')
  dialog.get_by_role('button',name='Close',exact=True).click();expect(dialog).to_be_hidden()
  page.get_by_role('button',name='Where used: Unused form').click();expect(dialog.get_by_text('This form is not placed on any current draft page.')).to_be_visible();dialog.get_by_role('button',name='Close',exact=True).click()
  page.get_by_role('button',name='Delete form Contact us',exact=True).click();expect(yes).to_be_enabled();expect(dialog.get_by_text('2 saved draft pages use this form.')).to_be_visible()
  dialog.get_by_role('button',name='Cancel',exact=True).click();expect(dialog).to_be_hidden();assert all(c['action']=='read' for c in calls)
  # Another session changes the saved site after review, before confirmation.
  page.get_by_role('button',name='Delete form Contact us',exact=True).click();expect(yes).to_be_enabled();current['revision']+=1;current['state']['pages'][1]['title']='Renamed hidden draft';yes.click()
  expect(dialog.get_by_text('Nothing removed. Close and reopen Studio to review the current pages.')).to_be_visible();expect(yes).to_be_disabled();assert all(c['action']=='read' for c in calls)
  dialog.get_by_role('button',name='Cancel',exact=True).click();page.goto(url);expect(usage).to_be_visible();usage.click();expect(dialog.get_by_text('Renamed hidden draft (hidden from menu) · block 1')).to_be_visible();dialog.get_by_role('button',name='Close',exact=True).click()
  deny=True;page.get_by_role('button',name='Delete form Contact us',exact=True).click();expect(dialog.get_by_text('The current saved draft could not be confirmed.',exact=True)).to_be_visible();expect(yes).to_be_hidden();dialog.get_by_role('button',name='Cancel',exact=True).click();deny=False
  # Real browser control, fictional write only; exactly one action with current revision.
  page.get_by_role('button',name='Delete form Contact us',exact=True).click();expect(yes).to_be_enabled();yes.click();expect(dialog).to_be_hidden();expect(page.get_by_role('button',name='Where used: Contact us',exact=True)).to_have_count(0)
  assert len([c for c in calls if c['action']=='save-forms'])==1;assert all(F not in x['placed'] for x in current['state']['pages']);expect(page.get_by_role('button',name='Where used: Other form')).to_be_visible()
  page.get_by_role('button',name='Where used: Other form').click();expect(dialog.get_by_text('2 saved draft pages use this form.')).to_be_visible()
  page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(dialog).to_have_count(0);expect(page.get_by_role('button',name='Where used: Other form')).to_have_count(0);expect(page.get_by_text('Reopen to check your account.')).to_be_visible()
  assert not errors,errors;assert not unexpected,unexpected;print('PASS',width,'actual CSP current and hidden placement, literal text, unused, cancel, stale confirmation, denied read, one fictional scoped removal, other blocks survive, same-tab sign-out clears, no overflow')
  ctx.close()
 browser.close()
