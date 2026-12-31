from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
import json,copy
root=Path(__file__).parent;origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-creator-admin-v11.0.001-build-018-test.html'
site='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';tier='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';headers=json.loads((root/'headers.json').read_text())
def member(i,stale):
 id='00000000-0000-4000-8000-'+str(i+10).zfill(12);return {'id':id,'name':'Fictional member '+str(i).zfill(2),'status':'Active','revision':2,'joinedAt':'2026-01-01T00:00:00.000Z','plan':{'membershipId':id,'membershipRevision':2,'catalogueRevision':4,'planRevision':1,'stale':stale,'quote':{'tierId':tier,'name':'Fictional Tier','cycle':'month','regularPrice':500,'catalogueRevision':3 if stale else 4,'membershipRevision':2,'offer':None}}}
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for width in [320,390,1366]:
  ctx=browser.new_context(viewport={'width':width,'height':900},service_workers='block');ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page();errors=[];unexpected=[];writes=[];checks=[];filterchecks=[];deny=[False]
  rows=[member(i,i>=25) for i in range(51)]
  def scope(offset,selected,review=False):
   out={'ok':True,'site':{'id':site,'title':'Fictional site'},'offset':offset,'hasMore':len(selected)>offset+25,'members':selected[offset:offset+25]}
   if review:out['total']=len(selected)
   return out
  def route(r):
   req=r.request;u=urlsplit(req.url)
   if f'{u.scheme}://{u.netloc}'!=origin:unexpected.append(req.url);r.abort();return
   if u.path==path:r.fulfill(status=200,headers=headers,body=(root/'members.html').read_text());return
   if u.path=='/v11/api/creator-member-directory-filter':
    v=req.post_data_json;filterchecks.append(v);assert v['siteId']==site and req.all_headers()['authorization']=='Bearer a.b.c'
    selected=[x for x in rows if (not v['reviewOnly'] or x['plan']['stale']) and (not v['query'] or v['query'].lower() in x['name'].lower()) and (v['status']=='All statuses' or x['status']==v['status'])]
    r.fulfill(status=200,json={**scope(v['offset'],selected,True),'query':v['query'],'statusFilter':v['status'],'reviewOnly':v['reviewOnly']});return
   if u.path=='/v11/api/creator-member-quote-review':
    v=req.post_data_json;checks.append(v);assert v['siteId']==site;assert req.all_headers()['authorization']=='Bearer a.b.c'
    if deny[0]:r.fulfill(status=409,json={'ok':False});return
    r.fulfill(status=200,json=scope(v['offset'],[x for x in rows if x['plan']['stale']],True));return
   if u.path=='/v11/api/creator-members-draft':
    v=req.post_data_json
    if v['action']=='read':r.fulfill(status=200,json=scope(v['offset'],rows));return
    if v['action'] in ['team-read','proposal-read']:r.fulfill(status=409,json={'ok':False});return
    m=next(x for x in rows if x['id']==v['membershipId'])
    if v['action']=='plan-clear':writes.append(v);m['plan']={**m['plan'],'planRevision':2,'quote':None,'stale':False}
    elif v['action']=='plan-save':
     assert v['siteId']==site and v['tierId']==tier and v['cycle']=='month' and v['planRevision']==m['plan']['planRevision'] and v['catalogueRevision']==4;writes.append(v);m['plan']={**m['plan'],'planRevision':2,'quote':{**m['plan']['quote'],'catalogueRevision':4},'stale':False}
    elif v['action']!='plan-read':raise AssertionError(v)
    r.fulfill(status=200,json={'ok':True,'plan':{**m['plan'],'siteId':site,'billingEnabled':False,'accessEnabled':False,'catalogue':{'tiers':[{'id':tier,'name':'Fictional Tier','description':'','month':500,'year':5000}],'deals':[]}}});return
   if u.path=='/favicon.ico':r.fulfill(status=204);return
   unexpected.append(req.url);r.abort()
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(origin+path)
  toggle=page.locator('#memberQuoteReview');expect(toggle).to_be_enabled();expect(page.get_by_role('button',name='Actions for Fictional member 00')).to_be_visible();assert not checks
  def apply_filter(query,status='All statuses'):
   page.locator('#filters-open').click();d=page.locator('#membershipFilters');expect(d).to_be_visible();expect(d).to_contain_text('entire current website directory');d.locator('#memberSearch').fill(query);d.locator('#memberFilter').select_option(status);d.locator('#applyMemberFilter').click();expect(d).to_be_hidden()
  apply_filter('Fictional member 50','Active');expect(page.locator('#results-count')).to_contain_text('1 matching member across your website');expect(page.get_by_role('button',name='Actions for Fictional member 50')).to_be_visible();expect(page.get_by_role('button',name='Actions for Fictional member 00')).to_have_count(0);assert filterchecks[-1]['offset']==0 and not filterchecks[-1]['reviewOnly']
  apply_filter('Fictional member 50','Pending');expect(page.get_by_text('No members match these filters.')).to_be_visible()
  page.locator('#filters-open').click();page.locator('#resetMemberFilter').click();expect(page.get_by_role('button',name='Actions for Fictional member 00')).to_be_visible()
  toggle.click();expect(page.locator('#results-count')).to_contain_text('26 outdated plan drafts across your website');apply_filter('Fictional member 50');expect(page.locator('#results-count')).to_contain_text('1 matching outdated plan draft across your website');expect(page.get_by_role('button',name='Actions for Fictional member 50')).to_be_visible();assert filterchecks[-1]['reviewOnly']
  page.locator('#filters-open').click();page.locator('#resetMemberFilter').click();expect(page.locator('#results-count')).to_contain_text('26 outdated plan drafts across your website');expect(page.get_by_role('button',name='Actions for Fictional member 25')).to_be_visible();expect(page.get_by_role('button',name='Actions for Fictional member 00')).to_have_count(0)
  page.locator('#membershipNext').click();expect(page.get_by_role('button',name='Actions for Fictional member 50')).to_be_visible();expect(page.locator('#realSiteMembers li')).to_have_count(1);expect(page.locator('#membershipNext')).to_be_hidden()
  page.get_by_role('button',name='Actions for Fictional member 50').click();dialog=page.locator('#membershipAction');expect(dialog).to_be_visible();expect(page.locator('#memberPlanOutput')).to_contain_text('Needs review');page.locator('#memberPlanClear').click();expect(page.locator('#memberPlanOutput')).to_have_text('No planned tier saved.');assert len(writes)==1
  page.locator('#closeMembership').click();expect(dialog).to_be_hidden();expect(page.locator('#results-count')).to_contain_text('25 outdated plan drafts across your website');expect(page.get_by_role('button',name='Actions for Fictional member 25')).to_be_visible();expect(page.locator('#membershipPrev')).to_be_hidden()
  page.get_by_role('button',name='Actions for Fictional member 25').click();expect(dialog).to_be_visible();expect(page.locator('#memberPlanOutput')).to_contain_text('Needs review');page.locator('#memberPlanTier').select_option(tier+'|month');page.locator('#memberPlanSave').click();expect(page.locator('#memberPlanOutput')).to_contain_text('Not a paid subscription');page.locator('#closeMembership').click();expect(page.locator('#results-count')).to_contain_text('24 outdated plan drafts across your website');expect(page.get_by_role('button',name='Actions for Fictional member 25')).to_have_count(0);assert len(writes)==2
  toggle.click();expect(page.get_by_role('button',name='Actions for Fictional member 00')).to_be_visible();expect(toggle).to_have_attribute('aria-pressed','false');deny[0]=True;toggle.click();expect(page.locator('#realSiteMembers')).to_be_empty();expect(page.locator('#membershipStatus')).to_contain_text('Could not load');assert len(writes)==2
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  deny[0]=False;page.locator('#loadMembership').click();expect(toggle).to_be_enabled();toggle.click();expect(page.locator('#results-count')).to_contain_text('24 outdated plan drafts');page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(page.locator('#realSiteMembers')).to_be_empty();expect(toggle).to_be_disabled()
  assert not errors,errors;assert all(x.startswith(origin) for x in unexpected),unexpected
  print('PASS',width,'site-wide name/status and stale filters across pages; exact existing plan Actions, removal and revision refresh and return valid page, alternate all members, denied clears, signout clears; no membership or billing write')
  ctx.close()
 browser.close()
