from playwright.sync_api import sync_playwright,expect
import json
def wait_cancel(page):
 for _ in range(40):
  if page.evaluate("said.at(-1)?.action==='cancel'"):return
  page.wait_for_timeout(100)
 raise AssertionError('cancel not observed')
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';BASE=O+'/v11/connected/stream-bandit-policy-centre-v11.0.001-build-018-test.html'
draft='Fictional saved draft. '+('A private wording sentence. '*26)
original='Fictional archived wording. '+('An archived sentence. '*25)
uuid='11111111-1111-4111-8111-111111111111'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w in [320,390,1366]:
  c=b.new_context(viewport={'width':w,'height':900},service_workers='block');errors=[];calls=[]
  c.add_init_script("""sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+3600000}));window.voices=[];window.voiceEvents=new EventTarget();window.said=[];window.currentUtterance=null;window.SpeechSynthesisUtterance=class{constructor(t){this.text=t;}};Object.defineProperty(window,'speechSynthesis',{value:{addEventListener:(n,f)=>voiceEvents.addEventListener(n,f),getVoices:()=>voices,speak:u=>{currentUtterance=u;said.push({action:'speak',text:u.text,voice:u.voice.name})},cancel:()=>said.push({action:'cancel'}),pause:()=>said.push({action:'pause'}),resume:()=>said.push({action:'resume'})}});window.setVoices=v=>{voices=v;voiceEvents.dispatchEvent(new Event('voiceschanged'))};""")
  page=c.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
  def handler(route):
   q=route.request
   if q.is_navigation_request() and q.url.startswith(BASE):
    slug='copyright' if 'copyright' in q.url else 'terms';route.fulfill(path=slug+'.html',headers=json.load(open(slug+'-headers.json')));return
   if q.url.startswith(O+'/v11/api/policy-original'):
    calls.append('original');route.fulfill(json={'slug':'terms','title':'Terms of Service','version':'V7','body':original,'reviewRequired':True});return
   if q.url==O+'/v11/api/policy-draft':
    d=q.post_data_json;calls.append(d['action']);assert d['action']=='read';route.fulfill(json={'ok':True,'slug':d['slug'],'anchor':uuid,'draft':{'body':draft,'version':'D1','revision':1,'instance':uuid},'changed':False});return
   route.fulfill(status=404)
  c.route('**/*',handler);page.goto(BASE+'?policy=terms');page.get_by_role('button',name='View V7 original').click();a=page.get_by_role('region',name='Read archived original aloud');expect(a).to_be_visible();a.get_by_role('button',name='Read aloud').click();expect(a.get_by_role('status')).to_contain_text('No local English voice');assert page.evaluate('said.length')==0
  page.evaluate("setVoices([{localService:false,lang:'en-GB',name:'remote'},{localService:true,lang:'fr-FR',name:'French'}])");expect(a.get_by_role('status')).to_contain_text('No local English voice');assert page.evaluate('said.length')==0
  page.evaluate("setVoices([{localService:true,lang:'en-GB',name:'Local UK'}])");expect(a.get_by_role('status')).to_contain_text('A local English voice is ready');assert page.evaluate('said.length')==0
  a.get_by_role('button',name='Read aloud').click();expect(a.get_by_role('status')).to_contain_text('Reading this policy');assert page.evaluate("said[0].voice==='Local UK' && said[0].text.startsWith('Fictional archived wording.')")
  a.get_by_role('button',name='Pause reading').click();page.evaluate("voiceEvents.dispatchEvent(new Event('voiceschanged'))");expect(a.get_by_role('status')).to_have_text('Reading paused.');a.get_by_role('button',name='Resume reading').click()
  page.evaluate('window.stale=currentUtterance');page.get_by_role('button',name='Close original').click();expect(a).to_be_hidden();wait_cancel(page);n=page.evaluate('said.length');page.evaluate('stale.onend()');assert page.evaluate('said.length')==n
  page.get_by_role('button',name='Preview saved draft').click();d=page.get_by_role('region',name='Read saved draft aloud');expect(d).to_be_visible();d.get_by_role('button',name='Read aloud').click();expect(d.get_by_role('status')).to_contain_text('Reading this policy');assert page.evaluate("said.at(-1).text.startsWith('Fictional saved draft.')")
  for _ in range(80):
   if not d.get_by_role('button',name='Stop reading').is_visible():break
   page.evaluate('currentUtterance.onend()')
  expect(d.get_by_role('status')).to_have_text('Finished reading.');d.get_by_role('button',name='Read aloud').click();d.get_by_role('button',name='Stop reading').click();expect(d.get_by_role('status')).to_have_text('Reading stopped.')
  d.get_by_role('button',name='Read aloud').click();page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");wait_cancel(page);expect(d).to_be_hidden();assert not any(x in calls for x in ['save','discard']);assert not errors,errors
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1');page.goto(BASE+'?policy=copyright');expect(page.locator('[data-policy-reader=original]')).to_have_count(0);page.get_by_role('button',name='Preview saved draft').click();expect(page.get_by_role('region',name='Read saved draft aloud')).to_be_visible()
  assert not errors,errors;print('PASS',w,'explicit local voice only, late readiness, archived and saved exact wording, pause/resume/stop, hide and signout cancellation, no write, copyright no original',flush=True);c.close()
 b.close()
