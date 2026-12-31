from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
from urllib.request import Request,urlopen
from urllib.error import HTTPError
import json,sys
root=Path(__file__).parent;o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';project='https://xzxqfrvqdgkzwujbkdbk.supabase.co';path='/v11/connected/stream-bandit-details-v11.0.001-build-018-test.html';id='11111111-1111-4111-8111-111111111111';relay='http://127.0.0.1:'+sys.argv[1]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w in (320,390,1366):
  errors=[];urlopen(relay+'/reset').close()
  ctx=browser.new_context(viewport={'width':w,'height':850},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'fixture.owner.a',until:Date.now()+600000}));")
  page=ctx.new_page()
  def route(r):
   q=r.request;u=urlsplit(q.url);host=f'{u.scheme}://{u.netloc}';cors={'access-control-allow-origin':o,'access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'authorization,apikey,content-type'}
   if host==o and u.path==path:r.fulfill(status=200,headers=json.loads((root/'headers.json').read_text()),body=(root/'details.html').read_text());return
   if host not in [o,project]:raise AssertionError('Unexpected media/provider request '+q.url)
   if q.method=='OPTIONS':r.fulfill(status=204,headers=cors,body='');return
   if u.path.endswith('sb-v11-browse-read'):
    r.fulfill(status=200,headers=cors,json={'ok':True,'movie':{'id':id,'title':'Fictional title','description':'Fictional synopsis','director':'Director Example','cast':'Actor Example','year':'2026','rating':'PG','runtime':'1 min','genres':['Adventure'],'tags':[],'artwork':''},'saved':{'watchlist':False,'favourites':False,'likes':False}});return
   if u.path.endswith('sb-v11-media-source-read') or u.path.endswith('sb-v11-title-playback'):
    endpoint='/media' if u.path.endswith('media-source-read') else '/title'
    try:
     with urlopen(Request(relay+endpoint,data=q.post_data_buffer or b'',headers={'Authorization':q.headers['authorization']},method='POST'),timeout=15) as f:r.fulfill(status=f.status,headers=cors,body=f.read(),content_type='application/json')
    except HTTPError as e:r.fulfill(status=e.code,headers=cors,body=e.read(),content_type='application/json')
    return
   if u.path=='/v11/api/accessibility-preferences' or u.path.endswith('sb-v11-account-accessibility'):r.fulfill(status=200,headers=cors,json={'ok':True,'revision':2,'preferences':{'font':100,'contrast':0,'motion':False,'sound':100}});return
   r.fulfill(status=404,headers=cors,json={'ok':False})
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(o+path+'?id='+id);rootui=page.locator('#content');src=rootui.get_by_role('button',name='Sources',exact=True);expect(src).to_be_visible()
  src.click();box=rootui.locator('#v11-title-source-check');expect(box.get_by_text('YouTube',exact=True)).to_be_visible();assert 'youtube.com' not in box.inner_text();expect(box.get_by_text('Source metadata verified. No media was played.')).to_be_visible();box.get_by_role('button',name='Close sources').click();expect(box).to_have_count(0)
  urlopen(relay+'/mode/mux').close();src.click();expect(box.get_by_role('button',name='Check signed Mux source')).to_be_visible();box.get_by_role('button',name='Check signed Mux source').click();expect(box.get_by_text('Signed Mux',exact=True)).to_be_visible();assert 'signedFixture' not in box.inner_text();box.get_by_role('button',name='Close sources').click()
  urlopen(relay+'/mode/blocked').close();src.click();expect(box.get_by_text('The stored external source is not approved for this player. No alternative source was requested.')).to_be_visible();expect(box.get_by_role('button',name='Check signed Mux source')).to_have_count(0);box.get_by_role('button',name='Close sources').click()
  urlopen(relay+'/mode/missing').close();src.click();box.get_by_role('button',name='Check signed Mux source').click();expect(box.get_by_text('No current signed Mux binding was returned for this title.')).to_be_visible();box.get_by_role('button',name='Close sources').click()
  urlopen(relay+'/deny').close();src.click();expect(box).to_have_count(0);expect(rootui.get_by_text('Fictional title',exact=True)).to_have_count(0);assert not errors,errors;urlopen(relay+'/check').close();ctx.close();print('PASS',w,'actual Details/Edge owner source metadata external, Mux, unapproved, missing, denied scrub; no media requests, source URLs not rendered',flush=True)
 browser.close()
