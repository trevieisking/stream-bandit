# Build 018 clean-browser check

New desktop Chromium profile, one tab, no existing storage. Player HTML, core JS and CSS matched GitHub Build 018 `c16c217fdb9f7381f3f36657b43c1f42dbd98bd0`. Only the media fixture was swapped for a generated 92-second MP4. A contiguous 60.74 seconds advanced from zero without waiting, stall, manual restart, or errors. Then Pause, seek while paused to 78 seconds, resume, jump near end and natural end passed. This is a fresh-browser player smoke test, not Mux delivery, a full-length movie, or Trev's everyday Edge profile.

Rerun alongside [clean-browser.mjs](clean-browser.mjs): make `clean.mp4` in the same directory with FFmpeg `-f lavfi -i testsrc2=size=320x180:rate=24 -f lavfi -i sine=frequency=440:sample_rate=48000 -t 92 -c:v libx264 -preset ultrafast -pix_fmt yuv420p -g 48 -c:a aac -b:a 32k -movflags +faststart clean.mp4`, and point `V11_DIR` to the pinned Build 018 files. Browser package/executable can be selected with `PLAYWRIGHT_MODULE` and `CHROMIUM_EXECUTABLE`.

```jsonl
{"phase":"continuous","elapsed":60.736717,"duration":92,"width":320,"ranges":[[0,60.736717]],"events":["playing"]}
{"phase":"controls","pausedSeek":78,"resumed":true,"nearEndSeek":true,"ended":true,"tabs":1,"externalRequests":0,"pageErrors":0}
```
