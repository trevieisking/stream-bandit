from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
from urllib.request import Request,urlopen
from urllib.error import HTTPError
import sys,json
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';relay='http://127.0.0.1:'+sys.argv[1];path='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html'
def ctl(a):
 with urlopen(relay+'/fixture/'+a) as r:return json.loads(r.read())
expect.set_options(timeout=12000)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w in [320,390,1366]:
  errors=[];calls=[];external=[]
  def openpage(token='a.b.c'):
   c=b.new_context(viewport={'width':w,'height':900});c.add_init_script("if(window.top===window&&!sessionStorage.getItem('sb-v11-build018-tab-session-v1'))sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:"+json.dumps(token)+",until:Date.now()+600000}));")
   pg=c.new_page();pg.on('pageerror',lambda e:errors.append(str(e)))
   def route(r):
    q=r.request;u=urlsplit(q.url);host=f'{u.scheme}://{u.netloc}'
    if host!=O:external.append(q.url);r.abort();return
    if q.method=='POST':calls.append((u.path,q.post_data_json))
    try:
     with urlopen(Request(relay+u.path+('?' +u.query if u.query else ''),method=q.method,headers={'authorization':q.headers.get('authorization',''),'content-type':'application/json'},data=q.post_data_buffer),timeout=30) as x:r.fulfill(status=x.status,body=x.read(),headers={k:v for k,v in x.headers.items() if k.lower() not in ['connection','transfer-encoding','date','server','content-length']})
    except HTTPError as e:r.fulfill(status=e.code,body=e.read(),headers={'content-type':'application/json'})
   c.route('**/*',route);pg.goto(O+path);return c,pg
  c,pg=openpage();expect(pg.get_by_text('Saved account design. Nothing published.')).to_be_attached()
  pg.get_by_role('button',name='Release preparation',exact=True).first.click();pg.get_by_role('button',name='Saved private candidates').click()
  out=pg.locator('#accountCandidateResults');expect(out.get_by_text('4 of 5 private candidates saved. None are published.')).to_be_visible()
  out.get_by_role('button',name='Review current direct-inclusive copy').click()
  review=out.get_by_role('region',name='Current private media order review');expect(review).to_be_visible()
  expect(review.get_by_text('Fixture direct private',exact=False)).to_be_visible();expect(review.get_by_text('Saved revision 1',exact=False)).to_be_visible()
  review.get_by_role('button',name='Save reviewed private copy').click();modal=pg.get_by_role('dialog',name='Save reviewed private copy');expect(modal).to_be_visible();submit=modal.get_by_role('button',name='Save reviewed private copy');expect(submit).to_be_disabled()
  modal.get_by_role('button',name='Cancel').click();expect(modal).to_be_hidden();assert not any(v['action']=='capture' for x,v in calls if x.endswith('/private-studio-direct-copy'))
  review.get_by_role('button',name='Save reviewed private copy').click();expect(modal).to_be_visible();modal.get_by_role('checkbox').check();expect(submit).to_be_enabled()
  ctl('drop-capture');submit.click();retry=modal.get_by_role('button',name='Retry same request');expect(retry).to_be_visible();assert ctl('state')['count']==5;retry.click()
  expect(modal).to_be_hidden();expect(out.get_by_text('5 of 5 private candidates saved. None are published.')).to_be_visible();expect(out.get_by_text('This exact private copy was already saved. Nothing published.')).to_be_visible()
  copies=[v for x,v in calls if x.endswith('/private-studio-direct-copy') and v['action']=='capture'];assert len(copies)==2 and copies[0]==copies[1]
  out.get_by_role('button',name='Review current direct-inclusive copy').click();expect(review.get_by_text('This exact order already has a saved private copy.')).to_be_visible();expect(review.get_by_role('button',name='Save reviewed private copy')).to_be_disabled()
  review.get_by_role('button',name='Back to saved copies').click();card=out.locator('section.panel').filter(has_text='Private media-order copy');expect(card).to_have_count(1)
  card.get_by_role('button',name='Discard candidate').click();modal=pg.get_by_role('dialog',name='Discard private saved copy');expect(modal).to_be_visible();submit=modal.get_by_role('button',name='Discard private saved copy');expect(submit).to_be_disabled()
  modal.get_by_role('checkbox').check();ctl('drop-discard');submit.click();retry=modal.get_by_role('button',name='Retry same request');expect(retry).to_be_visible();assert ctl('state')['count']==4;retry.click();expect(modal).to_be_hidden()
  expect(out.get_by_text('4 of 5 private candidates saved. None are published.')).to_be_visible();expect(out.get_by_text('This exact private copy was already discarded. Your website draft is unchanged.')).to_be_visible();expect(card).to_have_count(0)
  dc=[v for x,v in calls if x.endswith('/private-studio-direct-copy') and v['action']=='discard'];assert len(dc)==2 and dc[0]==dc[1] and dc[0]['candidateId']==copies[0]['candidateId']
  assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1');assert not errors,errors
  c.close()
  c,pg=openpage('b.b.c');pg.get_by_role('button',name='Release preparation',exact=True).first.click();pg.get_by_role('button',name='Saved private candidates').click();expect(pg.locator('#accountCandidateResults')).to_contain_text('Not confirmed.');expect(pg.locator('#accountCandidateResults').get_by_role('button',name='Review current direct-inclusive copy')).to_have_count(0);c.close()
  assert not [u for u in external if 'media.example.com' in u]
  print('PASS native V3 current review, confirmation cancel/no writes, exact lost-response save/discard retries, duplicate prevention and five-slot count, four legacy rows, foreign denied, responsive width',w,flush=True)
 b.close()
