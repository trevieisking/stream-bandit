# SB791 — closure review saved video-link metadata (targeted PASS, local only)

Base actual owner-only snapshot469, source 6e39226f8419af484da48baa385f82a605bfe1d7. Current native Site metadata version469, custom audience 1 owner/0 groups/0 editors/0 external. Scope: existing My Privacy → Review account closure impact, approved lifecycle requirement. No authorization to close, delete or export records. No new database or Edge Function; no actual account data tested.

Actual metadata, read-only, 31 Dec 2026 11:32 UTC: sb_v11_own_closure_impact_v7 MD5 36dabd58995aa1c348ac01de922c8cd3 and sb_v11_own_saved_link_capacity_788 89f8483953d1dca6fae9f5dd1a6e38d7, both authenticated true, anon false. Existing handlers unchanged. After original verified counts, a separate same-origin authenticated read from the existing saved-link capacity API shows active YouTube/Vimeo and MP4/WebM/HLS counts and removed retained metadata counts; it does not inventory external media files/obligations. Existing counts remain on independent unavailable/malformed response (unknown, not zero); auth denial clears everything. Current tab session checked before and after both calls; session swap, hidden, pagehide, stale response fenced. Original Close account stays disabled.

Exact tested candidate source SHA256:
- dist/server/closure-saved-links791.mjs 4e572f720787ccfb475de04fa32e0383576ad1f24cf01d546ffc023e09167362
- dist/server/index.js 4740f0f955140c29c002aec47ebd39ea880827f1a8836d763d937b7f98060f78
- tests/closure-saved-links791.test.mjs 955b97da07b25c418867c9ecc8f6a023d56ef8642a4ce0fb6235f14b604a37a8

Local target 2/2, SHA 5bc106119a6650099fc1b2f84a67a1bf18fdfca24487403ccb4c363b47f63d6a. Genuine Chromium with actual worker served HTML + exact CSP and fictional APIs: 320/390/1366 all PASS, success/zero, malformed and 503 unknown, denied auth cleared, base failure no second read, pending old account cleared, separate account zero, locked closure. SHA 3e8bb000734c9e3f88ff909eb4cf96b7d29c7d3c8054ac0c59e49ece8ed5feb7. No provider traffic or site JS errors. Route audit SHA 48c5f66bafa0c7473b15ad2f0848ca30a969aa6595b973fdc9d3d960012e280e 65 variants: 64 byte-identical, one intended privacy route; CSP and 104 unsigned API checks pass. Target, browser, audit stderr zero. Full retained regression still running. No hosted change yet; keep snapshot469 until all checks pass.
