from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json,copy
root=Path(__file__).parent;origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html';url=origin+path
def uid(n):return n*8+'-'+n*4+'-4111-8111-'+n*12
def item(i,title,state):return {'id':uid(i),'title':title,'description':'Fictional test','year':'2026','genres':[],'state':state,'duration':6,'visibilityIntent':'private','revision':'2026-12-24T12:00:00.000Z','director':'','cast':'','ageRating':'','cover':None,'createdAt':'2026-12-24T12:00:00.000Z'}
S=item('1','Saved garden','saved');T=item('2','Saved night','saved');P=item('3','Processing garden','pending');R=item('4','Removed garden','removed')
def movie(i,title):return {'id':uid(i),'title':title,'description':'Fictional published','year':'2026','genres':[],'duration':6,'rating':'','artwork':None,'createdAt':'2026-12-24T12:00:00Z','tags':[]}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for W in [320,390,1366]:
  ctx=b.new_context(viewport={'width':W,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page();errors=[];calls=[]
  def route(r):
   q=r.request;u=urlsplit(q.url)
   if q.url.startswith(origin+path):r.fulfill(status=200,headers=json.loads((root/'headers.json').read_text()),body=(root/'upload.html').read_text());return
   if q.method=='OPTIONS':
    r.fulfill(status=204,headers={'access-control-allow-origin':origin,'access-control-allow-methods':'POST, GET, OPTIONS','access-control-allow-headers':'authorization,apikey,content-type'});return
   hdr={'access-control-allow-origin':origin};d=q.post_data_json if q.post_data else None
   if u.path.endswith('sb-v11-browse-read'):r.fulfill(status=200,headers=hdr,json={'ok':True,'movies':[movie('5','Published independent'),movie('1','Shadow duplicate')]});return
   if u.path.endswith('sb-v11-owner-upload'):
    assert q.all_headers()['authorization']=='Bearer a.b.c';calls.append(copy.deepcopy(d));a=d['action']
    if a=='check':r.fulfill(status=200,headers=hdr,json={'ok':True,'ready':True});return
    if a=='list-private-cards':r.fulfill(status=200,headers=hdr,json={'ok':True,'items':[S,T,P,R]});return
    if a=='read-private':
     itemx=next(x for x in [S,T,P,R] if x['id']==d['id']);r.fulfill(status=200,headers=hdr,json={'ok':True,'item':itemx});return
    if a=='status':
     assert d['id']==P['id'];r.fulfill(status=200,headers=hdr,json={'ok':True,'state':'processing','item':P});return
   if u.path.endswith('sb-v11-saves'):r.fulfill(status=200,headers=hdr,json={'ok':True,'saved':{'watchlist':[],'favourites':[],'likes':[]}});return
   if u.path=='/v11/api/accessibility-preferences':r.fulfill(status=200,json={'ok':True,'revision':2,'preferences':{'font':100,'contrast':0,'motion':False,'sound':100}});return
   if 'group-membership' in u.path or 'private-group-drafts' in u.path:r.fulfill(status=200,json={'ok':True,'revision':0,'groups':[],'choices':[]});return
   if 'private-upload-group-append' in u.path or 'private-upload-playlist-append' in u.path or 'private-upload-genre-append' in u.path:r.fulfill(status=200,json={'ok':True,'movieId':S['id'],'groups':[]});return
   if u.path=='/favicon.ico':r.fulfill(status=204);return
   r.fulfill(status=403,headers=hdr,json={'ok':False})
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url)
  summary=page.locator('#privateUploadFilterSummary');expect(summary).to_contain_text('4 of 4 private uploads');expect(page.get_by_text('Saved garden',exact=True)).to_be_visible();expect(page.get_by_text('Processing garden',exact=True)).to_be_visible();expect(page.get_by_text('Published independent',exact=True)).to_be_visible();expect(page.get_by_text('Shadow duplicate',exact=True)).to_have_count(0)
  def open_filter():
   page.locator('#openPrivateUploadFilter').click();dlg=page.get_by_role('dialog',name='Filter private uploads');expect(dlg).to_be_visible();assert dlg.evaluate('(x)=>x.getBoundingClientRect().width>=innerWidth-16 && x.getBoundingClientRect().height>=innerHeight-16');return dlg
  def apply(d):d.get_by_role('button',name='Apply filters').click();expect(d).not_to_be_visible()
  d=open_filter();d.get_by_label('Upload title').fill('garden');d.get_by_label('Upload status').select_option('saved');apply(d);expect(summary).to_contain_text('1 of 4');expect(page.get_by_text('Saved garden',exact=True)).to_be_visible();expect(page.get_by_text('Saved night',exact=True)).to_have_count(0);expect(page.get_by_text('Processing garden',exact=True)).to_have_count(0);expect(page.get_by_text('Published independent',exact=True)).to_be_visible();expect(page.get_by_text('Shadow duplicate',exact=True)).to_have_count(0)
  d=open_filter();d.get_by_label('Upload status').select_option('removed');d.get_by_role('button',name='Cancel').click();expect(page.get_by_text('Saved garden',exact=True)).to_be_visible()
  d=open_filter();d.get_by_label('Upload status').select_option('pending');apply(d);expect(page.get_by_text('Processing garden',exact=True)).to_be_visible();expect(page.get_by_text('Saved garden',exact=True)).to_have_count(0);expect(page.get_by_text('Shadow duplicate',exact=True)).to_have_count(0)
  assert [x['action'] for x in calls]==['check','list-private-cards']
  card=page.locator('section.panel').filter(has_text='Processing garden')
  # Exact pending action, no upload creation.
  page.get_by_role('button',name='Check processing',exact=True).last.click();expect(page.get_by_text('Mux is encoding your video.',exact=False)).to_be_visible();assert [x['id'] for x in calls if x['action']=='status']==[P['id']]
  d=open_filter();d.get_by_label('Upload status').select_option('removed');apply(d);expect(page.get_by_text('Removed garden',exact=True)).to_be_visible();page.get_by_role('button',name='Restore…',exact=True).click();editor=page.get_by_role('dialog',name='Manage private upload');expect(editor.get_by_role('heading',name='Restore private upload')).to_be_visible();expect(editor.get_by_text('Removed garden',exact=True)).to_be_visible();editor.get_by_role('button',name='Close',exact=True).click();expect(editor).not_to_be_visible()
  d=open_filter();d.get_by_label('Upload title').fill('no match');apply(d);expect(summary).to_contain_text('No private uploads match');expect(page.get_by_text('Published independent',exact=True)).to_be_visible();page.locator('#clearPrivateUploadFilter').click();expect(summary).to_contain_text('4 of 4')
  expect(page.get_by_text('Saved garden',exact=True)).to_be_visible();page.locator('.card').filter(has_text='Saved garden').get_by_role('button',name='Edit details or cover for Saved garden',exact=True).click();expect(editor.get_by_role('heading',name='Edit private upload')).to_be_visible();editor.get_by_role('button',name='Close',exact=True).click()
  d=open_filter();page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(d).to_have_count(0,timeout=3000);expect(summary).to_have_count(0);assert all(x['action'] in ['check','list-private-cards','status','read-private'] for x in calls);assert not errors,errors
  print('PASS',W,'saved/pending/removed title state filter, published de-dup, cancel/clear, exact status/restore/edit, no mutation, signout',flush=True);ctx.close()
 b.close()
