# V11 upload → Library handoff (draft)

1. Keep the approved V11 Owner Tools flow. Supabase authenticates and authorizes the active owner on the server; the existing V7 Edge Function demonstrates keeping provider credentials server-side, but its public playback and legacy access rules are not copied.
2. The isolated Mux pilot accepts only a generated test clip, waits for the exact Development asset to be ready and signed-only, and records a private receipt. Do not insert a live movie row when Mux reports ready.
3. When the owner presses Save, the server provides the verified receipt and derives the owner identity from its current session. The draft operation locks the receipt and returns one durable draft UUID per environment and Mux asset. Repeated saves return that ID; they don't overwrite edits or publish. A normal media title/year collision or legacy duplicate remains a review case, not an identity match.
4. Private artwork and playback are separately authorized. No public or expiring Mux playback URL belongs in a public catalogue row; use server-managed references and request a short playback link after checking access. Preserve existing movie UUIDs and related watch progress, favourites and playlists.
5. Keep production writes, links from V7 and viewer-facing publishing disabled until hosted role, private artwork, real signed Mux, duplicate prevention and rollback checks have passed. Test one short generated clip before any film.

This SQL is a disposable fixture, not a migration. It models the private intake-to-draft link and requires a reviewed mapping to the existing Library before implementation goes live. Tests use PGlite: `node --test library-draft.test.mjs`. The local replay does not replace a two-session hosted concurrency test.
