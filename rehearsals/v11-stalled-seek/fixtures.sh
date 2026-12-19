#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
mkdir -p lo hi package/dist
cp node_modules/hls.js/dist/hls.min.js package/dist/
for band in lo hi; do
  if [[ $band == lo ]]; then size=160x90; else size=320x180; fi
  ffmpeg -v error -y -f lavfi -i "testsrc2=size=$size:rate=24" -t 32 -an \
    -c:v libx264 -preset ultrafast -pix_fmt yuv420p -g 48 -sc_threshold 0 \
    -f hls -hls_time 2 -hls_playlist_type vod -hls_segment_filename "$band/%02d.ts" "$band/index.m3u8"
done
cat > master.m3u8 <<'PLAYLIST'
#EXTM3U
#EXT-X-STREAM-INF:BANDWIDTH=200000,RESOLUTION=160x90
lo/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=700000,RESOLUTION=320x180
hi/index.m3u8
PLAYLIST
