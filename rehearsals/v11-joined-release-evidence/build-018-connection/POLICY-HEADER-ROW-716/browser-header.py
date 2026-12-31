from playwright.sync_api import sync_playwright,expect
import json
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';URL=O+'/v11/connected/stream-bandit-policy-centre-v11.0.001-build-018-test.html'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in (320,390,720,721,1366,1526):
  result={}
  for name in ('prior','candidate'):
   c=b.new_context(viewport={'width':width,'height':900});page=c.new_page()
   def route(r):
    if r.request.url==URL and r.request.is_navigation_request():r.fulfill(path=name+'.html',headers=json.load(open(name+'-headers.json')));return
    r.fulfill(status=404)
   c.route('**/*',route);page.goto(URL);nav=page.locator('header .sb-bespoke-shortcuts');expect(nav).to_be_visible();page.wait_for_timeout(100)
   result[name]=page.evaluate('''()=>{const h=document.querySelector('header'),n=h.querySelector('.sb-bespoke-shortcuts'),a=h.querySelector(':scope>a'),links=[...n.querySelectorAll('a')].filter(e=>getComputedStyle(e).display!=='none');const box=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};return {header:box(h),nav:box(n),back:box(a),links:links.map(box),direction:getComputedStyle(n).flexDirection,position:getComputedStyle(n).position,scroll:document.documentElement.scrollWidth,policyDirection:getComputedStyle(document.querySelector('.layout>nav')).flexDirection,policyDisplay:getComputedStyle(document.querySelector('.layout>nav')).display}}''')
   c.close()
  x=result['candidate'];o=result['prior']
  assert x['scroll']<=width+1,(width,x)
  if width>=721:
   assert x['direction']=='row' and len(x['links'])==4,x
   assert max(q['y'] for q in x['links'])-min(q['y'] for q in x['links'])<2,x
   assert x['header']['h']<=100 and x['header']['h']<o['header']['h'],(width,x,o)
   assert x['back']['right']<=x['nav']['x']+2 and x['policyDirection']==o['policyDirection'],(width,x)
  else:
   assert x==o,(width,x,o)
   assert x['position']=='fixed' and len(x['links'])==5 and x['nav']['bottom']>=898,x
  print('PASS',width,'header old/new height',round(o['header']['h']),round(x['header']['h']),'shortcut direction',x['direction'],'phone dock unchanged' if width<=720 else 'desktop row aligned',flush=True)
 b.close()
