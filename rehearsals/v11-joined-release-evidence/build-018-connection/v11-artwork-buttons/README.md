# V11 private Artwork Prep: clickable cover buttons

Owner-only snapshot 94, source `e46a42a2dc9178edcd67ea9c59abe91eb372a22e`, deployment `appgdep_6b2a787600948191913fab2ad1aa4b04`. Rollback: snapshot 93.

Artwork Prep → Prepare artwork → Edit sample poster (or select artwork) → Clickable buttons. Up to eight editable buttons with label, HTTPS destination, four corner presets, centre or arbitrary percentage position. Buttons appear as real accessible links over the prepared preview, independently of raster exports. Download interactive page embeds the prepared raster in standalone, script-free HTML and preserves those links. Ordinary image downloads do not include links. Browser-session editing only; no account storage, upload, publication, or public-site renderer wired by this change. No navigation happens during editing. Only Artwork Prep and its CSP script hash changed.

Validation: six automated case groups passed across new and previous suites; other candidate routes byte-identical; signed-out fixture denied and script digest verified. Desktop Chromium created Next episode at top-right and Previous episode at 17%/85%, read back both exact destinations, then downloaded and inspected the standalone HTML (2 anchors, embedded WebP, no script). No physical phone or real episode navigation tested.

Next connection: creator-site schema can store typed button records with owned artwork and eligible episode/page IDs; public renderer must not expose unpublished or private episodes. Do not auto-import arbitrary user HTML. V7, Chatternet, databases and billing unchanged; joint public release remains HOLD.
