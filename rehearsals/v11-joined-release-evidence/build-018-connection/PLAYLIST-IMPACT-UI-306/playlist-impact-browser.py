from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import os
root=Path(__file__).parent
o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';url=o+'/v11/connected/stream-bandit-playlists-v11.0.001-build-018-test.html';html=(root/'fixture/dist/index.html').read_text()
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
  page.goto(url,wait_until='domcontentloaded');page.locator('#mixedPlaylistOpen').click();dlg=page.locator('#mixedPlaylistDialog');expect(dlg).to_be_visible()
  panel=dlg.get_by_role('region',name='Recorded playlist draft dependencies')
  # Unavailable parent still has exact own frozen reference. No discard allowed.
  dlg.get_by_role('button',name='Review discard of Unavailable original playlist',exact=True).click();expect(panel).to_be_visible()
  expect(panel.get_by_text('Saved title links: 2',exact=True)).to_be_visible();expect(panel.get_by_text('Current website drafts: 0',exact=True)).to_be_visible();expect(panel.get_by_text('Saved website copies: 1',exact=True)).to_be_visible()
  expect(panel.get_by_role('button',name='Discard this private draft')).to_have_count(0);panel.get_by_role('button',name='Close review').click()
  # Copied draft linked to current website and saved copy.
  dlg.get_by_role('button',name='Open private draft',exact=True).click();expect(dlg.get_by_role('heading',name='Fictional copied original')).to_be_visible()
  dlg.get_by_role('button',name='Review discard of Fictional copied',exact=True).click();expect(panel.get_by_text('Current website drafts: 1',exact=True)).to_be_visible();expect(panel.get_by_text('Saved website copies: 1',exact=True)).to_be_visible()
  expect(panel.get_by_role('button',name='Discard this private draft')).to_have_count(0);expect(dlg.get_by_role('button',name='Discard private draft (in use)',exact=True)).to_be_disabled()
  dlg.get_by_role('button',name='Back to private playlists').click();expect(panel).to_have_count(0)
  dlg.get_by_role('button',name='Open Fictional standalone').click();expect(dlg.get_by_role('heading',name='Fictional standalone')).to_be_visible()
  dlg.get_by_role('button',name='Discard private draft',exact=True).click();expect(panel.get_by_text('Saved title links: 2',exact=True)).to_be_visible();expect(panel.get_by_text('Saved website copies: 0',exact=True)).to_be_visible()
  final=panel.get_by_role('button',name='Discard this private draft');expect(final).to_be_enabled()
  page.once('dialog',lambda d:d.dismiss());final.click();assert not page.evaluate("window.calls.some(x=>x.v?.action==='discard')")
  for mode in ('error','malformed','stale','denied','changed'):
   page.evaluate('(mode)=>window.impactMode=mode',mode);panel.get_by_role('button',name='Refresh dependency check').click()
   if mode in ('error','malformed','stale'):expect(panel.get_by_text('No counts assumed',exact=False)).to_be_visible()
   elif mode=='denied':expect(panel.get_by_text('could not be verified',exact=False)).to_be_visible()
   else:expect(panel.get_by_text('Recorded dependencies changed',exact=False)).to_be_visible()
   expect(final).to_have_count(0)
  page.evaluate("window.impactMode='hold'");panel.get_by_role('button',name='Refresh dependency check').click();page.wait_for_function('window.releaseImpact!==undefined');panel.get_by_role('button',name='Close review').click();page.evaluate('window.releaseImpact()');expect(panel).to_have_count(0)
  page.evaluate("window.impactMode='good'");dlg.get_by_role('button',name='Review discard of Fictional standalone').click();expect(final).to_be_enabled()
  page.once('dialog',lambda d:d.accept());final.click();expect(dlg.get_by_text('Private playlist draft discarded. Other playlists and videos unchanged.',exact=True)).to_be_visible()
  assert page.evaluate("window.calls.filter(x=>x.v?.action==='discard').length") == 1
  assert page.evaluate("window.fixtureItems.length===2 && window.fixtureDrafts().length===2")
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1');assert dlg.evaluate('(e)=>e.scrollWidth<=e.clientWidth+1')
  assert not errors,errors;assert not unexpected,unexpected
  print('PASS',w,'copied, standalone, unavailable-parent, exact counts/blocked in-use, malformed stale denied late, cancel then explicit fictional discard only; titles untouched; no external')
  context.close()
 browser.close()
