from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json,copy
root=Path(__file__).parent;o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html'
def uid(n):return f'00000000-0000-4000-8000-{n:012d}'
def record():
 return {'ok':True,'siteId':uid(1),'revision':7,'state':{'design':{'title':'Fictional site','description':'Private website','nav':'top','theme':{'background':'#ffffff','menu':'#ededed','menuText':'#111111','text':'#111111'},'brand':{'header':'','footer':'','logo':''}},'forms':[],'pages':[{'id':uid(2),'title':'Home','mode':'website','inMenu':True,'seo':{'slug':'home','title':'Home search title','description':''},'placed':[],'blocks':[{'id':uid(21),'type':'host'},{'id':uid(22),'type':'draft-video','sourceId':uid(50)}]},{'id':uid(3),'title':'Hidden','mode':'website','inMenu':False,'seo':{'slug':'hidden','title':'','description':''},'placed':[],'blocks':[{'id':uid(23),'type':'host'}]},{'id':uid(4),'title':'About','mode':'website','inMenu':True,'seo':{'slug':'','title':'','description':'About this fictional site'},'placed':[],'blocks':[{'id':uid(24),'type':'heading','text':'A heading'}]}]}}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for w in (320,390,1366):
  ctx=b.new_context(viewport={'width':w,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page();page.set_default_timeout(8000);errors=[];calls=[];mode={'stale':False,'record':record()}
  def route(r):
   q=r.request;u=urlsplit(q.url)
   if f'{u.scheme}://{u.netloc}'!=o:r.abort();return
   if u.path==path:r.fulfill(status=200,headers=json.loads((root/'headers.json').read_text()),body=(root/'studio.html').read_text());return
   if u.path=='/v11/api/accessibility-preferences':r.fulfill(status=200,json={'ok':True,'revision':2,'preferences':{'font':100,'contrast':0,'motion':False,'sound':100}});return
   if u.path.endswith('/private-studio-sites') and q.post_data_json['action']=='read':
    calls.append(q.post_data_json);d=copy.deepcopy(mode['record'])
    if mode['stale'] and len([x for x in calls if x['action']=='read'])%2==0:d['revision']+=1
    r.fulfill(status=200,json=d);return
   if u.path=='/v11/api/studio-policy-readiness':
    v=q.post_data_json;assert v['action']=='read';assert q.all_headers()['authorization']=='Bearer a.b.c'
    keys=['terms','privacy','cookies','copyright','refunds','community','contact'];r.fulfill(status=200,json={'ok':True,'siteId':v['siteId'],'revision':v['revision'],'legalReviewRequired':True,'publishEnabled':False,'policies':[{'slug':k,'status':'draft' if i==0 else 'missing','revision':1 if i==0 else 0} for i,k in enumerate(keys)]});return
   if u.path=='/v11/api/studio-release-candidates':r.fulfill(status=200,json={'ok':True,'siteId':uid(1),'revision':mode['record']['revision'],'candidates':[]});return
   if u.path=='/favicon.ico':r.fulfill(status=204);return
   r.fulfill(status=403,json={'ok':False})
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(o+path)
  expect(page.get_by_role('heading',name='Fictional site',exact=True)).to_be_visible()
  page.get_by_role('button',name='Release preparation',exact=True).click();pane=page.locator('#studio-tool-release');check=pane.get_by_role('button',name='Check saved website',exact=True)
  check.click();expect(pane.get_by_text('Contact the host links · Public delivery pending',exact=True)).to_be_visible();expect(pane.get_by_text('2 saved contact link(s), including hidden pages.',exact=False)).to_be_visible();expect(pane.get_by_text('Page URL & SEO · Preparation pending',exact=True)).to_be_visible();expect(pane.get_by_text('2 of 3 saved pages have a chosen URL path',exact=False)).to_be_visible();expect(pane.get_by_text('Direct private uploads · Capture available',exact=True)).to_be_visible();expect(pane.get_by_text('Website policies · Legal review required',exact=True)).to_be_visible();expect(pane.get_by_role('button',name='Publish website',exact=True)).to_be_disabled()
  mode['record']['state']['pages'][2]['seo']['slug']='about';mode['record']['revision']+=1;check.click();expect(pane.get_by_text('Page URL & SEO · Paths prepared',exact=True)).to_be_visible()
  mode['record']['state']['pages'][2]['seo']['slug']='hidden';mode['record']['revision']+=1;check.click();expect(pane.get_by_text('Page URL & SEO · Needs attention',exact=True)).to_be_visible()
  calls.clear();mode['stale']=True;check.click();expect(pane.get_by_text('The saved draft changed during the check.',exact=False)).to_be_visible();expect(pane.get_by_text('Contact the host links · Public delivery pending',exact=True)).to_have_count(0);mode['stale']=False
  assert not errors,errors;assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1');print('PASS',w,'exact saved host links including hidden, SEO prepared/missing/duplicate, direct media and policy preserved, stale revision hides checks, publication locked',flush=True);ctx.close()
 b.close()
