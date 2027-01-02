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
const tail = '<!-- ' + 'Full file fixture. '.repeat(400) + 'LAST_FILE_MARKER -->';
const addTail = code => code.replace('</body>', tail + '</body>');
const first = addTail(contents('Original alpha')), draft = addTail(contents('Reviewed alpha')), other = contents('Original bravo');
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
    },seed('alpha.html',''));
    const page = await context.newPage();
    await page.goto(url+'/code-labs/file-lab.html');
    await page.getByRole('button',{name:'Save file in this browser',exact:true}).waitFor({timeout:3500});
    await page.getByRole('link',{name:'Next: Rescue Room',exact:true}).waitFor();
    await page.locator('#filename').fill('alpha.html');
    await page.locator('#currentCode').fill(first);
    await page.locator('#saveFile').click();
    let a = await page.evaluate(()=>window.CodeLabsBuddyPageBridge?.readPage());
    assert.equal(a?.current_source?.value,first,'File Lab bridge carries complete source');
    await Promise.all([page.waitForURL('**/code-labs/rescue-room.html'),page.getByRole('link',{name:'Next: Rescue Room',exact:true}).click()]);
    await page.getByRole('button',{name:'Save repair notes',exact:true}).waitFor();
    await page.locator('#problem').fill('Change the dummy heading only.');
    await page.locator('#dontTouch').fill('Keep the last file marker.');
    await page.locator('#saveProblem').click();
    a = await page.evaluate(()=>window.CodeLabsBuddyPageBridge?.readPage());
    assert.equal(a?.current_source?.value,first,'Rescue Room bridge carries complete source');
    assert.equal(a?.problem,'Change the dummy heading only.');
    await Promise.all([page.waitForURL('**/code-labs/packet-builder.html'),page.getByRole('link',{name:'Open Packet Builder',exact:true}).click()]);
    await page.getByRole('button',{name:'Build draft repair brief',exact:true}).waitFor();
    await page.locator('#makePacket').click();
    const packet = await page.locator('#packetOut').inputValue();
    for (const k of ['Change the dummy heading only.', 'Keep the last file marker.', 'LAST_FILE_MARKER']) assert.ok(packet.includes(k),k);
    console.log('PASS',width,'File Lab → Rescue Room → Packet Builder, bridge full text and repair notes');
    assert.match(await page.locator('body').innerText(),/does not send the brief or write to GitHub/);
    await context.close();
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
