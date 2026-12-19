import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const origin='https://stream-bandit-v11-builder.test';
const page=(id,site)=>origin+'/stream-bandit-'+id+'-v11.0.001-build-018-test.html'+(site?'?site='+site:'');
const one='garden-film-club',two='riverside-pictures';
const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-background-networking']});
try {
 for(const width of [320,390,1366]){
  const c=await b.newContext({viewport:{width,height:900},serviceWorkers:'block'}), p=await c.newPage();
  const errors=[],external=[];p.setDefaultTimeout(6500);p.on('pageerror',e=>errors.push(e.message));
  try{
   await c.route('**/*',async r=>{
    const url=new URL(r.request().url());
    if(url.origin!==origin){external.push(url.href);return r.abort();}
    if(url.pathname==='/favicon.ico')return r.fulfill({status:404,body:''});
    if(!/^\/stream-bandit-(?:[a-z-]+-)?v11\.0\.001-build-018(?:-[a-z]+)?\.(?:html|css|js)$/.test(url.pathname)){external.push(url.pathname);return r.abort();}
    const body=await readFile(url.pathname.slice(1));
    return r.fulfill({body,contentType:url.pathname.endsWith('.js')?'text/javascript':url.pathname.endsWith('.css')?'text/css':'text/html'});
   });
   await p.goto(page('studio'));
   const toggle=()=>p.getByLabel('Fictional viewer',{exact:true});
   const name=()=>p.getByLabel('Site title',{exact:true});
   await name().fill('Garden draft changed privately');
   await p.getByLabel('Site description').fill('Not the public description.');
   await p.getByLabel('Menu placement').selectOption('right');
   await p.getByRole('button',{name:'Save draft'}).click();
   await p.getByText('Draft saved. Nothing published.',{exact:true}).waitFor();
   async function add(title,body,inMenu=true){
    await p.getByLabel('Page title',{exact:true}).fill(title);
    await p.getByLabel('Page content',{exact:true}).fill(body);
    await p.getByLabel('Show page in site menu').setChecked(inMenu);
    await p.getByRole('button',{name:'Add draft page'}).click();
    await p.getByText('Page saved in the draft. Nothing published.',{exact:true}).waitFor();
   }
   await add('Programme','Saturday’s fictional screening');
   await add('About us','A fictional film group');
   await add('Private notes','Not in the draft menu',false);
   await p.getByRole('button',{name:'Move up About us',exact:true}).click();
   await p.getByRole('button',{name:'Edit Programme',exact:true}).click();
   await p.getByLabel('Page title',{exact:true}).fill('Screening programme');
   await p.getByRole('button',{name:'Save page edits'}).click();
   await p.getByText('Page saved in the draft. Nothing published.',{exact:true}).waitFor();
   await p.reload();
   await p.getByRole('link',{name:'Preview draft'}).click();
   await p.getByRole('heading',{name:'Garden draft changed privately'}).waitFor();
   await p.getByText('Menu: right',{exact:true}).waitFor();
   const menu=p.getByRole('navigation',{name:'Site draft navigation'});
   assert.deepEqual(await menu.getByRole('link').allTextContents(),['Home','About us','Screening programme']);
   await menu.getByRole('link',{name:'Screening programme'}).click();
   await p.getByRole('heading',{name:'Screening programme',exact:true}).waitFor();
   await p.getByText('Saturday’s fictional screening').waitFor();
   assert.ok(p.url().endsWith('&page=programme'));
   await p.goBack();
   await p.getByRole('heading',{name:'Garden draft changed privately'}).waitFor();
   if(width===1366){
    const nav=await menu.boundingBox(), article=await p.locator('.site-draft-copy').boundingBox();
    assert.ok(nav.x>=article.x+article.width);
   }
   else assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await p.getByRole('link',{name:'Powered by Stream Bandit',exact:true}).waitFor();
   await p.goto(p.url()+'&plan=paid'); // unverified client plan text cannot remove branding
   await p.getByRole('link',{name:'Powered by Stream Bandit',exact:true}).waitFor();
   await p.getByRole('link',{name:'View public sample contact'}).click();
   await p.getByRole('link',{name:'Powered by Stream Bandit',exact:true}).waitFor();
   await p.getByRole('heading',{name:'Garden Film Club',exact:true}).waitFor();
   assert.equal(await p.getByText('Not the public description.',{exact:true}).count(),0);
   assert.equal(await p.getByText('Screening programme',{exact:true}).count(),0);
   await p.goto(page('studio'));await toggle().selectOption('visitor');
   await p.goto(page('site-preview',one)+'&page=programme');await p.getByRole('heading',{name:'Site unavailable'}).waitFor();
   await p.goto(page('site-inbox',one));await p.getByRole('heading',{name:'Site unavailable'}).waitFor();
   await p.goto(page('site-contact',one));await p.getByLabel('Message',{exact:true}).fill('Fictional note for Garden only');
   await p.getByRole('button',{name:'Send fictional note'}).click();await p.getByText('Sample note saved for this site’s host. Nothing sent.').waitFor();
   await p.goto(page('studio'));await toggle().selectOption('owner-b');
   await p.goto(page('site-preview',one)+'&page=programme');await p.getByRole('heading',{name:'Site unavailable'}).waitFor();
   await p.goto(page('site-inbox',two));await p.getByText('No sample notes for this site.').waitFor();
   assert.equal(await p.getByText('Fictional note for Garden only',{exact:true}).count(),0);
   await toggle().selectOption('owner-a');
   await p.goto(page('site-inbox',one));await p.getByText('Fictional note for Garden only',{exact:true}).waitFor();
   await p.getByLabel('Reply to sample note 1').fill('Fictional host response');
   await p.getByRole('button',{name:'Save fictional reply'}).click();await p.getByText('Fictional reply saved. Nothing sent.').waitFor();
   await toggle().selectOption('visitor');await p.getByRole('heading',{name:'Site unavailable'}).waitFor();
   assert.equal(await p.getByText('Fictional host response',{exact:true}).count(),0);
   await p.goto(page('site-contact',one));await p.getByText('Host reply: Fictional host response',{exact:true}).waitFor();
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.deepEqual([...errors,...external],[]);
   console.log('PASS '+width+'px: selected site, save vs publish, owner draft preview, visitor/other host denied, scoped synthetic note and host reply, draft page add/edit/reorder, direct links and menu placement. No live calls.');
  }finally{await c.close();}
 }
}finally{await b.close()}
