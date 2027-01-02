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
const seed = (path, code) => ({ project:{repo:'example/demo'},
  file:{path,filename:path,currentCode:code,githubSource:{owner:'example',repo:'demo',path,branch:'fixture'}} });
const contents = word => '<!doctype html>\n<html lang="en"><head><title>Fixture</title></head>\n<body><main><h1>'+word+'</h1></main></body></html>';
const first = contents('Original alpha'), draft = contents('Reviewed alpha'), other = contents('Original bravo');
let browser;
try {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = 'http://127.0.0.1:' + server.address().port;
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox','--disable-dev-shm-usage'] });
  for (const width of [390, 1440]) {
    const context = await browser.newContext({ viewport:{width,height:900}, acceptDownloads:true });
    await context.route(/^https?:/, route => route.request().url().startsWith(url + '/') ? route.continue() : route.abort());
    await context.addInitScript(initial=>{
      if(sessionStorage.getItem('fixture-ready'))return;
      localStorage.setItem('codeLabsV1State',JSON.stringify(initial));
      localStorage.setItem('codeLabsV30RepoDesk',JSON.stringify({path:'unrelated.html',mode:'delete',notes:'unrelated receipt'}));
      sessionStorage.setItem('fixture-ready','1');
    },seed('alpha.html',first));
    const page = await context.newPage();
    await page.goto(url+'/code-labs/buddy-canvas.html');
    await page.getByRole('button',{name:'Save draft and open Workflow Hub',exact:true}).waitFor();
    await page.getByRole('button',{name:'Save draft in this browser',exact:true}).waitFor();
    await page.locator('#fixedCode').waitFor();
    assert.equal(await page.locator('#fixedCode').inputValue(),first);
    await page.locator('#clEditorNeedle').fill('Original alpha');
    await page.locator('#clEditorSubstitute').fill('Reviewed alpha');
    await page.locator('#clEditorReplace').click();
    assert.equal(await page.locator('#fixedCode').inputValue(),draft);
    await page.locator('#clEditorUndo').click();
    assert.equal(await page.locator('#fixedCode').inputValue(),first);
    await page.locator('#clEditorReplace').click();
    await Promise.all([page.waitForURL('**/code-labs/v20.html'),page.locator('#clEditorContinue').click()]);
    await page.locator('#v20Hub').waitFor();
    await page.getByRole('button',{name:'Copy repository review packet',exact:true}).waitFor();
    assert.match(await page.locator('#v20Hub').innerText(),/they do not run them/);
    assert.ok((await page.locator('#v20HubRoot').innerText()).includes('alpha.html'));
    assert.ok(!(await page.locator('#v20HubRoot').innerText()).includes('unrelated.html'));
    await page.goto(url+'/code-labs/patch-desk.html');
    await page.getByRole('button',{name:'Save draft in this browser',exact:true}).waitFor();
    await page.getByRole('button',{name:'Save a draft checkpoint',exact:true}).waitFor();
    assert.equal(await page.locator('#originalCode').inputValue(),first);
    assert.equal(await page.locator('#fixedCode').inputValue(),draft);
    await page.goto(url+'/code-labs/preview-test.html');
    assert.equal(await page.locator('#preview').getAttribute('sandbox'),'allow-scripts');
    await page.frameLocator('#preview').getByRole('heading',{name:'Reviewed alpha'}).waitFor();
    await page.goto(url+'/code-labs/buddy-canvas.html');
    await page.waitForFunction(expected=>document.querySelector('#fixedCode').value===expected,draft);
    await page.locator('#fixedCode').fill(contents('Unsaved alpha working copy'));
    await page.evaluate(x=>localStorage.setItem('codeLabsV1State',JSON.stringify(x)),seed('bravo.html',other));
    await page.locator('#clEditorDetached').waitFor();
    assert.equal(await page.locator('#fixedCode').inputValue(),other);
    await page.waitForTimeout(5200);
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('codeLabsV1State')).file.fixedCode ?? null),null);
    const download = page.waitForEvent('download');
    await page.locator('#clEditorDetached').click();
    assert.equal((await download).suggestedFilename(),'alpha.html');
    assert.equal(await page.getByRole('button',{name:'Save draft in this browser',exact:true}).count(),1);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
    await context.close();
    console.log('PASS',width,'Canvas edit/undo, same-file save → Hub → Patch Desk → isolated Preview; cross-file autosave blocked');
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
