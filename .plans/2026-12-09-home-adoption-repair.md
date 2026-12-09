# Home actual-adoption repair — aerobeat-web-ui-72h

## Coordinator capacity disposition — 08:59 ET

After the original diagnostic/source handoff below, parent asked434 about the actual0.2222222px deficit.434 explicitly answered: **“Restore the 4 tiles using the 0.5 px rounding allowance. It matches the approved original and the existing Home row-capacity rule.”** Parent owns the normally returned72h claim and will apply that single allowance to the count numerator, keeping actual card widths derived from the unchanged whole viewport. At1920 four whole161.9444444px tiles fit; no font, target floor, gap, peek, panel bounds or new fixed-column rule changes. The minimum162 is now a nominal capacity heuristic with the approved existing-style0.5px rounding allowance, not an exact acceptance token. The earlier strict-minimum/no-capacity-edit conclusions below are historical and superseded ONLY for this approved rounding. Native QA must verify four at the supplied1920 geometry, complete nonpartial targets and unchanged other derived capacities. Final affected public build follows the parent runtime edit;57 remains genuine pre-rounding evidence.

Diagnosis completed before product edits, December 9, 2026, 08:46 ET. Owner: Lead92-HomeAdoptionRepair; parent Lead92 owns final public build, existing native QA and actual host adoption. Scope: this new record and `src/screens/menu/home.js` only. Read README, active shared-menu plan, previous Home diagnosis and guarded-claimed72h from Lead92; claim readback confirms in_progress. Other staged Email/Consent work and `:memory:.ses` are protected.

## Exact observed failure

Read actual `/home/derrick/.dsh/projects/aerobeat/.review/shared-hsp-r3/e2e.log`6330–6403. At6347 the1600×1000 projected card is x612.5–987.5/y197.265625–502.9296875; its source tile is x720.26499–879.73501/y449.21875–566.40625. They overlap vertically by53.7109375 screen pixels. At6385 the1280×800 equivalent overlaps by42.96875px. These are measured host rectangles, not new layout constants. At6391/6397,1920 and2560 side placement succeeds.

Directly read current275-home-v2-playlist-hover-flat.jpg and -vr.jpg in that artifact set's shots folder, original273 flat/VR in critic-r2/shots, and original271-home-v2-layout-home-1920x1080-flat.jpg. Current flat visibly covers the upper part of hovered Tidal Steps but stays within Workouts; current VR places below without apparent source overlap. Original273 crossed into Friends. Original271 has four whole columns. No current1920 image was supplied; current1920 geometry IS supplied by log6401, so geometry conclusions below are not a visual-fidelity verdict.

Log6401 reports actual current panel widths755.8918919,755.8918919,929.7777778,1522.3703704 and capacities3,3,3,7 at1280/1600/1920/2560.6402–6403 confirms live panel gutters/insets.6349–6350 and6360 confirm meaningful disabled peeks and whole Friends cards. Preserve those fixes.

## Expected behavior

Informational hover stays within its own panel and visible camera bounds without covering its source tile. Fit detail row count to actual available space before placement; no font shrink, invented song data or escape into Friends. Keep full-size live BODY tile captions, meaningful artwork-only disabled peeks, whole Friends cards and existing IDs/actions/lifecycle. Responsive capacity is the largest number of whole minimum-width tiles fitting the actual viewport, not a fixed three or four.

## Execution path

`createHomeScreen` builds `workouts`172–238 using live metrics/layout. Tiles retain their source panel and actual input viewports. Native hovered target enters `hoverCards`; the screen tick calls `updatePlaylistCard`393–424. That function intersects owning-panel/frame/camera bounds403–406, but407 chooses up to six detail rows from the ENTIRE panel height. It sizes the card409–412, tries right/left415–416, then below/above417, and finally clamps418. When neither side fits and neither vertical space fits the oversized card, the final clamp moves the card back over its source.

## Most likely root cause

