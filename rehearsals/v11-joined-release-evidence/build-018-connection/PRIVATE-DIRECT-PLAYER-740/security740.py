from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json
from pathlib import Path
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';CHILD=O+'/v11/connected/private-direct-player-740-sandbox.html';A='https://attacker.example.com';MEDIA='https://media.example.com/redirect.mp4';BAD='https://different.example.com/fixture.mp4'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 c=b.new_context();seen=[];errs=[]
 def route(r):
  q=r.request
  if q.url==CHILD:r.fulfill(path='child740.html',headers=json.loads(Path('child740-headers.json').read_text()));return
  if q.url in [O+'/fixture-parent',A+'/fixture-parent']:
   # Fictional test parent. No account data or live site requests.
   r.fulfill(content_type='text/html',body=f'<iframe id="child" sandbox="allow-scripts" referrerpolicy="no-referrer" src="{CHILD}"></iframe><script>let ch=new MessageChannel();let f=document.getElementById("child");f.onload=()=>{{ch.port1.onmessage=e=>{{if(e.data.type==="request-play")ch.port1.postMessage({{type:"start"}})}};ch.port1.start();f.contentWindow.postMessage({{type:"direct-video-init",url:"{MEDIA}"}},"*",[ch.port2])}}</script>');return
  seen.append(q.url)
  if q.url==MEDIA:
   assert q.headers.get('origin')=='null';assert not any(k in q.headers for k in ['cookie','referer','authorization'])
   r.fulfill(status=302,headers={'location':BAD,'access-control-allow-origin':'*'});return
  r.abort()
 c.route('**/*',route)
 page=c.new_page();page.on('pageerror',lambda e:errs.append(str(e)))
 page.goto(CHILD);expect(page.get_by_role('button',name='Load selected video')).to_be_disabled();assert not seen
 page.goto(A+'/fixture-parent');fr=page.frame_locator('#child');expect(fr.get_by_role('button',name='Load selected video')).to_have_count(0);assert not seen
 page.goto(O+'/fixture-parent');fr=page.frame_locator('#child');expect(fr.get_by_role('button',name='Load selected video')).to_be_enabled();assert not seen
 fr.get_by_role('button',name='Load selected video').click();v=fr.locator('video');expect(v).to_be_visible();v.evaluate("v=>{v.muted=true;v.play().catch(()=>{})}")
 expect(fr.get_by_text('The source or browser did not permit playback.',exact=False)).to_be_visible()
 assert seen and all(u==MEDIA for u in seen),seen
 assert not errs,errs
 print('PASS child standalone inert and foreign parent denied by frame ancestors; no source request before explicit load; opaque no credentials/referrer; second CSP blocks redirect to different origin',flush=True)
 b.close()
