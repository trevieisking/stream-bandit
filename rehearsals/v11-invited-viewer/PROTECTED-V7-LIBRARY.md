# Protected V7 Library and Continue Watching rehearsal

The test runner checks the two original V7 HTML blobs from
cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d, then transforms their layout in
memory. It drops the old scripts for this private draft and loads only one
new metadata client. The separate protected route sends minimal metadata,
does not carry old player URL parameters, and only returns the sample
viewer's approved item and scoped resume position. Public cards are explicitly
approved, signed-in details are access checked, and raw poster and media
references are not included. This is not a full V7 replacement: the old
player handoff, provider playback, original helpers, Save controls and real
sign-in integration are purposely not enabled in this test.

Run node legacy-metadata.browser.mjs with V7_LEGACY_DIR pointing to the pinned
Library and Continue Watching source directory and local Playwright/Chromium.
Passed 320, 390 and 1366px: signed-out public cards, approved own Library
and own protected Details/Continue Watching, cross-viewer denial, local search,
and retained view cleared after access removal. No outbound browser calls,
real records, credentials, playback or deployment.

For a real privacy correction, stage a signed-in player endpoint (and
controlled handling for previously distributed links), verify all legacy
routes that depend on the original media fields, and ensure rollback keeps
the narrowed privacy policy. Do not interpret a working local Library or a
disabled Play button as proof that real media is contained.
