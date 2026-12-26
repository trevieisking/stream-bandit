from playwright.sync_api import sync_playwright,expect
from pathlib import Path
from urllib.parse import urlsplit
import json,os
root=Path(__file__).parent
origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html';api='/v11/api/studio-notifications'
head=json.loads((root/'headers.json').read_text());head={k:v for k,v in head.items() if k.lower() in ['content-type','cache-control','content-security-policy','referrer-policy','x-content-type-options','x-robots-tag']}
for width in [390,1366]:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CT_CHROMIUM','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
  c=b.new_context(viewport={'width':width,'height':900},service_workers='block');page=c.new_page();state={'mode':'good','calls':0,'bad':[]}
  c.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  def handle(r):
   req=r.request;u=urlsplit(req.url)
   if f'{u.scheme}://{u.netloc}'!=origin:state['bad'].append(req.url);r.abort();return
   if u.path==path:r.fulfill(status=200,headers=head,body=(root/'studio.html').read_text());return
   if u.path==api:
    assert req.method=='POST' and req.post_data_json=={'action':'summary'};assert req.all_headers()['authorization']=='Bearer a.b.c'
    state['calls']+=1;v={'ok':True,'formResponses':43,'contactNotes':23,'pendingReview':2,'pendingWebsiteReview':53}
    if state['mode']=='zero':v.update(formResponses=0,contactNotes=0,pendingReview=0,pendingWebsiteReview=0)
    if state['mode']=='bad':v['contactNotes']=-1
    if state['mode']=='denied':r.fulfill(status=403,content_type='application/json',body='{"ok":false}');return
    r.fulfill(status=200,content_type='application/json',body=json.dumps(v));return
   if u.path.startswith('/v11/api/') and req.method in ['GET','POST']:r.fulfill(status=403,content_type='application/json',body='{"ok":false}');return
   if u.path=='/favicon.ico':r.fulfill(status=204);return
   r.fulfill(status=404,body='')
  c.route('**/*',handle);page.goto(origin+path,wait_until='domcontentloaded')
  bell=page.get_by_role('button',name='Notifications',exact=True);expect(bell).to_be_visible();bell.click()
  dialog=page.locator('#v11NotificationDialog');expect(dialog).to_be_visible()
  ids=['v11FormCount','v11ContactCount','v11ReviewCount','v11WebsiteReviewCount']
  for key,v in zip(ids,['43','23','2','53']):expect(page.locator('#'+key)).to_have_text(v)
  expect(dialog.get_by_role('link',name='Open creator inbox')).to_be_visible();expect(dialog.get_by_role('link',name='Open website review receipts')).to_be_visible()
  assert dialog.evaluate('(d)=>{const r=d.getBoundingClientRect();return r.width<=innerWidth+1&&r.height<=innerHeight+1;}')
  refresh=dialog.get_by_role('button',name='Refresh',exact=True);state['mode']='zero';refresh.click()
  for key in ids:expect(page.locator('#'+key)).to_have_text('0')
  state['mode']='bad';refresh.click();expect(page.locator('#v11NotificationStatus')).to_contain_text('Could not confirm');expect(page.locator('#v11NotificationRows')).to_be_hidden()
  state['mode']='denied';refresh.click();expect(page.locator('#v11NotificationStatus')).to_contain_text('Could not confirm');expect(page.locator('#v11NotificationRows')).to_be_hidden()
  state['mode']='good';refresh.click();expect(page.locator('#v11FormCount')).to_have_text('43')
  page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(page.locator('#v11NotificationRows')).to_be_hidden();refresh.click();expect(page.locator('#v11NotificationStatus')).to_contain_text('Sign in through Library');assert state['calls']==5
  dialog.get_by_role('button',name='Done',exact=True).click();expect(dialog).to_be_hidden();assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1');assert not state['bad'], state['bad']
  print('PASS',width,'exact retained counts above old limits, prior inbox/review links, zero, malformed/denied, same-tab sign-out clears, signed-out no request, no overflow/network');c.close();b.close()
