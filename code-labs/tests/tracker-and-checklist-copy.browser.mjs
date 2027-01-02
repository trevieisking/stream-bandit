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
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = 'http://127.0.0.1:' + server.address().port;
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox','--disable-dev-shm-usage'] });
  for (const width of [390,1440]) {
    const context=await browser.newContext({viewport:{width,height:900}});
    await context.route(/^https?:/, route=>route.request().url().startsWith(url+'/') ? route.continue() : route.abort());
    const page=await context.newPage();
    await page.goto(url+'/code-labs/github-tracker.html');
    await page.getByRole('heading',{name:'Keep the pull request, preview and test notes together.',exact:true}).waitFor();
    assert.ok(await page.getByText('Notes saved here do not approve a release.',{exact:false}).isVisible());
    const notes=page.locator('#gtNotes');
    const pull=page.locator('#gtPr');
    await pull.fill('https://github.com/example/demo/pull/42');
    await notes.fill('Fictional preview opened.');
    assert.equal(await notes.inputValue(),'Fictional preview opened.');
    assert.equal(await pull.inputValue(),'https://github.com/example/demo/pull/42');
    await page.getByRole('button',{name:'Save links and notes on this device',exact:true}).click({timeout:6000});
    const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('codeLabsV17Tracker')||'{}'));
    assert.equal(saved.notes,'Fictional preview opened.');
    assert.equal(saved.pr,'https://github.com/example/demo/pull/42');
    await page.reload();
    await page.waitForFunction(()=>document.querySelector('#gtNotes')?.value==='Fictional preview opened.',{},{timeout:6000});
    assert.equal(await pull.inputValue(),'https://github.com/example/demo/pull/42');
    await page.getByRole('link',{name:'Open Master Plan Checklist',exact:true}).click();
    await page.getByRole('heading',{name:'Master Plan Checklist',exact:true}).waitFor();
    const binding=await Promise.all(['#clPlanId','#clPlanRevision','#clPlanHash','#clChecklistHead'].map(s=>page.locator(s).inputValue()));
    assert.deepEqual(binding,['','','','']);
    await page.locator('#clBuildChecklist').click();
    assert.match(await page.locator('#clChecklistOutput').inputValue(),/HOLD|NOT RUN/);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
    console.log('PASS',width,'Tracker links to Checklist without binding or approving the original plan');
    await context.close();
  }
} finally {
  await browser?.close();
  await new Promise(resolve=>server.close(resolve));
}
