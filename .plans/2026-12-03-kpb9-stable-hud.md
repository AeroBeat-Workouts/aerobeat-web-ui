# kpb9: stable shared score/combo HUD

Status: source-ready for parent-composed QA; browser and native acceptance pending.
Owner: UI worker for C19; parent Bead `aerobeat-web-assembly-kpb9` stays open and parent-owned.
Approval: Coordinator43415, 2026-12-03 14:10 ET, relayed in the assignment.
Source: isolated detached worktree at UI `efa45a60b708c8f1d27207e8017f2ab31ed11955`.
Parent plan: `/home/derrick/.dsh/projects/aerobeat/.vr-prefetch-qa-kpb9/.plans/2026-12-03-kpb9-prefetch-inspection.md`.

## Decision and next check

Change only `AeroFlowHud.render` so the initial markup and styles are unchanged and later connected renders update only changed score/combo/multiplier text, multiplier accessible name and ring offset. Keep every HUD element, SVG and style node stable. Retain equivalent-snapshot and disconnected/reconnected behavior for the shared Flow/Boxing HUD. Do not change the base presenter, transport, scoring, clocks, world, settings, exports or dependencies.

1. Inspect owning README, instructions, current source and existing regression harness.
2. Implement the bounded render change and extend existing product UI regression checks for identity, exact values, thresholds, write isolation and lifecycle.
3. Run permitted source checks and package dry-run. Full `check`/`test` include browser tasks; browser execution requires a separately approved Spark GO and claim and is not authorized here.
4. Review only owned source/test/plan paths, commit detached HEAD and push explicitly to `refs/heads/qa/kpb9-stable-hud`; verify remote hash and unchanged canonical HEAD/status.

Documentation is this concise owning plan; no new ledger or public documentation/API change is needed for unchanged presentation. Existing dependency directory is reused by a local uncommitted symlink without install or modification.

## Proof boundary

The existing native 235 ms segment has no proven product cause. This patch removes observed avoidable whole-shadow-tree replacement; it does not establish a performance fix. Parent alone composes the existing 022 assembly with only the UI pin changed and runs the unchanged real functional, native timing and visual gates. Genuine composed proof, browser identity/UI execution and physical Quest acceptance remain pending. No publication, install, canonical SDK edit, browser launch or hardware workload is authorized in this lane.

## Results

- Product patch: 15 added lines inside `AeroFlowHud.render` only. Existing initial template remains byte-identical. An automated comparison against the exact base also confirms all presenter source outside this class is unchanged, including base `renderMarkup`.
- Existing `scripts/validate-product-ui-browser.js` now checks all HUD element/style/SVG identities, exact fresh-initial-versus-updated markup, 12 explicit combo/ring cases including thresholds and fractional/negative values, score-only/combo-progress/threshold mutation isolation, equivalent and unrelated snapshot no-ops, pre-connect deferral, disconnected no-writes, latest-state reconnect, unchanged reconnect and default reset. These checks are prepared, parser-checked, NOT browser-executed here.
- PASS: `npm run check:jsdoc`, `check:imports`, `check:components`, `check:console` (static placeholder/classifier only), `check:product-contract`, `check:transport-contract`; `node --check` on both changed JavaScript files; `git diff --check`. Several existing validators explicitly identify themselves as placeholders; these are source checks, not actual console/UI evidence.
- PASS: `npm pack --dry-run --json --cache /tmp/kpb9-ui-npm-cache`: 22 files, 52,514 packed bytes / 209,576 unpacked bytes; source package SHA-1 `13b63262a6e9f5beb949d389e4ce8655375efba6`. No tarball publication/install. The explicit temporary cache avoids touching the global npm cache.
- Full `npm run check` and `npm test` were NOT run: `test` aliases `check`, and the latter continues into `check:preview`, `check:product-ui` and `check:transport-ui`, which launch Chromium. The approved no-browser boundary is preserved rather than bypassing or relabeling those gates.
- Public compatibility: no exports, dependencies, snapshot contracts, styles or package version changed. The package ships source; parent must repin only UI and rebuild its actual 022 composition through existing public exports. Tests and this plan are excluded by the existing package allowlist. There is no new builder option or SDK change.
- Delivery verified: product/test commit `dab683df5f01dcfde241efa7c8d87124ffbbf8c9` pushed explicitly to `refs/heads/qa/kpb9-stable-hud`, exact remote hash matched. Detached worktree clean; canonical UI remains clean on main at `efa45a60b708c8f1d27207e8017f2ab31ed11955`. This results-only follow-up changes no product/package bytes.
- Next: parent runs the existing UI browser regression and genuine composed A/B under a fresh separately approved Spark GO/claim. All existing native failures and thresholds remain unchanged; the 235 ms cause is still unproven.

