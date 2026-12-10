# Disabled lane presses reach native selection effects

**Status:** Source repair and actual affected-boundary checks are complete on d064 for Pro, guest and free. Unrelated9xo, family/fidelity, installed and physical gates remain open. Source checks completed at03:17 ET; diagnosis was completed before code at03:05 ET.
**Owner:** Lead92 under assigned Coordinator434. Bead `aerobeat-web-ui-xqm.31`.
**Scope:** Repair the existing approved disabled-lane requirement from28. Keep the exact “VR Only” hover, grey appearance and inert selection, including no flash or Premium prompt. No new visible design or acceptance gate.
**Parent plan:** `.plans/2026-12-08-shared-menu-screens.md`. Its fidelity tiers, references and artifact/human obligations remain unchanged.

## All account boundaries pass — 05:11 ET

Root read all13 PASS records in `../.review/home-v2-round3-20261204/lane-hover-probe-accounts/lane-probe.log`. Pro, guest and free each pass both native presses and exact VR-Only hovers. All six presses have flashmax0/Premium:false, inert host facts and grey0.5; guest/free rows are locked+disabled. Focused probes sampled9–10frames; Pro R10 separately sampled27frames. No page errors. Supplier remains d06489f4, bundle `index-C4bEzVYX.js`, consumer `e97b2218e4d95c592e7dcf2d0bd0a309d84ab389`.

Preserve the first combined probe's9pass/4FAIL log.813 explains its expectation error: it required a drawn OFF switch even for locked guest/free rows that draw only a crown. The corrected probe requires `drawnSwitch:null` for locked rows and the same drawn-OFF state for unlocked Pro; other predicates are unchanged. No producer change occurred between these probes.31's bounded affected behavior can close; the three unrelated9xo part unions remain unwaived. Source checks stop after the existing passes. No new patch or runner is indicated.

## Repaired Pro boundary passes — 04:57 ET

Root read local `e2e-r10/cmd.log`:3815/3835 now pass with flashmax0 over27frames, Premium:false, unchanged host facts and grey0.5/native-hoverable targets. Exact hovers3816/3836 pass. Final9315 is9296passed3failed, and all three remaining FAILs9137/9189/9190 are unchanged9xo part unions. No exit code is inferred.813 reports executed SDKd06489f4/bundle `index-C4bEzVYX.js`, consumer `e97b2218e4d95c592e7dcf2d0bd0a309d84ab389` (full commit Root-resolved). This is **Pro only**. Guest/free locked-lane webcam verification and Between READY VR capture are reported as running next, with no result yet.31 remains open; no new producer edit or repeated source check is warranted.

## Completed R9 intake — 03:38 ET

The local raw file is now available at `/home/derrick/.dsh/projects/aerobeat/.review/home-v2-round3-20261204/e2e-r9/cmd.log`. Root independently read its five FAIL records and final9315: **9294 passed,5 failed**.3815/3835 are the two lane flashes described below;9137/9189/9190 are unchanged9xo header/bookmark part-union failures.3816/3836 exact hovers and3846 other modifiers pass. No process exit code was supplied by that log.

813 confirms the executed SDK checkout was19da28f1, serving `index-BFzAiBXB.js`, the same bundle as the cleanf129bf4d republish. The initial566 label referred to history contained in19da, not a different executed R9 checkout. This identity is owner-reported; Root verified the raw results directly. R8 remains566/`index-Dl99y8hQ.js`. This supersedes the earlier uncertainty, preserved below as the before-code record.

The published repair remainsd06489f4fee6d7462e6a5ff2b17e5774f46bcd00.813 owns the next focused Pro and guest/free flash/Premium/hover probe on SparkD and Between READY VR capture.31 actual confirmation stays open. No new source change or repeated source checks follow merely from this final old-run intake.

## Exact observed failure — original before-code snapshot

Consumer owner813 supplied these live R9 observations, not then a completed-run verdict:

