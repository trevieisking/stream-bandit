from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import os
root=Path(__file__).parent
o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CT_CHROMIUM','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 print('Browser',browser.version)
 for kind in ('channel','collection'):
  url=o+'/v11/connected/stream-bandit-'+kind+'s-v11.0.001-build-018-test.html'
  html=(root/'fixture/dist'/(kind+'s.html')).read_text()
  for w in (390,1366):
   context=browser.new_context(viewport={'width':w,'height':900},service_workers='block')
   page=context.new_page();unexpected=[];errors=[]
   def route_handler(r):
    if r.request.url==url:r.fulfill(status=200,content_type='text/html',body=html)
    elif r.request.url==o+'/favicon.ico':r.fulfill(status=204)
    else:unexpected.append(r.request.url);r.abort()
   context.route('**/*',route_handler);page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(url,wait_until='domcontentloaded');page.locator('#v11DraftGroupShow').click()
   used=page.get_by_role('button',name='Remove '+kind+' Used fictional '+kind,exact=True);empty=page.get_by_role('button',name='Remove '+kind+' Empty fictional '+kind,exact=True)
   expect(used).to_be_disabled();expect(empty).to_be_enabled()
   review_used=page.get_by_role('button',name='Review removal of '+kind+' Used fictional '+kind,exact=True);review_empty=page.get_by_role('button',name='Review removal of '+kind+' Empty fictional '+kind,exact=True)
   panel=page.get_by_role('region',name='Recorded group removal dependencies')
   review_used.click();expect(panel).to_be_visible()
   for s in ('Linked titles: 2','Current website drafts: 1','Saved website copies: 2'):expect(panel.get_by_text(s,exact=True)).to_be_visible()
   expect(panel.get_by_text('Remove remains unavailable',exact=False)).to_be_visible();expect(used).to_be_disabled()
   for mode in ('error','malformed'):
    page.evaluate('(mode)=>window.impactMode=mode',mode);panel.get_by_role('button',name='Refresh dependency check').click();expect(panel.get_by_text('No counts assumed',exact=False)).to_be_visible();expect(panel.get_by_text('Linked titles: 2',exact=True)).to_have_count(0)
   page.evaluate("window.impactMode='hold'");panel.get_by_role('button',name='Refresh dependency check').click();page.wait_for_function('window.releaseImpact!==undefined');panel.get_by_role('button',name='Close review').click();page.evaluate('window.releaseImpact()');expect(panel).to_have_count(0)
   page.evaluate("window.impactMode='good'");review_empty.click();expect(panel.get_by_text('Linked titles: 0',exact=True)).to_be_visible();expect(empty).to_be_enabled()
   panel.get_by_role('button',name='Close review').click();empty.click();expect(page.locator('#v11DraftGroupDialog')).to_be_visible();page.locator('#v11DraftGroupClose').click();expect(page.locator('#v11DraftGroupDialog')).to_be_hidden()
   page.evaluate("window.impactMode='changed'");review_empty.click();expect(panel.get_by_text('Recorded dependencies changed',exact=False)).to_be_visible();expect(empty).to_be_disabled();expect(panel.get_by_text('Linked titles: 1',exact=True)).to_be_visible()
   page.evaluate("window.impactMode='denied'");panel.get_by_role('button',name='Refresh dependency check').click();expect(panel.get_by_text('could not be verified',exact=False)).to_be_visible();expect(panel.get_by_text('Linked titles: 1',exact=True)).to_have_count(0)
   assert not page.evaluate("window.calls.some(x=>x.v?.action==='delete')");assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   assert not errors,errors;assert not unexpected,unexpected
   print('PASS',kind,w,'read-only counts, used Remove disabled; empty still uses original confirm; stale, denied, network, malformed and late-close handled; zero delete or external requests')
   context.close()
 browser.close()
