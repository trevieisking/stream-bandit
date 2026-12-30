from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
from urllib.request import Request,urlopen
from urllib.error import HTTPError
import sys,json
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';P='https://xzxqfrvqdgkzwujbkdbk.supabase.co';base='/v11/connected/stream-bandit-';suffix='-v11.0.001-build-018-test.html';relay='http://127.0.0.1:'+sys.argv[1]
def ctl(a):
 with urlopen(relay+'/fixture/'+a) as r:return json.loads(r.read())
expect.set_options(timeout=16000)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w in [320,390,1366]:
  ctl('reset');errors=[];calls=[]
  def signed(token='a.b.c'):
   c=b.new_context(viewport={'width':w,'height':900});c.add_init_script("if(window.top===window&&!sessionStorage.getItem('sb-v11-build018-tab-session-v1'))sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:"+json.dumps(token)+",until:Date.now()+600000}));")
   pg=c.new_page();pg.on('pageerror',lambda e:errors.append(str(e)))
   def route(r):
    q=r.request;u=urlsplit(q.url);host=f'{u.scheme}://{u.netloc}'
    if host!=O:r.abort();return
    if q.method=='POST':calls.append((u.path,q.post_data_json))
    try:
     with urlopen(Request(relay+u.path+('?' +u.query if u.query else ''),method=q.method,headers={'authorization':q.headers.get('authorization',''),'content-type':'application/json'},data=q.post_data_buffer),timeout=30) as x:r.fulfill(status=x.status,body=x.read(),headers={k:v for k,v in x.headers.items() if k.lower() not in ['connection','transfer-encoding','date','server','content-length']})
    except HTTPError as e:r.fulfill(status=e.code,body=e.read(),headers={'content-type':'application/json'})
   c.route('**/*',route);pg.goto(O+base+'studio'+suffix+'?mode=account-tool&tool=pages');return c,pg
  c,pg=signed();expect(pg.get_by_role('heading',name='Fixture page')).to_be_visible();host=pg.get_by_role('region',name='Private direct-inclusive placements');expect(host).to_be_visible();expect(host.get_by_text('No active direct-inclusive placements.')).to_be_visible();expect(pg.get_by_role('region',name='Private mixed playback placements')).to_be_visible()
  btn=pg.get_by_role('button',name='Manage direct order for saved block 1');expect(btn).to_be_visible();btn.click();d=pg.get_by_role('dialog',name='Manage direct-inclusive playback');expect(d).to_be_visible();connect=d.get_by_role('button',name='Connect direct order');expect(connect).to_be_disabled();expect(d.get_by_text('Current direct-inclusive order is ready',exact=False)).to_be_visible();d.get_by_role('checkbox').check();expect(connect).to_be_enabled()
  ctl('drop');connect.click();retry=d.get_by_role('button',name='Retry');expect(retry).to_be_visible();retry.click();expect(d).to_be_hidden();expect(host.get_by_text('1 active private direct-inclusive placement.',exact=False)).to_be_visible();assert ctl('check')['writes']==2;assert len(ctl('check')['bindings'])==1
  writes=[x for p,x in calls if p.endswith('/private-studio-direct-binding') and x.get('action')=='bind'];assert len(writes)==2 and writes[0]==writes[1]
  pg.reload();expect(host.get_by_text('1 active private direct-inclusive placement.',exact=False)).to_be_visible();ctl('remove');pg.reload();expect(host.get_by_text('Saved block has been removed or replaced.',exact=False)).to_be_visible();host.get_by_role('button',name='Review direct placement').click();expect(d).to_be_visible();expect(d.get_by_text('The saved placement needs review.',exact=False)).to_be_visible();d.get_by_role('checkbox').check();d.get_by_role('button',name='Remove direct placement').click();expect(d).to_be_hidden();expect(host.get_by_text('No active direct-inclusive placements.')).to_be_visible();assert ctl('check')['bindings']==[]
  cb,pb=signed('d.e.f');expect(pb.get_by_role('region',name='Private direct-inclusive placements')).to_have_count(0);cb.close()
  assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1');assert not errors,errors;c.close();print('PASS real native Studio direct binding via exact Pages editor; lost-response retry, refresh, removed-block summary/detach, foreign denied, old editor retained width',w,flush=True)
 b.close()
