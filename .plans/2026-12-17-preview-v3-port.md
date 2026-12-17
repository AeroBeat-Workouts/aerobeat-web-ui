# Preview v3: isolated SDK and Demo port

Status: approved bounded assignment from Coordinator bb75, December 17, 2026.
Owner: session-06f3d9d1-7928-4bf7-9598-040351850733.
Bead: aerobeat-web-ui-hqvv (GitHub #207). Design: aerobeat-web-ui-s1d (closed history).

## Current decision
Port only Preview v3 onto published SDK 90147e318dbeeb3567bfa0e9a159f78348755600 in this SD worktree. Do not merge diverged shared main. Step 1 exposes AeroBeat chart choices only. BeatSaver remains visible, labeled Coming and disabled. Retain the atomic provider capability path for later pre-baked server assets; never convert on request. This clarification arrived via467 from bb75 at10:12 AM ET. BeatSaver original selection is deferred to e5a4's server. Preserve existing Share/Report behavior; no new changes there. Integration467 owns game binding and publication. No main push without joint readiness.

Next passing check: full scripts/validate-menu-kit-api.js on the isolated port, then actual Preview at 1600×1000 and 390×844. One fresh review, then paired Latest guest IWER and phone captures through 467's queue. Local browser admission must be coordinated; do not compete for Pico's single browser.

Ownership resolved: hqvv is assigned to session-06f3d9d1-7928-4bf7-9598-040351850733; steward linked delivery #207, closed design s1d/#298 and Assembly provider #1566. Dependencies: Demo base menu-layouts8d16f7e0 and Preview reference f9d66e10; 467's paired build and publication queue. Historical accessibility/Ghost acceptance remains open and on standby, separate from this lane. The recorded execution-failed blocker (WebSocket closed 1006) was transient; December17 at10:23 AM ET the human-requested recheck resumed the same goal. Both implementation workers are running; no current terminal blocker.

## Goal and scope
Deliver the approved Scoreboard/Settings panels, combined Difficulty/Chart picker, two-column modifiers and song editor through real SDK consumers. Keep atomic host publication: setChoice(difficulty,provider,part,input), setSongChoice(songId,difficulty,provider,part,input). No optimistic domain updates or invented scores. Retain normal native eligibility, lifetime, guards and host truth.

## References
- Approved design: UI review/preview-progress-design-v3/index.html and original image assets, revision3, approved December16.
- Product source: UI739d239d3114a9ac5e521699d4dc0739287a53e8.
- Validator source: UI6d475c50563e72369f4d023763b4d68b93ee3974.
- Existing declaration: canonical UI .plans/2026-12-08-shared-menu-screens.md lines382–400.
- Demo reference f9d66e10; target menu-layouts8d16f7e0.

## UI Fidelity
```yaml
ui_fidelity:
  design_truth:
    repo: aerobeat-web-ui
    files: [review/preview-progress-design-v3/index.html, review/preview-progress-design-v3/*.webp]
    approved: 2026-12-16
    revision: 3
  viewports: {desktop: {width: 1600, height: 1000}, mobile: {width: 390, height: 844}}
  states:
    - {state: Personal empty and complete, tier: exact, drive: open playlist Scoreboard}
    - {state: Settings and modifiers, tier: exact, drive: scroll Settings}
    - {state: Playlist and song difficulty, tier: exact, drive: open AeroBeat picker and scroll song editor}
  real_app: {build: shared SDK in Demo and game via 467}
  human_gate: none
```
Approved scope delta from bb75 December17: AeroBeat choices only in step1; BeatSaver selection/hover is deferred, not silently credited. Preserve exact-tier requirements for remaining states. Fidelity verdict requires token table, original reference and actual images, diff/composite, metric and residual list. Existing functional checks remain separate; missing artifacts mean incomplete fidelity, not a pass.

Live acceptance is owned by session-06f3d9d1-7928-4bf7-9598-040351850733's acceptance_tracker. Preview keys: preview-v3-validator, preview-v3-local-desktop, preview-v3-local-phone, preview-v3-latest-game and preview-v3-latest-demo. The eleven historical accessibility/Ghost rows remain unchanged. All five Preview rows are pending; no local-built or installed acceptance claimed. Current build will move from historical RC019 to the exact Preview pair when built. References and evidence levels remain separate.

## Tasks
1. Complete: recovered references, assigned hqvv and linked design/delivery IDs and GitHub; isolated plan checkpoint7f82311 pushed before product changes.
2. In progress: SDK worker acc66a59-aa8a-477d-90b6-e771e76806b5 owns preview.js, preview-content.js, preview-contracts.js and validator migration. Demo worker c19a8d4e-29d5-4826-95a0-8c462b7af421 owns Preview binding and focused e2e changes in the isolated Demo worktree. Demo implementation134d7e71 and handoff009d35f7 are pushed; parent ownership correction c06d20a1 is pushed with a clean branch. Parent reran the reported source suite successfully (27 tests; SD preview-v3-demo-source-tests.log). SDK worker remains active, resolving migration and full-validator findings. Parent owns README, plan, integration and validation evidence.
3. In progress: full SDK validator PASS on pushed dcf19ef776aa4eee01f22d3a275e013034e48236, with existing PlayCanvas via NODE_PATH and384MiB heap; source-only log preview-v3-validator-384.log. Missing capability in an enabled-path fixture, late retired cover/Charts expectations and stale hover anchor were corrected, not waived. Parent built Demo134d7e71 against this SDK successfully at10:36 AM ET; generated bundle index-CMaE6XO7.js, build log preview-v3-demo-build.log. Existing Vite outDir/publicDir warnings remain. 467 gave explicit browser CLEAR at10:55 AM ET. Parent started the existing --preview35-content-only runner under the shared browser lock against the built SD pair (job bash-100). TMPDIR, screenshots and run.log are on SD preview-v3-local. Release immediately and send CLEAR to467 when finished. Run ended at10:57 AM ET:694 passed/14 failed, exit1. Parent inspected actual desktop PNG and all14 failure lines. Stale v2 assertions target playlist-cover completion, LAST/BEST progress, retired Modifiers tab and picker Back; Demo worker owns diagnosis/migration. Real SDK failures: provider header target heights51/54 below floor, overlapping/undersized picker gaps, cut empty-Scoreboard sentence. SDK worker owns geometry/copy repairs and focused source regressions. Shared browser lock verified free, processes ended and CLEAR sent467 immediately. No whole-run/visual/fidelity pass. Rebuild and rerun after bounded fixes, then fresh independent artifact review. Original r3 capture protocol remains unavailable per92; preserve reference bytes and record unsupported exact parity as a gap, not a pass. No unrelated gate weakening.
4. Pending: provide SDK/Demo commits and contract to467; paired Latest guest IWER and phone evidence, both Latest surfaces athlete-used. No public push before joint readiness.
5. In progress: README updated for atomic callback migration, provider capability, Scoreboard data and combined song picker. Commit/push owned documentation checkpoint; final Bead/GitHub acceptance update and closure await product checks. Exact resume: serve the built SD Demo through the existing test workflow once browser CLEAR arrives; run --preview35-content-only for desktop and390×844, then fidelity captures and a fresh independent review. Generated Demo assets remain local test output, not publication.

## Gate review and simplicity
Keep requested full validator, both-width product check and one review. Reuse existing native renderer, Demo and runners; no new matching framework or broad audit. Documentation covers the changed picker contract and AeroBeat-only scope. Source-green is not installed acceptance.

## Execution notes
10:13 AM ET: created clean SD branch review/06f3-preview-v3 at90147e31. Shared local UI main is dirty and diverged; untouched. hqvv reassignment refused because92 holds it; requested supported holder transfer, no force. s1d is closed design history and is not reopened. Goal continuation limit: Maximum safe integer.
