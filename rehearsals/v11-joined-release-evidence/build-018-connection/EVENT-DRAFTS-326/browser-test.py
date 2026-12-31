from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json,uuid
root=Path(__file__).parent;origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-my-channel-v11.0.001-build-018-test.html';headers=json.loads((root/'headers.json').read_text())
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for width in [320,390,1366]:
  ctx=browser.new_context(viewport={'width':width,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page();errors=[];rows={};calls=[];denied=[False]
  def route(r):
   req=r.request;u=urlsplit(req.url)
   if f'{u.scheme}://{u.netloc}'!=origin:r.abort();return
   if u.path==path:r.fulfill(status=200,headers=headers,body=(root/'channel.html').read_text());return
   if u.path=='/v11/api/private-event-drafts':
    v=req.post_data_json;calls.append(v);assert req.all_headers()['authorization']=='Bearer a.b.c'
    if denied[0]:r.fulfill(status=403,json={'ok':False});return
    if v['action']=='read':r.fulfill(status=200,json={'ok':True,'events':list(rows.values())});return
    if v['action']=='delete':
     assert rows[v['id']]['revision']==v['revision'] and v['confirm'];del rows[v['id']];r.fulfill(status=200,json={'ok':True,'id':v['id'],'deleted':True});return
    if v['action']=='edit':assert rows[v['id']]['revision']==v['revision']
    revision=str(uuid.uuid4());rows[v['id']]={k:v[k] for k in ['title','description','id','start','end']}|{'revision':revision};r.fulfill(status=200,json={'ok':True,'id':v['id'],'revision':revision});return
   if u.path=='/favicon.ico':r.fulfill(status=204);return
   r.fulfill(status=401,json={'ok':False})
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(origin+path)
  panel=page.locator('#sb-private-event-drafts');expect(panel).to_be_visible();add=panel.locator('[data-add]');expect(add).to_be_disabled();panel.locator('[data-load]').click();expect(add).to_be_enabled();add.click();dlg=panel.locator('dialog');expect(dlg).to_be_visible()
  box=dlg.bounding_box(); assert box['width']>=width-16 and box['height']>=884,box
  dlg.locator('#sb-event-title').fill('Fictional event');dlg.locator('#sb-event-description').fill('Private rehearsal');dlg.locator('#sb-event-start').fill('2027-01-02T18:00');dlg.locator('#sb-event-end').fill('2027-01-02T17:00');dlg.get_by_role('button',name='Save draft').click();expect(dlg.get_by_role('status')).to_contain_text('End must be after start')
  dlg.locator('#sb-event-end').fill('2027-01-02T20:00');dlg.get_by_role('button',name='Save draft').click();expect(dlg).to_be_hidden();expect(panel.get_by_text('Fictional event',exact=True)).to_be_visible()
  page.reload();panel.locator('[data-load]').click();expect(panel.get_by_text('Fictional event',exact=True)).to_be_visible();panel.get_by_role('button',name='Edit',exact=True).click();dlg.locator('#sb-event-title').fill('Updated event');dlg.get_by_role('button',name='Save draft').click();expect(panel.get_by_text('Updated event',exact=True)).to_be_visible()
  panel.get_by_role('button',name='Delete',exact=True).click();dlg.get_by_role('button',name='Cancel').click();expect(panel.get_by_text('Updated event',exact=True)).to_be_visible();panel.get_by_role('button',name='Delete',exact=True).click();dlg.get_by_role('button',name='Delete draft').click();expect(panel.get_by_text('No private event drafts yet.')).to_be_visible()
  denied[0]=True;panel.locator('[data-load]').click();expect(panel.get_by_role('status').first).to_contain_text('Could not confirm');expect(add).to_be_disabled();denied[0]=False;panel.locator('[data-load]').click();expect(add).to_be_enabled();page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(add).to_be_disabled();expect(panel.locator('[data-events]')).to_be_empty()
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),width
  # Existing My Channel scripts may report blocked fictional account routes but no page error.
  assert not errors,errors
  print('PASS',width,'create/reopen/edit/cancel confirmation/delete, invalid time, signed-out clear, full overlay')
  ctx.close()
 browser.close()
