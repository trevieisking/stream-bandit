from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json
root=Path(__file__).parent;o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-my-channel-v11.0.001-build-018-test.html'
prefix='https://xzxqfrvqdgkzwujbkdbk.supabase.co/storage/v1/object/public/stream-bandit-images/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for w in (320,390,1366):
  ctx=b.new_context(viewport={'width':w,'height':800},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page();page.set_default_timeout(9000);errors=[];calls=[];states={k:{'revision':0,'webp':None} for k in ['avatar','banner']}
  def route(r):
   q=r.request;u=urlsplit(q.url)
   if u.path==path and u.netloc==urlsplit(o).netloc:r.fulfill(status=200,headers=json.loads((root/'headers.json').read_text()),body=(root/'channel.html').read_text());return
   h={'access-control-allow-origin':o,'access-control-allow-methods':'POST,GET,OPTIONS','access-control-allow-headers':'authorization,apikey,content-type'}
   if q.method=='OPTIONS':r.fulfill(status=204,headers=h);return
   if q.url.startswith(prefix):r.fulfill(status=200,content_type='image/webp',body=(root/'blue.webp').read_bytes());return
   if u.path.endswith('/sb-v11-browse-read'):
    r.fulfill(status=200,headers=h,json={'ok':True,'profile':{'name':'Fictional Channel','about':'Fictional description','artwork':prefix+'banner.webp','avatar':prefix+'avatar.webp'},'channels':[],'playlists':[],'movies':[]});return
   if u.path=='/v11/api/private-channel-image':
    assert q.all_headers()['authorization']=='Bearer a.b.c';d=q.post_data_json;assert 'id' not in d and 'owner' not in d;calls.append(d);state=states[d['kind']];changed=False
    if d['action']!='read':
     if d['revision']!=state['revision']:r.fulfill(status=409,json={'ok':False});return
     if d['action']=='remove':assert d['confirm'] is True
     state.update(revision=state['revision']+1,webp=d.get('webp'));changed=True
    r.fulfill(status=200,json={'ok':True,'kind':d['kind'],**state,'changed':changed});return
   if u.path=='/v11/api/accessibility-preferences':r.fulfill(status=200,json={'ok':True,'revision':2,'preferences':{'font':100,'contrast':0,'motion':False,'sound':100}});return
   r.fulfill(status=403,headers=h,json={'ok':False})
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept());page.goto(o+path)
  for kind in ('banner','avatar'):
   edit=page.get_by_role('button',name='Edit '+kind,exact=True);expect(edit).to_be_visible();edit.click();d=page.get_by_role('dialog',name='Edit '+kind)
   expect(d).to_be_visible();box=d.bounding_box();assert box['width']>=w-2 and box['height']>=798,box
   file=d.locator('input[type=file]');expect(file).to_be_enabled();file.set_input_files(root/'red.webp');save=d.get_by_role('button',name='Save image');expect(save).to_be_enabled();d.get_by_role('button',name='Cancel').click();assert states[kind]['revision']==0
   edit.click();expect(file).to_be_enabled();file.set_input_files(root/'red.webp');expect(save).to_be_enabled();save.click();expect(d.get_by_text('Private image saved.',exact=True)).to_be_visible();d.get_by_role('button',name='Cancel').click();expect(page.locator('.v11-channel-private-'+kind)).to_be_visible()
  page.reload()
  expect(page.locator('.v11-channel-private-banner')).to_be_visible();expect(page.locator('.v11-channel-private-avatar')).to_be_visible()
  page.get_by_role('button',name='Edit avatar',exact=True).click();d=page.get_by_role('dialog',name='Edit avatar');remove=d.get_by_role('button',name='Restore original image');expect(remove).to_be_enabled();remove.click();expect(d.get_by_text('Original profile image restored. Other images remain unchanged.',exact=True)).to_be_visible();d.get_by_role('button',name='Cancel').click()
  expect(page.locator('.v11-channel-private-avatar')).to_have_count(0);expect(page.locator('.v11-channel-banner-avatar > img')).to_be_visible();expect(page.locator('.v11-channel-private-banner')).to_be_visible();assert states['banner']['revision']==1
  assert not errors,errors
  print(f'PASS {w} full-page avatar/banner editing, cancel, save, refresh, restore original independently')
  ctx.close()
 b.close()
