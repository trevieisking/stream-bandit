from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
from urllib.request import Request,urlopen
from urllib.error import HTTPError
from pathlib import Path
import json,sys
o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html';relay='http://127.0.0.1:'+sys.argv[1]
expect.set_options(timeout=16000)
def ctl(action):return urlopen(relay+'/'+action).read()
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for w,k in [(320,'channel'),(390,'collection'),(1366,'playlist')]:
  ctl('reset?kind='+k);ctl('bind-current');ctl('bind-second');errors=[];downloads=[];outer=[];calls=[]
  ctx=browser.new_context(viewport={'width':w,'height':900},service_workers='block',accept_downloads=True);ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  ctx.add_init_script("window.reviewStatuses726=[];window.reviewBusy726=[];document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(()=>{const s=document.querySelector('#accountMixedReviewStatus726'),b=document.querySelector('#accountMixedReview724'),out=document.querySelector('#accountMixedReviewResults724');if(s&&window.reviewStatuses726.at(-1)!==s.textContent)window.reviewStatuses726.push(s.textContent);if(b&&out){const key=[b.getAttribute('aria-disabled'),out.getAttribute('aria-busy'),out.querySelectorAll('li').length].join(':');if(window.reviewBusy726.at(-1)!==key)window.reviewBusy726.push(key);}}).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true});});")
  page=ctx.new_page()
  def route(r):
   q=r.request;u=urlsplit(q.url)
   if f'{u.scheme}://{u.netloc}'!=o:outer.append(q.url);r.abort();return
   if u.path==path:
    with urlopen(relay+u.path+('?' + u.query if u.query else '')) as x:r.fulfill(status=x.status,headers=dict(x.headers),body=x.read())
    return
   if u.path=='/v11/api/accessibility-preferences':r.fulfill(status=200,json={'ok':True,'revision':1,'preferences':{'font':100,'contrast':0,'motion':False,'sound':100}});return
   if u.path in ['/v11/api/private-studio-sites','/v11/api/private-studio-mixed-summary','/v11/api/studio-release-candidates','/v11/api/private-studio-mixed-rights-review']:
    if u.path=='/v11/api/private-studio-mixed-rights-review':calls.append(json.loads(q.post_data_buffer))
    req=Request(relay+u.path,data=q.post_data_buffer,headers={'Authorization':q.headers.get('authorization','')},method='POST')
    try:
     with urlopen(req,timeout=20) as x:r.fulfill(status=x.status,body=x.read(),content_type='application/json')
    except HTTPError as e:r.fulfill(status=e.code,body=e.read(),content_type='application/json')
    return
   r.fulfill(status=403,json={'ok':False})
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.on('download',lambda d:downloads.append(d));page.goto(o+path)
  expect(page.get_by_role('heading',name='Fixture saved website',exact=True)).to_be_visible();page.get_by_role('button',name='Release preparation',exact=True).click();pane=page.locator('#studio-tool-release');b=pane.locator('#accountMixedReview724');out=pane.locator('#accountMixedReviewResults724')
  status=pane.locator('#accountMixedReviewStatus726')
  expect(b).to_be_visible();expect(status).to_have_attribute('role','status');expect(status).to_have_attribute('aria-live','polite');expect(status).to_have_attribute('aria-atomic','true')
  assert out.get_attribute('aria-live') is None;expect(b).to_have_attribute('aria-controls','accountMixedReviewResults724')
  b.focus();b.press('Enter');expect(pane.get_by_role('button',name='Recheck this mixed review')).to_be_enabled();expect(b).to_be_focused();expect(out.get_by_text('Private readiness review',exact=False)).to_be_visible();expect(status).to_have_text('Review ready: 2 placements. Nothing published.')
  expect(out.get_by_role('heading',level=3)).to_have_count(2);assert out.get_by_role('heading',level=3).all_text_contents()==['Saved video page','Second video page']
  for section in out.locator('section').all():assert section.get_attribute('aria-labelledby')==section.locator('h3').get_attribute('id')
  assert 'Checking saved placements…' in page.evaluate('window.reviewStatuses726');assert 'true:true:0' in page.evaluate('window.reviewBusy726')
  assert not any('Fictional silent' in v for v in page.evaluate('window.reviewStatuses726'))
  expect(out.locator('li')).to_have_count(8);items=out.locator('li').all_text_contents();assert items[:4]==items[4:]
  assert 'Private video' in items[0] and 'Public requested' in items[0] and 'Declaration not recorded' in items[0] and 'Private external link' in items[1] and 'Private external link' in items[2] and 'separate proof required' in items[3]
  assert len(calls)==2 and calls[0]['reviewStamp'] is None and len(calls[1]['reviewStamp'])==64
  expect(pane.get_by_role('button',name='Publish website')).to_be_disabled()
  pane.get_by_role('button',name='Recheck this mixed review').press('Enter');expect(pane.get_by_role('button',name='Recheck this mixed review')).to_be_enabled();expect(out.locator('li')).to_have_count(8);assert out.locator('li').all_text_contents()==items
  assert ctl('declare')==b'declared';pane.get_by_role('button',name='Recheck this mixed review').press('Enter');expect(status.get_by_text('The saved order, source, audience or rights declaration changed.',exact=False)).to_be_visible();expect(out.locator('li')).to_have_count(0);expect(b).to_be_focused()
  b.press('Enter');expect(pane.get_by_role('button',name='Recheck this mixed review')).to_be_enabled();expect(out.get_by_text('Current owner declaration · not verified',exact=False)).to_have_count(2);expect(pane.get_by_role('button',name='Publish website')).to_be_disabled()
  assert ctl('withdraw')==b'withdrawn';pane.get_by_role('button',name='Recheck this mixed review').press('Enter');expect(status.get_by_text('The saved order, source, audience or rights declaration changed.',exact=False)).to_be_visible();expect(out.locator('li')).to_have_count(0);expect(b).to_be_focused()
  b.press('Enter');expect(pane.get_by_role('button',name='Recheck this mixed review')).to_be_enabled();expect(out.get_by_text('Declaration withdrawn',exact=False)).to_have_count(2)
  ctl('detach-second');pane.get_by_role('button',name='Recheck this mixed review').press('Enter');expect(status.get_by_text('The saved order, source, audience or rights declaration changed.',exact=False)).to_be_visible();expect(out.locator('li')).to_have_count(0);expect(b).to_be_focused()
  b.press('Enter');expect(pane.get_by_role('button',name='Recheck this mixed review')).to_be_enabled();expect(out.locator('li')).to_have_count(4)
  ctl('change-source');pane.get_by_role('button',name='Recheck this mixed review').press('Enter');expect(status.get_by_text('The saved order, source, audience or rights declaration changed.',exact=False)).to_be_visible();expect(out.locator('li')).to_have_count(0);expect(b).to_be_focused()
  b.press('Enter');expect(out.get_by_text('Saved placement changed.',exact=False)).to_be_visible();expect(out.locator('li')).to_have_count(0);expect(b).to_be_focused()
  pane.evaluate('x=>x.close()');expect(out).to_be_empty();expect(status).to_be_empty();page.get_by_role('button',name='Release preparation',exact=True).click();expect(b).to_be_visible();expect(out).to_be_empty();expect(status).to_be_empty()
  # Exact former owner response scope may not be requested by a second authenticated account.
  other=browser.new_context(viewport={'width':w,'height':900},service_workers='block');other.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'d.e.f',until:Date.now()+600000}));");other.route('**/*',route);visitor=other.new_page();visitor.goto(o+path);proof=visitor.evaluate("async v=>{const r=await fetch('/v11/api/private-studio-mixed-rights-review',{method:'POST',headers:{authorization:'Bearer d.e.f','content-type':'application/json'},body:JSON.stringify(v)});return {status:r.status,body:await r.text()}}",calls[0]);assert proof['status']==403 and 'Fictional silent' not in proof['body'],proof;other.close()
  assert not downloads and not outer,outer;assert not errors,errors;assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1');ctx.close();print('PASS',w,k,'exact owner Studio readiness overlay, keyboard focus, concise polite status and heading-labelled non-live results, two current orders, existing declared/withdrawn rights state and private audience holds, detach and source stale scrub, explicit recheck, close scrub, foreign native denied, publish locked',flush=True)
 browser.close()
