# V11 Build 018: Owner Tools and clear video intake

Owner Settings and the menu now link directly to Upload video and Owner Tools. Local logo/image fitting, positioning and height, PNG favicon exports at 16/32/180/192/512, tab preview and default restore were checked at 320, 390 and 1366px. A selected video becomes a fictional draft. Its failure/retry/ready sequence does not transmit the file. Build 017 catalogue-link checks were rerun.

The live V7 branding, catalogue, Supabase and Mux are unchanged. This is not full Owner Group parity or a live upload. The legacy deployed upload endpoint is not reused unchanged: its existing role-or-plan gate and public non-test asset defaults do not meet V11's staging requirement. Next use a dedicated role-checked API and no-cost provider test asset, verify real Supabase permissions and catalogue attachment, and prove the cutover rollback before release.
