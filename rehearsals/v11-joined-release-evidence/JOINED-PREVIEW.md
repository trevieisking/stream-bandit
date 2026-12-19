# Joined V11 loopback rehearsal

Visual baseline: 976b44657df16e99db6bc1b1bb5f94ffc1a70753. Library: 052eb16021dcb576131ca36545a47dee2aa695ed. Watch page, common script and stylesheet, and five Library runtime files matched GitHub source blobs. Set V11_VISUAL_DIR and V11_ACCOUNT_DIR to the respective pinned directories and run node joined-preview.browser.mjs with Playwright.

PASS in Chromium at 320, 390 and 1366px: exact Watch HTML; fictional sign-in, Library, Continue Watching and Likes; sign-out; denial on next read after suspension and Back/Forward without old records; no outside requests or horizontal overflow; writes and non-runtime files not served. Localhost only; sample button has no credential fields. Browser host uses an in-process fixture, not a live account. Mux and write adapters stay disconnected. Live provider verification, deployment parity and rollback remain open.
