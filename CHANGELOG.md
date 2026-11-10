# Changelog

All notable changes to layerscope are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Keyboard shortcuts in the browser UI: `O` open a file and `S` try the sample
  on the landing view, `Esc` back from the results. Ignored while typing in a
  form control and with Ctrl/Meta/Alt held (`src/shortcuts.js`, unit-tested).
- CLI `layerscope analyze <image.tar|-> [--json] [--fail-under-efficiency N]
  [--fail-over-wasted BYTES] [--max-layer-bytes N] [--platform OS/ARCH[/VARIANT]]`
  (Node >=20; no runtime dependencies beyond the vendored fzstd decoder).
  Human-readable table by default; `--json` emits a deterministic
  schemaVersion 1 report (no timestamps, raw numbers). Reads from a file path
  or stdin (spooled to a temp file; memory stays bounded, no full-archive
  buffering). Exit codes: 0 ok, 1 threshold breached, 2 bad input. New code in
  `bin/layerscope.mjs` + `src/cli/`; the analysis engine (`src/core/`) is
  untouched. `npm pack --dry-run` contains exactly the intended 19 files.
  Unit tests cover argument parsing, exit codes, the stdin path, the
  gzip-wrapped-archive refusal, and golden equality between the CLI's JSON and
  the library output on the 17 dive fixtures (15 synthesizable everywhere;
  2 disk fixtures when DIVE_REPO is set).
- GitHub Action (`action.yml`, composite): inputs `image` (the runner runs
  `docker save`) or `image-tar`, `min-efficiency`, `max-wasted-bytes`; outputs
  `efficiency`, `wasted`, `reclaimable`; writes a Markdown summary to
  $GITHUB_STEP_SUMMARY and fails the job on threshold breaches (the CLI is
  the threshold authority). CI exercises `uses: ./` on samples/add-delete —
  passing and failing thresholds, both input modes, and the both-inputs
  rejection — and the new `cli-real-images` job runs the CLI on the six
  public images from `tools/check-real-images.sh`, requiring deep equality
  with the in-process engine.
- `docs/CLI.md` and `docs/ACTION.md`; README "CLI and GitHub Action" section.
- package.json is publish-ready (not published to npm by this change):
  `private` removed; `bin`, `files` whitelist, `license`, `repository`,
  `homepage`, `bugs`, `keywords` set; `engines` now `node >=20`; version
  0.2.0.
- **Suggestions tab** (`src/core/insights.js`, pure functions over the analysis
  result): one card per problem the tar headers actually prove, each with
  severity, affected layers/paths, an upper-bound byte figure and a
  plain-English fix. Rules: file added then deleted in a later layer;
  package-manager caches created and removed in different layers (apt lists,
  apt/apk/dnf/yum/pacman caches, pip/npm/yarn caches); the same path rewritten
  in multiple layers (≥ 16 KiB of duplicated payload); equal-size rewrites in
  chown/chmod/chgrp layers (tar cannot express "metadata only" — payloads are
  re-stored in full); and the five largest wasted paths. Unit tests cover
  every rule with positive and negative fixtures (`tests/insights.test.mjs`).
- **Compare two images** (`src/core/compare.js` + compare view with a second
  dropzone): per-metric deltas (total size, wasted, reclaimable, efficiency
  in percentage points, layer count) and the final-manifest paths whose size
  changed most (top 10 by absolute delta). Both files stay on the device.
  `tests/compare-image.test.mjs`.
- **Export JSON / CSV** (`src/core/exporter.js`): per-analysis export of
  layers, diffs and wasted paths honouring the active filters (`fileKind` and
  the path filter narrow diffs; the wasted-path filter narrows wasted paths;
  layer selection / top scope / row limit are recorded under `filters` but
  never limit the export). Schema and CSV layout documented in
  [docs/EXPORT.md](docs/EXPORT.md) (`schemaVersion` field; the CSV carries no
  timestamp and is byte-for-byte reproducible). No network calls.
  `tests/exporter.test.mjs`.
