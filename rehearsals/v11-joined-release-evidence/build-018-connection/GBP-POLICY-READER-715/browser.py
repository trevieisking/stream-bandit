from playwright.sync_api import sync_playwright,expect
import json
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site'
BASE=O+'/v11/connected/stream-bandit-policy-centre-v11.0.001-build-018-test.html'
asset=O+'/v11/connected/private-policy-reader-712-'
draft='Fictional saved draft. Price £7.50, then £1.01, not $20.00. '+('A private wording sentence. '*16)
original='Fictional archived wording. Price £7.50, then £1.01, not $20.00. '+('An archived sentence. '*15)
uuid='11111111-1111-4111-8111-111111111111'
def clock_at(page,t):
 for i in range(100):
  if page.evaluate('audioInstances.at(-1).currentTime')>t:return
  page.wait_for_timeout(50)
 raise AssertionError('PCM clock did not advance')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w in (320,390,1366):
  c=b.new_context(viewport={'width':w,'height':900});errors=[];calls=[];state={'denied':False,'changed':False}
  c.add_init_script("""if(window===top){sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+3600000}));window.audioInstances=[];window.fixtureSent=[];const post=MessagePort.prototype.postMessage;MessagePort.prototype.postMessage=function(m,...r){if(m?.type==='speak')window.fixtureSent.push(m.text);return post.call(this,m,...r);};const A=window.Audio;window.Audio=function(...args){const a=new A(...args);audioInstances.push(a);return a;};window.speechSynthesis.speak=()=>{throw Error('OS voice forbidden')};}""")
  page=c.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
  def handler(route):
   q=route.request
   if q.is_navigation_request() and q.url.startswith(BASE):
    slug='copyright' if 'copyright' in q.url else 'terms';route.fulfill(path=slug+'.html',headers=json.load(open(slug+'-headers.json')));return
   if q.url.startswith(asset):
    f=q.url.removeprefix(asset);assert f in ['sandbox.html','awb.wasm'];calls.append(f);route.fulfill(path=f,headers=json.load(open(f+'-headers.json')));return
   if q.url.startswith(O+'/v11/api/policy-original'):
    calls.append('original');route.fulfill(json={'slug':'terms','title':'Terms of Service','version':'V7','body':original,'reviewRequired':True});return
   if q.url==O+'/v11/api/policy-draft':
    data=q.post_data_json;assert set(data)=={'slug','action'} and data['action']=='read';calls.append('read')
    if state['denied']:route.fulfill(status=403);return
    route.fulfill(json={'ok':True,'slug':data['slug'],'anchor':uuid,'draft':{'body':draft+(' changed' if state['changed'] else ''),'version':'D1','revision':2 if state['changed'] else 1,'instance':uuid},'changed':False});return
   if q.url==O+'/v11/api/accessibility-preferences':
    calls.append('existing-accessibility');route.fulfill(status=404);return
   calls.append('unexpected:'+q.url);route.fulfill(status=404)
  c.route('**/*',handler);page.goto(BASE+'?policy=terms')
  page.get_by_role('button',name='View V7 original').click()
  a=page.locator('[data-policy-reader=original]');expect(a).to_be_visible()
  state['denied']=True;a.get_by_role('button',name='Read policy aloud').click();expect(a.get_by_role('status')).to_contain_text('could not be verified',timeout=15000);assert 'awb.wasm' not in calls
  state['denied']=False;a.get_by_role('button',name='Read policy aloud').click();expect(a.get_by_role('button',name='Play reading')).to_be_visible(timeout=30000);assert page.evaluate('fixtureSent[0].includes("7 pounds and 50 pence, then 1 pound and 1 penny, not $20.00.")');expect(page.locator('#originalText')).to_contain_text('Price £7.50, then £1.01, not $20.00.')
  a.get_by_role('button',name='Play reading').click();expect(a.get_by_role('button',name='Pause reading')).to_be_visible(timeout=15000)
  clock_at(page,0.15);a.get_by_role('button',name='Pause reading').click();pos=page.evaluate('audioInstances.at(-1).currentTime');page.wait_for_timeout(300);assert abs(page.evaluate('audioInstances.at(-1).currentTime')-pos)<0.05
  a.get_by_role('button',name='Resume reading').click();expect(a.get_by_role('button',name='Pause reading')).to_be_visible();clock_at(page,pos+0.1)
  page.get_by_role('button',name='Close original').click();expect(page.locator('iframe[sandbox="allow-scripts"]')).to_have_count(0)
  page.get_by_role('button',name='Preview saved draft').click();d=page.locator('[data-policy-reader=draft]');expect(d).to_be_visible()
  d.get_by_role('button',name='Read policy aloud').click();expect(d.get_by_role('button',name='Play reading')).to_be_visible(timeout=30000);assert page.evaluate('fixtureSent.at(-1).includes("7 pounds and 50 pence, then 1 pound and 1 penny, not $20.00.")');expect(page.locator('#draftText')).to_contain_text('Price £7.50, then £1.01, not $20.00.');d.get_by_role('button',name='Play reading').click();expect(d.get_by_role('button',name='Pause reading')).to_be_visible();d.get_by_role('button',name='Pause reading').click()
  state['changed']=True;d.get_by_role('button',name='Resume reading').click();expect(d.get_by_role('status')).to_contain_text('changed or access');expect(page.locator('iframe[sandbox="allow-scripts"]')).to_have_count(0)
  state['changed']=False;d.get_by_role('button',name='Read policy aloud').click();expect(d.get_by_role('button',name='Play reading')).to_be_visible(timeout=30000);page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(page.locator('iframe[sandbox="allow-scripts"]')).to_have_count(0);expect(d).to_be_hidden()
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1');assert not errors,errors;assert not any(k.startswith('unexpected:') for k in calls),calls
  print('PASS',w,'GBP words only in offline PCM, literal policy retained; actual offline PCM clock pause/resume, original and exact draft, denied before asset, stale revision denies resume, close/signout cleanup, no OS voice or private payload',flush=True);c.close()
 b.close()
