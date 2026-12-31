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
    if host!=O:external.append(q.url);r.abort();return
    if q.method=='POST':calls.append((u.path,q.post_data_json))
    try:
     with urlopen(Request(relay+u.path+('?' +u.query if u.query else ''),method=q.method,headers={'authorization':q.headers.get('authorization',''),'content-type':'application/json'},data=q.post_data_buffer),timeout=30) as x:r.fulfill(status=x.status,body=x.read(),headers={k:v for k,v in x.headers.items() if k.lower() not in ['connection','transfer-encoding','date','server','content-length']})
    except HTTPError as e:r.fulfill(status=e.code,body=e.read(),headers={'content-type':'application/json'})
   c.route('**/*',route);pg.goto(O+base+name+tail+('?tab=privacy' if name=='settings' else ''));return c,pg
  c,pg=openpage('studio');expect(pg.get_by_text('Saved account design. Nothing published.')).to_be_attached()
  pg.get_by_role('button',name='Release preparation',exact=True).first.click();pg.get_by_role('button',name='Review website draft removal').click()
  d=pg.get_by_role('dialog',name='Review website draft removal');expect(d.get_by_text('Saved release copies: 5',exact=True)).to_be_visible();expect(d.get_by_text('Of these: earlier private copies: 4',exact=True)).to_be_visible();expect(d.get_by_text('Of these: direct-inclusive private copies: 1',exact=True)).to_be_visible()
  expect(d.get_by_text('Website policy drafts: 1',exact=True)).to_be_visible();expect(d.get_by_text('Invitation drafts: 1',exact=True)).to_be_visible();expect(d.get_by_role('button',name='Remove website draft')).to_be_disabled()
  ctl('corrupt');d.get_by_role('button',name='Refresh review').click();expect(d.get_by_text('No current counts available.',exact=False)).to_be_visible();expect(d.get_by_text('Saved release copies: 5',exact=True)).to_have_count(0);ctl('normal');d.get_by_role('button',name='Done').click();expect(d).to_be_hidden();assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1');c.close()
  c,pg=openpage('settings');section=pg.locator('#v11ClosureImpact');expect(section).to_be_visible();section.get_by_role('button',name='Review account closure impact').click();expect(section.get_by_text('Saved release copies: 5',exact=True)).to_be_visible();expect(section.get_by_text('Of these: earlier private copies: 4',exact=True)).to_be_visible();expect(section.get_by_text('Of these: direct-inclusive private copies: 1',exact=True)).to_be_visible();expect(section.get_by_text('Website policy drafts: 1',exact=True)).to_be_visible();expect(section.get_by_role('button',name='Close account')).to_be_disabled()
  pg.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(section.get_by_text('Saved release copies: 5',exact=True)).to_have_count(0);c.close()
  c,pg=openpage('settings','b.b.c');section=pg.locator('#v11ClosureImpact');expect(section).to_be_visible();section.get_by_role('button',name='Review account closure impact').click();expect(section.get_by_text('Saved release copies: 0',exact=True)).to_be_visible();expect(section.get_by_text('Of these: direct-inclusive private copies: 0',exact=True)).to_be_visible();expect(section.get_by_text('Saved release copies: 5',exact=True)).to_have_count(0);c.close()
  assert not errors,errors
  assert all(v['action']=='read' for x,v in calls if x.endswith('/private-studio-copy-impact'))
  print('PASS genuine Studio website + account closure combined copy counts, legacy policy/invitation retained, malformed and stale clearance, separate owner and removal locked width',w,flush=True)
 b.close()
