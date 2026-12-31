# Mixed private playlist proof — LOCAL ONLY, held

This proof explicitly starts a **separately identified V11-only private draft** from an existing owner-private legacy list, with the exact original ordered published title IDs. It does not insert private upload IDs into the legacy playlist join. The ordinary V7 list and old saved Studio blocks still use the original published order, never the private draft.

The draft supports ordered private and published titles, optimistic revision compare, idempotent retry, strict owner scope and denied foreign admin access, legacy-base drift and unavailable-title refusal. No direct table access for any client role. Parent becoming public, changing owner or disappearing denies all draft reads/writes; a legacy parent deletion is not blocked by a new foreign key. Orphan draft cleanup needs an explicit scoped workflow. No playback grants, source URLs, rights claims, publishing or live service changes.

Before exposing or installing this draft:
1. Choose an explicit typed V11 draft-playlist identity in Studio and the playlist editor; retain legacy link behavior and label the choice.
2. Expose read/create/save/remove (with explicit draft-only discard) in the existing full-page overlays; verify signed-in owner, stale tabs, same-name list, legacy parent state and current media eligibility. Keep old legacy playback/links separate and never infer mixed playlist contents in a legacy renderer.
3. Add typed placement/capture and exact immutable order, removal dependency and rollback checks; old saved legacy candidates must never resolve to the new private list. Source identity and rights gates stay separate.
4. Complete actual typed private queue and playback verification before enabling Play All; no fallback, no public access.

Tests use fictional IDs, original policy shapes and synthetic URLs only. No changes made to current checkout, V7, Supabase or snapshot 239.
