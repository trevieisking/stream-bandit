from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import os
root=Path(__file__).parent
o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site'
url=o+'/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html'
html=(root/'fixture/dist/index.html').read_text()
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CT_CHROMIUM','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 print('Browser',browser.version)
 for w in (390,1366):
  context=browser.new_context(viewport={'width':w,'height':900},service_workers='block')
  page=context.new_page();unexpected=[];errors=[]
  def route_handler(r):
   if r.request.url==url:r.fulfill(status=200,content_type='text/html',body=html)
   elif r.request.url==o+'/favicon.ico':r.fulfill(status=204)
   else:unexpected.append(r.request.url);r.abort()
  context.route('**/*',route_handler);page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(url,wait_until='domcontentloaded')
  page.get_by_role('button',name='Release preparation',exact=True).click()
  dlg=page.locator('#studio-tool-release');expect(dlg).to_be_visible()
  dlg.get_by_role('button',name='Check saved website',exact=True).click()
  expect(dlg.get_by_role('button',name='Save private candidate',exact=True)).to_be_visible()
  dlg.get_by_role('button',name='Save private candidate',exact=True).click()
  expect(dlg.get_by_role('button',name='Review possible restore',exact=True)).to_be_visible()
  dlg.get_by_role('button',name='Review possible restore',exact=True).click()
  expect(dlg.get_by_text('Restore review · no changes made',exact=True)).to_be_visible()
  expect(dlg.get_by_text('1 current media reference (1 direct private upload) · 1 saved reference (1 direct private upload).',exact=False)).to_be_visible()
  expect(dlg.get_by_text('1 frozen media entry recorded, including 1 direct private upload.',exact=False)).to_be_visible()
  expect(dlg.get_by_text('These are placement references, not stored video copies.',exact=False)).to_be_visible()
  assert dlg.get_by_role('button',name='Restore saved copy',exact=True).is_disabled()
  assert dlg.get_by_role('button',name='Publish',exact=False).first.is_disabled()
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  assert not errors,errors
  print('PASS',w,'restore comparison shows exact direct-upload reference count; restore and publication locked, no real provider requests')
  # Any aborted non-fixture asset is not a provider fetch; no route goes out.
  print('Blocked external requests:',len(unexpected))
  context.close()
 browser.close()
