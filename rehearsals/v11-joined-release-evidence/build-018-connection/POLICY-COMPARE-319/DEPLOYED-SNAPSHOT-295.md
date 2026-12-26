# V11 snapshot 295 — Policy Centre exact wording comparison, owner-private DEPLOYED

## Owner requirement and existing state
Trev asked to preserve the seven original policy agreements for review, keep policies accurate as features change and eventually seek solicitor review. Snapshot 289 already connected exact saved and archived download/discard; snapshot 294 still had no direct comparison of the archived V7 wording and the current private saved draft. This increment is a read-only review aid, not legal advice, not a policy rewrite or public release.

## Connection
- [Exact patch](./candidate.patch) adds Compare with archived original to the connected saved-draft preview only for the seven entries with actual originals (not copyright, which had no archived document). Reuses exact existing authenticated policy-draft API with owner current session and immutable archive endpoint; no new database table, migrated data or action. Both sources freshly read on click, compared against displayed exact instance/revision/text/label. If draft changes during review, show current draft and require new comparison; no stale display or assumed copy. No unsaved editor text, no client storage beyond existing session. Same-tab sign-out/token expiry/hidden/close clear private copies.
- Output on page: identical exact wording (including line endings/whitespace) or first differing line and ranges spanning changes, with both literal originals/draft in responsive side-by-side details when expanded. Ranges may include unchanged lines and are not a legal analysis. Existing export/discard/archived originals unchanged, no draft/published wording changed or solicitor transmission. Exact source module SHA cc089c21745a653d65407757e40785cea3f6271e6e5dd49a12d2f02d07c15168, test 775cd07d6057a2185a52f0766a8a700ee4272c02ba2dcf9d5f73c8423baa5cbf, patch c852b91b4caf241721f6b9bc9092069bd3ddff12a89ca50100d3dd2b1ed03ab6.
- 348/348 candidate and actual checkout tests, 44/45 route variants identical (Policy Centre only); all 7 originals and copyright negative separately unit tested. CSP no missing hashes, 48 unsigned API tests 46×401/2 prior404. [Exact browser test](./browser-test.py) real Chromium at widths 390 and 1366 on captured actual candidate with CSP and intercepted fictional API data; literal text not rendered as code, fresh comparison, equality, unsaved ignored, stale same-revision replacement refused, wrong archive/denied fail closed, hide clears, same-tab signout, both exact downloads preserved, absent copyright source not invented, no overflow/external network.
- Native owner-private deployment succeeded: snapshot 295, source 24212d9446affce008403aae0e58c0f6a1d42b0b; rollback 294 source fc16fcd8529d8d8f7c02767ddc3b062be3748b3c. Deployment appgdep_6b2ff5bc1404819191c633bdfc45a073; saved version appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_4555b9eb57b08191a3f8d8d36d8ebcf1; stored archive sha256:b6a0f8a1a1f9a48bd42d9ebbddc89629f3e367ee6cdcfa70bb6927721b494618. Site readback 295 custom owner only/0 groups/0 external; CT6 unchanged. Hosted unsigned Policy Centre, Library, original API and draft API returned 401. No actual owner saved policy read or write by Buddy. No charge, public publication, V7, role or domain changes.
- Next CT private compressed group cover foundation and UI or owner-approved temporary separate private host route if user authorizes; while awaiting explicit choice, no changes to CT hosting or V11 for that route. User's original domains remain unchanged.

## Raw tests
```
✔ account policy lifecycle scoped exact slug, owner, instance and revision; no V7 writes or stale ABA (39.978312ms)
✔ export preserves exact wording, source label, version and revision; no original archive change (0.742709ms)
✔ actual policy centre preserves approved markup and all original links; only private draft tools and script change (17.452503ms)
✔ line comparison preserves exact literal whitespace, one-sided insertions, deletion and changed ranges without claiming legality (1.46083ms)
✔ comparison is available only on archived agreement connected routes, copyright neither simulated original nor comparison (24.47157ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 835.374787
✔ connection order and access placeholders only change three private routes; original script and CSP unchanged (76.023074ms)
ℹ tests 348
ℹ suites 0
ℹ pass 348
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 12528.984125
✔ connection order and access placeholders only change three private routes; original script and CSP unchanged (71.437327ms)
ℹ tests 348
ℹ suites 0
ℹ pass 348
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 13367.441034
Browser 158.0.8127.0
PASS 390 actual CSP exact review compare, literal wording, fresh revision check, equality, unsaved ignored, archived mismatch and denied fail closed, same-tab signout, original download preserved, copyright not faked, no overflow/network
PASS 1366 actual CSP exact review compare, literal wording, fresh revision check, equality, unsaved ignored, archived mismatch and denied fail closed, same-tab signout, original download preserved, copyright not faked, no overflow/network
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
    "stream-bandit-studio-v11.0.001-build-018-test.html",
    "stream-bandit-watch-v11.0.001-build-018-test.html",
    "stream-bandit-creator-pricing-v11.0.001-build-018-test.html",
    "stream-bandit-creator-admin-v11.0.001-build-018-test.html",
    "stream-bandit-platform-owner-admin-v11.0.001-build-018-test.html",
    "stream-bandit-platform-moderation-v11.0.001-build-018-test.html",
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
    "stream-bandit-policy-centre-v11.0.001-build-018-test.html"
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
cc089c21745a653d65407757e40785cea3f6271e6e5dd49a12d2f02d07c15168  candidate/dist/server/policy-draft-connected018.mjs
775cd07d6057a2185a52f0766a8a700ee4272c02ba2dcf9d5f73c8423baa5cbf  candidate/tests/policy-draft-connected018.test.mjs
c852b91b4caf241721f6b9bc9092069bd3ddff12a89ca50100d3dd2b1ed03ab6  candidate.patch
61552160c7a0089627b36c85dc03a959d0221f98b2ab9d06d76d6279dbae4f2c  browser-test.py
68563f3518a4e00b5af404183198be0f3c0f470e5a0e7924264687305e9aa63f  v11-policy-comparison-295.tar.gz

```
