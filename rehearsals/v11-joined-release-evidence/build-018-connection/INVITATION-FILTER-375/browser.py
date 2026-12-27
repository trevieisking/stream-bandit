from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json,copy
root=Path(__file__).parent;origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-creator-admin-v11.0.001-build-018-test.html';url=origin+path
def id(n):return n*8+'-'+n*4+'-4111-8111-'+n*12
A=id('a');B=id('b')
def row(i,u,status='draft',eligible=True,rev=1):return {'id':id(i),'username':u,'status':status,'eligible':eligible,'revision':rev,'updatedAt':'2026-12-27T06:00:00Z','invitationEnabled':False}
base={A:[row('1','alpha'),row('2','alpha_extra','draft',False),row('3','old_alpha','withdrawn',False),row('4','other')],B:[row('5','other_site')]}
with sync_playwright() as p:
 br=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for W in [320,390,1366]:
  ctx=br.new_context(viewport={'width':W,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page();page.set_default_timeout(10000);errors=[];calls=[];selected=[A];rows=copy.deepcopy(base);mode=['ok']
  def route(r):
   q=r.request;u=urlsplit(q.url)
   if u.path==path:r.fulfill(status=200,headers=json.loads((root/'headers.json').read_text()),body=(root/'admin.html').read_text());return
   if u.path=='/v11/api/creator-members-draft':
    d=q.post_data_json;assert d['action']=='read';r.fulfill(status=200,json={'ok':True,'site':{'id':selected[0],'title':'Same title'},'offset':0,'hasMore':False,'members':[]});return
   if u.path=='/v11/api/creator-invitation-drafts':
    assert q.all_headers()['authorization']=='Bearer a.b.c';d=q.post_data_json;calls.append(d);assert d['siteId']==selected[0]
    if d['action']=='list':
     payload={'ok':True,'action':'list','siteId':d['siteId'],'drafts':rows[selected[0]]}
     if mode[0]=='wrong':payload['siteId']=B if selected[0]==A else A
     if mode[0]=='duplicate':payload['drafts']=rows[selected[0]]+[rows[selected[0]][0]]
     if mode[0]=='deny':r.fulfill(status=403,json={'ok':False});return
     r.fulfill(status=200,json=payload);return
    if d['action'] in ('withdraw','reopen'):
     target=next(x for x in rows[selected[0]] if x['id']==d['id']);assert target['revision']==d['revision'] and d['confirmed'] is True
     target.update(status='withdrawn' if d['action']=='withdraw' else 'draft',eligible=d['action']=='reopen',revision=target['revision']+1);r.fulfill(status=200,json={'ok':True,'action':d['action'],'siteId':selected[0],'draft':{k:v for k,v in target.items() if k!='eligible'}});return
   if u.path=='/v11/api/accessibility-preferences':r.fulfill(status=200,json={'ok':True,'revision':2,'preferences':{'font':100,'contrast':0,'motion':False,'sound':100}});return
   if u.path=='/favicon.ico':r.fulfill(status=204);return
   r.fulfill(status=403,json={'ok':False})
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url)
  load=page.locator('#invitationDraftLoad');filt=page.locator('#invitationFilterOpen');clear=page.locator('#invitationFilterClear');out=page.locator('#invitationDraftOutput');status=page.locator('#invitationDraftStatus');expect(load).to_be_enabled();expect(filt).to_be_disabled();load.click();expect(status).to_contain_text('4 of 4');expect(filt).to_be_enabled()
  def filter(u='',match='contains',state='all',apply=True):
   filt.click();d=page.get_by_role('dialog',name='Filter invitation drafts');expect(d).to_be_visible();box=d.bounding_box();assert box['width']>=W-2 and box['height']>=898,box;d.get_by_label('Username filter').fill(u);d.get_by_label('Username match').select_option(match);d.get_by_label('Draft status').select_option(state);d.get_by_role('button',name='Apply filters' if apply else 'Cancel').click();expect(d).not_to_be_visible()
  filter('ALPHA','contains','all');expect(status).to_contain_text('3 of 4');expect(out.locator('article')).to_have_count(3)
  filter('alpha','exact','eligible');expect(status).to_contain_text('1 of 4');expect(out.get_by_text('alpha',exact=True)).to_be_visible();expect(out.get_by_text('alpha_extra',exact=True)).to_have_count(0)
  filter('old','contains','withdrawn',False);expect(status).to_contain_text('1 of 4');expect(out.get_by_text('alpha',exact=True)).to_be_visible()
  filter('','contains','changed');expect(status).to_contain_text('1 of 4');expect(out.get_by_text('alpha_extra',exact=True)).to_be_visible()
  clear.click();expect(status).to_contain_text('4 of 4');expect(clear).to_be_hidden()
  filter('alpha','exact','draft');expect(status).to_contain_text('1 of 4');card=out.locator('article').filter(has_text='alpha');card.get_by_role('button',name='Withdraw').click();d=page.get_by_role('dialog',name='Withdraw invitation draft');expect(d).to_be_visible();d.get_by_role('button',name='Confirm withdrawal').click();expect(status).to_contain_text('0 of 4');expect(out.get_by_text('No saved invitation drafts match your filters.')).to_be_visible()
  filter('alpha','exact','withdrawn');expect(status).to_contain_text('1 of 4');card=out.locator('article').filter(has_text='alpha');card.get_by_role('button',name='Reopen').click();d=page.get_by_role('dialog',name='Reopen invitation draft');expect(d).to_be_visible();d.get_by_role('button',name='Confirm reopen').click();expect(status).to_contain_text('0 of 4')
  clear.click();expect(status).to_contain_text('4 of 4');mode[0]='duplicate';load.click();expect(status).to_contain_text('Could not load');expect(out.locator('article')).to_have_count(0);expect(filt).to_be_disabled()
  mode[0]='ok';load.click();expect(status).to_contain_text('4 of 4');filter('alpha','exact','draft');expect(status).to_contain_text('1 of 4');selected[0]=B;page.locator('#loadMembership').click();expect(out.locator('article')).to_have_count(0);expect(filt).to_be_disabled();expect(load).to_be_enabled();load.click();expect(status).to_contain_text('1 of 1');expect(out.get_by_text('other_site',exact=True)).to_be_visible();expect(clear).to_be_hidden()
  mode[0]='wrong';load.click();expect(status).to_contain_text('Could not load');expect(out.locator('article')).to_have_count(0);assert [x['action'] for x in calls if x['action']!='list']==['withdraw','reopen'];assert not errors,errors
  print('PASS',W,'exact and partial/status filters, cancel/clear, withdrawal/reopen preserved, duplicate/wrong site denial and site switch reset',flush=True);ctx.close()
 br.close()
