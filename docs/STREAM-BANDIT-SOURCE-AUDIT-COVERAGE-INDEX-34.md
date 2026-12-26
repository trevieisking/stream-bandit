# Source audit 34: Route coverage reconciliation

Compared 609 tracked HTML paths at [pinned main](https://github.com/trevieisking/stream-bandit/tree/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d) with the 33 audit appendices linked by the Master Plan at `a18e42e09901443fc04a52b5fe924bc6ec362909`. All appendix reads were available. Matched explicit HTML strings against full paths or unique basenames; links pinned to GitHub were recognized. This is a repeatable index of **references in the notes**, not runtime usage or completion.

- **364** tracked HTML paths appeared as individual filenames. Some are only mentioned as links or dependencies; exact per-function audit is not implied.
- **245** had no matching individual filename in those appendices. Some are already covered in groups: for example, pass 30 inspected the 11 saved launchers under `backups/` but described them together. Others may be covered in separate project plans, source disposition outside these 33 appendices, or shared helpers.
- Never infer “unused” from no match. Before proposing a move or retirement, reconcile dynamic loads, registry routes, redirects, protected links, and separate product consumers. This pass does not authorize a deletion.

## Review order

1. Add exact references for grouped evidence without pretending it is new verification.
2. Audit Platform Control, Control Tower and Settings Studio together to distinguish account settings, platform management and site editing.
3. Trace older launchers and common shell/policy routes. Keep Code Labs and TCG in their own lanes; document only cross-links needed by Stream Bandit here.

## Candidate queue: no individual filename matched

Groups below are by path prefix for navigation, not by role. Files may move between review lanes after inspection.

### code-labs (42)

- `code-labs/about.html`
- `code-labs/ai-handoff.html`
- `code-labs/app-reader-test.html`
- `code-labs/buddy-canvas-receipt-v115.html`
- `code-labs/buddy-canvas-v128-test.html`
- `code-labs/buddy-canvas.html`
- `code-labs/cg-repair-lab.html`
- `code-labs/chatgpt-buddy-tools.html`
- `code-labs/chatgpt-connection.html`
- `code-labs/checklist-builder.html`
- `code-labs/checkpoints.html`
- `code-labs/code-god.html`
- `code-labs/connection-guide.html`
- `code-labs/connector-status.html`
- `code-labs/context-packet.html`
- `code-labs/faq.html`
- `code-labs/file-lab.html`
- `code-labs/fix-wizard.html`
- `code-labs/github-tracker.html`
- `code-labs/help.html`
- `code-labs/helper-route-map.html`
- `code-labs/index.html`
- `code-labs/oauth-discovery.html`
- `code-labs/oauth-flow-test.html`
- `code-labs/owner-read-proof.html`
- `code-labs/packet-builder.html`
- `code-labs/patch-desk.html`
- `code-labs/patch-lab.html`
- `code-labs/preview-test.html`
- `code-labs/project-picker.html`
- `code-labs/publish-prep.html`
- `code-labs/read-only-proof.html`
- `code-labs/repair-bridge-status.html`
- `code-labs/repo-desk.html`
- `code-labs/rescue-room.html`
- `code-labs/saved-files.html`
- `code-labs/scan-labs.html`
- `code-labs/setup.html`
- `code-labs/start-guide.html`
- `code-labs/system-contract-scanner.html`
- `code-labs/url-reader-test.html`
- `code-labs/v20.html`

### index (16)

- `index-v5-21-10-player-bar-test.html`
- `index-v5-21-7-controls-test.html`
- `index-v5-22-10-details-clean-cards-test.html`
- `index-v5-22-12-details-restore-test.html`
- `index-v5-22-13-details-buttons-test.html`
- `index-v5-22-4-details-compact-test.html`
- `index-v5-22-6-details-info-row-test.html`
- `index-v5-22-8-details-row-polish-test.html`
- `index-v5-23-2-accessibility-details-style-test.html`
- `index-v5-41-1-menu-focus-test.html`
- `index-v5-41-2-sidebar-preserve-test.html`
- `index-v5-41-3-sidebar-preserve-clean-test.html`
- `index-v5-41-4-sidebar-preserve-clean-strong-test.html`
- `index-v5-41-5-sidebar-live-promotion-test.html`
- `index-v5-42-2-plan2-mini-launcher-test.html`
- `index-v6-72-3-live-menu-counts-backup.html`

### backups (11)

- `backups/index-before-browse-group-live-v6-86-2026-05-16.html`
- `backups/index-before-browse-group-v7-12-92-2026-05-26.html`
- `backups/index-before-creator-group-live-v7-2-2026-05-16.html`
- `backups/index-before-creator-group-v7-12-56-2026-05-24.html`
- `backups/index-before-creator-menu-v7-12-94-2026-05-27.html`
- `backups/index-before-group-play-v7-12-49-2026-05-24.html`
- `backups/index-before-group-play-v7-12-93-2026-05-26.html`
- `backups/index-before-owner-control-v7-12-62-2026-05-24.html`
- `backups/index-before-settings-studio-v7-12-95-2026-05-27.html`
- `backups/index-before-watch-browse-v7-12-46-2026-05-24.html`
- `backups/index-before-web-builder-group-v7-12-106-2026-05-27.html`

### platform-control (11)

- `platform-control-centre-admin-v7-12-58-test.html`
- `platform-control-centre-admin-v7-12-59-test.html`
- `platform-control-centre-combined-v7-12-61-test.html`
- `platform-control-centre-user-restrictions-v7-12-60-test.html`
- `platform-control-tower-full-routes-v7-11-9-test.html`
- `platform-control-tower-machine-gated-route-doctor-v7-12-31-test.html`
- `platform-control-tower-route-doctor-v7-12-29-test.html`
- `platform-control-tower-route-doctor-v7-12-30-test.html`
- `platform-control-tower-route-guard-proof-v7-12-63-test.html`
- `platform-control-tower-route-targets-v7-12-0-test.html`
- `platform-control-tower-strict-targets-v7-12-1-test.html`

### stream-bandit (11)

- `stream-bandit-auth-gate-test-v7-13-001.html`
- `stream-bandit-clean-machine-launcher-v7-12-37-test.html`
- `stream-bandit-clean-machine-launcher-v7-12-39-test.html`
- `stream-bandit-code-fix-machine-v1.html`
- `stream-bandit-contact-launch-status-v7-12-2-test.html`
- `stream-bandit-global-helper-shell-v7-12-125-test.html`
- `stream-bandit-password-setup-test-v7-13-001.html`
- `stream-bandit-rc-v6-30-test.html`
- `stream-bandit-route-pointer-machine-v7-12-35-test.html`
- `stream-bandit-route-pointer-machine-v7-12-64-test.html`
- `stream-bandit-social-media-upgrade-checklist-v7-13-001-test.html`

### policy-preview (9)

- `policy-preview-accessibility-v7-12-22-test.html`
- `policy-preview-cancellation-v7-12-22-test.html`
- `policy-preview-cookies-v7-12-22-test.html`
- `policy-preview-creator-content-v7-12-22-test.html`
- `policy-preview-family-watch-v7-12-22-test.html`
- `policy-preview-privacy-v7-12-2-test.html`
- `policy-preview-privacy-v7-12-22-test.html`
- `policy-preview-terms-v7-12-2-test.html`
- `policy-preview-terms-v7-12-22-test.html`

### settings-studio (8)

- `settings-studio-admin-shell-v6-55-test.html`
- `settings-studio-control-room-v7-4-0-test.html`
- `settings-studio-custom-templates-v7-4-3-test.html`
- `settings-studio-font-control-v7-4-2-test.html`
- `settings-studio-live-ready-v7-12-87-test.html`
- `settings-studio-menu-upgrade-v6-25-test.html`
- `settings-studio-preview-global-helpers-v7-6-5-test.html`
- `settings-studio-text-colour-v7-4-1-test.html`

### control-tower (7)

- `control-tower-footer-policy-previews-v7-12-4-test.html`
- `control-tower-footer-policy-previews-v7-12-5-test.html`
- `control-tower-footer-policy-previews-v7-12-6-test.html`
- `control-tower-footer-policy-visual-brand-v7-12-7-test.html`
- `control-tower-footer-policy-visual-brand-v7-12-8-test.html`
- `control-tower-policy-global-theme-v7-11-8-test.html`
- `control-tower-policy-routes-v7-11-7-test.html`

### final-shell (7)

- `final-shell-footer-policy-links-v7-12-3-test.html`
- `final-shell-navigation-admin-shell-v6-59-test.html`
- `final-shell-navigation-global-helpers-v7-2-0-test.html`
- `final-shell-navigation-global-helpers-v7-5-9-test.html`
- `final-shell-navigation-master-v6-59-2-test.html`
- `final-shell-navigation-menu-upgrade-v6-23-test.html`
- `final-shell-navigation-style-borrow-v6-59-3-test.html`

### platform-builder (7)

- `platform-builder-admin-shell-v6-58-test.html`
- `platform-builder-control-tower-v7-6-0-test.html`
- `platform-builder-control-tower-v7-6-1-test.html`
- `platform-builder-control-tower-v7-6-2-test.html`
- `platform-builder-menu-upgrade-v6-22-test.html`
- `platform-builder-settings-borrow-v6-58-2-test.html`
- `platform-builder-standalone-v5-80-test.html`

### sb-policy (7)

- `sb-policy-accessibility-v7-11-6-test.html`
- `sb-policy-cancellation-refunds-v7-11-6-test.html`
- `sb-policy-cookies-v7-11-6-test.html`
- `sb-policy-creator-content-v7-11-6-test.html`
- `sb-policy-family-watch-v7-11-6-test.html`
- `sb-policy-privacy-v7-11-6-test.html`
- `sb-policy-terms-eula-v7-11-6-test.html`

### settings-global (7)

- `settings-global-bridge-check-v7-1-8-1-test.html`
- `settings-global-bridge-check-v7-1-8-2-test.html`
- `settings-global-bridge-check-v7-1-8-test.html`
- `settings-global-control-hub-v7-1-2-test.html`
- `settings-global-control-hub-v7-1-3-test.html`
- `settings-global-save-v7-1-0-test.html`
- `settings-global-save-v7-1-1-test.html`

### tcg-account (7)

- `tcg-account-delete.html`
- `tcg-account-leave.html`
- `tcg-account-notifications.html`
- `tcg-account-preferences.html`
- `tcg-account-privacy.html`
- `tcg-account-profile.html`
- `tcg-account-security.html`

### account-landing (4)

- `account-landing-global-helpers-v7-2-1-test.html`
- `account-landing-login-v6-72-1-test.html`
- `account-landing-public-gate-v7-2-4-test.html`
- `account-landing-sync-v6-72-2-test.html`

### player-core (4)

- `player-core-saves-v6-78-1-test.html`
- `player-core-saves-v6-78-2-test.html`
- `player-core-saves-v6-78-3-test.html`
- `player-core-saves-v6-78-test.html`

### brand-logo (3)

- `brand-logo-helper-proof-v7-12-12-test.html`
- `brand-logo-helper-proof-v7-12-13-test.html`
- `brand-logo-helper-responsive-v7-12-19-test.html`

### core-saves (3)

- `core-saves-helper-v6-75-test.html`
- `core-saves-menu-count-v6-72-2-test.html`
- `core-saves-v6-72-test.html`

### player-queue (3)

- `player-queue-navigation-v6-78-6-test.html`
- `player-queue-reader-v6-78-5-test.html`
- `player-queue-stay-tab-v6-78-7-test.html`

### supabase-manager (3)

- `supabase-manager-menu-upgrade-v6-03-1-test.html`
- `supabase-manager-menu-upgrade-v6-03-2-test.html`
- `supabase-manager-menu-upgrade-v6-03-test.html`

### favicon-app (2)

- `favicon-app-icon-builder-v7-12-14-test.html`
- `favicon-app-icon-builder-v7-12-20-test.html`

### focused-keep (2)

- `focused-keep-scope-scanner-v7-12-49-test.html`
- `focused-keep-scope-scanner-v7-12-53-test.html`

### global-brand (2)

- `global-brand-logo-proof-v7-12-10-test.html`
- `global-brand-logo-proof-v7-12-11-test.html`

### global-helper (2)

- `global-helper-property-owner-scan-v7-12-66-test.html`
- `global-helper-property-owner-scan-v7-12-67-test.html`

### policy-agreements (2)

- `policy-agreements-centre-v7-11-5-test.html`
- `policy-agreements-centre-v7-11-6-test.html`

### repository-runtime (2)

- `repository-runtime-keep-board-v7-12-40-test.html`
- `repository-runtime-keep-board-v7-12-41-test.html`

### tcg-battle (2)

- `tcg-battle-pass.html`
- `tcg-battle-v2.html`

### user-management (2)

- `user-management-admin-foundation-v7-2-5-test.html`
- `user-management-delete-simple-v7-12-300-19-test.html`

### account-login (1)

- `account-login-style-borrow-v6-72-0-test.html`

### app-shell (1)

- `app-shell-plan3-test.html`

### auth-profile (1)

- `auth-profile-shell-v6-31-test.html`

### brand-icons (1)

- `brand-icons-favicon-v7-12-19-test.html`

### clickable-child (1)

- `clickable-child-button-auditor-v7-12-61-test.html`

### favicon-tab (1)

- `favicon-tab-icon-proof-v7-12-16-test.html`

### final-run (1)

- `final-run-through-registry-v7-6-0-test.html`

### form-ide (1)

- `form-ide-standalone-v7-7-0-test.html`

### global-studio (1)

- `global-studio-theme-owner-v7-9-9-test.html`

### index-plan3 (1)

- `index-plan3-rc-test.html`

### local-storage (1)

- `local-storage-menu-upgrade-v6-09-test.html`

### manic-dj.html (1)

- `manic-dj.html`

### menu-groups (1)

- `menu-groups-global-map-v7-3-8-test.html`

### menu-saves (1)

- `menu-saves-count-v6-72-1-test.html`

### news-feed (1)

- `news-feed-social-v7-13-003-test.html`

### old-final (1)

- `old-final-shell-menu-upgrade-v6-26-test.html`

### old-nav (1)

- `old-nav-shell-menu-upgrade-v6-26-test.html`

### plan4-locked (1)

- `plan4-locked-page-ledger-v5-84-test.html`

### plans-pricing (1)

- `plans-pricing-matrix-v6-69-test.html`

### player-two (1)

- `player-two-clean-machine-v7-12-56-test.html`

### policy-faq (1)

- `policy-faq-centre-v6-71-test.html`

### policy-public (1)

- `policy-public-reader-proof-v7-12-26-test.html`

### profile-assets (1)

- `profile-assets-proof-v7-12-9-test.html`

### profiles-auth (1)

- `profiles-auth-preview-v5-84-2-test.html`

### reconciliation-batch1 (1)

- `reconciliation-batch1-v6-24-test.html`

### release-candidate (1)

- `release-candidate-standalone-v5-82-test.html`

### repository-deep (1)

- `repository-deep-route-graph-v7-12-38-test.html`

### repository-global (1)

- `repository-global-dependency-graph-v7-12-39-test.html`

### runtime-fix (1)

- `runtime-fix-verification-v7-12-45-test.html`

### sb-table (1)

- `sb-table-route-scanner-v7-12-300-test.html`

### settings-admin (1)

- `settings-admin-shell-v6-54-test.html`

### settings-control (1)

- `settings-control-hub-global-helpers-v7-6-4-test.html`

### settings-menu (1)

- `settings-menu-upgrade-v6-19-test.html`

### settings-owner (1)

- `settings-owner-brand-icons-v7-12-18-test.html`

### settings-sources (1)

- `settings-sources-owner-launcher-v7-6-6-test.html`

### shell-route (1)

- `shell-route-repair-v7-12-124-test.html`

### supabase-migration (1)

- `supabase-migration-menu-upgrade-v6-06-test.html`

### supabase-test (1)

- `supabase-test-menu-upgrade-v6-04-test.html`

### t.html (1)

- `t.html`

### tcg-account.html (1)

- `tcg-account.html`

### tcg-blocked.html (1)

- `tcg-blocked.html`

### tcg-collection.html (1)

- `tcg-collection.html`

### tcg-decks.html (1)

- `tcg-decks.html`

### tcg-friend (1)

- `tcg-friend-requests.html`

### tcg-friends.html (1)

- `tcg-friends.html`

### tcg-game (1)

- `tcg-game-home.html`

### tcg-learn.html (1)

- `tcg-learn.html`

### tcg-master (1)

- `tcg-master-plan.html`

### tcg-packs.html (1)

- `tcg-packs.html`

### tcg-play.html (1)

- `tcg-play.html`

### tcg-player (1)

- `tcg-player-profile.html`

### tcg-players.html (1)

- `tcg-players.html`

### tcg-progress.html (1)

- `tcg-progress.html`

### tcg-settings.html (1)

- `tcg-settings.html`

### tcg-shop.html (1)

- `tcg-shop.html`

### test.html (1)

- `test.html`

### upload-plan (1)

- `upload-plan-menu-upgrade-v6-08-test.html`

### user-dashboard (1)

- `user-dashboard-concept-v6-68-test.html`

### writer-proof (1)

- `writer-proof-test.html`

Nothing live changed. No stored service or account data read.
