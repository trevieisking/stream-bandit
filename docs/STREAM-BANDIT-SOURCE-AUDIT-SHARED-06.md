# Stream Bandit source audit: shared menu and access pass 06

Read-only source at main `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`. Nine files classified by purpose and exact line range. Consumer coverage and real runtime access remain separate and unresolved. No live access checks, account reads, sign-in, permissions or code changes.

**Design decision:** the tray can share a visual style, but it must not combine sign-in UI, account display, entitlement calculation, route decision and protected-page presentation into one new gate. The existing generic protected-page presenter calls a separate authority decision module; the Builder owns a separate scoped route presenter. The Header Shell also handles live account, search and saved counters, so it cannot be replaced wholesale by CSS or a new list of links. Keep existing account, role and server checks unchanged and use fixture-based parity proof after the audit.

## General sign-in gate

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–101](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-auth-gate-v7-13-001.js#L1-L101) | Setup, SDK/config resolution and client initialization | Preserve common sign-in/client flow; do not replace it with header state. |
| [102–192](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-auth-gate-v7-13-001.js#L102-L192) | Profile normalization, approval, existing owner recovery and profile read | Keep recovery and role interpretation in their own private support workflow; no parameter, role or recovery changes. |
| [193–278](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-auth-gate-v7-13-001.js#L193-L278) | Search input intent, autofill isolation and credential form clearing | Retain real query parameters and prevent credential text appearing in search. |
| [279–364](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-auth-gate-v7-13-001.js#L279-L364) | Gate UI, stylesheet, status, open/close | Reuse only accessible interaction and plain wording; keep gate as a separate boundary from the tray. |
| [365–477](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-auth-gate-v7-13-001.js#L365-L477) | Signed-out state, session observers and sign-in/approval decision | Preserve session-change behaviour and expected sign-out state. |
| [478–635](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-auth-gate-v7-13-001.js#L478-L635) | Enforcement, email/password, reset, logout, event wiring and startup | Retain current supported flows; inventory every current caller before changing wiring. |

## Entry-route gate

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–46](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-auth-entry-gate-v7-13-001.js#L1-L46) | Setup, account/plan parsing and client | Retain separately from the general sign-in gate until its own serving route set is known. |
| [47–84](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-auth-entry-gate-v7-13-001.js#L47-L84) | Route selection, login target, session/UI state and blocked presentation | Keep route-specific states and established deep-link flow; do not use presentation state as permission. |
| [85–178](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-auth-entry-gate-v7-13-001.js#L85-L178) | Role decision, profile read and startup checks | Keep existing user, creator, admin and owner distinctions; record live/static differences without changing authority. |

## Account authority

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–14](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-account-authority-v7-12-273.js#L1-L14) | Bootstrap, shared config and client | Preserve separation from the header's visual cache. |
| [15–22](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-account-authority-v7-12-273.js#L15-L22) | Masked display, owner/admin flags, profile read and exported state | Retain account status and authority contract; avoid copying account fields into ordinary UI/diagnostics. |

## Entitlements

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–161](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-entitlements-v7-12-269.js#L1-L161) | Tier aliases, feature flags and limits | Keep read-only capability evidence. Pricing Matrix is not permission to change these flags or turn on payments. |
| [162–209](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-entitlements-v7-12-269.js#L162-L209) | Type/permission normalization and ownership helpers | Keep current mapping until the contract is verified across consumers. |
| [210–330](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-entitlements-v7-12-269.js#L210-L330) | Resolved capabilities, usage counts and descriptions/export | Reuse verified result semantics, not a new role map in the tray. |

## General protected page presenter

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–12](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-protected-page-v7-12-273.js#L1-L12) | Loads authority gate, renders decision, applies page presentation | Keep protected presenter. Do not move enforcement into navigation or expose diagnostic/account details. |

## Web Builder protected routing

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–73](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-protected-page-v7-12-265.js#L1-L73) | Setup, path/slug lookup, script loaders, config and client | Keep owned slug and separate Builder route selection; never treat a supplied page label as ownership. |
| [74–128](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-protected-page-v7-12-265.js#L74-L128) | Role/permission parsing and route metadata | Preserve creator/owner distinctions and explicit approval holds. |
| [129–171](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-protected-page-v7-12-265.js#L129-L171) | Reads authority, checks profile and resolves gate decision | Keep separate from Admin access and public published Preview. |
| [172–236](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-protected-page-v7-12-265.js#L172-L236) | Locked presentation, page startup and exported state | Retain existing presenter and exact owned-route access; share ordinary styling only. |

## Library Editor route access map

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–24](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-supabase-editor-test-route-lock-v7-12-278.js#L1-L24) | Protected editor route metadata, canonical lookup and all-routes API | Keep exact protected route intent and its version history. |
| [25–46](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-supabase-editor-test-route-lock-v7-12-278.js#L25-L46) | Config bridge, initialization and exported map | Do not turn a map entry into a role grant or make it the only protected route control. |

## Shared header/menu shell

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–79](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-header-shell-v7-12-156.js#L1-L79) | Routes, aliases, groups, selection, text/file helpers | Move presentation to tray only after preserving legacy route handoffs. Keep published, owned and protected links distinct. |
| [80–235](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-header-shell-v7-12-156.js#L80-L235) | Config/SDK loading and profile/cache display lifecycle | Keep approved client and neutral identity states. Treat display cache as visual only. |
| [236–325](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-header-shell-v7-12-156.js#L236-L325) | Account chip and logo/avatar rendering | Retain exact Stream Bandit logo and established identity presentation; no public profile data copied into assets. |
| [326–411](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-header-shell-v7-12-156.js#L326-L411) | Theme, old shell compatibility and header styles | Reuse scoped styles and accessibility; do not disturb Owner, Builder or global themes. |
| [412–517](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-header-shell-v7-12-156.js#L412-L517) | Header, drawer build/open/close and global search | Use one accessible tray surface and proper active link; keep Back, query, search target, and focus/close contracts. |
| [518–607](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-header-shell-v7-12-156.js#L518-L607) | Account panel, status, focus and action wiring | Keep sign-in/out shortcuts accessible; no auth writes when opening panel. |
| [608–725](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-header-shell-v7-12-156.js#L608-L725) | Auth/profile refresh, sign-in link, sign-out and display state | Preserve sign-in semantics and existing account menu actions; separate navigation redesign from session control. |
| [726–831](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-header-shell-v7-12-156.js#L726-L831) | Saved counts, compatibility patch and event wiring | Keep count updates family-specific and preserve relevant old caller hooks. |
| [832–941](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-header-shell-v7-12-156.js#L832-L941) | Refresh, profile event hooks, bootstrap and exposed shell API | Account for all consumers before switching components. Retain the original as rollback. |

## Authority decision dependency

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–13](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-authority-gate-v7-12-273.js#L1-L13) | Route alias resolution and dependencies | Keep exact route identity; verify caller mappings across Watch, Studio and Admin. |
| [14–23](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-authority-gate-v7-12-273.js#L14-L23) | Plan/permission interpretation, allow decision, exported function | Keep as permission decision layer separate from display and data authority. No changes during the audit. |

**Next:** inventory the route consumers and independent Web Builder/site ownership contracts. Keep both live deployments frozen. Archived or older routes remain evidence; don't remove until each active or unresolved caller is accounted for.
