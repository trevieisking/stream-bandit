from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit,parse_qs
import json,os,copy
root=Path(__file__).parent;origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-policy-centre-v11.0.001-build-018-test.html';url=origin+path+'?policy=terms'
def headers(slug):
 h=json.loads((root/(slug+'-headers.json')).read_text());return {k:v for k,v in h.items() if k.lower() in ['content-type','cache-control','content-security-policy','referrer-policy','x-content-type-options','x-robots-tag']}
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CT_CHROMIUM','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 print('Browser',browser.version)
 for width in (390,1366):
  context=browser.new_context(viewport={'width':width,'height':900},accept_downloads=True,service_workers='block');page=context.new_page();errors=[];unexpected=[];calls=[]
  a='11111111-1111-4111-8111-111111111111';b='22222222-2222-4222-8222-222222222222'
  archive={'slug':'terms','title':'Fictional archived Terms','body':'  Original line\nUnchanged <img src=x onerror=alert(1)>\nLast line.\n','version':'V7 draft','reviewRequired':True}
  state={'record':{'anchor':a,'draft':{'instance':a,'revision':1,'body':'  Revised line\nUnchanged <img src=x onerror=alert(1)>\nLast line.\n','version':'D1'}},'archiveMode':'good','deny':False}
  context.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  def route(r):
   req=r.request;u=urlsplit(req.url)
   if f'{u.scheme}://{u.netloc}'!=origin:unexpected.append(req.url);r.abort();return
   if u.path==path:
    slug=parse_qs(u.query).get('policy',['terms'])[0];assert slug in ['terms','copyright'];r.fulfill(status=200,headers=headers(slug),body=(root/(slug+'.html')).read_text());return
   if u.path=='/v11/api/policy-original':
    assert req.method=='GET' and parse_qs(u.query)=={'policy':['terms']};calls.append(('archive',None))
    v=copy.deepcopy(archive)
    if state['archiveMode']=='wrong':v['slug']='privacy'
    if state['archiveMode']=='denied':r.fulfill(status=403,content_type='application/json',body='{"ok":false}');return
    r.fulfill(status=200,content_type='application/json',body=json.dumps(v));return
   if u.path=='/v11/api/policy-draft':
    data=req.post_data_json;assert req.method=='POST' and req.all_headers()['authorization']=='Bearer a.b.c';calls.append(('draft',data))
    if state['deny']:r.fulfill(status=403,content_type='application/json',body='{"ok":false}');return
    assert data['slug']=='terms' and data['action']=='read',data
    r.fulfill(status=200,content_type='application/json',body=json.dumps({'ok':True,'slug':'terms',**state['record']}));return
   if u.path=='/favicon.ico':r.fulfill(status=204);return
   unexpected.append(req.url);r.abort()
  context.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url)
  compare=page.locator('#comparePolicy');panel=page.locator('#policyComparison');summary=page.locator('#policyComparisonSummary')
  expect(panel).to_be_hidden();expect(compare).to_be_disabled()
  page.locator('#originalPolicy').click();expect(page.locator('#originalView')).to_be_visible()
  with page.expect_download() as original_dl:page.locator('#downloadOriginal').click()
  assert Path(original_dl.value.path()).read_bytes().decode().split('--- Exact saved wording begins below ---\n')[1]==archive['body']
  page.locator('#hideOriginal').click();expect(page.locator('#originalView')).to_be_hidden()
  page.locator('#previewPolicy').click();expect(page.locator('#draftView')).to_be_visible();expect(compare).to_be_enabled()
  start=len(calls);compare.click();expect(panel).to_be_visible();expect(summary).to_contain_text('First differing line: 1');assert calls[start:]==[('archive',None),('draft',{'slug':'terms','action':'read'})]
  panel.get_by_text('Read both exact copies',exact=True).click();expect(page.locator('#policyCompareOriginalBody')).to_be_visible()
  assert page.locator('#policyCompareOriginalBody').text_content()==archive['body'];assert page.locator('#policyCompareDraftBody').text_content()==state['record']['draft']['body'];assert panel.locator('img').count()==0
  expect(panel).to_contain_text('does not check legal accuracy');expect(page.locator('#policyCompareDraftVersion')).to_contain_text('Saved revision 1')
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  page.locator('#closePolicyComparison').click();expect(panel).to_be_hidden();expect(page.locator('#policyCompareOriginalBody')).to_have_text('');expect(page.locator('#policyCompareDraftBody')).to_have_text('')
  # Saved export remains exact. An unsaved edit cannot appear in comparison.
  with page.expect_download() as dl:page.locator('#downloadDraft').click()
  assert Path(dl.value.path()).read_bytes().decode().split('--- Exact saved wording begins below ---\n')[1]==state['record']['draft']['body']
  page.locator('#editPolicy').click();expect(page.locator('#policyEditor')).to_be_visible();expect(compare).to_be_disabled();page.locator('#policyText').fill('Unsaved editor text');page.locator('#policyEditor').get_by_role('button',name='Cancel',exact=True).click();expect(page.locator('#policyEditor')).to_be_hidden()
  compare.click();expect(panel).to_be_visible();assert page.locator('#policyCompareDraftBody').text_content()==state['record']['draft']['body']
  # Exact equality and stale same-revision different-instance checks.
  state['record']['draft']['body']=archive['body'];state['record']['draft']['revision']=2;page.locator('#previewPolicy').click();expect(compare).to_be_enabled();compare.click();expect(summary).to_contain_text('wording is identical')
  state['record']={'anchor':b,'draft':{'instance':b,'revision':2,'body':'Fresh different instance','version':'D2'}}
  compare.click();expect(page.locator('#policyStatus')).to_have_text('The saved draft changed. Review the current copy before comparing.');expect(panel).to_be_hidden();expect(page.locator('#policyCompareDraftBody')).to_have_text('');expect(page.locator('#draftText')).to_have_text('Fresh different instance')
  compare.click();expect(panel).to_be_visible();assert page.locator('#policyCompareDraftBody').text_content()=='Fresh different instance'
  page.locator('#hideDraft').click();expect(panel).to_be_hidden();expect(page.locator('#draftText')).to_have_text('');expect(page.locator('#policyCompareDraftBody')).to_have_text('')
  page.locator('#previewPolicy').click();expect(compare).to_be_enabled();state['archiveMode']='wrong';compare.click();expect(page.locator('#policyStatus')).to_contain_text('Archived original could not be confirmed');expect(panel).to_be_hidden();expect(page.locator('#draftView')).to_be_hidden()
  state['archiveMode']='good';page.locator('#previewPolicy').click();expect(compare).to_be_enabled();state['deny']=True;compare.click();expect(page.locator('#policyStatus')).to_contain_text('Could not confirm your account draft');expect(panel).to_be_hidden();expect(page.locator('#draftView')).to_be_hidden()
  state['deny']=False;page.locator('#previewPolicy').click();expect(compare).to_be_enabled();compare.click();expect(panel).to_be_visible()
  page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(panel).to_be_hidden();expect(page.locator('#policyCompareDraftBody')).to_have_text('');expect(page.locator('#draftText')).to_have_text('')
  before=len(calls);page.locator('#previewPolicy').click();expect(page.locator('#policyStatus')).to_contain_text('Sign in through Library');assert len(calls)==before
  page.goto(origin+path+'?policy=copyright');expect(page.locator('#comparePolicy')).to_have_count(0);expect(page.locator('#originalPolicy')).to_have_count(0);expect(page.get_by_text('No legacy document was found for this entry.')).to_be_visible()
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1');assert not errors,errors;assert not unexpected,unexpected
  print('PASS',width,'actual CSP exact review compare, literal wording, fresh revision check, equality, unsaved ignored, archived mismatch and denied fail closed, same-tab signout, original download preserved, copyright not faked, no overflow/network')
  context.close()
 browser.close()
