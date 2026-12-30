from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
from urllib.request import Request,urlopen
from urllib.error import HTTPError
import sys,json
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';project='https://xzxqfrvqdgkzwujbkdbk.supabase.co';base='/v11/connected/stream-bandit-';suffix='-v11.0.001-build-018-test.html';search=base+'search'+suffix;library=base+'library'+suffix;media=base+'media-library'+suffix;api='/v11/api/private-external-source-draft';relay='http://127.0.0.1:'+sys.argv[1];id='00000000-0000-4000-8000-000000000020';selected=media+'?savedLink='+id+'&revision=1'
expect.set_options(timeout=15000)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for w in [320,390,1366]:
  urlopen(relay+'/reset').close();errors=[];external=[]
  def build(token):
   ctx=b.new_context(viewport={'width':w,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:"+json.dumps(token)+",until:Date.now()+600000}));");pg=ctx.new_page();pg.on('pageerror',lambda e:errors.append(str(e)))
   def route(r):
    q=r.request;u=urlsplit(q.url);host=f'{u.scheme}://{u.netloc}';cors={'access-control-allow-origin':O,'access-control-allow-methods':'POST,GET,OPTIONS','access-control-allow-headers':'apikey,authorization,content-type'}
    def send(v,status=200):r.fulfill(status=status,json=v,headers=cors)
    if host not in (O,project):external.append(q.url);r.abort();return
    if q.method=='OPTIONS':r.fulfill(status=204,headers=cors,body='');return
    if host==O and ((q.method=='GET' and u.path in (search,media,library)) or u.path==api):
     request=Request(relay+u.path+('?' +u.query if u.query else ''),data=q.post_data_buffer,headers={'Authorization':q.headers.get('authorization','')},method=q.method)
     try:
      with urlopen(request,timeout=30) as x:r.fulfill(status=x.status,body=x.read(),headers={k:v for k,v in x.headers.items() if k.lower() not in ['connection','transfer-encoding','date','server','content-length']})
     except HTTPError as e:r.fulfill(status=e.code,body=e.read(),content_type='application/json')
     return
    if u.path.endswith('/sb-v11-browse-read'):return send({'ok':True,'movies':[],'genres':[],'channels':[],'playlists':[],'collections':[]})
    if u.path.endswith('/sb-v11-owner-upload'):return send({'ok':True,'items':[],'ready':True})
    if u.path.endswith('/sb-v11-saves') or u.path.endswith('/sb-v11-saved-lists'):return send({'ok':True,'saved':{'watchlist':[],'favourites':[],'likes':[]}})
    if u.path=='/v11/api/private-creator-genres':return send({'ok':True,'genres':[]})
    if u.path=='/v11/api/private-mixed-playlist-draft':return send({'ok':True,'drafts':[]})
    if u.path=='/v11/api/private-creator-groups':return send({'ok':True,'groups':[]})
    if u.path=='/v11/api/accessibility-preferences':return send({'ok':True,'revision':2,'preferences':{'font':100,'contrast':0,'motion':False,'sound':100}})
    return send({'ok':False},404)
   ctx.route('**/*',route);return ctx,pg

  a,ap=build('a.b.c');ap.goto(O+library);q=ap.get_by_role('combobox',name='Search Stream Bandit',exact=True);expect(q).to_be_visible();q.fill('quiet valley')
  panel=ap.locator('.v11-live-quick');expect(panel).to_be_visible();hit=panel.get_by_role('option',name='Fictional river link Saved video link · YouTube');expect(hit).to_be_visible()
  expect(panel.get_by_text('Another creator link')).to_have_count(0);expect(hit).to_have_attribute('href','stream-bandit-media-library'+suffix+'?savedLink='+id+'&revision=1')
  q.fill('youtube');expect(hit).to_be_visible();q.press('ArrowDown');expect(hit).to_have_attribute('aria-selected','true');q.press('Enter')
  expect(ap.locator('#v11ExternalDrafts').get_by_text('Selected saved video link found.',exact=False)).to_be_visible();expect(ap.locator('iframe')).to_have_count(0);assert external==[]
  ap.goto(O+library);q=ap.get_by_role('combobox',name='Search Stream Bandit',exact=True);q.fill('quiet valley');expect(hit).to_be_visible();urlopen(relay+'/change').close()
  # Fresh saved-link lookup even while published/upload results are cached.
  q.fill('changed private');changed=panel.get_by_role('option',name='Changed private link Saved video link · YouTube');expect(changed).to_be_visible();expect(changed).to_have_attribute('href','stream-bandit-media-library'+suffix+'?savedLink='+id+'&revision=2');expect(hit).to_have_count(0)
  other,bp=build('d.e.f');bp.goto(O+library);bq=bp.get_by_role('combobox',name='Search Stream Bandit',exact=True);bq.fill('youtube');bpnl=bp.locator('.v11-live-quick');expect(bpnl.get_by_text('No quick matches. Try Global Search.')).to_be_visible();expect(bpnl.get_by_text('Changed private link')).to_have_count(0);bq.fill('vimeo');expect(bpnl.get_by_role('option',name='Another creator link Saved video link · Vimeo')).to_be_visible()
  # Denied fresh owner lookup removes the previous result instead of showing cached private content.
  urlopen(relay+'/deny').close();q.fill('changed private link');expect(q).to_have_attribute('aria-expanded','false');expect(panel.get_by_role('option')).to_have_count(0)
  assert external==[] and not errors,(external,errors);a.close();other.close();print(f'PASS {w} exact native private saved-link header matches, keyboard selected media route, fresh revision not cached, separate owner and revoked deny, no provider traffic',flush=True)
 b.close()
