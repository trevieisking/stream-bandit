from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json
root=Path(__file__).parent;o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for w in [320,390,1366]:
  ctx=b.new_context(viewport={'width':w,'height':900},service_workers='block');page=ctx.new_page();errors=[];unexpected=[]
  def route(r):
   q=r.request;u=urlsplit(q.url)
   if f'{u.scheme}://{u.netloc}'!=o:unexpected.append(q.url);r.abort();return
   for n in ['about','tools']:
    if u.path==f'/v11/connected/stream-bandit-{n}-v11.0.001-build-018-test.html':
     r.fulfill(status=200,headers=json.loads((root/(n+'.json')).read_text()),body=(root/(n+'.html')).read_text());return
   if u.path=='/favicon.ico':r.fulfill(status=204);return
   unexpected.append(q.url);r.fulfill(status=403,json={'ok':False})
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(o+'/v11/connected/stream-bandit-about-v11.0.001-build-018-test.html')
  page.get_by_role('link',name='Help & Docs',exact=True).click();section=page.locator('#docs-centre');expect(section.get_by_role('heading',name='Help & Docs Centre')).to_be_visible();expect(section.locator('#docs-match')).to_have_text('15 guides')
  op=section.get_by_role('button',name='Search help');op.click();d=page.get_by_role('dialog',name='Find a help guide');expect(d).to_be_visible()
  assert page.evaluate("document.querySelector('#docs-search').getBoundingClientRect().width===innerWidth && document.querySelector('#docs-search').getBoundingClientRect().height===innerHeight")
  d.get_by_label('What do you need help with?').fill('gibberish');d.get_by_role('button',name='Cancel').click();expect(section.locator('#docs-match')).to_have_text('15 guides')
  op.click();d.get_by_label('What do you need help with?').fill('private response');d.get_by_label('Category').select_option('Creator Studio');d.get_by_role('button',name='Find guides').click();expect(d).not_to_be_visible();expect(section.get_by_role('heading',name='Read and download private test responses')).to_be_visible();expect(section.get_by_role('heading',name='Use the metadata tools and artwork editor')).not_to_be_visible()
  op.click();d.get_by_label('What do you need help with?').fill('zzzzzz');d.get_by_role('button',name='Find guides').click();expect(section.locator('#docs-match')).to_contain_text('0 of 15 guides')
  section.get_by_role('button',name='Show all guides').click();expect(section.locator('#docs-match')).to_have_text('15 of 15 guides');expect(section.get_by_role('heading',name='Use the metadata tools and artwork editor')).to_be_visible()
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  card=section.locator('[data-guide-id="tools"]');card.get_by_role('link',name='Tools',exact=True).click();expect(page).to_have_url(o+'/v11/connected/stream-bandit-tools-v11.0.001-build-018-test.html')
  assert not errors,errors;assert not unexpected,unexpected;print('PASS',w,'full page search, cancellation, matching category, empty results, reset and real Tools URL; no overflow')
  ctx.close()
 b.close()
