from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json,copy
root=Path(__file__).parent;o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html';project='xzxqfrvqdgkzwujbkdbk.supabase.co'
A='11111111-1111-4111-8111-111111111111';B='22222222-2222-4222-8222-222222222222'
a={'id':A,'title':'Fictional upload A','state':'saved','duration':120,'createdAt':'2026-12-27T06:00:00Z','year':'2026','genres':[],'description':'Fictional upload','ageRating':''}
b={'id':B,'title':'Fictional upload B','state':'saved','duration':0,'createdAt':'2026-12-27T06:00:00Z','genres':[]}
rA={'id':A,'title':a['title'],'intent':'public','state':'declared','revision':1,'sourceVersion':'a'*64}
rB={'id':B,'title':b['title'],'intent':'private','state':'not-recorded','revision':0,'sourceVersion':'b'*64}
with sync_playwright() as p:
 br=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for w in (320,390,1366):
  ctx=br.new_context(viewport={'width':w,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  pg=ctx.new_page();pg.set_default_timeout(12000);errors=[];calls=[];mode=['ok'];reads=[0]
  def route(rt):
   q=rt.request;u=urlsplit(q.url);h={'access-control-allow-origin':o,'access-control-allow-methods':'POST,GET,OPTIONS','access-control-allow-headers':'authorization,apikey,content-type'}
   if u.netloc==urlsplit(o).netloc and u.path==path:rt.fulfill(status=200,headers=json.loads((root/'headers.json').read_text()),body=(root/'media.html').read_text());return
   if q.method=='OPTIONS':rt.fulfill(status=204,headers=h);return
   if u.path.endswith('/sb-v11-browse-read'):rt.fulfill(status=200,headers=h,json={'ok':True,'movies':[]});return
   if u.path.endswith('/sb-v11-owner-upload'):
    assert q.all_headers()['authorization']=='Bearer a.b.c';d=q.post_data_json;calls.append(('upload',d));assert d['action'] in ['check','list-private-cards']
    rows=[a,b];rt.fulfill(status=200,headers=h,json={'ok':True,'ready':True} if d['action']=='check' else {'ok':True,'items':rows});return
   if u.path.endswith('/sb-v11-saves'):
    rt.fulfill(status=200,headers=h,json={'ok':True,'watchlist':[],'favourites':[],'likes':[]});return
   if u.path=='/v11/api/video-rights-draft':
    assert q.all_headers()['authorization']=='Bearer a.b.c';d=q.post_data_json;calls.append(('rights',d));assert d=={'action':'read'};reads[0]+=1
    if mode[0]=='deny':rt.fulfill(status=403,json={'ok':False});return
    rows=copy.deepcopy([rA,rB])
    if mode[0]=='stale' and reads[0]%2==0:rows[0]['sourceVersion']='c'*64
    if mode[0]=='duplicate':rows.append(rows[0])
    rt.fulfill(status=200,json={'ok':True,'more':False,'items':rows});return
   if u.path=='/v11/api/accessibility-preferences':rt.fulfill(status=200,json={'ok':True,'revision':2,'preferences':{'font':100,'contrast':0,'motion':False,'sound':100}});return
   if u.path.endswith('/sb-v11-title-playback') or 'mux.com' in u.netloc:raise AssertionError('Unexpected playback request')
   rt.fulfill(status=403,headers=h,json={'ok':False})
  ctx.route('**/*',route);pg.on('pageerror',lambda e:errors.append(str(e)));pg.goto(o+path)
  btn=pg.get_by_role('button',name='Check upload readiness for Fictional upload A');expect(btn).to_be_visible(timeout=20000);expect(pg.get_by_role('button',name='Edit details or cover for Fictional upload A')).to_be_visible()
  assert reads[0]==0
  card=pg.locator('article').filter(has=btn);out=card.locator('[data-private-readiness-output]');btn.click();expect(out.get_by_text('Saved private upload confirmed.')).to_be_visible(timeout=15000);expect(out.get_by_text('Distribution declaration recorded for the current source.')).to_be_visible();assert reads[0]==2
  assert 'a'*64 not in out.inner_text();expect(out.get_by_text('Playback, public viewer access and distribution rights are not verified',exact=False)).to_be_visible()
  btn2=pg.get_by_role('button',name='Check upload readiness for Fictional upload B');out2=pg.locator('article').filter(has=btn2).locator('[data-private-readiness-output]');btn2.click();expect(out2.get_by_text('Duration not recorded in saved metadata.')).to_be_visible();expect(out2.get_by_text('No distribution declaration recorded.')).to_be_visible()
  mode[0]='stale';btn.click();expect(out.get_by_text('The exact current upload and declaration could not both be verified.',exact=False)).to_be_visible();expect(out.get_by_text('Distribution declaration recorded for the current source.')).to_have_count(0)
  mode[0]='duplicate';btn.click();expect(out.get_by_text('The exact current upload and declaration could not both be verified.',exact=False)).to_be_visible()
  mode[0]='deny';btn.click();expect(out.get_by_text('The exact current upload and declaration could not both be verified.',exact=False)).to_be_visible()
  mode[0]='ok';btn.click();expect(out.get_by_text('Saved private upload confirmed.')).to_be_visible();out.get_by_role('button',name='Review video declarations').click();expect(pg.get_by_text('Private evidence only; public playback stays locked.')).to_be_visible()
  pg.evaluate("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'x.y.z',until:Date.now()+600000}))");expect(out).to_be_hidden(timeout=3000);expect(out2).to_be_hidden(timeout=3000);assert all(d['action'] in ['check','list-private-cards','read'] for _,d in calls);assert not errors,errors
  print('PASS',w,'explicit current owner list + declaration double-read, unavailable/stale/duplicate denied, no source shown or playback, existing rights flow preserved',flush=True);ctx.close()
 br.close()
