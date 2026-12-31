from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
from urllib.request import Request,urlopen
from urllib.error import HTTPError
import sys,json
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';relay='http://127.0.0.1:'+sys.argv[1];base='/v11/connected/stream-bandit-';tail='-v11.0.001-build-018-test.html'
def ctl(a):
 with urlopen(relay+'/fixture/'+a) as r:return json.loads(r.read())
expect.set_options(timeout=12000)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w in [320,390,1366]:
  errors=[];calls=[];external=[]
  def openpage(name,token='a.b.c'):
   c=b.new_context(viewport={'width':w,'height':900});c.add_init_script("if(window.top===window&&!sessionStorage.getItem('sb-v11-build018-tab-session-v1'))sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:"+json.dumps(token)+",until:Date.now()+600000}));")
   pg=c.new_page();pg.on('pageerror',lambda e:errors.append(str(e)))
   def route(r):
    q=r.request;u=urlsplit(q.url);host=f'{u.scheme}://{u.netloc}'
    if host!=O and not (host=='https://xzxqfrvqdgkzwujbkdbk.supabase.co' and u.path in ['/functions/v1/sb-v11-browse-read','/functions/v1/sb-v11-owner-upload','/functions/v1/sb-v11-saves']):external.append(q.url);r.abort();return
    if q.method=='POST':calls.append((u.path,q.post_data_json or {}))
    try:
     with urlopen(Request(relay+u.path+('?' +u.query if u.query else ''),method=q.method,headers={'authorization':q.headers.get('authorization',''),'content-type':'application/json'},data=q.post_data_buffer),timeout=30) as x:r.fulfill(status=x.status,body=x.read(),headers={k:v for k,v in x.headers.items() if k.lower() not in ['connection','transfer-encoding','date','server','content-length']})
    except HTTPError as e:r.fulfill(status=e.code,body=e.read(),headers={'content-type':'application/json'})
   c.route('**/*',route);pg.goto(O+base+name+tail);return c,pg
  c,pg=openpage('media-library')
  pg.get_by_role('button',name='Edit details or cover for Fictional private upload').click()
  pg.get_by_role('button',name='Remove from My uploads…').click()
  d=pg.get_by_role('region',name='Recorded upload dependencies')
  expect(d.get_by_text('Saved release copies: 2',exact=True)).to_be_visible()
  expect(d.get_by_text('Of these: earlier private copies: 1',exact=True)).to_be_visible()
  expect(d.get_by_text('Of these: direct-inclusive private copies: 1',exact=True)).to_be_visible()
  expect(d.get_by_text('Likes: 1',exact=True)).to_be_visible()
  ctl('corrupt');d.get_by_role('button',name='Refresh dependency check').click();expect(d.get_by_text('No counts assumed',exact=False)).to_be_visible();expect(d.get_by_text('Saved release copies: 2',exact=True)).to_have_count(0);ctl('normal')
  pg.get_by_role('button',name='Back to edit').click();pg.get_by_role('dialog').filter(has=pg.get_by_role('heading',name='Edit private upload')).get_by_role('button',name='Close',exact=True).click() if pg.get_by_role('heading',name='Edit private upload').count() else pg.locator('dialog[open]').get_by_role('button',name='Close',exact=True).click()
  pg.get_by_role('button',name='Show direct sources').click()
  pg.get_by_role('button',name='Remove direct link',exact=True).click()
  d=pg.get_by_role('region',name='Recorded saved-link dependencies')
  expect(d.get_by_text('Direct-inclusive private saved website copies: 1',exact=True)).to_be_visible()
  expect(d.get_by_text('partial dependency count',exact=False)).to_be_visible()
  ctl('corrupt');d.get_by_role('button',name='Refresh dependency check').click();expect(d.get_by_text('No zero count is assumed',exact=False)).to_be_visible();expect(pg.get_by_role('button',name='Remove private link',exact=True)).to_be_disabled();ctl('normal')
  d.get_by_role('button',name='Refresh dependency check').click();expect(pg.get_by_role('button',name='Remove private link',exact=True)).to_be_enabled()
  pg.get_by_role('dialog',name='Remove saved direct source?').get_by_role('button',name='Cancel').click()
  pg.get_by_role('button',name='Show saved links').click()
  pg.get_by_role('button',name='Remove link',exact=True).click()
  d=pg.get_by_role('region',name='Recorded saved-link dependencies')
  expect(d.get_by_text('Direct-inclusive private saved website copies: 0',exact=True)).to_be_visible()
  expect(d.get_by_text('partial dependency count',exact=False)).to_be_visible()
  pg.get_by_role('dialog',name='Remove saved link?').get_by_role('button',name='Cancel').click()
  assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  c.close()
  c,pg=openpage('media-library','b.b.c');pg.get_by_role('button',name='Show direct sources').click();expect(pg.get_by_role('button',name='Remove direct link',exact=True)).to_have_count(0);pg.get_by_role('button',name='Show saved links').click();expect(pg.get_by_role('button',name='Remove link',exact=True)).to_have_count(0);c.close()
  assert not errors,errors
  assert all(v.get('action') not in ['delete','discard','remove','remove-private'] for path,v in calls)
  assert all(v['action']=='read' for path,v in calls if path.endswith('/private-studio-copy-impact'))
  print('PASS genuine media-library upload combined review and native direct/external partial counts, malformed cleared, foreign denied, no mutation width',w,flush=True)
 b.close()
