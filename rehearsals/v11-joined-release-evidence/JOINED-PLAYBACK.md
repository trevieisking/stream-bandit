# Joined V11 generated playback, 19 December 2026

The existing loopback rehearsal optionally serves the exact lease controller and
HLS adapter from 25869216e9c61bf510452728b645a4eb2020b4ea. Both matched the
GitHub source blob hashes. An explicitly labeled fictional sign-in gives the
browser an HttpOnly, same-site fixture session; no real credential input is
available. The additional controller maps the synthetic stream URL back to
localhost. No request leaves the loopback host. Every manifest and segment checks
the current fixture session and its short-lived grant.

Run with V11_VISUAL_DIR and V11_ACCOUNT_DIR as in JOINED-PREVIEW.md. Set
V11_PLAYBACK_DIR to a checkout of the pinned playback directory, and V11_HLS_FILE
to the installed hls.js 1.7.5 distribution (dist/hls.min.js). Create a disposable
copy of the playback directory and generate its sample into an empty sample/
using the following command. Run node joined-playback.browser.mjs with Chromium
and Playwright.

```sh
cd "$V11_PLAYBACK_DIR"
mkdir sample
ffmpeg -loglevel error -f lavfi -i testsrc2=size=426x240:rate=24 \
  -f lavfi -i anullsrc=channel_layout=stereo:sample_rate=48000 \
  -t 8 -c:v libx264 -pix_fmt yuv420p -g 48 -sc_threshold 0 -c:a aac \
  -f hls -hls_time 2 -hls_playlist_type vod \
  -hls_segment_filename sample/index%d.ts sample/index.m3u8
```

Chromium PASS at 320, 390 and 1366px: no unsigned access, generated video decodes,
another browser cannot reuse the manifest URL, the prior grant stops working
after renewal, playback continues near its prior position, expiry while paused
clears the source, sign-out elsewhere denies the next play, Back cannot restore
the video source, and suspension at renewal denies playback and clears the
source. This does not prove immediate removal of already buffered content outside
the tested expiry/renewal boundary. The pre-existing no-playback optional mode
still passes its three widths. No production assets, live signer, hosted preview,
real account data or writes were used. Continue with isolated account writes next.
