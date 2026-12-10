# Source audit 40: Account, support and misleading route names

Checked all 18 HTML files against pinned main `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`. No runtime scans, live records, authentication, permissions changes, deletion or deployment.

## Roles to preserve

- **Account tools:** The old login-style proof, profile/assets proof, and profile/auth preview are not the canonical sign-in and account settings. The admin foundation explicitly presents itself as read-only. Keep editing one's own profile separate from searching or administering accounts.
- **Deletion is not an ordinary account feature.** The Simple Delete Queue has separate cancel/decline and actual deletion actions. Keep it protected and out of general tooling, with explicit labels for each action. Neither the test filename nor an open page makes applying the action a dry run. This is separate from the creator submission delete lane. No new deletion authorization.
- **Route tools and reports:** Focused Keep, Keep Board, button audit and fix verification are useful source checks. A filename or a fetched HTML response cannot prove a button worked for a signed-in person. The route-table scanner inspects fetched source; it does not replace verifying actual records or behaviour. Keep diagnosis and any later fixes distinct.
- **Old labels can point to newer destinations.** The Deep Route Graph filename now opens a Web Builder Control Map; Global Dependency Graph opens the Header/Footer tool. Preserve those redirects as historical evidence, and map them to their actual role. Do not copy them as public navigation labels or assume the old scanner remains behind the alias.

## Pinned evidence
- [`account-login-style-borrow-v6-72-0-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/account-login-style-borrow-v6-72-0-test.html) · `f8156d919b3dcaa29c74de4cdad0ca3c272bdcba`
- [`auth-profile-shell-v6-31-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/auth-profile-shell-v6-31-test.html) · `25c80eecb73e6e3d49c3935981b46a800abdafb4`
- [`clickable-child-button-auditor-v7-12-61-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/clickable-child-button-auditor-v7-12-61-test.html) · `7dcf219db57523249cd127de64ab5a23bcbdaaf4`
- [`focused-keep-scope-scanner-v7-12-49-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/focused-keep-scope-scanner-v7-12-49-test.html) · `92c30fe48b21d38d3c4500a8c37f40dd63864f35`
- [`focused-keep-scope-scanner-v7-12-53-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/focused-keep-scope-scanner-v7-12-53-test.html) · `273ecd708370f19c14964a81606ae4078ab2b701`
- [`global-helper-property-owner-scan-v7-12-66-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/global-helper-property-owner-scan-v7-12-66-test.html) · `74e35fc7185fd198c5de335afb6879bc30f52565`
- [`global-helper-property-owner-scan-v7-12-67-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/global-helper-property-owner-scan-v7-12-67-test.html) · `a129c8ccb809cc16089a2997db89e31d944965ef`
- [`profile-assets-proof-v7-12-9-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/profile-assets-proof-v7-12-9-test.html) · `c6c37a1c49eede71376c9add9bd0872c954495c2`
- [`profiles-auth-preview-v5-84-2-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/profiles-auth-preview-v5-84-2-test.html) · `e7b77aa0bf29bada05d0995f780a56fad206b4d5`
- [`repository-deep-route-graph-v7-12-38-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/repository-deep-route-graph-v7-12-38-test.html) · `1aa1e3cebd5e0ec7c5a6d4e6baa9d5dba41cb24c`
- [`repository-global-dependency-graph-v7-12-39-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/repository-global-dependency-graph-v7-12-39-test.html) · `96d623da71567bf5647898f1530977cc42af61a5`
- [`repository-runtime-keep-board-v7-12-40-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/repository-runtime-keep-board-v7-12-40-test.html) · `08eb1dd67ddf3630464b96e3a8163f9ed2d397d4`
- [`repository-runtime-keep-board-v7-12-41-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/repository-runtime-keep-board-v7-12-41-test.html) · `59caa783fb09b77b8f53d5ce69e97dba71a9e165`
- [`runtime-fix-verification-v7-12-45-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/runtime-fix-verification-v7-12-45-test.html) · `d02cc1c060295e3a14e3783f7a2c2c9f51fbbbf7`
- [`sb-table-route-scanner-v7-12-300-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/sb-table-route-scanner-v7-12-300-test.html) · `d56ae7ccbf37e1e2509471c38120cbb207b89274`
- [`user-dashboard-concept-v6-68-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/user-dashboard-concept-v6-68-test.html) · `5403531ee318b07ecee77f8af5df09c5f2bea9e5`
- [`user-management-admin-foundation-v7-2-5-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/user-management-admin-foundation-v7-2-5-test.html) · `ed3d944f6fb19d095fbef3f2a372d497f3f2ea45`
- [`user-management-delete-simple-v7-12-300-19-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/user-management-delete-simple-v7-12-300-19-test.html) · `ea276cef38f21c87ae66705160fd0be31b52899c`

Next: map cross-product entries and classify remaining support/launch paths before recommending consolidation. No file moves or removal during the audit.
