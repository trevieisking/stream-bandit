# V11 Mux upload receipt: offline verification

The draft transport sends explicit test-only creation settings. Before sending any video bytes it now also requires a waiting receipt that confirms test mode, the expected fixture slot, a signed-only policy, the expected HTTPS origin and the requested timeout. A missing or contradictory confirmation stops the test without sending bytes. The previously reviewed exact upload host, path and approved clip checks are unchanged.

Local Node 24 run: **5/5 suites passed** with no network, including nine negative receipt variants (no transfer) and two forms of positive test confirmation. Transport and test file saved together. The existing browser fixture echoes the request settings; its browser suite was not rerun for this change. [Mux Direct Upload API](https://www.mux.com/docs/api-reference/video/direct-uploads/create-direct-upload)

**Not verified:** real Mux response shape, secret-store setup, private HTTPS playback, actual cost accounting, account access or cutover. This branch is an isolated rehearsal; it has no production change. If Mux does not return enough confirmation, stop rather than lower the gate or use the ordinary upload flow.

## Composed checks · 20 December, 09:40 UK

18 Node and PGlite cases passed against generated fixtures, including the two new transport-to-playback cases at `01844e4d947506f990a75f6d3c62e6aa8c145c2d`. A separate Chromium 131 check also passed at 390 and 1366 CSS px. The browser harness used only a local test-only digest substitution for a fresh, fully decoded four-second video and HLS.js 1.7.5; no production source or pinned repository fixture was modified. Two tabs allocated once, verified bytes were decoded, processing remained unplayable, and a public-policy fixture, unrelated browser and sign-out stayed blocked. These are local simulated-provider tests; real Mux, live media, hosting credentials and promotion are not verified.
