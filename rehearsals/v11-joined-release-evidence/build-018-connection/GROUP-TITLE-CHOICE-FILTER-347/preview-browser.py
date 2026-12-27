from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json
root=Path(__file__).parent;origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site'
G='11111111-1111-4111-8111-111111111111'
ids=['00000000-0000-4000-8000-'+str(i).zfill(12) for i in range(1,7)]
titles=[{'id':ids[i],'title':name,'year':year,'privateUpload':i==2} for i,(name,year) in enumerate([('Fictional Alpha','2026'),('Fictional Café','2025'),('Fictional Beta','2026'),('Fictional Gamma','2024'),('Fictional Delta','2023'),('Fictional Epsilon','2022')])]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for kind in ['channel','collection']:
  plural=kind+'s';path='/v11/connected/stream-bandit-'+plural+'-v11.0.001-build-018-test.html'
  headers=json.loads((root/(plural+'-headers.json')).read_text())
  for width in (320,390,1366):
   ctx=b.new_context(viewport={'width':width,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
   page=ctx.new_page();errors=[];calls=[];order=[ids[1],ids[2]];stale=False;deny=False
   def route(r):
    req=r.request;u=urlsplit(req.url)
    if u.path==path and u.netloc==urlsplit(origin).netloc:r.fulfill(status=200,headers=headers,body=(root/(plural+'.html')).read_text());return
    if req.url==origin+'/favicon.ico':r.fulfill(status=204);return
    if u.path=='/v11/api/private-creator-groups':
     assert req.all_headers()['authorization']=='Bearer a.b.c';v=req.post_data_json;calls.append(v);assert v['kind']==kind
     if deny:r.fulfill(status=403,json={'ok':False});return
     if v['action']=='read':r.fulfill(status=200,json={'ok':True,'groups':[{'id':G,'kind':kind,'name':'Fictional group','description':'Description','titleCount':len(order),'placementCount':0}]});return
     if v['action']=='titles':assert v['id']==G;r.fulfill(status=200,json={'ok':True,'id':G,'kind':kind,'name':'Fictional group','ordered':order,'titles':titles});return
     if v['action']=='save-titles':
      assert v['id']==G and v['expected']==order
      if stale:r.fulfill(status=409,json={'ok':False});return
      assert v['order']==[ids[1],ids[0],ids[2]];order[:]=v['order'];r.fulfill(status=200,json={'ok':True,'id':G,'kind':kind,'name':'Fictional group','ordered':order,'titles':titles});return
     r.fulfill(status=403,json={'ok':False});return
    # All other backend calls are refused locally; no network.
    r.fulfill(status=403,json={'ok':False},headers={'Access-Control-Allow-Origin':origin})
   ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(origin+path)
   page.locator('#v11DraftGroupShow').click();manage=page.get_by_role('button',name='Manage titles in Fictional group',exact=True);expect(manage).to_be_visible()
   manage.click();dlg=page.locator('#v11DraftGroupDialog');expect(dlg).to_be_visible();search=dlg.locator('#v11DraftGroupSearch');count=dlg.locator('#v11DraftGroupSearchCount');choices=dlg.locator('#v11DraftGroupChoices');selected=dlg.locator('#v11DraftGroupSelection')
   expect(count).to_contain_text('6 of 6');expect(selected.locator('li')).to_have_count(2)
   search.fill('cafe 2025');expect(count).to_contain_text('1 of 6');expect(choices.get_by_label('Fictional Café · 2025')).to_be_checked()
   search.fill('alpha 2026');expect(count).to_contain_text('1 of 6');choices.get_by_label('Fictional Alpha · 2026').check()
   search.press('Enter');expect(dlg).to_be_visible();assert not any(v['action']=='save-titles' for v in calls)
   search.fill('nonexistent');expect(count).to_contain_text('0 of 6');expect(choices.locator('label:visible')).to_have_count(0);expect(selected.locator('li')).to_have_count(3)
   selected.get_by_role('button',name='Move Fictional Alpha · 2026 earlier').click();search.fill('');expect(count).to_contain_text('6 of 6');expect(choices.get_by_label('Fictional Alpha · 2026')).to_be_checked();expect(choices.get_by_label('Fictional Beta · 2026 · Private upload')).to_be_checked()
   assert selected.locator('li').all_text_contents()[0].startswith('Fictional Café')
   assert selected.locator('li').all_text_contents()[1].startswith('Fictional Alpha')
   stale=True;dlg.get_by_role('button',name='Save title order').click();expect(dlg.locator('#v11DraftGroupFeedback')).to_contain_text('This draft changed');assert order==[ids[1],ids[2]]
   dlg.get_by_role('button',name='Cancel').click();expect(dlg).to_be_hidden();expect(choices.locator('label')).to_have_count(0);expect(search).to_have_value('')
   stale=False;manage.click();expect(count).to_contain_text('6 of 6');search.fill('alpha');choices.get_by_label('Fictional Alpha · 2026').check();selected.get_by_role('button',name='Move Fictional Alpha · 2026 earlier').click();dlg.get_by_role('button',name='Save title order').click();expect(dlg).to_be_hidden();assert order==[ids[1],ids[0],ids[2]]
   manage.click();expect(count).to_contain_text('6 of 6');search.fill('beta');dlg.get_by_role('button',name='Cancel').click();expect(choices.locator('label')).to_have_count(0);deny=True;manage.click();expect(dlg.locator('#v11DraftGroupFeedback')).to_contain_text('Could not verify');expect(search).to_be_disabled();expect(choices.locator('label')).to_have_count(0)
   dlg.get_by_role('button',name='Cancel').click();assert not errors,errors;assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1');print('PASS',kind,width,'filter accents/year/no results, no save on Enter, preserves selection/order, stale/denied, clears on close')
   ctx.close()
 b.close()
