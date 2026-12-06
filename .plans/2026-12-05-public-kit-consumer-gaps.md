# Shared-kit consumer gaps

Status: scroll correction source-tested and independently reviewed; actual consumer acceptance pending. Prior three fixes delivered as a7d200a. Owner: Lead92 under Coordinator434. Current Bead: `aerobeat-web-ui-36z`; prior `aerobeat-web-ui-twd` closed implementation-only. Branch: existing main, clean a7d200a before this slice.

## Current scroll correction, Dec5 21:59

Layouts813 reports first-scroll frame gaps near300ms and an interim wrapper that caps progress at50ms/frame. C4's20:38 pre-approval covers this concrete producer gap. Lead owns the small direct scroll.js change, existing tests/docs and normal push; one focused467 review remains. No child is warranted for this few-line dependent patch. Exact consumer interim pin/trace requested, but GPU attribution is not required to reproduce the wall-clock jump and is not claimed here.

**Diagnosis before editing:** Observed consumer symptom is a jump instead of a visible slide; source tick computes `(now-start)/300`. Expected: normal16ms frames keep the existing smoothstep; a stalled frame advances at most50ms, preserving visible intermediate progress. Path: move sets start → commit/paint replaces row textures → host tick arrives late → elapsed/300 reaches1 → busy clears. Root cause of the presenter jump is unbounded wall-clock advance. The reported ANGLE texture-destruction stall is an unverified underlying trigger, not a producer diagnosis. Palette, cropping or target logic do not explain elapsed reaching1. No previous producer fix; consumer wrapper is interim. Unknowns are exact GPU trace and actual consumer result after intake; owner supplies them. Minimal reproduction: move, then first tick at start+350. Proposed verification: existing regression asserts that delayed tick stays busy/intermediate, subsequent100ms gap advances only50ms, normal16ms samples stay identical and completion/reset/limits still work. Smallest correction: remember previous tick; shift start by excess over50ms, initialized before move's first paint. This mitigates the visible jump, not the GPU stall. No change to commit timing, ease, clipping, targets, registry or owner lifecycle.

Debug record: Problem=first-scroll visible tween skipped; evidence=consumer report and scroll.js64–76; root cause=wall-clock gaps consume300ms tween; failed approaches=no producer attempt, interim consumer wrapper only; action=cap per-frame advance50ms; verification=existing API delayed/normal-frame cases plus affected bundle and actual owner intake; remaining uncertainty=GPU cause and real rendered continuity.

Source result22:05: existing API regression first failed specifically `A350ms stalled frame must not consume the visible tween` (busy false). After the small shared correction, API/JSDoc/import/Vite/diff PASS. Normal16ms samples remain exactly the original smoothstep; delayed350/100ms frames each advance50ms, busy input does not recommit, and final/reset/new-move behavior is covered. README explains extended wall duration and removing the consumer wrapper. Final regression includes a5000ms idle gap before a fresh move. Direct Lead implementation touched scroll.js only; tests/docs/plan are the other three intended paths. No child/jobs.

Layouts813 supplied interim pin c656884e; Lead read the actual motion() wrapper. It shifts start using the prior host frame. Canonical implementation initializes lastTick at move before first paint, avoiding inclusion of pre-move idle time. Remove the interim wrapper in the same consumer pin change: stacking both caps would subtract excess twice. The trace and probe/logs were deleted, so reported220ms+70–100ms GPU gaps, about900ms capped slide and4650/0 native e2e remain peer reports for that interim consumer, not retained artifact proof or canonical acceptance.

Final existing API/idle regression and diff checks PASS22:08. Integration467 read full scroll.js and the actual diff22:08: no demonstrated blocker; normal ease, pre-paint initialization, consecutive caps and reset/new-move clocks verified by source review only. No GPU trace/browser claim. Next is normal commit/push/pin, with exact revision and implementation-only close recorded in36z. Root's current UIa7/000c candidate stays frozen;467 chooses a later normal intake, never WIP copies or a silent repin. Actual continuity still requires consumer frame/interaction evidence. Required key `menu-scroll-stall-continuity` is registered pending in Lead92's native tracker; all prior23 rows/evidence unchanged.

## Current decision and next check

Coordinator434 approved all three concrete Layouts813 findings Dec5 20:38, and pre-approved future small producer fixes for concrete consumer gaps. Keep the returned bars array compatible while adding `update({selected, utilities})`; expose calibration `onCelebrated`; replace the session sentence with the approved one-time sentence. No new design, world, account state, service, browser or deployment.

Source checks and the affected bundle passed; Integration467 read the actual module diffs and found no consumer objection20:56. Next acceptance check is the normal consumer's visible bar refresh and calibration-completion flow after intake. Full producer pin, upstream verification and implementation-only closure are recorded in the linked Bead after this delivery. Actual rendering/flow remain with467/813. No second browser or audit chain.

## Diagnosis before editing

