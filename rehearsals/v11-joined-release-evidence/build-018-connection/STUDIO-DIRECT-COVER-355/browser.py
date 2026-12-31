from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json,copy,base64
root=Path(__file__).parent;origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-site-preview-v11.0.001-build-018-test.html'
headers=json.loads((root/'visitor-headers.json').read_text())
def uid(x):return x*8+'-'+x*4+'-4'+x*3+'-8'+x*3+'-'+x*12
P=uid('a');G=uid('1');H=uid('2');L=uid('3');B=uid('4');C=uid('5');D=uid('6');E=uid('7');F=uid('8');M=uid('9');T=uid('b');form='form-a1'
red=base64.b64encode((root/'red.webp').read_bytes()).decode();blue=base64.b64encode((root/'blue.webp').read_bytes()).decode();jpg='data:image/jpeg;base64,'+base64.b64encode((root/'cover.jpg').read_bytes()).decode()
blocks=[{'id':B,'type':'draft-channel','sourceId':G},{'id':C,'type':'draft-collection','sourceId':H},{'id':D,'type':'draft-playlist','sourceId':L},{'id':E,'type':'draft-playlist','sourceId':L},{'id':F,'type':'draft-video','sourceId':M},{'type':'form','id':form}]
items=[{'id':T,'title':'Fictional title','privateUpload':True}]
media=[{'blockId':b['id'],'id':b['sourceId'],'type':b['type'],'title':t,'items':items} for b,t in zip(blocks[:4],['Channel','Collection','Playlist','Playlist duplicate'])]+[{'blockId':F,'id':M,'type':'draft-video','title':'Fictional direct upload','items':[{'id':M,'title':'Fictional direct upload','privateUpload':True}]}]
fixture={'ok':True,'page':{'id':P,'revision':7,'title':'Fictional website','mode':'video','forms':[{'id':form,'title':'Contact us','fields':[{'id':'answer-0','label':'Message','type':'long','required':True,'options':[]}]}],'blocks':blocks,'media':media}}
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for width in (320,390,1366):
  ctx=browser.new_context(viewport={'width':width,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page();errors=[];calls=[];reads=0;mode='good';held=[];url=origin+path+'?mode=account-pages&page='+P
  def route(r):
   global reads
   req=r.request;u=urlsplit(req.url)
   if u.path==path:r.fulfill(status=200,headers=headers,body=(root/'visitor.html').read_text());return
   if u.path=='/v11/api/private-group-cover':
    assert req.all_headers()['authorization']=='Bearer a.b.c';v=req.post_data_json;assert set(v)=={'action','id','kind'} and v['action']=='read';calls.append(v);assert v['kind']=={G:'private-channel',H:'private-collection',L:'private-playlist'}[v['id']]
    webp=red if v['id']==G else blue if v['id']==L else None
    d={'ok':True,'id':v['id'],'kind':v['kind'],'revision':1 if webp else 0,'webp':webp,'changed':False}
    if mode=='hold' and v['id']==G:held.append((r,d));return
    if mode=='denied' and v['id']==G:r.fulfill(status=403,json={'ok':False});return
    if mode=='bad' and v['id']==L:d['webp']='invalid'
    r.fulfill(status=200,json=d);return
   if u.path=='/v11/api/private-studio-sites':
    assert req.all_headers()['authorization']=='Bearer a.b.c';v=req.post_data_json
    if v['action']=='placed-video-cover':
     assert v=={'action':'placed-video-cover','pageId':P,'revision':7,'blockId':F};calls.append(v);d={'ok':True,'blockId':F,'id':M,'pageId':P,'revision':7,'cover':jpg}
     if mode=='direct-denied':r.fulfill(status=403,json={'ok':False});return
     if mode=='direct-wrong':d['id']=T
     if mode=='direct-bad':d['cover']='data:image/jpeg;base64,/9j/2Q=='
     if mode=='direct-none':d['cover']=None
     r.fulfill(status=200,json=d);return
    if v['action']=='page-view':
     assert v['pageId']==P;reads+=1;d=copy.deepcopy(fixture)
     if mode=='stale' and reads==2:d['page']['revision']=8
     if mode=='moved' and reads==2:d['page']['blocks'][0]['sourceId']=M
     r.fulfill(status=200,json=d);return
    if v['action']=='playback-check':
     assert v['pageId']==P and v['blockId']==B and v['revision']==7
     r.fulfill(status=200,json={'ok':True,'groupType':'draft-channel','expectedCount':1,'unchecked':0,'blocks':[{'blockId':B,'items':items}],'queue':items});return
    r.fulfill(status=403,json={'ok':False});return
   if u.path=='/v11/api/private-studio-genre':
    v=req.post_data_json;assert v['pageId']==P and v['revision']==7;r.fulfill(status=200,json={'ok':True,'pageId':P,'revision':7,'genres':[]});return
   if u.path=='/favicon.ico':r.fulfill(status=204);return
   r.fulfill(status=403,json={'ok':False})
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url)
  slot=lambda b:page.locator('[data-studio-placement-cover="'+b+'"]')
  expect(slot(B).locator('img')).to_have_attribute('src','data:image/webp;base64,'+red);expect(slot(C)).to_contain_text('No saved cover assigned.');expect(slot(D).locator('img')).to_have_attribute('src','data:image/webp;base64,'+blue);expect(slot(E).locator('img')).to_have_attribute('src','data:image/webp;base64,'+blue);expect(slot(F).locator('img')).to_have_attribute('src',jpg);assert len(calls)==4 and reads==2
  expect(page.get_by_role('button',name='Filter by private genre')).to_be_visible();expect(page.locator('[data-site-form]')).to_have_count(1);expect(page.locator('[data-playback-block="'+B+'"]')).to_be_visible()
  for mode in ['stale','moved','denied','bad','direct-denied','direct-wrong','direct-bad','direct-none']:
   reads=0;calls.clear();page.goto(url)
   if mode in ['stale','moved']:
    expect(slot(B)).to_contain_text('Saved page or cover could not be verified.');expect(page.locator('[data-studio-placement-cover] img')).to_have_count(0)
   elif mode=='denied':expect(slot(B)).to_contain_text('Saved cover unavailable.');expect(slot(D).locator('img')).to_be_visible()
   elif mode=='bad':expect(slot(D)).to_contain_text('Saved cover unavailable.');expect(slot(B).locator('img')).to_be_visible()
   elif mode=='direct-none':expect(slot(F)).to_contain_text('No saved cover assigned.');expect(slot(B).locator('img')).to_be_visible()
   else:expect(slot(F)).to_contain_text('Saved cover unavailable.');expect(slot(B).locator('img')).to_be_visible()
   expect(page.locator('[data-playback-block="'+B+'"]')).to_be_visible()
  mode='hold';reads=0;page.goto(url);expect(slot(B)).to_contain_text('Checking saved cover');page.wait_for_timeout(200);assert held
  page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(slot(B)).to_be_empty(timeout=2500)
  try:held[0][0].fulfill(status=200,json=held[0][1])
  except Exception:pass
  expect(page.locator('[data-studio-placement-cover] img')).to_have_count(0);assert not errors,errors;assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  print('PASS',width,'saved private draft exact covers, per group dedupe, stale page and placement denial, malformed/denied, form/genre/playback preserved, session loss clears')
  ctx.close()
 browser.close()
