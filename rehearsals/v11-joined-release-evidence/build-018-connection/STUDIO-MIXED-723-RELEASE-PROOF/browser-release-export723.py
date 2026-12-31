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
  ctl('reset?kind='+k);errors=[];downloads=[];outer=[]
  ctx=browser.new_context(viewport={'width':w,'height':900},service_workers='block',accept_downloads=True);ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page()
  def route(r):
   q=r.request;u=urlsplit(q.url)
   if f'{u.scheme}://{u.netloc}'!=o:outer.append(q.url);r.abort();return
   if u.path==path:
    with urlopen(relay+u.path+('?' + u.query if u.query else '')) as x:r.fulfill(status=x.status,headers=dict(x.headers),body=x.read())
    return
   if u.path=='/v11/api/accessibility-preferences':r.fulfill(status=200,json={'ok':True,'revision':1,'preferences':{'font':100,'contrast':0,'motion':False,'sound':100}});return
   if u.path in ['/v11/api/private-studio-sites','/v11/api/private-studio-mixed-summary','/v11/api/studio-release-candidates']:
    req=Request(relay+u.path,data=q.post_data_buffer,headers={'Authorization':q.headers.get('authorization','')},method='POST')
    try:
     with urlopen(req,timeout=20) as x:r.fulfill(status=x.status,body=x.read(),content_type='application/json')
    except HTTPError as e:r.fulfill(status=e.code,body=e.read(),content_type='application/json')
    return
   r.fulfill(status=403,json={'ok':False})
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.on('download',lambda d:downloads.append(d));page.goto(o+path)
  expect(page.get_by_role('heading',name='Fixture saved website',exact=True)).to_be_visible();page.get_by_role('button',name='Release preparation',exact=True).click();pane=page.locator('#studio-tool-release');download=pane.get_by_role('button',name='Download saved draft');hint=pane.locator('#accountDraftExportHint')
  with page.expect_download() as dl:download.click()
  d=json.loads(Path(dl.value.path()).read_bytes());assert d['format']=='stream-bandit-private-studio-draft' and d['revision']==1 and d['pages'][0]['blocks'][0]['type']=='draft-'+k;assert len(d['pages'])==2
  first_json=json.dumps(d);assert all(x not in first_json for x in ['Fictional silent','Fictional YouTube','Fictional Vimeo','AbCdEfGhI_0','12345678901','00000000-0000-4000-8000-000000000301'])
  assert len(downloads)==1
  ctl('summary-fail');download.click();expect(hint.get_by_text('Current mixed placements could not be checked.',exact=False)).to_be_visible();assert len(downloads)==1;ctl('summary-allow')
  ctl('arm-race');download.click();expect(hint.get_by_text('Download unavailable: mixed playback placements were found.',exact=False)).to_be_visible();assert len(downloads)==1
  download.click();expect(hint.get_by_text('Download unavailable: saved mixed playback placements',exact=False)).to_be_visible();assert len(downloads)==1
  ctl('bind-second');ctl('detach-second');assert ctl('capture-probe')==b'held'
  download.click();expect(hint.get_by_text('Download unavailable: saved mixed playback placements',exact=False)).to_be_visible();assert len(downloads)==1
  ctl('change-source');assert ctl('capture-probe')==b'held'
  download.click();expect(hint.get_by_text('Download unavailable: saved mixed playback placements',exact=False)).to_be_visible();assert len(downloads)==1
  pane.get_by_role('button',name='Saved private candidates').click();review=pane.get_by_role('button',name='Review possible restore');expect(review).to_be_visible();review.click();expect(pane.get_by_text('Restore comparison is unavailable while the saved draft has mixed playback placements.',exact=False)).to_be_visible();assert json.loads(ctl('candidate-stats'))==['list']
  ctl('detach-first')
  with page.expect_download() as dl:download.click()
  new=json.loads(Path(dl.value.path()).read_bytes());assert new==d and len(downloads)==2,(new,d)
  assert not errors,errors;assert not outer,outer;ctx.close();print('PASS',w,k,'two-page binding detachment holds private draft export/capture while first active, stale source and prior review held, both detached permits only exact private design without metadata or provider IDs',flush=True)
 browser.close()
