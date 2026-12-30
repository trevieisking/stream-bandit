from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
from urllib.request import Request,urlopen
from urllib.error import HTTPError
import sys,json
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';P='https://xzxqfrvqdgkzwujbkdbk.supabase.co';base='/v11/connected/stream-bandit-';suffix='-v11.0.001-build-018-test.html';media=base+'media-library'+suffix;relay='http://127.0.0.1:'+sys.argv[1]
paths=['/v11/api/private-direct-source-draft','/v11/api/private-direct-group-assignment','/v11/api/private-direct-group-links','/v11/api/private-direct-mixed-order']
def uid(n):return '00000000-0000-4000-8000-'+str(n).zfill(12)
expect.set_options(timeout=12000)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w in [320,390,1366]:
  urlopen(relay+'/reset').close();errors=[];external=[]
  def build(token):
   c=b.new_context(viewport={'width':w,'height':900});c.add_init_script("if(window.top===window&&!sessionStorage.getItem('sb-v11-build018-tab-session-v1'))sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:"+json.dumps(token)+",until:Date.now()+600000}));")
   page=c.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
   def route(r):
    q=r.request;u=urlsplit(q.url);host=f'{u.scheme}://{u.netloc}';cors={'access-control-allow-origin':O,'access-control-allow-methods':'POST,GET,OPTIONS','access-control-allow-headers':'apikey,authorization,content-type'}
    def send(v,status=200):r.fulfill(status=status,json=v,headers=cors)
    if host not in [O,P]:external.append(q.url);r.abort();return
    if q.method=='OPTIONS':r.fulfill(status=204,headers=cors,body='');return
    if host==O and (q.method=='GET' and u.path.startswith(base) or u.path in paths):
     try:
      with urlopen(Request(relay+u.path+('?' +u.query if u.query else ''),data=q.post_data_buffer,headers={'Authorization':q.headers.get('authorization','')},method=q.method),timeout=30) as x:r.fulfill(status=x.status,body=x.read(),headers={k:v for k,v in x.headers.items() if k.lower() not in ['connection','transfer-encoding','date','server','content-length']})
     except HTTPError as e:r.fulfill(status=e.code,body=e.read(),content_type='application/json')
     return
    if u.path=='/v11/api/private-creator-groups':
     v=q.post_data_json;kind=v['kind'];g=uid(30 if kind=='channel' else 31);name='Own '+kind
     if v['action']=='read':return send({'ok':True,'groups':[{'id':g,'kind':kind,'name':name,'description':'','titleCount':1,'placementCount':0}] if token=='a.b.c' else []})
     if v['action']=='titles' and token=='a.b.c':return send({'ok':True,'kind':kind,'id':g,'name':name,'ordered':['99999999-9999-4999-8999-999999999999'],'titles':[{'id':'99999999-9999-4999-8999-999999999999','title':'Legacy untouched','year':'','privateUpload':False}]})
     return send({'ok':False},403)
    if u.path=='/v11/api/private-external-group-links':
     v=q.post_data_json;return send({'ok':True,'kind':v['kind'],'groupId':v['groupId'],'fingerprint':'a'*64,'items':[],'staleCount':0})
    if u.path.endswith('/sb-v11-library-read'):return send({'ok':True,'items':[],'next':None})
    if u.path.endswith('/sb-v11-browse-read'):return send({'ok':True,'movies':[],'genres':[],'channels':[],'playlists':[],'collections':[]})
    if u.path.endswith('/sb-v11-owner-upload'):return send({'ok':True,'items':[],'ready':True})
    if u.path.endswith('/sb-v11-saves') or u.path.endswith('/sb-v11-saved-lists'):return send({'ok':True,'saved':{'watchlist':[],'favourites':[],'likes':[]}})
    if u.path=='/v11/api/private-external-source-draft':return send({'ok':True,'drafts':[]})
    if u.path=='/v11/api/private-creator-genres':return send({'ok':True,'genres':[]})
    if u.path=='/v11/api/private-mixed-playlist-draft':
     v=q.post_data_json
     if v['action']=='choices':return send({'ok':True,'moreParents':False,'moreTitles':False,'parents':[],'drafts':[{'id':uid(32),'legacyId':None,'name':'Own playlist','revision':1,'parentAvailable':True,'placementCount':0}] if token=='a.b.c' else [],'titles':[]})
     if v['action']=='standalone-read' and token=='a.b.c':return send({'ok':True,'state':'private-draft','draftId':uid(32),'legacyId':None,'revision':1,'base':[],'ordered':['99999999-9999-4999-8999-999999999999']})
     return send({'ok':False},404)
    if u.path=='/v11/api/accessibility-preferences':return send({'ok':True,'revision':2,'preferences':{'font':100,'contrast':0,'motion':False,'sound':100}})
    return send({'ok':False},404)
   c.route('**/*',route);return c,page
  a,pg=build('a.b.c');pg.goto(O+media);panel=pg.locator('#v11DirectDrafts');expect(panel).to_be_visible();panel.get_by_role('button',name='Save direct video source').click();d=pg.get_by_role('dialog',name='Save direct video source');d.get_by_label('Direct HTTPS media URL').fill('https://media.example.com/fixture.mp4');d.get_by_label('Title',exact=True).fill('Private fixture');d.get_by_label('Description',exact=True).fill('Local synthetic reference');d.get_by_label('I have the right to save and use this link in Stream Bandit.').check();d.get_by_role('button',name='Save link').click();expect(d).to_have_count(0)
  panel.get_by_role('button',name='Add to groups').click();d=pg.get_by_role('dialog',name='Add direct video link to groups');expect(d).to_be_visible();assert d.bounding_box()['width']>=w-1
  expect(d.get_by_label('Own channel')).to_be_visible();expect(d.get_by_label('Foreign channel')).to_have_count(0)
  for name in ['Own channel','Own collection','Own playlist']:d.get_by_label(name).check()
  urlopen(relay+'/drop').close();d.get_by_role('button',name='Save group assignments').click();expect(d.get_by_role('button',name='Retry exact save')).to_be_enabled();d.get_by_role('button',name='Retry exact save').click();expect(d).to_have_count(0)
  pg.reload();panel.get_by_role('button',name='Show direct sources').click();panel.get_by_role('button',name='Add to groups').click();expect(d.get_by_label('Own channel')).to_be_checked();expect(d.get_by_label('Own collection')).to_be_checked();expect(d.get_by_label('Own playlist')).to_be_checked();d.get_by_role('button',name='Cancel').click()
  for kind,n in [('channel',30),('collection',31)]:
   pg.goto(O+base+kind+'s'+suffix+'?privateGroup='+uid(n));s=pg.locator('[data-private-direct-group-links]');expect(s.get_by_text('Private fixture',exact=True)).to_be_visible()
   mixed=pg.locator('[data-private-direct-mixed-order]');arrange=mixed.get_by_role('button',name='Arrange direct-inclusive order');expect(arrange).to_be_enabled();arrange.click();m=pg.get_by_role('dialog',name='Arrange direct-inclusive order');expect(m).to_be_visible();assert m.bounding_box()['width']>=w-1;expect(m.get_by_text('Legacy untouched · Video')).to_be_visible();expect(m.get_by_text('External fixture · YouTube')).to_be_visible();expect(m.get_by_text('Private fixture · MP4')).to_be_visible();m.get_by_role('button',name='Move Private fixture up').click();m.get_by_role('button',name='Move Private fixture up').click();m.get_by_role('button',name='Save direct-inclusive order').click();expect(m).to_have_count(0);expect(mixed.get_by_text('Saved private order · 3 titles.')).to_be_visible();expect(mixed.locator('ol > li').first).to_have_text('Private fixture · MP4');pg.reload();expect(mixed.get_by_text('Saved private order · 3 titles.')).to_be_visible();expect(mixed.locator('ol > li').first).to_have_text('Private fixture · MP4');mixed.get_by_role('button',name='Clear direct-inclusive order').click();m=pg.get_by_role('dialog',name='Clear direct-inclusive order');m.get_by_role('button',name='Confirm clear direct-inclusive order').click();expect(mixed.get_by_text('No direct-inclusive order saved.')).to_be_visible()
   s.get_by_role('button',name='Open saved direct link').click();expect(pg).to_have_url(__import__('re').compile('directLink=.*directRevision=1'));expect(panel.get_by_text('Private fixture',exact=True)).to_be_visible()
  pg.goto(O+base+'playlists'+suffix+'?privateDraft='+uid(32));s=pg.locator('[data-private-direct-group-links]');expect(s.get_by_text('Private fixture',exact=True)).to_be_visible()
  mixed=pg.locator('[data-private-direct-mixed-order]');arrange=mixed.get_by_role('button',name='Arrange direct-inclusive order');expect(arrange).to_be_enabled();arrange.click();m=pg.get_by_role('dialog',name='Arrange direct-inclusive order');expect(m).to_be_visible();assert m.bounding_box()['width']>=w-1;expect(m.get_by_text('Legacy untouched · Video')).to_be_visible();expect(m.get_by_text('External fixture · YouTube')).to_be_visible();expect(m.get_by_text('Private fixture · MP4')).to_be_visible();m.get_by_role('button',name='Move Private fixture up').click();m.get_by_role('button',name='Move Private fixture up').click();m.get_by_role('button',name='Save direct-inclusive order').click();expect(m).to_have_count(0);expect(mixed.get_by_text('Saved private order · 3 titles.')).to_be_visible();expect(mixed.locator('ol > li').first).to_have_text('Private fixture · MP4');pg.reload();expect(mixed.get_by_text('Saved private order · 3 titles.')).to_be_visible();expect(mixed.locator('ol > li').first).to_have_text('Private fixture · MP4');mixed.get_by_role('button',name='Clear direct-inclusive order').click();m=pg.get_by_role('dialog',name='Clear direct-inclusive order');m.get_by_role('button',name='Confirm clear direct-inclusive order').click();expect(mixed.get_by_text('No direct-inclusive order saved.')).to_be_visible()
  s.get_by_role('button',name='Open saved direct link').click();expect(pg).to_have_url(__import__('re').compile('directLink=.*directRevision=1'));expect(panel.get_by_text('Private fixture',exact=True)).to_be_visible()
  panel.get_by_role('button',name='Add to groups').click();d.get_by_label('Own channel').uncheck();d.get_by_role('button',name='Save group assignments').click();expect(d).to_have_count(0);pg.goto(O+base+'channels'+suffix+'?privateGroup='+uid(30));expect(pg.locator('[data-private-direct-group-links]').get_by_text('0 current private direct links.')).to_be_visible()
  z,zp=build('d.e.f');zp.goto(O+media);zp.locator('#v11DirectDrafts').get_by_role('button',name='Show direct sources').click();expect(zp.locator('#v11DirectDrafts').get_by_text('No saved video links yet.')).to_be_visible();z.close()
  assert not external,external;assert not errors,errors;a.close();print('PASS direct membership overlay lost response retry, exact native persisted three destinations, combined native/external/direct exact order save/reopen/clear on playlist/channel/collection, foreign/no provider; width '+str(w),flush=True)
 b.close()
