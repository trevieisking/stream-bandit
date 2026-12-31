# V11 snapshot 294 — Creator Studio notification counts, owner-private DEPLOYED

## Current issue and completed connection
Policy Centre original/saved draft downloads were already implemented and tested at snapshot 289; verified current source still contains both, so no duplicate feature. The existing Creator Studio Notifications bell requested full form answers and contact notes/screenshots, then counted bounded lists (40/20), plus full visible creator review overview and a separate pending own website count. This is unnecessarily broad for an aggregate and cannot accurately describe retained rows beyond display limits. New owner-scoped aggregate reads exact retained form status + current V11 site root, current site contact count and all current owner pending non-archived own website reviews; no body, screenshot, title or identity in aggregate. Legacy visible review overview deliberately preserved exactly, pending count only; separate legacy review scope still uses the existing endpoint. Existing account/user owner verification twice, explicit nonanonymous SQL claim, active owner role, no session or scope widening. Old notification UI uses same route, inbox/review navigation and layout. Displays actual totals, not unread counts. Same-tab sign-out/change clears, error refuses false zero, no new permissions for tables.

## Actual native installation
- Original shared Stream Bandit project, schema metadata freshly verified: RLS enabled on site pages/forms/contact/own review; contact & review anon/auth direct SELECT false; existing site root unique index and inbox scoped indexes. No actual owner data read or user rows changed.
- [Exact SQL](./held-notification-count.sql) actual migration `20261226164303_sb_v11_own_notification_counts`, SHA256 8fdbc04819d21882423a94bd63976c3947a52d0671a0eb302405aca23ed6bef4. Actual body md5 a4ea3dedf8fb6aadf060f9eeb20bed35 matches local. Stable SECURITY DEFINER, empty search_path; EXECUTE authenticated true, anon/service false. No data writes, no new table/charge. Existing RPCs and old table permissions unchanged.
- Five [native PG16 checks](./native-test.mjs), fictional 43 forms/23 contacts/53 own pending (above old page limits), second owner, no root/zero, wrong status/site/archive, anon/missing/suspended denied, retained counts after fixture edits, exact ACL. No actual account usage queried.
- [Patch](./candidate.patch) & [browser test](./browser-test.py); 346/346 candidate and exact checkout tests, 44/45 route variants unchanged (only Studio default), zero CSP differences/missing hashes, unsigned 48 endpoints 46×401/2 prior404. Actual Chromium 390/1366 intercepted exact candidate page: count over old limits, prior navigation, zero, malformed/denied, same-tab sign-out, no overflow.
- Source fc16fcd8529d8d8f7c02767ddc3b062be3748b3c, rollback snapshot 293 source 22a6646c7dac6c2c95e90bbbc0aef4a147a65f80, exact archive and deployment id below. Site readback 294 one owner/0 groups/0 external. Hosted unsigned Studio, Library and POST notifications 401. Actual signed-in owner counts not independently fetched; use existing preview bell to check.
- Deployment `appgdep_6b2fef30ba0c819180c67d3c31e1582f` succeeded, saved version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_3602105b732c8191a77ad218d68dfdda`, stored archive sha256:2a898ee5402f11002ac3505eaa8cd28b375df886fe83812e46d63fe59b094ec5. CT staging 6 unchanged, original domain canonical; no public promotion, no new cost, V7 untouched.

## Next
Chatternet Discover/Join/Request/Approval native group lifecycle, exact 16:30 separate policy revision. Accepted prototype only marks pending stale on effective rules/questions or archive, not ordinary title/description/About/cover edits. Use fictional pending request, descriptive edit stays reviewable; rules/question edit blocks stale approval, Update/Cancel with refreshed agreement and answers restricted to exact owner; preserve existing active members, placement below group title (approved Pages PR #151). Actual host access/cutover remains held, no separate paid project.

## Raw results
```
waiting for server to start.... done
server started
PASS Exact true accumulated counts above display windows, private payloads absent, owner and exact site/status scoped
PASS Second owner independent; site root absent gives real zero for its own forms/contacts
PASS Anonymous, missing claim, signed-out, ordinary member and suspended owner denied, direct tables remain private
PASS Contact and form counts track actual retained removals; archive decisions change pending only
PASS Exact role ACL, stable, empty search path and no changes to prior table read grants
5 native checks passed.
✔ connection order and access placeholders only change three private routes; original script and CSP unchanged (78.15751ms)
ℹ tests 346
ℹ suites 0
ℹ pass 346
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 10398.436799
✔ connection order and access placeholders only change three private routes; original script and CSP unchanged (76.008888ms)
ℹ tests 346
ℹ suites 0
ℹ pass 346
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 13012.586216
PASS 390 exact retained counts above old limits, prior inbox/review links, zero, malformed/denied, same-tab sign-out clears, signed-out no request, no overflow/network
PASS 1366 exact retained counts above old limits, prior inbox/review links, zero, malformed/denied, same-tab sign-out clears, signed-out no request, no overflow/network
{
  "routes": 45,
  "unchanged": [
    "stream-bandit-about-v11.0.001-build-018-test.html",
    "stream-bandit-channels-v11.0.001-build-018-test.html",
    "stream-bandit-collections-v11.0.001-build-018-test.html",
    "stream-bandit-details-v11.0.001-build-018-test.html",
    "stream-bandit-genres-v11.0.001-build-018-test.html",
    "stream-bandit-library-v11.0.001-build-018-test.html",
    "stream-bandit-media-library-v11.0.001-build-018-test.html",
    "stream-bandit-my-channel-v11.0.001-build-018-test.html",
    "stream-bandit-owner-v11.0.001-build-018-test.html",
    "stream-bandit-player-v11.0.001-build-018-test.html",
    "stream-bandit-playlists-v11.0.001-build-018-test.html",
    "stream-bandit-queue-v11.0.001-build-018-test.html",
    "stream-bandit-retired-v11.0.001-build-018-test.html",
    "stream-bandit-review-queue-v11.0.001-build-018-test.html",
    "stream-bandit-saved-v11.0.001-build-018-test.html",
    "stream-bandit-search-v11.0.001-build-018-test.html",
    "stream-bandit-settings-v11.0.001-build-018-test.html",
    "stream-bandit-site-contact-v11.0.001-build-018-test.html",
    "stream-bandit-site-inbox-v11.0.001-build-018-test.html",
    "stream-bandit-site-preview-v11.0.001-build-018-test.html",
    "stream-bandit-watch-v11.0.001-build-018-test.html",
    "stream-bandit-creator-pricing-v11.0.001-build-018-test.html",
    "stream-bandit-creator-admin-v11.0.001-build-018-test.html",
    "stream-bandit-platform-owner-admin-v11.0.001-build-018-test.html",
    "stream-bandit-platform-moderation-v11.0.001-build-018-test.html",
    "stream-bandit-policy-centre-v11.0.001-build-018-test.html",
    "stream-bandit-future-pricing-v11.0.001-build-018-test.html",
    "stream-bandit-tools-v11.0.001-build-018-test.html",
    "stream-bandit-artwork-prep-v11.0.001-build-018-test.html",
    "stream-bandit-creator-review-11.002.002-test.html",
    "stream-bandit-submit-video-11.002.001-test.html",
    "stream-bandit-settings-v11.0.001-build-018-test.html?tab=privacy",
    "stream-bandit-settings-v11.0.001-build-018-test.html?tab=accessibility",
    "stream-bandit-studio-v11.0.001-build-018-test.html?mode=legacy",
    "stream-bandit-studio-v11.0.001-build-018-test.html?mode=sample",
    "stream-bandit-studio-v11.0.001-build-018-test.html?mode=account-pages",
    "stream-bandit-studio-v11.0.001-build-018-test.html?mode=account-tool&tool=pages",
    "stream-bandit-studio-v11.0.001-build-018-test.html?mode=account-tool&tool=forms",
    "stream-bandit-studio-v11.0.001-build-018-test.html?mode=account-tool&tool=groups",
    "stream-bandit-studio-v11.0.001-build-018-test.html?mode=account-tool&tool=library",
    "stream-bandit-site-preview-v11.0.001-build-018-test.html?mode=account-pages&page=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "stream-bandit-site-contact-v11.0.001-build-018-test.html?mode=account-contact",
    "stream-bandit-site-inbox-v11.0.001-build-018-test.html?mode=account-pages",
    "stream-bandit-player-v11.0.001-build-018-test.html?id=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa&studioPage=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa&play=1"
  ],
  "changed": [
    "stream-bandit-studio-v11.0.001-build-018-test.html"
  ],
  "fail": [],
  "hashIssues": [],
  "denials": [
    [
      "/v11/api/accessibility-preferences",
      401
    ],
    [
      "/v11/api/account-appearance",
      401
    ],
    [
      "/v11/api/account-artwork-usage",
      401
    ],
    [
      "/v11/api/account-catalogue-usage",
      401
    ],
    [
      "/v11/api/account-closure-impact",
      401
    ],
    [
      "/v11/api/account-cover-usage",
      401
    ],
    [
      "/v11/api/account-plan-status",
      401
    ],
    [
      "/v11/api/account-private-preferences",
      401
    ],
    [
      "/v11/api/account-status",
      401
    ],
    [
      "/v11/api/account-viewing-export",
      401
    ],
    [
      "/v11/api/catalogue-read",
      401
    ],
    [
      "/v11/api/creator-account-contact",
      401
    ],
    [
      "/v11/api/creator-members-draft",
      401
    ],
    [
      "/v11/api/creator-owned-page-read",
      401
    ],
    [
      "/v11/api/creator-pricing-draft",
      401
    ],
    [
      "/v11/api/creator-review",
      401
    ],
    [
      "/v11/api/creator-site-activity",
      401
    ],
    [
      "/v11/api/creator-subscription-drafts",
      401
    ],
    [
      "/v11/api/group-membership",
      401
    ],
    [
      "/v11/api/group-placement",
      404
    ],
    [
      "/v11/api/library",
      401
    ],
    [
      "/v11/api/platform-account-directory",
      401
    ],
    [
      "/v11/api/platform-offers",
      401
    ],
    [
      "/v11/api/policy-draft",
      401
    ],
    [
      "/v11/api/policy-original",
      401
    ],
    [
      "/v11/api/private-copied-playlist-details",
      401
    ],
    [
      "/v11/api/private-creator-genres",
      401
    ],
    [
      "/v11/api/private-creator-groups",
      401
    ],
    [
      "/v11/api/private-draft-contact",
      401
    ],
    [
      "/v11/api/private-group-cover",
      401
    ],
    [
      "/v11/api/private-group-drafts",
      401
    ],
    [
      "/v11/api/private-group-impact",
      401
    ],
    [
      "/v11/api/private-mixed-playlist-draft",
      401
    ],
    [
      "/v11/api/private-playlist-editor",
      401
    ],
    [
      "/v11/api/private-playlist-impact",
      401
    ],
    [
      "/v11/api/private-saved-forms",
      401
    ],
    [
      "/v11/api/private-site-draft-impact",
      401
    ],
    [
      "/v11/api/private-studio-genre",
      401
    ],
    [
      "/v11/api/private-studio-placement",
      401
    ],
    [
      "/v11/api/private-studio-sites",
      401
    ],
    [
      "/v11/api/private-upload-group-append",
      401
    ],
    [
      "/v11/api/private-upload-impact",
      401
    ],
    [
      "/v11/api/private-upload-playlist-append",
      401
    ],
    [
      "/v11/api/site-receipts",
      404
    ],
    [
      "/v11/api/studio-notifications",
      401
    ],
    [
      "/v11/api/studio-release-candidates",
      401
    ],
    [
      "/v11/api/video-rights-draft",
      401
    ],
    [
      "/v11/api/youtube-source",
      401
    ]
  ]
}
7e749f42721bb09d0d39c295667bba007c0989b75182d9db6108d3bcbeacdebf  candidate/dist/server/studio-notifications018.mjs
3fceaa64d829a7f588af063166508793a61388493b308e12f90556f653a7076f  candidate/tests/studio-notifications018.test.mjs
8fdbc04819d21882423a94bd63976c3947a52d0671a0eb302405aca23ed6bef4  held-notification-count.sql
c8e9736c31da0a512a5f952b911fbf65726a36742368d714387c4a7e55b4652a  native-test.mjs
c22fdfd2d6dbdbf2af23ecc8977017b8f5757d50ddb533429c620bd76d3baa28  candidate.patch
e5dc5e1d2e2875d66b1ace0d54491c363e74a11d62d265a90c9ce0c90fac5ba7  browser-test.py
e827f12b0c8f81db37b0c4b10640e584cf8b185b0ce975c3eefa2a0dc818c523  v11-notifications-294.tar.gz

```
