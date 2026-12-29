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
   if u.path=='/v11/api/private-external-source-draft':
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
  add=panel.get_by_role('button',name='Save YouTube or Vimeo link');add.click();d=pg.get_by_role('dialog',name='Save YouTube or Vimeo link');expect(d).to_be_visible();assert d.bounding_box()['width']>=w-1
  d.get_by_label('YouTube or Vimeo URL').fill('https://studio.youtube.com/video/AbCdEfGhI_0/edit');d.get_by_label('Title',exact=True).fill('Fictional link');d.get_by_role('checkbox').check();d.get_by_role('button',name='Save link').click();expect(d.get_by_text('Use an official YouTube or Vimeo share link.',exact=False)).to_be_visible();assert stats()==[]
  d.get_by_label('YouTube or Vimeo URL').fill('https://youtu.be/AbCdEfGhI_0?si=fictional');d.get_by_role('checkbox').uncheck();d.get_by_role('button',name='Save link').click();expect(d.get_by_text('Enter a title and confirm',exact=False)).to_be_visible();assert stats()==[]
  d.get_by_label('Description',exact=True).fill('Fictional description');d.get_by_role('checkbox').check();urlopen(relay+'/lost').close();d.get_by_role('button',name='Save link').click();expect(d.get_by_role('button',name='Retry exact save')).to_be_visible();assert len(stats())==1;d.get_by_role('button',name='Retry exact save').click();expect(d).to_have_count(0);expect(panel.get_by_text('Fictional link',exact=True)).to_be_visible();assert len(stats())==1 and stats()[0]['provider_id']=='AbCdEfGhI_0'
  add.click();d.get_by_label('YouTube or Vimeo URL').fill('https://www.youtube.com/watch?v=AbCdEfGhI_0');d.get_by_label('Title',exact=True).fill('Duplicate title');d.get_by_role('checkbox').check();d.get_by_role('button',name='Save link').click();expect(d.get_by_text('No duplicate was created.',exact=False)).to_be_visible();assert len(stats())==1;d.get_by_role('button',name='Open existing link').click();e=pg.get_by_role('dialog',name='Edit saved video link');expect(e.get_by_label('Title',exact=True)).to_have_value('Fictional link')
  e.get_by_label('Title',exact=True).fill('Revised link');e.get_by_role('checkbox').check();e.get_by_role('button',name='Save link').click();expect(panel.get_by_text('Revised link',exact=True)).to_be_visible();assert stats()[0]['title']=='Revised link'
  pg.reload();expect(panel).to_be_visible();panel.get_by_role('button',name='Show saved links').click();expect(panel.get_by_text('Revised link',exact=True)).to_be_visible()
  preview=panel.get_by_role('button',name='Preview video link');dialog=pg.get_by_role('dialog',name='Preview saved video link');load=dialog.get_by_role('button',name='Load provider player');frame=dialog.locator('iframe')
  assert not external;preview.click();expect(load).to_be_enabled();expect(dialog.get_by_text('provider is not contacted',exact=False)).to_be_visible();assert not external
  urlopen(relay+'/deny').close();load.click();expect(dialog.get_by_text('access could not be verified',exact=False)).to_be_visible();expect(frame).to_have_count(0);assert not external;dialog.get_by_role('button',name='Close preview').click();urlopen(relay+'/allow').close()
  preview.click();expect(load).to_be_enabled();urlopen(relay+'/change-source').close();load.click();expect(dialog.get_by_text('access could not be verified',exact=False)).to_be_visible();assert not external;dialog.get_by_role('button',name='Close preview').click();panel.get_by_role('button',name='Show saved links').click();expect(panel.get_by_text('Changed elsewhere',exact=True)).to_be_visible()
  preview.click();expect(load).to_be_enabled();assert not external;load.click();expect(frame).to_be_visible();expect(frame).to_have_attribute('src','https://www.youtube-nocookie.com/embed/AbCdEfGhI_0?playsinline=1');expect(dialog.frame_locator('iframe').get_by_text('Fictional provider player')).to_be_visible();assert len(external)==1
  urlopen(relay+'/deny').close();expect(frame).to_have_count(0,timeout=20000);expect(dialog.get_by_text('access could not be verified',exact=False)).to_be_visible();urlopen(relay+'/allow').close();dialog.get_by_role('button',name='Close preview').click()
  panel.get_by_role('button',name='Edit link').click();e=pg.get_by_role('dialog',name='Edit saved video link');expect(e.get_by_label('Title',exact=True)).to_have_value('Changed elsewhere');e.get_by_label('YouTube or Vimeo URL').fill('https://vimeo.com/12345678901');e.get_by_role('checkbox').check();e.get_by_role('button',name='Save link').click();expect(e).to_have_count(0);expect(preview).to_be_visible();assert len(external)==1
  preview.click();expect(load).to_be_enabled();assert len(external)==1;load.click();expect(frame).to_have_attribute('src','https://player.vimeo.com/video/12345678901?dnt=1');expect(dialog.frame_locator('iframe').get_by_text('Fictional provider player')).to_be_visible();assert len(external)==2;pg.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(dialog).to_have_count(0);expect(frame).to_have_count(0);expect(panel).to_be_hidden();pg.evaluate("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}))");pg.reload();expect(panel).to_be_visible();panel.get_by_role('button',name='Show saved links').click();expect(panel.get_by_text('Changed elsewhere',exact=True)).to_be_visible()
  panel.get_by_role('button',name='Remove link',exact=True).click();rm=pg.get_by_role('dialog',name='Remove saved link?');expect(rm.get_by_role('button',name='Remove private link')).to_be_enabled();rm.get_by_role('button',name='Cancel').click();assert stats()[0]['active']
  panel.get_by_role('button',name='Remove link',exact=True).click();expect(rm.get_by_role('button',name='Remove private link')).to_be_enabled();urlopen(relay+'/deny').close();rm.get_by_role('button',name='Remove private link').click();expect(rm.get_by_role('button',name='Retry exact removal')).to_be_visible();assert stats()[0]['active'];rm.get_by_role('button',name='Cancel').click();urlopen(relay+'/allow').close()
  panel.get_by_role('button',name='Remove link',exact=True).click();expect(rm.get_by_role('button',name='Remove private link')).to_be_enabled();rm.get_by_role('button',name='Remove private link').click();expect(panel.get_by_text('No saved video links yet.')).to_be_visible();assert not stats()[0]['active'] and stats()[0]['title'] is None
  add.click();expect(d).to_be_visible();pg.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(d).to_have_count(0);expect(panel).to_be_hidden()
  assert external==['https://www.youtube-nocookie.com/embed/AbCdEfGhI_0?playsinline=1','https://player.vimeo.com/video/12345678901?dnt=1'],external;assert not errors,errors;ctx.close();print('PASS',w,'actual owner shell; save/list/preview no provider; fresh deny and revision change before mount; exact YouTube/Vimeo fixture frame, revoke and session-loss teardown; existing save/edit/remove/signout',flush=True)
 b.close()
