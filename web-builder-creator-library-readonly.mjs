/**
 * First Stream Bandit Creator Library slice. Import only after the existing
 * owned Web Builder gate succeeds. Caller owns authentication and rendering.
 * No writes, playback, hidden rows, admin bypass, or local Mux cache.
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FIELDS = 'id,title,owner_id,status,source_type,updated_at';
const LIMIT = 60;
const clean = value => typeof value === 'string' ? value.trim() : '';
const normalizedId = value => clean(value).toLowerCase();
const result = (state, items = []) => ({ state, items });

async function readOwnedMuxMovies(client, builderGate, movieId) {
  if (builderGate?.checked !== true || builderGate?.allowed !== true ||
      !UUID.test(normalizedId(builderGate.userId))) return result('locked');
  try {
    // Keep the two identities bound. No fallback to a cached session.
    const verified = await client.auth.getUser();
    const owner = normalizedId(verified?.data?.user?.id);
    if (verified?.error || !UUID.test(owner) || owner !== normalizedId(builderGate.userId)) {
      return result('locked');
    }
    const query = client.from('sb_movies').select(FIELDS)
      .eq('owner_id', owner).eq('status', 'published').eq('source_type', 'mux')
      .or('mux_playback_url.not.is.null,video_url.not.is.null');
    const response = movieId ? await query.eq('id', movieId).limit(1) : await query.order('updated_at', { ascending: false, nullsFirst: false })
      .order('id', { ascending: true }).limit(LIMIT);
    if (response?.error || !Array.isArray(response?.data)) return result('unavailable');
    const seen = new Set();
    const items = [];
    for (const row of response.data.slice(0, movieId ? 1 : LIMIT)) {
      const rowId = normalizedId(row?.id);
      const title = clean(row?.title);
      if (!UUID.test(rowId) || (movieId && rowId !== movieId) || !title || seen.has(rowId) ||
          normalizedId(row.owner_id) !== owner || row.status !== 'published' ||
          row.source_type !== 'mux') continue;
      seen.add(rowId);
      items.push({ movieId: rowId, title: title.slice(0, 160) });
    }
    return items.length ? result('ready', items) : result('empty');
  } catch {
    return result('unavailable');
  }
}

export function readPublishedMuxLibrary(client, builderGate) {
  return readOwnedMuxMovies(client, builderGate);
}

// Recheck the selected ID independently of the recent-title list.
export function recheckPublishedMuxMovie(client, builderGate, movieId) {
  const id = normalizedId(movieId);
  return UUID.test(id) ? readOwnedMuxMovies(client, builderGate, id) : Promise.resolve(result('empty'));
}

export function choosePublishedMuxMovie(library, movieId) {
  if (library?.state !== 'ready' || !Array.isArray(library.items)) return null;
  const id = normalizedId(movieId);
  if (!UUID.test(id) || !library.items.some(item => item.movieId === id)) return null;
  return { kind: 'published-movie', movieId: id };
}
