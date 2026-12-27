from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from PIL import Image
import json,io
root=Path(__file__).parent
origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-artwork-prep-v11.0.001-build-018-test.html'
headers=json.loads((root/'artwork-headers.json').read_text())
im=Image.new('RGBA',(192,128),(40,70,200,255));raw=io.BytesIO();im.save(raw,format='PNG')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for width in (320,390,1366):
  c=b.new_context(viewport={'width':width,'height':900},service_workers='block',accept_downloads=True)
  page=c.new_page();errs=[];network=[]
  def route(r):
   if r.request.url==origin+path:r.fulfill(status=200,headers=headers,body=(root/'artwork.html').read_text())
   elif r.request.url.endswith('/favicon.ico'):r.fulfill(status=204)
   else:network.append(r.request.url);r.abort()
  c.route('**/*',route);page.on('pageerror',lambda e:errs.append(str(e)));page.goto(origin+path)
  page.locator('#open-prep').click()
  def load():
   page.locator('#art-file').set_input_files({'name':'fiction.png','mimeType':'image/png','buffer':raw.getvalue()})
   expect(page.locator('#image-editor')).to_be_visible()
   page.wait_for_timeout(150)
  load();cv=page.locator('#adjusted-view')
  def pixels():return cv.evaluate("(c)=>Array.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data)")
  def toolbar(name):page.locator('[data-art-tool='+name+']').click()
  def done(name):page.locator('#art-pane-'+name+' [data-art-close]').click()
  def mode(m):
   toolbar('draw');page.locator('#brush-mode').select_option(m);done('draw')
  def stroke(x,y):
   cv.scroll_into_view_if_needed();r=cv.bounding_box();page.mouse.move(r['x']+r['width']*x,r['y']+r['height']*y);page.mouse.down();page.mouse.move(r['x']+r['width']*(x+.1),r['y']+r['height']*y,steps=5);page.mouse.up();page.wait_for_timeout(100)
  def click(name):
   toolbar('draw');page.locator('#'+name+'-stroke').click();done('draw');page.wait_for_timeout(120)
  baseline=pixels()
  mode('pen');stroke(.2,.2);paint=pixels();assert paint!=baseline
  mode('cutout');stroke(.5,.5);cutout=pixels();assert cutout!=paint and min(cutout[3::4])==0
  click('undo');assert pixels()==paint
  click('undo');assert pixels()==baseline
  click('redo');assert pixels()==paint
  click('redo');assert pixels()==cutout
  click('undo');mode('pen');stroke(.7,.7);toolbar('draw');expect(page.locator('#redo-stroke')).to_be_disabled();done('draw')
  click('undo');click('redo');click('undo');click('undo');toolbar('draw');expect(page.locator('#undo-stroke')).to_be_disabled();done('draw')
  load();toolbar('draw');expect(page.locator('#redo-stroke')).to_be_disabled();done('draw')
  mode('cutout');stroke(.5,.5);click('undo');click('redo')
  toolbar('export');page.locator('#art-format').select_option('image/png');done('export')
  page.locator('#create').click();expect(page.locator('#results')).to_be_visible()
  with page.expect_download() as d:page.locator('#download').click()
  export=Image.open(d.value.path()).convert('RGBA');assert export.getpixel((int(export.width*.55),int(export.height*.5)))[3]==0
  assert not errs,errs;assert not network,network;assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  print('PASS',width,'undo/redo exact pixels; branch invalidated; replacement clears history; PNG cutout export')
  c.close()
 b.close()