Established: detail capacity is calculated before selecting a placement and uses total panel height instead of the space adjacent to the hovered tile. Containment alone is not non-overlap. At1600, converting the logged rectangles using the actual source dimensions (tile120px high → projected117.1875px) gives source top460/bottom580, padded panel top202/bottom788. Native gap16 leaves242px above and192px below. Desktop fixed header/summary/padding height121 plus six32px rows gives313px: neither vertical side fits. Three rows give217px and fit above, leaving source artwork intact. Two rows185px fit below. Use the larger valid vertical space when horizontal placement is impossible.1280 has the same native geometry and merely different projection. No camera constant needs changing.

## Responsive capacity diagnosis — actual1920 geometry

Current1920 Workouts width929.7777777777776 comes from log6401 and agrees with `metrics.js`43–114 live frame/columns. Native arrow centres are48px inside panel; half target28; decorative peek40 (gap16 plus art24); extra clearance1. Thus viewport width =929.7777778−2×(48+28+40+1)=695.7777778.

Minimum whole tile width is max(120×1.3,18×9)=162. Four require4×162+3×16=696. Current geometry misses by0.2222222 design pixels; forcing four would produce161.9444444px tiles below the existing minimum. Original peek policy used32 instead of40, yielding711.7777778px and four166px-class whole tiles. The old screenshot's four are therefore explained by the old smaller peek reservation, not proof that four fit under the preserved current rule. At1600 actual view521.8918919 fits three163.2972973px tiles; at2560 view1288.3703704 fits seven170.3386243px tiles. Counts3,3,3,7 follow the live minimum rule, not a fixed3 cap.

No capacity product edit is justified: a different minimum, smaller peek, arrow inset or clearance would be a separate design tradeoff. Do not silently shave0.222px or hardcode four to satisfy an old strict-growth assertion. Parent QA should compare count against whole-tile geometry, and813 should supply the missing current1920 screenshot before any visual disposition. If four at1920 remains a required design change,434 must choose which space constraint changes. This repair does not promise four or waive fidelity.

## Ranked alternative hypotheses

1. **Whole-panel rather than adjacent-space row fitting — established** by source407/417/418 and actual overlap; sufficient to explain the failure.
2. **Stale local host renderer — contradicted for this input** by the new shared adoption, changed contained hover, current geometry and preserved peek/Friends results. The previous diagnosis's legacy-boundary statement is historical, not current adoption status.
3. **Projection mismatch or kit clipping defect — lower likelihood here.**1280 and1600 show identical native-layout overlap after projection;1920/2560 side placement passes. No kit or camera patch is warranted. VR side projection remains an actual-host validation boundary.
4. **Fixed3 responsive cap — contradicted.** Same source produces7 at2560; near-threshold1920 arithmetic explains3. No phantom fourth tile or partial active title is permitted.

## Why the previous fix was insufficient

The prior f52 correction addressed frame-wide escape, decorative title leakage, Friends peeks and per-title font shrink. It retained the old side/below/above/clamp algorithm and whole-panel row sizing. The new narrower containing region exposes its fallback flaw. Earlier native/public checks were source checks, not actual placement proof. Do not revert the four intended fixes or repeat the same clamping-only adjustment.

## Unknowns

Current1920 raster is missing; parent/813 must capture it normally. Actual candidate font ink, projection, token parity, diff/composite/metric/residual artifacts, physical headset and installed flows remain open. Extremely small adjacent spaces may not fit even the existing minimum two detail rows at live roles; a hover must not render over its own tile just to show more content. The proposed bounded placement hides the informational overlay only if no valid rectangle can fit its existing minimum, rather than shrinking fonts or covering its source. Parent native QA should exercise all profiles/rows, especially compact MOBILE and Activity; an actually observed missing-hover state needing a different presentation requires disposition, not a guessed redesign here.

## Minimal reproduction

On actual adopted Home at1600×1000 or1280×800, hover the middle Popular tile Tidal Steps using normal pointer input. Six detail rows do not fit on either vertical side, but three fit above. At1920/2560 the supplied side-placement case already fits. For capacity, inspect actual1920 Workouts width929.7777778, whole-tile viewport and existing minimum162; do not infer capacity from CSS width alone.

