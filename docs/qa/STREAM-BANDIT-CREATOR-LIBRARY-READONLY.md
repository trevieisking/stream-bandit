# Creator Library read-only pilot

This is an unattached branch candidate, not a deployment or a new route. The current owned Web Builder routes in the manifest stay locked and unchanged. No production page imports the module.

- **Source of truth:** Mux Manager's Asset Library uses browser-local storage. Its protected publish path creates or recovers a stable `sb_movies` row (owner ID, source type `mux`, status `published`). The pilot uses those published IDs, not the local cache and not pasted URLs.
- **Read only:** After the current owned Web Builder gate succeeds, bind the verified Supabase identity to the same owner ID. Query at most 60 owned, published Mux titles with a playback reference. Return only ID and title; selection is a reference, not a URL or an edit. It does not tell the public viewer what they may play.
- **Evidence:** Live read-only aggregate confirmed owning-profile-backed published Mux records with playback references exist. Live `sb_movies` uses RLS and has authenticated SELECT. No production row data, user IDs, credentials or media URLs were copied. This does not replace a real signed-in test.
- **Before integration:** Replay with the real owner, a different eligible creator and a signed-out account, using the current Builder gate on desktop and Android. Verify ownership, a no-items state, stable selection, and no data writes. Validate a selected title's current publication and playback on the actual protected renderer before offering a public page. Page save, real upload, playlist/channel assignment and public publishing stay separate. No sign-up, pricing, payment or permission changes.

- **Selection recheck:** Look up the selected ID directly; dropping off the recent list alone does not make a video unavailable. The verified selection supplies the fresh title to the draft handoff. No viewer playback or signed-in candidate release is implied by fixture tests.
