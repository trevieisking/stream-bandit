from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json,copy
root=Path(__file__).parent;origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-creator-review-11.002.002-test.html';url=origin+path+'#review'
def uid(n):return n*8+'-'+n*4+'-4111-8111-'+n*12
def receipt(i,name,status,archived,rev):return {'id':uid(i),'siteTitle':'Fictional website','channelTitle':'Fictional channel','videoTitle':name,'status':status,'revision':rev,'reviewNote':'Fictional private note' if status=='Approved' else '', 'decidedAt': '2026-12-25T21:00:00Z' if status=='Approved' else None,'archived':archived}
A=receipt('1','Archived approved','Approved',True,3);B=receipt('2','Pending entry','Pending',False,1);C=receipt('3','Archived withdrawn','Withdrawn',True,3)
overview={'ok':True,'channels':[{'id':uid('7'),'title':'Fictional channel'}],'videos':[{'id':uid('8'),'title':'Fictional video'}],'reviewChannels':[{'id':uid('7'),'title':'Fictional channel','role':'creator'}],'mine':[],'review':[],'published':[]}
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for W in [320,390,1366]:
  ctx=browser.new_context(viewport={'width':W,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page();errors=[];calls=[];rows=copy.deepcopy([A,B,C]);force_conflict=True
  def route(r):
   global force_conflict
   q=r.request;u=urlsplit(q.url)
   if f'{u.scheme}://{u.netloc}'!=origin:r.abort();return
   if u.path==path:r.fulfill(status=200,headers=json.loads((root/'headers.json').read_text()),body=(root/'review.html').read_text());return
   if u.path=='/v11/api/accessibility-preferences':r.fulfill(status=200,json={'ok':True,'revision':1,'preferences':{'font':100,'contrast':0,'motion':False,'sound':100}});return
   if u.path=='/v11/api/creator-review':
    assert q.all_headers()['authorization']=='Bearer a.b.c';d=q.post_data_json;calls.append(d)
    if d['action']=='overview':r.fulfill(status=200,json=overview);return
    if d['action']=='own-site-review-list':r.fulfill(status=200,json={'ok':True,'memberIntakeEnabled':False,'receipts':rows});return
    if d['action']=='own-site-review-remove':
     assert set(d)=={'action','receiptId','requestId','expectedRevision','confirm'} and d['receiptId']==A['id'] and d['expectedRevision']==3 and d['confirm'] is True
     if force_conflict:force_conflict=False;r.fulfill(status=409,json={'ok':False});return
     rows.remove(next(x for x in rows if x['id']==d['receiptId']));r.fulfill(status=200,json={'ok':True,'memberIntakeEnabled':False,'removedReceiptId':d['receiptId']});return
   r.fulfill(status=403,json={'ok':False})
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url)
  expect(page.get_by_text('Current saved submissions loaded.',exact=True)).to_be_visible(timeout=20000)
  page.get_by_role('button',name='Load website review receipts').click()
  expect(page.get_by_text('Pending entry',exact=True)).to_be_visible();expect(page.get_by_role('button',name='Permanently remove receipt')).to_have_count(0)
  page.get_by_role('button',name='Filter website receipts').click();d=page.get_by_role('dialog',name='Filter website receipts');d.get_by_label('Show website receipts').select_option('Archived');d.get_by_role('button',name='Apply filters').click()
  card=page.locator('article').filter(has_text='Archived approved');expect(card).to_be_visible();expect(page.get_by_role('button',name='Permanently remove receipt')).to_have_count(2)
  card.get_by_role('button',name='Permanently remove receipt').click();dlg=page.get_by_role('dialog',name='Permanently remove website review receipt?');expect(dlg).to_be_visible();box=dlg.bounding_box();assert box['width']>=W-24 and box['height']>=876,box;expect(dlg.get_by_role('button',name='Confirm permanent removal')).to_be_disabled();dlg.get_by_role('button',name='Cancel').click();expect(card).to_be_visible();assert not any(x['action']=='own-site-review-remove' for x in calls)
  card.get_by_role('button',name='Permanently remove receipt').click();dlg.get_by_text('I understand this permanently removes this receipt',exact=True).click();dlg.get_by_role('button',name='Confirm permanent removal').click();expect(dlg.get_by_role('status')).to_contain_text('Removal not confirmed');expect(card).to_be_visible();dlg.get_by_role('button',name='Confirm permanent removal').click();expect(dlg).not_to_be_visible();expect(card).to_have_count(0);expect(page.get_by_text('Archived withdrawn',exact=True)).to_be_visible()
  writes=[x for x in calls if x['action']=='own-site-review-remove'];assert len(writes)==2 and writes[0]==writes[1],writes;assert not errors,errors
  print('PASS',W,'archived terminal only, full overlay explicit confirmation/cancel, stale retry same request, exact removal/reload, other receipt retained',flush=True);ctx.close()
 browser.close()
