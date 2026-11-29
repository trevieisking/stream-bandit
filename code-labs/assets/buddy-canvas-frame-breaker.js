/* Local media utility. It owns only its panel and never uses the code workflow or a connector. */
(() => {
  'use strict';
  const panel = document.getElementById('clVideoFrameBreaker');
  if (!panel) return;
  const q = selector => panel.querySelector(selector);
  const fileInput = q('#clFrameFile');
  const timeInput = q('#clFrameTime');
  const rateInput = q('#clFrameFps');
  const status = q('#clFrameStatus');
  const player = q('[data-cl-frame-player]');
  const results = q('[data-cl-frame-results]');
  const buttons = Object.fromEntries([...panel.querySelectorAll('[data-cl-frame-action]')]
    .map(button => [button.dataset.clFrameAction, button]));
  const maxFileBytes = 250_000_000;
  const maxStills = 12;
  const maxOutputBytes = 24_000_000;
  const maxCaptureSide = 2048;
  const sampleCount = 6;
  const mediaEvents = ['loadedmetadata', 'loadeddata', 'canplay', 'seeked'];
  let session = null;
  let stills = [];
  let totalBytes = 0;

  function say(message) { status.textContent = message; }
  function current(s) { return session === s && !s.controller.signal.aborted; }
  function ready(s) { return s?.ready && Number.isFinite(s.video.duration) && s.video.duration > 0; }
  function refresh() {
    const idle = ready(session) && !session.busy;
    const space = totalBytes < maxOutputBytes;
    timeInput.disabled = rateInput.disabled = !idle;
    for (const key of ['seek', 'previous', 'next']) buttons[key].disabled = !idle;
    buttons.capture.disabled = !idle || !space || stills.length >= maxStills;
    buttons.sample.disabled = !idle || !space || stills.length + sampleCount > maxStills;
    buttons.clear.disabled = !session && !stills.length && status.textContent === 'Choose a video to get started.';
  }

  function removeStill(entry) {
    const i = stills.indexOf(entry);
    if (i === -1) return;
    stills.splice(i, 1);
    totalBytes -= entry.size;
    entry.row.remove();
    URL.revokeObjectURL(entry.url);
    refresh();
  }

  function clear(message = 'Choose a video to get started.') {
    if (session) {
      const s = session;
      session = null;
      s.controller.abort();
      s.video.pause();
      s.video.removeAttribute('src');
      s.video.load();
      URL.revokeObjectURL(s.url);
      player.replaceChildren();
    }
    for (const entry of [...stills]) removeStill(entry);
    fileInput.value = '';
    timeInput.value = '0';
    timeInput.removeAttribute('max');
    say(message);
    refresh();
  }

  function waitFor(s, predicate, limitMessage) {
    const { video } = s;
    const { signal } = s.controller;
    return new Promise((resolve, reject) => {
      const cleanup = () => {
        clearTimeout(timer);
        for (const type of mediaEvents) video.removeEventListener(type, check);
        video.removeEventListener('error', fail);
        signal.removeEventListener('abort', cancel);
      };
      const fail = () => { cleanup(); reject(new Error('This video could not be decoded. Try a browser-compatible MP4 or WebM file.')); };
      const cancel = () => { cleanup(); reject(new DOMException('Video replaced or cleared.', 'AbortError')); };
      const check = () => {
        if (signal.aborted) return cancel();
        if (video.error) return fail();
        if (predicate()) { cleanup(); resolve(); }
      };
      const timer = setTimeout(() => { cleanup(); reject(new Error(limitMessage)); }, 12_000);
      for (const type of mediaEvents) video.addEventListener(type, check);
      video.addEventListener('error', fail);
      signal.addEventListener('abort', cancel, { once: true });
      check();
    });
  }

  function updateTime(s) {
    if (!current(s) || document.activeElement === timeInput || !ready(s)) return;
    timeInput.value = s.video.currentTime.toFixed(3);
  }

  async function loadFile(file) {
    clear();
    if (file.size <= 0 || file.size > maxFileBytes) {
      say('Choose a non-empty video no larger than 250 MB.');
      return refresh();
    }
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.setAttribute('aria-label', 'Selected local video');
    const s = { video, url: URL.createObjectURL(file), controller: new AbortController(), ready: false, busy: true, sequence: 0 };
    session = s;
    player.replaceChildren(video);
    say('Reading the local video…');
    refresh();
    const options = { signal: s.controller.signal };
    for (const event of ['timeupdate', 'seeked']) video.addEventListener(event, () => updateTime(s), options);
    video.addEventListener('error', () => {
      if (!current(s) || !s.ready) return;
      s.ready = false;
      say('The video stopped decoding. Captured stills are still available below.');
      refresh();
    }, options);
    try {
      video.src = s.url;
      await waitFor(s, () => video.readyState >= HTMLMediaElement.HAVE_METADATA, 'Video metadata was not available. Try a different local file.');
      if (!current(s)) return;
      if (!Number.isFinite(video.duration) || video.duration <= 0 || !video.videoWidth || !video.videoHeight) {
        clear('This file does not contain a finite video track.');
        return;
      }
      timeInput.max = String(video.duration);
      s.ready = true;
      say(`Video ready: ${video.duration.toFixed(3)} seconds, ${video.videoWidth} × ${video.videoHeight}. Seek or capture a still.`);
    } catch (error) {
      if (current(s)) clear(error.message);
    } finally {
      if (current(s)) {
        s.busy = false;
        refresh();
      }
    }
  }

  function endPosition(video) {
    return Math.max(0, video.duration - Math.min(0.001, video.duration / 2));
  }

  async function seek(s, target) {
    if (!Number.isFinite(target)) throw new Error('Enter a position in seconds.');
    const { video } = s;
    const position = Math.max(0, Math.min(endPosition(video), target));
    video.pause();
    if (Math.abs(video.currentTime - position) > 0.0001) video.currentTime = position;
    await waitFor(s, () => !video.seeking && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA
      && Math.abs(video.currentTime - position) <= 0.05,
    'The requested frame did not become available. Try another position.');
    return video.currentTime;
  }

  function png(s, canvas) {
    const { signal } = s.controller;
    return new Promise((resolve, reject) => {
      const finish = (error, blob) => {
        clearTimeout(timer);
        signal.removeEventListener('abort', abort);
        if (error) reject(error); else resolve(blob);
      };
      const abort = () => finish(new DOMException('Video replaced or cleared.', 'AbortError'));
      const timer = setTimeout(() => finish(new Error('PNG encoding did not finish. Try again.')), 12_000);
      signal.addEventListener('abort', abort, { once: true });
      if (signal.aborted) return abort();
      try {
        canvas.toBlob(blob => blob && blob.size
          ? finish(null, blob)
          : finish(new Error('This frame could not be saved as a PNG.')), 'image/png');
      } catch (error) {
        finish(error);
      }
    });
  }

  function appendStill(s, blob, position, width, height) {
    if (stills.length >= maxStills || totalBytes + blob.size > maxOutputBytes) {
      throw new Error('Still limit reached. Download and remove some stills before capturing more.');
    }
    const id = ++s.sequence;
    const timestamp = position.toFixed(3);
    const entry = { url: URL.createObjectURL(blob), size: blob.size, row: document.createElement('li') };
    const image = document.createElement('img');
    image.alt = `Still at ${timestamp} seconds`;
    image.src = entry.url;
    const label = document.createElement('p');
    label.textContent = `${timestamp} s · ${width} × ${height}`;
    const actions = document.createElement('div');
    const download = document.createElement('a');
    download.className = 'btn ghost';
    download.href = entry.url;
    download.download = `frame-${id}-${timestamp.replace('.', '-')}s.png`;
    download.textContent = 'Download PNG';
    download.setAttribute('aria-label', `Download still ${id} at ${timestamp} seconds`);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'btn ghost';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', `Remove still ${id} at ${timestamp} seconds`);
    remove.addEventListener('click', () => {
      removeStill(entry);
      say(`Still ${id} removed.`);
      if (!buttons.capture.disabled) buttons.capture.focus();
    });
    actions.append(download, remove);
    entry.row.append(image, label, actions);
    results.append(entry.row);
    stills.push(entry);
    totalBytes += entry.size;
    return timestamp;
  }

  async function capture(s, target) {
    const position = await seek(s, target);
    if (!current(s)) return null;
    const { video } = s;
    const scale = Math.min(1, maxCaptureSide / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement('canvas');
    const width = canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    const height = canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    try {
      const context = canvas.getContext('2d', { alpha: false });
      if (!context) throw new Error('This browser cannot extract a still from the video.');
      context.drawImage(video, 0, 0, width, height);
      const blob = await png(s, canvas);
      if (!current(s)) return null;
      return appendStill(s, blob, position, width, height);
    } finally {
      canvas.width = canvas.height = 0;
    }
  }

  async function run(action, control) {
    const s = session;
    if (!ready(s) || s.busy) return;
    const restoreFocus = document.activeElement === control;
    s.busy = true;
    refresh();
    try {
      if (action === 'capture') {
        const timestamp = await capture(s, s.video.currentTime);
        if (current(s)) say(`Still captured at ${timestamp} seconds. Download the PNG below.`);
      } else if (action === 'sample') {
        const original = s.video.currentTime;
        const end = endPosition(s.video);
        for (let i = 0; i < sampleCount && current(s); i++) {
          say(`Sampling still ${i + 1} of ${sampleCount}…`);
          await capture(s, end * i / (sampleCount - 1));
        }
        if (!current(s)) return;
        await seek(s, original);
        if (current(s)) say('Six stills captured. Download the PNGs below.');
      } else {
        const rate = Number(rateInput.value);
        const target = action === 'seek' ? timeInput.valueAsNumber
          : s.video.currentTime + (action === 'next' ? 1 : -1) / rate;
        const position = await seek(s, target);
        if (current(s)) say(`Video paused at ${position.toFixed(3)} seconds.`);
      }
    } catch (error) {
      if (current(s)) say(error.message || 'The video operation did not finish.');
    } finally {
      if (current(s)) {
        s.busy = false;
        updateTime(s);
        refresh();
        if (restoreFocus && document.activeElement === document.body && panel.open) {
          (control.disabled ? buttons.clear : control).focus();
        }
      }
    }
  }

  fileInput.addEventListener('change', () => {
    const file = fileInput.files[0];
    if (file) void loadFile(file);
  });
  for (const [action, button] of Object.entries(buttons)) {
    button.addEventListener('click', () => action === 'clear' ? clear() : void run(action, button));
  }
  timeInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') { event.preventDefault(); void run('seek', timeInput); }
  });
  panel.addEventListener('toggle', () => { if (!panel.open && session) session.video.pause(); });
  window.addEventListener('pagehide', event => {
    if (event.persisted) session?.video.pause();
    else clear();
  });
  refresh();
})();
