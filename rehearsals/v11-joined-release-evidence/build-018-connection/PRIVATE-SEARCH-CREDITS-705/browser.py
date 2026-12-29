from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
from urllib.request import Request,urlopen
from urllib.error import HTTPError
import json,sys
files_root=Path(__file__).parent;o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';project='https://xzxqfrvqdgkzwujbkdbk.supabase.co';path='/v11/connected/stream-bandit-search-v11.0.001-build-018-test.html';relay='http://127.0.0.1:'+sys.argv[1]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for w in (320,390,1366):
  errors=[]
  def build(token):
   ctx=browser.new_context(viewport={'width':w,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:"+json.dumps(token)+",until:Date.now()+600000}));")
   page=ctx.new_page()
   def route(r):
    q=r.request;u=urlsplit(q.url);host=f'{u.scheme}://{u.netloc}'
    if host not in [o,project]:r.abort();return
    if host==o and u.path==path:r.fulfill(status=200,headers=json.loads((files_root/'headers.json').read_text()),body=(files_root/'search.html').read_text());return
    cors={'access-control-allow-origin':o,'access-control-allow-methods':'POST,GET,OPTIONS','access-control-allow-headers':'apikey,authorization,content-type'}
    if q.method=='OPTIONS':r.fulfill(status=204,headers=cors,body='');return
    def fulfill(v):r.fulfill(status=200,headers=cors,json=v)
    if u.path.endswith('/sb-v11-browse-read'):fulfill({'ok':True,'movies':[],'genres':[],'channels':[],'playlists':[],'collections':[]});return
    if u.path.endswith('/sb-v11-saves'):fulfill({'ok':True,'saved':{'watchlist':[],'favourites':[],'likes':[]}});return
    if u.path.endswith('/sb-v11-owner-upload'):
     req=Request(relay+'/edge',data=q.post_data_buffer,headers={'Authorization':q.headers.get('authorization','')},method='POST')
     try:
      with urlopen(req,timeout=20) as x:r.fulfill(status=x.status,body=x.read(),content_type='application/json',headers=cors)
     except HTTPError as e:r.fulfill(status=e.code,body=e.read(),content_type='application/json',headers=cors)
     return
    if u.path=='/v11/api/private-creator-genres':fulfill({'ok':True,'genres':[]});return
    if u.path=='/v11/api/private-mixed-playlist-draft':fulfill({'ok':True,'drafts':[]});return
    if u.path=='/v11/api/private-creator-groups':fulfill({'ok':True,'groups':[]});return
    if u.path=='/v11/api/accessibility-preferences':fulfill({'ok':True,'revision':2,'preferences':{'font':100,'contrast':0,'motion':False,'sound':100}});return
    r.fulfill(status=404,headers=cors,json={'ok':False})
   ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(o+path);return ctx,page
  urlopen(relay+'/reset').close();a,ap=build('fixture.owner.a');root=ap.locator('#content');expect(root.get_by_text('Private uploads, genres and groups are included in these results.')).to_be_visible();q=root.get_by_role('searchbox');q.fill('Director Fiction');expect(root.get_by_text('Private Film Fixture',exact=True)).to_be_visible();q.fill('actor example');expect(root.get_by_text('Private Film Fixture',exact=True)).to_be_visible();q.fill('PG');expect(root.get_by_text('Private Film Fixture',exact=True)).to_be_visible();q.fill('Other Director');expect(root.get_by_text('Private Film Fixture',exact=True)).to_have_count(0);q.fill('Actor Example');expect(root.get_by_text('Private Film Fixture',exact=True)).to_be_visible();assert any('source=owner-upload' in x for x in root.locator('a').evaluate_all('(xs)=>xs.map(x=>x.href)'));a.close()
  b,bp=build('fixture.owner.b');root=bp.locator('#content');expect(root.get_by_text('Private uploads, genres and groups are included in these results.')).to_be_visible();q=root.get_by_role('searchbox');q.fill('Director Fiction');expect(root.get_by_text('Private Film Fixture',exact=True)).to_have_count(0);q.fill('Other Director');expect(root.get_by_text('Separate Owner Film',exact=True)).to_be_visible();urlopen(relay+'/deny').close();bp.reload();expect(root.get_by_text('This account is not currently authorized. Open Library to sign in again.')).to_be_visible();expect(root.get_by_text('Separate Owner Film',exact=True)).to_have_count(0);assert not errors,errors;b.close();print('PASS',w,'actual private Search + real tested owner endpoint; director, cast, rating, private source link; separate owner, revoked scrub, no Mux or writes',flush=True)
 browser.close()
