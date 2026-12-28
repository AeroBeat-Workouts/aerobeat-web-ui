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
2. Complete: expose acknowledged activeHand, selected-arm half T-pose and native bottom-nav selection. Parent follow-up moves selector ownership entirely to buildOnboarding; the body only draws art.
3. Complete: revised chrome/body fixtures pass in desktop/mobile/VR in the diagnostic existing-suite run (exit 0), sequentially under MemoryMax=256M; README contract updated. Independent source review repeated for the ownership move found no demonstrated in-scope defects.
   - Independent source review by worker f4472f05 found no demonstrated in-scope defects. No visual/build acceptance claimed.
   - Default/left/right selection, anatomical clip distinction, retained progress/parts, no optimistic state, native guards and disposal checks passed in desktop/mobile/VR recorder profiles in the diagnostic run.
   - Single cycling control is the proposed compact interaction. Integration owner must confirm it and reserve nonoverlapping native footer space.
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
- Integration: publish `model.activeHand` for art and update `subtitle` with the selected-arm prompt. For chrome pass `buildOnboarding(ctx, { activeHand, selectHand(value,part,input), handEnabled, hideBack:true, nextLabel:null })`. Callable selectHand enables the seam; explicit null activeHand means enabled Two-handed. Return includes handChoice, setActiveHand(value), setHandEnabled(boolean). Omitted callback adds no selector. Body adds none even if the host forwards an extra selectHand action. Host computes handEnabled from busy/disabled/locked state; default is true. Choice remains acknowledged-only. The host owns resetting/restarting calibration when choice changes, persistence, single-arm sampling, corner-check bypass, feed/download behavior and routing.
- Resume at parent integration: accept or revise the compact cycling interaction, reserve the footer centre without overlapping navigation, exercise webcam/VR selection and retained progress/feed in the real assembly, and review desktop/stereo screenshots before Latest.

## Evidence boundary
Source checks only in this supplier lane. Parent owns real assembled desktop/stereo screenshots, fresh artifact review and Latest verification. No standalone mockup, browser on Pico or new proof framework. No golden or installed pass claimed here.
