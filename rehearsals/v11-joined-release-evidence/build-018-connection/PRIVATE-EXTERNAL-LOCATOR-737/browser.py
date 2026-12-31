from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
from urllib.request import Request,urlopen
from urllib.error import HTTPError
import sys,json
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';project='https://xzxqfrvqdgkzwujbkdbk.supabase.co';base='/v11/connected/stream-bandit-';suffix='-v11.0.001-build-018-test.html';media=base+'media-library'+suffix;api='/v11/api/private-external-source-draft';relay='http://127.0.0.1:'+sys.argv[1];id='00000000-0000-4000-8000-000000000020';selected=media+'?savedLink='+id+'&revision=1'
expect.set_options(timeout=15000)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for w in [320,390,1366]:
  urlopen(relay+'/reset').close();errors=[];external=[];actions=[]
  def build(token):
   ctx=b.new_context(viewport={'width':w,'height':900},service_workers='block');ctx.grant_permissions(['clipboard-read','clipboard-write'],origin=O);ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:"+json.dumps(token)+",until:Date.now()+600000}));");pg=ctx.new_page();pg.on('pageerror',lambda e:errors.append(str(e)))
   def route(r):
    q=r.request;u=urlsplit(q.url);host=f'{u.scheme}://{u.netloc}';cors={'access-control-allow-origin':O,'access-control-allow-methods':'POST,GET,OPTIONS','access-control-allow-headers':'apikey,authorization,content-type'}
    def send(v,status=200):r.fulfill(status=status,json=v,headers=cors)
    if host not in (O,project):external.append(q.url);r.abort();return
    if q.method=='OPTIONS':r.fulfill(status=204,headers=cors,body='');return
    if host==O and ((q.method=='GET' and u.path==media) or u.path==api):
     if u.path==api:actions.append(q.post_data_json)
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
  a,pg=build('a.b.c');pg.goto(O+media);panel=pg.locator('#v11ExternalDrafts');expect(panel).to_be_visible();panel.get_by_role('button',name='Show saved links').click();row=panel.locator('article').filter(has_text='Fictional river link');expect(row).to_be_visible();row.get_by_role('button',name='Copy private link').click()
  d=pg.get_by_role('dialog',name='Copy private saved video link');expect(d).to_be_visible();assert d.bounding_box()['width']>=w-1;field=d.get_by_label('Private Stream Bandit link');expect(field).to_have_value(O+selected);d.get_by_role('button',name='Copy private link').click();expect(d.get_by_text('Private link copied. No access has been granted.')).to_be_visible();assert pg.evaluate('navigator.clipboard.readText()')==O+selected;d.get_by_role('button',name='Close',exact=True).click();expect(d).to_be_hidden()
  pg.goto(O+selected);expect(panel.locator('[data-selected-saved-link=true]').get_by_role('heading',name='Fictional river link')).to_be_visible();expect(pg.locator('iframe')).to_have_count(0)
  row=panel.locator('[data-selected-saved-link=true]');row.get_by_role('button',name='Copy private link').click();expect(field).to_have_value(O+selected);urlopen(relay+'/change').close();d.get_by_role('button',name='Copy private link').click();expect(field).to_have_value('');expect(d.get_by_text('This saved link changed or is no longer available.',exact=False)).to_be_visible();d.get_by_role('button',name='Close',exact=True).click()
  pg.goto(O+selected);expect(panel.get_by_text('This selected saved link is no longer available or has changed.',exact=False)).to_be_visible();expect(panel.locator('[data-selected-saved-link=true]')).to_have_count(0);expect(panel.get_by_role('heading',name='Changed private link')).to_be_visible()
  other,bp=build('d.e.f');bp.goto(O+selected);bpnl=bp.locator('#v11ExternalDrafts');expect(bpnl.get_by_text('This selected saved link is no longer available or has changed.',exact=False)).to_be_visible();expect(bpnl.get_by_text('Changed private link')).to_have_count(0);expect(bpnl.locator('[data-selected-saved-link=true]')).to_have_count(0);other.close()
  pg.goto(O+selected.replace('revision=1','revision=2'));row=panel.locator('[data-selected-saved-link=true]');expect(row).to_be_visible();row.get_by_role('button',name='Copy private link').click();expect(field).to_have_value(O+selected.replace('revision=1','revision=2'));urlopen(relay+'/deny').close();d.get_by_role('button',name='Copy private link').click();expect(field).to_have_value('');expect(d.get_by_text('This saved link changed or is no longer available.',exact=False)).to_be_visible()
  assert external==[] and not errors,(external,errors);assert all(x.get('action')=='list' for x in actions),actions
  a.close();print(f'PASS {w}: native owner saved link private copy, exact selected locator, fresh stale/revoked denial, separate owner, no writes/provider traffic',flush=True)
 b.close()
