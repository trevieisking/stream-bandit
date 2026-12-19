# Stream Bandit and Chatternet: product boundaries

Status: product separation confirmed by the owner; implementation remains staged under the [single master plan](../STREAM-BANDIT-MASTER-MUST-FOLLOW-PLAN.md). No rename, migration, access change or release.

## What goes where

- **Stream Bandit:** the branded streaming service. Keep Watch, discovery and genres, playback/history, creator video channels, playlists/collections, submissions and publishing review here. Keep **Web Builder** as its named creator editor for building a site, with its own route ownership. A creator's streaming channel and a member's Social profile are different public surfaces.
- **Chatternet by Chatterfriends** (working name): Social Profile, News Feed, Friends, Groups/Events, user galleries and the social messaging/notification experience. It should feel like a community in its own right, not a streaming menu tab with another label. “Bandit Media” sounds more like the video publisher to me; it doesn't make the difference as clear. No claim about domain or trademark availability and no registration.
- **Shared but protected:** retain one sign-in/account experience and Trev's existing Admin Centre. Separate streaming and Social moderation destinations within it, respecting current privileges. Reuse the current source of identity and privacy enforcement; do not join, copy or consolidate private records, uploads or messages. Cross-links only expose content the destination already allows. Keep existing URLs, plan limits and pricing; keep product navigation separate from permissions.
- **Separately named, not moved now:** Code Labs stays a separate protected developer tool; TCG stays its own game under the Stream Bandit brand, out of Watch and Social core navigation. The Code Labs owner gallery and Web Builder asset/form tools are not Social Gallery. Do not reclassify legacy Owner Form Inbox as Social just because an older audit queued that idea.

- **Standalone guides:** Lumiose Atlas and future game guides stay separate from Stream Bandit, Chatternet and Code Labs. Keep Atlas URLs, saved progress, Read Aloud and established visual polish independent of streaming or social changes.

## Gallery: let members choose the shape, not arbitrary files

