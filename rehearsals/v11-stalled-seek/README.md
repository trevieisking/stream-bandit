# Stream Bandit V11: one-shot recovery for stalled seeks

Standalone experiment. No production player, service, account, or video is used. It exercises HLS.js 1.7.5 using synthetic local 32-second VOD and Chromium. It is not a signed Mux, physical Android, Edge, or long-session result.

Install `hls.js@1.7.5` and `playwright-core` in a disposable copy of this folder; use FFmpeg with libx264, run `bash fixtures.sh`, then `CHROMIUM_PATH=/path/to/chromium node test.mjs`. `results.jsonl` is a full completed run. Advance over 0.12 seconds after the target, not just a resolved request, is the resume marker. One high rendition chunk at the target is deliberately held 2.4s. Regular jumps, a superseding seek, pause, and both versions being slow also run at all three widths.

Result: 2.54s baseline vs 0.84s candidate when only the higher-quality chunk is slow. Responsive seeks do not invoke recovery. The two-slow case took about 5s and only ran one recovery. The 3s quality override deadline restores auto selection, not a guaranteed instant cancellation of the slow lower rendition. Do not ship this prototype as-is; it may trade one slow fetch for another. Next: protect the dual-slow result against the baseline, verify actual private Mux playback on exact candidate bytes, and exercise extended playback and seek/pause/reconnect. Rollback: leave this branch out of the release; the player remains unchanged.

API reference: https://hlsjs.video-dev.org/api-docs/hls.js.hls
