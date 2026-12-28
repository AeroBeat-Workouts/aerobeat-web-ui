# One-handed calibration UI supplier

Status: approved implementation slice; integrated visual acceptance belongs to parent
Owner: session-59ad7664-075f-4b64-bb87-03d9b5aea5b4
Bead: aerobeat-web-ui-ygxe
Parent: ../.06f3-full-grid-assembly/.plans/2026-12-27-onehand-calibration.md (aerobeat-web-assembly-l13tb; do not close)
Base: 652224147b221e11a25ef6a0824ac6fea22f9114

## Scope and next check
Add native bottom navigation hand choice and selected-arm illustration. Two-handed is the default. Keep host-owned prompts, sampling, storage, corner-check policy and navigation. Preserve current source geometry, tracking feed and progress; do not intake held redesign 9a8619d.

## Tasks
1. Complete: inspect README, current base and native contracts; claim UI Bead.
2. Complete: expose acknowledged activeHand, selected-arm half T-pose and native bottom-nav selection. Final parent decision: presenter owns the single cycling control; remove the intermediate buildOnboarding seam. Preserve existing Back/Continue.
3. Complete: final presenter/nav-gap fixtures pass in desktop/mobile/VR in the diagnostic existing-suite run (exit 0), sequentially under MemoryMax=256M. Checks cover unchanged Back/Continue gaps, whole footer target and complete readable labels, visibility without chrome, no duplicated selector, host acknowledgement, guards, art/progress retention and cleanup. README contract updated.
   - Independent source review by worker f4472f05, repeated for the final presenter/nav-gap geometry, found no demonstrated in-scope defects. No visual/build acceptance claimed.
   - Default/left/right selection, anatomical clip distinction, retained progress/parts, no optimistic state, native guards and disposal checks passed in desktop/mobile/VR recorder profiles in the diagnostic run.
   - Parent approved a single cycling current-value control. It reserves unchanged navigation slots, without requiring chrome or hiding Back/Continue.
4. Delivery: explicit seven-file commit/push; parent handoff supplies the final commit/tree and clean remote status.

## Existing suite failure diagnosis
- Observed: full menu-kit check stops at `between/desktop: between-retry`, assertion near line 6940, before calibration checks.
- Expected by test: every unavailable control remains present and disabled. Actual Between geometry filters absent optional controls (`between.js:95–96`), so `find('between-retry')` fails for null control before testing disabled state.
- Execution: Between error state → controls.retry=null → geometry excludes retry → existing test unconditionally looks up retry.
- No Between product or test code is changed in this patch. Missing dependency was separately resolved using the assembly node_modules through NODE_PATH; it does not explain this assertion.
- Verification: replay unchanged HEAD test source, then run calibration checks with only the unrelated Playing/Between block excluded in memory by a temporary loader. The committed suite remains unchanged apart from added calibration assertions. Full-suite pass is not claimed.
- Recommended separate repair: reconcile the Between missing-capability contract/test in its owning slice, filed as aerobeat-web-ui-u7yi. Do not silently weaken that gate here.
- Baseline replay: exit 1 with the same assertion. Diagnostic run (only Playing/Between block omitted in memory): exit 0, including all new calibration assertions in three profiles. Both used `systemd-run --user --scope -p MemoryMax=256M`, `NODE_PATH=../.06f3-full-grid-assembly/node_modules` (absolute path at execution), and `node --loader ./scripts/.onehand-check-loader.mjs scripts/validate-menu-kit-api.js`. Temporary loader used `git show HEAD:scripts/validate-menu-kit-api.js` for baseline and removed the text between existing `// 4cz/gj0:` and `// xqm.1/.2:` boundaries for diagnostic execution. Loader removed before commit; no runner or gate change shipped.

## Other checks and integration handoff
- Passed: changed JavaScript `node --check`, `git diff --check`, public-import and component-rule checks.
- Existing JSDoc gate fails on missing `// @ts-check` headers in unrelated files (athlete-card, icons-r3, score-format, and other existing menu sources); no changed file named by the failure. Later checks in that initial `set -e` batch did not run, so they were invoked separately.
- Product contract check cannot load `@aerobeat/web-contracts` in this dependency-free supplier worktree. Source contract and real assembled build checks remain parent responsibilities; no dependency install was added here.
- Integration: publish `model.activeHand`, supply `actions.selectHand(value,part,input)` and update `subtitle` with the selected-arm prompt. Explicit null means Two-handed; no callback means no selector. Presenter guards global busy/disabled/locked facts; choice remains acknowledged-only. No buildOnboarding seam remains. The host owns restarting calibration when choice changes, persistence, single-arm sampling, corner-check bypass, feed/download behavior and routing.
- Final geometry: name calibration-hand; x=homeCentre.x, y=layout.footerY, depth1.69. Width=min(440,homeCentre.w−48−2×navWidth−2×TARGET_GAP), with navWidth340 VR,200 narrow,220 desktop. Default widths: desktop240, portrait120, VR362. Normal height=TARGET_MIN with BODY label. At width<200, use TEXT_MIN22 portrait label in short lines (One-/handed/Left or Right; Two-/handed), height96. Entire target stays within124px portrait footer, preserving75px target floor and16px gaps to existing unchanged Back/Continue. No chrome is needed for visibility.
- Resume at parent integration: exercise webcam/VR selection, retained Back/Continue and auto-return without chrome, confirm retained progress/feed in the real assembly, and review desktop/stereo screenshots before Latest.

## Evidence boundary
Source checks only in this supplier lane. Parent owns real assembled desktop/stereo screenshots, fresh artifact review and Latest verification. No standalone mockup, browser on Pico or new proof framework. No golden or installed pass claimed here.
