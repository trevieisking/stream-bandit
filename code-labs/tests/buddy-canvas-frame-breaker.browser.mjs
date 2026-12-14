/**
 * Optional browser regression: Playwright, Chromium and FFmpeg required.
 * Run: CHROMIUM_PATH=/path/to/chromium node code-labs/tests/buddy-canvas-frame-breaker.browser.mjs
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const root = fileURLToPath(new URL('../../', import.meta.url));
const scratch = await mkdtemp(join(resolve(tmpdir()), 'code-labs-frame-test-'));
const fixture = join(scratch, 'three-colors.webm');
const replacement = join(scratch, 'replacement.webm');
const mime = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webm': 'video/webm' };
const server = createServer(async (request, response) => {
  try {
    const route = decodeURIComponent(new URL(request.url, 'http://local').pathname);
    const target = join(root, route);
    assert.ok(target.startsWith(root.endsWith(sep) ? root : root + sep));
    response.setHeader('Content-Type', mime[extname(target)] || 'application/octet-stream');
    response.end(await readFile(target));
  } catch {
    response.writeHead(404).end();
  }
});
const statusSelector = '#clFrameStatus';
const stillSelector = '[data-cl-frame-results] li';
const status = (page, regex) => page.waitForFunction(({ selector, source }) =>
  new RegExp(source).test(document.querySelector(selector)?.textContent ?? ''), { selector: statusSelector, source: regex.source });
let browser;
try {
  execFileSync('ffmpeg', ['-hide_banner', '-v', 'error',
    ...['red', 'blue', 'lime'].flatMap(color => ['-f', 'lavfi', '-i', `color=c=${color}:s=160x90:r=30:d=1`]),
    '-filter_complex', '[0:v][1:v][2:v]concat=n=3:v=1:a=0[out]', '-map', '[out]', '-c:v', 'libvpx-vp9', fixture]);
  execFileSync('ffmpeg', ['-hide_banner', '-v', 'error', '-f', 'lavfi', '-i',
    'color=c=yellow:s=120x80:r=30:d=1', '-c:v', 'libvpx-vp9', replacement]);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
    downloadsPath: scratch,
  });
  const context = await browser.newContext({
    viewport: { width: 360, height: 800 }, acceptDownloads: true, isMobile: true, hasTouch: true,
  });
  await context.route(/^https?:/, route => route.request().url().startsWith(url + '/')
    ? route.continue() : route.abort());
  const page = await context.newPage();
  const panel = page.locator('#clVideoFrameBreaker');
  const input = panel.getByLabel('Video file');
  const action = name => panel.getByRole('button', { name, exact: true });
  const stills = panel.locator(stillSelector);
  await page.goto(url + '/code-labs/buddy-canvas.html', { waitUntil: 'domcontentloaded' });
  await panel.locator(':scope > summary').click();
  assert.equal(await panel.locator('[data-cl-buddy-notes-ui]').count(), 0);
  assert.ok(await action('Capture shown frame').isDisabled());
  await input.setInputFiles({
    name: 'invalid.webm', mimeType: 'video/webm', buffer: Buffer.from('not a video'),
  });
  await status(page, /could not be decoded/);
  assert.ok(await action('Capture shown frame').isDisabled());
  assert.equal(await panel.locator('video').count(), 0);

  await input.setInputFiles(fixture);
  await status(page, /Video ready: 3\.000 seconds, 160 × 90/);
  const time = panel.getByLabel('Position in seconds');
  await time.fill('1.500');
  await time.press('Enter');
  await status(page, /paused at 1\.500/);
  await action('Next step').click();
  await status(page, /paused at 1\.533/);
  await action('Previous step').click();
  await status(page, /paused at 1\.500/);
  await action('Capture shown frame').click();
  await status(page, /Still captured at 1\.500/);

  async function colorOf(index) {
    return stills.nth(index).locator('img').evaluate(async image => {
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 1;
      const context = canvas.getContext('2d');
      context.drawImage(image, 0, 0, 1, 1);
      return [...context.getImageData(0, 0, 1, 1).data];
    });
  }
  const blue = await colorOf(0);
  assert.ok(blue[2] > 180 && blue[0] < 60 && blue[1] < 60, `seek returned a stale frame: ${blue}`);
  const downloaded = page.waitForEvent('download');
  await panel.getByRole('link', { name: /Download still 1 at 1\.500/ }).click();
  const download = await downloaded;
  assert.equal(basename(download.suggestedFilename()), 'frame-1-1-500s.png');
  const bytes = await readFile(await download.path());
  assert.deepEqual([...bytes.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);

  await action('Sample 6 across clip').click();
  await status(page, /Six stills captured/);
  assert.equal(await stills.count(), 7);
  assert.equal(await time.inputValue(), '1.500');
  const red = await colorOf(1);
  const green = await colorOf(6);
  assert.ok(red[0] > 180 && red[1] < 60 && red[2] < 60, `unexpected first sample: ${red}`);
  assert.ok(green[1] > 180 && green[0] < 60 && green[2] < 60, `unexpected last sample: ${green}`);
  assert.ok(await action('Sample 6 across clip').isDisabled());
  await panel.getByRole('button', { name: /Remove still 1 at/ }).click();
  await action('Sample 6 across clip').click();
  await status(page, /Six stills captured/);
  assert.equal(await stills.count(), 12);
  assert.ok(await action('Capture shown frame').isDisabled());
  assert.ok(await panel.evaluate(node => node.scrollWidth <= node.clientWidth + 1), 'mobile panel overflows');

  // Replace a video while its PNG encode is artificially delayed, then allow
  // that old encode to finish. It must never append to the replacement's stills.
  await action('Clear video and stills').click();
  await input.setInputFiles(fixture);
  await status(page, /Video ready: 3\.000/);
  await page.evaluate(() => {
    const original = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (callback, ...args) {
      HTMLCanvasElement.prototype.toBlob = original;
      return original.call(this, blob => { window.finishOldEncode = () => callback(blob); }, ...args);
    };
  });
  await action('Capture shown frame').click();
  await page.waitForFunction(() => typeof window.finishOldEncode === 'function');
  await input.setInputFiles(replacement);
  await status(page, /Video ready: 1\.000 seconds, 120 × 80/);
  await page.evaluate(() => window.finishOldEncode());
  assert.equal(await stills.count(), 0);
  await action('Capture shown frame').click();
  await status(page, /Still captured at 0\.000/);
  const yellow = await colorOf(0);
  assert.ok(yellow[0] > 180 && yellow[1] > 180 && yellow[2] < 60, `wrong replacement frame: ${yellow}`);
  const stillUrl = await stills.first().locator('img').getAttribute('src');
  await action('Clear video and stills').click();
  assert.equal(await stills.count(), 0);
  assert.equal(await panel.locator('video').count(), 0);
  assert.equal(await page.evaluate(url => fetch(url).then(() => false, () => true), stillUrl), true);
  assert.ok(await page.locator('#fixedCode').isVisible(), 'existing repair canvas was replaced');
  console.log('Frame Breaker passed real Chromium video decode, seek, PNG, batch, mobile sizing, stale capture and cleanup.');
} finally {
  await browser?.close();
  server.close();
  await rm(scratch, { recursive: true, force: true });
}
