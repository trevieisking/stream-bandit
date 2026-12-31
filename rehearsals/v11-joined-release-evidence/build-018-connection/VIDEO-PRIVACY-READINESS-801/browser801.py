from playwright.sync_api import sync_playwright,expect
from pathlib import Path
from urllib.parse import urlsplit
from copy import deepcopy
import json
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';U=O+'/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html';P='https://xzxqfrvqdgkzwujbkdbk.supabase.co'
id='00000000-0000-4000-8000-000000000111'; rev='2026-12-31T10:00:00.123456+00:00'
item=dict(id=id,title='Fictional owned video',description='Private description',year='2026',genres=['Drama'],visibilityIntent='private',state='saved',duration=20,cover=None,ageRating='PG',createdAt='2026-12-31T09:00:00Z',revision=rev,director='',cast='')
rights=dict(id=id,title=item['title'],intent='private',state='declared',revision=1,sourceVersion='a'*64)
privacy=dict(ok=True,id=id,videoRevision=rev,revision=2,audience='private',needsReview=False,actualAudience='private',actualComments=False,actualShare=False,actualEmbed=False,changed=False,comments=True,share=True,embed=False)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in (320,390,1366):
  c=b.new_context(viewport={'width':width,'height':900},service_workers='block');c.add_init_script("if(window.top===window&&!sessionStorage.getItem('sb-v11-build018-tab-session-v1'))sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  pg=c.new_page();errors=[];outside=[];calls=[];mode='ok';pending=[];counter={'rights':0,'private':0,'permissions':0};pg.on('pageerror',lambda e:errors.append(str(e)))
  def route(r):
   q=r.request;u=urlsplit(q.url)
   if q.url==U and q.is_navigation_request():r.fulfill(status=200,path='media801.fixture.html',headers={'content-type':'text/html','content-security-policy':Path('media801.fixture.csp').read_text()});return
   if q.method=='OPTIONS':r.fulfill(status=204,headers={'access-control-allow-origin':O,'access-control-allow-headers':'apikey,authorization,content-type','access-control-allow-methods':'POST,GET,OPTIONS'},body='');return
   headers={'access-control-allow-origin':O,'access-control-allow-headers':'apikey,authorization,content-type'}
   if u.path.endswith('/sb-v11-browse-read'):r.fulfill(status=200,json={'ok':True,'movies':[]},headers=headers);return
   if u.path.endswith('/sb-v11-owner-upload'):
    v=q.post_data_json;act=v.get('action')
    if act=='check':r.fulfill(status=200,json={'ok':True,'ready':True},headers=headers);return
    if act=='list-private-cards':r.fulfill(status=200,json={'ok':True,'items':[item] if q.headers['authorization']=='Bearer a.b.c' else []},headers=headers);return
    if act=='read-private':
     calls.append(('detail',v));counter['private']+=1;assert v['id']==id
     d=deepcopy(item)
     if mode=='removed':d['state']='removed'
     if mode=='foreign':d['id']='00000000-0000-4000-8000-000000000222'
     if mode=='changed-detail' and counter['private']>=2:d['revision']='2026-12-31T10:00:00.123457+00:00'
     r.fulfill(status=200,json={'ok':True,'item':d},headers=headers);return
    if act in ('list','list-private-search-cards'):r.fulfill(status=200,json={'ok':True,'items':[item]},headers=headers);return
    raise AssertionError('unexpected uploader action '+str(v))
   if u.path.endswith('/sb-v11-saves'):r.fulfill(status=200,json={'ok':True,'saved':{'watchlist':[],'favourites':[],'likes':[]}},headers=headers);return
   if u.path=='/v11/api/video-rights-draft':
    v=q.post_data_json;assert v=={'action':'read'};counter['rights']+=1;d=deepcopy(rights)
    if mode=='changed-rights' and counter['rights']>=2:d['sourceVersion']='b'*64
    r.fulfill(status=200,json={'ok':True,'items':[d],'more':False});return
   if u.path=='/v11/api/private-upload-permissions':
    v=q.post_data_json;calls.append(('privacy',v));counter['permissions']+=1;assert v['id']==id and v['action']=='read' and set(v)=={'action','id','videoRevision'}
    if mode=='delay':pending.append(r);return
    if mode=='denied' or q.headers['authorization']!='Bearer a.b.c':r.fulfill(status=403,json={'ok':False});return
    d=deepcopy(privacy)
    if mode=='malformed':d['actualShare']=True
    if mode=='changed-privacy' and counter['permissions']>=2:d['revision']=3;d['share']=False
    if mode=='needs-review':d.update(needsReview=True,comments=False,share=False,embed=False)
    r.fulfill(status=200,json=d);return
   if not q.url.startswith(O+'/') and not q.url.startswith(P+'/'):outside.append(q.url)
   r.fulfill(status=404,json={'ok':False},headers=headers)
  c.route('**/*',route);pg.goto(U)
  button=pg.get_by_role('button',name='Check upload readiness for Fictional owned video',exact=True);expect(button).to_be_visible(timeout=18000)
  output=pg.locator('[data-private-readiness-output]')
  def start(new):
   nonlocal_dummy=None
   global mode
   mode=new
   for k in counter:counter[k]=0
   button.click()
  start('ok')
  expect(output.get_by_text('Current viewer access: Only me.',exact=False)).to_be_visible()
  expect(output.get_by_text('Requested after eligible publication: comments on, sharing on, embeds off.',exact=True)).to_be_visible()
  expect(output.get_by_text('Distribution declaration recorded for the current source.',exact=True)).to_be_visible()
  expect(output.get_by_text('These are saved requests, not release approval.',exact=False)).to_be_visible()
  assert counter['permissions']==2 and counter['private']==2 and counter['rights']==2,counter
  for new in ('removed','foreign','denied','malformed','changed-detail','changed-rights','changed-privacy'):
   start(new);expect(output.get_by_text('The exact current upload, declaration and privacy requests could not all be verified.',exact=False)).to_be_visible();expect(output.get_by_text('Current viewer access: Only me.',exact=False)).to_have_count(0)
  start('needs-review');expect(output.get_by_text('Video privacy requests need review',exact=False)).to_be_visible();expect(output.get_by_text('Requested after eligible publication:',exact=False)).to_have_count(0)
  start('ok');expect(output.get_by_text('Requested after eligible publication:',exact=False)).to_be_visible()
  pg.evaluate("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'d.e.f',until:Date.now()+600000}))");expect(output).not_to_be_visible(timeout=4000)
  assert not outside and not errors,(outside,errors)
  assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  print('PASS actual mounted readiness exact saved upload/rights/permissions twice, requested vs actual, stale/remove/foreign/denied/malformed/changed metadata/rights/permissions, session clear, no save/provider width',width,flush=True)
  c.close()
 b.close()
