# V11 seek reference: stock Mux Player, same local stream
     
This compares the stock Mux Player web component 3.14.1 and the unchanged V11-like HLS.js 1.7.5 baseline with the same generated 32-second VOD at desktop width. One active tab and a new browser context per trial. No remote requests, tracking, paid delivery, Mux asset or production site. Seconds until the image progresses past the requested position, not merely until the seek reports complete.

| Delay at seek target | Stock Mux auto | V11 baseline auto | Stock Mux lower rendition only |
| --- | --- | --- | --- |
| None | 0.14 s | 0.14 s | 0.12 s |
| Higher rendition held for 2.4 s | 2.42 s | 2.55–2.56 s | 0.14 s |
| Higher held 2.4 s, lower held 4.1 s | 2.43 s | 2.55–2.56 s | 4.12 s |
| Higher held 12 s, lower responds immediately | No advance within the 9 s observation window; no lower target chunk requested | Same | Not run |

Both automatic trials requested the higher rendition at the target. These results show the brief high-quality pause is not distinctive to V11 and stock Mux alone does not guarantee quick recovery from an intentionally stalled response. The reported long-playing incident on Edge has not been reproduced. Treat it separately from short buffering. Promotion needs a no-regression comparison on the *same* authorized media and network, start/seek/pause/resume, an uninterrupted long watch test without surprise charges, and verified signed playback. Check clean Edge/prodlike Chromium with one player tab before optional multi-tab load tests. A long stall must recover on its own or provide a clear retry at the same point; never hang silently. Do not use shorter normal buffering as a reason to force lower quality.

## Reproduce

After the main fixture setup, install `@mux/mux-player@3.14.1` in the disposable directory and copy `node_modules/@mux/mux-player/dist/mux-player.js` to `package/dist/`. Run `compare.mjs`; separate `compare-hung.mjs` intentionally records both missed 9-second deadlines and exits nonzero. See [Mux Player API](https://www.mux.com/docs/guides/player-api-reference/html).

```jsonl
{"player":"hls","quality":"auto","mode":"normal","ms":144,"chunks":["/hi/10.ts"]}
{"player":"mux","quality":"auto","mode":"normal","ms":143,"chunks":["/hi/10.ts"]}
{"player":"mux","quality":"low","mode":"normal","ms":121,"chunks":["/lo/10.ts"]}
{"player":"mux","quality":"auto","mode":"normal","ms":144,"chunks":["/hi/10.ts"]}
{"player":"hls","quality":"auto","mode":"normal","ms":142,"chunks":["/hi/10.ts"]}
{"player":"hls","quality":"auto","mode":"slow","ms":2563,"chunks":["/hi/10.ts"]}
{"player":"mux","quality":"auto","mode":"slow","ms":2421,"chunks":["/hi/10.ts"]}
{"player":"mux","quality":"low","mode":"slow","ms":143,"chunks":["/lo/10.ts"]}
{"player":"mux","quality":"auto","mode":"slow","ms":2421,"chunks":["/hi/10.ts"]}
{"player":"hls","quality":"auto","mode":"slow","ms":2552,"chunks":["/hi/10.ts"]}
{"player":"hls","quality":"auto","mode":"both","ms":2551,"chunks":["/hi/10.ts"]}
{"player":"mux","quality":"auto","mode":"both","ms":2431,"chunks":["/hi/10.ts"]}
{"player":"mux","quality":"low","mode":"both","ms":4118,"chunks":["/lo/10.ts"]}
{"player":"mux","quality":"auto","mode":"both","ms":2427,"chunks":["/hi/10.ts"]}
{"player":"hls","quality":"auto","mode":"both","ms":2555,"chunks":["/hi/10.ts"]}
```
