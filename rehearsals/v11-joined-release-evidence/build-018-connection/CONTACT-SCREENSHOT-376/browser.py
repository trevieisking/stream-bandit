from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json,copy,base64
root=Path(__file__).parent;origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-site-inbox-v11.0.001-build-018-test.html';url=origin+path+'?mode=account-pages'
def uid(n):return n*8+'-'+n*4+'-4111-8111-'+n*12
def receipt(i,p,f,title,form,t,msg):return {'id':uid(i),'pageId':uid(p),'formId':f,'pageTitle':title,'form':form,'submittedAt':t,'revision':1,'answers':[{'id':'answer-0','type':'long','label':'Message','value':msg}]}
A=receipt('1','a','form-1','Contact page','Feedback','2026-12-20T23:59:59Z','Fictional alpha')
B=receipt('2','b','form-2','Contact page','Feedback','2026-12-21T00:00:00Z','Fictional beta')
B['answers'] += [{'id':'email-first','type':'email','label':'Email','value':'first@example.invalid'},{'id':'email-second','type':'email','label':'Email','value':'second@example.invalid'}]
A['answers'] += [{'id':'not-email','type':'short','label':'Email','value':'not-a-recipient@example.invalid'}]
C=receipt('3','a','form-3','Renamed page','Other form','2026-12-22T18:00:00Z','Fictional gamma')
def note(i,topic,feedback,submitted,text):return {'kind':'contact','id':uid(i),'topic':topic,'rating':None,'body':text,'feedbackDate':feedback,'submittedAt':submitted,'senderName':'','replyEmail':'','screenshot':''}
N=note('4','bug','2026-12-18','2026-12-21T12:00:00Z','Fictional bug')
N['senderName']='Fictional Trevor';N['replyEmail']='trev@example.invalid';N['screenshot']='data:image/jpeg;base64,'+base64.b64encode((root/'blue.jpg').read_bytes()).decode();RED='data:image/jpeg;base64,'+base64.b64encode((root/'red.jpg').read_bytes()).decode()
M=note('5','idea','2026-12-21','2026-12-22T00:00:00Z','Fictional suggestion')
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for W in [320,390,1366]:
  ctx=browser.new_context(viewport={'width':W,'height':900},timezone_id='America/Los_Angeles',service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  ctx.grant_permissions(['clipboard-read','clipboard-write'],origin=origin);page=ctx.new_page();errors=[];calls=[];downloads=[];page.on('download',lambda d:downloads.append(d));current=copy.deepcopy([C,B,A]);notes=copy.deepcopy([M,N])
  def route(r):
   q=r.request;u=urlsplit(q.url)
   if f'{u.scheme}://{u.netloc}'!=origin:r.abort();return
   if u.path==path:r.fulfill(status=200,headers=json.loads((root/'headers.json').read_text()),body=(root/'inbox.html').read_text());return
   if u.path=='/v11/api/accessibility-preferences':r.fulfill(status=200,json={'ok':True,'revision':2,'preferences':{'font':100,'contrast':0,'motion':False,'sound':100}});return
   if u.path=='/v11/api/private-studio-sites':
    assert q.all_headers()['authorization']=='Bearer a.b.c';d=q.post_data_json;calls.append(d)
    if d['action']=='inbox':r.fulfill(status=200,json={'ok':True,'receipts':current});return
    if d['action']=='delete-test-receipt':
     assert d=={'action':'delete-test-receipt','pageId':A['pageId'],'receiptId':A['id']};current.remove(next(x for x in current if x['id']==A['id']));r.fulfill(status=200,json={'ok':True,'deletedReceiptId':A['id']});return
   if u.path=='/v11/api/creator-account-contact':
    assert q.all_headers()['authorization']=='Bearer a.b.c';d=q.post_data_json;calls.append(d);assert d=={'site':'account-contact','action':'inbox'};r.fulfill(status=200,json={'ok':True,'site':{'pageId':uid('c')},'receipts':notes});return
   r.fulfill(status=403,json={'ok':False})
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url)
  cards=page.locator('#accountInboxRows article');nc=page.locator('#contactNoteRows article');expect(cards).to_have_count(3);expect(nc).to_have_count(2)
  expect(cards.filter(has_text='Fictional alpha').get_by_role('button',name='Draft form reply')).to_have_count(0)
  fc=cards.filter(has_text='Fictional beta');fc.get_by_role('button',name='Draft form reply').click();fr=page.get_by_role('dialog',name='Draft a form response');expect(fr).to_be_visible();box=fr.bounding_box();assert box['width']>=W-2 and box['height']>=898,box
  expect(fr.get_by_role('button',name='Copy reply address')).to_be_disabled()
  fr.get_by_label('Choose reply email field').select_option('email-second');expect(fr.get_by_label('Reply message')).to_have_value('Hello,\n\nThanks for your response.\n\n')
  fr.get_by_role('button',name='Copy reply address').click();expect(fr.get_by_role('status')).to_contain_text('Reply address copied');assert page.evaluate('navigator.clipboard.readText()')=='second@example.invalid'
  fr.get_by_label('Subject').fill('Form reply');fr.get_by_label('Reply message').fill('Fictional response draft');fr.get_by_role('button',name='Copy response draft').click();expect(fr.get_by_role('status')).to_contain_text('Response draft copied');assert page.evaluate('navigator.clipboard.readText()')=='Subject: Form reply\n\nFictional response draft'
  next(x for x in current if x['id']==B['id'])['answers'][2]['value']='changed@example.invalid';fr.get_by_role('button',name='Copy reply address').click();expect(fr).not_to_be_visible();expect(page.locator('#accountInboxStatus')).to_contain_text('No text was copied');assert page.evaluate('navigator.clipboard.readText()')=='Subject: Form reply\n\nFictional response draft'
  next(x for x in current if x['id']==B['id'])['answers'][2]['value']='second@example.invalid';fc.get_by_role('button',name='Draft form reply').click();expect(fr).to_be_visible();expect(fr.get_by_role('button',name='Copy response draft')).to_be_disabled();fr.get_by_role('button',name='Close draft').click();expect(fr).not_to_be_visible()
  def open_filter():
   page.locator('#openInboxFilter').click();d=page.locator('#inboxFilterDialog');expect(d).to_be_visible();assert d.evaluate('(x)=>x.getBoundingClientRect().width>=innerWidth-16 && x.getBoundingClientRect().height>=innerHeight-16');return d
  def apply(d):d.get_by_role('button',name='Apply filters').click();expect(d).not_to_be_visible()
  expect(nc.filter(has_text='Fictional suggestion').get_by_role('button',name='Download private screenshot')).to_have_count(0)
  note_card=nc.filter(has_text='Fictional bug');download=note_card.get_by_role('button',name='Download private screenshot')
  with page.expect_download() as ev:download.click()
  assert Path(ev.value.path()).read_bytes()==(root/'blue.jpg').read_bytes()
  expect(page.locator('#contactNoteStatus')).to_contain_text('Private screenshot downloaded')
  next(x for x in notes if x['id']==N['id'])['screenshot']=RED
  download.click();expect(page.locator('#contactNoteStatus')).to_contain_text('Nothing was downloaded');assert len(downloads)==1
  page.get_by_role('button',name='Check contact notes').click();expect(download).to_be_visible()
  with page.expect_download() as ev:download.click()
  assert Path(ev.value.path()).read_bytes()==(root/'red.jpg').read_bytes()
  next(x for x in notes if x['id']==N['id'])['screenshot']='data:image/jpeg;base64,YWJj'
  page.get_by_role('button',name='Check contact notes').click();expect(download).to_have_count(0)
  next(x for x in notes if x['id']==N['id'])['screenshot']=N['screenshot']
  page.get_by_role('button',name='Check contact notes').click();expect(download).to_be_visible()
  expect(nc.filter(has_text='Fictional suggestion').get_by_role('button',name='Draft reply')).to_have_count(0)
  expect(nc.filter(has_text='Fictional suggestion')).to_contain_text('No usable reply address')
  ncard=nc.filter(has_text='Fictional bug');ncard.get_by_role('button',name='Draft reply').click();reply=page.get_by_role('dialog',name='Draft a reply');expect(reply).to_be_visible();box=reply.bounding_box();assert box['width']>=W-2 and box['height']>=898,box
  expect(reply.get_by_label('Reply address')).to_have_value('trev@example.invalid');expect(reply.get_by_label('Subject')).to_have_value('Re: Bug report');expect(reply.get_by_label('Reply message')).to_have_value('Hi Fictional Trevor,\n\nThanks for getting in touch.\n\n')
  reply.get_by_label('Reply message').fill('Private draft, not sent');reply.get_by_role('button',name='Close draft').click();expect(reply).not_to_be_visible();ncard.get_by_role('button',name='Draft reply').click();expect(reply.get_by_label('Reply message')).not_to_have_value('Private draft, not sent')
  reply.get_by_label('Subject').fill('Fictional subject');reply.get_by_label('Reply message').fill('Fictional response');reply.get_by_role('button',name='Copy response draft').click();expect(reply.get_by_role('status')).to_contain_text('Response draft copied. No email sent.');assert page.evaluate('navigator.clipboard.readText()')=='Subject: Fictional subject\n\nFictional response'
  reply.get_by_role('button',name='Copy reply address').click();expect(reply.get_by_role('status')).to_contain_text('Reply address copied. No email sent.');assert page.evaluate('navigator.clipboard.readText()')=='trev@example.invalid'
  # The exact currently open receipt changes after verification. Copy must refuse and clear.
  next(x for x in notes if x['id']==N['id'])['replyEmail']='changed@example.invalid';reply.get_by_role('button',name='Copy response draft').click();expect(reply).not_to_be_visible();expect(page.locator('#contactNoteStatus')).to_contain_text('No text was copied.');assert page.evaluate('navigator.clipboard.readText()')=='trev@example.invalid'
  next(x for x in notes if x['id']==N['id'])['replyEmail']=N['replyEmail'];page.get_by_role('button',name='Check contact notes').click();expect(ncard.get_by_role('button',name='Draft reply')).to_be_visible()
  d=open_filter();d.get_by_label('Saved page',exact=True).select_option(B['pageId']);d.get_by_label('Saved form',exact=True).select_option(B['formId']);apply(d);expect(cards).to_have_count(1);expect(cards.first).to_contain_text('Fictional beta');expect(nc).to_have_count(2)
  d=open_filter();d.get_by_label('Saved page',exact=True).select_option(A['pageId']);d.get_by_role('button',name='Cancel').click();expect(cards.first).to_contain_text('Fictional beta')
  page.locator('#clearInboxFilter').click();expect(cards).to_have_count(3)
  d=open_filter();d.get_by_label('Received from (UTC)',exact=True).fill('2026-12-21');d.get_by_label('Received through (UTC)',exact=True).fill('2026-12-20');d.get_by_role('button',name='Apply filters').click();expect(d.get_by_role('alert')).to_contain_text('on or after');d.get_by_label('Received through (UTC)',exact=True).fill('2026-12-21');apply(d);expect(cards).to_have_count(1);expect(cards.first).to_contain_text('Fictional beta');expect(nc).to_have_count(1);expect(nc.first).to_contain_text('Feedback date: 2026-12-18')
  d=open_filter();d.get_by_label('Contact reason').select_option('idea');apply(d);expect(nc).to_have_count(0);expect(cards).to_have_count(1);page.locator('#clearInboxFilter').click();expect(cards).to_have_count(3);expect(nc).to_have_count(2)
  d=open_filter();d.get_by_label('Feedback date (contact only)').fill('2026-12-21');apply(d);expect(nc).to_have_count(1);expect(nc.first).to_contain_text('Fictional suggestion');expect(cards).to_have_count(3);page.locator('#clearInboxFilter').click()
  d=open_filter();d.locator('#accountInboxSearch').fill('not found');apply(d);expect(cards).to_have_count(0);expect(nc).to_have_count(0);expect(page.locator('#accountInboxRows')).to_contain_text('No matching responses');page.locator('#clearInboxFilter').click()
  d=open_filter();d.get_by_label('Saved page',exact=True).select_option(A['pageId']);d.get_by_label('Saved form',exact=True).select_option(A['formId']);apply(d);expect(cards).to_have_count(1);expect(cards.first).to_contain_text('Fictional alpha')
  with page.expect_download() as ev:cards.first.get_by_role('button',name='Download private response').click()
  doc=json.loads(Path(ev.value.path()).read_text());assert doc['answers'][0]['value']=='Fictional alpha' and doc['submittedAt']==A['submittedAt'] and 'id' not in doc
  cards.first.get_by_role('button',name='Remove test response from Feedback').click();dd=page.locator('#removeTestReceiptDialog');expect(dd).to_be_visible();dd.get_by_role('button',name='Remove test response',exact=True).click();expect(cards).to_have_count(0);expect(page.locator('#accountInboxRows')).to_contain_text('No matching responses');page.locator('#clearInboxFilter').click();expect(cards).to_have_count(2)
  d=open_filter();page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(d).to_have_count(0,timeout=3000);expect(page.locator('#accountInboxRows')).to_have_count(0);expect(page.locator('#contactNoteRows')).to_have_count(0)
  assert not errors,errors;assert sum(x['action']=='delete-test-receipt' for x in calls)==1
  print('PASS',W,'exact page/form duplicate labels, cancel, UTC range, separate issue date/reason, text and clear, original download/delete, verified copy-only reply and stale refusal, signout',flush=True);ctx.close()
 browser.close()
