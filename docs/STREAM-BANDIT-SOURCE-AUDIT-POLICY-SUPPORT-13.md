# Stream Bandit source audit: Policy, account settings and Admin support pass 13

Read-only source at `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`. Eight files classified by source range. No policy, account, settings or production data changed or read. No tools in the website or real scan, probes, requests or deploy run.

**Two useful distinctions for the master plan:**
- The Policy Reader displays “not published” before it finishes checking for the published document. Keep that separate from a genuine no-document result and an error in a future fix. No policy text or publication status should change to fix the loading message.
- Admin’s **Scan All** includes real database read checks, not only source/route inspection. Keep routine audits static under the freeze, and keep reports in protected support. An HTTP status, heuristic source match or successful proof call does not certify role or feature parity.

## Policy Documents Centre

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–87](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/policy-documents-centre-v7-12-119-test.html#L1-L87) | Document centre shell, navigation and tool imports | Keep one Policy landing from Help, with Admin editing linked only where allowed. |
| [88–110](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/policy-documents-centre-v7-12-119-test.html#L88-L110) | Static document entries, render and shell helpers | Keep exact policy navigation and ordinary access; a link is not proof its document is published. |
| [111–132](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/policy-documents-centre-v7-12-119-test.html#L111-L132) | Diagnostics, handlers and boot | Keep optional support evidence away from ordinary policy reading. |

## Policy Reader

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–35](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/policy-reader-v7-12-119-test.html#L1-L35) | Reader markup, roles/settings helpers and document choices | Keep public document lookup as its own surface, separate from Admin editing. |
| [36–43](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/policy-reader-v7-12-119-test.html#L36-L43) | Slug, fallback content, published-row read, document rendering | Separate loading, no published document, and actual fetch failure. Source currently starts by showing the unpublished fallback while the request is still pending. |
| [44–53](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/policy-reader-v7-12-119-test.html#L44-L53) | Helpers, diagnostics, buttons and startup | Keep shortcuts and accessible error/status language. No change to published text. |

## Policy Admin Editor

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–25](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/policy-admin-documents-v7-12-120-test.html#L1-L25) | Admin document editor, buttons, status and policy tools | Keep inside Admin → Policy. Reader and editor must not share privileges. |
| [26–29](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/policy-admin-documents-v7-12-120-test.html#L26-L29) | Dense implementation: session/role check, list/detail, save/status override, seed defaults, preview and boot | Preserve deliberate save and publish, missing-default creation and review flag. A write button is not a harmless Preview. Do not run any actions while auditing. |

## Settings / Platform Control Hub

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–303](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/settings-platform-control-hub-v7-12-85-test.html#L1-L303) | Hub structure, role-mixed destinations, styles and dependencies | Preserve ordinary settings metadata and owner-only links separately. One hub must not give one role the other's capabilities. |
| [304–364](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/settings-platform-control-hub-v7-12-85-test.html#L304-L364) | Route catalogue, counters and section tabs | Keep valid destinations and useful account categories; remove duplicate menu display only after proof. |
| [365–429](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/settings-platform-control-hub-v7-12-85-test.html#L365-L429) | Shared saves counters and settings/theme/brand helper connections | Reuse only existing display and update contracts. |
| [430–529](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/settings-platform-control-hub-v7-12-85-test.html#L430-L529) | Reports, event wiring and boot | Keep developer proof optional and protected; retain ordinary account navigation. |

## Account Settings entry loader

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–35](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/profile-settings-live-ready-v7-12-90-test.html#L1-L35) | Page status, auth scripts and historical source reference | Preserve sign-in and fallback. |
| [36–72](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/profile-settings-live-ready-v7-12-90-test.html#L36-L72) | Wait for guard, fetch legacy application and rewrite its shell references | Keep expected guard and dependency. It is not a second account-settings app. |
| [73–91](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/profile-settings-live-ready-v7-12-90-test.html#L73-L91) | Preflight decision and loader startup | Do not execute the fetched source in the audit; review the implementation separately. |

## Live Readiness

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–41](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/live-readiness-global-helpers-v7-10-2-test.html#L1-L41) | Protected dashboard markup, route groups and imports | Keep optional Admin Support evidence, not a user-facing checklist. |
| [42–48](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/live-readiness-global-helpers-v7-10-2-test.html#L42-L48) | Cards, status and shared-shell helpers | Keep simple summaries separate from publication claims. |
| [49–59](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/live-readiness-global-helpers-v7-10-2-test.html#L49-L59) | Explicit route fetch checks, reports and wiring | A route being reachable cannot prove controls or audience behaviour. Do not run live checks under this freeze. |

## Current Routes Registry and Support scanner

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–59](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/all-pages-version-registry-v7-12-122-current-routes-test.html#L1-L59) | Registry layout, source groups, table expectations and scanner state | Keep protected. Mark source checks as evidence, not permission or deploy proof. |
| [60–81](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/all-pages-version-registry-v7-12-122-current-routes-test.html#L60-L81) | Lexical source inspection, HTTP check, table/feature presentation and issues | Source text matching is heuristic. A listed writer or keyword is not evidence of a performed write. |
| [82–96](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/all-pages-version-registry-v7-12-122-current-routes-test.html#L82-L96) | Redaction, client/runtime proof setup, read probes, result classification and output | Read-only at the app level still entails contacting live tables. Keep this distinct from static inspection and don't run it now. |
| [97–115](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/all-pages-version-registry-v7-12-122-current-routes-test.html#L97-L115) | Scan route/file/all dispatch, support reports/clipboard/export and startup | Scan All combines route/file checks with live database read checks. Keep exports protected; don't present it as part of ordinary Admin navigation. |

## Underlying Profile / Account Settings implementation

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–52](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/profile-settings-complete-v7-0-4-test.html#L1-L52) | Account layout, shell/dependencies, account context and preferences controls | Keep ordinary personal settings separate from owner controls and moderation. |
| [53–77](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/profile-settings-complete-v7-0-4-test.html#L53-L77) | Formatting, modal/status/helper functions, cache and header identity | Preserve masked/appropriate display, avatar/banner rendering and account context without copying profile data. |
| [78–83](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/profile-settings-complete-v7-0-4-test.html#L78-L83) | Session/magic link/sign-out, profile read/create and explicit profile save | Retain intentional account controls; not a passive read or a sign-in test now. |
| [84–93](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/profile-settings-complete-v7-0-4-test.html#L84-L93) | Avatar/banner selection and preview, storage and profile writes, browser preferences | Keep selected files local until explicit user action and retain local preference semantics. |
| [94–108](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/profile-settings-complete-v7-0-4-test.html#L94-L108) | Export, actual deletion-request submission, diagnostic checks, event handling and startup | Scope exports and deletion requests separately. A deletion request is not the same as privileged deletion; no test, request, upload or export under audit. |

**Next:** finish the remaining current support, media and settings routes, then expand into old/unlinked code using the pinned index and dependency evidence. Keep ordinary account controls, protected Admin and the independent Chatternet lane separate.
