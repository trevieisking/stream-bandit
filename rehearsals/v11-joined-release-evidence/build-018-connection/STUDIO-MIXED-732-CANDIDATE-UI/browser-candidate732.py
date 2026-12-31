from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
from urllib.request import Request,urlopen
from urllib.error import HTTPError
from pathlib import Path
import json,sys
o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';path='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html';relay='http://127.0.0.1:'+sys.argv[1]
expect.set_options(timeout=16000)
def ctl(action):return urlopen(relay+'/'+action).read()
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for w,k in [(320,'channel'),(390,'collection'),(1366,'playlist')]:
  ctl('reset?kind='+k);ctl('bind-current');ctl('bind-second');errors=[];downloads=[];outer=[];calls=[]
  ctx=browser.new_context(viewport={'width':w,'height':900},service_workers='block',accept_downloads=True);ctx.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=ctx.new_page()
  def route(r):
   q=r.request;u=urlsplit(q.url)
   if f'{u.scheme}://{u.netloc}'!=o:outer.append(q.url);r.abort();return
   if u.path==path:
    with urlopen(relay+u.path+('?' + u.query if u.query else '')) as x:r.fulfill(status=x.status,headers=dict(x.headers),body=x.read())
    return
   if u.path=='/v11/api/accessibility-preferences':r.fulfill(status=200,json={'ok':True,'revision':1,'preferences':{'font':100,'contrast':0,'motion':False,'sound':100}});return
   if u.path in ['/v11/api/private-studio-sites','/v11/api/private-studio-mixed-summary','/v11/api/studio-release-candidates','/v11/api/private-studio-mixed-rights-review']:
    if u.path=='/v11/api/private-studio-mixed-rights-review':calls.append(json.loads(q.post_data_buffer))
    req=Request(relay+u.path,data=q.post_data_buffer,headers={'Authorization':q.headers.get('authorization','')},method='POST')
    try:
     with urlopen(req,timeout=20) as x:r.fulfill(status=x.status,body=x.read(),content_type='application/json')
    except HTTPError as e:r.fulfill(status=e.code,body=e.read(),content_type='application/json')
    return
   r.fulfill(status=403,json={'ok':False})
  ctx.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.on('download',lambda d:downloads.append(d));page.goto(o+path)
  expect(page.get_by_role('heading',name='Fixture saved website',exact=True)).to_be_visible();page.get_by_role('button',name='Release preparation',exact=True).click();pane=page.locator('#studio-tool-release');b=pane.locator('#accountMixedReview724');out=pane.locator('#accountMixedReviewResults724')
  status=pane.locator('#accountMixedReviewStatus726');candidates=pane.locator('#accountCandidateResults');saved=pane.locator('#accountCandidateList')
  page.on('dialog',lambda d:d.accept())
  expect(pane.get_by_role('button',name='Publish website')).to_be_disabled()
  pane.locator('#accountReleaseCheck').click()
  save=pane.get_by_role('button',name='Save private candidate',exact=True);expect(save).to_be_visible()
  save.click();expect(candidates).to_contain_text('Review mixed playback readiness first.')
  assert len(json.loads(ctl('candidate-stats'))['rows'])==1
  b.click();expect(status).to_have_text('Review ready: 2 placements. Nothing published.');expect(out.locator('li')).to_have_count(8)
  expected=[x.split(' · ')[0] for x in out.locator('li').all_text_contents()[:4]]
  ctl('lose-capture');save.click();expect(candidates).to_contain_text('New copy not confirmed.');expect(candidates).to_contain_text('2 of 5 private candidates saved.')
  assert 'Exact private mixed candidate saved.' not in candidates.inner_text()
  stats=json.loads(ctl('candidate-stats'));assert len(stats['rows'])==2 and stats['refs']==4,stats
  first=[x for x in stats['calls'] if x['action']=='capture-mixed'];assert len(first)==1
  save.click();expect(candidates).to_contain_text('This exact private mixed copy is already saved.');expect(candidates).to_contain_text('2 of 5 private candidates saved.')
  stats=json.loads(ctl('candidate-stats'));requests=[x for x in stats['calls'] if x['action']=='capture-mixed'];assert len(requests)==2 and requests[0]['requestId']==requests[1]['requestId'];assert len(stats['rows'])==2 and stats['refs']==4
  mixed=candidates.locator('section.panel.sidefield').filter(has_text='Mixed private copy');expect(mixed).to_have_count(1)
  expect(mixed.get_by_role('button',name='Restore locked')).to_be_disabled()
  inspect=mixed.get_by_role('button',name='Check saved copy');inspect.click()
  expect(mixed.get_by_text('Frozen media labels and title order',exact=True)).to_be_visible();expect(mixed.get_by_text('Matches the current saved draft and review.',exact=False)).to_be_visible()
  expect(mixed.locator('li')).to_have_count(8);assert [x.split(' · ')[0] for x in mixed.locator('li').all_text_contents()]==expected*2
  assert 'Declaration not recorded' in mixed.locator('li').first.inner_text()
  with page.expect_download() as dl:
   mixed.get_by_role('button',name='Download this saved copy').click()
  downloaded=dl.value;data=json.loads(Path(downloaded.path()).read_text());assert data['candidate']['mixedVersion']==2 and data['restore']=='not-enabled'
  assert [[x['title'] for x in g['entries']] for g in data['candidate']['historical']['groups']]==[expected,expected]
  assert not any(k in json.dumps(data) for k in ['fictional_source','AbCdEfGhI_0','12345678901','sourceVersion','reviewStamp','manifestKey','providerId'])
  expect(mixed.get_by_text('Saved mixed candidate downloaded with complete historical order.',exact=False)).to_be_visible()
  assert ctl('declare')==b'declared';inspect.click();expect(mixed.get_by_text('Saved order, source or declaration changed.',exact=False)).to_be_visible()
  assert 'Saved: Public requested · Declaration not recorded' in mixed.locator('li').first.inner_text();assert 'Current: Stored source metadata matches · Public requested · Owner declaration recorded · not verified' in mixed.locator('li').first.inner_text()
  save.click();expect(candidates).to_contain_text('New copy not confirmed.');assert len(json.loads(ctl('candidate-stats'))['rows'])==2
  b.click();expect(status).to_contain_text('The saved order, source, audience or rights declaration changed.')
  b.click();expect(status).to_have_text('Review ready: 2 placements. Nothing published.')
  save.click();expect(candidates).to_contain_text('Exact private mixed candidate saved.');expect(candidates).to_contain_text('3 of 5 private candidates saved.')
  stats=json.loads(ctl('candidate-stats'));assert len(stats['rows'])==3 and stats['refs']==8
  ctl('change-source');mixed=candidates.locator('section.panel.sidefield').filter(has_text='Mixed private copy').first;mixed.get_by_role('button',name='Check saved copy').click()
  expect(mixed.get_by_text('Saved order, source or declaration changed.',exact=False)).to_be_visible();expect(mixed.get_by_text('Source metadata changed',exact=False)).to_have_count(4)
  assert [x.split(' · ')[0] for x in mixed.locator('li').all_text_contents()]==expected*2
  # Separate account cannot inspect or capture a real historical copy from owner A.
  other=browser.new_context(viewport={'width':w,'height':900},service_workers='block');other.add_init_script("sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'d.e.f',until:Date.now()+600000}));");other.route('**/*',route);visitor=other.new_page();visitor.goto(o+path)
  first_id=next(x['id'] for x in stats['rows'] if x['version']=='2')
  proof=visitor.evaluate("""async v=>{const r=await fetch('/v11/api/studio-release-candidates',{method:'POST',headers:{authorization:'Bearer d.e.f','content-type':'application/json'},body:JSON.stringify(v)});return {status:r.status,body:await r.text()}}""",{'action':'inspect-mixed','siteId':'00000000-0000-4000-8000-000000000900','id':first_id});assert proof['status']==404 and 'Fictional silent' not in proof['body'],proof;other.close()
  mixed.get_by_role('button',name='Discard candidate').click();expect(candidates).to_contain_text('2 of 5 private candidates saved.')
  stats=json.loads(ctl('candidate-stats'));assert len(stats['rows'])==2 and stats['refs']==4 and sum(x['version']=='1' for x in stats['rows'])==1
  expect(pane.get_by_role('button',name='Publish website')).to_be_disabled()
  assert not outer,outer;assert not errors,errors;assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  ctx.close();print('PASS',w,k,'exact existing Release preparation: review required, deliberate V2 capture, real lost response recovery and same request, versioned V1+V2, full historic order vs current rights/source, sanitized download, foreign denied, V2 exact discard, no publish/restore, no external network',flush=True)
 browser.close()
