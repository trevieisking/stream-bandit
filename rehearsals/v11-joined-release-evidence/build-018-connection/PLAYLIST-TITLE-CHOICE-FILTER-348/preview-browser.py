from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json
root=Path(__file__).parent;origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site'
path='/v11/connected/stream-bandit-playlists-v11.0.001-build-018-test.html';headers=json.loads((root/'playlists-headers.json').read_text())
ids=['00000000-0000-4000-8000-'+str(i).zfill(12) for i in range(1,8)];D=ids[5];E=ids[6]
titles=[{'id':ids[i],'title':name,'privateUpload':i==2} for i,name in enumerate(['Fictional Alpha','Fictional Café','Fictional Beta','Fictional Gamma','Fictional Delta'])]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for width in (320,390,1366):
  ctx=b.new_context(viewport={'width':width,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page();errors=[];calls=[];order=[ids[1],ids[2]];revision=4;stale=False;deny=False
  def rec(d):return {'ok':True,'state':'private-draft','draftId':d,'legacyId':None,'name':'Fictional playlist' if d==D else 'Other playlist','ordered':order if d==D else [ids[4]],'revision':revision if d==D else 1,'base':[]}
  def route(r):
   global revision
   req=r.request;u=urlsplit(req.url)
   if u.path==path and u.netloc==urlsplit(origin).netloc:r.fulfill(status=200,headers=headers,body=(root/'playlists.html').read_text());return
   if req.url==origin+'/favicon.ico':r.fulfill(status=204);return
   if u.path=='/v11/api/private-mixed-playlist-draft':
    assert req.all_headers()['authorization']=='Bearer a.b.c';v=req.post_data_json;calls.append(v)
    if deny:r.fulfill(status=403,json={'ok':False});return
    if v['action']=='choices':r.fulfill(status=200,json={'ok':True,'drafts':[{'id':D,'legacyId':None,'name':'Fictional playlist','parentAvailable':True,'placementCount':0,'revision':revision},{'id':E,'legacyId':None,'name':'Other playlist','parentAvailable':True,'placementCount':0,'revision':1}],'parents':[],'titles':titles,'moreParents':False,'moreTitles':False});return
    if v['action']=='standalone-read':r.fulfill(status=200,json=rec(v['draftId']));return
    if v['action']=='standalone-save':
     assert v['draftId']==D and v['revision']==revision
     if stale:r.fulfill(status=409,json={'ok':False});return
     assert v['order']==[ids[1],ids[0],ids[2]];order[:]=v['order'];revision+=1;r.fulfill(status=200,json=rec(D));return
    r.fulfill(status=403,json={'ok':False});return
   r.fulfill(status=403,json={'ok':False},headers={'Access-Control-Allow-Origin':origin})
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(origin+path)
  dlg=page.locator('#mixedPlaylistDialog');page.locator('#mixedPlaylistOpen').click();dlg.get_by_role('button',name='Open Fictional playlist',exact=True).click();search=dlg.locator('#mixedTitleSearch');count=dlg.locator('#mixedTitleSearchCount');select=dlg.locator('#mixedAddTitle');add=dlg.get_by_role('button',name='Add selected title',exact=True)
  expect(count).to_contain_text('3 of 3');search.fill('cafe');expect(count).to_contain_text('0 of 3');expect(add).to_be_disabled();expect(select).to_be_disabled();search.fill('alpha');expect(count).to_contain_text('1 of 3');expect(select).to_have_value(ids[0]);search.press('Enter');assert not any(v['action']=='standalone-save' for v in calls)
  add.click();expect(count).to_contain_text('0 of 2');expect(search).to_have_value('alpha');expect(add).to_be_disabled();dlg.get_by_role('button',name='Move Fictional Alpha earlier').click();search.fill('');expect(count).to_contain_text('2 of 2')
  stale=True;dlg.get_by_role('button',name='Save private order').click();expect(dlg.locator('#mixedPlaylistStatus')).to_contain_text('Unable to confirm');assert order==[ids[1],ids[2]];expect(search).to_have_count(0)
  dlg.locator('#mixedPlaylistClose').click();page.locator('#mixedPlaylistOpen').click();dlg.get_by_role('button',name='Open Fictional playlist',exact=True).click();expect(search).to_have_value('');search.fill('alpha');add.click();dlg.get_by_role('button',name='Move Fictional Alpha earlier').click();stale=False;dlg.get_by_role('button',name='Save private order').click();expect(dlg.locator('#mixedPlaylistStatus')).to_contain_text('Private title order saved');assert order==[ids[1],ids[0],ids[2]];expect(add).to_be_disabled()
  dlg.get_by_role('button',name='Back to private playlists').click();dlg.get_by_role('button',name='Open Other playlist',exact=True).click();expect(search).to_have_value('');expect(count).to_contain_text('4 of 4');dlg.locator('#mixedPlaylistClose').click();expect(search).to_have_count(0)
  deny=True;page.locator('#mixedPlaylistOpen').click();expect(dlg.locator('#mixedPlaylistStatus')).to_contain_text('Unable to confirm');expect(search).to_have_count(0);dlg.locator('#mixedPlaylistClose').click()
  assert not errors,errors;assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1');print('PASS',width,'filtered available titles, no duplicate, preserves order, stale/denied, different draft resets, close clears')
  ctx.close()
 b.close()
