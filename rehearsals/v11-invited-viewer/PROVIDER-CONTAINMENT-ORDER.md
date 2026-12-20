# Media containment order (draft for approval)

Keep the release on HOLD. Use as a decision checklist, not an executable
migration. These are separate controls; changing the application menu or
database alone does not revoke a known provider URL.

## Before any change

Record the exact deployed route and current database policy files, permitted
owner and invited-viewer roles, the intended private candidate and recovery
route. Check a generated or expressly authorised clip through private HTTPS
and an isolated signer. Do not use a personal film, test against public
viewing permissions by retrieving media, or widen signup or billing. A
read-only inspection can report aggregate evidence without retaining titles,
links or viewer data. When reviewing a private legacy provider reference,
check its policy in the approved provider account, not by playing a movie.

## Three separate scopes

1. **Catalogue:** An explicitly approved public-metadata surface remains
   separate from viewer metadata and media delivery. Port the V7 routes that
   need the old data contract to the protected player or show a clear,
   temporary pause. Prove owner and invited viewer flows separately.
2. **Previously issued Mux links:** Check the exact viewer policy before acting.
   For a verified private asset, arrange a signed replacement and confirm
   owner and approved-viewer playback plus no signed-out access. Only after
   separate scope approval, retire its old *public playback ID*, not the
   asset. Do not remove unrelated public samples, trailers or other products.
   An older player may continue for a limited time; retest with a fresh
   unauthenticated request on the approved sample. Provider sources:
   [Playback ID policies](https://www.mux.com/docs/api-reference/video/playback-id),
   [signed replacement sequence](https://www.mux.com/docs/prompts/video-paywall),
   [deleting a playback ID](https://www.mux.com/docs/api-reference/video/assets).
3. **Artwork and other providers:** Inventory impacted surfaces by aggregate
   source and deploy route. A public storage URL is independent of catalogue
   permissions. Preserve images intended to be public; prefer private storage
   for protected images and a checked same-origin retrieval route. Do not
   change a shared bucket, rotate the project-wide signing key, delete media,
   or alter a different provider before a discrete approval and dependency
   check. Verify old access from a fresh browser after CDN propagation; no
   claim of recall for bytes already delivered. Other providers require
   their own policy and rollback evidence.
   Sources: [Supabase bucket access](https://supabase.com/docs/guides/storage/buckets/fundamentals),
   [Smart CDN caching](https://supabase.com/docs/guides/storage/cdn/smart-cdn).

Recommended approval order: prepare/test the signed route, then approve the
bounded catalogue and known private-media cut separately. If the owner chooses
urgent containment before the signed route is verified, explain that selected
playback can briefly be unavailable. Closing the UI alone is not containment.
If the release needs rolling back after containment, serve a restricted V7
or maintenance screen; never restore permissive media access as a rollback.
Signup/payments remain off. No production changes are part of this draft.
