# V11 Mux upload receipt: offline verification

The draft transport sends explicit test-only creation settings. Before sending any video bytes it now also requires a waiting receipt that confirms test mode, the expected fixture slot, a signed-only policy, the expected HTTPS origin and the requested timeout. A missing or contradictory confirmation stops the test without sending bytes. The previously reviewed exact upload host, path and approved clip checks are unchanged.

Local Node 24 run: **5/5 suites passed** with no network, including nine negative receipt variants (no transfer) and two forms of positive test confirmation. Transport and test file saved together. The existing browser fixture echoes the request settings; its browser suite was not rerun for this change. [Mux Direct Upload API](https://www.mux.com/docs/api-reference/video/direct-uploads/create-direct-upload)

**Not verified:** real Mux response shape, secret-store setup, private HTTPS playback, actual cost accounting, account access or cutover. This branch is an isolated rehearsal; it has no production change. If Mux does not return enough confirmation, stop rather than lower the gate or use the ordinary upload flow.
