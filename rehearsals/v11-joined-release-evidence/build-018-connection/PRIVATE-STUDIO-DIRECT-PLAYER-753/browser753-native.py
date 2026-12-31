from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
from urllib.request import Request,urlopen
from urllib.error import HTTPError
import sys,json,re,time
from pathlib import Path
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';P='https://xzxqfrvqdgkzwujbkdbk.supabase.co';base='/v11/connected/stream-bandit-';suffix='-v11.0.001-build-018-test.html';relay='http://127.0.0.1:'+sys.argv[1]
def uid(n):return '00000000-0000-4000-8000-'+str(n).zfill(12)
def ctl(a):
 with urlopen(relay+'/fixture/'+a) as r:return json.loads(r.read())
expect.set_options(timeout=15000)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w in [390]:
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
     if 'title-playback' in q.url and q.method=='POST':
      x=q.post_data_json;native.append(x['action']);assert x['id']=='99999999-9999-4999-8999-999999999999'
      payload={'ok':True,'id':x['id'],'title':'Legacy untouched','duration':8}
      if x['action']=='play':
       ctl('remove');payload.update({'stream':'https://stream.mux.com/FictionalFixture.m3u8?token=abc.def.ghi','expires':int(time.time())+60})
      r.fulfill(status=200,json=payload,headers=cors);return
     r.fulfill(status=403,json={'ok':False},headers=cors);return
    if host!=O:providers.append(q.url);r.abort();return
    if q.method=='POST':calls.append((u.path,q.post_data_json))
    try:
     with urlopen(Request(relay+u.path+('?' +u.query if u.query else ''),method=q.method,headers={'authorization':q.headers.get('authorization',''),'content-type':'application/json'},data=q.post_data_buffer),timeout=30) as x:r.fulfill(status=x.status,body=x.read(),headers={k:v for k,v in x.headers.items() if k.lower() not in ['connection','transfer-encoding','date','server','content-length']})
    except HTTPError as e:r.fulfill(status=e.code,body=e.read(),headers={'content-type':'application/json'})
   c.route('**/*',route);return c,pg
  c,pg=signed();visitor=O+base+'site-preview'+suffix+'?mode=account-pages&page='+uid(81);pg.goto(visitor);check=pg.get_by_role('button',name='Check direct-inclusive playback').first;expect(check).to_be_visible();check.click();expect(pg.get_by_text('2 verified direct-inclusive titles.',exact=False)).to_be_visible();pg.get_by_role('button',name='Play direct-inclusive order').click();expect(pg.get_by_role('button',name='Load direct video')).to_be_visible()
  pg.get_by_role('button',name='Next',exact=True).click();expect(pg.get_by_text('The private playlist or its access changed.',exact=False)).to_be_visible(timeout=20000)
  assert native==['info','play'],native;assert not providers,providers;assert not requests,requests;assert not errors,errors
  assert any(x.get('action')=='select' and x.get('index')==1 and x.get('studio') for pth,x in calls if pth=='/v11/api/private-studio-direct-play')
  c.close();print('PASS native signed grant response discarded after exact saved Studio block revoked in-flight; no Mux/provider contact',flush=True)
 b.close()
