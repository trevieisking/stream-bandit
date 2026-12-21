// For an isolated Studio demo only. No persistence, network, or live page access.
// Not a security boundary: production needs an owner-authorised backend.
export function createSessionDraftStore({ copy = structuredClone } = {}) {
  const rowsByOwner = new Map();
  let revision = 0;
  return Object.freeze({
    async saveOwned({ ownerId, pageKey }, content) {
      let pages = rowsByOwner.get(ownerId);
      if (!pages) rowsByOwner.set(ownerId, pages = new Map());
      const row = { ...copy(content), revision: "session-draft-" + (++revision) };
      pages.set(pageKey, row);
      return copy(row);
    },
    async readOwned({ ownerId, pageKey }) {
      const row = rowsByOwner.get(ownerId)?.get(pageKey);
      return row ? copy(row) : null;
    },
    clear() {
      rowsByOwner.clear();
    }
  });
}