- Line3815: disabled lane90 flashes, maximum0.8334999999997672 over27frames; Premium:false. Model-disabled:true, greyed:true, baseFade/alpha0.5, native-disabled:false. Preferences, lane and screen stay unchanged.
- Line3835: lane360 similarly flashes, maximum0.7917500000004657 over27frames; Premium:false.
- Lines3816/3836: the required hover explanations pass.

The raw log is still on `dgx-spark-d:/home/derrick/aerobeat-layouts-sparkrun-r9e2e-020711-2/out/cmd.log`. Its planned local copy under `.review/home-v2-round3-20261204/e2e-r9/` is not present yet. Root has the owner's exact excerpt but has not independently read that raw file or its final result. Owner reports consumer1a786f6b plus per-frame sampling, bundle `index-BFzAiBXB.js`. Exact executed supplier metadata remains to be reconciled; the defective source is present in both566 and19da. Do not call this a completed19da suite.

## Expected behavior

A host-disabled90/360 row must remain grey and hoverable, showing its full approved “VR Only” explanation. Every selection origin must leave host facts and native selection effects unchanged. A disabled locked row must not open Premium. Enabled rows must retain normal selection and existing locked-row behavior.

## Execution path

1. Preview constructs the lane plate with a presenter callback and leaves native `disabled` false so hover can work.
2. `src/menu-kit/kit.js:552–564` registers the kit's native selection callback with `menu.addTarget`.
3. The actual host, `design/theme-demo/frutiger-aqua/lib/menu/runtime.js:1193–1206`, returns a state record containing name/hover/arm/live/blocked/input, **not onSelect**. `hands.register` captures the callback argument in its own closure.
4. Preview301–304 writes a wrapper to the returned record's `onSelect` property. That is not the registered callback, so real input never uses this wrapper.
5. The native callback sees `it.disabled === false`. It can show a locked-row tip at560 or scale/flash at561–562 before calling the presenter callback.
6. The presenter then rejects the host-disabled modifier, preventing host changes but too late to prevent native flash.

Root directly read the three relevant source sections above. The actual runtime source path is in the consumer repository `aerobeat-web-assembly-menu-layouts`; it is not producer-owned code to modify.

## Most likely root cause

The old fix assumed that changing a callback property on the returned target changed the host's registered callback. That assumption is false for the real runtime. Native selection effects occur before the presenter callback and therefore need their own activation guard, separate from hover eligibility.

## Alternative hypotheses

1. **Another writer produces flash.** Less likely: the native wrapper contains the unconditional flash assignment on precisely this path; observed values fit its normal decay. No alternative writer has been observed.
2. **Incorrect host disabled facts.** Contradicted by the actual logged model-disabled:true and correct grey appearance.
3. **Hover requires activation effects.** Contradicted by the runtime's separate hover and selection callbacks. Blocking activation need not disable hover.

## Why the previous fix and test failed

The566 Preview fix mutates the returned target record. The existing validator's `addTarget` stub returns `{...options}`, exposing the callback as a mutable `target.onSelect`. Its test directly calls that property. It therefore exercises the ineffective replacement wrapper rather than the callback captured at registration. Source333 passed its stated fixture, not the real input route. R8 checked final host outcomes and hover but did not sample transient flash, so it could not detect this remaining defect.

## Unknowns

- Locked disabled-row Premium activation is plausible from native560 but **not observed** in R9. Preserve the existing source regression for it; do not claim an actual Premium failure.
- R9 remains live, so its final exit/result and exact executed supplier metadata are not yet available locally. Consume813's normal report without stopping or duplicating the run.
- The existing19da ready-state capture is still missing and remains assigned to813; this repair does not satisfy that gap.

## Minimal reproduction

Open the webcam Preview modifiers with lane90 or360 supplied as disabled. Rest the pointer to confirm the grey row's exact hover, then press the same native target while sampling its flash field each frame. Current real routing flashes despite unchanged host facts. A direct call to the mutated returned-record property does not reproduce the real route and is not an adequate regression.

## Proposed verification