- **Observed:** migrated mockup fdaa0e63 uses public kit3cf948c and deletes its private copies. It must rebuild bar draw callbacks against a recorder to refresh tab/icon ink, and restart the burst to attach completion. Shared VR copy still says “This happens once per session.”
- **Expected:** persistent bars update without replacing parts/targets; Next/return follows the original completed burst; copy says “You only need to do this once.”
- **Path:** mockup route/XR change → refreshHomeV2Bars → new captured draw callbacks; calibration real/mock host lock → setLocked → burst.play without completion → immediate onLock → consumer restarts play.
- **Root cause:** bars destructure selected/icon values at creation, with no update contract. celebrationBurst already accepts play(onDone), but calibrationPanel drops that completion point. Subtitle is an outdated literal.
- **Alternatives:** palette or renderer failure is contradicted by the captured-value closures and source stopgap. Calibration math is not involved; this is a presenter callback. No prior producer fix attempted; consumer workarounds treat missing hooks.
- **Unknown:** actual Root/rendered outcome after repin. Consumer runs resolve it; unit fixtures cannot.
- **Minimal reproduction:** retain bars while changing selected tab or mode icon; only redraw them. Lock calibration and try to observe finish without starting another burst. Read/draw default VR subtitle.
- **Verification:** existing tests draw before/after update and compare selection/icon output while retaining part identities/counts; deterministic clock drives the existing interval to confirm immediate onLock, later exactly-once onCelebrated, and no completion while unlocked/removed. Assert approved subtitle text.
- **Smallest fix:** mutable internal bar display references and array.update, forward existing burst completion, change only the obsolete sentence. Preserve standalone header/bottom callers, callback origins, geometry, stable utility IDs and existing animation. Utility list geometry changes are outside this observed gap.

Debug record: Problem=missing consumer hooks and stale copy; evidence=bars.js78–119, onboarding-shell.js215–275, mockup screens-home-v2.js337–343 and mock-calibration.js10–15; failed approaches=no producer attempts, consumer rebuild/replay stopgaps; action=add bounded public hooks; verification=existing API+affected bundle+consumer flow; uncertainty=real app input/render/fidelity pending.

## Tasks and ownership

1. DONE (source) — Coder `2f881cdb-b869-4e65-af3f-20d4d4e63959` owned only `src/menu-kit/bars.js`, verified running20:42 and settled20:44. Parent reviewed the result and retained partial update fields/live-only redraw. Returned array, native identities/geometry/origins and caller descriptors stay intact. No child commit/push.
2. DONE (source) — Lead exposed onCelebrated through the existing callback, corrected the approved sentence and documented both contracts. Existing API/JSDoc/import/Vite checks PASS20:47; final lifecycle API/diff PASS20:48. Tests cover actual kit drawing/registered targets and deterministic original burst completion, not browser/pixels. No exported duration or new timer.
3. DONE (source checks/review) — Focused467 review returned20:56 after reading actual diffs: compatible, narrowly scoped, stable parts/targets/geometry and guarded completion; no consumer objection. C4 remains the approving owner. Delivery uses intentional paths only, normal commit/push and clean upstream; the linked Bead records exact full pin/handoff and implementation-only closure. Actual UI acceptance remains separate.
4. PENDING — Actual consumer bars selection/XR icon and calibration completion/copy evidence. Original theme/input/manual gates remain active in the same goal. No terminal blocked/completed claim while required acceptance remains.

## UI Fidelity

```yaml
ui_fidelity:
  design_truth:
    repo: /home/derrick/.dsh/projects/aerobeat/aerobeat-web-assembly-menu-layouts
    files: [design/menu-layouts/src/screens-home-v2.js, design/menu-layouts/src/screens.js, design/menu-layouts/src/screens-search-v2.js]
    approved: 2026-12-05
    revision: 2 # one-time copy approved16:53; no layout change
  viewports:
    desktop: {width: 1600, height: 1000}
    mobile: {width: 390, height: 844}
  states:
    - {state: persistent-bars-refresh, tier: structural}
    - {state: calibration-celebration-complete, tier: structural}
    - {state: scroll-stall-continuity, tier: structural} # existing Search structure; motion evidence remains a gap
  real_app: {build: normal owning consumer intake/build by Integration467 and Layouts813}
  human_gate: none
```

Coverage: stable bar geometry/callbacks are rule/interaction-covered by producer regressions; clock completion is interaction-covered. Actual screenshots, token parity, paired diff/metric and residual list are explicit consumer gaps, not a fidelity verdict. Live acceptance belongs to session92c70166-d9d1-4bfd-bc39-71e66ccde096; required pending keys `menu-bars-refresh` and `menu-calibration-completion`, alongside prior pending rows. Do not duplicate its live counts here.

## Validation notes

20:46 first API run: TypeError reading menu.xr.active at isNarrow → buildHomeV2Bars. The new bar test runs before the existing text-entry test initializes runtime.xr. This is a fixture setup omission: the public runtime contract requires xr, and real consumers provide it. No product fix attempted or needed. Alternative broken bar drawing is contradicted by failing before any draw. Minimal reproduction is invoking bars with this fixture's missing xr. Initialize the fixture's actual XR-wide state before the bar call, then rerun the same API test; original desktop tests still switch it back. Actual consumer result remains unknown until intake.

## References and limits

README public menu-kit contract; C4 GO20:38; Layouts813 concrete handoff20:37; source3cf948c and records0d11e2b. Keep the same active goal, maximum safe integer rounds. No dependency/lock/server/browser/world/auth/security/paid action. Runtime input origin was already fixed in bi8: host passes dwell/click/ray; this slice does not duplicate that correction.