- Browser fixture job now also asserts: Suggestions content on the bundled
  demo image (exactly two cards, `add-then-delete` with the `/app/data.bin`
  path, layers 1 and 3, and the byte figure), the compare view on a
  known-delta fixture pair (`test5-compare-a.tar` / `test6-compare-b.tar`,
  generated deterministically by `tools/test-fixtures.mjs`), and that the
  downloaded JSON/CSV exports deep-equal/byte-equal the Node-computed
  documents — including one export under an active wasted-path filter.
- `tools/capture-ui-screenshots.mjs`: captures the Suggestions, Compare and
  Export views at 1280x800 and 390x844 widths in real Chromium; the CI
  fixture job uploads them as the `ui-screenshots` artifact.
- `docs/EXPORT.md`.

### Changed

- Docs browser-support wording aligned to the CI browser matrix: README
  "Limitations" and docs/VERIFICATION.md now state that Chromium, Firefox
  and WebKit are exercised via Playwright (desktop and 390x844) with
  identical fixture numbers; WebKit is not real Safari; real Safari/iOS
  are untested; native DecompressionStream('zstd') was unavailable in all
  three CI builds, so the bundled fzstd fallback is what runs there.
- Streaming zstd fallback: decoded fzstd blocks flow straight into the tar
  parser over a `ReadableStream` (node inline; per-analysis Web Worker in the
  browser) — a decompressed layer is never held in memory. The byte cap
  (`maxLayerBytes`, default **8 GiB** uncompressed) is enforced mid-decode;
  frames with an explicit window descriptor larger than 32 MiB are refused
  with `WINDOW_TOO_BIG` before allocating (single-segment frames exempt).
- Incremental pure-JS SHA-256 (`src/core/sha256.js`, FIPS 180-4) with
  WebCrypto/NIST cross-verification; fallback layers hash per block and are
  still verified against `rootfs.diff_ids`.
- Whole-archive `.tar.gz` / `.tar.zst` wrappers (`docker save x | gzip`) are
  stream-decompressed into the tar parser instead of rejected; member access
  re-scans the wrapper (O(layers × archive)). Numbers identical to the
  unwrapped archive (node unit test + real-Chromium assertion).
- `tools/browser-wrapper.mjs` (plain-vs-wrapped .tar.gz analysis
  self-consistency in Chromium), `tools/ci/build-crafted-fcs.mjs` (17 GiB-FCS
  refusal fixture), `--metrics-out` for `tools/browser-big.mjs`, and a
  `browser-metrics` artifact in the fixture job.
- Unit/live tests: sha256 vectors and boundary splits, window-descriptor
  refusal, 1/2/3-byte frame splits, tar-header-split parsing,
  streaming worker protocol round-trip against the real worker module
  (tests/worker-protocol-live.test.mjs).

### Changed
- The fallback-decode limit is now 8 GiB (default) and enforced streaming,
  replacing the 160 MiB hard cap; the FCS pre-check is unchanged, the
  mid-decode cap path is byte-exact. The two 600 MiB huge-claims browser
  fixtures were replaced by the crafted 17 GiB-FCS fixture (the 600 MiB
  variants are legal under the new ceiling).
- CI fixture job additionally asserts: a **300 MiB single incompressible zstd
  layer** analyzed in Chromium with numbers identical to a node reference
  (`tools/ci/analyze-big.mjs`), the `.tar.gz` wrapper self-consistency check,
  and the crafted-FCS refusal banner (8192 MiB ceiling).
- The browser zstd worker protocol is now id-scoped streaming
  (start/feed/data/done/error + feed ack with a 32 MiB in-flight cap).
- Cold-path wall-clock on the fallback path roughly doubled at the same
  sizes (incremental pure-JS SHA-256 at ~150–160 MiB/s); gzip and native-zstd
  paths are unaffected.
- README restructured; long material moved to docs/
- Landing-page copy accuracy pass: the hero's multi-GB streaming claim
  replaced with what is tested (memory scales with the largest layer;
  tested up to 150 MiB per layer); footer "Honest limits" renamed to
  "Limits"; the bundled-sample sentence repaired; "Try a sample image"
  now uses the secondary `.btn-ghost` style like the other secondary
  buttons; the browser fixture job now asserts the idle landing page
  (sample button visible/enabled; no visible "Reading archive" text) on
  desktop and on a 390x844 viewport
