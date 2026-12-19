# Player smoke tests

The V11.0.001 Build 018 player shell at c16c217fdb9f7381f3f36657b43c1f42dbd98bd0 decoded generated HLS in Chromium at 390px and 1366px. Play advanced beyond one second, and playback advanced again after a seek to five seconds. This uses the pinned HLS.js dependency for the test, not the old static fixture source.

Generate reproducible input without copyrighted films:
```sh
mkdir -p sample
ffmpeg -y -f lavfi -i 'testsrc2=size=426x240:rate=24' -f lavfi -i 'sine=frequency=440:sample_rate=44100' -t 8 -c:v libx264 -pix_fmt yuv420p -preset ultrafast -b:v 240k -g 48 -keyint_min 48 -sc_threshold 0 -c:a aac -b:a 64k -hls_time 2 -hls_list_size 0 -hls_playlist_type vod sample/index.m3u8
npm ci --ignore-scripts
V11_BUILD_DIR=/path/to/build-018 node local-hls-smoke.mjs
```

The documented public Mux demo's manifest returned HTTP 200 to a direct HTTP client; this local Chromium's direct request returned ERR_EMPTY_RESPONSE. Do not count that as a Mux playback pass or evidence that the provider is down. This branch did not send Mux credentials, use the real catalogue or upload any asset.
