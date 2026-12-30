from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
from urllib.request import Request,urlopen
from urllib.error import HTTPError
import sys,json
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';project='https://xzxqfrvqdgkzwujbkdbk.supabase.co';base='/v11/connected/stream-bandit-';suffix='-v11.0.001-build-018-test.html';library=base+'library'+suffix;relay='http://127.0.0.1:'+sys.argv[1]
ID=lambda n:'00000000-0000-4000-8000-'+str(n).zfill(12)
apis=['/v11/api/private-creator-genres'];genres=base+'genres'+suffix;loc=O+library+'?genre=%40private-genre%3A'+ID(22)
expect.set_options(timeout=15000)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for w in [320,390,1366]:
  urlopen(relay+'/reset').close();errors=[];external=[]
  def build(token):
   ctx=b.new_context(viewport={'width':w,'height':900},service_workers='block');ctx.grant_permissions(['clipboard-read','clipboard-write'],origin=O);ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:"+json.dumps(token)+",until:Date.now()+600000}));");pg=ctx.new_page();pg.on('pageerror',lambda e:errors.append(str(e)))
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
  a,ap=build('a.b.c');ap.goto(O+genres);ap.get_by_role('button',name='Show my custom genres').click()
  share=ap.get_by_role('button',name='Share private genre Fictional private genre');expect(share).to_be_visible();share.click()
  d=ap.get_by_role('dialog',name='Copy private genre link');field=d.get_by_role('textbox',name='Private Library link');expect(d).to_be_visible();expect(field).to_have_value(loc)
  d.get_by_role('button',name='Copy private link').click();expect(d.get_by_text('Private link copied.')).to_be_visible();assert ap.evaluate('navigator.clipboard.readText()')==loc
  assert ap.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  d.get_by_role('button',name='Done').click();ap.goto(loc);expect(ap.get_by_role('combobox',name='Genre',exact=True)).to_have_value('@private-genre:'+ID(22));expect(ap.get_by_text('Fictional private genre · 0 matching loaded titles',exact=False)).to_be_visible()
  other,bp=build('d.e.f');bp.goto(loc);expect(bp.get_by_text('This private genre could not be verified.',exact=False).first).to_be_visible();expect(bp.get_by_text('Fictional private genre · 0 matching loaded titles',exact=False)).to_have_count(0);other.close()
  ap.goto(O+genres);ap.get_by_role('button',name='Show my custom genres').click();share.click();expect(field).to_have_value(loc);urlopen(relay+'/change').close();d.get_by_role('button',name='Copy private link').click();expect(field).to_have_value('');expect(d.get_by_text('Could not verify this genre.',exact=False)).to_be_visible();d.get_by_role('button',name='Done').click()
  ap.get_by_role('button',name='Show my custom genres').click();ap.get_by_role('button',name='Share private genre Renamed private genre').click();expect(field).to_have_value(loc);urlopen(relay+'/deny').close();d.get_by_role('button',name='Copy private link').click();expect(field).to_have_value('');expect(d.get_by_text('Could not verify this genre.',exact=False)).to_be_visible()
  assert external==[] and not errors,(external,errors);assert all(x[2]=='read' for x in json.loads(urlopen(relay+'/stats').read()))
  a.close();print(f'PASS {w}: native verified genre locator, clipboard, reopen exact owner filter, foreign denial, stale/revoked clear, no write/provider traffic',flush=True)
 b.close()
