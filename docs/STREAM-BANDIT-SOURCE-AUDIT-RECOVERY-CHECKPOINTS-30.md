# Source audit 30: What can rebuild Stream Bandit?

Source-only. Checked 19 files against pinned main `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`, resolved both recorded index blob references, and checked the named backup branch and two Home targets in GitHub. No build, restore, deploy, or environment changes.

| Recovery piece | Verified scope |
| --- | --- |
| Legacy JSON | Browser data and settings if the matching app is already running. See [pass 29](STREAM-BANDIT-SOURCE-AUDIT-JSON-RESTORE-29.md). Not source, hosted accounts/catalogue or media. |
| Eleven saved index files | Launcher and redirect snapshots. Eight target the V7 Home file still in pinned main; three target the V6 Home file removed from pinned main but recoverable from history. An old launcher alone is not a runnable backup. |
| Two pre-promotion notes | The two SHAs in the notes resolve as Git blob IDs, not checkout commits. They recover exact index contents for V7.12.117 and V7.12.106, not either full runtime tree. |
| Two route evidence notes | Prior routing evidence to preserve, not app files or proof of present-day behaviour. |
| Backup branch | `backup-before-cleanup-v7-12-38` still resolves to [the recorded full source checkpoint](https://github.com/trevieisking/stream-bandit/tree/d8e7c6747a5e35dc17bed53eecf0a18fbbc7d591). Its index identifies the V7.12.62 Owner Control Overlay checkpoint. It's historical, not a recommendation to roll today's site back to it. |
| Current entry and domain | Pinned main contains both the index and custom-domain file. Those are repository evidence, not a verification of DNS, deployment, or independent recovery of Supabase and Mux. |

Sources: [backup inventory](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/backups), [cleanup checkpoint](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/CHECKPOINT-BACKUP-BEFORE-CLEANUP-V7-12-38.md), [V7 Home](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/home-global-helpers-v7-4-4-test.html), [historical V6 Home](https://github.com/trevieisking/stream-bandit/blob/9f9bccfe3f5ecc55a4460e5ff4941a3637a357ed/home-watch-shell-v6-32-test.html).

## Keep in the master plan

For a rebuild, start from an exact known-good **source commit and its dependencies**. Verify the intended deployment artifact and routes in isolation; inventory hosted configuration, database and media recovery separately. For a launcher-only regression use a narrowly scoped rollback after confirming its dependencies, not an old whole-site restore. Preserve all checkpoints and record which links still depend on files while the audit continues. Nothing here makes deployment or rollback approved.
