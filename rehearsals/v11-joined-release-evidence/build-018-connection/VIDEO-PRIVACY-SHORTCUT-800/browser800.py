from playwright.sync_api import sync_playwright,expect
from pathlib import Path
from urllib.parse import urlsplit
import json
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';U=O+'/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html';P='https://xzxqfrvqdgkzwujbkdbk.supabase.co'
id='00000000-0000-4000-8000-000000000111'; rev='2026-12-31T10:00:00.123456+00:00'
item=dict(id=id,title='Fictional owned video',description='Private description',year='2026',genres=['Drama'],visibilityIntent='private',state='saved',duration=20,cover=None,ageRating='PG',createdAt='2026-12-31T09:00:00Z',revision=rev,director='',cast='')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in (320,390,1366):
  c=b.new_context(viewport={'width':width,'height':900},service_workers='block');c.add_init_script("if(window.top===window&&!sessionStorage.getItem('sb-v11-build018-tab-session-v1'))sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));");pg=c.new_page();errors=[];outside=[];calls=[];mode='ok';pending=[];last=None
  values=dict(revision=0,comments=False,share=False,embed=False);pg.on('pageerror',lambda e:errors.append(str(e)))
  def route(r):
   nonlocal_dummy=None
   q=r.request;u=urlsplit(q.url)
   if q.url==U and q.is_navigation_request():r.fulfill(status=200,path='media800.fixture.html',headers={'content-type':'text/html','content-security-policy':Path('media800.fixture.csp').read_text()});return
   if q.method=='OPTIONS':r.fulfill(status=204,headers={'access-control-allow-origin':O,'access-control-allow-headers':'apikey,authorization,content-type','access-control-allow-methods':'POST,GET,OPTIONS'},body='');return
   headers={'access-control-allow-origin':O,'access-control-allow-headers':'apikey,authorization,content-type'}
   if u.path.endswith('/sb-v11-browse-read'):r.fulfill(status=200,json={'ok':True,'movies':[]},headers=headers);return
   if u.path.endswith('/sb-v11-owner-upload'):
    v=q.post_data_json;act=v.get('action')
    if act=='check':r.fulfill(status=200,json={'ok':True,'ready':True},headers=headers);return
    if act=='list-private-cards':r.fulfill(status=200,json={'ok':True,'items':[item] if q.headers['authorization']=='Bearer a.b.c' else []},headers=headers);return
    if act=='read-private':r.fulfill(status=200,json={'ok':True,'item':{**item,'state':'removed'} if mode=='removed' else item},headers=headers);return
    if act in ('list','list-private-search-cards'):r.fulfill(status=200,json={'ok':True,'items':[item]},headers=headers);return
    raise AssertionError('unexpected uploader action '+str(v))
   if u.path.endswith('/sb-v11-saves'):r.fulfill(status=200,json={'ok':True,'saved':{'watchlist':[],'favourites':[],'likes':[]}},headers=headers);return
   if u.path=='/v11/api/private-upload-permissions':
    v=q.post_data_json;calls.append(v);assert v['id']==id and v['videoRevision']==rev;assert not 'download' in v
    if mode=='delay':pending.append(r);return
    if mode=='denied' or q.headers['authorization']!='Bearer a.b.c':r.fulfill(status=403,json={'ok':False});return
    changed=False
    if v['action']=='save':
     if v['expectedRevision']==values['revision']:values.update(revision=values['revision']+1,comments=v['comments'],share=v['share'],embed=v['embed']);changed=True
     elif v['expectedRevision']+1!=values['revision']:r.fulfill(status=409,json={'ok':False});return
     if mode=='lost':r.fulfill(status=503,json={'ok':False});return
    data=dict(ok=True,id=id,videoRevision=rev,audience='private',needsReview=False,actualAudience='private',actualComments=False,actualShare=False,actualEmbed=False,changed=changed,**values)
    if mode=='malformed':data['actualShare']=True
    r.fulfill(status=200,json=data);return
   if not q.url.startswith(O+'/') and not q.url.startswith(P+'/'):outside.append(q.url)
   r.fulfill(status=404,json={'ok':False},headers=headers)
  c.route('**/*',route);pg.goto(U);shortcut=pg.get_by_role('button',name='Privacy and permissions for Fictional owned video',exact=True);expect(shortcut).to_be_visible(timeout=15000);mode='removed';shortcut.click();expect(pg.get_by_text('Could not verify this saved private upload.',exact=False)).to_be_visible();expect(pg.get_by_role('dialog',name='Video privacy and permissions')).to_have_count(0);assert not calls;mode='ok';shortcut.click()
  pb=pg.get_by_role('button',name='Privacy and permissions',exact=True);d=pg.get_by_role('dialog',name='Video privacy and permissions');expect(d).to_be_visible();save=d.get_by_role('button',name='Save requested permissions')
  expect(save).to_be_enabled(timeout=12000);assert len(calls)==1 and calls[0]['action']=='read'
  expect(d.get_by_text('Current access: Only me. Audience planned: Private. Change audience in Edit details.',exact=True)).to_be_visible();expect(d.get_by_text('Downloads: unavailable.',exact=False)).to_be_visible()
  comments=d.get_by_role('checkbox',name='Allow comments after eligible publication');share=d.get_by_role('checkbox',name='Allow shareable video links after eligible publication');embed=d.get_by_role('checkbox',name='Allow website embeds after eligible publication');expect(comments).not_to_be_checked();expect(share).not_to_be_checked();expect(embed).not_to_be_checked()
  comments.check();embed.check();save.click();expect(d).to_have_count(0);expect(pg.get_by_text('Requested permissions saved privately. Actual access unchanged.',exact=True)).to_be_visible();assert values==dict(revision=1,comments=True,share=False,embed=True)
  # Close the underlying unchanged edit overlay, then use the exact saved-upload receipt shortcut.
  editor=pg.get_by_role('dialog',name='Manage private upload');editor.get_by_role('button',name='Close',exact=True).click();expect(editor).not_to_be_visible();receipt=pg.get_by_role('button',name='Privacy and permissions for saved upload Fictional owned video',exact=True);expect(receipt).to_be_visible();receipt.click();expect(save).to_be_enabled();expect(comments).to_be_checked();expect(share).not_to_be_checked();expect(embed).to_be_checked();share.check();d.get_by_role('button',name='Cancel').click();expect(d).to_have_count(0);assert values['share']==False
  pb.click();expect(save).to_be_enabled();share.check();mode='lost';save.click();expect(d.get_by_text('Save not confirmed.',exact=False)).to_be_visible();assert values['share']==True;mode='ok';d.get_by_role('button',name='Retry exact save').click();expect(d).to_have_count(0);assert [x for x in calls if x['action']=='save'][-1]==[x for x in calls if x['action']=='save'][-2];assert values['revision']==2
  for mode in ('denied','malformed'):
   pb.click();expect(d.get_by_text('Could not verify the current video or settings.',exact=False)).to_be_visible();expect(save).to_be_disabled();d.get_by_role('button',name='Cancel').click();expect(d).to_have_count(0)
  mode='delay';pb.click();expect(d).to_be_visible();expect(d.get_by_text('Checking your exact saved video…')).to_be_visible();pg.evaluate("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'d.e.f',until:Date.now()+600000}))");expect(d).to_have_count(0,timeout=4000)
  for r in pending:
   try:r.fulfill(status=200,json={'ok':True,'id':id,'videoRevision':rev,'revision':2,'audience':'private','needsReview':False,'comments':True,'share':True,'embed':True,'actualAudience':'private','actualComments':False,'actualShare':False,'actualEmbed':False,'changed':False})
   except:pass
  assert d.count()==0 and not outside and not errors,(outside,errors);assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1');print('PASS uploaded video privacy owner scope, default and save/reopen, exact retry, cancel, stale/malformed/denied and session clear, no download/provider width',width,flush=True);c.close()
 b.close()
