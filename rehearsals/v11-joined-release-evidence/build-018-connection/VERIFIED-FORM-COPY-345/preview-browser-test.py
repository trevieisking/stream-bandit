from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json,copy,os
root=Path(__file__).parent;origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html';url=origin+path+'?mode=account-tool&tool=forms'
h=json.loads((root/'forms-headers.json').read_text());headers={k:v for k,v in h.items() if k.lower() in ['content-type','cache-control','content-security-policy','referrer-policy','x-content-type-options','x-robots-tag']}
A='11111111-1111-4111-8111-111111111111';B='22222222-2222-4222-8222-222222222222';C='33333333-3333-4333-8333-333333333333';S='44444444-4444-4444-8444-444444444444';H='55555555-5555-4555-8555-555555555555'
F='form-a1';OTHER='form-b2';UNUSED='form-c3'
def form(id,title):return {'id':id,'title':title,'fields':[{'id':'answer-0','label':'Message','type':'long','required':True,'help':'','url':'','options':[]}]}
fixture={'ok':True,'siteId':S,'revision':10,'state':{'forms':[form(F,'Contact us'),form(OTHER,'Other form'),form(UNUSED,'Unused form')],'pages':[{'id':A,'createdByRequest':A,'title':'Home','mode':'website','placed':[F,OTHER],'blocks':[{'type':'heading','id':H,'text':'Heading'},{'type':'form','id':F},{'type':'form','id':OTHER}]},{'id':B,'createdByRequest':B,'title':'Private <img src=x> page','mode':'website','inMenu':False,'placed':[F]},{'id':C,'createdByRequest':C,'title':'Other page','mode':'website','placed':[OTHER]}]}}
fixture['state']['forms'][0]['fields'].append({'id':'answer-1','label':'Choose','type':'radio','required':False,'help':'Optional choice','url':'','options':['One','Two']})
fixture['state']['forms'][0]['fields'].append({'id':'answer-2','label':'Helpful link','type':'link','required':False,'help':'','url':'https://example.invalid/help','options':[]})
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for width in (320,390,1366):
  ctx=browser.new_context(viewport={'width':width,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page();errors=[];calls=[];current=copy.deepcopy(fixture);unexpected=[];denied=False
  def route(r):
   req=r.request;u=urlsplit(req.url)
   if f'{u.scheme}://{u.netloc}'!=origin:unexpected.append(req.url);r.abort();return
   if u.path==path:r.fulfill(status=200,headers=headers,body=(root/'forms.html').read_text());return
   if u.path=='/v11/api/accessibility-preferences':r.fulfill(status=200,json={'ok':True,'revision':1,'preferences':{'font':128,'contrast':2,'motion':True,'sound':100}});return
   if u.path=='/v11/api/private-studio-sites':
    assert req.all_headers()['authorization']=='Bearer a.b.c';d=req.post_data_json;calls.append(copy.deepcopy(d))
    if d['action']=='read':
     if denied:r.fulfill(status=403,json={'ok':False});return
     r.fulfill(status=200,json=current);return
    if d['action']=='save-forms':
     assert d['expectedRevision']==current['revision'];assert d['state']['placed']==fixture['state']['pages'][0]['placed'];assert d['state']['forms'][:-1]==current['state']['forms'];new=d['state']['forms'][-1];assert new['id']!=F and new['title']=='Contact duplicate' and new['fields'][0]['label']=='Changed unsaved text';current['state']['forms']=d['state']['forms'];current['revision']+=1;assert current['state']['pages']==fixture['state']['pages'];r.fulfill(status=200,json=current);return
    r.fulfill(status=403,json={'ok':False});return
   if u.path=='/favicon.ico':r.fulfill(status=204);return
   r.abort()
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url)
  b=page.get_by_role('button',name='Duplicate form Contact us',exact=True);expect(b).to_have_count(1)
  denied=True;b.click();expect(page.locator('#formDesignerStatus')).to_contain_text('form or draft changed');expect(page.locator('#formDesignerDialog')).not_to_be_visible();denied=False
  b.click();d=page.locator('#formDesignerDialog');expect(d).to_be_visible();current['revision']+=1;d.get_by_role('button',name='Save to My Forms').click();expect(d.get_by_text('Nothing copied.',exact=False)).to_be_visible();expect(d.get_by_role('button',name='Save to My Forms')).to_be_disabled();assert all(c['action']=='read' for c in calls)
  d.get_by_role('button',name='Cancel',exact=True).click();page.reload()
  b=page.get_by_role('button',name='Duplicate form Contact us',exact=True);expect(b).to_have_count(1);b.click();d=page.locator('#formDesignerDialog');expect(d).to_be_visible();expect(d.locator('#customFormTitle')).to_have_value('Contact us (copy)')
  d.locator('#customFormTitle').fill('Contact duplicate');d.locator('[data-form-label="0"]').fill('Changed unsaved text');d.get_by_role('button',name='Preview form').click();peek=page.locator('#unsavedFormPreview');expect(peek).to_be_visible();expect(peek.get_by_text('Contact duplicate',exact=True)).to_be_visible();expect(peek.get_by_text('Changed unsaved text',exact=False)).to_be_visible();expect(peek.get_by_text('Choose',exact=True)).to_be_visible();expect(peek.get_by_role('button',name='Submit (preview only)')).to_be_disabled();expect(peek.locator('a')).not_to_have_attribute('href','https://example.invalid/help');assert peek.bounding_box()['width']>=width-16;assert all(c['action']=='read' for c in calls)
  peek.get_by_role('button',name='Back to form editor').click();expect(peek).to_be_hidden();expect(d).to_be_visible();expect(d.locator('[data-form-label="0"]')).to_have_value('Changed unsaved text')
  d.locator('[data-form-label="0"]').fill('');d.get_by_role('button',name='Preview form').click();expect(peek).to_be_hidden();expect(d.locator('#formDefinitionError')).to_contain_text('Add a question');d.locator('[data-form-label="0"]').fill('Changed unsaved text')
  d.get_by_role('button',name='Save to My Forms').click();expect(d).to_be_hidden();expect(page.get_by_role('button',name='Duplicate form Contact duplicate',exact=True)).to_be_visible();assert len([c for c in calls if c['action']=='save-forms'])==1 and current['state']['pages']==fixture['state']['pages']
  page.get_by_role('button',name='Where used: Contact duplicate').click();expect(page.locator('#deleteFormDialog')).to_contain_text('This form is not placed on any current draft page.');page.locator('#deleteFormDialog').get_by_role('button',name='Close').click()
  b.click();d.get_by_role('button',name='Preview form').click();expect(peek).to_be_visible();page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(peek).to_have_count(0)
  assert not errors,errors;assert not unexpected,unexpected;assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1');print('PASS',width,'unsaved form preview exact existing duplicate workflow, validation, disabled inputs and links, no writes until actual save, cancel and signout')
  ctx.close()
 browser.close()
