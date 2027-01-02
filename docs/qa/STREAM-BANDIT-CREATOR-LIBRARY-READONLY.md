# Creator Library read-only pilot

This is an unattached branch candidate, not a deployment or a new route. The current owned Web Builder routes in the manifest stay locked and unchanged. No production page imports the module.

- **Source of truth:** Mux Manager's Asset Library uses browser-local storage. Its protected publish path creates or recovers a stable `sb_movies` row (owner ID, source type `mux`, status `published`). The pilot uses those published IDs, not the local cache and not pasted URLs.
- **Read only:** After the current owned Web Builder gate succeeds, bind the verified Supabase identity to the same owner ID. Query at most 60 owned, published Mux titles with a playback reference. Return only ID and title; selection is a reference, not a URL or an edit. It does not tell the public viewer what they may play.
- **Evidence:** Live read-only aggregate confirmed owning-profile-backed published Mux records with playback references exist. Live `sb_movies` uses RLS and has authenticated SELECT. No production row data, user IDs, credentials or media URLs were copied. This does not replace a real signed-in test.
- **Before integration:** Replay with the real owner, a different eligible creator and a signed-out account, using the current Builder gate on desktop and Android. Verify ownership, a no-items state, stable selection, and no data writes. Validate a selected title's current publication and playback on the actual protected renderer before offering a public page. Page save, real upload, playlist/channel assignment and public publishing stay separate. No sign-up, pricing, payment or permission changes.

- **Selection recheck:** Look up the selected ID directly; dropping off the recent list alone does not make a video unavailable. The verified selection supplies the fresh title to the draft handoff. No viewer playback or signed-in candidate release is implied by fixture tests.

## Studio connection: owner library and temporary playback

The existing Web Builder Studio mounts a **Video library** only after its workspace guard and engine load. Open **Choose from Mux library**, search the recent entries, and select a title. The selection is keyed by movie ID and scoped to the current page. It does not load the player or save the video. **Play preview** rechecks the active identity, owner, published state and Mux source before it embeds the public Mux player. Closing the player removes the iframe. Page changes clear the staged selection, and sign-out clears and hides the workbench.

There is no upload, publishing, write to `sb_site_pages`, new account permission, new service or billing change. Studio’s existing **Save + Publish** does not save the library selection. Arbitrary, custom-domain or signed media URLs are not embedded by this slice. A video uploaded to Mux is not automatically eligible: it must have a published, owner-matching Stream Bandit catalogue row. No sample playback ID is committed. A later release needs an owner-authorised durable draft/publication path; do not use the current Save + Publish as a draft operation.

### Release checks

- Local: `node --test tests/web-builder*.test.mjs` (14 passing tests). Tests cover the source mount gate, first-party public playback URL rules, published ownership checks, no iframe before deliberate Play, clear/switch handling, and stale response races.
- Required before promotion: signed-in desktop and phone checks against this exact candidate, using an owner-approved published catalogue clip. Confirm list and selection make no media requests; press Play and verify playback advances; close and switch page to confirm player disposal. Verify fresh profile or sign-out denies the library. Verify existing Canvas, preview sizing, viewer page and authoring actions are unchanged. Do not upload, publish or change roles during this smoke.
- Separate follow-up: the older URL-based video block still has eager loading. This release only gates playback in the new library handoff and does not claim to fix the old block or Full Preview.
- Rollback: revert the Studio mount and leave the pre-existing Builder flow unchanged. No migration or content rollback is required.
