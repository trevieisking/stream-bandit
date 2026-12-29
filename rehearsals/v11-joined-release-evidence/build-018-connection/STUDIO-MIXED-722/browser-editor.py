from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
from urllib.request import Request,urlopen
from urllib.error import HTTPError
import json,sys
o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html';relay='http://127.0.0.1:'+sys.argv[1]
expect.set_options(timeout=18000)
def ctl(action):return urlopen(relay+'/'+action).read()
def stats():return json.loads(ctl('stats'))
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for w,k in [(320,'channel'),(390,'collection'),(1366,'playlist')]:
  ctl('reset?kind='+k);errors=[]
  def build(token):
   ctx=browser.new_context(viewport={'width':w,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:"+json.dumps(token)+",until:Date.now()+600000}));")
   page=ctx.new_page()
   def route(r):
    q=r.request;u=urlsplit(q.url)
    if f'{u.scheme}://{u.netloc}'!=o:r.abort();return
    if u.path==path:
     with urlopen(relay+u.path+'?'+u.query) as x:r.fulfill(status=x.status,headers=dict(x.headers),body=x.read())
     return
    if u.path=='/v11/api/accessibility-preferences':r.fulfill(status=200,json={'ok':True,'revision':1,'preferences':{'font':100,'contrast':0,'motion':False,'sound':100}});return
    if u.path in ['/v11/api/private-studio-sites','/v11/api/private-studio-mixed-summary','/v11/api/private-studio-mixed-binding']:
     req=Request(relay+u.path,data=q.post_data_buffer,headers={'Authorization':q.headers.get('authorization','')},method='POST')
     try:
      with urlopen(req,timeout=20) as x:r.fulfill(status=x.status,body=x.read(),content_type='application/json')
     except HTTPError as e:r.fulfill(status=e.code,body=e.read(),content_type='application/json')
     return
    r.fulfill(status=403,json={'ok':False})
   ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(o+path+'?mode=account-tool&tool=pages');return ctx,page
  c,page=build('a.b.c');summary=page.get_by_role('region',name='Private mixed playback placements');expect(summary.get_by_text('No active mixed playback placements.')).to_be_visible()
  open=page.get_by_role('button',name='Manage mixed order for saved block 1');expect(open).to_be_visible();open.click();d=page.get_by_role('dialog',name='Manage mixed playback');expect(d.get_by_text('Current mixed order is ready · 4 items.',exact=False)).to_be_visible();assert d.bounding_box()['width']>=w-9 and d.bounding_box()['height']>=890
  expect(d.get_by_role('button',name='Connect mixed order')).to_be_disabled();d.get_by_role('button',name='Close').click();assert stats()['count']==0
  open.click();expect(d.get_by_text('Current mixed order is ready',exact=False)).to_be_visible();d.get_by_label('I confirm this change',exact=False).check();ctl('drop');d.get_by_role('button',name='Connect mixed order').click();expect(d.get_by_role('button',name='Retry')).to_be_enabled();d.get_by_role('button',name='Retry').click();expect(d).to_have_count(0);expect(summary.get_by_text('1 active private placement',exact=False)).to_be_visible();z=stats();assert z['count']==2 and z['commands'][0]==z['commands'][1] and z['state'][0]['active'] is True
  open.click();expect(d.get_by_text('Connected to the current mixed order',exact=False)).to_be_visible();d.get_by_role('button',name='Close').click()
  ctl('bump');page.reload();expect(summary.get_by_text('Saved page changed.',exact=False)).to_be_visible();summary.get_by_role('button',name='Review placement').click();expect(d.get_by_text('The saved placement needs review.',exact=False)).to_be_visible();d.get_by_label('I confirm this change',exact=False).check();d.get_by_role('button',name='Reconnect current mixed order').click();expect(d).to_have_count(0);expect(summary.get_by_text('Saved design matches.',exact=False)).to_be_visible()
  ctl('orphan');page.reload();expect(summary.get_by_text('Saved block has been removed or replaced.',exact=False)).to_be_visible();expect(open).to_have_count(0);summary.get_by_role('button',name='Review placement').click();expect(d.get_by_text('No current mixed order is available.',exact=False)).to_be_visible();d.get_by_label('I confirm this change',exact=False).check();d.get_by_role('button',name='Remove mixed placement').click();expect(d).to_have_count(0);expect(summary.get_by_text('No active mixed playback placements.')).to_be_visible();assert stats()['state'][0]['active'] is False
  b,bp=build('d.e.f');expect(bp.get_by_role('region',name='Private mixed playback placements').get_by_text('No active mixed playback placements.')).to_be_visible();expect(bp.get_by_text('Saved video page',exact=True)).to_have_count(0);b.close()
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1');page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(summary).to_have_count(0);assert not errors,errors;c.close();print('PASS',w,k,'exact saved page native mixed bind stable retry/reopen, stale revision review/reconnect, removed block summary/detach, separate account and session loss scrub, full page dialog',flush=True)
 browser.close()
