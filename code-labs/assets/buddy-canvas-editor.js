/* Buddy Canvas local editor. It does not establish repository or Writer authority. */
(function (root) {
  'use strict';
  const MAX = 1000000;
  const KEY = 'codeLabsV1State';
  const VERSION = 'bound-local-editor-v1';

  function sourceContext(state) {
    const f = state.file || {}, g = f.githubSource || {}, project = state.project || {};
    const path = String(f.path || g.path || f.filename || '').trim();
    const githubRepo = g.owner && g.repo ? g.owner + '/' + g.repo : '';
    const githubMatches = githubRepo && g.path === path && (!project.repo || project.repo === githubRepo);
    return {
      path, repo: githubMatches ? githubRepo : String(project.repo || ''),
      branch: githubMatches ? String(g.branch || '') : '',
      loadedAt: String((f.sourceSwitch || {}).loadedAt || (githubMatches && g.loadedAt) || f.codeSearchSavedAt || ''),
      code: typeof f.currentCode === 'string' ? f.currentCode : ''
    };
  }
  function sameSource(a, b) {
    return !!(a && b && a.path === b.path && a.repo === b.repo && a.branch === b.branch && a.code === b.code);
  }
  function lineCount(s) { return s ? s.split(/\r?\n/).length : 0; }
  function safePath(path) {
    return !!path && !/^[/.]*\/|[\\\x00-\x1f]/.test(path) && path.split('/').every(p => p && p !== '.' && p !== '..');
  }
  function replacement(text, find, replace, edit = true) {
    if (!find) return { error: 'Enter the exact text to find.' };
    const start = text.indexOf(find);
    if (start === -1) return { error: 'No exact match. Nothing changed.' };
    if (edit && text.indexOf(find, start + 1) !== -1) return { error: 'More than one match. Add surrounding lines to make the match unique.' };
    if (edit && text.length - find.length + replace.length > MAX) return { error: 'The result exceeds the local editor limit.' };
    return { start, end: start + (edit ? replace.length : find.length), code: edit ? text.slice(0, start) + replace + text.slice(start + find.length) : text };
  }
  function check(ctx, code) {
    if (!ctx.code || !safePath(ctx.path)) return 'Load a complete source file first.';
    if (!code.trim() || code.includes('\u0000') || code.length > MAX) return 'Enter a complete text file under one million characters.';
    if (/^(?:\s*\*\*\* Begin Patch|diff --git |@@ )|^Find:\s*\n[\s\S]*^Replace with:/m.test(code)) return 'The editor needs the full file, not a patch description.';
    if (/\.html?$/i.test(ctx.path) && !(/<!doctype\s+html/i.test(code) || /<html[\s>]/i.test(code))) return 'The HTML candidate needs a complete document.';
    return '';
  }
  function sourceMarker(text) {
    let h = 0;
    for (let i = 0; i < text.length; i++) h = ((h << 5) - h + text.charCodeAt(i)) | 0;
    return text.length + ':' + (h >>> 0).toString(16);
  }
  const api = { sourceContext, sameSource, replacement, check, safePath, lineCount, MAX };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (!root.document) return;
  const doc = root.document;
  function mount() {
    const query = id => doc.getElementById(id);
    const editor = query('fixedCode'), original = query('loadedCode');
    if (!editor || !original || !query('clEditorStatus')) return;
    let active, timer, lastSaved, detached, undo, generation = 0;
    const read = () => {
      try { return JSON.parse(root.localStorage.getItem(KEY) || '{}') || {}; }
      catch (_) { return {}; }
    };
    const set = (id, value) => { if (query(id)) query(id).textContent = value; };
    const badge = (id, value, kind) => { if (query(id)) { set(id, value); query(id).className = 'badge ' + kind; } };
    const status = text => set('clEditorStatus', text);
    const hash = async text => Array.from(new Uint8Array(await root.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))), b => b.toString(16).padStart(2, '0')).join('');
    const textValue = () => editor.value;
    function output(action) {
      const current = active || sourceContext(read()), fixed = textValue(), error = check(current, fixed);
      return {
        tool: 'Code Labs Buddy Canvas', version: VERSION, action, file: current.path.split('/').pop(),
        path: current.path, repo: current.repo, source_branch: current.branch,
        request_branch: null, loaded_lines: lineCount(current.code), loaded_characters: current.code.length,
        fixed_lines: lineCount(fixed), fixed_characters: fixed.length,
        full_replacement_ok: !error, warnings: error ? [error] : [],
        local_candidate_only: true, writer_authority: false, promotion_authority: false
      };
    }
    function render() {
      const ctx = active;
      set('statFile', ctx.path.split('/').pop() || 'Not loaded');
      set('statPath', ctx.path || 'Not loaded');
      set('statRepo', ctx.repo || 'Not verified');
      set('statBranch', ctx.branch || 'Not verified');
      set('statRequestBranch', 'Choose later in the reviewed workflow');
      set('statLines', lineCount(ctx.code));
      set('statFixedLines', lineCount(textValue()));
      set('clEditorCounts', lineCount(textValue()) + ' lines · ' + textValue().length + ' characters · ' + (textValue() === ctx.code ? 'Matches source' : 'Edited'));
      query('clEditorDetached').hidden = !detached;
      query('clEditorUndo').disabled = !undo;
      badge('loadStatus', ctx.code ? 'Source loaded' : 'No source selected', ctx.code ? 'good' : 'warn');
      badge('fileBadge', ctx.path || 'No file', ctx.path ? 'good' : 'warn');
      badge('safeBadge', check(ctx, textValue()) ? 'Needs review' : 'Local file ready for review', 'warn');
      query('report').value = JSON.stringify(output('local_preview'), null, 2);
    }
    async function sync(label) {
      const state = read(), next = sourceContext(state);
      if (sameSource(next, active)) return false;
      clearTimeout(timer);
      if (active && textValue() !== lastSaved && textValue() !== active.code) {
        detached = { code: textValue(), path: active.path };
      }
      const epoch = ++generation;
      active = next;
      original.value = next.code || 'No File Lab code loaded yet.';
      editor.value = next.code;
      editor.disabled = !next.code;
      original.scrollTop = editor.scrollTop = 0;
      lastSaved = next.code;
      undo = null;
      badge('localBadge', 'Local only', 'warn');
      const f = state.file || {}, b = f.buddyCanvas || {};
      render();
      status(detached ? 'Source changed. Download the previous unsaved edit if you need it.' : label || (next.code ? 'Edit the right-hand copy. The source stays unchanged.' : 'Load a file in File Lab or Source Control.'));
      if (next.code && b.version === VERSION && b.path === next.path && b.repo === next.repo && b.sourceBranch === next.branch && typeof f.fixedCode === 'string') {
        try {
          const digest = await hash(next.code);
          if (generation === epoch && textValue() === lastSaved && digest === b.sourceSha256 && !check(next, f.fixedCode)) {
            editor.value = lastSaved = f.fixedCode;
            render();
            badge('localBadge', 'Local draft restored', 'good');
          }
        } catch (_) { /* Never restore a draft whose source hash cannot be checked. */ }
      }
      return true;
    }
    async function save(action) {
      const ctx = active, candidate = textValue();
      if (!sameSource(ctx, sourceContext(read()))) { await sync('Source changed. Nothing was saved to the new file.'); return false; }
      const error = check(ctx, candidate);
      if (error) { status(error); badge('localBadge', 'Not saved', 'warn'); return false; }
      try {
        const sourceSha256 = await hash(ctx.code);
        const state = read();
        if (ctx !== active || candidate !== textValue() || !sameSource(ctx, sourceContext(state))) {
          await sync('Source changed. Nothing was saved to the new file.'); return false;
        }
        state.file.fixedCode = candidate;
        state.file.fixedPath = ctx.path;
        state.file.buddyCanvas = { version: VERSION, path: ctx.path, repo: ctx.repo, sourceBranch: ctx.branch,
          sourceSha256, sourceMarker: sourceMarker(ctx.code), sourceLoadedAt: ctx.loadedAt, savedAt: new Date().toISOString(), mode: action, writerAuthority: false };
        root.localStorage.setItem(KEY, JSON.stringify(state));
        lastSaved = candidate;
        badge('localBadge', 'Draft saved in this browser', 'good');
        status('Saved locally. Nothing was sent to GitHub or Supabase.');
        query('report').value = JSON.stringify({ ...output(action), source_sha256: sourceSha256 }, null, 2);
        return true;
      } catch (_) {
        status('Could not save in this browser. Download the candidate to keep it.');
        badge('localBadge', 'Not saved', 'warn'); return false;
      }
    }
    function edit(next, message, selection) {
      if (!sameSource(active, sourceContext(read()))) { void sync(); return; }
      undo = { code: textValue(), start: editor.selectionStart, end: editor.selectionEnd };
      editor.value = next;
      if (selection) { editor.focus(); editor.setSelectionRange(selection.start, selection.end); }
      editor.dispatchEvent(new Event('input', { bubbles: true }));
      status(message);
    }
    async function copy(value, fallback) {
      try { await root.navigator.clipboard.writeText(value); status('Copied.'); }
      catch (_) { fallback.focus(); fallback.select(); status('Selected. Use your browser’s Copy command.'); }
    }
    function download(code, path) {
      if (!code) { status('There is no file to download yet.'); return; }
      const href = URL.createObjectURL(new Blob([code], { type: 'text/plain;charset=utf-8' }));
      const a = doc.createElement('a');
      a.href = href;
      a.download = (path.split('/').pop() || 'candidate.txt').replace(/[\\/:*?"<>|\x00-\x1f]/g, '_');
      a.click();
      setTimeout(() => URL.revokeObjectURL(href), 1000);
    }
    editor.addEventListener('input', () => {
      if (!sameSource(active, sourceContext(read()))) { void sync(); return; }
      render(); clearTimeout(timer);
      if (textValue() !== lastSaved && !check(active, textValue())) {
        badge('localBadge', 'Local save pending', 'warn');
        timer = setTimeout(() => void save('local_autosave'), 5000);
      }
    });
    query('autoFill').onclick = () => void sync('Loaded the current File Lab source.').then(changed => {
      if (!changed) status('The current source is already loaded. Your draft was kept.');
    });
    query('saveNow').onclick = () => { clearTimeout(timer); void save('local_manual_save'); };
    query('clEditorContinue').onclick = async () => {
      const registry = root.CodeLabsWorkflowRegistry;
      const route = registry?.owner === 'code-labs/assets/cl-nav.js' && registry.next('buddy-canvas');
      if (!route || !/^[a-z0-9-]+\.html$/.test(route.file)) {
        status('Next step is unavailable. Your draft is still here.'); return;
      }
      clearTimeout(timer);
      if (await save('local_save_and_continue')) root.location.assign(route.file);
    };
    query('copyReport').onclick = () => void copy(query('report').value, query('report'));
    query('useLoaded').onclick = () => edit(active.code, 'Restored source in the editor. Undo is available.');
    query('clEditorCopy').onclick = () => void copy(textValue(), editor);
    query('clEditorDownload').onclick = () => download(textValue(), active.path);
    query('clEditorDetached').onclick = () => detached && download(detached.code, detached.path);
    query('clEditorUndo').onclick = () => {
      if (!undo) return;
      const old = undo; undo = null;
      editor.value = old.code; editor.focus(); editor.setSelectionRange(old.start, old.end);
      editor.dispatchEvent(new Event('input', { bubbles: true }));
      status('Undid the last editor tool action.');
    };
    query('clEditorFind').onclick = () => {
      const match = replacement(textValue(), query('clEditorNeedle').value, '', false);
      if (match.error) { status(match.error); return; }
      editor.focus(); editor.setSelectionRange(match.start, match.end); status('First exact match selected.');
    };
    query('clEditorReplace').onclick = () => {
      const match = replacement(textValue(), query('clEditorNeedle').value, query('clEditorSubstitute').value);
      if (match.error) { status(match.error); return; }
      edit(match.code, 'Applied one local replacement. Undo is available.', match);
    };
    for (const name of ['code-labs-source-control-loaded', 'code-labs-current-file-changed', 'code-labs-file-loaded']) doc.addEventListener(name, () => void sync());
    root.addEventListener('storage', event => { if (event.key === KEY || event.key === null) void sync(); });
    root.CodeLabsBuddyCanvas = { read: () => output('local_preview'), source: () => active?.code || '', fixed: textValue, autoFill: sync };
    void sync();
    setInterval(() => void sync(), 1800);
  }
  mount();
})(globalThis);
