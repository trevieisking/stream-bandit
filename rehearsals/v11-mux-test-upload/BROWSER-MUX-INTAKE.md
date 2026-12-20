# V11 upload-to-play in a local browser

The fixture uses the pre-existing provider transport, owner and playback
guards, and the scoped PostgreSQL single-slot ledger. The transport receives
only a fictional Mux provider and isolated bucket response. One pinned
four-second generated MP4 is accepted (SHA-256
7450cb67fb67072d5e7510367c00c6fd00832a026d613e9cddeaa73452fb0d56). The same
transferred bytes are repackaged locally into HLS for the test player. No
arbitrary browser upload inputs, Mux credentials, provider IDs or upload links
are delivered or required by the browser.

Run node browser-mux-intake.test.mjs with local ffmpeg, Chromium, Playwright,
and PGlite. Set V11_MUX_CLIP to the pinned generated MP4, V11_PLAYER_DIR to the
guard and HLS adapter in rehearsal/v11-mux-private-playback at 25869216, and
V11_HLS_FILE to the locally installed hls.js 1.7.5 distribution. The process
binds to localhost and closes its test database and temporary media on exit.

PASS with Chromium 390 and 1366px: unauthenticated create denied; two owner
tabs create and transfer only once; compressed upload bytes verified;
waiting/preparing produce no playback grant; a public-policy asset remains
unsigned; the approved first asset plays through the local HLS adapter; a
different browser and the signed-out owner cannot use its manifest. Rendered
upload status does not disclose provider handles or credential-like URLs. No
external requests, billing changes, real files or live V11 deployment.

This is operational rehearsal with a provider double, not actual Mux. Real
verification needs a confirmed isolated development environment and separate
credentials and signing setup. Do not re-use the Stream Bandit production or
Chatternet rehearsal environment as a substitute.
