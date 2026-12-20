# Stream Bandit review bundle · offline evidence

This reproducible package combines the previously pinned V11 loopback build
with the later review addenda: V7 protected Library and player, fictional
invite separation, catalogue privacy and protected metadata, native PostgreSQL
races, and generated Mux upload and playback. These are source-pinned
rehearsals. Nothing in this archive is approved or designed for deployment.
No real account data, provider setup, private films or production secrets
belong in it.

REVIEW-PINS.json specifies exact source revisions and file hashes. Set up a
local JSON object mapping its source group names to the corresponding checked
directories. Add media (directory with the exact generated fixture MP4) and
prior-pack (directory with the pinned earlier archive named a.tgz). Build with
Python 3: python assemble-review.py --roots SOURCE-MAP.json --output REVIEW.tgz.
Use the same Python/zlib release for byte-identical archive comparison.

Extract to a blank local directory and run node verify-review.mjs. Set local
PG_BIN_DIR and CHROMIUM_EXECUTABLE, plus PG_MODULE, PGLITE_MODULE and
PLAYWRIGHT_MODULE as needed. ffmpeg and tar must be installed. The verifier
checks the archive and source manifests; tests use temporary local hosts and
no live credentials. The earlier seven-document V7 rollback gateway was a
separate check and is not included in this review bundle. Release status:
HOLD until the real catalogue/media containment, provider reach, owner and
invited viewer proof, and hosted rollback are verified.
