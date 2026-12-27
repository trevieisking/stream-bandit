from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json,os,copy
root=Path(__file__).parent;origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-site-inbox-v11.0.001-build-018-test.html';url=origin+path+'?mode=account-pages'
data=json.loads((root/'historical-receipts.json').read_text())
old=data['before'];fresh=next(r for r in data['final'] if r['id']==data['newId'])
note={'kind':'contact','id':'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','topic':'bug','rating':None,'body':'Fictional separate site contact','feedbackDate':'2026-12-18','submittedAt':'2026-12-26T17:11:35.000Z','senderName':'','replyEmail':'','screenshot':''}
def headers(variant):
 h=json.loads((root/('inbox-'+variant+'-headers.json')).read_text());return {k:v for k,v in h.items() if k.lower() in ['content-type','cache-control','content-security-policy','referrer-policy','x-content-type-options','x-robots-tag']}
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CT_CHROMIUM','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 print('Browser',browser.version)
 for variant,width in [('final',320),('final',390),('final',1366)]:
  ctx=browser.new_context(viewport={'width':width,'height':900},timezone_id='Europe/London',service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page();errors=[];unexpected=[];calls=[];current=[old];contact_current=[note]
  def route(r):
   req=r.request;u=urlsplit(req.url)
   if f'{u.scheme}://{u.netloc}'!=origin:unexpected.append(req.url);r.abort();return
   if u.path==path:r.fulfill(status=200,headers=headers(variant),body=(root/('inbox-'+variant+'.html')).read_text());return
   if u.path=='/v11/api/accessibility-preferences':r.fulfill(status=200,json={'ok':True,'revision':2,'preferences':{'font':128,'contrast':2,'motion':True,'sound':100}});return
   if u.path=='/v11/api/private-studio-sites':
    assert req.method=='POST' and req.all_headers()['authorization']=='Bearer a.b.c';payload=req.post_data_json;calls.append(('forms',payload));assert payload=={'action':'inbox'}
    r.fulfill(status=200,content_type='application/json',body=json.dumps({'ok':True,'receipts':current}));return
   if u.path=='/v11/api/creator-account-contact':
    assert req.method=='POST' and req.all_headers()['authorization']=='Bearer a.b.c';payload=req.post_data_json;calls.append(('contact',payload));assert payload=={'action':'inbox','site':'account-contact'}
    r.fulfill(status=200,content_type='application/json',body=json.dumps({'ok':True,'site':{'pageId':'cccccccc-cccc-4ccc-8ccc-cccccccccccc'},'receipts':contact_current}));return
   if u.path=='/favicon.ico':r.fulfill(status=204);return
   unexpected.append(req.url);r.abort()
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url)
  card=page.locator('#accountInboxRows article').filter(has_text='Original contact page');expect(card).to_be_visible();expect(card.locator('dt').filter(has_text='Date of issue')).to_have_count(1);expect(card.get_by_text('2026-12-20',exact=True)).to_be_visible();expect(card.get_by_text('Fictional original report <img src=x>',exact=True)).to_be_visible();assert card.locator('img').count()==0
  if variant=='base':
   assert card.locator('dd').nth(1).text_content()=='' and card.locator('dd').nth(2).text_content()=='';print('Observed baseline: optional unanswered values render as empty fields; original date/labels already preserved.')
   ctx.close();continue
  expect(card.locator('dd').nth(1)).to_have_text('Not provided');expect(card.locator('dd').nth(2)).to_have_text('Not provided')
  t=card.locator('time');expect(t).to_have_attribute('datetime',old['submittedAt']);expect(card).to_contain_text('Submitted:');expect(t).to_contain_text('GMT');assert t.text_content()!='2026-12-20'
  nc=page.locator('#contactNoteRows article');expect(nc).to_be_visible();expect(nc).to_contain_text('Feedback date: 2026-12-18');expect(nc).to_contain_text('Submitted:');expect(nc.locator('time')).to_have_attribute('datetime',note['submittedAt']);expect(nc).to_contain_text('From: Not provided');expect(nc).to_contain_text('Reply details: Not provided')
  with page.expect_download() as ev:
   nc.get_by_role('button',name='Download private contact note').click()
  dl=ev.value;assert dl.suggested_filename=='stream-bandit-private-contact-note-2026-12-26.json';doc=json.loads(Path(dl.path()).read_text());assert doc['feedbackDate']=='2026-12-18' and doc['submittedAt']==note['submittedAt'] and doc['message']==note['body'] and 'id' not in doc and 'screenshot' not in doc
  contact_current=[];nc.get_by_role('button',name='Download private contact note').click();expect(page.locator('#contactNoteStatus')).to_contain_text('could not be verified');contact_current=[note]
  # Reopen exact stored receipt after deletion, then same display name with new definition.
  current=data['removed'];page.reload();expect(card).to_be_visible();expect(card.get_by_text('Date of issue',exact=True)).to_be_visible();expect(card.get_by_text('2026-12-20',exact=True)).to_be_visible();expect(card.locator('time')).to_have_attribute('datetime',old['submittedAt'])
  current=data['final'];page.reload();expect(page.locator('#accountInboxRows article')).to_have_count(2);expect(card.get_by_text('Date of issue',exact=True)).to_be_visible()
  newcard=page.locator('#accountInboxRows article').filter(has_text='Renamed contact page');expect(newcard.get_by_text('Event date',exact=True)).to_be_visible();expect(newcard.get_by_text('2026-12-24',exact=True)).to_be_visible();expect(newcard.get_by_text('New fictional name',exact=True)).to_be_visible();expect(newcard.get_by_text('new@example.invalid',exact=True)).to_be_visible();expect(newcard.locator('time')).to_have_attribute('datetime',fresh['submittedAt']);assert card.get_by_text('Event date',exact=True).count()==0
  with page.expect_download() as event:
   card.get_by_role('button',name='Download private response',exact=True).click()
  dl=event.value;assert dl.suggested_filename=='stream-bandit-private-form-response-2026-12-26.json';doc=json.loads(Path(dl.path()).read_text());assert doc['form']=='Contact feedback' and doc['page']=='Original contact page' and doc['answers'][3]['value']=='Fictional original report <img src=x>' and doc['answers'][1]['value']=='' and 'id' not in doc and 'id' not in doc['answers'][0]
  current=[fresh];card.get_by_role('button',name='Download private response').click();expect(page.locator('#accountInboxStatus')).to_contain_text('could not be verified');current=data['final']
  search=page.locator('#accountInboxSearch');search.fill('Date of issue');expect(page.locator('#accountInboxRows article')).to_have_count(1);expect(card).to_be_visible();search.fill('Event date');expect(page.locator('#accountInboxRows article')).to_have_count(1);expect(newcard).to_be_visible();search.fill('')
  expect(page.locator('#accountInboxRows article')).to_have_count(2);assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(page.locator('#accountInboxRows')).to_have_count(0);expect(page.locator('#contactNoteRows')).to_have_count(0)
  assert not errors,errors;assert not unexpected,unexpected;assert all(x[1]['action']=='inbox' for x in calls);print('PASS',width,'exact saved historical labels, issue date separate from timestamp/timezone, neutral blanks, renamed/removed/same-name receipt, safe search, contact dates and response, session clear, no writes or overflow')
  ctx.close()
 browser.close()
