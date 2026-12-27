from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import json
from urllib.parse import urlsplit
root=Path(__file__).parent;origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-creator-review-11.002.002-test.html';url=origin+path+'#review'
def uid(n):return f'00000000-0000-4000-8000-{n:012d}'
def row(n,title,status,ch,archived=False):
 return {'id':uid(n),'channelId':uid(ch),'title':title,'channelTitle':f'Channel {ch}','videoTitle':title,'genre':'Drama','rating':'PG','description':'Fictional','note':'','reviewNote':'Saved note','kids':False,'status':status,'archived':archived,'revision':2,'role':'creator'}
rows=[row(1,'Garden pending','Pending',11),row(2,'Garden approved','Approved',11),row(3,'Garden other channel','Pending',12),row(4,'Garden archived','Declined',11,True)]
def receipt(n,video,status,site,archived=False):
 return {'id':uid(n),'videoTitle':video,'siteTitle':site,'channelTitle':'Channel 11','status':status,'archived':archived,'revision':3,'reviewNote':'Historical note','decidedAt':None}
receipts=[receipt(21,'Receipt garden','Pending','Garden site'),receipt(22,'Receipt garden approved','Approved','Garden site'),receipt(23,'Receipt other','Approved','Other site'),receipt(24,'Receipt archived','Declined','Garden site',True)]
overview={'ok':True,'channels':[{'id':uid(11),'title':'Channel 11'},{'id':uid(12),'title':'Channel 12'}],'videos':[{'id':uid(30),'title':'Fictional upload'}],'reviewChannels':[{'id':uid(11),'title':'Channel 11','role':'creator'},{'id':uid(12),'title':'Channel 12','role':'creator'}],'mine':[],'review':rows,'published':[]}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for W in [320,390,1366]:
  ctx=b.new_context(viewport={'width':W,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page();page.set_default_timeout(8000);errors=[];calls=[]
  def route(r):
   q=r.request;u=urlsplit(q.url)
   if u.path==path:r.fulfill(status=200,headers=json.loads((root/'headers.json').read_text()),body=(root/'upload.html').read_text());return
   if u.path=='/v11/api/creator-review':
    d=q.post_data_json;calls.append(d);assert q.all_headers()['authorization']=='Bearer a.b.c'
    if d['action']=='overview':r.fulfill(status=200,json=overview);return
    if d['action']=='own-site-review-list':r.fulfill(status=200,json={'ok':True,'receipts':receipts,'memberIntakeEnabled':False});return
    if d['action']=='own-site-review-decision-check':
     assert d['receiptId']==uid(21);r.fulfill(status=200,json={'ok':True,'receipt':receipts[0],'memberIntakeEnabled':False,'publicAccessEnabled':False,'readiness':'ready'});return
   if u.path=='/favicon.ico':r.fulfill(status=204);return
   r.fulfill(status=403,json={'ok':False})
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url)
  expect(page.get_by_text('3 of 4 submissions shown',exact=False)).to_be_visible()
  def open_filter(label):
   page.get_by_role('button',name=label,exact=True).click();d=page.get_by_role('dialog',name=label,exact=True);expect(d).to_be_visible();assert d.evaluate('(x)=>x.getBoundingClientRect().width>=innerWidth-24 && x.getBoundingClientRect().height>=innerHeight-24');return d
  def apply(d):d.get_by_role('button',name='Apply filters',exact=True).click();expect(d).not_to_be_visible()
  d=open_filter('Filter submissions');d.get_by_label('Find by video title').fill('garden');d.get_by_label('Review status').select_option('Pending');d.get_by_label('Channel',exact=True).select_option(uid(11));apply(d)
  expect(page.get_by_role('heading',name='Garden pending',exact=True)).to_be_visible();expect(page.get_by_text('1 of 4 submissions shown',exact=False)).to_be_visible();expect(page.get_by_role('heading',name='Garden approved')).to_have_count(0);expect(page.get_by_role('heading',name='Garden other channel')).to_have_count(0)
  d=open_filter('Filter submissions');d.get_by_label('Review status').select_option('Approved');d.get_by_role('button',name='Cancel').click();expect(page.get_by_role('heading',name='Garden pending')).to_be_visible()
  page.get_by_role('button',name='Open review',exact=True).click();rev=page.locator('#reviewDialog');expect(rev.get_by_role('heading',name='Garden pending')).to_be_visible();expect(rev.get_by_role('button',name='Approve only')).to_be_visible();expect(rev.get_by_role('button',name='Decline')).to_be_visible();rev.evaluate('(x)=>x.close()')
  d=open_filter('Filter submissions');d.get_by_label('Show submissions').select_option('Archived');d.get_by_label('Review status').select_option('Declined');apply(d);expect(page.get_by_role('heading',name='Garden archived')).to_be_visible()
  page.get_by_role('button',name='Clear filters',exact=True).click();expect(page.get_by_text('3 of 4 submissions shown',exact=False)).to_be_visible()
  page.get_by_role('button',name='Load website review receipts').click();expect(page.get_by_text('3 of 4 saved private receipts',exact=False)).to_be_visible()
  d=open_filter('Filter website receipts');d.get_by_label('Find website receipts').fill('garden site');d.get_by_label('Review status').select_option('Approved');apply(d);expect(page.get_by_role('heading',name='Receipt garden approved')).to_be_visible();expect(page.get_by_role('heading',name='Receipt other')).to_have_count(0);expect(page.get_by_text('1 of 4 saved private receipts',exact=False)).to_be_visible()
  d=open_filter('Filter website receipts');d.get_by_label('Review status').select_option('Pending');apply(d);page.get_by_role('button',name='Review website receipt').click();dr=page.get_by_role('dialog',name='Review own website receipt');expect(dr.get_by_role('button',name='Approve only')).to_be_enabled();dr.get_by_role('button',name='Cancel').click()
  d=open_filter('Filter website receipts');d.get_by_label('Show website receipts').select_option('Archived');d.get_by_label('Review status').select_option('Declined');apply(d);expect(page.get_by_role('heading',name='Receipt archived')).to_be_visible();page.get_by_role('button',name='Restore receipt').click();dr=page.get_by_role('dialog',name='Restore website review receipt');expect(dr.get_by_text('Historical note',exact=False)).to_have_count(0);expect(dr.get_by_text('Receipt archived · Garden site · Channel 11?',exact=False)).to_be_visible();dr.get_by_role('button',name='Cancel').click()
  page.get_by_role('button',name='Clear website filters').click();expect(page.get_by_text('3 of 4 saved private receipts',exact=False)).to_be_visible()
  d=open_filter('Filter submissions');page.evaluate("window.dispatchEvent(new Event('pagehide'))");expect(d).to_have_count(0);expect(page.get_by_role('heading',name='Garden pending')).to_have_count(0)
  assert [x['action'] for x in calls]==['overview','own-site-review-list','own-site-review-decision-check'],calls;assert not errors,errors;print('PASS',W,'queue exact channel/status/archive/title; website receipt title/status/archive; preserved decision and restore reviews, cancel/clear, no writes, pagehide cleared',flush=True);ctx.close()
 b.close()
