/* Optional Chromium browser regression. Set CHROMIUM_PATH when using a system browser. */
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../../', import.meta.url));
const mime = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const server = createServer(async (request, response) => {
  try {
    const target = resolve(root, '.' + decodeURIComponent(new URL(request.url, 'http://localhost').pathname));
    assert.ok(target.startsWith(root.endsWith(sep) ? root : root + sep));
    response.setHeader('Content-Type', mime[extname(target)] || 'application/octet-stream');
    response.end(await readFile(target));
  } catch { response.writeHead(404).end(); }
});
let browser;
try {
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const width of [390,1440]){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  await ctx.route(/^https?:/,r=>r.request().url().startsWith(url+'/')?r.continue():r.abort());
  const page=await ctx.newPage();
  await page.goto(url+'/code-labs/checklist-builder.html');
  const view=page.locator('#clCanonicalChecklistView');
  const input=page.locator('#clCanonicalChecklistJson');
  const label=(plan,rev,state)=>({checklist_id:'fictional-check-'+plan,checklist_version:rev,plan_id:plan,plan_revision:rev,plan_hash:String(rev).repeat(64),reviewed_repository:'example/demo',reviewed_pull_request:42,reviewed_head_sha:'a'.repeat(40),items:[{id:'fixture-check',state,requirement:'Fictional preview checklist',evidence:'Fictional only'}]});
  const load=async value=>{await input.fill(JSON.stringify(value));await page.locator('#clLoadExactChecklist').click();};
  assert.match(await view.innerText(),/No exact checklist is loaded/);
  await load(label('plan-a',1,'PASS'));
  assert.match(await view.innerText(),/Imported checklist summary: PASS/);
  await page.goto(url+'/code-labs/setup.html');
  await page.locator('#notes').fill('Second fictional job');
  await page.locator('#saveSetup').click();
  await page.goto(url+'/code-labs/checklist-builder.html');
  assert.equal(await page.locator('#clPlanId').inputValue(),'plan-a');
  assert.match(await view.innerText(),/Imported checklist summary: PASS/);
  await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  assert.match(await view.innerText(),/Imported checklist summary: PASS/);
  assert.match(await page.locator('#clCurrentPlanStatus').innerText(),/Not verified.*Imported results are history/);
  await page.locator('#clBuildChecklist').click();
  const report=await page.locator('#clChecklistOutput').inputValue();
  assert.match(report,/Current Master Plan: Not verified in this browser/);
  assert.match(report,/Imported plan ID and revision: plan-a \/ 1/);
  assert.match(report,/Imported checklist summary: PASS/);
  await load(label('plan-a',2,'HOLD'));
  assert.equal(await page.locator('#clPlanRevision').inputValue(),'2');
  assert.match(await view.innerText(),/Imported checklist summary: HOLD/);
  await load(label('plan-b',1,'HOLD'));
  assert.equal(await page.locator('#clPlanId').inputValue(),'plan-b');
  assert.match(await view.innerText(),/Imported checklist summary: HOLD/);
  console.log(width,'PASS: imported history stays separate from current plan on revisit, return, report and reimport');
  await ctx.close();
 }
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
