/* Optional Chromium browser regression. Set CHROMIUM_PATH when using a system browser. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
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

      sessionStorage.setItem('fixture-ready','1');
    },seed('alpha.html',first));
    const page = await context.newPage();
    await page.goto(url+'/code-labs/file-lab.html');
    await page.waitForFunction(expected=>document.querySelector('#currentCode')?.value===expected,first);
    await page.locator('#checkpointOriginal').click();
    await page.goto(url+'/code-labs/buddy-canvas.html');
    await page.waitForFunction(expected=>document.querySelector('#fixedCode')?.value===expected,first);
    assert.ok((await page.locator('#fixedCode').inputValue())===first,'Canvas original changed');
    await page.locator('#clEditorNeedle').fill('Original alpha');
    await page.locator('#clEditorSubstitute').fill('Reviewed alpha');
    await page.locator('#clEditorReplace').click();
    assert.ok((await page.locator('#fixedCode').inputValue())===draft,'edited file changed');
    await page.locator('#clEditorUndo').click();
    assert.ok((await page.locator('#fixedCode').inputValue())===first,'Canvas original changed');
    await page.locator('#clEditorReplace').click();
    await Promise.all([page.waitForURL('**/code-labs/v20.html'),page.locator('#clEditorContinue').click()]);
    await page.locator('#v20Hub').waitFor();
    const bridge = await page.evaluate(()=>window.CodeLabsBuddyPageBridge?.readPage());
    if (bridge?.current_source) {
      assert.equal(bridge.current_source.value,first,'Bridge must carry all original bytes');
      assert.equal(bridge.current_source.preview.length,2400,'Clipped preview stays clearly separate');
    } else {
      console.log('NOTE',width,'no shared Buddy Page Bridge read accessor on this Hub build');
    }
    assert.ok((await page.locator('#v20HubRoot').innerText()).includes('alpha.html'));
    assert.ok(!(await page.locator('#v20HubRoot').innerText()).includes('unrelated.html'));
    await page.goto(url+'/code-labs/patch-desk.html');
    assert.equal(await page.locator('#originalCode').inputValue(),first);
    assert.ok((await page.locator('#fixedCode').inputValue())===draft,'edited file changed');
    await page.locator('#checkpointFixed').click();
    await page.goto(url+'/code-labs/preview-test.html');
    assert.equal(await page.locator('#preview').getAttribute('sandbox'),'allow-scripts');
    await page.frameLocator('#preview').getByRole('heading',{name:'Reviewed alpha'}).waitFor();
    const boxes=page.locator('[data-check]');
    for(let i=0;i<await boxes.count();i++) await boxes.nth(i).check();
    await page.locator('#testNotes').fill('Fictional receipt ALPHA-END verified.');
    await page.locator('#savePass').click();
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem('codeLabsV1State')).tests?.[0]?.identity);
    const receipt=await page.evaluate(()=>JSON.parse(localStorage.getItem('codeLabsV1State')).tests[0]);
    assert.equal(receipt.result,'PASS');assert.equal(receipt.filename,'alpha.html');
    const hash = value => createHash('sha256').update(value).digest('hex');
    assert.deepEqual(receipt.identity,{version:1,repo:'example/demo',path:'alpha.html',ref:'fixture',kind:'fixed',sourceSha256:hash(first),candidateSha256:hash(draft)});
    await page.goto(url+'/code-labs/checkpoints.html');
    const body=await page.locator('main, .main').first().innerText();
    for(const t of ['Original before repair','Fixed code from ChatGPT','PASS - alpha.html','Fictional receipt ALPHA-END verified.']) assert.ok(body.includes(t),t);
    const snap=await page.evaluate(()=>window.CodeLabsBuddyPageBridge?.readPage());
    console.log('OBSERVED',width,'checkpointBridge',!!snap,'receipt fields:',Object.keys(receipt).sort().join(','));
    await page.goto(url+'/code-labs/repo-desk.html');
    await page.locator('#rdOut').waitFor();
    await page.waitForFunction(()=>document.querySelector('#rdOut')?.value.includes('PASS for this local edit'));
    const packetOut=await page.locator('#rdOut').inputValue();
    for(const t of ['Repo: example/demo','Target path: alpha.html','Checkpoints saved: 2','Test runs saved (history only): 1']) assert.ok(packetOut.includes(t),t);
    await page.goto(url+'/code-labs/checklist-builder.html');
    const resultPanel=page.locator('#clLocalPreviewResult');
    await resultPanel.waitFor({timeout:3000});
    assert.match(await resultPanel.innerText(),/No exact checklist/);
    const fakeChecklist={checklist_id:'fixture-only',plan_id:'fixture-plan',plan_revision:'1',plan_hash:'a'.repeat(64),
      reviewed_repository:'example/demo',reviewed_pull_request:'10',reviewed_head_sha:'b'.repeat(40),
      target_file:'alpha.html',source_ref:'fixture',original_sha256:hash(first),candidate_sha256:hash(draft),
      items:[{id:'preview',state:'NOT_RUN',requirement:'Get independent proof',evidence:'Fictional fixture only'}]};
    async function loadFixture(object){
      await page.locator('#clCanonicalChecklistJson').fill(JSON.stringify(object));
      await page.locator('#clLoadExactChecklist').click();
    }
    await loadFixture({...fakeChecklist,target_file:'unrelated.html'});
    await page.getByText('Checklist is for a different file.',{exact:true}).waitFor();
    await loadFixture(fakeChecklist);
    await page.getByText('PASS matches the local edit. Not release approval.',{exact:true}).waitFor();
    assert.match(await page.locator('#clCanonicalChecklistView').innerText(),/Browser summary: HOLD/);
    await page.goto(url+'/code-labs/patch-desk.html');
    await page.locator('#fixedCode').fill(addTail(contents('Second edit, not tested')));
    await page.locator('#saveFixed').click();
    await page.goto(url+'/code-labs/repo-desk.html');
    await page.waitForFunction(()=>document.querySelector('#rdOut')?.value.includes('No matching Preview result. Test this edit again.'));
    assert.ok(!(await page.locator('#rdOut').inputValue()).includes('PASS for this local edit'));
    console.log('PASS',width,'changed revision cannot inherit the first revision test result');
    await page.goto(url+'/code-labs/github-tracker.html');
    const tracker=await page.evaluate(()=>window.CodeLabsBuddyPageBridge?.readPage());
    console.log('OBSERVED',width,'trackerBridge',!!tracker);
    await page.goto(url+'/code-labs/checklist-builder.html');
    await page.locator('#clPlanId').waitFor();
    await page.getByText('Retest needed. The local edit does not match this checklist.',{exact:true}).waitFor();
    assert.match(await page.locator('#clCanonicalChecklistView').innerText(),/Browser summary: HOLD/);
    console.log('PASS',width,'Checklist matches exact local receipt, rejects wrong target and changed draft, and never promotes checklist state.');
    await context.close();
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
