from playwright.sync_api import sync_playwright,expect
import json,pathlib
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site'
BASE=O+'/v11/connected/stream-bandit-policy-centre-v11.0.001-build-018-test.html'
asset=O+'/v11/connected/private-policy-reader-712-'
data=json.load(open('expected.json'));draft='Fictional existing saved draft that must not be overwritten.';uuid='11111111-1111-4111-8111-111111111111'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w in (320,390,1366):
  c=b.new_context(viewport={'width':w,'height':900},accept_downloads=True);c.grant_permissions(['clipboard-read','clipboard-write'],origin=O)
  calls=[];errors=[];state={'denied':False}
  c.add_init_script("""if(window===top){sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+3600000}));window.audioInstances=[];const A=window.Audio;window.Audio=function(...a){const x=new A(...a);audioInstances.push(x);return x;};}""")
  page=c.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
  def handler(route):
   q=route.request
   if q.is_navigation_request() and q.url.startswith(BASE):route.fulfill(path='terms.html',headers=json.load(open('terms-headers.json')));return
   if q.url.startswith(asset):
    f=q.url.removeprefix(asset);assert f in ['sandbox.html','awb.wasm'];calls.append(f);route.fulfill(path=f,headers=json.load(open(f+'-headers.json')));return
   if q.url.startswith(O+'/v11/api/policy-original'):
    calls.append('original');route.fulfill(json={'slug':'terms','title':'Terms of Service','version':'V7','body':'Fictional archived exact original.','reviewRequired':True});return
   if q.url==O+'/v11/api/policy-draft':
    body=q.post_data_json;assert body=={'slug':'terms','action':'read'},body;calls.append('read')
    if state['denied']:route.fulfill(status=403);return
    route.fulfill(json={'ok':True,'slug':'terms','anchor':uuid,'draft':{'body':draft,'version':'D1','revision':1,'instance':uuid},'changed':False});return
   if q.url==O+'/v11/api/accessibility-preferences':route.fulfill(status=404);return
   calls.append('unexpected:'+q.url);route.fulfill(status=404)
  c.route('**/*',handler);page.goto(BASE+'?policy=terms')
  page.get_by_role('button',name='Read proposed wording',exact=True).click();v=page.locator('#v11ProposalView');expect(v).to_be_visible();assert v.locator('pre').text_content()==data['records']['terms']['body']
  v.get_by_role('button',name='Copy proposed wording').click();expect(page.locator('#v11ProposalStatus')).to_contain_text('copied');assert page.evaluate('navigator.clipboard.readText()')==data['records']['terms']['body']
  with page.expect_download() as event:v.get_by_role('button',name='Download proposed wording').click()
  assert pathlib.Path(event.value.path()).read_text()==data['records']['terms']['body']
  with page.expect_download() as event:page.get_by_role('button',name='Download all eight proposed agreements').click()
  assert pathlib.Path(event.value.path()).read_text()==data['pack']
  v.get_by_role('button',name='Load proposal into draft editor').click();dlg=page.locator('#policyEditor');expect(dlg).to_be_visible();expect(dlg.locator('#policyText')).to_have_value(data['records']['terms']['body']);expect(dlg.locator('#policyVersion')).to_have_value('V11-review-1');dlg.get_by_role('button',name='Cancel').click();expect(dlg).to_be_hidden()
  page.get_by_role('button',name='Preview saved draft').click();expect(page.locator('#draftText')).to_have_text(draft)
  page.get_by_role('button',name='View V7 original').click();expect(page.locator('#originalText')).to_have_text('Fictional archived exact original.')
  a=v.locator('[data-policy-reader=proposal]');state['denied']=True;a.get_by_role('button',name='Read policy aloud').click();expect(a.get_by_role('status')).to_contain_text('could not be verified');assert 'awb.wasm' not in calls
  state['denied']=False;a.get_by_role('button',name='Read policy aloud').click();expect(a.get_by_role('button',name='Play reading')).to_be_visible(timeout=30000);a.get_by_role('button',name='Play reading').click();expect(a.get_by_role('button',name='Pause reading')).to_be_visible()
  for _ in range(100):
   if page.evaluate('audioInstances.at(-1).currentTime')>.15:break
   page.wait_for_timeout(50)
  else:raise AssertionError('proposal audio clock did not advance')
  v.get_by_role('button',name='Close proposed wording').click();expect(page.locator('iframe[sandbox="allow-scripts"]')).to_have_count(0)
  page.get_by_role('button',name='Pricing and feature annex',exact=True).click();annex=page.locator('#v11ProposalAnnex');expect(annex).to_be_visible();assert annex.locator('pre').text_content()==data['records']['pricing-annex']['body'];expect(annex.locator('pre')).to_contain_text('£999/month');expect(annex.locator('pre')).to_contain_text('NOT contractual prices')
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1');assert not errors,errors;assert not any(k.startswith('unexpected:') for k in calls),calls
  c.close();print('PASS',w,'exact proposed text/copy/download all eight, editor load no save, saved draft and original intact, offline PCM denied/clock/close, pricing annex accurate',flush=True)
 b.close()
