from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit,parse_qs
import json,base64
root=Path(__file__).parent;o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-my-channel-v11.0.001-build-018-test.html'
C='11111111-1111-4111-8111-111111111111';P='22222222-2222-4222-8222-222222222222';PUB='33333333-3333-4333-8333-333333333333';F='44444444-4444-4444-8444-444444444444'
K='55555555-5555-4555-8555-555555555555';L='66666666-6666-4666-8666-666666666666';OTHERK='77777777-7777-4777-8777-777777777777'
red=base64.b64encode((root/'red.webp').read_bytes()).decode();blue=base64.b64encode((root/'blue.webp').read_bytes()).decode()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for w in (320,390,1366):
  ctx=b.new_context(viewport={'width':w,'height':850},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page();page.set_default_timeout(8500);errors=[];calls=[];states={C:{'revision':1,'webp':red},P:{'revision':1,'webp':blue},K:{'revision':1,'webp':red},L:{'revision':0,'webp':None}};mode=['ok'];collectionsMode=['ok'];collectionCalls=[]
  def route(r):
   q=r.request;u=urlsplit(q.url)
   if u.path==path and u.netloc==urlsplit(o).netloc:r.fulfill(status=200,headers=json.loads((root/'headers.json').read_text()),body=(root/'channel.html').read_text());return
   h={'access-control-allow-origin':o,'access-control-allow-methods':'POST,GET,OPTIONS','access-control-allow-headers':'authorization,apikey,content-type'}
   if q.method=='OPTIONS':r.fulfill(status=204,headers=h);return
   if u.path.endswith('/sb-v11-browse-read'):
    if parse_qs(u.query).get('scope')==['collections']:
     assert q.all_headers()['authorization']=='Bearer a.b.c';collectionCalls.append(q.url)
     if collectionsMode[0]=='deny':r.fulfill(status=403,headers=h,json={'ok':False});return
     rows=[{'id':K,'name':'Same collection','own':True,'items':[]},{'id':L,'name':'Same collection','own':True,'items':[]},{'id':OTHERK,'name':'Foreign collection','own':False,'items':[]}]
     if collectionsMode[0]=='duplicate':rows.append(rows[0])
     if collectionsMode[0]=='changed':page.evaluate("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'x.y.z',until:Date.now()+600000}))")
     r.fulfill(status=200,headers=h,json={'ok':True,'collections':rows,'movies':[]});return
    channels=[{'id':C,'name':'Fictional extra channel','own':True,'items':[]},{'id':F,'name':'Foreign channel','own':False,'items':[]}]
    playlists=[{'id':P,'name':'Fictional playlist','own':True,'public':False,'items':[]},{'id':PUB,'name':'Public playlist','own':True,'public':True,'items':[]}]
    r.fulfill(status=200,headers=h,json={'ok':True,'profile':{'name':'Fictional Channel','about':'Fictional description','artwork':'','avatar':''},'channels':channels,'playlists':playlists,'movies':[]});return
   if u.path=='/v11/api/private-group-cover':
    assert q.all_headers()['authorization']=='Bearer a.b.c';d=q.post_data_json;assert d['id'] in states and d['kind']==('channel' if d['id']==C else 'playlist' if d['id']==P else 'collection');calls.append(d);state=states[d['id']];changed=False
    if mode[0]=='deny':r.fulfill(status=403,json={'ok':False});return
    if d['action']!='read':
     if d['revision']!=state['revision']:r.fulfill(status=409,json={'ok':False});return
     if d['action']=='remove':assert d['confirm'] is True
     state.update(revision=state['revision']+1,webp=d.get('webp'));changed=True
    r.fulfill(status=200,json={'ok':True,'kind':d['kind'],'id':d['id'],**state,'changed':changed});return
   if u.path=='/v11/api/accessibility-preferences':r.fulfill(status=200,json={'ok':True,'revision':2,'preferences':{'font':100,'contrast':0,'motion':False,'sound':100}});return
   r.fulfill(status=403,headers=h,json={'ok':False})
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept());page.goto(o+path)
  expect(page.get_by_role('heading',name='Your collections (2)')).to_be_visible();expect(page.get_by_role('link',name='Foreign collection')).to_have_count(0);expect(page.locator('a[href*="'+K+'"]')).to_be_visible();expect(page.locator('a[href*="'+L+'"]')).to_be_visible()
  for title in ('Fictional extra channel','Fictional playlist','Foreign channel','Public playlist'):expect(page.get_by_role('link',name=title,exact=True)).to_be_visible()
  expect(page.get_by_role('button',name='Edit cover of Foreign channel')).to_have_count(0);expect(page.get_by_role('button',name='Edit cover of Public playlist')).to_have_count(0)
  for title,key in [('Fictional extra channel',C),('Fictional playlist',P)]:
   button=page.get_by_role('button',name='Edit cover of '+title);button.scroll_into_view_if_needed();expect(button).to_be_visible();button.click();d=page.get_by_role('dialog',name='Edit cover of '+title);expect(d).to_be_visible()
   file=d.locator('input[type=file]');expect(file).to_be_enabled();expect(d.locator('img')).to_be_visible();file.set_input_files(root/'blue.webp' if key==C else root/'red.webp');save=d.get_by_role('button',name='Save cover');expect(save).to_be_enabled();d.get_by_role('button',name='Cancel').click();assert states[key]['revision']==1
  page.get_by_role('button',name='Edit cover of Fictional extra channel').click();d=page.get_by_role('dialog',name='Edit cover of Fictional extra channel');file=d.locator('input[type=file]');expect(file).to_be_enabled();file.set_input_files(root/'blue.webp');save=d.get_by_role('button',name='Save cover');expect(save).to_be_enabled();save.click();expect(d.get_by_text('Private cover saved.')).to_be_visible();d.get_by_role('button',name='Cancel').click();assert states[C]['revision']==2 and states[P]['revision']==1
  page.reload();page.get_by_role('button',name='Edit cover of Fictional extra channel').click();d=page.get_by_role('dialog',name='Edit cover of Fictional extra channel');remove=d.get_by_role('button',name='Remove private cover');expect(remove).to_be_enabled();remove.click();expect(d.get_by_text('Private cover removed. Existing artwork and group details are unchanged.')).to_be_visible();d.get_by_role('button',name='Cancel').click();assert states[C]['revision']==3 and states[P]['revision']==1
  co=page.locator('.v11-channel-group-shortcut').filter(has=page.locator('a[href*="'+K+'"]'));co.get_by_role('button',name='Edit cover of Same collection').click();d=page.get_by_role('dialog',name='Edit cover of Same collection');expect(d.locator('input[type=file]')).to_be_enabled();d.locator('input[type=file]').set_input_files(root/'blue.webp');save=d.get_by_role('button',name='Save cover');expect(save).to_be_enabled();save.click();expect(d.get_by_text('Private cover saved.')).to_be_visible();d.get_by_role('button',name='Cancel').click();assert states[K]['revision']==2 and states[L]['revision']==0
  mode[0]='deny';page.get_by_role('button',name='Edit cover of Fictional playlist').click();d=page.get_by_role('dialog',name='Edit cover of Fictional playlist');expect(d.get_by_text('Could not verify the cover. Nothing has been confirmed.')).to_be_visible();expect(d.locator('input[type=file]')).to_be_disabled();assert states[P]['revision']==1;d.get_by_role('button',name='Cancel').click()
  mode[0]='ok';collectionsMode[0]='deny';page.reload();expect(page.get_by_text('Could not check your collections. Other channel information is unchanged.')).to_be_visible();expect(page.get_by_role('link',name='Fictional extra channel')).to_be_visible();expect(page.get_by_role('link',name='Same collection')).to_have_count(0)
  collectionsMode[0]='duplicate';page.get_by_role('button',name='Retry collections').click();expect(page.get_by_text('Could not check your collections. Other channel information is unchanged.')).to_be_visible();expect(page.get_by_role('link',name='Same collection')).to_have_count(0)
  collectionsMode[0]='ok';page.get_by_role('button',name='Retry collections').click();expect(page.get_by_role('heading',name='Your collections (2)')).to_be_visible()
  collectionsMode[0]='changed';page.reload();page.wait_for_timeout(500);expect(page.get_by_role('link',name='Same collection')).to_have_count(0);assert not errors,errors
  print(f'PASS {w}: owned collections exact IDs, foreign isolation, cover update, prior groups, retry/malformed and changed session')
  ctx.close()
 b.close()