- Landing copy, follow-up: footer privacy line now states layers are
  read as a stream with only tar headers used for the analysis (zstd
  fallback layers are also hashed locally to verify them); the
  dive-comparison claim notes efficiency matches within 1e-9 rather than
  "exactly"; the wasted-table caption drops the "same ordering as dive"
  phrase (intra-tie order is undefined in dive v0.13.1)

## [0.1.1] — 2026-11-07

Released 2026-11-07 via tag `v0.1.1` on `34a1def` (squashed from PR #22).

### Added

- `404.html`: branded not-found page (served by GitHub Pages for bad paths)
- `assets/og.png`: social-preview card; `index.html` gains canonical link,
  `og:url` / `og:site_name` / `og:image` (1730×909) and
  `twitter:card summary_large_image`
- `robots.txt` and `sitemap.xml`; `pages.yml` now stages `404.html`,
  `robots.txt` and `sitemap.xml` with the deploy
- `CONTRIBUTING.md` (contribution invariants + workflow), `SECURITY.md`
  (private reporting via GitHub Security advisories), this changelog
- PR + issue templates, `dependabot.yml` (github-actions and npm, weekly),
  `.editorconfig`, `.gitattributes`
- **Reclaimable** metric: `reclaimableBytes` in the analysis output and in
  `tools/analyze.mjs` output; shown as a clearly-labelled summary stat card
  and scorecard row, defined in place (wasted minus the copies that survive
  in the final squashed image). `Wasted` keeps dive's definition unchanged —
  still verified byte-exact against dive's goldens (17/17)
- Unit tests pinning both metrics on synthetic images
  (`tests/reclaimable.test.mjs`)
- `tools/test-fixtures.mjs` — deterministic generators for the two browser-bench
  fixtures: `test1-waste.tar` (legacy docker-save layout) and `test3-zstd.tar`
  (same content, OCI layout with zstd layers). The content spec: base layer
  with 200 KiB random `app/config.txt` + small files; layer 2 adds a 5 MiB
  random `data/big.bin`; layer 3 is the whiteout `data/.wh.big.bin`; layer 4
  rewrites `app/config.txt` (200 KiB random); one `empty_layer` CMD history
  entry. Analysis on both layouts: 4 layers, wasted **5,652,480 bytes**,
  efficiency ≈ 3.6% (~3.62%).
- Browser benchmark now asserts those exact numbers in real Chromium on every
  push/PR (`tools/browser-fixtures.mjs` + new step in `browser-bench.yml`),
  including identical stats across 3 consecutive uploads in the same page.
- `tests/long-back-reference.test.mjs` — zstd frame with a 10 MiB
  back-reference distance (> 8 MiB) decodes byte-identically through the
  fallback decoder; includes an FCS-less variant so streamed-compression
  windows are covered too.
- `pull_request` trigger on the browser benchmark (it was `push`/dispatch
  only), so the required check reports on every PR (#19)

### Fixed

- README unit-test count corrected so it matches the actual suite (no
  hard-coded number remains in prose; the CI badge is authoritative); the
  headless-Chromium verification note now names `playwright-core` +
  `browser-bench.yml` instead of a non-dev dependency
- `src/core/analyze.js`: worker-lifetime comment no longer refers to the
  removed WebAssembly build
- Removed the meta `Content-Security-Policy` added in 9789e7b: it broke the
  analysis flow in headless Chromium (`Browser benchmark` failed at the
  first-analysis step on both branch and main). It will be re-introduced
  only behind a green browser-bench run.
- Layer-diff kind badge was truncated to four characters ("ADDE"); the
  badge column now fits ADDED / MODIFIED / DELETED
- Wasted stat explains the definition in place (tooltip + sub-line) and
  points at Reclaimable; the wasted-space panel documents the exact dive
  formula and the reclaimable rule; README explains both metrics with the
  `test3-zstd.tar` example (5.39 MB wasted, 3.6% efficiency, 5.20 MB reclaimable)
- README "Image efficiency score and wasted bytes" bullet now states dive's
  actual formulas (efficiency = Σ min ÷ Σ cumulative; wasted = full cumulative
  of every path in ≥ 2 layers or deleted, surviving copy included); the
  "File contents" bullet describes the real pipeline (uncompressed layers →
  tar headers only; compressed layers → decompressed locally to read headers;
  zstd → also sha256-hashed locally for the integrity check); nothing is uploaded
- README gains an explicit AI-assistance disclosure line; hard-coded unit-test
  counts were removed from prose (the CI badge is authoritative); the stale
  CHANGELOG "corrected to 44/44" line now matches the actual suite
- README and `tools/verify-fixtures.mjs` document exactly which dive ref the
  golden-file check uses: dive's committed goldens exist only on dive `main`
  (dive#727, the stereoscope port); the verifier pins upstream commit
  `e97febbeb6956b11f679f6d823762752185e3fef`. Released dive v0.13.1 carries no
  `internal/imagefixture` tree (verified), so cloning it makes every fixture
  silently skip. The docker-daemon compare jobs keep using the released
  v0.13.1 binary.
- Backup tags `backup/*-pre-rewrite-2026-11-06` and merged session branches
  were deleted on 2026-11-07 (the pre-rewrite history had been preserved there
  by the history rewrite, including agent attribution trailers)

### Changed

- GitHub Actions refreshed: actions/checkout v4→v7, actions/setup-node v4→v7,
  actions/upload-artifact v4→v7, actions/configure-pages v5→v6,
  actions/upload-pages-artifact v3→v5, actions/deploy-pages v4→v5

[0.1.1]: https://github.com/revolover00/layerscope/releases/tag/v0.1.1
[unreleased]: https://github.com/revolover00/layerscope/commits/main

## [0.1.0] — 2026-11-06

First public release.

### Added

- Browser-only Docker image inspector: drop a `docker save` tarball, everything
  runs locally — nothing is uploaded, no backend.
- Legacy (`manifest.json` + `<id>/layer.tar`) and OCI (`index.json` +
  `blobs/sha256/...`) archive layouts, including dual-format archives.
- Multi-manifest OCI indexes with an in-place platform picker; `linux/amd64`
  by default with a warning naming the selected manifest.
- gzip layers streamed through `DecompressionStream`.
- zstd layers decoded one per analysis in a dedicated Web Worker:
  natively via `DecompressionStream('zstd')` where available, otherwise with a
  vendored pure-JavaScript streaming decoder (fzstd, MIT) — no shared linear
  memory, no instance reuse across analyses.
- Two-tier byte cap enforced mid-decode at 160 MiB (configurable via the
  `maxLayerBytes` option of `analyzeImage()`): frames with a content size are
  refused pre-allocation; frames without one (containerd/buildx streamed
  compression) are cut off the moment the running total crosses the cap.
- Every fallback-decoded layer is sha256-verified against the image config's
  `rootfs.diff_ids`; mismatch fails the analysis with layer index and digests.
- Per-layer added/modified/deleted/moved diffs with whiteout and
  opaque-directory handling; hidden-bytes reporting for whiteouts.
- dive-compatible efficiency score, wasted bytes per path (min occurrence
  across layers is useful), base layer excluded from user-waste percentage,
  same "leaf nodes only" scoring rule.
- Top-20 largest files in two scopes (single-layer entries, final squashed
  image), filterable layer lists, copyable creating commands, keyboard-
  accessible dropzone.
- Bundled 92 KiB sample image (`assets/samples/layerscope-demo.tar`,
  regenerate with `node tools/make-sample.mjs`).
- Full offline toolbelt: fixture synth, dive golden verification
  (`17/17`), comparison tooling, decoder soaks, memory benchmarks, jsdom UI
  smoke test, browser benchmark workflow.

### Development notes

- History was rewritten to a single author (`revolover00`). The pre-rewrite
  snapshot tags that were mentioned here (`backup/*-pre-rewrite-2026-11-06`)
  were deleted on 2026-11-07; pre-rewrite commit SHAs remain reachable only
  via pull-request refs.
- Node unit tests (`npm test`; counts deliberately not hard-coded here — the
  CI badge is authoritative), 17/17 dive golden fixtures, decoder soak
  green in CI, real-Chromium cold/warm timings in the Browser benchmark
  workflow.

[0.1.0]: https://github.com/revolover00/layerscope/releases/tag/v0.1.0
