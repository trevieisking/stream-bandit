from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
from urllib.request import Request,urlopen
from urllib.error import HTTPError
import sys,json
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';project='https://xzxqfrvqdgkzwujbkdbk.supabase.co';base='/v11/connected/stream-bandit-';suffix='-v11.0.001-build-018-test.html';library=base+'library'+suffix;relay='http://127.0.0.1:'+sys.argv[1]
ID=lambda n:'00000000-0000-4000-8000-'+str(n).zfill(12)
apis=['/v11/api/private-creator-genres','/v11/api/private-mixed-playlist-draft','/v11/api/private-creator-groups','/v11/api/private-external-source-draft','/v11/api/private-direct-source-draft']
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
    if host==O and ((q.method=='GET' and u.path.startswith(base) and u.path.endswith(suffix)) or u.path in apis):
     request=Request(relay+u.path+('?' +u.query if u.query else ''),data=q.post_data_buffer,headers={'Authorization':q.headers.get('authorization','')},method=q.method)
     try:
      with urlopen(request,timeout=30) as x:r.fulfill(status=x.status,body=x.read(),headers={k:v for k,v in x.headers.items() if k.lower() not in ['connection','transfer-encoding','date','server','content-length']})
     except HTTPError as e:r.fulfill(status=e.code,body=e.read(),content_type='application/json')
     return
    if u.path.endswith('/sb-v11-library-read'):return send({'ok':True,'items':[],'next':None})
    if u.path.endswith('/sb-v11-browse-read'):return send({'ok':True,'movies':[],'genres':[],'channels':[],'playlists':[],'collections':[]})
    if u.path.endswith('/sb-v11-owner-upload'):return send({'ok':True,'items':[],'ready':True})
    if u.path.endswith('/sb-v11-saves') or u.path.endswith('/sb-v11-saved-lists'):return send({'ok':True,'saved':{'watchlist':[],'favourites':[],'likes':[]}})
    if u.path=='/v11/api/accessibility-preferences':return send({'ok':True,'revision':2,'preferences':{'font':100,'contrast':0,'motion':False,'sound':100}})
    return send({'ok':False},404)
   ctx.route('**/*',route);return ctx,pg
  a,ap=build('a.b.c');ap.goto(O+library);q=ap.get_by_role('combobox',name='Search Stream Bandit',exact=True);panel=ap.locator('.v11-live-quick')
  for kind,num,query in [('genre',22,'fictional private genre'),('playlist',23,'fictional private playlist'),('channel',20,'rare channel'),('collection',21,'rare collection')]:
   q.fill(query);hit=panel.get_by_role('option',name='Fictional private '+kind+' Private '+kind);expect(hit).to_be_visible()
   href=('stream-bandit-library'+suffix+'?genre=%40private-genre%3A'+ID(num)) if kind=='genre' else ('stream-bandit-'+kind+'s'+suffix+(' ?privateDraft=' if kind=='playlist' else '?privateGroup=').strip()+ID(num))
   expect(hit).to_have_attribute('href',href);expect(panel.get_by_text('Separate '+kind)).to_have_count(0)
  q.fill('fictional private genre');panel.get_by_role('option',name='Fictional private genre Private genre').click();expect(ap.get_by_role('combobox',name='Genre',exact=True)).to_have_value('@private-genre:'+ID(22))
  ap.goto(O+library);q=ap.get_by_role('combobox',name='Search Stream Bandit',exact=True);q.fill('fictional private playlist');panel.get_by_role('option',name='Fictional private playlist Private playlist').click();expect(ap.locator('#mixedPlaylistStatus')).to_contain_text('Returned to your saved private playlist.')
  ap.goto(O+library);q=ap.get_by_role('combobox',name='Search Stream Bandit',exact=True);q.fill('rare collection');panel.get_by_role('option',name='Fictional private collection Private collection').click();expect(ap.locator('#v11DraftGroupOrderedTitles').get_by_role('heading',name='Fictional private collection · titles in saved order')).to_be_visible()
  ap.goto(O+library);q=ap.get_by_role('combobox',name='Search Stream Bandit',exact=True)
  q.fill('rare channel');hit=panel.get_by_role('option',name='Fictional private channel Private channel');expect(hit).to_be_visible();q.press('ArrowDown');expect(hit).to_have_attribute('aria-selected','true');q.press('Enter');expect(ap.locator('#v11DraftGroupOrderedTitles').get_by_role('heading',name='Fictional private channel · titles in saved order')).to_be_visible()
  ap.goto(O+library);q=ap.get_by_role('combobox',name='Search Stream Bandit',exact=True);q.fill('rare channel');expect(hit).to_be_visible();urlopen(relay+'/change').close();q.fill('renamed private');expect(panel.get_by_role('option',name='Renamed private channel Private channel')).to_be_visible();expect(hit).to_have_count(0)
  urlopen(relay+'/remove').close();panel.get_by_role('option',name='Renamed private channel Private channel').click();expect(ap.locator('#v11DraftGroupStatus')).to_contain_text('That private channel is no longer available');expect(ap.locator('#v11DraftGroupOrderedTitles').get_by_role('heading')).to_have_count(0)
  ap.goto(O+library);q=ap.get_by_role('combobox',name='Search Stream Bandit',exact=True);q.fill('quiet valley');expect(panel.get_by_role('option',name='Fictional river link Saved video link · YouTube')).to_be_visible()
  other,bp=build('d.e.f');bp.goto(O+library);bq=bp.get_by_role('combobox',name='Search Stream Bandit',exact=True);bq.fill('fictional private');bpnl=bp.locator('.v11-live-quick');expect(bpnl.get_by_text('No quick matches. Try Global Search.')).to_be_visible();bq.fill('separate playlist');expect(bpnl.get_by_role('option',name='Separate playlist Private playlist')).to_be_visible()
  urlopen(relay+'/deny').close();q.fill('rare collection');expect(q).to_have_attribute('aria-expanded','false');expect(panel.get_by_role('option')).to_have_count(0)
  assert external==[] and not errors,(external,errors);assert ap.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  loads=json.loads(urlopen(relay+'/stats').read());assert all(x[2].get('p_action') in ('read','list',None) for x in loads)
  a.close();other.close();print(f'PASS {w}: all private directory types, existing exact selected channel, rename fresh, removed source denied, other account and revoked deny, saved-link retained, no provider traffic or mutation',flush=True)
 b.close()
