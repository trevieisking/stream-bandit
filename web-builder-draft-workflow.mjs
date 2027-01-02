// Isolated Builder candidate. Not imported by production or bound to a data store.
export function createDraftWorkflow({ authenticate, drafts, publication }) {
  async function owner(scope) {
    const actor = await authenticate();
    if (!actor?.id || actor.eligible !== true || actor.status !== "active" ||
        scope?.ownerId !== actor.id || typeof scope?.pageKey !== "string" ||
        !scope.pageKey.trim()) throw new Error("Builder access required.");
    return { ownerId: actor.id, pageKey: scope.pageKey };
  }

  return Object.freeze({
    async saveDraft(scope, edit) {
      const key = await owner(scope);
      if (typeof edit?.title !== "string" || !edit.title.trim() ||
          !Array.isArray(edit?.blocks) || typeof edit?.slug !== "string" ||
          !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(edit.slug)) throw new Error("Invalid page draft.");
      // Storage must authorise ownership server-side and must not write the live page row.
      return drafts.saveOwned(key, structuredClone({
        slug: edit.slug, title: edit.title, blocks: edit.blocks
      }));
    },
    async previewDraft(scope) {
      const key = await owner(scope);
      return drafts.readOwned(key);
    },
    async publish(scope, selection) {
      const key = await owner(scope);
      if (selection?.confirmed !== true || typeof selection.draftRevision !== "string" ||
          !selection.draftRevision.trim() || !Object.hasOwn(selection, "expectedLiveRevision") ||
          !(selection.expectedLiveRevision === null ||
            (typeof selection.expectedLiveRevision === "string" && selection.expectedLiveRevision.trim()))) {
        throw new Error("Review the saved draft and confirm publication.");
      }
      // A trusted backend operation must atomically authorise actor, check both revisions,
      // preserve ownership and the previous publication, and publish only the selected draft.
      // Passing a revision instead of caller-supplied content prevents substituting another payload.
      return publication.publishOwnedRevision(key, {
        draftRevision: selection.draftRevision,
        expectedLiveRevision: selection.expectedLiveRevision
      });
    }
  });
}
