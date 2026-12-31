from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit,parse_qs
import json
root=Path(__file__).parent;o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-player-v11.0.001-build-018-test.html'
A='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';B='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';V='123456789012345';Y='Z9x8C7v6B5n'
sources={A:{'kind':'vimeo','embed':'https://player.vimeo.com/video/'+V,'watch':'https://vimeo.com/'+V},B:{'kind':'youtube','embed':'https://www.youtube-nocookie.com/embed/'+Y,'watch':'https://www.youtube.com/watch?v='+Y}}
titles={A:'Fictional Vimeo listing',B:'Fictional YouTube listing'}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for W in [320,390,1366]:
  ctx=b.new_context(viewport={'width':W,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page();page.set_default_timeout(8000);errors=[];calls=[];providers=[];mode=['ok']
  def route(r):
   q=r.request;u=urlsplit(q.url)
   if u.netloc in ['player.vimeo.com','vimeo.com','www.youtube.com','www.youtube-nocookie.com']:
    assert 'authorization' not in q.all_headers() and 'apikey' not in q.all_headers() and 'cookie' not in q.all_headers();providers.append(q.url);r.fulfill(status=200,content_type='text/html',body='<html><body>Fictional provider stub; no playback.</body></html>');return
   if u.path==path and u.netloc==urlsplit(o).netloc:r.fulfill(status=200,headers=json.loads((root/'headers.json').read_text()),body=(root/'player.html').read_text());return
   if q.method=='OPTIONS':r.fulfill(status=204,headers={'access-control-allow-origin':o,'access-control-allow-methods':'POST,GET,OPTIONS','access-control-allow-headers':'authorization,apikey,content-type'});return
   hdr={'access-control-allow-origin':o}
   if u.path.endswith('/sb-v11-library-read'):
    r.fulfill(status=200,headers=hdr,json={'ok':True,'items':[{'id':k,'title':v} for k,v in titles.items()],'next':None});return
   if u.path.endswith('/sb-v11-title-playback'):
    assert q.post_data_json['action']=='info';r.fulfill(status=404,headers=hdr,json={'ok':False});return
   if u.path.endswith('/sb-v11-media-source-read'):
    i=parse_qs(u.query)['id'][0];assert q.all_headers()['authorization']=='Bearer a.b.c';calls.append(i)
    if mode[0]=='deny':r.fulfill(status=403,headers=hdr,json={'ok':False,'stage':'owner'});return
    source=dict(sources[i]);title=titles[i]
    if mode[0]=='changed':title='Changed listing'
    r.fulfill(status=200,headers=hdr,json={'ok':True,'id':i,'sample':False,'title':title,'source':source});return
   if u.path=='/v11/api/accessibility-preferences':r.fulfill(status=200,json={'ok':True,'revision':2,'preferences':{'font':100,'contrast':0,'motion':False,'sound':100}});return
   if u.path=='/favicon.ico':r.fulfill(status=204);return
   # no request leaves the fixture; any other provider/media request is denied.
   r.fulfill(status=403,headers=hdr,json={'ok':False})
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(o+path+'?id='+A)
  play=page.get_by_role('button',name='Play on Vimeo',exact=True);watch=page.get_by_role('button',name='Open on Vimeo',exact=True);expect(play).to_be_visible();expect(watch).to_be_visible();expect(page.get_by_role('link',name='Open on Vimeo')).to_have_count(0);assert not providers
  play.click();expect(page.locator('iframe[title="Fictional Vimeo listing on Vimeo"]')).to_be_visible();expect(page.locator('iframe[title="Fictional Vimeo listing on Vimeo"]')).to_have_attribute('src',sources[A]['embed']+'?autoplay=1');expect(page.locator('#content video')).to_have_count(0);assert providers[-1].startswith(sources[A]['embed']);assert len(calls)==2
  before=len(providers);mode[0]='deny';watch.click();expect(page.get_by_text('Access or source changed. No external player was opened.',exact=True)).to_be_visible();expect(page.locator('iframe[title="Fictional Vimeo listing on Vimeo"]')).to_have_count(0);assert len(providers)==before and len(ctx.pages)==1
  mode[0]='changed';watch.click();expect(page.get_by_text('Access or source changed. No external player was opened.',exact=True)).to_be_visible();assert len(providers)==before and len(ctx.pages)==1
  mode[0]='ok'
  # Verify actual same URL after fresh read, no credentials to external provider.
  with ctx.expect_page() as popup:watch.click()
  other=popup.value;other.wait_for_load_state();assert other.url==sources[A]['watch'];other.close()
  # Player 2 is the same connected Player route with an exact verified two-title list.
  page.goto(o+path+'?source=library&list='+A+','+B+'&id='+A);expect(page.get_by_role('button',name='Play on Vimeo',exact=True)).to_be_visible();queue=page.locator('.v11-queue-controls');expect(queue.get_by_role('button',name='Previous',exact=True)).to_be_disabled();page.get_by_role('button',name='Play on Vimeo',exact=True).click();expect(page.locator('iframe[title="Fictional Vimeo listing on Vimeo"]')).to_be_visible()
  queue.get_by_role('button',name='Next',exact=True).click();expect(page.get_by_role('button',name='Play on YouTube',exact=True)).to_be_visible();expect(page.locator('iframe[title="Fictional Vimeo listing on Vimeo"]')).to_have_count(0);expect(page.locator('iframe[title="Fictional YouTube listing on YouTube"]')).to_have_count(0);expect(queue.get_by_role('button',name='Next',exact=True)).to_be_disabled()
  page.get_by_role('button',name='Play on YouTube',exact=True).click();expect(page.locator('iframe[title="Fictional YouTube listing on YouTube"]')).to_have_attribute('src',sources[B]['embed']+'?autoplay=1&playsinline=1');expect(page.locator('#content video')).to_have_count(0)
  queue.get_by_role('button',name='Previous',exact=True).click();expect(page.get_by_role('button',name='Play on Vimeo',exact=True)).to_be_visible();expect(page.locator('iframe[title="Fictional YouTube listing on YouTube"]')).to_have_count(0)
  before=len(providers);page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");page.get_by_role('button',name='Open on Vimeo',exact=True).click();assert len(providers)==before and len(ctx.pages)==1
  page.evaluate("window.dispatchEvent(new Event('pagehide'))");expect(page.get_by_role('button',name='Open on Vimeo',exact=True)).to_have_count(0)
  assert not errors,errors;print('PASS',W,'fictional Vimeo/YouTube exact embed, provider controls, denied and changed original link refused, verified original no auth, Player 2 previous/next replacement, expired session no navigation',flush=True);ctx.close()
 b.close()
