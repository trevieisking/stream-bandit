from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json
root=Path(__file__).parent;o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-my-channel-v11.0.001-build-018-test.html'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for w in (320,390,1366):
  ctx=b.new_context(viewport={'width':w,'height':800},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page();page.set_default_timeout(7000);errors=[];calls=[]
  state={'name':'Original Channel','about':'Original description','revision':0,'custom':False}
  def route(r):
   q=r.request;u=urlsplit(q.url)
   if u.path==path and u.netloc==urlsplit(o).netloc:r.fulfill(status=200,headers=json.loads((root/'headers.json').read_text()),body=(root/'channel.html').read_text());return
   h={'access-control-allow-origin':o,'access-control-allow-methods':'POST,GET,OPTIONS','access-control-allow-headers':'authorization,apikey,content-type'}
   if q.method=='OPTIONS':r.fulfill(status=204,headers=h);return
   if u.path.endswith('/sb-v11-browse-read'):
    r.fulfill(status=200,headers=h,json={'ok':True,'profile':{'name':'Original Channel','about':'Original description','artwork':'','avatar':''},'channels':[],'playlists':[],'movies':[]});return
   if '/rest/v1/rpc/sb_v11_my_channel_identity_' in u.path:
    assert q.all_headers()['authorization']=='Bearer a.b.c';d=q.post_data_json;calls.append((u.path,d))
    if u.path.endswith('_read'):r.fulfill(status=200,headers=h,json=state);return
    if d['p_revision']!=state['revision']:r.fulfill(status=200,headers=h,body='null',content_type='application/json');return
    if u.path.endswith('_save'):
     state.update(name=d['p_name'],about=d['p_about'],revision=state['revision']+1,custom=True)
    elif u.path.endswith('_reset'):
     assert d['p_confirm'] is True;state.update(name='Original Channel',about='Original description',revision=state['revision']+1,custom=False)
    r.fulfill(status=200,headers=h,json=state);return
   if u.path=='/v11/api/accessibility-preferences':r.fulfill(status=200,json={'ok':True,'revision':2,'preferences':{'font':100,'contrast':0,'motion':False,'sound':100}});return
   r.fulfill(status=403,headers=h,json={'ok':False})
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(o+path)
  edit=page.get_by_role('button',name='Edit channel details',exact=True);expect(edit).to_be_enabled();edit.click()
  d=page.get_by_role('dialog',name='Edit channel details');expect(d).to_be_visible();box=d.bounding_box();assert box['width']>=w-2 and box['height']>=798,(box,d.evaluate("e=>[e.getAttribute('style'),getComputedStyle(e).width,getComputedStyle(e).height,getComputedStyle(e).maxWidth,getComputedStyle(e).maxHeight]"))
  d.get_by_label('Channel name').fill('Discarded');d.get_by_role('button',name='Cancel').click();expect(page.get_by_role('heading',name='Original Channel')).to_be_visible()
  edit.click();d.get_by_label('Channel name').fill('Updated Channel');d.get_by_label('Channel description').fill('Updated description');d.get_by_role('button',name='Save channel details').click();expect(page.get_by_role('heading',name='Updated Channel')).to_be_visible();expect(d).to_have_count(0)
  page.reload();expect(page.get_by_role('heading',name='Updated Channel')).to_be_visible();expect(edit).to_be_enabled();edit.click();d.get_by_role('button',name='Restore original').click();expect(d.get_by_text('Confirm restoration first.')).to_be_visible();d.get_by_label('Restore original profile name and description').check();d.get_by_role('button',name='Restore original').click();expect(page.get_by_role('heading',name='Original Channel')).to_be_visible();expect(edit).to_be_enabled();edit.click();state['revision']+=1;d.get_by_label('Channel name').fill('Stale name');d.get_by_role('button',name='Save channel details').click();expect(d.get_by_text('Could not confirm the change. Close and reopen this page to check the current version.')).to_be_visible();d.get_by_role('button',name='Cancel').click();expect(page.get_by_role('heading',name='Original Channel')).to_be_visible();expect(edit).to_be_disabled();assert not errors,errors
  print(f'PASS {w}: full page overlay, cancel, save, readback, exact reset')
  ctx.close()
 b.close()
