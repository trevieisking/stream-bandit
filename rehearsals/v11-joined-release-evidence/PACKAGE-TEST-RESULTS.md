# V11 package: 20 December 00:10 UK check

Recipe commit: 96ca3d328143c09371dce6666b755e9dcee35247. Archive: 659,622 bytes. Two independent builds matched byte for byte (SHA-256 `290697bf4ac1cbb8d187908d70aa26b7892aa1e9afcebf1b6896bcbf9e1ddddc`). Changing one stylesheet in a different extracted copy caused checksum failure before runtime. Runner tested only the fresh extraction. Local toolchain: Node 24.24.0; Chromium 158.0.8127.0; ffmpeg 7.1.6; Playwright 1.62.1; PGlite 0.6.3. No rollout or hosted validation.

```text
PASS 320px: exact Watch bytes, fictional Library/Continue/Likes, sign-out, revoked access, Back/Forward, no external requests, writes or sensitive files.
PASS 390px: exact Watch bytes, fictional Library/Continue/Likes, sign-out, revoked access, Back/Forward, no external requests, writes or sensitive files.
PASS 1366px: exact Watch bytes, fictional Library/Continue/Likes, sign-out, revoked access, Back/Forward, no external requests, writes or sensitive files.
PASS 320px: joined sign-in, decoded generated clip, signed-style grant bound to fixture viewer, renewal near same position, paused expiry, sign-out, Back, suspension, no outside requests.
PASS 390px: joined sign-in, decoded generated clip, signed-style grant bound to fixture viewer, renewal near same position, paused expiry, sign-out, Back, suspension, no outside requests.
PASS 1366px: joined sign-in, decoded generated clip, signed-style grant bound to fixture viewer, renewal near same position, paused expiry, sign-out, Back, suspension, no outside requests.
PASS 320px: database-backed Likes/Favourites/Watchlist add twice/remove, Continue Watching write/readback, stale saves denied, intentional rewind, sign-out and suspension deny, other viewer unchanged.
PASS 390px: database-backed Likes/Favourites/Watchlist add twice/remove, Continue Watching write/readback, stale saves denied, intentional rewind, sign-out and suspension deny, other viewer unchanged.
PASS 1366px: database-backed Likes/Favourites/Watchlist add twice/remove, Continue Watching write/readback, stale saves denied, intentional rewind, sign-out and suspension deny, other viewer unchanged.
PASS 320px: actual V11 Watch buttons and count, persisted in sample Library, other cards stay local, signed-out mutation denied, exact baseline retained.
PASS 390px: actual V11 Watch buttons and count, persisted in sample Library, other cards stay local, signed-out mutation denied, exact baseline retained.
PASS 1366px: actual V11 Watch buttons and count, persisted in sample Library, other cards stay local, signed-out mutation denied, exact baseline retained.
PASS 320px: actual Player pause/refresh/Continue Watching/restart/finished, stale tab and prior sign-in denied, other fixture untouched.
PASS 390px: actual Player pause/refresh/Continue Watching/restart/finished, stale tab and prior sign-in denied, other fixture untouched.
PASS 1366px: actual Player pause/refresh/Continue Watching/restart/finished, stale tab and prior sign-in denied, other fixture untouched.
PASS 320px: confirmed logout clears same-browser Library/Watch/Player; separate browser unaffected, suspension checked on return, Back and offline do not restore protected display.
PASS 390px: confirmed logout clears same-browser Library/Watch/Player; separate browser unaffected, suspension checked on return, Back and offline do not restore protected display.
PASS 1366px: confirmed logout clears same-browser Library/Watch/Player; separate browser unaffected, suspension checked on return, Back and offline do not restore protected display.
✔ a retained old tab cannot save across cutover or rollback (2538.615296ms)
ℹ tests 1
ℹ suites 0
ℹ pass 1
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 2557.880324
PASS: all 7 package suites; 59 files checked.
```
