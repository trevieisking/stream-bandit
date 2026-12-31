from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import os
root=Path(__file__).parent
o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site'
url=o+'/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html?edit=00000000-0000-4000-8000-000000000005'
html=(root/'fixture/dist/index.html').read_text()
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CT_CHROMIUM','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']);print('Browser',browser.version)
 for w in (390,1366):
  context=browser.new_context(viewport={'width':w,'height':900},service_workers='block');page=context.new_page();unexpected=[];errors=[]
  def intercept(r):
   if r.request.url.startswith(o+'/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html'):r.fulfill(status=200,content_type='text/html',body=html)
   elif r.request.url==o+'/favicon.ico':r.fulfill(status=204)
   else:unexpected.append(r.request.url);r.abort()
  context.route('**/*',intercept);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url,wait_until='domcontentloaded')
  dlg=page.get_by_role('dialog',name='Manage private upload');expect(dlg).to_be_visible(timeout=10000);expect(dlg.get_by_role('heading',name='Edit private upload')).to_be_visible()
  def open_remove(mode):
   page.evaluate('fixtureMode('+repr(mode)+')');dlg.get_by_role('button',name='Remove from My uploads…',exact=True).click();expect(dlg.get_by_role('heading',name='Remove private upload?')).to_be_visible()
  def back():
   dlg.get_by_role('button',name='Back to edit',exact=True).click();expect(dlg.get_by_role('heading',name='Edit private upload')).to_be_visible()
  open_remove('ok');expect(dlg.get_by_text('Direct website placements: 2',exact=True)).to_be_visible()
  expect(dlg.get_by_text('Private group placements containing this upload: 3',exact=True)).to_be_visible()
  expect(dlg.get_by_text('Saved release copies: 2',exact=True)).to_be_visible()
  expect(dlg.get_by_role('button',name='Yes, remove from My uploads')).to_be_enabled()
  assert dlg.evaluate('(el)=>el.getBoundingClientRect().width<=innerWidth+1&&el.getBoundingClientRect().height<=innerHeight+1')
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  back();assert not page.evaluate("fixtureRequests.some(r=>r.body?.action==='remove-private')")
  open_remove('failure');expect(dlg.get_by_text('No counts assumed',exact=False)).to_be_visible();expect(dlg.get_by_role('button',name='Yes, remove from My uploads')).to_be_enabled();assert not dlg.get_by_text('Direct website placements: 0',exact=True).count();back()
  open_remove('extra');expect(dlg.get_by_text('No counts assumed',exact=False)).to_be_visible();assert not dlg.get_by_text('fictional secret',exact=False).count();back()
  open_remove('denied');expect(dlg.get_by_text('This upload or your account access could not be verified.',exact=False)).to_be_visible();expect(dlg.get_by_role('button',name='Yes, remove from My uploads')).to_be_disabled();back()
  open_remove('slow');expect(dlg.get_by_role('button',name='Yes, remove from My uploads')).to_be_disabled();back();page.wait_for_timeout(700);assert not dlg.get_by_text('Direct website placements: 2',exact=True).count()
  open_remove('ok');expect(dlg.get_by_text('Saved release copies: 2',exact=True)).to_be_visible();dlg.get_by_role('button',name='Yes, remove from My uploads').click();expect(dlg).to_be_hidden()
  assert page.evaluate("fixtureRequests.filter(r=>r.body?.action==='remove-private').length") == 1
  assert page.evaluate("fixtureRequests.find(r=>r.body?.action==='remove-private').body.revision")=='2026-12-24T12:00:00.000Z'
  page.get_by_text('Removed uploads',exact=True).click();page.get_by_role('button',name='Restore…',exact=True).click();expect(dlg.get_by_role('heading',name='Restore private upload')).to_be_visible()
  dlg.get_by_role('button',name='Restore to My uploads',exact=True).click();expect(dlg).to_be_hidden()
  assert page.evaluate("fixtureRequests.filter(r=>r.body?.action==='restore-private').length")==1
  assert not errors,errors;assert not unexpected,unexpected
  print('PASS',w,'exact private removal overlay shows counts, failure/denial/late-refusal, existing explicit fictional remove and restore; no external requests')
  context.close()
 browser.close()
