# Stream Bandit source audit: queue producer pass 04

Read-only source at main `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`. Four currently registered queue producers classified across their whole page ranges. This is not proof that all legacy callers are mapped or that the live Player 2 flow works. No runtime checks, deployment or changes to roles, data or playback.

**Placement:** converge only the common queue handoff and common card presentation after proof. Keep separate the playlist, channel, owned creator and collection candidate-selection rules. All four observed producers require at least one playable item, write all three compatibility keys in session and local storage, then open Player 2. Current queue identities differ (playlist name, generic channel queue, own channel name or collection name); keep the source marker and selected order. Browser queue storage isn't the authority for who can access a video. No retention or destructive key change in the audit.

## Playlists

| Exact lines | Responsibility | Disposition |
| --- | --- | --- |
| [1–222](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/playlists-global-helpers-v7-5-2-test.html#L1-L222) | Layout, groups, owner tools, card/filter controls, styles and imports | Share Watch presentation, not editing permissions; retain Playlists deep link. |
| [223–317](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/playlists-global-helpers-v7-5-2-test.html#L223-L317) | Metadata, anonymous/owned/library projections, entitlements, reads and linkage | Keep playlist ownership and existing collection of videos; align resulting queue only after verifying data boundaries. |
| [318–414](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/playlists-global-helpers-v7-5-2-test.html#L318-L414) | Card and account feedback, forms, selection and rendering | Keep browsing and workspace editing distinct in the same product; ensure selection state survives navigation. |
| [415–454](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/playlists-global-helpers-v7-5-2-test.html#L415-L454) | Queue construction and Play | Keep ordered playable entries and active playlist name. |
| [455–622](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/playlists-global-helpers-v7-5-2-test.html#L455-L622) | Create/update/delete playlist, attach/remove videos, reload | Keep separate deliberate existing operations and permission requirements; no change to records during audit. |
| [623–769](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/playlists-global-helpers-v7-5-2-test.html#L623-L769) | Diagnostics, shared counts, tabs, event wiring and startup | Hide raw diagnostics only after preserving protected support; keep exact data and lifecycle contracts. |

## Channels

| Exact lines | Responsibility | Disposition |
| --- | --- | --- |
| [1–234](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/channels-global-helpers-v7-5-3-test.html#L1-L234) | Page structure, tabs, controls, styles and imports | Keep Channels deep link; surface editing under authorised Studio. |
| [235–372](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/channels-global-helpers-v7-5-3-test.html#L235-L372) | Normalisation, client/profile/entitlements, profile and extra-channel assembly, selection | Keep profile channel distinct from extra channels and preserve current browse rules. |
| [373–433](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/channels-global-helpers-v7-5-3-test.html#L373-L433) | Cards and profile/extra-channel forms | Reuse UI components where contracts match; distinct submitting actions remain. |
| [434–473](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/channels-global-helpers-v7-5-3-test.html#L434-L473) | Queue construction and Play | Keep selected channel video order and channel queue intent. |
| [474–572](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/channels-global-helpers-v7-5-3-test.html#L474-L572) | Render, diagnostics and card wiring | Keep audience-appropriate controls, feedback and selected channel. |
| [573–739](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/channels-global-helpers-v7-5-3-test.html#L573-L739) | Save profile or extra channel, delete, move video via existing RPC, refresh and load | Preserve ownership and no implicit upload, publish or placement writes from viewing. |
| [740–844](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/channels-global-helpers-v7-5-3-test.html#L740-L844) | Tabs, helper/save counters, events and startup | Reconcile helper consumers before replacing shell presentation. |

## My Channel

| Exact lines | Responsibility | Disposition |
| --- | --- | --- |
| [1–229](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/my-channel-clean-machine-v7-12-47-test.html#L1-L229) | Page markup, style, workspace dashboard and imports | Keep creator My Channel link, organised under Studio without collapsing its own account gate. |
| [230–353](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/my-channel-clean-machine-v7-12-47-test.html#L230-L353) | Format and client helpers, profile/owned video/submission loads and entitlements | Keep account-specific video/submission views; do not turn them into viewer catalogue or a public profile. |
| [354–392](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/my-channel-clean-machine-v7-12-47-test.html#L354-L392) | Channel naming/form, profile/video/submission cards and visible videos | Retain ordinary profile-channel fields, existing rules and owned context. |
| [393–431](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/my-channel-clean-machine-v7-12-47-test.html#L393-L431) | Queue construction and Play | Preserve the specifically visible set, profile channel name and ordering. |
| [432–474](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/my-channel-clean-machine-v7-12-47-test.html#L432-L474) | Dashboard rendering and role-aware controls | Keep rendering distinct from profile writes. |
| [475–558](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/my-channel-clean-machine-v7-12-47-test.html#L475-L558) | Profile save, explicit clear and reload | Preserve deliberate actions and confirmation; do not run writes during source audit. |
| [559–659](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/my-channel-clean-machine-v7-12-47-test.html#L559-L659) | Tabs, helper/save counts, event wiring and startup | Keep navigation and local viewer/creator state while reusing shell conventions. |

## Collections

| Exact lines | Responsibility | Disposition |
| --- | --- | --- |
| [1–222](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/collections-clean-machine-v7-12-51-test.html#L1-L222) | Page layout, tabs, style and imports | Keep Collections as browsable, with protected management controls scoped to existing roles. |
| [223–253](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/collections-clean-machine-v7-12-51-test.html#L223-L253) | Normalization, role/ownership checks, client/load, links and selectable videos | Keep ownership, eligible group video selection and existing linkage logic. |
| [254–264](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/collections-clean-machine-v7-12-51-test.html#L254-L264) | Cards, forms, preview, permission/status UI and event selection | Reuse visual form/card patterns while preserving selection, ownership and current attachment list. |
| [265–266](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/collections-clean-machine-v7-12-51-test.html#L265-L266) | Queue construction and Play | Keep active collection name/order and exact playable subset. |
| [267–273](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/collections-clean-machine-v7-12-51-test.html#L267-L273) | Artwork upload, collection save/remove, video attach/remove and reload | Retain storage and existing action boundaries; no uploads or writes during audit. |
| [274–284](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/collections-clean-machine-v7-12-51-test.html#L274-L284) | Diagnostics, counts, helpers, tabs, wiring and bootstrap | Retain behaviour and protected diagnostic fallback, not raw debug text in ordinary navigation. |

**Next:** trace non-menu/legacy queue callers using all three keys and dependency references, then scope exact shell/authority imports. Preserve earlier Back fallback candidate work without deploying it under the freeze.
