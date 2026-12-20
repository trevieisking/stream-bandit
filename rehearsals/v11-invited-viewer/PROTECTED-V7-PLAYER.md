# Protected player handoff for the V7 metadata rehearsal

Optional localhost-only check. Enable with V7_GENERATED_HLS_DIR pointing to the
exact generated HLS directory from the 00:10 V11 rehearsal package;
V7_PLAYER_DIR and V7_HLS_JS select the pinned player adapter and HLS library.
Set V7_LEGACY_DIR and the local Playwright/Chromium selectors as in the V7
Library notes, then run node legacy-metadata.browser.mjs. The default
metadata-only test still runs without these playback variables.

The fixture allows a browser link carrying only the approved sample's title
identifier; never a stored media origin or arbitrary source query. The
server rechecks signed-in viewer access and binds the short-lived generated
clip lease to the current sign-in for both manifest and segments. This
specific fixture uses an opaque session grant, not a live Mux signer.
The old player's original scripts, controls and live write behavior are
not certified by this dedicated handoff rehearsal.

Chromium 320/390/1366 passed: a permitted Library/resume action opens the
protected player and decodes the sample near the approved saved point.
Copied URLs did not play in a different browser; an old raw source parameter
was not accepted. Grant expiry and lost access denied the old stream;
foreground recheck removed its source. The metadata-only variant still
passed at the same widths. No real objects, settings, domains or media
references were used. Production remains on HOLD: validate real private
playback and known old links, and do not restore permissive media grants
as a rollback.
