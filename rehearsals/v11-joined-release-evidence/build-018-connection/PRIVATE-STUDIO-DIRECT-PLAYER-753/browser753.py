from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
from urllib.request import Request,urlopen
from urllib.error import HTTPError
import sys,json,re
from pathlib import Path
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';P='https://xzxqfrvqdgkzwujbkdbk.supabase.co';base='/v11/connected/stream-bandit-';suffix='-v11.0.001-build-018-test.html';relay='http://127.0.0.1:'+sys.argv[1]
def uid(n):return '00000000-0000-4000-8000-'+str(n).zfill(12)
def ctl(a):
 with urlopen(relay+'/fixture/'+a) as r:return json.loads(r.read())
expect.set_options(timeout=15000)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w in [320,390,1366]:
  setup=ctl('reset');errors=[];requests=[];calls=[];providers=[];native=[]
  def signed(token='a.b.c'):
   c=b.new_context(viewport={'width':w,'height':900});c.add_init_script("if(window.top===window&&!sessionStorage.getItem('sb-v11-build018-tab-session-v1'))sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:"+json.dumps(token)+",until:Date.now()+600000}));")
   pg=c.new_page();pg.on('pageerror',lambda e:errors.append(str(e)))
   def route(r):
    q=r.request;u=urlsplit(q.url);host=f'{u.scheme}://{u.netloc}';cors={'access-control-allow-origin':O,'access-control-allow-methods':'POST,GET,OPTIONS','access-control-allow-headers':'apikey,authorization,content-type'}
    if q.url=='https://media.example.com/fixture.mp4':
     h=q.all_headers();assert h.get('origin')=='null' and not any(k in h for k in ['referer','authorization','apikey','cookie']);requests.append(q.url);data=Path('local-fixture121.mp4').read_bytes();rr=h.get('range');start=0;end=len(data)-1
     headers={'access-control-allow-origin':'*','content-type':'video/mp4','accept-ranges':'bytes','cache-control':'no-store'}
     if rr:
      m=re.fullmatch(r'bytes=(\d+)-(\d*)',rr);assert m;start=int(m[1]);end=min(end,int(m[2])) if m[2] else end;headers['content-range']=f'bytes {start}-{end}/{len(data)}'
     r.fulfill(status=206 if rr else 200,headers=headers,body=data[start:end+1]);return
    if host==P:
     if q.method=='OPTIONS':r.fulfill(status=204,headers=cors,body='');return
     if 'title-playback' in q.url:native.append(q.url)
     r.fulfill(status=403,json={'ok':False},headers=cors);return
    if host!=O:providers.append(q.url);r.abort();return
    if q.method=='POST':calls.append((u.path,q.post_data_json))
    try:
     with urlopen(Request(relay+u.path+('?' +u.query if u.query else ''),method=q.method,headers={'authorization':q.headers.get('authorization',''),'content-type':'application/json'},data=q.post_data_buffer),timeout=30) as x:r.fulfill(status=x.status,body=x.read(),headers={k:v for k,v in x.headers.items() if k.lower() not in ['connection','transfer-encoding','date','server','content-length']})
    except HTTPError as e:r.fulfill(status=e.code,body=e.read(),headers={'content-type':'application/json'})
   c.route('**/*',route);return c,pg
  c,pg=signed();visitor=O+base+'site-preview'+suffix+'?mode=account-pages&page='+uid(81);pg.goto(visitor);check=pg.get_by_role('button',name='Check direct-inclusive playback').first;expect(check).to_be_visible();check.click();expect(pg.get_by_text('2 verified direct-inclusive titles.',exact=False)).to_be_visible();expect(pg.get_by_text('Fixture direct private · MP4',exact=True)).to_be_visible();assert not requests
  pg.get_by_role('button',name='Play direct-inclusive order').click();expect(pg).to_have_url(re.compile('source=private-studio-direct-mixed-group'));expect(pg.get_by_role('button',name='Load direct video')).to_be_visible();private_url=pg.url;assert not requests
  cb,pb=signed('d.e.f');pb.goto(private_url);expect(pb.get_by_text('The saved mixed order changed or is unavailable.',exact=False)).to_be_visible();expect(pb.get_by_role('button',name='Load direct video')).to_have_count(0);cb.close()
  pg.get_by_role('button',name='Load direct video').click();frame=pg.frame_locator('iframe[title="Isolated direct video player"]');expect(frame.get_by_role('button',name='Load selected video')).to_be_visible();assert not requests
  frame.get_by_role('button',name='Load selected video').click();expect(frame.locator('video')).to_be_visible();frame.locator('video').evaluate("v=>v.play().catch(()=>{})");expect(frame.locator('video')).to_have_js_property('readyState',4,timeout=15000);assert requests
  # Active saved block removed; lease must clear the child and forbid native jump/old URL.
  ctl('remove');expect(pg.locator('iframe[title="Isolated direct video player"]')).to_have_count(0,timeout=19000);expect(pg.get_by_text('The saved mixed order or access changed.',exact=False)).to_be_visible(timeout=15000);assert not native
  pg.get_by_role('link',name='Back to saved page').first.click();expect(pg.get_by_text('Fixture page',exact=True).first).to_be_visible()
  pg.goto(private_url);expect(pg.get_by_text('The saved mixed order changed or is unavailable.',exact=False)).to_be_visible();expect(pg.get_by_role('button',name='Load direct video')).to_have_count(0)
  assert all(x.get('studio') for pth,x in calls if pth=='/v11/api/private-studio-direct-play');assert not any(pth=='/v11/api/private-direct-mixed-queue' for pth,x in calls);assert not errors,errors;assert not providers,providers;c.close()
  print('PASS exact saved visitor and bound native direct queue, second explicit synthetic playback, sandbox/no precontact, active block retirement denial, return saved page, foreign scope width',w,flush=True)
 b.close()