The [Profile Gallery source](../profile-social-v7-13-001-test.html#L391-L407) already has owner uploads, captions, alt text and public/friends/private options. Its cards put images in a fixed-height thumbnail with `object-fit: cover`, so tall or wide images can lose edges even though the uploaded file isn't resized there. GitHub source and read-only live storage metadata agree on the 50 MiB cap and the bucket's JPEG, PNG, WebP, GIF, AVIF and MP4/WebM allowlist. The bucket is private; the gallery resolves allowed items to signed links. Current signed-out access is not expanded by the proposal.

**First gallery patch:** present portrait, landscape, square and panoramic images without forced crop. Default full-image fit and offer a thumbnail display choice (fit or fill) and an accessible full-image view. Do not overwrite the original or promise arbitrary formats/unlimited size. Clearly explain supported inputs and limits; if there is later demand for HEIC or new formats, evaluate safe conversion and device support separately rather than relaxing upload validation. Preserve captions, alt text, visibility, existing files and owner controls. No database/storage/policy changes for the display patch.

**Preview tests:** representative portrait, square, landscape, panorama, transparent PNG and animated GIF; phone and desktop, keyboard, text scaling and screen-reader labels; owner, friend, non-friend and signed-out cases for public/friends/private according to existing access rules. Confirm a private asset or direct URL is not newly exposed, and that upload, playback and edit remain unchanged. Verify existing Supabase visibility mechanisms before proposing any auth or public-access change.

## Rollout

1. Inventory complete for the canonical registry below; inspect current shared-header and in-page social links next in a private preview. Use one distinct Social entrance, keep the old paths working and link back to Stream Bandit where a person expects video. No domain migration, data move, or production launch from this draft.
2. Stage the gallery display change separately from the branding/navigation change and from [News Feed playback draft #594](https://github.com/trevieisking/stream-bandit/pull/594).
3. Test route visibility and preservation before any promotion. Keep Stream Bandit's existing Watch → Creator Site work in its own release. Do not touch auth, paid plans, uploads infrastructure or the live sites on the basis of this inventory.

## Route-by-route index

Reviewed [GitHub main `cbbcf173`](https://github.com/trevieisking/stream-bandit/tree/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d). Classified **72 entries covering 69 distinct paths** in the [current route registry](../all-pages-version-registry-v7-12-122-current-routes-test.html), checked the paths exist at that SHA, and cross-checked the current manifests, the retention map and the four core Social pages. Registry entries include docs, support pages and duplicates; this is not a runtime or line-by-line audit of every historical revision.

| Registry group | Existing route or reference | Product owner / disposition |
| --- | --- | --- |
| Platform | [Platform Entry](../index.html) | Stream Bandit / shared entry and docs |
| Platform | [Main App Home](../home-global-helpers-v7-4-4-test.html) | Stream Bandit / shared entry and docs |
| Platform | [Current App Manifest](../CURRENT-APP-MANIFEST-V7-12-180.md) | Internal documentation |
| Watch | [Home](../home-global-helpers-v7-4-4-test.html) | Stream Bandit |
| Watch | [Library](../library-global-helpers-v7-4-8-test.html) | Stream Bandit |
| Watch | [Details](../details-clean-machine-v7-12-38-test.html) | Stream Bandit |
| Watch | [Player 1](../player-one-global-helpers-v7-3-3-test.html) | Stream Bandit |
| Watch | [Continue Watching](../continue-watching-global-helpers-v7-3-9-test.html) | Stream Bandit |
| Watch | [Watch History](../watch-history-global-helpers-v7-4-0-test.html) | Stream Bandit |
| Watch | [Watchlist](../watchlist-clean-machine-v7-12-43-test.html) | Stream Bandit |
| Watch | [Favourites](../favourites-clean-machine-v7-12-41-test.html) | Stream Bandit |
| Watch | [Likes](../likes-clean-machine-v7-12-42-test.html) | Stream Bandit |
| Watch | [Accessibility](../accessibility-clean-machine-v7-12-44-test.html) | Stream Bandit route; share accessibility patterns |
| Browse | [Supabase Library Editor](../supabase-library-home-header-form-fix-v7-12-34-test.html) | Protected Admin • Stream Bandit media |
| Browse | [Genres](../genres-clean-machine-v7-12-45-test.html) | Stream Bandit / protected library tools |
| Browse | [Global Search](../global-search-global-helpers-v7-4-9-test.html) | Stream Bandit / protected library tools |
| Browse | [About](../about-global-helpers-v7-4-7-test.html) | Stream Bandit / protected library tools |
| Creator | [Submit Video](../submit-video-clean-machine-v7-12-79-test.html) | Stream Bandit / protected review |
| Creator | [Rules](../rules-clean-machine-v7-12-82-test.html) | Stream Bandit / protected review |
| Creator | [Review Queue](../review-queue-clean-machine-v7-12-80-publish-test.html) | Protected Admin • Stream Bandit media |
| Group Play | [Playlists](../playlists-global-helpers-v7-5-2-test.html) | Stream Bandit |
| Group Play | [Channels](../channels-global-helpers-v7-5-3-test.html) | Stream Bandit |
| Group Play | [My Channel](../my-channel-clean-machine-v7-12-47-test.html) | Stream Bandit |
| Group Play | [Collections](../collections-clean-machine-v7-12-51-test.html) | Stream Bandit |
| Group Play | [Player 2](../player-2-clean-machine-v7-12-58-test.html) | Stream Bandit |
| Social | [Social Profile](../profile-social-v7-13-001-test.html) | Chatternet |
| Social | [Friends](../friends-social-v7-13-001-test.html) | Chatternet |
| Social | [News Feed](../news-feed-social-v7-13-001-test.html) | Chatternet |
| Social | [Groups and Events](../groups-social-v7-13-001-test.html) | Chatternet |
| Settings | [Settings Hub](../settings-platform-control-hub-v7-12-85-test.html) | Shared account / existing tool owners |
| Settings | [Theme Studio](../web-builder-theme-studio-controls-v7-8-9-test.html) | Web Builder / existing theme ownership |
| Settings | [Account Settings](../profile-settings-live-ready-v7-12-90-test.html) | Shared account / existing tool owners |
| Settings | [Web Builder Hub](../web-builder-account-control-hub-v7-12-263-test.html) | Web Builder / existing theme ownership |
| Policy | [Policy Documents](../policy-documents-centre-v7-12-119-test.html) | Shared policy / protected editor |
| Policy | [Policy Proof](../policy-reader-v7-12-119-test.html?policy=terms) | Shared policy / protected editor |
| Policy | [Policy Admin Editor](../policy-admin-documents-v7-12-120-test.html?policy=terms) | Protected Admin • shared policy |
| Admin | [Admin Centre](../admin-centre-command-deck-v7-12-121-test.html) | Shared protected operations |
| Admin | [Live Readiness](../live-readiness-global-helpers-v7-10-2-test.html) | Shared protected operations |
| Admin | [Current Routes Registry](../all-pages-version-registry-v7-12-122-current-routes-test.html) | Shared protected operations |
| Admin | [Test Checklist](../test-checklist-global-helpers-v7-10-5-test.html) | Shared protected operations |
| Admin | [Tools](../tools-page-original-global-pass-v7-12-136-test.html) | Shared protected operations |
| Admin | [Health Check](../health-check-global-helpers-v7-10-6-test.html) | Shared protected operations |
| Admin | [Mux Manager](../mux-manager-global-helpers-v7-10-7-test.html) | Shared protected operations |
| Admin | [Storage Prep](../storage-prep-global-helpers-v7-10-8-test.html) | Shared protected operations |
| Admin | [Backup / Safety](../backup-safety-global-helpers-v7-10-9-test.html) | Shared protected operations |
| Owner | [Form Inbox](../web-builder-form-submissions-v7-12-94-test.html?page=test-page) | Keep current Owner exception or Builder support; not Chatternet |
| Owner | [Advanced Form](../web-builder-form-save-v7-12-94-test.html?page=test-page) | Keep current Owner exception or Builder support; not Chatternet |
| Owner | [One Machine](../stream-bandit-one-machine-v7-12-73-test.html) | Protected operations / legacy Builder support |
| Owner | [Platform Control Centre](../settings-platform-control-hub-v7-12-85-test.html) | Protected operations / legacy Builder support |
| Owner | [Final Shell Navigation](../stream-bandit-global-helper-shell-v7-12-126-test.html) | Protected operations / legacy Builder support |
| Owner | [Brand / App Icons](../settings-brand-icons-promoted-v7-12-21-test.html) | Protected operations / legacy Builder support |
| Owner | [Brand Image Helper](../brand-logo-helper-responsive-v7-12-20-test.html) | Protected operations / legacy Builder support |
| Owner | [Favicon / App Icon Builder](../favicon-app-icon-builder-v7-12-15-test.html) | Protected operations / legacy Builder support |
| Owner | [Pages Manager Support](../web-builder-pages-manager-v7-12-111-test.html) | Keep current Owner exception or Builder support; not Chatternet |
| Owner | [Published Preview Support](../web-builder-shared-style-preview-v7-12-117-test.html?page=test-page) | Keep current Owner exception or Builder support; not Chatternet |
| User Management | [User Dashboard](../user-management-dashboard-v7-11-2-test.html) | Shared protected operations or pricing preview |
| User Management | [Pricing Matrix / Feature Shop](../plans-pricing-feature-shop-v7-11-3-test.html) | Stream Bandit pricing preview; no checkout |
| User Management | [Permissions Matrix](../permissions-matrix-user-management-v7-11-4-test.html) | Shared protected operations or pricing preview |
| Web Builder Canonical | [Overlay Route Truth Machine](../overlay-route-truth-machine-v7-12-66-test.html?page=landing) | Web Builder (inside Stream Bandit) |
| Web Builder Canonical | [Owned Pages Manager](../web-builder-pages-manager-owned-v7-12-256-test.html) | Web Builder (inside Stream Bandit) |
| Web Builder Canonical | [Owned Preview](../web-builder-preview-owned-v7-12-257-test.html?page=landing) | Web Builder (inside Stream Bandit) |
| Web Builder Canonical | [Menu Builder](../web-builder-menu-builder-owned-v7-12-264-test.html) | Web Builder (inside Stream Bandit) |
| Web Builder Canonical | [Form Designer](../web-builder-form-designer-owned-v7-12-258-test.html?page=landing) | Web Builder (inside Stream Bandit) |
| Web Builder Canonical | [Form Inbox Bridge](../web-builder-form-inbox-owned-v7-12-258-test.html?page=landing) | Web Builder (inside Stream Bandit) |
| Web Builder Canonical | [Assets](../web-builder-assets-v7-12-252-test.html) | Web Builder (inside Stream Bandit) |
| Web Builder Canonical | [Route Map](../web-builder-route-map-v7-12-252-test.html) | Web Builder (inside Stream Bandit) |
| Web Builder Canonical | [Control Map](../web-builder-control-map-v7-12-253-test.html) | Web Builder (inside Stream Bandit) |
| Web Builder Canonical | [Source Map](../web-builder-pages-source-map-v7-12-255-test.html) | Web Builder (inside Stream Bandit) |
| Web Builder Canonical | [Header/Footer Code](../web-builder-header-footer-code-v7-12-254-test.html) | Web Builder (inside Stream Bandit) |
| Manifest | [Current App Manifest](../CURRENT-APP-MANIFEST-V7-12-180.md) | Internal documentation |
| Manifest | [Web Builder Manifest](../WEB-BUILDER-MANIFEST-V7-12-252.md) | Internal documentation |
| Manifest | [Protected Menu Manifest](../PROTECTED-MENU-OVERLAY-MANIFEST-V7-12-46.md) | Internal documentation |
