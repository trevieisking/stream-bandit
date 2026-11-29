import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const source = relative => readFile(new URL(relative, import.meta.url), 'utf8');

test('Frame Breaker is a local-only Buddy Canvas panel with bounded captures', async () => {
  const html = await source('../buddy-canvas.html');
  const script = await source('../assets/buddy-canvas-frame-breaker.js');
  assert.equal((html.match(/id="clVideoFrameBreaker"/g) || []).length, 1);
  assert.match(html, /buddy-canvas-frame-breaker\.js" defer/);
  assert.match(html, /buddy-canvas-frame-breaker\.css/);
  assert.match(html, /id="clFrameStatus" role="status"/);
  assert.match(html, /id="clVideoFrameBreaker" data-cl-buddy-notes="off"/);
  assert.doesNotMatch(script, /\b(?:fetch|XMLHttpRequest|WebSocket|sendBeacon|FormData|localStorage|sessionStorage|indexedDB)\b/);
  for (const marker of [
    'const maxFileBytes = 250_000_000', 'const maxStills = 12', 'const maxOutputBytes = 24_000_000',
    'const maxCaptureSide = 2048', 'URL.revokeObjectURL', 's.controller.abort()', 'download.download',
  ]) assert.ok(script.includes(marker), marker);
});
