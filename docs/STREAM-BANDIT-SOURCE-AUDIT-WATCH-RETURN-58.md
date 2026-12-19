# Watch: selected title, older links and fallback destinations

Checked 11 files against pinned main `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d` and two exact files in draft #605 `30e0f265381d48f29df28ab163e3f1a3cbdd4d11`. Source only; no live navigation, playback, save action or deployment.

| Flow | Source evidence | Decision for later approved proof |
| --- | --- | --- |
| Old Details and players | The old Details shell points to an older Details wrapper. Player 1 and Player 2 each have compatibility forwarders. Their script forwarding keeps URL parameters and fragment; their separate refresh targets do not express that forwarding. | Do not assume both approaches preserve the title. Test the exact old links with query and fragment, on phone and desktop, without replacing the legacy route yet. |
| Details identity | Current Details can use address, title/slug and remembered context across its limited catalogue list. | Explicit title ID must win over older cached selections or equal display names. Missing/inaccessible should show unavailable, not play a substitute. |
| Direct-open Back in Browse | Main-source Playlists falls back to Creator Review Queue, while Channels falls back to Playlists. Draft #605 changes only those two no-history defaults to the viewer Hub. | Keep #605 as the bounded candidate, not a fix for the entire journey. Verify normal in-site Back separately from a new-tab/direct entry. |
| Queue paths | Collections falls back to My Channel; My Channel falls back to Channels. Player 2 with no history defaults to Collections. | Verify logical return to the right queue source for Playlists, Channels and Collections. Preserve the selected list and current title; decide a simple viewer fallback only when the source is unknown. |
| Resume and History | No-history Resume falls back to Library, while History falls back to Hub. | Preserve these intentional viewer functions and saved position, and don't merge the routes merely because their layouts resemble one another. |

## Pinned evidence
- [`details-watch-shell-v6-33-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/details-watch-shell-v6-33-test.html) · `4ab681428c343c732b7e3c2f4a2b13f6a22fb3d8`
- [`player-watch-shell-v6-34-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-watch-shell-v6-34-test.html) · `a2cf9cc6efee144a6a13ccb559d1aea8e4f91fb9`
- [`player-2-progress-helper-v6-78-9-4-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-2-progress-helper-v6-78-9-4-test.html) · `ee2b46b3b6e3ee701c57006c961f489077f4460e`
- [`player-2-clean-machine-v7-12-58-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-2-clean-machine-v7-12-58-test.html) · `83dae003e06fa5ab8251a0160fff9bbe14789c44`
- [`details-clean-machine-v7-12-38-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/details-clean-machine-v7-12-38-test.html) · `8b389522fd175b78a0b5d19499a1c161c8072624`
- [`playlists-global-helpers-v7-5-2-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/playlists-global-helpers-v7-5-2-test.html) · `0b44289faedd0d4fe0da09bca6e27ed825e3cc67`
- [`channels-global-helpers-v7-5-3-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/channels-global-helpers-v7-5-3-test.html) · `ac70669b0de7da5f6a83dde84083e0b28fd291ca`
- [`collections-clean-machine-v7-12-51-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/collections-clean-machine-v7-12-51-test.html) · `33e15e34d9f4cb9b84f7446affffa48564a598ac`
- [`my-channel-clean-machine-v7-12-47-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/my-channel-clean-machine-v7-12-47-test.html) · `13ac8b1f913143e9c45b887a2b82bc691bf22f9f`
- [`continue-watching-global-helpers-v7-3-9-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/continue-watching-global-helpers-v7-3-9-test.html) · `0ca4c6441e64afb4f464451c0f0f3faf95ee4d91`
- [`watch-history-global-helpers-v7-4-0-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/watch-history-global-helpers-v7-4-0-test.html) · `c7e5a488c2dc1b8175c49f7846c888a7e754fb9e`

## Checked draft files
- [`playlists-global-helpers-v7-5-2-test.html`](https://github.com/trevieisking/stream-bandit/blob/30e0f265381d48f29df28ab163e3f1a3cbdd4d11/playlists-global-helpers-v7-5-2-test.html) · `b1a34c48bacce0fcee3b2cb0d89a37024ee02175`
- [`channels-global-helpers-v7-5-3-test.html`](https://github.com/trevieisking/stream-bandit/blob/30e0f265381d48f29df28ab163e3f1a3cbdd4d11/channels-global-helpers-v7-5-3-test.html) · `bcafdfd0d1f6669ca768fb619c821d83fc904430`

Next: record the expected viewer return behavior for one private Watch acceptance run and keep #605 isolated. No runtime tests or promotions under the freeze.