Preserve the callback supplied at `addTarget` registration independently from the returned record. Drive the disabled-lane source regression through that captured callback, including locked/unlocked and click/ray/dwell cases. The current Preview-only wrapper must no longer intercept the test. Assert no flash/scale/Premium or host mutation while preserving exact hover and later re-enabled selection. This is focused source proof, not a replacement for813's actual input test.

Run the existing public build and256MiB native/JSDoc/import/whitespace checks once for the changed source. Then give813 the published pin for its same affected real-click/per-frame assertion. No weakened max0/noPremium check, new runner, extra audit or full-gallery repeat.

## Recommended fix

Add one optional native part state, `selectionDisabled`, checked with the existing liveness/visibility guards before any Premium, scale or flash effects. Publish it from the existing modifier state binding; native `disabled` stays false for disabled lane hover. Remove the ineffective returned-record callback mutation. The absent/default state leaves other parts unchanged. Prefer this single boolean and existing state binding over a new predicate API or registration adapter.

## Execution tasks

1. Diagnosis and source ownership: Lead92, complete before code.
2. One focused coder pass: kit activation guard, Preview state and captured-registration regression. No host edits, commits or pushes by the child.
3. Lead92 review, public/native/JSDoc/import checks, affected docs and exact publication.
4. Existing consumer owner813 executes the affected real route on the new pin. Preserve all other open acceptance gates.

## Debugging record

Problem: Host-disabled Preview lanes still flash on real native press.
Observed symptom: R9 owner excerpts3815/3835 show maxima0.8335/0.79175; hover passes and host facts remain unchanged.
Root cause: Preview mutates a returned state record, not the registered callback; native effects precede presenter rejection.
Evidence: Actual host runtime1193–1206, kit552–564, Preview301–304; owner-supplied raw excerpts, full raw/final pending.
Failed approaches: Post-registration target.onSelect wrapper; mutable-callback fixture; R8 final-state checks without flash sampling.
Corrective action: Separate native selection-disabled state before effects; retain hover and remove dead wrapper.
Verification test: Captured-registration callback source regression, existing suite/build, then813 actual native click with per-frame flash/Premium assertion.
Related files/components: src/menu-kit/kit.js; src/screens/menu/preview.js; scripts/validate-menu-kit-api.js; consumer menu runtime/hands registration, read-only.
Remaining uncertainty: Actual locked Premium outcome; final R9 supplier/exit metadata; new-pin actual fix confirmation and ready-state capture.

## Verification progress

The existing coder returned31.1 normally. Root reviewed the three-file diff. Public461 passed:64modules,155ms, both public SDK entry points built. It is a source/library build, not a browser-input result.

Native462 exited1 before the new lane assertion: `TypeError: p.inner.scale is not iterable` at3357. JSDoc/import checks after it did not run. Root read `UnitEntity`629–640: the instrumentation-only `scale` property exists only after `setLocalScale`, while `getLocalScale()` always reads the initialized GraphNode. Root corrected only the new test snapshot to `getLocalScale().clone()` and the comparison to `getLocalScale()`. The no-scale assertion remains; product source and the passing public build are unchanged. Rerun the failed existing native/JSDoc/import chain after this concrete fixture correction, not another public build.

After that fixture-only correction,464 completed EXIT0: the full native suite passed under the unchanged256MiB limit, then JSDoc/import/whitespace passed. The captured-registration regression now executes with the returned method replaced by a failure sentinel, checks locked/unlocked click/ray/dwell while webcam tracking is enabled, and preserves zero flash/scale/Premium/actions/uploads/model changes plus exact hover. Re-enabling invokes the same registered callback and restores normal action/flash. Source461/464 checks are complete and stop here. Actual new-pin browser confirmation remains813-owned and open. No fix-removal counterfactual was run or required.

The child's default CLI claim incorrectly used the configured human name. Its explicit real-actor handback was refused. Exact Coordinator434 authorized normal reclaim after the03:11:42 lease expiry. Root uses only that exact own leaf and its real actor, never force, a human actor or foreign-replica override. This is a ledger correction, not product proof.
