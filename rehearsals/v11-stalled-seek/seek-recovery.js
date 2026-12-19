export function guardSeek(hls, video, emit = () => {}) {
  const abort = new AbortController();
  let wait, release, overridden = false, resumed = false;
  function reset() {
    clearTimeout(wait);
    clearTimeout(release);
    if (overridden) hls.loadLevel = -1;
    overridden = false;
  }
  const on = (event, fn) => video.addEventListener(event, fn, {signal: abort.signal});
  on('playing', () => { resumed = true; reset(); });
  ['pause', 'ended', 'error', 'emptied'].forEach(event => on(event, reset));
  on('seeking', () => {
    reset();
    const target = video.currentTime;
    if (!resumed || video.paused || !Number.isFinite(video.duration) || !hls.autoLevelEnabled) return;
    wait = setTimeout(() => {
      if (video.paused || video.ended || video.error || video.readyState >= 3 ||
          !hls.loadingEnabled || !hls.autoLevelEnabled || Math.abs(video.currentTime - target) > 0.15) return;
      const frag = hls.inFlightFragments.main?.frag;
      const lowest = hls.minAutoLevel;
      if (!frag || !Number.isFinite(frag.start) || !Number.isFinite(frag.duration) ||
          frag.level <= lowest || target < frag.start || target >= frag.start + frag.duration) return;
      overridden = true;
      emit({target, from: frag.level, to: lowest});
      hls.stopLoad();
      hls.loadLevel = lowest;
      hls.startLoad(target, true);
      release = setTimeout(reset, 3000);
    }, 700);
  });
  return () => { reset(); abort.abort(); };
}
