from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
from urllib.request import Request,urlopen
from urllib.error import HTTPError
import sys,json
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';relay='http://127.0.0.1:'+sys.argv[1];path='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html'
expect.set_options(timeout=12000)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w in [320,390,1366]:
  errors=[];calls=[];providers=[]
  def openpage(token='a.b.c',bad=False):
   c=b.new_context(viewport={'width':w,'height':900},accept_downloads=True);c.add_init_script("if(window.top===window&&!sessionStorage.getItem('sb-v11-build018-tab-session-v1'))sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:"+json.dumps(token)+",until:Date.now()+600000}));")
   pg=c.new_page();pg.on('pageerror',lambda e:errors.append(str(e)))
   def route(r):
    q=r.request;u=urlsplit(q.url);host=f'{u.scheme}://{u.netloc}'
    if host!=O:providers.append(q.url);r.abort();return
    if q.method=='POST':
     calls.append((u.path,q.post_data_json))
     if bad and u.path.endswith('/private-studio-direct-copy') and q.post_data_json['action']=='detail':
      r.fulfill(status=200,json={'ok':True,'rawLocator':'https://bad.invalid'});return
    try:
     with urlopen(Request(relay+u.path+('?' +u.query if u.query else ''),method=q.method,headers={'authorization':q.headers.get('authorization',''),'content-type':'application/json'},data=q.post_data_buffer),timeout=30) as x:r.fulfill(status=x.status,body=x.read(),headers={k:v for k,v in x.headers.items() if k.lower() not in ['connection','transfer-encoding','date','server','content-length']})
    except HTTPError as e:r.fulfill(status=e.code,body=e.read(),headers={'content-type':'application/json'})
   c.route('**/*',route);pg.goto(O+path);return c,pg
  c,pg=openpage()
  expect(pg.get_by_text('Saved account design. Nothing published.')).to_be_attached()
  pg.get_by_role('button',name='Release preparation',exact=True).first.click()
  pg.get_by_role('button',name='Saved private candidates').click()
  out=pg.locator('#accountCandidateResults')
  expect(out.get_by_text('5 of 5 private candidates saved. None are published.')).to_be_visible()
  card=out.locator('section.panel').filter(has_text='Private media-order copy')
  expect(card).to_have_count(1);expect(card.get_by_role('button',name='Restore locked')).to_be_disabled();expect(card.get_by_role('button',name='Discard candidate')).to_be_disabled()
  card.get_by_role('button',name='Check saved copy').click();expect(card.get_by_text('Earlier saved revision.',exact=False)).to_be_visible()
  expect(card.get_by_text('Saved private media order')).to_be_visible();expect(card.get_by_text('Fixture direct private',exact=False)).to_be_visible()
  with pg.expect_download() as d:card.get_by_role('button',name='Download private metadata').click()
  download=d.value;data=json.loads(download.path().read_text());assert data['format']=='stream-bandit-private-copy-metadata-v3' and data['playbackEnabled'] is False and data['publication']=='held'
  assert 'media.example.com' not in json.dumps(data) and 'rawLocator' not in json.dumps(data)
  assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  assert [v['action'] for path,v in calls if path.endswith('/private-studio-direct-copy')]==['list','detail','export']
  assert not errors,errors;c.close()
  c,pg=openpage(bad=True);expect(pg.get_by_text('Saved account design. Nothing published.')).to_be_attached();pg.get_by_role('button',name='Release preparation',exact=True).first.click();pg.get_by_role('button',name='Saved private candidates').click()
  card=pg.locator('#accountCandidateResults section.panel').filter(has_text='Private media-order copy');card.get_by_role('button',name='Check saved copy').click();expect(card.get_by_text('Saved copy could not be verified. Nothing changed.')).to_be_visible();assert 'bad.invalid' not in card.inner_text();c.close()
  c,pg=openpage('b.b.c');pg.get_by_role('button',name='Release preparation',exact=True).first.click();pg.get_by_role('button',name='Saved private candidates').click();expect(pg.locator('#accountCandidateResults')).to_contain_text('Not confirmed.');assert pg.locator('#accountCandidateResults').get_by_text('Private media-order copy').count()==0;c.close()
  assert not errors,errors;assert not [x for x in providers if 'media.example.com' in x or 'bad.invalid' in x],providers
  print('PASS exact Studio V3 list with all four legacy rows, historical detail, metadata-only export, forged response and foreign-account denial, locked destructive controls, width',w,flush=True)
 b.close()
