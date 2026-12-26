from playwright.sync_api import sync_playwright, expect
from pathlib import Path
from urllib.parse import urlsplit
import json,os
root=Path(__file__).parent
origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-settings-v11.0.001-build-018-test.html';api='/v11/api/account-cover-usage'
head=json.loads((root/'headers.json').read_text());head={k:v for k,v in head.items() if k.lower() in ['content-type','cache-control','content-security-policy','referrer-policy','x-content-type-options','x-robots-tag']}
for width in [390,1366]:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CT_CHROMIUM','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
  c=b.new_context(viewport={'width':width,'height':900},service_workers='block');page=c.new_page();state={'mode':'good','calls':0,'bad':[]}
  c.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  def handle(r):
   req=r.request;u=urlsplit(req.url)
   if f'{u.scheme}://{u.netloc}'!=origin:state['bad'].append(req.url);r.abort();return
   if u.path==path:r.fulfill(status=200,headers=head,body=(root/'settings.html').read_text());return
   if u.path==api:
    assert req.method=='POST' and req.post_data_json=={'action':'read'};assert req.all_headers()['authorization']=='Bearer a.b.c'
    state['calls']+=1;cap=33554432;v={'ok':True,'covers':2,'usedBytes':2048,'capBytes':cap,'remainingBytes':cap-2048}
    if state['mode']=='zero':v.update(covers=0,usedBytes=0,remainingBytes=cap)
    if state['mode']=='bad':v['remainingBytes']=0
    if state['mode']=='denied':r.fulfill(status=403,content_type='application/json',body='{"ok":false}');return
    r.fulfill(status=200,content_type='application/json',body=json.dumps(v));return
   if u.path.startswith('/v11/api/') and req.method in ['GET','POST']:r.fulfill(status=403,content_type='application/json',body='{"ok":false}');return
   if u.path=='/favicon.ico':r.fulfill(status=204);return
   r.fulfill(status=404,body='')
  c.route('**/*',handle);page.goto(origin+path,wait_until='domcontentloaded')
  button=page.get_by_role('button',name='Check group cover storage',exact=True);expect(button).to_be_visible()
  expect(page.get_by_role('button',name='Check artwork storage',exact=True)).to_be_visible();expect(page.get_by_role('button',name='Check video listings',exact=True)).to_be_visible()
  out=page.locator('#v11CoverUsageResult');button.click();expect(out).to_contain_text('2 private group covers · 2.0 KiB used of 32 MiB');expect(out).to_contain_text('Separate from artwork bucket sizes, Mux and billing')
  state['mode']='zero';button.click();expect(out).to_contain_text('0 private group covers · 0 bytes used');expect(button).to_be_enabled()
  state['mode']='bad';button.click();expect(out).to_contain_text('No usage total assumed');expect(out).not_to_contain_text('0 private group covers')
  state['mode']='denied';button.click();expect(out).to_contain_text('No usage total assumed')
  state['mode']='good';button.click();expect(out).to_contain_text('2 private group covers')
  page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(out).to_have_text('');button.click();expect(out).to_contain_text('Sign in through Library');assert state['calls']==5
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1');assert not state['bad'],state['bad'];print('PASS',width,'exact Settings cover count/bytes/remain, original artwork/catalogue controls, zero, malformed/denied, session cleared, signed-out no request, no overflow/network');c.close();b.close()
