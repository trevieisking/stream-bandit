# Stream Bandit source audit: shared helper consumers pass 07

Read-only source inventory at [main `cbbcf173`](https://github.com/trevieisking/stream-bandit/tree/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d). The [consumer index](STREAM-BANDIT-SOURCE-AUDIT-ACCESS-CONSUMERS.tsv) covers **609 tracked HTML pages**, including the 68 files in the earlier route check. Each row records separately a direct local script tag and a remaining literal filename reference. These are structural facts about the source, not evidence of loaded scripts, deployment, permissions or route availability. No live requests, sign-in, user data, credentials, code execution, migration or edits to runtime.

**Coverage:** 92 pages directly name one or more of the ten helper files (56 of the earlier 68). The other 12 earlier pages do not directly include those particular helpers. That is not an access finding: route checks can be inline, dynamically loaded, or implemented in another layer. One unclassified page mentions a helper as a non-direct source reference. 42 adjacent-project HTML pages had no direct match for this helper set; that does not certify their different dependencies.

| Helper | Direct HTML references (all) | Among earlier 68 |
| --- | ---: | ---: |
| Header Shell | 60 | 51 |
| Footer Shell | 60 | 51 |
| General sign-in gate | 55 | 29 |
| Entry gate | 2 | 2 |
| Account authority | 1 | 1 |
| Entitlement mapping | 4 | 4 |
| Protected-page presenter | 14 | 12 |
| Authority gate | 1 | 0 |
| Builder protected-page helper | 1 | 1 |
| Library Editor route map | 2 | 1 |

## Followed source paths and placement decisions

- **Keep presentational changes separate from access.** [Home](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/home-global-helpers-v7-4-4-test.html#L25) and [Search](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/global-search-global-helpers-v7-4-9-test.html#L158) directly load Header, Footer and the general sign-in gate. The [Admin Centre](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/admin-centre-command-deck-v7-12-121-test.html) instead combines shared shells with the protected presenter. The presenter imports the separate [authority decision helper](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-protected-page-v7-12-273.js#L10), which uses [account authority](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-authority-gate-v7-12-273.js#L13). The tray may replace navigation presentation after proof, not any of these role checks.
- **Studio, Pages Manager and Owned Preview are separate contracts.** [Studio](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/overlay-route-truth-machine-v7-12-66-test.html) loads the Builder helper and shared Footer; [Pages Manager](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-pages-manager-owned-v7-12-256-test.html#L14) loads the entry gate and has its own authority routine. [Owned Preview](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-preview-owned-v7-12-257-test.html#L48) has its own inline account and page lookup, so its absence from the direct-tag count is expected. Preserve site/page ownership, selected slug and draft/published distinctions; do not substitute the Admin Centre gate or expose an owned preview as viewer-facing.
- **Do not silently drop indirect Social dependencies.** [Groups](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/groups-social-v7-13-001-test.html#L84) imports a group/event helper that also wires the [existing sign-in gate](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-social-group-event-rpc-remove-v7-13-001.js#L22). Audit this split before separating Social from Stream Bandit; preserve Chatternet’s own intended account checks and keep it separate from legacy Render configuration. This is source evidence only.
- **Protected Library Editor is not just another Library.** [Current Media Editor](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/supabase-library-home-header-form-fix-v7-12-34-test.html#L117-L128) references the shared shells, general sign-in, Media route map and protected presenter. Keep its role and preview behaviour separate from viewer browsing and from the future builder’s eligible media picker.
- **Do not erase unclassified or historical callers.** Source-only inventory is enough to flag the 36 additional direct consumers for deliberate follow-up; it is not enough to conclude which can be archived. Record any dynamic, nested or different-version dependency before moving a shared module.

**Next:** continue the route-by-route source audit with Studio’s owned Pages → Editor → Preview chain, its media handoffs, and exact old/alternate route responsibilities. Keep shared role/state checks untouched and any potentially credential-bearing configuration out of review.
