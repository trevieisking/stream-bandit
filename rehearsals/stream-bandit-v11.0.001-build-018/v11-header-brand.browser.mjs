import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright-core');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-background-networking']});
const origin='https://v11-owner.test';
const url=key=>origin+'/stream-bandit-'+key+'-v11.0.001-build-018-test.html';
try{
 for(const width of [320,390,1366]){
  const context=await browser.newContext({viewport:{width,height:900},hasTouch:width<721,serviceWorkers:'block'});
  const errors=[],outbound=[];
  await context.route('**/*',async route=>{
    const u=new URL(route.request().url());
    if(u.origin!==origin){outbound.push(u.href);return route.abort()}
    if(u.pathname.startsWith('/__v11_rehearsal_publish/')||u.pathname==='/favicon.ico')return route.fulfill({status:404,body:''});
    if(!/^\/stream-bandit-(?:[a-z-]+-)?v11\.0\.001-build-018(?:-[a-z]+)?\.(?:html|css|js)$/.test(u.pathname)){outbound.push(u.pathname);return route.abort();}
    return route.fulfill({body:await readFile(u.pathname.slice(1)),contentType:u.pathname.endsWith('.js')?'text/javascript':u.pathname.endsWith('.css')?'text/css':'text/html'});
  });
  try{
    const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(6000);
    await p.goto(url('owner'));
    await p.getByRole('heading',{name:'Owner Tools are locked'}).waitFor();
    assert.equal(await p.getByLabel('Choose logo or image').count(),0);
    await p.goto(url('media-library'));
    await p.getByRole('heading',{name:'Media Library is locked'}).waitFor();
    await p.goto(url('settings'));
    await Promise.all([p.waitForEvent('load'),p.getByLabel('Fictional Watch viewer').selectOption('media-owner')]);
    await p.getByRole('link',{name:'Owner Tools',exact:true}).last().click();
    await p.getByRole('heading',{name:'Favicon and app icons'}).waitFor();
    const preview=p.getByAltText('Logo and image preview');await preview.waitFor();
    for(const px of [16,32,180,192,512]){
     const a=p.getByRole('link',{name:'Save '+px+' × '+px+' PNG'});
     const href=await a.getAttribute('href');
     const bytes=Buffer.from(href.split(',')[1],'base64');
     assert.equal(bytes.readUInt32BE(16),px);assert.equal(bytes.readUInt32BE(20),px);
    }
    const content=await p.getByRole('link',{name:'Save 32 × 32 PNG'}).getAttribute('href');
    await p.getByLabel('Choose logo or image').setInputFiles({name:'fictional-mark.png',mimeType:'image/png',buffer:Buffer.from(content.split(',')[1],'base64')});
    await p.getByText('Image ready. Nothing uploaded.',{exact:true}).waitFor();
    if(process.env.MASTER_LOGO_PATH){
     const png=await readFile(process.env.MASTER_LOGO_PATH);
     await p.getByLabel('Choose logo or image').setInputFiles({name:'stream_bandit_original_running_stag_MASTER_1536x1024.png',mimeType:'image/png',buffer:png});
     const crop=p.getByRole('button',{name:'Move favicon crop with arrow keys'});
     await p.waitForFunction(()=>document.querySelector('#iconCropSize')?.value==='19');
     const src=()=>p.getByRole('link',{name:'Save 32 × 32 PNG'}).getAttribute('href');
     await p.waitForFunction(()=>document.querySelector('#iconGrid a')?.getAttribute('href')?.startsWith('data:image/png'));
     assert.match(await crop.getAttribute('style'),/left: 43\.61/);
     const initial=await src();
     await crop.scrollIntoViewIfNeeded();const box=await crop.boundingBox();
     await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();await p.mouse.move(box.x+box.width/2+15,box.y+box.height/2-10,{steps:5});await p.mouse.up();
     await p.waitForFunction(old=>[...document.querySelectorAll('#iconGrid a')].find(a=>a.textContent.includes('32 × 32'))?.getAttribute('href')!==old,initial);
     const afterDrag=await src();await crop.press('ArrowLeft');
     await p.waitForFunction(old=>[...document.querySelectorAll('#iconGrid a')].find(a=>a.textContent.includes('32 × 32'))?.getAttribute('href')!==old,afterDrag);
     const previousNudge=await src();
     const nudge=p.getByRole("button",{name:"Move crop right",exact:true});if(width<721)await nudge.tap();else await nudge.click();
     await p.waitForFunction(old=>[...document.querySelectorAll('#iconGrid a')].find(a=>a.textContent.includes('32 × 32'))?.getAttribute('href')!==old,previousNudge);
     const size=p.getByLabel('Crop size');
     await p.getByRole('button',{name:'Make crop larger',exact:true}).press('Space');
     assert.equal(await size.inputValue(),'24');
     await p.getByRole('button',{name:'Make crop smaller',exact:true}).click();
     assert.equal(await size.inputValue(),'19');
     await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
     const snapshot=await src();
     const originalStyle=await crop.getAttribute('style');
     await p.setViewportSize({width:width===320?480:320,height:900});
     assert.equal(await crop.getAttribute('style'),originalStyle);
     assert.ok((await src())===snapshot,"Exported crop must not change on resize");
     await p.setViewportSize({width,height:900});
     await size.press('End');assert.equal(await size.inputValue(),'100');
     await size.press('Home');assert.equal(await size.inputValue(),'12');
     const bytes=Buffer.from((await src()).split(',')[1],'base64');assert.equal(bytes.readUInt32BE(16),32);assert.equal(bytes.readUInt32BE(20),32);
    }

    const iconBefore=await p.locator('link[rel=icon]').getAttribute('href');
    await p.getByRole('button',{name:'Save as header logo'}).click();
    const custom=p.getByAltText('Custom header logo');
    await custom.waitFor({state:'visible'});
    assert.equal(await p.locator('link[rel=icon]').getAttribute('href'),iconBefore);
    assert.equal(await p.locator('.top-right').getByRole('link',{name:'Stream Bandit',exact:true}).count(),1);
    assert.match(await custom.getAttribute('src'),/^data:image\/png/);

    await p.getByLabel('Image fit').selectOption('cover');
    await p.getByLabel('Image height').selectOption('160');
    assert.equal(await preview.evaluate(el=>el.getBoundingClientRect().height),160);
    await p.getByRole('button',{name:'Try favicon in this tab'}).click();
    assert.match(await p.locator('link[rel=icon]').getAttribute('href'),/^data:image\/png/);
    await p.getByRole('button',{name:'Use Stream Bandit logo'}).click();
    assert.match(await p.locator('link[rel=icon]').getAttribute('href'),/^data:image\/svg/);
    await p.goto(url('watch'));await custom.waitFor({state:'visible'});await p.reload();await custom.waitFor({state:'visible'});
    const rect=await custom.boundingBox();assert.ok(rect.x>width/2);
    await p.goto(url('settings'));
    await Promise.all([p.waitForEvent('load'),p.getByLabel('Fictional Watch viewer').selectOption('film-fan-a')]);
    await p.goto(url('watch'));assert.equal(await custom.count(),0);
    assert.equal(await p.locator('.top-right').getByRole('link',{name:'Stream Bandit',exact:true}).count(),1);
    await p.goto(url('settings'));
    await Promise.all([p.waitForEvent('load'),p.getByLabel('Fictional Watch viewer').selectOption('media-owner')]);
    await p.goto(url('owner'));await custom.waitFor({state:'visible'});
    await p.getByRole('button',{name:'Remove custom header logo'}).click();await custom.waitFor({state:'detached'});
    assert.equal(await p.locator('.top-right').getByRole('link',{name:'Stream Bandit',exact:true}).count(),1);

    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await p.getByRole('link',{name:'Upload video',exact:true}).last().click();
    await p.getByLabel('Video file',{exact:true}).setInputFiles({name:'Trev Fixture.mp4',mimeType:'video/mp4',buffer:Buffer.from('fictional selection, no transfer')});
    await p.getByRole('button',{name:'Upload video (test)',exact:true}).click();
    await p.getByRole('heading',{name:'Trev Fixture',exact:true}).waitFor();
    assert.match(await p.locator('#mediaAssetState').innerText(),/processing.*draft/);
    await p.getByRole('button',{name:'Simulate upload failure'}).click();
    assert.match(await p.locator('#mediaAssetState').innerText(),/failed.*draft/);
    await p.getByRole('button',{name:'Retry this sample upload'}).click();
    await p.getByRole('button',{name:'Mark sample upload ready'}).click();
    assert.match(await p.locator('#mediaAssetState').innerText(),/ready.*draft/);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.deepEqual([...errors,...outbound],[]);
    console.log('PASS '+width+'px: viewer denied, Owner Tools and Upload reachable from Settings, real PNG dimensions, local image and favicon reset, selected file reaches the same sample draft through failure/retry/ready, no external traffic.');
  }finally{await context.close()}
 }
}finally{await browser.close()}
