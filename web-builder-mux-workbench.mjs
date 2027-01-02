import { mountPublishedMuxPicker } from './web-builder-published-mux-picker.mjs';
import { resolveOwnedMuxPlayback } from './web-builder-creator-library-readonly.mjs';
import { createStudioVideoDraft } from './web-builder-studio-video-draft.mjs';

export function mountMuxWorkbench(root, { client, getGate, getPage }) {
  const doc = root.ownerDocument;
  const make = (tag, text = '') => {
    const element = doc.createElement(tag);
    element.textContent = text;
    return element;
  };
  const button = text => Object.assign(make('button', text), { type: 'button' });
  const details = make('details');
  const summary = make('summary', 'Choose from Mux library');
  const pickerRoot = make('div');
  const preview = make('section');
  preview.className = 'wbMuxPreview';
  const previewTitle = make('h3', 'Private video preview');
  const indication = make('p');
  indication.setAttribute('role', 'status');
  const selectedTitle = make('p');
  selectedTitle.className = 'wbMuxSelection';
  const play = button('Play preview');
  const clear = button('Clear selection');
  const player = make('div');
  player.className = 'wbMuxPlayer';
  preview.append(previewTitle, selectedTitle, indication, play, clear, player);
  details.append(summary, pickerRoot);
  root.replaceChildren(
    make('h2', 'Video library'),
    make('p', 'Choose a published Mux video you own. This preview is temporary. Save + Publish does not include this selection.'),
    details,
    preview
  );
  let picker, selected, stamp, version = 0, disposed = false;
  const snapshot = () => {
    const gate = getGate();
    return { checked: gate?.checked === true, allowed: gate?.allowed === true,
      userId: gate?.userId, page: getPage() };
  };
  const equal = (a,b) => a?.checked === b.checked && a?.allowed === b.allowed &&
    a?.userId === b.userId && a?.page === b.page;
  function reset(message = 'Nothing selected. Open the Mux library to pick a video.') {
    version++;
    player.replaceChildren();
    selected = stamp = null;
    selectedTitle.textContent = '';
    indication.textContent = message;
    play.hidden = clear.hidden = true;
    play.disabled = false;
  }
  function sync() {
    if (stamp && !equal(stamp, snapshot())) {
      reset('Page or account changed. Choose a video again.');
    }
  }
  function openPicker() {
    if (disposed || !details.open || picker) return;
    picker = mountPublishedMuxPicker(pickerRoot, {
      client, getGate: () => getGate(), getContextKey: getPage,
      onChoose(reference, library) {
        const here = snapshot();
        if (!here.allowed || !here.checked || !here.page || !details.open) return false;
        const draft = createStudioVideoDraft({ title: here.page });
        if (!draft.stageFeatured(reference, library)) return false;
        reset();
        selected = draft.viewDraft(library).featuredVideo;
        if (!selected) return false;
        stamp = here;
        selectedTitle.textContent = selected.title;
        indication.textContent = 'Ready to preview. The video won’t load until you press Play.';
        play.hidden = clear.hidden = false;
        return true;
      }
    });
    return picker.load();
  }
  details.addEventListener('toggle', () => {
    if (details.open) return openPicker();
    picker?.dispose();
    picker = null;
  });
  clear.addEventListener('click', () => { reset(); summary.focus(); });
  play.addEventListener('click', async () => {
    sync();
    if (!selected || !stamp || disposed || play.disabled || player.firstChild) return;
    const run = ++version;
    const choice = selected;
    const scope = stamp;
    play.disabled = true;
    indication.textContent = 'Checking playback availability…';
    const src = await resolveOwnedMuxPlayback(client, scope, choice.movieId);
    if (disposed || run !== version) return;
    if (!equal(scope, snapshot())) return sync();
    if (!src) {
      play.disabled = false;
      indication.textContent = 'This video is unavailable for preview. It may no longer be published or may require private playback.';
      return;
    }
    const iframe = make('iframe');
    iframe.title = 'Mux preview: ' + choice.title;
    iframe.allow = 'autoplay; fullscreen; picture-in-picture';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'no-referrer';
    iframe.src = src + '?autoplay=true&accent-color=%2322d3a6';
    const stop = button('Close player');
    stop.addEventListener('click', () => {
      player.replaceChildren();
      indication.textContent = 'Player closed. Press Play to preview again.';
      play.hidden = play.disabled = false;
      play.focus();
    });
    player.replaceChildren(iframe, stop);
    play.hidden = true;
    indication.textContent = 'Player loaded. If playback doesn’t start, press Play inside the player.';
    stop.focus();
  });
  reset();
  return Object.freeze({
    sync,
    dispose() {
      if (disposed) return;
      disposed = true;
      picker?.dispose();
      reset();
      root.replaceChildren();
    }
  });
}
