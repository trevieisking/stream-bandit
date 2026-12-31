import json
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
from urllib.request import Request,urlopen
from urllib.error import HTTPError
import sys
p=Path(__file__).parent;o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html';uid='00000000-0000-4000-8000-000000000011';relay='http://127.0.0.1:'+sys.argv[1]
expect.set_options(timeout=12000)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for w in [320,390,1366]:
  urlopen(relay+'/reset').close();stats=lambda:json.load(urlopen(relay+'/stats'));initial=stats();errors=[];external=[]
  item={'id':uid,'title':'Fictional private video','description':'Original text','year':'2026','genres':['Drama'],'state':'saved','duration':20,'director':'Fictional director','cast':'Fictional cast','ageRating':'PG','cover':None,'visibilityIntent':'private','createdAt':'2026-12-27T00:00:00Z','revision':'2026-12-27T00:00:00Z'}
  ctx=b.new_context(viewport={'width':w,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  pg=ctx.new_page();pg.on('pageerror',lambda e:errors.append(str(e)))
  def send(r,v,status=200):r.fulfill(status=status,json=v,headers={'access-control-allow-origin':o,'access-control-allow-headers':'*','access-control-allow-methods':'POST,GET,OPTIONS'})
  def route(r):
   q=r.request;u=urlsplit(q.url)
   if q.method=='OPTIONS':send(r,{},200);return
   if u.path==path and u.netloc==urlsplit(o).netloc:r.fulfill(status=200,headers=json.loads((p/'headers.json').read_text()),body=(p/'media.html').read_text());return
   if u.path.endswith('/sb-v11-browse-read'):return send(r,{'ok':True,'movies':[]})
   if u.path.endswith('/sb-v11-owner-upload'):
    a=q.post_data_json.get('action')
    if a=='check':return send(r,{'ok':True,'ready':True})
    if a=='list-private-cards':return send(r,{'ok':True,'items':[item]})
    if a=='read-private':return send(r,{'ok':True,'item':item})
   if u.path.endswith('/sb-v11-saved-lists'):return send(r,{'ok':True,'saved':{'watchlist':[],'favourites':[],'likes':[]}})
   if u.path in ['/v11/api/private-external-source-draft','/v11/api/private-external-group-assignment']:
    req=Request(relay+u.path,data=q.post_data_buffer,headers={'Authorization':q.headers.get('authorization','')},method='POST')
    try:
     with urlopen(req,timeout=20) as x:r.fulfill(status=x.status,body=x.read(),content_type='application/json')
    except HTTPError as e:r.fulfill(status=e.code,body=e.read(),content_type='application/json')
    return
   if 'youtube' in u.netloc or 'vimeo' in u.netloc:
    external.append(q.url);assert q.url in ['https://www.youtube-nocookie.com/embed/AbCdEfGhI_0?playsinline=1','https://player.vimeo.com/video/12345678901?dnt=1'];r.fulfill(status=200,body='<html><body>Fictional provider player</body></html>',content_type='text/html');return
   return send(r,{'ok':False},403)

  ctx.route('**/*',route);pg.goto(o+path);panel=pg.locator('#v11ExternalDrafts');expect(panel).to_be_visible()
  expect(pg.get_by_role('button',name='Edit details or cover for '+item['title']).first).to_be_visible()
  panel.get_by_role('button',name='Show saved links').click();expect(panel.get_by_text('Fictional link',exact=True)).to_be_visible();groups=panel.get_by_role('button',name='Add to groups');groups.click();d=pg.get_by_role('dialog',name='Add saved video link to groups');save=d.get_by_role('button',name='Save group assignments');expect(save).to_be_enabled();assert d.bounding_box()['width']>=w-1;assert d.bounding_box()['height']>=899;expect(d.get_by_text('Foreign group')).to_have_count(0);expect(d.get_by_text('Copied legacy')).to_have_count(0);expect(d.get_by_label('Own playlist')).to_be_visible();expect(d.get_by_label('Own channel')).to_be_visible();expect(d.get_by_label('Own collection')).to_be_visible();
  d.get_by_label('Own playlist').check();d.get_by_label('Own channel').check();d.get_by_label('Own collection').check();urlopen(relay+'/lost').close();save.click();expect(d.get_by_role('button',name='Retry exact save')).to_be_enabled();gstats=lambda:json.load(urlopen(relay+'/gstats'));assert len(gstats())==1 and gstats()[0]['revision']=='1' and len(gstats()[0]['refs'])==3;d.get_by_role('button',name='Retry exact save').click();expect(d).to_have_count(0);expect(panel.get_by_text('3 saved group assignments',exact=False)).to_be_visible();assert gstats()[0]['revision']=='1';assert not external
  pg.reload();expect(panel).to_be_visible();panel.get_by_role('button',name='Show saved links').click();groups.click();expect(save).to_be_enabled();expect(d.get_by_label('Own playlist')).to_be_checked();expect(d.get_by_label('Own channel')).to_be_checked();expect(d.get_by_label('Own collection')).to_be_checked();urlopen(relay+'/rename').close();save.click();expect(d.get_by_text('This link or one of its groups changed',exact=False)).to_be_visible();d.get_by_role('button',name='Cancel').click();groups.click();expect(save).to_be_enabled();expect(d.get_by_text('Assignments needing review')).to_be_visible();expect(d.get_by_label('Renamed channel')).not_to_be_checked();expect(d.get_by_label('Own playlist')).to_be_checked();expect(d.get_by_label('Own collection')).to_be_checked();d.get_by_label('Renamed channel').check();d.get_by_label('Own collection').uncheck();save.click();expect(d).to_have_count(0);expect(panel.get_by_text('2 saved group assignments',exact=False)).to_be_visible();assert len(gstats()[0]['refs'])==2
  groups.click();expect(save).to_be_enabled();urlopen(relay+'/change-source').close();d.get_by_role('button',name='Cancel').click();panel.get_by_role('button',name='Show saved links').click();expect(panel.get_by_text('Changed elsewhere',exact=True)).to_be_visible();groups.click();expect(save).to_be_enabled();expect(d.get_by_text('Assignments needing review')).to_be_visible();expect(d.get_by_label('Renamed channel')).not_to_be_checked();expect(d.get_by_label('Own playlist')).not_to_be_checked();save.click();expect(d).to_have_count(0);assert gstats()[0]['refs']==[];expect(panel.get_by_text('0 saved group assignments',exact=False)).to_be_visible()
  groups.click();expect(save).to_be_enabled();urlopen(relay+'/deny').close();save.click();expect(d).to_have_count(0);expect(panel.get_by_text('Changed elsewhere',exact=True)).to_have_count(0);urlopen(relay+'/allow').close();expect(panel).to_be_visible();panel.get_by_role('button',name='Show saved links').click();groups.click();expect(save).to_be_enabled();urlopen(relay+'/deny').close();expect(d).to_have_count(0,timeout=17000);expect(panel.get_by_text('Changed elsewhere',exact=True)).to_have_count(0);urlopen(relay+'/allow').close();expect(panel).to_be_visible();panel.get_by_role('button',name='Show saved links').click();groups.click();expect(save).to_be_enabled();pg.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(d).to_have_count(0);expect(panel).to_be_hidden();assert not external,external;assert not errors,errors;ctx.close();print('PASS',w,'actual owner shell, owned typed choices, full input overlay, exact retry, page summary, reopen, changed group/source explicit replacement and removal, denied on save or idle recheck and session loss clear, no provider calls')
 b.close()
