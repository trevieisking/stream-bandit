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
   c.route('**/*',route);pg.goto(O+base+name+tail);return c,pg
  c,pg=openpage('channels');pg.get_by_role('button',name='Show my private channels').click();pg.get_by_role('button',name='Review removal of channel Own channel').click();d=pg.get_by_role('region',name='Recorded group removal dependencies');expect(d.get_by_text('Saved website copies: 3',exact=True)).to_be_visible();expect(d.get_by_text('Of these: earlier private copies: 2',exact=True)).to_be_visible();expect(d.get_by_text('Of these: direct-inclusive private copies: 1',exact=True)).to_be_visible();expect(pg.get_by_role('button',name='Remove channel Own channel')).to_be_disabled()
  ctl('corrupt');d.get_by_role('button',name='Refresh dependency check').click();expect(d.get_by_text('No counts assumed',exact=False)).to_be_visible();expect(d.get_by_text('Saved website copies: 3',exact=True)).to_have_count(0);ctl('normal');c.close()
  c,pg=openpage('collections');pg.get_by_role('button',name='Show my private collections').click();delb=pg.get_by_role('button',name='Remove collection Own collection');expect(delb).to_be_enabled();delb.click();d=pg.get_by_role('region',name='Recorded group removal dependencies');expect(d.get_by_text('Saved website copies: 0',exact=True)).to_be_visible();expect(d.get_by_role('button',name='Continue to remove')).to_be_visible();d.get_by_role('button',name='Close review').click();expect(d).to_be_hidden();assert not any(v.get('action') in ['delete','discard','remove'] for path,v in calls);c.close()
  c,pg=openpage('playlists');pg.get_by_role('button',name='Private playlist drafts').click();pg.get_by_role('button',name='Open Own playlist').click();pg.get_by_role('button',name='Review discard of Own playlist').click();d=pg.get_by_role('region',name='Recorded playlist draft dependencies');expect(d.get_by_text('Of these: direct-inclusive private copies: 1',exact=True)).to_be_visible();expect(d.get_by_text('Discard remains unavailable',exact=False)).to_be_visible();expect(d.get_by_role('button',name='Discard this private draft')).to_have_count(0);assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1');c.close()
  c,pg=openpage('channels','b.b.c');pg.get_by_role('button',name='Show my private channels').click();expect(pg.get_by_role('button',name='Review removal of channel Own channel')).to_have_count(0);c.close()
  assert not errors,errors
  assert all(v['action']=='read' for x,v in calls if x.endswith('/private-studio-copy-impact'))
  print('PASS genuine private channel/collection/playlist review uses native combined dependencies; V3 blocks removal, zero permits confirmation review only, malformed cleared, foreign denied width',w,flush=True)
 b.close()
