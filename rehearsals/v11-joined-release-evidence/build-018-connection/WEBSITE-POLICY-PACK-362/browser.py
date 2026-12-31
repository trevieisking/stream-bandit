from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import json
from urllib.parse import urlsplit
root=Path(__file__).parent;origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-creator-admin-v11.0.001-build-018-test.html';url=origin+path
A='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';B='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'
def row(slug,text,rev=1,status='draft'):return {'slug':slug,'body':text,'version':'Fictional 1','revision':rev,'status':status,'updatedAt':'2026-12-26T12:00:00Z','legalReviewRequired':True}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for W in [320,390,1366]:
  ctx=b.new_context(viewport={'width':W,'height':900},service_workers='block',accept_downloads=True);ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page();page.set_default_timeout(8000);errors=[];calls=[];selected=[A];rows={A:[row('privacy','Site A exact\n wording <literal>'),row('terms','Withdrawn A only',2,'withdrawn')],B:[row('privacy','Site B only')]};mode=['ok']
  def route(r):
   q=r.request;u=urlsplit(q.url)
   if u.path==path:r.fulfill(status=200,headers=json.loads((root/'headers.json').read_text()),body=(root/'admin.html').read_text());return
   if u.path=='/v11/api/creator-members-draft':
    d=q.post_data_json;assert d['action']=='read';r.fulfill(status=200,json={'ok':True,'site':{'id':selected[0],'title':'Same title'},'offset':0,'hasMore':False,'members':[]});return
   if u.path=='/v11/api/creator-site-policy-drafts':
    d=q.post_data_json;calls.append(d);assert d['action']=='list' and d['siteId']==selected[0];payload={'ok':True,'action':'list','siteId':d['siteId'],'drafts':rows[selected[0]]}
    if mode[0]=='wrong':payload['siteId']=B if selected[0]==A else A
    if mode[0]=='denied':r.fulfill(status=403,json={'ok':False});return
    r.fulfill(status=200,json=payload);return
   if u.path=='/favicon.ico':r.fulfill(status=204);return
   r.fulfill(status=403,json={'ok':False})
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url);load=page.locator('#sitePolicyLoad');pack=page.locator('#sitePolicyPack');status=page.locator('#sitePolicyStatus');expect(load).to_be_enabled();expect(pack).to_be_disabled();load.click();expect(pack).to_be_enabled()
  def download():
   with page.expect_download() as dl:pack.click()
   return Path(dl.value.path()).read_text()
  text=download();assert 'NOT PUBLISHED — LEGAL REVIEW REQUIRED' in text and 'Site A exact\n wording <literal>' in text and 'WITHDRAWN' in text and 'Site B only' not in text and A not in text and B not in text
  expect(page.get_by_role('button',name='Download private draft',exact=True)).to_have_count(2)
  rows[A][0]=row('privacy','Changed A',2);pack.click();expect(status).to_contain_text('Saved policies changed');load.click();expect(pack).to_be_enabled();assert 'Changed A' in download()
  mode[0]='wrong';pack.click();expect(status).to_contain_text('Nothing was downloaded');mode[0]='ok'
  selected[0]=B;page.locator('#loadMembership').click();expect(pack).to_be_disabled();expect(load).to_be_enabled();load.click();expect(pack).to_be_enabled();text=download();assert 'Site B only' in text and 'Changed A' not in text
  mode[0]='denied';pack.click();expect(status).to_contain_text('Nothing was downloaded');page.evaluate("window.dispatchEvent(new Event('pagehide'))");expect(pack).to_be_disabled();expect(page.locator('#sitePolicyOutput')).to_be_empty()
  assert not errors,errors;print('PASS',W,'private exact pack, same-title site IDs, changed revision, wrong site, denial, individual download preserved, pagehide',flush=True);ctx.close()
 b.close()
