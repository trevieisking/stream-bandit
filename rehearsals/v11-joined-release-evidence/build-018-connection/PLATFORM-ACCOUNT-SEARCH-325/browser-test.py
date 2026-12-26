from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json
root=Path(__file__).parent;origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-platform-owner-admin-v11.0.001-build-018-test.html'
headers=json.loads((root/'headers.json').read_text())
def account(i):
 plan='free_viewer' if i==55 else 'old_plan' if i==54 else 'creator_growth'
 return {'displayName':'Fictional account '+str(i).zfill(2),'channel':'Fictional channel '+str(i).zfill(2),'role':'user','adminLevel':'none','status':'review' if i==55 else 'active','plan':plan,'planName':{'free_viewer':'Free Viewer','old_plan':'Unmapped plan','creator_growth':'Creator Growth'}[plan],'canSubmit':False,'self':False}
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for width in [320,390,1366]:
  ctx=browser.new_context(viewport={'width':width,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page();errors=[];unexpected=[];calls=[];deny=[False];rows=[account(i) for i in range(56)]
  def scope(offset,selected,filter=None):
   out={'ok':True,'offset':offset,'hasMore':len(selected)>offset+25,'accounts':selected[offset:offset+25]}
   if filter:out.update({'query':filter['query'],'statusFilter':filter['status'],'planFilter':filter['plan'],'total':len(selected)})
   return out
  def route(r):
   req=r.request;u=urlsplit(req.url)
   if f'{u.scheme}://{u.netloc}'!=origin:unexpected.append(req.url);r.abort();return
   if u.path==path:r.fulfill(status=200,headers=headers,body=(root/'platform.html').read_text());return
   if u.path=='/v11/api/platform-account-search':
    v=req.post_data_json;calls.append(v);assert req.all_headers()['authorization']=='Bearer a.b.c'
    if deny[0]:r.fulfill(status=403,json={'ok':False});return
    selected=[x for x in rows if (not v['query'] or v['query'].lower() in (x['displayName']+' '+x['channel']).lower()) and (v['status']=='all' or x['status']==v['status']) and (v['plan']=='all' or v['plan']=='free' and x['plan']=='free_viewer' or v['plan']=='unmapped' and x['planName']=='Unmapped plan' or x['plan']==v['plan'])]
    r.fulfill(status=200,json=scope(v['offset'],selected,v));return
   if u.path=='/v11/api/platform-account-directory':
    v=req.post_data_json;assert v['action']=='read';r.fulfill(status=200,json=scope(v['offset'],rows));return
   if u.path=='/favicon.ico':r.fulfill(status=204);return
   unexpected.append(req.url);r.abort()
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(origin+path)
  f=page.locator('#real-account-filter-open');expect(f).to_be_disabled();page.locator('#load-real-creators').click();expect(f).to_be_enabled();expect(page.get_by_role('button',name='Review connected account Fictional account 00')).to_be_visible();assert not calls
  def search(query='',status='all',plan='all'):
   f.click();d=page.locator('#real-account-filter');expect(d).to_be_visible();d.locator('#real-account-query').fill(query);d.locator('#real-account-status-filter').select_option(status);d.locator('#real-account-plan-filter').select_option(plan);d.locator('#real-account-filter-apply').click();expect(d).to_be_hidden()
  search('channel 55','review','free');expect(page.locator('#real-creator-status')).to_contain_text('1 matching account across the directory');review=page.get_by_role('button',name='Review connected account Fictional account 55');expect(review).to_be_visible();assert calls[-1]['offset']==0
  review.click();d=page.locator('#real-creator-detail');expect(d).to_be_visible();expect(d).to_contain_text('Free Viewer (free_viewer)');expect(d).to_contain_text('review');d.locator('#close-real-creator').click();expect(d).to_be_hidden()
  search('','active','unmapped');expect(page.get_by_role('button',name='Review connected account Fictional account 54')).to_be_visible();search('','review','unmapped');expect(page.locator('#real-creator-status')).to_contain_text('0 matching accounts');expect(page.locator('#real-creator-list')).to_be_empty()
  search('Fictional','active','creator_growth');expect(page.locator('#real-creator-status')).to_contain_text('54 matching accounts');page.locator('#real-creator-next').click();expect(page.get_by_role('button',name='Review connected account Fictional account 25')).to_be_visible();page.locator('#real-creator-next').click();expect(page.locator('#real-creator-list li')).to_have_count(4)
  f.click();page.locator('#real-account-filter-reset').click();expect(page.get_by_role('button',name='Review connected account Fictional account 00')).to_be_visible();deny[0]=True;search('channel 55');expect(page.locator('#real-creator-status')).to_contain_text('Platform owner access is required');expect(page.locator('#real-creator-list')).to_be_empty()
  deny[0]=False;page.locator('#clear-real-creators').click();page.locator('#load-real-creators').click();expect(f).to_be_enabled();page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(page.locator('#real-creator-list')).to_be_empty();expect(f).to_be_disabled()
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1');assert not errors,errors;assert all(x.startswith(origin) for x in unexpected),unexpected
  print('PASS',width,'full owner-only name/channel/status/plan filter, old page found, exact read-only detail, multiple pages/reset, denied and session clear')
  ctx.close()
 browser.close()
