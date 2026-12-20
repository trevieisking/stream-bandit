# Joined tab clearing rehearsal

Opt in with guardTabs in the loopback rehearsal. No changes to the pinned,
unmodified Watch or real owner Library. The connected fictional Watch/Player
and sample Library remember only the fixture session generation in memory.
Sign-out sends a same-browser notification only after the server confirms it;
each retained tab verifies its generation and clears rendered data if access
ended. Watch removes Continue Watching and the sample card state, Player stops
and removes the media element, and Library clears cards, artwork and saved
lists. Focus and restoration check the same server endpoint; losing
connectivity ends the local display. No private material is present.

Run joined-tab-session.browser.mjs with the settings in JOINED-WRITES.md.
Chromium 320/390/1366 checks confirmed sign-out propagation to retained
sample tabs, a distinct browser's signed-in view surviving another browser's
logout, focus rechecking suspension, Back not restoring the old shelf, and
offline clearing the companion Library. The headless focus and offline events
are explicitly triggered. This is not evidence of instant suspension while a
tab is left continuously foregrounded, of a cross-device push, or of real
Supabase/Mux permissions. The HLS fixture has its own existing renewal test.
