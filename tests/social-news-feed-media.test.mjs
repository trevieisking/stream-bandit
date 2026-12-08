import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../news-feed-social-v7-13-001-test.html', import.meta.url), 'utf8');
const script = html.match(/<script>\s*([\s\S]*?)<\/script>/)?.[1];
assert.ok(script, 'canonical News Feed inline script exists');
new vm.Script(script); // Parse the complete page script, not just the media functions.
const begin = script.indexOf('function parseUrl(');
const end = script.indexOf('async function readConfig(', begin);
assert.ok(begin >= 0 && end > begin, 'media function boundary found');
const utilities = script.split('\n').filter(line => /^function (esc|raw)\(/.test(line)).join('\n');
assert.ok(utilities.includes('function esc(') && utilities.includes('function raw('));

function setup(players = [], Hls) {
  const document = { querySelectorAll(selector) {
    assert.equal(selector, '.feedVideo video');
    return players;
  }};
  return vm.runInNewContext(utilities + '\n' + script.slice(begin, end) +
    '\n({videoHtml,initInlineVideos})', { URL, document, window: { Hls }, Hls });
}

function player(source = null, native = false, error = null) {
  const status = { hidden: true, textContent: '' };
  const listeners = new Map();
  let registrations = 0;
  const video = {
    dataset: {}, error, getAttribute: name => name === 'data-hls' ? source : null,
    closest(selector) {
      assert.equal(selector, '.feedVideo');
      return { querySelector(field) {
        assert.equal(field, '[data-video-fallback-status]');
        return status;
      }};
    },
    addEventListener(name, fn) { listeners.set(name, fn); registrations++; },
    canPlayType: () => native ? 'maybe' : '',
  };
  return { video, status, fail: () => listeners.get('error')(), count: () => registrations };
}

test('existing YouTube and Vimeo embeds retain content and gain named frames and fallback links', () => {
  const { videoHtml } = setup();
  for (const [url, title, source] of [
    ['https://youtu.be/aqz-KE-bpKQ', 'YouTube video', 'https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ'],
    ['https://vimeo.com/76979871', 'Vimeo video', 'https://player.vimeo.com/video/76979871'],
  ]) {
    const html = videoHtml(url);
    assert.ok(html.includes('title="' + title + '"'));
    assert.ok(html.includes('src="' + source));
    assert.ok(html.includes('href="' + url + '"'));
    assert.match(html, /Open video in a new tab/);
  }
});

test('existing HLS and direct video keep controls and safe external fallback', () => {
  const { videoHtml } = setup();
  assert.match(videoHtml('https://stream.mux.com/example.m3u8'), /controls playsinline.*data-hls="https:\/\/stream.mux.com\/example.m3u8"/);
  const direct = videoHtml('https://media.example.com/movie.mp4?a=1&b=2');
  assert.match(direct, /aria-label="Stream Bandit feed video"/);
  assert.match(direct, /src="https:\/\/media.example.com\/movie.mp4\?a=1&amp;b=2"/);
  assert.match(direct, /href="https:\/\/media.example.com\/movie.mp4\?a=1&amp;b=2"/);
  assert.match(direct, /rel="noopener noreferrer"/);
  assert.match(videoHtml('https://media.example.com/clip'), /Open video in a new tab/);
  for (const invalid of ['mailto:editor@example.com', 'ftp://media.example.com/movie.mp4', 'not a URL', '']) {
    assert.equal(videoHtml(invalid), '');
  }
});

test('native video errors reveal guidance without binding duplicate listeners', () => {
  const direct = player();
  const alreadyFailed = player(null, false, {});
  const { initInlineVideos } = setup([direct.video, alreadyFailed.video]);
  initInlineVideos();
  initInlineVideos();
  assert.equal(direct.count(), 1);
  assert.equal(direct.status.hidden, true);
  direct.fail();
  assert.equal(direct.status.hidden, false);
  assert.match(direct.status.textContent, /opening it in a new tab/);
  assert.equal(alreadyFailed.status.hidden, false);
});

test('native HLS still loads directly and no-library fallback retains original source', () => {
  const source = 'https://stream.mux.com/example.m3u8';
  const native = player(source, true);
  const noLibrary = player(source);
  const { initInlineVideos } = setup([native.video, noLibrary.video]);
  initInlineVideos();
  assert.equal(native.video.src, source);
  assert.equal(noLibrary.video.src, source);
  noLibrary.fail();
  assert.equal(noLibrary.status.hidden, false);
});

test('HLS.js attaches as before and only fatal errors reveal the inline warning', () => {
  const source = 'https://stream.mux.com/example.m3u8';
  const target = player(source);
  const calls = [];
  let handler;
  class Hls {
    static isSupported() { return true; }
    static Events = { ERROR: 'error' };
    on(event, cb) { calls.push(event); handler = cb; }
    loadSource(url) { calls.push(url); }
    attachMedia(video) { calls.push(video); }
  }
  setup([target.video], Hls).initInlineVideos();
  assert.deepEqual(calls, ['error', source, target.video]);
  handler('error', { fatal: false });
  assert.equal(target.status.hidden, true);
  handler('error', { fatal: true });
  assert.equal(target.status.hidden, false);
});
