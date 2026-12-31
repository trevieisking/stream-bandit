from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
from urllib.request import Request,urlopen
from urllib.error import HTTPError
import sys,json
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';P='https://xzxqfrvqdgkzwujbkdbk.supabase.co';base='/v11/connected/stream-bandit-';suffix='-v11.0.001-build-018-test.html';relay='http://127.0.0.1:'+sys.argv[1]
def uid(n):return '00000000-0000-4000-8000-'+str(n).zfill(12)
site=uid(80);page=uid(81);block=uid(82);group=uid(30);rev=1
state={'design':{'title':'Fixture Studio','description':'Synthetic private draft','nav':'top','theme':{'background':'#ffffff','menu':'#333333','text':'#222222','menuText':'#ffffff'},'brand':{'header':'','footer':'','logo':''}},'address':{'kind':'subdomain','value':'fixture'},'forms':[],'pages':[{'id':page,'title':'Fixture page','mode':'video','inMenu':True,'placed':[],'seo':{'slug':'fixture','title':'Fixture','description':'Fixture'},'blocks':[{'id':block,'type':'draft-channel','sourceId':group}]}]}
expect.set_options(timeout=15000)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in [320,390,1366]:
  c=b.new_context(viewport={'width':width,'height':900});c.add_init_script("if(window.top===window&&!sessionStorage.getItem('sb-v11-build018-tab-session-v1'))sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  pg=c.new_page();errors=[];calls=[];issue={'count':1};pg.on('pageerror',lambda e:errors.append(str(e)))
  def route(r):
   q=r.request;u=urlsplit(q.url);host=f'{u.scheme}://{u.netloc}';cors={'access-control-allow-origin':O,'access-control-allow-methods':'POST,GET,OPTIONS','access-control-allow-headers':'apikey,authorization,content-type'}
   def send(v,status=200):r.fulfill(status=status,json=v,headers=cors)
   if host not in [O,P]:r.abort();return
   if q.method=='OPTIONS':r.fulfill(status=204,headers=cors,body='');return
   if host==O and q.method=='GET' and u.path.startswith(base):
    try:
     with urlopen(Request(relay+u.path+('?' +u.query if u.query else ''),method=q.method),timeout=30) as x:r.fulfill(status=x.status,body=x.read(),headers={k:v for k,v in x.headers.items() if k.lower() not in ['connection','transfer-encoding','date','server','content-length']})
    except HTTPError as e:r.fulfill(status=e.code,body=e.read(),content_type='application/json')
    return
   if q.method=='POST':calls.append((u.path,q.post_data_json))
   if u.path=='/v11/api/private-studio-sites':return send({'ok':True,'siteId':site,'revision':rev,'state':state})
   if u.path=='/v11/api/private-studio-direct-readiness':
    assert q.post_data_json=={'siteId':site,'siteRevision':rev};count=issue['count'];return send({'ok':True,'siteId':site,'siteRevision':rev,'reviewStamp':('a' if count else 'b')*64,'placements':[{'pageId':page,'blockId':block,'kind':'channel','directCount':count,'staleCount':0,'unavailable':False}],'issueCount':int(count>0),'state':'needs-review' if count else 'clear','publishEnabled':False})
   if u.path=='/v11/api/private-studio-mixed-rights-review':return send({'ok':True,'siteId':site,'siteRevision':rev,'state':'current','reviewStamp':'c'*64,'publishEnabled':False,'placements':[{'pageId':page,'blockId':block,'bindingRevision':1,'state':'current','entries':[{'position':0,'kind':'video','title':'Native fixture','audience':'owner-only','hold':'private-native','requestedVisibility':'private','rightsState':'not-eligible'}]}]})
   if u.path=='/v11/api/private-studio-mixed-summary':return send({'ok':True,'siteId':site,'siteRevision':rev,'bindings':[{'pageId':page,'blockId':block,'bindingRevision':1,'placementPresent':True,'designCurrent':True}]})
   if u.path=='/v11/api/studio-release-candidates':return send({'ok':True,'siteId':site,'revision':rev,'candidates':[]})
   if u.path=='/v11/api/accessibility-preferences':return send({'ok':True,'revision':2,'preferences':{'font':100,'contrast':0,'motion':False,'sound':100}})
   return send({'ok':False},404)
  c.route('**/*',route);pg.goto(O+base+'studio'+suffix);expect(pg.locator('#draftStatus')).to_have_text('Saved account design. Nothing published.');pg.get_by_role('button',name='Release preparation',exact=True).click();pane=pg.locator('#studio-tool-release');expect(pane).to_be_visible()
  pane.get_by_role('button',name='Check saved website').click();warn=pane.get_by_role('region',name='Direct links in saved Studio groups');expect(warn).to_be_visible();expect(warn.get_by_text('1 direct link not included',exact=False)).to_be_visible();expect(pane.get_by_role('button',name='Save private candidate')).to_be_disabled()
  pane.get_by_role('button',name='Review mixed playback readiness').click();expect(pane.locator('#accountMixedReviewResults724').get_by_text('1 direct link not included',exact=False)).to_be_visible();expect(pane.locator('#accountMixedReviewResults724').get_by_text('Native fixture',exact=False)).to_be_visible()
  assert not any(path=='/v11/api/studio-release-candidates' and cmd.get('action','').startswith('capture') for path,cmd in calls)
  issue['count']=0;pane.get_by_role('button',name='Check saved website').click();expect(pane.get_by_text('No direct-link exclusions were found',exact=False)).to_be_visible();expect(pane.get_by_role('button',name='Save private candidate')).to_be_enabled()
  assert not errors,errors;assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1');c.close();print('PASS exact existing Studio general and mixed review warning, capture disabled with excluded direct links, cleared on fresh check, native entries retained, no capture or publication width '+str(width),flush=True)
 b.close()
