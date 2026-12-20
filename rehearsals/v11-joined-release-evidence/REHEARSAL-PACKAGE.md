# Stream Bandit V11 loopback test package

This is a reproducible QA package, **not** a publishable V11 release. The
recipe takes five exact source directories from the GitHub revisions in the
verified runtime pin manifest, plus hls.js 1.7.5 and its license from a local
installation. The recipe checks the SHA-256 of every selected input, generates
an eight-second sample (local ffmpeg/libx264), and writes a deterministic
tar.gz when run with the same ffmpeg and compression toolchain. No secrets,
accounts, production titles, real playback records or real Mux settings are
included. Arbitrary files outside the explicit allowlist are not packaged.

Build with Python 3 and ffmpeg:
```sh
python build-rehearsal-package.py --visual PATH --account PATH --writes PATH \
  --playback PATH --joined PATH --vendor PATH_TO_HLS_JS_1_7_5 --output NEW_ARCHIVE.tar.gz
```

Extract to a blank directory. With a local Chromium binary, Playwright and
PGlite installed, set CHROMIUM_EXECUTABLE and optionally PLAYWRIGHT_MODULE
and PGLITE_MODULE to exact local module paths, then run:
```sh
node run-rehearsal-package.mjs
```
The runner checks archive contents before starting any test. It launches only
loopback hosts and passes no external service variables to the tests. Test
coverage: the read-only shell/Library; generated HLS playback and renewal;
disposable database saves; the original Watch controls; native resume;
retained tabs; and simulated V7/V11 progress fencing. It proves none of
production routing, billing, ownership, uploaded media, Supabase or Mux
connectivity, or deployed rollback. Do not deploy this bundle.
