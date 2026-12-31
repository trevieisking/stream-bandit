from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json
p=Path(__file__).parent;o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-future-pricing-v11.0.001-build-018-test.html'
expect.set_options(timeout=8000)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for w in [320,390,1366]:
  ctx=b.new_context(viewport={'width':w,'height':900},service_workers='block');pg=ctx.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  def route(r):
   u=urlsplit(r.request.url)
   if f'{u.scheme}://{u.netloc}'==o and u.path==path:r.fulfill(status=200,headers=json.loads((p/'headers.json').read_text()),body=(p/'pricing.html').read_text());return
   r.fulfill(status=404)
  ctx.route('**/*',route);pg.goto(o+path);root=pg.locator('#connections');expect(root).to_be_visible();rows=root.locator('.sb-feature-row');count=rows.count();assert count>60
  assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1');expect(pg.get_by_text('Connection checkpoint · 30 December 2026',exact=False)).to_have_count(1);expect(pg.get_by_text('V11 owner-only snapshot 440 passed 652 regression checks',exact=False)).to_have_count(1);expect(pg.get_by_text('Legacy public image ownership protection passed an isolated Storage API',exact=False)).to_have_count(1);expect(pg.get_by_text('separate private avatar/banner copies',exact=False)).to_have_count(1)
  for query in ['Live / Events Pack','Live/events starter']:
   root.get_by_role('button',name='Filter feature connections').click();d=pg.get_by_role('dialog',name='Filter feature connections');expect(d).to_be_visible();assert d.bounding_box()['width']>=w-2;d.get_by_label('Search features').fill(query);d.get_by_label('Connection status').select_option('Private draft connection');d.get_by_role('button',name='Apply filters').click();expect(d).to_be_hidden();r=rows.filter(has=pg.get_by_role('heading',name=query,exact=True));expect(r).to_be_visible();expect(r.get_by_text('Private draft connection',exact=True)).to_be_visible();expect(r.locator('button')).to_be_disabled();expect(r.get_by_role('link',name='Open My Channel')).to_have_attribute('href','stream-bandit-my-channel-v11.0.001-build-018-test.html');expect(r.get_by_text('Live broadcast, invitations',exact=False)).to_be_visible()
  root.get_by_role('button',name='Clear filters').click();
  for query,kind,detail in [('Search','In private preview','saved YouTube/Vimeo video link metadata'),('Backup / Safety Pack','Private draft connection','passed local tests only and awaits database approval')]:
   root.get_by_role('button',name='Filter feature connections').click();d=pg.get_by_role('dialog',name='Filter feature connections');expect(d).to_be_visible();d.get_by_label('Search features').fill(query);d.get_by_label('Connection status').select_option(kind);d.get_by_role('button',name='Apply filters').click();r=rows.filter(has=pg.get_by_role('heading',name=query,exact=True));expect(r).to_be_visible();expect(r.get_by_text(detail,exact=False)).to_be_visible();expect(r.locator('button')).to_be_disabled();root.get_by_role('button',name='Clear filters').click();
  assert rows.count()==count;assert all(rows.nth(i).locator('button').is_disabled() for i in range(count));assert not errors,errors
  print('PASS',w,'current checkpoint 440, overlay filtering, private schedule links, every activation control locked, no overflow',flush=True);ctx.close()
 b.close()
