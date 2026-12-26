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
  expect(dlg.get_by_role('button',name='Check saved copy',exact=True)).to_have_count(2)
  # Listing is revision descending. Old revision one must show the unavailable original.
  dlg.get_by_role('button',name='Check saved copy',exact=True).nth(1).click()
  details=dlg.get_by_text('Frozen media labels and title order',exact=True)
  expect(details).to_be_visible();details.click()
  expect(dlg.get_by_text('Same-name replacement fixture · Public audience planned · Current source unavailable · Current title unavailable',exact=True)).to_be_visible()
  expect(dlg.get_by_text('0 of 1 public-planned title placements',exact=False)).to_be_visible()
  dlg.get_by_role('button',name='Review possible restore',exact=True).nth(1).click()
  expect(dlg.get_by_text('Restore review · no changes made',exact=True)).to_be_visible()
  expect(dlg.get_by_text('1 current media reference (1 direct private upload) · 1 saved reference (1 direct private upload).',exact=False)).to_be_visible()
  expect(dlg.get_by_text('Restoring a design cannot recover a deleted upload.',exact=False)).to_be_visible()
  expect(dlg.get_by_text('An exact current rollback copy already exists.',exact=False)).to_be_visible()
  expect(dlg.get_by_text('Earlier saved media availability',exact=True)).to_be_visible()
  expect(dlg.get_by_text('0 stored source matches · 0 changed · 0 not captured · 1 unavailable (title placements).',exact=True)).to_be_visible()
  expect(dlg.get_by_text('0 of 1 public-planned title placements have a declaration matching their saved source.',exact=False)).to_be_visible()
  expect(dlg.get_by_text('Earlier media may no longer be available.',exact=False)).to_be_visible()
  for mode in ('denied','stale'):
   page.evaluate("(mode)=>window.fixtureMode=mode",mode)
   dlg.get_by_role('button',name='Review possible restore',exact=True).nth(1).click()
   expect(dlg.get_by_text('Earlier saved source and declaration status could not be confirmed.',exact=False)).to_be_visible()
   expect(dlg.get_by_text('0 stored source matches · 0 changed · 0 not captured · 1 unavailable (title placements).',exact=True)).to_have_count(0)
   expect(dlg.get_by_text('An exact current rollback copy already exists.',exact=False)).to_be_visible()
   assert dlg.get_by_role('button',name='Restore saved copy',exact=True).is_disabled()
  page.evaluate("window.fixtureMode=''")
  dlg.get_by_role('button',name='Review possible restore',exact=True).nth(1).click()
  expect(dlg.get_by_text('0 stored source matches · 0 changed · 0 not captured · 1 unavailable (title placements).',exact=True)).to_be_visible()
  assert dlg.get_by_role('button',name='Restore saved copy',exact=True).is_disabled()
  assert dlg.get_by_role('button',name='Publish',exact=False).first.is_disabled()
  with page.expect_download():dlg.get_by_role('button',name='Download this saved copy',exact=True).nth(1).click()
  page.wait_for_function('window.lastDownload && window.lastDownload.revision===1')
  assert page.evaluate('window.lastDownload.pages[0].blocks[0].sourceId===fixture.movieA && window.lastDownload.pages[0].blocks[0].sourceId!==fixture.movieB')
  dlg.get_by_role('button',name='Check saved copy',exact=True).nth(0).click()
  new_li=dlg.get_by_text('Same-name replacement fixture · Public audience planned · Stored source matches · Declaration recorded for matching saved source',exact=True)
  expect(new_li).to_have_count(1)
  new_details=new_li.locator('xpath=ancestor::details')
  if not new_details.evaluate('(el)=>el.open'):new_details.locator('summary').click()
  expect(dlg.get_by_text('Same-name replacement fixture · Public audience planned · Stored source matches · Declaration recorded for matching saved source',exact=True)).to_be_visible()
  dlg.get_by_role('button',name='Review possible restore',exact=True).nth(0).click()
  expect(dlg.get_by_text('1 stored source matches · 0 changed · 0 not captured · 0 unavailable (title placements).',exact=True)).to_be_visible()
  expect(dlg.get_by_text('1 of 1 public-planned title placements have a declaration matching their saved source.',exact=False)).to_be_visible()
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  assert not errors,errors
  assert not unexpected,unexpected
  print('PASS',w,'inline old unavailable status separate from matching current backup; denial/stale fail closed and retry works; new copy separate; original checks/download intact; restore/publish locked; zero external requests')
  context.close()
 browser.close()
