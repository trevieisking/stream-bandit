from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
from urllib.request import Request,urlopen
from urllib.error import HTTPError
import sys,json
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';project='https://xzxqfrvqdgkzwujbkdbk.supabase.co';base='/v11/connected/stream-bandit-';suffix='-v11.0.001-build-018-test.html';media=base+'media-library'+suffix;api='/v11/api/private-direct-source-draft';relay='http://127.0.0.1:'+sys.argv[1];id='00000000-0000-4000-8000-000000000020';selected=media+'?savedLink='+id+'&revision=1'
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
    if host not in (O,project):
     if q.url in ['https://media.example.com/folder/fixture.mp4','https://media.example.com/folder/fixture.webm','https://media.example.com/live/fixture.m3u8'] and q.is_navigation_request():
      h=q.all_headers();assert not any(k in h for k in ['referer','authorization','apikey','cookie']),h;external.append(q.url);r.fulfill(status=200,content_type='text/html',body='<html><body>Intercepted local direct link</body></html>');return
     external.append(q.url);r.abort();return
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
  a,pg=build('a.b.c');pg.goto(O+media);panel=pg.locator('#v11DirectDrafts');expect(panel).to_be_visible()
  add=panel.get_by_role('button',name='Save direct video source')
  def create(url,title,drop=False):
   add.click();d=pg.get_by_role('dialog',name='Save direct video source');expect(d).to_be_visible();assert d.bounding_box()['width']>=w-1
   d.get_by_label('Direct HTTPS media URL').fill(url);d.get_by_label('Title',exact=True).fill(title);d.get_by_label('Description',exact=True).fill('Fictional direct fixture');d.get_by_label('I have the right to save and use this link in Stream Bandit.').check()
   if drop:urlopen(relay+'/drop').close()
   d.get_by_role('button',name='Save link').click();return d
  d=create('https://media.example.com/folder/fixture.mp4?token=private','Invalid');expect(d.get_by_text('Use a canonical HTTPS',exact=False)).to_be_visible();d.get_by_role('button',name='Cancel').click();assert not external
  d=create('https://media.example.com/folder/fixture.mp4','Fictional MP4',True);expect(d.get_by_role('button',name='Retry exact save')).to_be_enabled();d.get_by_role('button',name='Retry exact save').click();expect(d).to_have_count(0);expect(panel.get_by_role('heading',name='Fictional MP4')).to_be_visible()
  d=create('https://media.example.com/folder/fixture.webm','Fictional WebM');expect(d).to_have_count(0)
  d=create('https://media.example.com/live/fixture.m3u8','Fictional HLS');expect(d).to_have_count(0);assert not external
  pg.reload();panel.get_by_role('button',name='Show direct sources').click();expect(panel.get_by_role('heading',name='Fictional HLS')).to_be_visible()
  row=panel.locator('article').filter(has_text='Fictional HLS');row.get_by_role('button',name='Open direct source').click();d=pg.get_by_role('dialog',name='Open private direct source');expect(d.get_by_role('button',name='Verify and prepare source link')).to_be_visible();d.get_by_role('button',name='Verify and prepare source link').click();link=d.get_by_role('link',name='Open source in new tab');expect(link).to_have_attribute('href','https://media.example.com/live/fixture.m3u8');expect(link).to_have_attribute('rel','noopener noreferrer');assert not external
  with pg.expect_popup() as popup:link.click()
  pop=popup.value;expect(pop.get_by_text('Intercepted local direct link')).to_be_visible();pop.close();assert external==['https://media.example.com/live/fixture.m3u8'];d.get_by_role('button',name='Cancel').click()
  mp=panel.locator('article').filter(has_text='Fictional MP4');mp.get_by_role('button',name='Open direct source').click();d=pg.get_by_role('dialog',name='Open private direct source');expect(d.get_by_role('button',name='Verify and prepare source link')).to_be_visible();urlopen(relay+'/change').close();d.get_by_role('button',name='Verify and prepare source link').click();expect(d.get_by_text('This source changed.',exact=False)).to_be_visible();expect(d.get_by_role('link',name='Open source in new tab')).to_have_count(0);d.get_by_role('button',name='Cancel').click()
  panel.get_by_role('button',name='Show direct sources').click();expect(panel.get_by_role('heading',name='Changed elsewhere')).to_be_visible()
  other,bp=build('d.e.f');bp.goto(O+media);bpnl=bp.locator('#v11DirectDrafts');expect(bpnl).to_be_visible();bpnl.get_by_role('button',name='Show direct sources').click();expect(bpnl.get_by_text('No saved video links yet.')).to_be_visible();expect(bpnl.get_by_text('Changed elsewhere')).to_have_count(0);other.close()
  row=panel.locator('article').filter(has_text='Fictional WebM');row.get_by_role('button',name='Edit direct link').click();d=pg.get_by_role('dialog',name='Edit direct video source');d.get_by_label('Title',exact=True).fill('Edited WebM');d.get_by_label('I have the right to save and use this link in Stream Bandit.').check();d.get_by_role('button',name='Save link').click();expect(d).to_have_count(0);expect(panel.get_by_role('heading',name='Edited WebM')).to_be_visible()
  row=panel.locator('article').filter(has_text='Edited WebM');row.get_by_role('button',name='Remove direct link').click();d=pg.get_by_role('dialog',name='Remove saved direct source?');d.get_by_role('button',name='Remove private link').click();expect(d).to_have_count(0);expect(panel.get_by_role('heading',name='Edited WebM')).to_have_count(0)
  assert not errors,errors;assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  a.close();print(f'PASS {w}: native private direct metadata and overlay, invalid token blocked, save retry, explicit no-referrer external HLS, stale deny, foreign deny, edit and remove, no real provider traffic',flush=True)
 b.close()
