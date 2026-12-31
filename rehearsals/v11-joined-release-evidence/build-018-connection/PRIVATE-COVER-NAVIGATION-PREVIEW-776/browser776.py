from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
from urllib.request import Request,urlopen
from urllib.error import HTTPError
import sys,json
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';relay='http://127.0.0.1:'+sys.argv[1];url=O+'/v11/connected/stream-bandit-channels-v11.0.001-build-018-test.html'
def ctl(a):
 with urlopen(relay+'/fixture/'+a) as r:return json.loads(r.read())
expect.set_options(timeout=12000)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w in [320,390,1366]:
  ctl('reset');errors=[];calls=[]
  def openpage(token='a.b.c'):
   c=b.new_context(viewport={'width':w,'height':900});c.add_init_script("if(window.top===window&&!sessionStorage.getItem('sb-v11-build018-tab-session-v1'))sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:"+json.dumps(token)+",until:Date.now()+600000}));")
   pg=c.new_page();pg.on('pageerror',lambda e:errors.append(str(e)));pg.on('dialog',lambda d:d.accept())
   def route(r):
    q=r.request;u=urlsplit(q.url);host=f'{u.scheme}://{u.netloc}'
    if host!=O and not(host=='https://xzxqfrvqdgkzwujbkdbk.supabase.co' and u.path=='/functions/v1/sb-v11-browse-read'):r.abort();return
    if q.method=='POST':calls.append((u.path,q.post_data_json or {}))
    try:
     with urlopen(Request(relay+u.path+('?' +u.query if u.query else ''),method=q.method,headers={'authorization':q.headers.get('authorization',''),'content-type':'application/json'},data=q.post_data_buffer),timeout=30) as x:r.fulfill(status=x.status,body=x.read(),headers={k:v for k,v in x.headers.items() if k.lower() not in ['connection','transfer-encoding','date','server','content-length']})
    except HTTPError as e:r.fulfill(status=e.code,body=e.read(),headers={'content-type':'application/json'})
   c.route('**/*',route);pg.goto(url);return c,pg
  c,pg=openpage();pg.get_by_role('button',name='Show my private channels').click();op=pg.get_by_role('button',name='Edit cover navigation of Own channel');pg.get_by_role('button',name='Edit cover of Own channel').scroll_into_view_if_needed();expect(op).to_be_enabled();op.click()
  d=pg.get_by_role('dialog',name='Edit cover navigation of Own channel');preview=d.get_by_role('region',name='Cover navigation preview');expect(preview.get_by_role('img',name='Your verified private cover')).to_be_visible();expect(d.get_by_text('Current saved cover verified.',exact=True)).to_be_visible()
  prev=d.get_by_role('group',name='Previous title');nxt=d.get_by_role('group',name='Next title');fields=(prev,nxt)
  # Position preview responds to exact values before any save; show overlap hint.
  prev.get_by_label('Button label').fill('Back');nxt.get_by_label('Button label').fill('Next')
  for field in fields:
   field.get_by_label('Across (%)').fill('50');field.get_by_label('Down (%)').fill('50')
  expect(preview.get_by_text('These positions overlap',exact=False)).to_be_visible();assert ctl('state')['writes']==0
  prev.get_by_label('Across (%)').fill('0');prev.get_by_label('Down (%)').fill('0');nxt.get_by_label('Across (%)').fill('100');nxt.get_by_label('Down (%)').fill('100')
  expect(preview.locator('[data-cover-preview-marker="previous"]')).to_be_visible();expect(preview.locator('[data-cover-preview-marker="next"]')).to_be_visible()
  marker=preview.locator('[data-cover-preview-marker="previous"]');marker.scroll_into_view_if_needed();box=marker.bounding_box();pg.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2);pg.mouse.down();pg.mouse.move(box['x']+box['width']/2+30,box['y']+box['height']/2+20,steps=5);pg.mouse.up()
  assert int(prev.get_by_label('Across (%)').input_value())>0;assert int(prev.get_by_label('Down (%)').input_value())>0;assert ctl('state')['writes']==0
  d.get_by_role('button',name='Close',exact=True).click();expect(d).to_be_hidden();assert ctl('state')['writes']==0
  op.click();expect(preview.get_by_role('img',name='Your verified private cover')).to_be_visible();expect(prev.get_by_label('Across (%)')).to_have_value('0');prev.get_by_label('Button label').fill('Back');prev.get_by_label('Across (%)').fill('20');prev.get_by_label('Down (%)').fill('10');nxt.get_by_label('Button label').fill('Next');nxt.get_by_label('Across (%)').fill('90')
  d.get_by_role('button',name='Save navigation').click();expect(d.get_by_text('Navigation saved.',exact=True)).to_be_visible();state=ctl('state');assert state['writes']==1 and state['controls']['previous']=={'label':'Back','x':20,'y':10}
  d.get_by_role('button',name='Close',exact=True).click();op.click();expect(preview.get_by_role('img',name='Your verified private cover')).to_be_visible();expect(prev.get_by_label('Across (%)')).to_have_value('20');d.get_by_role('button',name='Close',exact=True).click()
  ctl('stale');op.click();expect(d.get_by_text('Cover navigation changed',exact=False)).to_be_visible();expect(d.get_by_role('button',name='Save navigation')).to_be_disabled();expect(preview.get_by_role('img')).to_be_hidden();d.get_by_role('button',name='Close',exact=True).click();ctl('normal')
  assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1');c.close()
  c,pg=openpage('b.b.c');pg.get_by_role('button',name='Show my private channels').click();expect(pg.get_by_role('button',name='Edit cover navigation of Own channel')).to_have_count(0);c.close()
  assert ctl('state')['writes']==1;assert not errors,errors
  print('PASS actual existing group overlay visual marker/drag, no mutation before existing confirmation, saved positions reopen, stale and foreign denied width',w,flush=True)
 b.close()
