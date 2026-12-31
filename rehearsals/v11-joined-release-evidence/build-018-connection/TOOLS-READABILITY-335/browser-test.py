from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json
root=Path(__file__).parent;o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for w in (320,390,1366):
  ctx=b.new_context(viewport={'width':w,'height':900},service_workers='block')
  ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page();errors=[];calls=[];unexpected=[]
  def route(r):
   q=r.request;u=urlsplit(q.url)
   if f'{u.scheme}://{u.netloc}'!=o:unexpected.append(q.url);r.abort();return
   for n in ['tools','policy-centre']:
    if u.path==f'/v11/connected/stream-bandit-{n}-v11.0.001-build-018-test.html':
     r.fulfill(status=200,headers=json.loads((root/(n+'.json')).read_text()),body=(root/(n+'.html')).read_text());return
   if u.path=='/v11/api/accessibility-preferences':
    assert q.post_data_json=={'action':'read'} and q.all_headers()['authorization']=='Bearer a.b.c';calls.append(q.url);r.fulfill(status=200,json={'ok':True,'revision':2,'preferences':{'font':128,'contrast':2,'motion':True,'sound':100}});return
   if u.path=='/v11/api/policy-draft':
    assert q.post_data_json['action']=='read';draft={'instance':'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','revision':1,'body':'Private fictional policy draft.','version':'Draft one'}
    r.fulfill(status=200,json={'ok':True,'slug':q.post_data_json['slug'],'anchor':draft['instance'],'draft':draft});return
   if u.path=='/favicon.ico':r.fulfill(status=204);return
   unexpected.append(q.url);r.abort()
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)))
  for n in ['tools','policy-centre']:
   page.goto(o+f'/v11/connected/stream-bandit-{n}-v11.0.001-build-018-test.html')
   expect(page.locator('html')).to_have_attribute('data-account-readability','enlarged');assert page.evaluate("parseFloat(getComputedStyle(document.documentElement).fontSize)>20");
   if n=='tools':
    page.locator('#tab-runtime').click();page.locator('#runtime-value').fill('90');page.locator('#action-runtime-minutes').click();expect(page.locator('#runtime-out')).to_have_value('Seconds: 5400\nMinutes: 90.00\nHH:MM:SS: 01:30:00\nFriendly: 1h 30m')
   else:
    page.locator('#previewPolicy').click();expect(page.locator('#draftText')).to_have_text('Private fictional policy draft.')
    page.locator('#editPolicy').click();expect(page.locator('#policyEditor')).to_be_visible();expect(page.locator('#policyText')).to_have_value('Private fictional policy draft.')
    assert page.evaluate("document.querySelector('#policyEditor').getBoundingClientRect().width>=innerWidth-30")
    page.keyboard.press('Escape');expect(page.locator('#policyEditor')).not_to_be_visible()
   assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
  page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(page.locator('html')).not_to_have_attribute('data-account-readability','enlarged');expect(page.locator('#draftView')).to_be_hidden()
  assert len(calls)==2 and not errors and not unexpected,(calls,errors,unexpected)
  print('PASS',w,'account readability, runtime calculator, exact policy draft preview/edit/cancel, no external network, sign-out clears')
  ctx.close()
 b.close()
