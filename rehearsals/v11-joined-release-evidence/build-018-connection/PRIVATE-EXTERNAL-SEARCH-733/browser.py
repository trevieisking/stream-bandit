from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
from urllib.request import Request,urlopen
from urllib.error import HTTPError
import sys,json
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';project='https://xzxqfrvqdgkzwujbkdbk.supabase.co';base='/v11/connected/stream-bandit-';suffix='-v11.0.001-build-018-test.html';search=base+'search'+suffix;media=base+'media-library'+suffix;api='/v11/api/private-external-source-draft';relay='http://127.0.0.1:'+sys.argv[1];id='00000000-0000-4000-8000-000000000020';selected=media+'?savedLink='+id+'&revision=1'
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
    if host==O and ((q.method=='GET' and u.path in (search,media)) or u.path==api):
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
  a,ap=build('a.b.c');ap.goto(O+search);root=ap.locator('#content');expect(root.get_by_text('Private uploads, saved video links, genres and groups are included in these results.')).to_be_visible();q=root.get_by_role('searchbox');q.fill('quiet valley');link=root.get_by_role('link',name='Fictional river link');expect(link).to_be_visible();expect(root.get_by_text('Another creator link')).to_have_count(0);q.fill('youtube');expect(link).to_be_visible();root.get_by_role('button',name='Video links (1)').click();expect(link).to_have_attribute('href',selected.lstrip('/v11/connected/') if False else 'stream-bandit-media-library'+suffix+'?savedLink='+id+'&revision=1');link.click();panel=ap.locator('#v11ExternalDrafts');expect(panel.get_by_text('Selected saved video link found.',exact=False)).to_be_visible();exact=panel.locator('[data-selected-saved-link=true]');expect(exact.get_by_text('Fictional river link')).to_be_visible();expect(ap.locator('iframe')).to_have_count(0);assert ap.evaluate('document.activeElement.dataset.selectedSavedLink')=='true';assert external==[]
  ap.go_back();expect(root.get_by_role('button',name='Video links (1)')).to_have_attribute('aria-pressed','true');expect(link).to_be_visible();urlopen(relay+'/change').close();link.click();expect(panel.get_by_text('This selected saved link is no longer available or has changed.',exact=False)).to_be_visible();expect(exact).to_have_count(0);expect(panel.get_by_text('Changed private link',exact=True)).to_be_visible()
  other,bp=build('d.e.f');bp.goto(O+search);br=bp.locator('#content');expect(br.get_by_text('Private uploads, saved video links, genres and groups are included in these results.')).to_be_visible();expect(br.get_by_role('link',name='Another creator link')).to_be_visible();expect(br.get_by_role('link',name='Changed private link')).to_have_count(0);bp.goto(O+selected);foreignPanel=bp.locator('#v11ExternalDrafts');expect(foreignPanel.get_by_text('This selected saved link is no longer available or has changed.',exact=False)).to_be_visible();expect(foreignPanel.locator('[data-selected-saved-link=true]')).to_have_count(0);expect(foreignPanel.get_by_text('Changed private link')).to_have_count(0)
  ap.goto(O+search);expect(root.get_by_role('link',name='Changed private link')).to_be_visible();urlopen(relay+'/deny').close();ap.reload();expect(root.get_by_text('This account is not currently authorized.',exact=False)).to_be_visible();expect(root.get_by_role('link',name='Changed private link')).to_have_count(0);assert not external and not errors, (external,errors);a.close();other.close();print(f'PASS {w} exact native owner private link search and typed filter, selected fresh link focus, no auto provider load, Back preserves filter, stale revision and other account denied, revoked search denies, no provider traffic')
 b.close()
