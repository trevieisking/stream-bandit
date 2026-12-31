from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json
root=Path(__file__).parent;o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site'
fixture=json.loads((root/'native-browser-responses.json').read_text())
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for w in (320,390,1366):
  ctx=b.new_context(viewport={'width':w,'height':900},service_workers='block')
  ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page();errors=[];calls=[];mode={'denied':False,'stale':False,'count':2}
  def route(r):
   q=r.request;u=urlsplit(q.url)
   if f'{u.scheme}://{u.netloc}'!=o:r.abort();return
   for n in ['studio','settings']:
    if u.path==f'/v11/connected/stream-bandit-{n}-v11.0.001-build-018-test.html':
     r.fulfill(status=200,headers=json.loads((root/(n+'.json')).read_text()),body=(root/(n+'.html')).read_text());return
   if u.path=='/v11/api/accessibility-preferences':r.fulfill(status=200,json={'ok':True,'revision':2,'preferences':{'font':128,'contrast':2,'motion':True,'sound':100}});return
   if u.path.endswith('/private-studio-sites') and q.post_data_json['action']=='read':r.fulfill(status=200,json=fixture['record']);return
   if u.path.endswith('/studio-release-candidates'):
    v=q.post_data_json
    if v['action'] in ['list','capture']:r.fulfill(status=200,json=fixture['list']);return
    data=fixture['byCopy'].get(v.get('id'),{}).get(v['action'])
    if data:r.fulfill(status=200,json=data);return
   if u.path=='/v11/api/studio-policy-readiness':
    v=q.post_data_json;assert v['action']=='read';assert q.all_headers()['authorization']=='Bearer a.b.c'
    if mode['denied']:r.fulfill(status=403,json={'ok':False});return
    keys=['terms','privacy','cookies','copyright','refunds','community','contact'];r.fulfill(status=200,json={'ok':True,'siteId':v['siteId'],'revision':v['revision']-1 if mode['stale'] else v['revision'],'legalReviewRequired':True,'publishEnabled':False,'policies':[{'slug':k,'status':'draft' if i==0 else 'withdrawn' if i==1 else 'missing','revision':1 if i==0 else 2 if i==1 else 0} for i,k in enumerate(keys)]});return
   if u.path=='/v11/api/private-site-draft-impact-v2':
    v=q.post_data_json;calls.append((u.path,v));assert v['action']=='read'
    if mode['denied']:r.fulfill(status=403,json={'ok':False});return
    vals={k:0 for k in 'pages forms mediaBlocks groupLinks playlistLinks savedReleaseCopies memberRecords priceDrafts subscriptionDrafts memberPlanDrafts reviewerProposals reviewBindings contactReceipts formReceipts reviewReceipts'.split()}
    r.fulfill(status=200,json={'ok':True,'siteId':v['siteId'],'revision':v['revision']-1 if mode['stale'] else v['revision'],'removalEnabled':False,'addressPrepared':False,**vals,'websitePolicyDrafts':mode['count'],'invitationDrafts':1});return
   if u.path=='/v11/api/account-closure-impact-v2':
    v=q.post_data_json;calls.append((u.path,v));assert v=={'action':'read'}
    if mode['denied']:r.fulfill(status=403,json={'ok':False});return
    vals={k:0 for k in 'customGenres existingClosureRequests favourites legacyChannels legacyCollections legacyPlaylists likes ownMembershipRecords ownedMemberRecords privateContactReceipts privateFormReceipts privateGroups privatePlaylists privateReviewReceipts recordedArtworkObjects savedReleaseCopies siteRecords videoListings watchProgress watchlist'.split()}
    r.fulfill(status=200,json={'ok':True,**vals,'websitePolicyDrafts':2,'ownedInvitationDrafts':1,'invitationAccountReferences':1});return
   if u.path=='/favicon.ico':r.fulfill(status=204);return
   r.fulfill(status=403,json={'ok':False})
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(o+'/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html')
  page.get_by_role('button',name='Release preparation',exact=True).click();pane=page.locator('#studio-tool-release');pane.get_by_role('button',name='Review website draft removal',exact=True).click()
  overlay=page.get_by_role('dialog',name='Review website draft removal');expect(overlay.get_by_text('Website policy drafts: 2',exact=True)).to_be_visible();expect(overlay.get_by_text('Invitation drafts: 1',exact=True)).to_be_visible();expect(overlay.get_by_role('button',name='Remove website draft')).to_be_disabled()
  mode['count']=3;overlay.get_by_role('button',name='Refresh review').click();expect(overlay.get_by_text('Website policy drafts: 3',exact=True)).to_be_visible();mode['stale']=True;overlay.get_by_role('button',name='Refresh review').click();expect(overlay.get_by_text('No current counts available.',exact=False)).to_be_visible();expect(overlay.locator('#v11SiteImpactCounts li')).to_have_count(0);mode['stale']=False;overlay.get_by_role('button',name='Done').click()
  pane.get_by_role('button',name='Check saved website',exact=True).click();expect(pane.get_by_text('Website policies · Legal review required',exact=True)).to_be_visible();expect(pane.get_by_text('Terms of service: Saved private draft · revision 1')).to_be_visible();expect(pane.get_by_text('Privacy policy: Withdrawn draft · revision 2')).to_be_visible();expect(pane.get_by_text('Cookie policy: Not drafted')).to_be_visible();expect(pane.get_by_role('link',name='Review website policies in Creator Admin')).to_have_attribute('href','/v11/connected/stream-bandit-creator-admin-v11.0.001-build-018-test.html')
  mode['stale']=True;pane.get_by_role('button',name='Check saved website',exact=True).click();expect(pane.get_by_text('Current website policy inventory could not be verified.',exact=False)).to_be_visible();expect(pane.get_by_text('Terms of service: Saved private draft · revision 1')).to_have_count(0);mode['stale']=False
  page.goto(o+'/v11/connected/stream-bandit-settings-v11.0.001-build-018-test.html?tab=privacy');page.get_by_role('button',name='Review account closure impact').click();section=page.locator('#v11ClosureImpact');expect(section.get_by_text('Website policy drafts: 2',exact=True)).to_be_visible();expect(section.get_by_text('Owned invitation drafts: 1',exact=True)).to_be_visible();expect(section.get_by_text('Invitation references to this account (not sent invitations): 1',exact=True)).to_be_visible();expect(section.get_by_role('button',name='Close account')).to_be_disabled()
  mode['denied']=True;section.get_by_role('button',name='Review account closure impact').click();expect(section.get_by_text('No counts assumed',exact=False)).to_be_visible();expect(section.get_by_text('Website policy drafts: 2',exact=True)).to_have_count(0)
  assert not errors,errors;assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  print('PASS',w,'exact site and closure new aggregate counts, stale/denied clears, removal and closure locked, no mutation')
  ctx.close()
 b.close()
