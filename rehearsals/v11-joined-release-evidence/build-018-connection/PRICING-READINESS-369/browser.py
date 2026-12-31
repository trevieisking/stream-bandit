from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json
root=Path(__file__).parent;origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-future-pricing-v11.0.001-build-018-test.html'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for W in (320,390,1366):
  c=b.new_context(viewport={'width':W,'height':850},service_workers='block');page=c.new_page();errors=[];seen=[]
  def route(r):
   q=r.request;seen.append(q.url)
   if urlsplit(q.url).path==path:r.fulfill(status=200,headers=json.loads((root/'headers.json').read_text()),body=(root/'pricing.html').read_text());return
   r.fulfill(status=403)
  c.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda e:errors.append(e.text) if e.type=='error' and 'Content Security Policy' in e.text else None);page.goto(origin+path)
  root1=page.locator('#connections');d=page.get_by_role('dialog',name='Filter feature connections');f=root1.get_by_role('button',name='Filter feature connections');expect(root1.get_by_role('status')).to_contain_text('74 connection entries')
  expect(page.get_by_text('Connection checkpoint · 27 December 2026 (verified through private snapshot 338).',exact=False)).to_be_visible()
  f.click();expect(d).to_be_visible();box=d.bounding_box();assert box['width']>=W-2 and box['height']>=848,box
  d.get_by_label('Search features').fill('analytics');d.get_by_label('Connection status').select_option('Private draft connection');d.get_by_role('button',name='Apply filters').click();expect(root1.get_by_role('status')).to_contain_text('3 of 74')
  assert root1.locator('.sb-feature-row:visible').count()==3;assert root1.locator('.sb-feature-row:visible').locator('button[disabled]').count()==3
  f.click();d.get_by_label('Search features').fill('nothing matches this');d.get_by_role('button',name='Cancel').click();expect(root1.get_by_role('status')).to_contain_text('3 of 74')
  f.click();d.get_by_label('Search features').fill('nothing matches this');d.get_by_role('button',name='Apply filters').click();expect(root1.get_by_role('status')).to_contain_text('0 of 74')
  root1.get_by_role('button',name='Clear filters').click();expect(root1.get_by_role('status')).to_contain_text('74 connection entries')
  f.click();d.get_by_label('Search features').fill('Collections / Group Play');d.get_by_label('Connection status').select_option('');d.get_by_role('button',name='Apply filters').click();expect(root1.get_by_role('link',name='Open Collections')).to_be_visible();expect(root1.get_by_role('link',name='Open Collections')).to_have_attribute('href','stream-bandit-collections-v11.0.001-build-018-test.html');assert not errors,errors
  assert all(urlsplit(x).path==path or urlsplit(x).path=='/favicon.ico' for x in seen),seen;assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
  print('PASS',W,'full-page filter, search/status, cancel, no match, clear, exact links, locked activation and no network')
  c.close()
 b.close()
