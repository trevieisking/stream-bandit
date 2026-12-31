from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json,copy
root=Path(__file__).parent;origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html'
A='11111111-1111-4111-8111-111111111111';S='44444444-4444-4444-8444-444444444444';F='form-a1';G='form-b2'
def field(i,typ,label,help='',required=False,opts=[],url=''):return {'id':'answer-'+str(i),'type':typ,'label':label,'help':help,'required':required,'url':url,'options':opts}
fields=[field(0,'radio','Favourite genre','Choose one',True,['Action','Comedy']),field(1,'link','Help','','',[], 'https://example.invalid/help'),field(2,'long','Message','Optional')]
fields[1]['required']=False
fixture={'ok':True,'siteId':S,'revision':10,'state':{'forms':[{'id':F,'title':'Contact form','fields':fields},{'id':G,'title':'Other form','fields':[field(0,'short','Other')]}],'pages':[{'id':A,'createdByRequest':A,'title':'Home','mode':'website','placed':[F],'blocks':[{'type':'form','id':F}],'inMenu':True}]}}
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for W in [320,390,1366]:
  for tool in ['forms']:
   ctx=browser.new_context(viewport={'width':W,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
   page=ctx.new_page();errors=[];calls=[];current=copy.deepcopy(fixture);url=origin+path+'?mode=account-tool&tool='+tool
   def route(r):
    q=r.request;u=urlsplit(q.url)
    if f'{u.scheme}://{u.netloc}'!=origin:r.abort();return
    if u.path==path:r.fulfill(status=200,headers=json.loads((root/(tool+'-headers.json')).read_text()),body=(root/(tool+'.html')).read_text());return
    if u.path=='/v11/api/accessibility-preferences':r.fulfill(status=200,json={'ok':True,'revision':2,'preferences':{'font':100,'contrast':0,'motion':False,'sound':100}});return
    if u.path=='/v11/api/private-studio-sites':
     assert q.all_headers()['authorization']=='Bearer a.b.c';d=q.post_data_json;calls.append(copy.deepcopy(d))
     if d['action']=='read':r.fulfill(status=200,json=current);return
     if d['action']=='save-forms':
      assert d['expectedRevision']==current['revision'];assert d['state']['placed']==[F];f=d['state']['forms'][0];assert f['id']==F and f['title']=='Contact form';assert f['fields'][0]==fields[0];assert f['fields'][1]==field(1,'radio','Second preference','Independent hint',False,['Drama','Thriller']);assert f['fields'][2]=={**fields[1],'id':'answer-2'};assert f['fields'][3]=={**fields[2],'id':'answer-3'};assert len(f['fields'])==4 and d['state']['forms'][1]==fixture['state']['forms'][1];assert current['state']['pages']==fixture['state']['pages'];current['state']['forms']=copy.deepcopy(d['state']['forms']);current['revision']+=1;r.fulfill(status=200,json=current);return
    r.fulfill(status=403,json={'ok':False})
   ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url)
   button=page.locator('[data-edit-form="'+F+'"]')
   if not button.is_visible():expect(button).to_be_visible()
   button.click();d=page.locator('#formDesignerDialog');expect(d).to_be_visible();d.get_by_role('button',name='Duplicate field 1',exact=True).click();expect(d.locator('[data-form-label="1"]')).to_have_value('Favourite genre');expect(d.locator('[data-form-options="1"]')).to_have_value('Action\nComedy');expect(d.locator('[data-form-required="1"]')).to_be_checked()
   d.locator('[data-form-label="1"]').fill('Second preference');d.locator('[data-form-help="1"]').fill('Independent hint');d.locator('[data-form-required="1"]').uncheck();d.locator('[data-form-options="1"]').fill('Drama\nThriller');expect(d.locator('[data-form-label="0"]')).to_have_value('Favourite genre');expect(d.locator('[data-form-options="0"]')).to_have_value('Action\nComedy');expect(d.locator('[data-form-required="0"]')).to_be_checked();expect(d.locator('[data-form-url="2"]')).to_have_value('https://example.invalid/help')
   # Cancel must not save; recreate and persist explicitly.
   d.get_by_role('button',name='Cancel',exact=True).click();assert all(x['action']=='read' for x in calls);button.click();expect(d.locator('[data-form-label]')).to_have_count(3)
   d.get_by_role('button',name='Duplicate field 2',exact=True).click();expect(d.locator('[data-form-url="2"]')).to_have_value('https://example.invalid/help');d.locator('[data-form-url="2"]').fill('https://example.invalid/other');expect(d.locator('[data-form-url="1"]')).to_have_value('https://example.invalid/help');d.get_by_role('button',name='Remove field 3',exact=True).click()
   d.get_by_role('button',name='Duplicate field 1',exact=True).click();d.locator('[data-form-label="1"]').fill('Second preference');d.locator('[data-form-help="1"]').fill('Independent hint');d.locator('[data-form-required="1"]').uncheck();d.locator('[data-form-options="1"]').fill('Drama\nThriller')
   d.get_by_role('button',name='Save to My Forms',exact=True).click();expect(d).not_to_be_visible();assert sum(x['action']=='save-forms' for x in calls)==1
   button.click();expect(d.locator('[data-form-label]')).to_have_count(4);expect(d.locator('[data-form-label="1"]')).to_have_value('Second preference');expect(d.locator('[data-form-options="0"]')).to_have_value('Action\nComedy')
   for i in range(8):d.get_by_role('button',name='Duplicate field 1',exact=True).click()
   expect(d.locator('[data-form-label]')).to_have_count(12);expect(d.get_by_role('button',name='Duplicate field 1',exact=True)).to_be_disabled();expect(d.locator('#addFormField')).to_be_disabled()
   page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(d).to_have_count(0,timeout=3000);assert sum(x['action']=='save-forms' for x in calls)==1;assert not errors,errors
   print('PASS',W,tool,'independent radio/link field duplicate, explicit canonical save/reopen, preserved placement, cap, cancel/signout',flush=True);ctx.close()
 browser.close()