## Proposed verification before fix

Parent's existing native fixture should read actual public-presenter parts and hover them at every row/column/profile, asserting both owning-panel containment AND no positive-area intersection with source. In1600 native geometry expect no more than3 detail rows above this middle source, with correct remaining-song count. Preserve successful side placements and actual supplied title/summary, native targets, partial-card disable, scroll endpoints, whole Friends, update and teardown. For1920 assert the derived whole-tile capacity and minimum width; do not preserve an invalid strict-growth expectation. Parent owns the one final genuine build and same native QA chain; this worker runs only syntax and owned whitespace.

## Recommended smallest fix

Retain current width/own-panel bounds and side-first policy. Compute available left/right width and above/below height from the actual source rectangle plus live TARGET_GAP. Prefer right, then left if the normal card width fits. Otherwise choose the larger vertical room and calculate maxRows from that room, not the whole panel. Preserve live text roles and six-row upper bound, existing name/summary/song/more content recipe and no target on the hover. Position using that chosen direction; clamp only along the perpendicular axis, never back toward the source. If no candidate fits the current minimum content footprint, fade out rather than paint an overlapping card. Do not change capacity arithmetic or any retained peek/caption/Friends/input behavior.

## Debugging record

Problem: actual adopted Home hover self-cover and1920 capacity concern.
Observed symptom: measured53.71px/42.97px source overlap at1600/1280; actual capacities3,3,3,7 versus old four-column1920 image.
Root cause: card rows fitted to whole panel before placement; previous fallback clamps oversized card over source. Capacity is a0.2222222px shortfall under the preserved current minimum/peek geometry, not a fixed3 cap.
Evidence: original/current images, actual log6347/6385/6391/6401, Home407–418, metrics43–114 and arithmetic above.
Failed approaches: previous own-panel containment fixed escape but not self-overlap.
Corrective action: adjacent-space row capacity and directional placement; preserve current capacity until an explicit design tradeoff is approved.
Verification test: parent final public build, same existing native QA no-intersection/whole-capacity cases, then813 matched real captures.
Related components: Home presenter only; read-only existing metrics/native fixture and actual host artifacts.
Remaining uncertainty: current1920 image, compact no-space hover cases, actual candidate pixels and all existing fidelity/installed/human/physical gates.

## Implementation and handoff

Final runtime write: **2026-12-09 08:48:18.437333009 -0500**. Only Home hover fitting/placement changed. Normal card width and side priority remain; vertical placement uses the larger adjacent room, row capacity derives from that room, and only the perpendicular coordinate clamps. Zero-/one-song supplied records need only their actual row footprint; longer lists retain the existing minimum two rows (song plus remaining count). Insufficient space fades the informational overlay out instead of drawing it on the source. No capacity/peek/caption/Friends/input/lifetime arithmetic changed.

Actual source checks at08:48:34 ET: `node --check src/screens/menu/home.js` PASS/exit0; `git diff --check -- src/screens/menu/home.js .plans/2026-12-09-home-adoption-repair.md` PASS/exit0 for tracked changes; direct exact-two-file trailing-whitespace scan PASS, including the untracked record. Git diff does not by itself cover the untracked record; parent staged check remains required. No build/suite/JSDoc/import/browser/server/hardware/child/runner/staging/commit/push or background job was performed. Other owners' staged files and protected memory file were untouched.

Parent next: genuine final affected public build, then the SAME existing native QA chain with actual part containment/nonintersection/detail-capacity cases and geometry-derived responsive counts. Then813 normal actual adoption/captures, including missing current1920. All53 acceptance gates and family/host/font/token-diff-fidelity/installed/human/physical/game-freeze boundaries remain OPEN and unchanged. No fidelity verdict. Normal72h return to Lead92/in_progress; no force/close. Simplicity: fit once to an adjacent rectangle instead of retrying/clamping an oversized card or adding alternate tooltip controls; capacity remains one existing whole-tile formula rather than viewport-specific promises.
