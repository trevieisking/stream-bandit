# V11 package rollback rehearsal

The test gateway switches between seven pinned V7 HTML documents and the
exact extracted V11 bundle identified in PACKAGE-TEST-RESULTS.md, with its
sample database and browser guards enabled. V7 documents come from commit
cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d using the pin file in
rehearsal/v11-v7-route-restore, commit 2c5f9655a2fa95179f9dc6f5b05daa7a5b364952.
The gateway checks both manifests, then verifies the individual legacy blobs
and all packaged checksums before running. It binds to loopback only and
does not expose a browser-callable release selector.

Set V11_PACKAGE_ARCHIVE, V11_PACKAGE_DIR, V11_LEGACY_DIR and V11_LEGACY_PINS.
Use PLAYWRIGHT_MODULE, PGLITE_MODULE and CHROMIUM_EXECUTABLE for the local
test dependencies. Run node joined-package-rollback.browser.mjs.

PASS in Chromium at 390 and 1366px: V7's seven documents match byte for byte
before transition and after rollback. Four selected V7 bookmarks redirect to
the staged equivalent without transferring the old query. Manic Records and
Manic Studio documents still match in both modes. The actual assembled V11
Library, Watch and Player clear their retained views when rechecking the
simulated rollback. V11 reads and writes are no longer served; the generated
HLS source clears when the lease loop next runs. When the test reopens V11
with a fresh isolated instance, the old test session does not regain access.

This is not a deployed rollback. V7 is checked as HTML over the local proxy,
not executed against production. The test resets the disposable V11 database
when discarding the fixture; it does not prove persistence or a migration
rollback for real records. It does not measure edge caches, DNS or production
permissions, and it does not cancel media bytes already buffered before the
test renewal check.
