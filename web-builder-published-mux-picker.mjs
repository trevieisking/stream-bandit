import { readPublishedMuxLibrary, recheckPublishedMuxMovie, choosePublishedMuxMovie } from "./web-builder-creator-library-readonly.mjs";

/** Isolated Studio picker candidate. onChoose stages a reference only; it must not save or publish. */
export function mountPublishedMuxPicker(root, { client, getGate, getContextKey = () => null, onChoose }) {
  const doc = root.ownerDocument;
  const build = (tag, label = "") => {
    const el = doc.createElement(tag);
    el.textContent = label;
    return el;
  };
  const heading = build("h2", "Choose a published video");
  const status = build("p");
  status.setAttribute("role", "status");
  const list = build("ul");
  const reload = build("button", "Refresh published videos");
  reload.type = "button";
  const search = build("input");
  search.type = "search";
  search.placeholder = "Search recent videos";
  search.setAttribute("aria-label", "Search recent Mux videos");
  list.setAttribute("aria-label", "Published Mux videos");
  root.replaceChildren(heading, status, reload, list, search);
  root.insertBefore?.(search, list);
  let lastReady = null;
  search.addEventListener("input", () => {
    if (!lastReady) return;
    if (!sameGate(lastReady.gate, gateSnapshot())) {
      lastReady = null;
      clear("Page or account changed. Refresh the list to continue.");
      return;
    }
    show(lastReady.library, lastReady.gate);
  });
  let epoch = 0;
  let closed = false;

  function gateSnapshot() {
    const gate = getGate();
    return { checked: gate?.checked === true, allowed: gate?.allowed === true, userId: gate?.userId, contextKey: getContextKey() };
  }
  function sameGate(one, two) {
    return one.checked === two.checked && one.allowed === two.allowed && one.userId === two.userId && one.contextKey === two.contextKey;
  }
  function clear(message) {
    list.replaceChildren();
    status.textContent = message;
  }
  function stillCurrent(run, gate) {
    if (closed || run !== epoch) return false;
    if (sameGate(gate, gateSnapshot())) return true;
    clear("Builder access changed. Refresh the list to continue.");
    return false;
  }
  const descriptions = {
    locked: "Sign in with an eligible Builder account to see your published videos.",
    empty: "No published Mux videos were found for this account.",
    unavailable: "The video list couldn’t load. Try Refresh published videos."
  };

  function show(library, gate, focusId = null) {
    lastReady = library.state === "ready" ? { library, gate } : null;
    clear(descriptions[library.state] || "Choose one of your recent published videos.");
    if (library.state !== "ready") return;
    const needle = search.value?.trim().toLowerCase();
    const matches = library.items.filter(item => !needle || item.title.toLowerCase().includes(needle));
    if (!matches.length) { status.textContent = "No recent videos match that search."; return; }
    for (const item of matches) {
      const row = build("li");
      const button = build("button", item.title);
      button.type = "button";
      button.addEventListener("click", async () => {
        if (closed || !sameGate(gate, gateSnapshot())) {
          if (!closed) clear("Builder access changed. Refresh the list to continue.");
          return;
        }
        const run = ++epoch;
        lastReady = null;
        clear("Checking that this video is still published…");
        const latest = await recheckPublishedMuxMovie(client, gate, item.movieId);
        if (!stillCurrent(run, gate)) return;
        const reference = choosePublishedMuxMovie(latest, item.movieId);
        if (!reference) {
          clear(descriptions[latest.state] || descriptions.unavailable);
          if (latest.state === "ready" || latest.state === "empty") {
            status.textContent = "That video is no longer available. Choose another published video.";
          }
          reload.focus?.();
          return;
        }
        const updated = { ...library, items: library.items.map(row =>
          row.movieId === reference.movieId ? latest.items[0] : row) };
        show(updated, gate, reference.movieId);
        try {
          if (onChoose(reference, latest) === false) throw new Error("Selection not staged");
          if (stillCurrent(run, gate)) status.textContent = "Video selected. Nothing has been saved or published.";
        } catch {
          if (stillCurrent(run, gate)) status.textContent = "Studio couldn’t add that selection. Try again.";
        }
      });
      row.append(button);
      list.append(row);
      if (item.movieId === focusId) button.focus?.();
    }
  }

  async function load() {
    if (closed) return;
    const run = ++epoch;
    const gate = gateSnapshot();
    lastReady = null;
    clear("Loading your published videos…");
    const library = await readPublishedMuxLibrary(client, gate);
    if (stillCurrent(run, gate)) show(library, gate);
  }

  reload.addEventListener("click", load);
  return Object.freeze({
    load,
    dispose() {
      if (closed) return;
      closed = true;
      epoch++;
      root.replaceChildren();
    }
  });
}
