# Preview v3: isolated SDK and Demo port

Status: approved bounded assignment from Coordinator bb75, December 17, 2026.
Owner: session-06f3d9d1-7928-4bf7-9598-040351850733.
Bead: aerobeat-web-ui-hqvv (GitHub #207). Design: aerobeat-web-ui-s1d (closed history).

## Current decision
December17 at12:36 PM ET: bb75 approved an additive optional settings.beatsaverDifficulties:number[] mask for playlist/song pickers after467 observed an Expert-only package (#1566). Missing mask retains current enabled-level behavior; capability=false retains the Coming hold. Disable absent package levels without changing host validation, conversion policy or first-pair enablement. Next: implement the small SDK/contract/README/validator change, run existing tests, review and push the isolated branch. Browser remains queued (467 explicitly not CLEAR at12:35 PM ET), and publication remains held. The complete side-by-side folder was copied to cookie /home/derrick/aerobeat-review/preview-v3-real/ under bb75's assigned claim; all15 files match SD and all26 HTML references open. No remote browser or server started.

Port only Preview v3 onto published SDK 90147e318dbeeb3567bfa0e9a159f78348755600 in this SD worktree. Do not merge diverged shared main. Step 1 exposes AeroBeat chart choices only. BeatSaver remains visible, labeled Coming and disabled. Retain the atomic provider capability path for later pre-baked server assets; never convert on request. This clarification arrived via467 from bb75 at10:12 AM ET. BeatSaver original selection is deferred to e5a4's server. Preserve existing Share/Report behavior; no new changes there. Integration467 owns game binding and publication. No main push without joint readiness.

Current result, December17 at11:34 AM ET: repaired SDK5d7e777 and Democ615a363 built as index-BiQoL07J.js. Full source validator passes; actual existing --preview35-content-only run passes825/825 at1600×1000 and390×844, device pixel ratio1. The19 original PNGs and log are on SD under preview-v3-repair-local. Parent inspected completed/empty Personal Scoreboard and phone Coming picker. Empty copy is complete; BeatSaver press remains inert. This is local built behavior, not installed or exact-fidelity acceptance.

Current review, December17 at11:47 AM ET: fresh independent reviewer5b00f00e inspected16 actual PNGs and7 approved originals, found no demonstrated repaired-state usability defect requiring another repair, and independently passed3 host-choice source tests. Review is preserved in review/preview-v3-real/fresh-review.md. The compact review/preview-v3-real/index.html pairs byte-preserved approved images with real-build captures and lists visible differences and missing states. bb75 accepted this SD delivery location under Derrick's no-new-Pico-writes instruction. The original capture protocol is gone; bb75 directed no reconstruction of a pixel-diff protocol. Exact fidelity remains INVALID. bb75 will ask Derrick whether eyes-on approval replaces that gate; no replacement approval yet and publication remains held. Next acceptance check: Coordinator gate decision, then paired Latest Guest IWER/phone and latest-ui athlete flows through467. No browser slot is owned. No slots across12:00–12:30 PM ET for the Pico DSH restart; explicit467 CLEAR is required afterward too.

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

Live acceptance is owned by session-06f3d9d1-7928-4bf7-9598-040351850733's acceptance_tracker. Preview keys: preview-v3-validator, preview-v3-local-desktop, preview-v3-local-phone, preview-v3-latest-game and preview-v3-latest-demo. The eleven historical accessibility/Ghost rows remain unchanged. Current tracker build is Preview-v3-SDK-5d7e777-Democ615a363-index-BiQoL07J. Validator row passes with source plus genuine built-boundary checks; both golden rows remain INVALID for missing fidelity artifacts; both Latest rows remain pending. Historical eleven rows unchanged:1/16 total required passes (1/5 Preview;0 installed). References and evidence levels remain separate.

## Tasks
1. Complete: recovered references, assigned hqvv and linked design/delivery IDs and GitHub; isolated plan checkpoint7f82311 pushed before product changes.
2. Complete: initial SDKdcf19ef and Demo134d7e71 ports are pushed. SDK repair5d7e777 fixes the observed native picker geometry using existing list paging and wraps the complete empty Scoreboard sentence without lowering font floors. Full validator passes at384MiB (preview-v3-repair-validator.log); SDK branch is clean and synchronized. Demo0a9ea365 migrates11 stale assertions;4aaf0f36 adds actual state captures;c615a363 pages native choices wholly into view before physical presses and captures scrolled Coming state. Demo source suite27pass/0fail, syntax and diff checks pass. Both bounded workers finished; parent owns integration and actual validation. No geometry/eligibility gate was weakened.
3. Complete (initial failed-run history follows; repaired outcome above): full SDK validator PASS on pushed dcf19ef776aa4eee01f22d3a275e013034e48236, with existing PlayCanvas via NODE_PATH and384MiB heap; source-only log preview-v3-validator-384.log. Missing capability in an enabled-path fixture, late retired cover/Charts expectations and stale hover anchor were corrected, not waived. Parent built Demo134d7e71 against this SDK successfully at10:36 AM ET; generated bundle index-CMaE6XO7.js, build log preview-v3-demo-build.log. Existing Vite outDir/publicDir warnings remain. 467 gave explicit browser CLEAR at10:55 AM ET. Parent started the existing --preview35-content-only runner under the shared browser lock against the built SD pair (job bash-100). TMPDIR, screenshots and run.log are on SD preview-v3-local. Release immediately and send CLEAR to467 when finished. Run ended at10:57 AM ET:694 passed/14 failed, exit1. Parent inspected actual desktop PNG and all14 failure lines. Stale v2 assertions target playlist-cover completion, LAST/BEST progress, retired Modifiers tab and picker Back; Demo worker owns diagnosis/migration. Real SDK failures: provider header target heights51/54 below floor, overlapping/undersized picker gaps, cut empty-Scoreboard sentence. SDK worker owns geometry/copy repairs and focused source regressions. Shared browser lock verified free, processes ended and CLEAR sent467 immediately. No whole-run/visual/fidelity pass. Rebuild and rerun after bounded fixes, then fresh independent artifact review. Original r3 capture protocol remains unavailable per92; preserve reference bytes and record unsupported exact parity as a gap, not a pass. No unrelated gate weakening.
4. Pending: provide SDK/Demo commits and contract to467; paired Latest guest IWER and phone evidence, both Latest surfaces athlete-used. No public push before joint readiness.
5. In progress: README updated for atomic callback migration, provider capability, Scoreboard data and combined song picker. Commit/push owned documentation checkpoint; final Bead/GitHub acceptance update and closure await product checks. Exact resume at11:47 AM ET: actual repaired run825/825 PASS and fresh review collected in full. SD side-by-side page is prepared for bb75/Derrick; no further product repair justified by reviewed usability evidence. Disclosed missing phone-empty/scores-empty fixture, fully scrolled modifiers, dedicated desktop editor Reset capture and immediate post-reset browser assertion. Formal fidelity remains INVALID pending the human gate decision; do not publish. At the next authorized affected-state check, cover these gaps through the existing runner. Full validator and paired build logs plus19 original PNGs are retained on SD; failed first-run directory is unchanged. No live parent jobs/browser; next shared browser action requires467 CLEAR and must avoid12:00–12:30 PM ET. Generated Demo assets remain local test output, not publication.

## Gate review and simplicity
Keep requested full validator, both-width product check and one review. Reuse existing native renderer, Demo and runners; no new matching framework or broad audit. Documentation covers the changed picker contract and AeroBeat-only scope. Source-green is not installed acceptance.

## Execution notes
12:37 PM ET: standalone coder118194ea-ded5-47bc-a433-158af4a7f64d launched and verified running for the approved difficulty-mask slice. Owns only preview.js, preview-contracts.js, existing API validator and README; parent owns this plan and acceptance. No browser/server or Pico writes permitted; full existing source validator, explicit-file commit/push and bounded results required. Plan checkpoint b16b823 pushed before implementation.
10:13 AM ET: created clean SD branch review/06f3-preview-v3 at90147e31. Shared local UI main is dirty and diverged; untouched. hqvv reassignment refused because92 holds it; requested supported holder transfer, no force. s1d is closed design history and is not reopened. Goal continuation limit: Maximum safe integer.
