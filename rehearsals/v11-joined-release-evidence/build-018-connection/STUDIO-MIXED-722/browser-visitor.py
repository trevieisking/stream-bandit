from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit,parse_qs
from urllib.request import Request,urlopen
from urllib.error import HTTPError
import json,sys
o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-site-preview-v11.0.001-build-018-test.html';player='/v11/connected/stream-bandit-player-v11.0.001-build-018-test.html';relay='http://127.0.0.1:'+sys.argv[1];page_id='00000000-0000-4000-8000-000000000901'
expect.set_options(timeout=16000)
def ctl(action):return urlopen(relay+'/'+action).read()
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for w,k in [(320,'channel'),(390,'collection'),(1366,'playlist')]:
  ctl('reset?kind='+k);ctl('bind-current');errors=[];navigations=[];outer=[]
  ctx=browser.new_context(viewport={'width':w,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page()
  def route(r):
   q=r.request;u=urlsplit(q.url)
   if f'{u.scheme}://{u.netloc}'!=o:outer.append(q.url);r.abort();return
   if u.path==path:
    with urlopen(relay+u.path+'?'+u.query) as x:r.fulfill(status=x.status,headers=dict(x.headers),body=x.read())
    return
   if u.path==player and q.is_navigation_request():
    navigations.append(parse_qs(u.query));r.fulfill(status=200,content_type='text/html',body='<h1>Fixture player handoff</h1>');return
   if u.path=='/v11/api/accessibility-preferences':r.fulfill(status=200,json={'ok':True,'revision':1,'preferences':{'font':100,'contrast':0,'motion':False,'sound':100}});return
   if u.path in ['/v11/api/private-studio-sites','/v11/api/private-studio-mixed-binding','/v11/api/private-studio-mixed-play']:
    req=Request(relay+u.path,data=q.post_data_buffer,headers={'Authorization':q.headers.get('authorization','')},method='POST')
    try:
     with urlopen(req,timeout=20) as x:r.fulfill(status=x.status,body=x.read(),content_type='application/json')
    except HTTPError as e:r.fulfill(status=e.code,body=e.read(),content_type='application/json')
    return
   r.fulfill(status=403,json={'ok':False})
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)))
  url=o+path+'?mode=account-pages&page='+page_id
  page.goto(url);check=page.get_by_role('button',name='Check mixed playback');expect(check).to_be_visible();expect(page.get_by_role('button',name='Check group playback')).to_be_visible()
  check.click();output=page.locator('[data-mixed-visitor-output]');expect(output.get_by_text('4 verified mixed titles.',exact=False)).to_be_visible();items=output.locator('li').all_text_contents();assert len(items)==4 and 'Fictional silent A' in items[0] and 'YouTube' in items[1] and 'Vimeo' in items[2] and 'Fictional silent B' in items[3],items
  expect(output.get_by_role('button',name='Play saved mixed order')).to_be_visible();assert navigations==[] and outer==[]
  # Successful explicit navigation is intercepted before actual provider playback.
  output.get_by_role('button',name='Play saved mixed order').click();expect(page.get_by_role('heading',name='Fixture player handoff')).to_be_visible();q=navigations[0];assert q['source']==['private-studio-mixed-group'] and q['kind']==[k] and q['studioPage']==[page_id] and q['studioRevision']==['1'] and q['bindingRevision']==['1'] and q['index']==['0'] and len(q['studioStamp'][0])==64 and 'providerId' not in q
  page.goto(url);expect(check).to_be_visible();check.click();expect(output.get_by_role('button',name='Play saved mixed order')).to_be_visible();ctl('bump');output.get_by_role('button',name='Play saved mixed order').click();expect(output.get_by_text('Mixed playback is unavailable',exact=False)).to_be_visible();assert len(navigations)==1
  ctl('bind-current');page.reload();expect(check).to_be_visible();check.click();expect(output.get_by_role('button',name='Play saved mixed order')).to_be_visible();ctl('change-source');output.get_by_role('button',name='Play saved mixed order').click();expect(output.get_by_text('Mixed playback is unavailable',exact=False)).to_be_visible();assert len(navigations)==1
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1');page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(output).to_have_count(0);assert outer==[],outer;assert not errors,errors;ctx.close();print('PASS',w,k,'exact private visitor current native PG queue, native playback preserved, explicit scoped handoff, stale design/source deny without fallback, no provider, session loss scrub',flush=True)
 browser.close()
