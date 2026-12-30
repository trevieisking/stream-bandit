from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
from urllib.request import Request,urlopen
from urllib.error import HTTPError
import sys,json,re
from pathlib import Path
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';project='https://xzxqfrvqdgkzwujbkdbk.supabase.co';base='/v11/connected/stream-bandit-';suffix='-v11.0.001-build-018-test.html';media=base+'media-library'+suffix;api='/v11/api/private-direct-source-draft';childPath='/v11/connected/private-direct-player-740-sandbox.html';hlsPath='/v11/connected/private-hls-player-741-sandbox.html';relay='http://127.0.0.1:'+sys.argv[1];id='00000000-0000-4000-8000-000000000020';selected=media+'?savedLink='+id+'&revision=1'
expect.set_options(timeout=15000)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for w in [320,390,1366]:
  urlopen(relay+'/reset').close();errors=[];external=[];actions=[];video_requests=[];hls_requests=[];bad_requests=[]
  def build(token):
   ctx=b.new_context(viewport={'width':w,'height':900});ctx.grant_permissions(['clipboard-read','clipboard-write'],origin=O);ctx.add_init_script("if(window.top===window)sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:"+json.dumps(token)+",until:Date.now()+600000}));");pg=ctx.new_page();pg.on('pageerror',lambda e:errors.append(str(e)))
   def route(r):
    q=r.request;u=urlsplit(q.url);host=f'{u.scheme}://{u.netloc}';cors={'access-control-allow-origin':O,'access-control-allow-methods':'POST,GET,OPTIONS','access-control-allow-headers':'apikey,authorization,content-type'}
    def send(v,status=200):r.fulfill(status=status,json=v,headers=cors)
    if host not in (O,project):
     if q.url.startswith('https://media.example.com/hls/') and not q.is_navigation_request():
      headers=q.all_headers();assert headers.get('origin')=='null',headers;assert not any(k in headers for k in ['referer','authorization','apikey','cookie']),headers
      hls_requests.append(q.url);rel=q.url[len('https://media.example.com/hls/'):];fixture=Path('../../ct131-hls-fixture-20261230');cors={'access-control-allow-origin':'*','cache-control':'no-store','access-control-expose-headers':'content-length,content-range'}
      if rel=='redirect.m3u8':r.fulfill(status=302,headers={**cors,'location':'https://different.example.com/no.m3u8'});return
      if rel=='outside.m3u8':r.fulfill(status=200,headers={**cors,'content-type':'application/vnd.apple.mpegurl'},body='#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=420000,RESOLUTION=320x180\nhttps://different.example.com/no.m3u8\n');return
      if rel=='single.m3u8':r.fulfill(status=200,headers={**cors,'content-type':'application/vnd.apple.mpegurl'},body='#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=420000,RESOLUTION=320x180,CODECS="avc1.64000c,mp4a.40.2"\nsolo/index.m3u8\n');return
      assert re.fullmatch(r'(?:master\.m3u8|(?:low|high|solo)/(?:index\.m3u8|seg[0-5][0-9]\.ts))',rel),rel
      path=fixture/(rel.replace('solo/','low/',1) if rel.startswith('solo/') else rel);assert path.is_file(),rel;mime='application/vnd.apple.mpegurl' if rel.endswith('.m3u8') else 'video/mp2t'
      r.fulfill(status=200,headers={**cors,'content-type':mime},body=path.read_bytes());return
     if q.url.startswith('https://different.example.com/'):bad_requests.append(q.url);r.abort();return
     if q.url in ['https://media.example.com/folder/fixture.mp4','https://media.example.com/folder/fixture.webm','https://media.example.com/live/fixture.m3u8']:
      h=q.all_headers();assert not any(k in h for k in ['referer','authorization','apikey','cookie']),h
      if q.is_navigation_request():
       external.append(q.url);r.fulfill(status=200,content_type='text/html',body='<html><body>Intercepted local direct link</body></html>');return
      assert q.url.endswith(('.mp4','.webm')) and h.get('origin')=='null',h;video_requests.append(q.url)
      data=Path('local-fixture121.mp4' if q.url.endswith('.mp4') else 'local-fixture.webm').read_bytes();mime='video/mp4' if q.url.endswith('.mp4') else 'video/webm'
      headers={'access-control-allow-origin':'*','content-type':mime,'accept-ranges':'bytes','cache-control':'no-store'}
      rr=h.get('range');start=0;end=len(data)-1
      if rr:
       m=re.fullmatch(r'bytes=(\d+)-(\d*)',rr);assert m,rr;start=int(m[1]);end=min(int(m[2]) if m[2] else end,end)
       if start>=len(data):r.fulfill(status=416,headers={**headers,'content-range':'bytes */'+str(len(data))},body='');return
       headers['content-range']=f'bytes {start}-{end}/{len(data)}'
      r.fulfill(status=206 if rr else 200,headers=headers,body=data[start:end+1]);return
     external.append(q.url);r.abort();return
    if q.method=='OPTIONS':r.fulfill(status=204,headers=cors,body='');return
    if host==O and ((q.method=='GET' and u.path in [media,childPath,hlsPath]) or u.path==api):
     if u.path==api:actions.append(q.post_data_json)
     request=Request(relay+u.path+('?' +u.query if u.query else ''),data=q.post_data_buffer,headers={'Authorization':q.headers.get('authorization','')},method=q.method)
     try:
      with urlopen(request,timeout=30) as x:r.fulfill(status=x.status,body=x.read(),headers={k:v for k,v in x.headers.items() if k.lower() not in ['connection','transfer-encoding','date','server','content-length']})
     except HTTPError as e:r.fulfill(status=e.code,body=e.read(),content_type='application/json')
     return
    if u.path.endswith('/sb-v11-browse-read'):return send({'ok':True,'movies':[],'genres':[],'channels':[],'playlists':[],'collections':[]})
    if u.path.endswith('/sb-v11-owner-upload'):return send({'ok':True,'items':[],'ready':True})
    if u.path.endswith('/sb-v11-saves') or u.path.endswith('/sb-v11-saved-lists'):return send({'ok':True,'saved':{'watchlist':[],'favourites':[],'likes':[]}})
    if u.path=='/v11/api/private-creator-genres':return send({'ok':True,'genres':[]})
    if u.path=='/v11/api/private-mixed-playlist-draft':return send({'ok':True,'drafts':[]})
    if u.path=='/v11/api/private-creator-groups':return send({'ok':True,'groups':[]})
    if u.path=='/v11/api/accessibility-preferences':return send({'ok':True,'revision':2,'preferences':{'font':100,'contrast':0,'motion':False,'sound':100}})
    return send({'ok':False},404)
   ctx.route('**/*',route);return ctx,pg
  a,pg=build('a.b.c');pg.goto(O+media);panel=pg.locator('#v11DirectDrafts');expect(panel).to_be_visible()
  add=panel.get_by_role('button',name='Save direct video source')
  def create(url,title,drop=False):
   add.click();d=pg.get_by_role('dialog',name='Save direct video source');expect(d).to_be_visible();assert d.bounding_box()['width']>=w-1
   d.get_by_label('Direct HTTPS media URL').fill(url);d.get_by_label('Title',exact=True).fill(title);d.get_by_label('Description',exact=True).fill('Fictional direct fixture');d.get_by_label('I have the right to save and use this link in Stream Bandit.').check()
   if drop:urlopen(relay+'/drop').close()
   d.get_by_role('button',name='Save link').click();return d
  d=create('https://media.example.com/folder/fixture.mp4?token=private','Invalid');expect(d.get_by_text('Use a canonical HTTPS',exact=False)).to_be_visible();d.get_by_role('button',name='Cancel').click();assert not external
  d=create('https://media.example.com/folder/fixture.mp4','Fictional MP4',True);expect(d.get_by_role('button',name='Retry exact save')).to_be_enabled();d.get_by_role('button',name='Retry exact save').click();expect(d).to_have_count(0);expect(panel.get_by_role('heading',name='Fictional MP4')).to_be_visible()
  d=create('https://media.example.com/folder/fixture.webm','Fictional WebM');expect(d).to_have_count(0)
  for u,t in [('master','Fictional HLS'),('single','Fictional Single'),('redirect','Fictional Redirect'),('outside','Fictional Outside')]:
   d=create('https://media.example.com/hls/'+u+'.m3u8',t);expect(d).to_have_count(0)
  assert not external and not hls_requests
  pg.reload();panel.get_by_role('button',name='Show direct sources').click();expect(panel.get_by_role('heading',name='Fictional HLS')).to_be_visible()
  assert not external and not video_requests
  old_frame=None
  for title,extension in [('Fictional MP4','mp4'),('Fictional WebM','webm')]:
   row=panel.locator('article').filter(has_text=title);row.get_by_role('button',name='Play direct video here').click();player=panel.get_by_role('region',name='Private direct video player');iframe=player.locator('iframe');expect(iframe).to_have_attribute('sandbox','allow-scripts');expect(iframe).to_have_attribute('referrerpolicy','no-referrer')
   if old_frame is not None:assert not old_frame.evaluate('e=>e.isConnected')
   child=iframe.content_frame;button=child.get_by_role('button',name='Load selected video');expect(button).to_be_enabled();n=len(video_requests);assert child.locator('video').count()==0;assert not external
   button.click();v=child.locator('video');expect(v).to_be_visible();assert v.evaluate("v=>v.crossOrigin")=='anonymous';v.evaluate("v=>{v.muted=true;return v.play()}");v.evaluate("v=>new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('no time advance')),5000);const check=()=>{if(v.currentTime>0){clearTimeout(t);resolve(true)}else setTimeout(check,100)};check()})")
   assert len(video_requests)>n and all(u.endswith(extension) for u in video_requests[n:]);old_frame=iframe.element_handle()
  player.get_by_role('button',name='Close direct player').click();expect(iframe).to_have_count(0)
  def choose(title):
   panel.locator('article').filter(has_text=title).get_by_role('button',name='Play direct video here').click()
   player=panel.get_by_role('region',name='Private direct video player');iframe=player.locator('iframe');expect(iframe).to_have_attribute('sandbox','allow-scripts');expect(iframe).to_have_attribute('src',O+hlsPath);child=iframe.content_frame;expect(child.get_by_role('button',name='Load selected HLS stream')).to_be_enabled();return player,iframe,child
  def play(v,height,t):
   v.evaluate("(v)=>{v.muted=true;return v.play()}");v.evaluate("(v,args)=>new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('not playing '+v.videoHeight+' at '+v.currentTime)),15000);const check=()=>{if(v.currentTime>args[1]&&v.videoHeight===args[0]&&!v.paused){clearTimeout(timer);resolve(true)}else setTimeout(check,100)};check()})",[height,t])
  player,iframe,child=choose('Fictional HLS');assert not hls_requests and child.locator('video').count()==0
  child.get_by_role('button',name='Load selected HLS stream').click();q=child.get_by_role('combobox',name='Stream quality');expect(q).to_be_visible();q.select_option(label='180p');v=child.locator('video');play(v,180,2.1);assert any('/low/seg01.ts' in x for x in hls_requests)
  q.select_option(label='360p');play(v,360,3.1);assert any('/high/seg' in x for x in hls_requests);q.select_option(label='180p');play(v,180,4.1)
  old=iframe.element_handle();player2,iframe2,child2=choose('Fictional Single');assert not old.evaluate('e=>e.isConnected');old_count=len([x for x in hls_requests if '/low/' in x or '/high/' in x]);child2.get_by_role('button',name='Load selected HLS stream').click();expect(child2.get_by_text('Stream loaded.',exact=False)).to_be_visible();expect(child2.get_by_role('combobox',name='Stream quality')).to_be_hidden();play(child2.locator('video'),180,2.1);assert any('/solo/seg01.ts' in x for x in hls_requests);assert len([x for x in hls_requests if '/low/' in x or '/high/' in x])==old_count
  player2.get_by_role('button',name='Close direct player').click()
  for title in ['Fictional Redirect','Fictional Outside']:
   player,iframe,child=choose(title);child.get_by_role('button',name='Load selected HLS stream').click();expect(child.get_by_text('This host or browser did not permit HLS playback here.',exact=False)).to_be_visible();assert not bad_requests;player.get_by_role('button',name='Close direct player').click()
  player,iframe,child=choose('Fictional HLS');n=len(hls_requests);urlopen(relay+'/change-hls').close();child.get_by_role('button',name='Load selected HLS stream').click();expect(iframe).to_have_count(0);assert len(hls_requests)==n
  panel.get_by_role('button',name='Show direct sources').click();expect(panel.get_by_role('heading',name='Changed HLS elsewhere')).to_be_visible()
  player,iframe,child=choose('Changed HLS elsewhere');child.get_by_role('button',name='Load selected HLS stream').click();q=child.get_by_role('combobox',name='Stream quality');expect(q).to_be_visible();q.select_option(label='180p');play(child.locator('video'),180,2.1);urlopen(relay+'/deny').close();expect(iframe).to_have_count(0);urlopen(relay+'/allow').close()
  panel.get_by_role('button',name='Show direct sources').click();expect(panel.get_by_role('heading',name='Changed HLS elsewhere')).to_be_visible()
  mp=panel.locator('article').filter(has_text='Fictional MP4');mp.get_by_role('button',name='Play direct video here').click();player=panel.get_by_role('region',name='Private direct video player');iframe=player.locator('iframe');child=iframe.content_frame;expect(child.get_by_role('button',name='Load selected video')).to_be_enabled();n=len(video_requests);urlopen(relay+'/change').close();child.get_by_role('button',name='Load selected video').click();expect(iframe).to_have_count(0);assert len(video_requests)==n
  panel.get_by_role('button',name='Show direct sources').click();expect(panel.get_by_role('heading',name='Changed elsewhere')).to_be_visible()
  other,bp=build('d.e.f');bp.goto(O+media);bpnl=bp.locator('#v11DirectDrafts');expect(bpnl).to_be_visible();bpnl.get_by_role('button',name='Show direct sources').click();expect(bpnl.get_by_text('No saved video links yet.')).to_be_visible();expect(bpnl.get_by_text('Changed elsewhere')).to_have_count(0);other.close()
  mp=panel.locator('article').filter(has_text='Changed elsewhere');mp.get_by_role('button',name='Play direct video here').click();iframe=panel.get_by_role('region',name='Private direct video player').locator('iframe');expect(iframe.content_frame.get_by_role('button',name='Load selected video')).to_be_enabled();panel.get_by_role('button',name='Show direct sources').click();expect(iframe).to_have_count(0)
  mp=panel.locator('article').filter(has_text='Changed elsewhere');mp.get_by_role('button',name='Play direct video here').click();iframe=panel.get_by_role('region',name='Private direct video player').locator('iframe');expect(iframe.content_frame.get_by_role('button',name='Load selected video')).to_be_enabled();pg.reload();expect(iframe).to_have_count(0);panel.get_by_role('button',name='Show direct sources').click();expect(panel.get_by_role('heading',name='Changed elsewhere')).to_be_visible()
  mp=panel.locator('article').filter(has_text='Changed elsewhere');mp.get_by_role('button',name='Play direct video here').click();iframe=panel.get_by_role('region',name='Private direct video player').locator('iframe');child=iframe.content_frame;expect(child.get_by_role('button',name='Load selected video')).to_be_enabled();child.get_by_role('button',name='Load selected video').click();v=child.locator('video');expect(v).to_be_visible();v.evaluate("v=>{v.muted=true;return v.play()}");urlopen(relay+'/deny').close();expect(iframe).to_have_count(0)
  assert not errors,errors;assert not external;assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  a.close();print(f'PASS {w}: native private direct MP4/WebM synthetic playback, opaque child CORS no credentials/referrer, no request before load, stale and active revoke, separate owner, source-switch, refresh and navigation disposal, HLS actual synthetic playback, selectable qualities, blocked foreign nested sources, HLS stale-before-load and active revocation',flush=True)
 b.close()
