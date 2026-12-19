# Joined V11 Save and Continue Watching rehearsal

Use the existing joined loopback visual/Library instructions. Set V11_WRITES_DIR
to the pinned account write source at 666051fc3b4ec140087e3be26ceccff2cede4685,
then run joined-account-writes.browser.mjs with Playwright and PGlite installed
(PGLITE_MODULE may be set to the module path). Both unchanged account write and
progress fence modules matched their exact GitHub blobs. The UI for writing
here is visibly labeled fictional and intentionally separate from the unchanged
Watch screen. Reads go through the pinned Library route backed by the same local
disposable database. The host does not create any tables, write users' data or
call external providers. The write option is off when not configured.

At 320, 390 and 1366px Chromium verified that Like, Favourite and Watchlist
can each be added twice without duplicate cards and removed; Continue Watching
saved 67 seconds, rejected a stale tab's 12 seconds, then accepted a deliberate
20-second rewind from a newly read revision. After signing out and back in,
Continue Watching rendered 0:20 from the database. Sign-out and suspension
denied further writes, the second fixture actor's rows stayed unchanged, and no
outside calls were emitted. This is not approval to start real writes or evidence
that the production player/screen sends these events. Real provider, exact
release, role/permission and hosted rollback gates remain open.
