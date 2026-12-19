# V11 header logo and free branding

Owner Tools has a distinct **Save as header logo** action for the top-right slot. It validates raster input, saves a small re-encoded PNG in this test browser for the fictional owner, keeps the favicon unchanged, and provides an explicit removal control. A different viewer cannot see that local owner's image. The Stream Bandit identity stays visible; the Web Builder's draft and public sample contact have a bottom-right credit that cannot be removed by client-supplied plan text. No paid entitlement is implemented in this draft. Treat missing/untrusted entitlements as free for branding. Future live settings require the existing authenticated owner/tenant and trusted server entitlements before allowing an eligible plan to remove branding.

Chromium 320/390/1366: selected and saved the test logo across navigation and reload, other viewer hidden, removal kept platform brand, favicon/exports unaffected, Web Builder preview and public sample credit present, no overflow or external network. No files uploaded, no live account or provider modified. Real shared brand storage and final production UI integration remain open.

## Favicon crop

Square starts at the center for ordinary images and on the existing small inset for the named 1536 × 1024 master. Drag with a pointer, move with arrow keys, or adjust Crop size; favicon tab preview and five exports use the same selection. The header still uses the whole image. Tested with the actual supplied master at Chromium 320, 390 and 1366px. The original PNG remains untouched in the owner's saved files and is not committed to this public repo or published. To re-run exact-asset assertions locally, set MASTER_LOGO_PATH to the authorized master and run v11-header-brand.browser.mjs.
