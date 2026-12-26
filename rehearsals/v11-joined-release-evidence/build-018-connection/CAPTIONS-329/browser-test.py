from playwright.sync_api import sync_playwright,expect
from pathlib import Path
from urllib.parse import urlsplit
import json
root=Path(__file__).parent;origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';url=origin+'/v11/connected/stream-bandit-player-v11.0.001-build-018-test.html';headers=json.loads((root/'caption-fixture-headers.json').read_text())
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for width in (320,390,1366):
  ctx=b.new_context(viewport={'width':width,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page();calls=[];preferred=[True];deny=[False];late=[False];pending=[];errors=[]
  def route(r):
   q=r.request;u=urlsplit(q.url)
   if q.url==url:r.fulfill(status=200,content_type='text/html',headers=headers,body=(root/'caption-fixture.html').read_text());return
   if q.url==origin+'/v11/api/account-private-preferences':
    assert q.all_headers()['authorization']=='Bearer a.b.c' and q.post_data_json=={'action':'read'};calls.append(q.post_data_json)
    if late[0]:pending.append(r);return
    if deny[0]:r.fulfill(status=403,json={'ok':False});return
    r.fulfill(status=200,json={'ok':True,'revision':2,'captions':preferred[0],'previewAudience':'owner_only'});return
   r.abort()
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url)
  btn=page.get_by_role('button',name='Apply saved captions',exact=True);status=page.locator('#v11-native-captions-preference [role=status]');expect(btn).to_be_visible()
  btn.click();expect(status).to_contain_text('No native captions');assert not calls
  page.evaluate("""()=>{const v=document.querySelector('video');window.tracks=[v.addTextTrack('subtitles','French','fr'),v.addTextTrack('captions','English','en'),v.addTextTrack('chapters','Chapters','en')];for(const t of tracks)t.mode='disabled';tracks[2].mode='hidden';v.volume=.65;}""")
  btn.click();expect(status).to_contain_text('captions on');assert page.evaluate("tracks.map(t=>t.mode)")==['disabled','showing','hidden'];assert page.evaluate("document.querySelector('video').volume")==.65
  page.evaluate("tracks[1].mode='disabled';tracks[0].mode='showing'");btn.click();expect(status).to_contain_text('captions on');assert page.evaluate("tracks.map(t=>t.mode)")==['showing','disabled','hidden']
  preferred[0]=False;btn.click();expect(status).to_contain_text('captions off');assert page.evaluate("tracks.map(t=>t.mode)")==['disabled','disabled','hidden']
  deny[0]=True;btn.click();expect(status).to_contain_text('unavailable');assert page.evaluate("tracks.map(t=>t.mode)")==['disabled','disabled','hidden'];deny[0]=False;preferred[0]=True
  late[0]=True;btn.click();expect(btn).to_be_disabled();page.evaluate("document.querySelector('video').dispatchEvent(new Event('loadstart'))");expect(btn).to_be_enabled();expect(status).to_contain_text('Video changed');assert page.evaluate("tracks.map(t=>t.mode)")==['disabled','disabled','hidden'];late[0]=False
  for r in pending:
   try:r.fulfill(status=200,json={'ok':True,'revision':2,'captions':True,'previewAudience':'owner_only'})
   except Exception:pass
  page.evaluate("document.querySelector('video').remove()");expect(btn).to_have_count(0)
  page.evaluate("const v=document.createElement('video');v.width=220;v.height=130;document.querySelector('.queue-stage').append(v)");expect(btn).to_be_visible();page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(btn).to_have_count(0)
  assert not errors,errors;assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1');print('PASS',width,'actual native tracks: unsupported, on/off, manual selection retained, denied, source-change cancellation, signout, volume unaffected')
  ctx.close()
 b.close()
