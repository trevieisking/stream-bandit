import { choosePublishedMuxMovie } from "./web-builder-creator-library-readonly.mjs";

// Isolated one-page draft handoff. No storage, player, form or publication ports.
export function createStudioVideoDraft(initial) {
  const original = structuredClone(initial);
  let draft = structuredClone(initial);
  function render(page, library) {
    const ref = choosePublishedMuxMovie(library, page.featured?.movieId);
    const item = ref && library.items.find(value => value.movieId === ref.movieId);
    return {
      title: page.title,
      featuredVideo: item ? { movieId: item.movieId, title: item.title } : null,
      hasUnavailableVideo: Boolean(page.featured && !item),
      formNotice: page.hasForm ? "Preview only. This form does not send or upload anything." : null
    };
  }
  return Object.freeze({
    stageFeatured(reference, library) {
      if (reference?.kind !== "published-movie") return false;
      const selected = choosePublishedMuxMovie(library, reference.movieId);
      if (!selected) return false;
      draft = { ...draft, featured: selected };
      return true;
    },
    viewDraft(library) { return render(draft, library); },
    viewUnchangedBaseline(library) { return render(original, library); },
    reset() { draft = structuredClone(original); }
  });
}
