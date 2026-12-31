from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json
root=Path(__file__).parent;origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-creator-admin-v11.0.001-build-018-test.html';site='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';headers=json.loads((root/'headers.json').read_text())
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for width in (320,390,1366):
  ctx=b.new_context(viewport={'width':width,'height':900},service_workers='block')
  ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page();errors=[];calls=[];unexpected=[];drafts={};mutations=[];policies={};policy_calls=[]
  def route(r):
   q=r.request;u=urlsplit(q.url)
   if f'{u.scheme}://{u.netloc}'!=origin:unexpected.append(q.url);r.abort();return
   if u.path==path:r.fulfill(status=200,headers=headers,body=(root/'members.html').read_text());return
   if u.path=='/v11/api/accessibility-preferences':r.fulfill(status=200,json={'ok':True,'revision':2,'preferences':{'font':128,'contrast':2,'motion':True,'sound':100}});return
   if u.path=='/v11/api/creator-members-draft':
    assert q.post_data_json['action']=='read';r.fulfill(status=200,json={'ok':True,'site':{'id':site,'title':'Fictional site'},'offset':0,'hasMore':False,'members':[]});return
   if u.path=='/v11/api/creator-invitation-preflight':
    v=q.post_data_json;calls.append(v);assert q.all_headers()['authorization']=='Bearer a.b.c' and v['siteId']==site and v['action']=='read'
    n=v['username']
    if n=='denied':r.fulfill(status=403,json={'ok':False});return
    r.fulfill(status=200,json={'ok':True,'siteId':site,'username':n,'eligible':n=='eligible','existingDraft':n=='existing','invitationEnabled':False});return
   if u.path=='/v11/api/creator-invitation-drafts':
    v=q.post_data_json;assert v['siteId']==site and q.all_headers()['authorization']=='Bearer a.b.c';action=v['action'];key='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'
    if action=='list':r.fulfill(status=200,json={'ok':True,'siteId':site,'action':'list','drafts':[dict(d,eligible=d['status']=='draft') for d in drafts.values()]});return
    mutations.append(v)
    if action=='save':
     assert v['username']=='eligible';drafts[key]={'id':key,'username':'eligible','status':'draft','revision':1,'updatedAt':'2026-12-26T21:00:00Z','invitationEnabled':False}
    elif action in ['withdraw','reopen']:
     assert v['confirmed'] and v['id']==key and v['revision']==drafts[key]['revision'];drafts[key]['status']='withdrawn' if action=='withdraw' else 'draft';drafts[key]['revision']+=1
    else:raise AssertionError(v)
    r.fulfill(status=200,json={'ok':True,'siteId':site,'action':action,'draft':drafts[key]});return
   if u.path=='/v11/api/creator-site-policy-drafts':
    v=q.post_data_json;assert v['siteId']==site and q.all_headers()['authorization']=='Bearer a.b.c';action=v['action']
    if action=='list':r.fulfill(status=200,json={'ok':True,'siteId':site,'action':'list','drafts':list(policies.values())});return
    policy_calls.append(v);slug=v['slug'];old=policies.get(slug)
    if action=='save':
     assert v['revision']==(old['revision'] if old else 0);policies[slug]={'slug':slug,'body':v['body'],'version':v['version'],'status':'draft','revision':v['revision']+1,'updatedAt':'2026-12-26T22:00:00Z','legalReviewRequired':True}
    elif action in ['withdraw','reopen']:
     assert v['confirmed'] and v['revision']==old['revision'];old['status']='withdrawn' if action=='withdraw' else 'draft';old['revision']+=1
    else:raise AssertionError(v)
    r.fulfill(status=200,json={'ok':True,'siteId':site,'action':action,'draft':policies[slug]});return
   if u.path=='/favicon.ico':r.fulfill(status=204);return
   unexpected.append(q.url);r.abort()
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(origin+path)
  open=page.locator('#invitationPreflightOpen');expect(open).to_be_enabled()
  def check(name):
   open.click();d=page.get_by_role('dialog',name='Check existing account');expect(d).to_be_visible();assert page.evaluate("document.querySelector('#invitationPreflightDialog').getBoundingClientRect().width>=innerWidth-26 && document.querySelector('#invitationPreflightDialog').getBoundingClientRect().height>=innerHeight-26")
   d.get_by_label('Existing username').fill(name);d.get_by_role('button',name='Check account',exact=True).click();return d
  d=check('a@example.invalid');expect(d.get_by_text('Enter the exact existing public username',exact=False)).to_be_visible();assert not calls;d.get_by_role('button',name='Cancel',exact=True).click()
  d=check('eligible');expect(d).not_to_be_visible();expect(page.locator('#invitationPreflightOutput')).to_contain_text('eligible for an invitation draft')
  save=page.locator('#invitationDraftOpen');expect(save).to_be_enabled();save.click();dd=page.get_by_role('dialog',name='Save invitation draft');expect(dd).to_be_visible()
  assert page.evaluate("document.querySelector('#invitationDraftDialog').getBoundingClientRect().width>=innerWidth-26 && document.querySelector('#invitationDraftDialog').getBoundingClientRect().height>=innerHeight-26")
  dd.get_by_role('button',name='Cancel').click();assert not mutations
  save.click();dd.get_by_role('button',name='Save draft',exact=True).click();out=page.locator('#invitationDraftOutput');expect(out.get_by_text('eligible',exact=True)).to_be_visible();expect(out.get_by_text('Saved draft · eligible')).to_be_visible()
  out.get_by_role('button',name='Withdraw',exact=True).click();wd=page.get_by_role('dialog',name='Withdraw invitation draft');expect(wd).to_be_visible();wd.get_by_role('button',name='Cancel').click();assert len(mutations)==1
  out.get_by_role('button',name='Withdraw',exact=True).click();wd.get_by_role('button',name='Confirm withdrawal').click();expect(out.get_by_text('Withdrawn',exact=True)).to_be_visible()
  out.get_by_role('button',name='Reopen',exact=True).click();rd=page.get_by_role('dialog',name='Reopen invitation draft');rd.get_by_role('button',name='Confirm reopen').click();expect(out.get_by_text('Saved draft · eligible')).to_be_visible();assert len(mutations)==3
  page.locator('#invitationDraftLoad').click();expect(out.get_by_text('eligible',exact=True)).to_be_visible()
  d=check('existing');expect(d).not_to_be_visible();expect(page.locator('#invitationPreflightOutput')).to_contain_text('already has a saved membership draft')
  d=check('missing');expect(d).not_to_be_visible();expect(page.locator('#invitationPreflightOutput')).to_contain_text('No eligible existing account')
  d=check('denied');expect(d.get_by_text('Could not verify the existing account',exact=False)).to_be_visible();d.get_by_role('button',name='Cancel').click()
  load=page.locator('#sitePolicyLoad');expect(load).to_be_enabled();load.click();outp=page.locator('#sitePolicyOutput');expect(outp.locator('article')).to_have_count(7);card=outp.locator('article').filter(has=page.get_by_role('heading',name='Privacy policy',exact=True));expect(card).to_have_count(1)
  card.get_by_role('button',name='Create draft').click();pd=page.get_by_role('dialog',name='Create Privacy policy');expect(pd).to_be_visible()
  assert page.evaluate("document.querySelector('#sitePolicyDialog').getBoundingClientRect().width>=innerWidth-26 && document.querySelector('#sitePolicyDialog').getBoundingClientRect().height>=innerHeight-26")
  pd.get_by_label('Your wording').fill('Fictional privacy wording.');pd.get_by_role('button',name='Cancel').click();assert len(policy_calls)==0
  card.get_by_role('button',name='Create draft').click();pd.get_by_label('Your wording').fill('Exact fictional wording.');pd.get_by_label('Version label (optional)').fill('D1');pd.get_by_role('button',name='Save draft').click();expect(card.get_by_text('Saved private draft · Legal review required')).to_be_visible()
  card.get_by_text('Read saved wording',exact=True).click();expect(card.get_by_text('Exact fictional wording.',exact=True)).to_be_visible()
  card.get_by_role('button',name='Edit draft').click();ed=page.get_by_role('dialog',name='Edit Privacy policy');expect(ed.get_by_label('Your wording')).to_have_value('Exact fictional wording.');ed.get_by_label('Your wording').fill('Edited fictional wording.');ed.get_by_role('button',name='Save draft').click()
  expect(card.get_by_role('button',name='Withdraw draft')).to_be_visible();card.get_by_role('button',name='Withdraw draft').click();wd=page.get_by_role('dialog',name='Withdraw Privacy policy');wd.get_by_role('button',name='Confirm withdrawal').click();expect(card.get_by_text('Withdrawn draft · Legal review required')).to_be_visible()
  card.get_by_role('button',name='Reopen draft').click();rd=page.get_by_role('dialog',name='Reopen Privacy policy');rd.get_by_role('button',name='Confirm reopen').click();expect(card.get_by_text('Saved private draft · Legal review required')).to_be_visible();assert len(policy_calls)==4
  assert len(calls)==4
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1');expect(page.locator('button[aria-label="Invite a member unavailable"]')).to_be_disabled()
  page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(open).to_be_disabled();expect(page.locator('#invitationPreflightOutput')).to_be_hidden()
  expect(page.locator('#sitePolicyOutput article')).to_have_count(0);expect(load).to_be_disabled();expect(page.locator('#invitationDraftOutput article')).to_have_count(0);expect(page.locator('#invitationDraftLoad')).to_be_disabled();assert not errors,errors;assert all(x.startswith(origin) for x in unexpected),unexpected
  print('PASS',width,'exact username input overlay, no account email lookup/invite; eligible/already/absent/denied outputs; sign-out clears, 128% readability retained')
  ctx.close()
 b.close()
