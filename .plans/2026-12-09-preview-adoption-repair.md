# Preview adoption repairs — h1k, 9xo, 2m3

Date: 2026-12-09. Owner: Lead92-PreviewRepairs. Parent: `.plans/2026-12-08-shared-menu-screens.md`.

## Before-code diagnosis (debug-skill)

Read README/current plan, complete three Beads and Git status. Normally claimed ALL three with --if-assignee Lead92 at08:44:28; readback confirms Lead92-PreviewRepairs/in_progress. Protect staged Parent Email/Status/public files, existing QA fixture and unrelated `:memory:.ses`. Parent Status is done and untouched.

### Exact observed failure

Actual813 Spark adoption evidence is `.review/shared-hsp-r3/e2e.log`:3210/3232 report the one native visible lane90/lane360 tooltip painting ONLY `["Lane changes need VR. A webcam","can't follow you when you turn"]`, omitting the supplied ending.5472 reports preview-song-1 `I Wanna Be Like You (Sim Gretina Remix)` cut=true at x16/title room263/row372×82.6919/6936/6951 report actual rendered phone gaps approximately40,16,40 instead of three equal40 gaps.6922/6924/6954 isolate title top ink22.996px rather than24; all native row/side insets are24. These are actual recorded observations, not a fresh run here.

Personally viewed actual177webcam flat+VR,271BeatSaver VR,175default VR and265phone existing images. VR Harbour Sprint is visibly shortened in the420px side panel; phone switcher/content frame rims nearly touch. Current source independently explains those observations.

### Expected behavior

Keep every supplied tooltip/title word visible at live roles/floors using existing native measurement/wrapping/paging. No font shrink for tooltips, no new renderer/framework/default facts. Preserve explicit tooltip dimensions where adequate and the existing camera-bound placement/fade/disposal. Phone body face gap must include live frame outsets, matching header/footer separation. Preserve per-ID intents/capabilities, native targets, retained updates and lifecycle.

### Execution path

h1k: supplied modifier reason → preview.js176 hoverTip registration (no size override) → v2-common.js44 registration/one reused tooltip → updateV2Common90 defaults360×two-line-height → draw57 wrapLines(...).slice(0,2) → third line is never drawn. Width/height options ALREADY exist. Merely increasing height cannot restore explicitly sliced text.

9xo: playlist.name → preview262 T/text at H2 with max=inner−TARGET_MIN−16 → kit.js31–36 removes characters and adds ellipsis. Song.title → preview290 fixed TEXT_MIN/max=W−106 → the SAME truncation even at its live floor. Fixed songH267 reserves three rows of copy, not extra title lines. Playlist header/CTA are fixed outside the song viewport, so arbitrary floor-wrapped headers also need the existing native scroll path. Editor panel238 uses the same truncating header route for supplied song title.

2m3: panelSwitcher25–38 creates a real section at centre.top with its returned section.h; Preview63 separately guesses104+TARGET_GAP. menuLayout61–63 already reserves TARGET_GAP+two PANEL_FRAME_OUTSET12 for adjacent native frames. Preview skips those two outsets between switcher and body, causing precisely24px missing face gap. The1px text-ink residual is a separate baseline/font-bound effect: generic panel88 uses baseline48/H2, not a missing side inset.

### Most likely root causes and alternatives

These explicit slice/max/fixed-offset paths are causal, not inferred service or data bugs. Missing supplied copy is unlikely: logs show exact original song input, and the tooltip source contains the full reason. Camera projection cannot explain the tooltip's exact two-line slice or song cut=true; preserve the existing fitter. A profile mismatch alone cannot explain the exact24px frame-gap deficit; live geometry confirms it. Actual browser font glyph metrics affect the1px residual and remain an independent unknown, not justification for global font/profile changes.

### Why previous fixes failed

No product fix was attempted in this assignment. A height-only tooltip suggestion would treat the symptom while slice(0,2) still discards text. A larger magic104 replacement would hard-code today's switcher rather than follow its live geometry. Shrinking song labels below TEXT_MIN or dropping words would violate the requirement. Do not retry those approaches.

### Unknowns and minimal reproduction

Current candidate captures, browser-font bounds, token/diff/metric/residual artifacts and installed/physical proof are not available from source checks. Parent's ONE existing QA and813 actual served captures resolve them. Reproduce h1k by hovering lane90 or lane360 on webcam with the recorded reason;9xo by opening Harbour Sprint in VR or the recorded long song on372px row;2m3 by opening any Preview phone tab at390×844. Short titles/reasons fitting existing allocations avoid the first two failures.

### Proposed verification before fix

Existing native QA should record ALL actual wrapped tooltip draw lines at its real height; explicit width/height/depth/gap, singleton/fade, camera containment and cleanup must remain intact. Record full long playlist/song/editor title text with no overflow at/above TEXT_MIN, actual viewport reachability/full controls, retained identity/zero identical uploads and staged failure cleanup. Derive phone body top from the REAL switcher face bottom plus live gap+two native frame outsets; compare all three phone gaps. Then genuine affected parent public build and SAME one QA chain;813 owns actual captures. No additional runner/gate.

### Recommended smallest fix

1. In hoverTip's full-copy size path only, remove the line cap, cache actual whole-token wrapped lines, and size to at least their measured line height plus existing padding. Preserve larger explicit height/default two-line minimum, explicit width/depth/gap and existing camera/lifecycle.
2. Use native fitted heading size down to live TEXT_MIN, then full wrapping if still needed. Song titles already at TEXT_MIN wrap without shrinking. Measured title rows extend allocations. Put playlist/editor heading composites through the SAME native list path so excess title copy can scroll, retaining ordinary source coordinates and all existing IDs/actions. No new layout or scrolling framework.
3. Obtain the actual switcher section from panelSwitcher return inside the existing staged build. Derive body top from its bottom+L.gap+2*PANEL_FRAME_OUTSET, not another104 offset. Leave side insets24 unchanged.

### Fidelity classification

The active discovery-library-preview tier is STRUCTURAL (plan285); pixel diff is advisory with existing default5% and required artifact/residual reporting. The missing24px gap and omitted required copy are demonstrated structural/content defects. The approximately1px ink inset delta is a small font/baseline residual, not a new blocking gate or permission to redesign fonts. No independent fidelity verdict is issued here; actual font capture and existing artifact/human gates remain open.

### Debugging record

Problem: missing tooltip/title copy and unequal phone frame gap.
Observed symptom: actual2of3 tooltip lines, cut song/header,40/16/40 face gaps;1px ink residual.
Root cause: explicit tooltip slice+fixed height; single-line max truncation/fixed allocation; duplicated switcher offset omits two frame outsets.
Evidence: actual e2e.log3210/3232/5472/6919–6954; five personally viewed shots; native producer/helper/kit/metrics paths above.
Failed approaches: none applied; height-only and magic-offset suggestions would not address causes.
Corrective action: complete native full-copy sizing/title wrapping/list allocation and actual switcher-derived frame gap, within two leaf files only.
Verification test: parent genuine affected build then ONE existing native chain; normal813 served evidence afterward.
Related files/components: preview.js; v2-common hoverTip/full-copy size path; existing native fitText/wrap/list/frame helpers read-only.
Remaining uncertainty: actual served fonts/capture parity, installed/human/physical acceptance;1px advisory residual.

## Parent review correction — diagnosis BEFORE edit09:09

Parent identified a demonstrated normal-flow regression in9xo: the canonical short playlist header/CTA/bookmark/cover and editor heading remain fixed while their content lists scroll. My unconditional `[header,...content]` composition made them scroll even when the complete header easily fits. Initial coordinate preservation did not preserve normal interaction behavior. This was a faulty assumption in my proposed solution, not an unavailable host service, font issue or speculative gate. The previous08:59 delivery is superseded for9xo.

Causal path: playlist363 and editor298 unconditionally insert their heading composite into `list`; list movingPart wraps every returned native part, so every scroll offset necessarily moves the header and its controls. Full-copy overflow alone does not justify this on ordinary headings. Alternative duplicate painters/frameworks are unnecessary: the same composite.make already creates both text and native controls at a supplied origin. Reuse it directly outside the scrolling list whenever the measured header leaves room for at least one whole content row plus the EXISTING bottom arrows, gaps and24px inset. In that case only content enters list. Include the header in that SAME list only if this measured safe-room check fails. This preserves arbitrary full-copy fallback without changing normal fixed-header behavior.

Verification: parent existing QA should scroll an ordinary overflowing playlist and editor, assert header/CTA/bookmark/cover y positions unchanged, then verify long-header fallback, whole row/target reachability and full text. Retention/structural matching, staged rollback and per-ID callbacks stay on existing mechanisms. No new renderer or configurable API. Genuine public68 passed55modules176ms610518B, but is PRE-this-correction; parent must rebuild after final runtime before the same QA's ONE chain.

Only9xo was normally transferred back by parent to Lead92-PreviewRepairs/in_progress. h1k/2m3 stay Lead92; tooltip is ready and will NOT be touched. Own only preview.js and this record. Allowed preview.js node --check and exact TWO-file whitespace; no other product/check/worker/build/server/browser/hardware/stage/commit/push. All53/host fidelity/font/installed/human/physical gates remain open. Bounded correction COMPLETE; final runtime edit observed09:10:09 ET. Playlist and editor each call their SAME composite.make directly at the same authored header origin when the measured header leaves the ordinary native row plus the existing arrows/gaps/24px inset. Only their content specs enter the existing list in that path; headers and playlist CTA/bookmark/cover are not moving parts and therefore remain fixed on scroll. Playlist first song stays top+248 for one-line headings. The fit floor is the existing ordinary three-copy-line song allocation (at least TARGET_MIN), not the potentially enormous wrapped label; that label already has native split-copy/whole-target handling. Editor uses its existing control rowH. If the header cannot leave that safe room, the same composite is included in the same native overflow list instead. No painter duplication, new framework/API/default facts, tooltip or other product change.

Owned `node --check src/screens/menu/preview.js` and exact-two-file `git diff --check -- src/screens/menu/preview.js .plans/2026-12-09-preview-adoption-repair.md` exited0 at09:10:19. The untracked record still needs parent's staged whitespace check. Prior public68 is PRE-thisfix; parent must build after final runtime, then let the existing QA run its ONE chain. No native/build/JSDoc/import/browser/server/hardware/children/newrunner/stage/commit/push. Normal guarded9xo-only return succeeded09:11:21; actual readback is Lead92/in_progress, not closed. Final record whitespace check exited0 before that return. h1k/2m3 and v2-common remain untouched. Runtime unchanged; parent affected build and existing QA next.

## Scope and delivery (first pass history; normal sticky behavior superseded above)

Own ONLY `src/screens/menu/preview.js`, `src/menu-kit/v2-common.js` hoverTip/full-copy sizing and this NEW record. No contract/index/README/fixture/profile/helper framework/consumer changes, worker/runner/server/browser/hardware, build/suite/JSDoc/import, staging/commit/push. Allowed two owned node --check and exact-three-path whitespace. New untracked record is not Git-whitespace-covered until parent stages. Parent integrates the genuine affected build AFTER final runtime with the same existing QA. All53 gates/game freeze unchanged. Diagnosis persisted BEFORE product edits. Implementation COMPLETE; final Preview runtime edit observed08:59:16 ET, tooltip08:48:39. Product-ready report7f4a710e sent08:59:36. Both owned node --check and exact-three-path git diff --check exited0 at08:59:21. No genuine build/QA claim is made by this source-only result.

The native tooltip now caches all measured wrapped lines (including full-token splitting) and grows height to actual line count at live TEXT_MIN plus original24px padding. Explicit/default minimum height, explicit width/depth/gap, single native overlay, camera fitting/fade/disposal remain. Existing two-line defaults are not a cap. Playlist headings fit down to live TEXT_MIN before wrapping; song titles wrap at their existing TEXT_MIN without shrinking. Measured title height joins structural matching, so same geometry/copy updates retain targets and ordinary primitive dependencies while height changes stage replacement.

Playlist header/CTA/bookmark/cover and songs share the EXISTING native song-list viewport. Ordinary initial source coordinates remain exactly74/104/132 title/summary/count,146 CTA top,61.5 bookmark centre,248 first song when the name stays one line. On scrolling, those header/CTA parts now move with song content rather than remain fixed; this is the direct tradeoff for arbitrary long header reachability without a second framework or duplicate renderer. Editor title/detail similarly join the existing editor list, with conservative live-ascent spacing so floor-wrapped titles remain whole. Paging overlaps live lines and has exact child-target centre stops. An oversized song row splits full copy from a whole TARGET_MIN native target, using the existing Device pattern; ordinary rows retain their single actual native target/name. Stable song IDs, playlist callback IDs/native input, supplied capabilities/readiness/busy/skipped/source facts and staged ownership remain.

Phone body top uses the actual returned switcher section's authored bottom plus live L.gap and twice PANEL_FRAME_OUTSET, matching native menuLayout frame geometry. This removes the demonstrated24px gap deficit without changing profiles or switcher helper. The independent approximately1px header ink residual is recorded, not silently turned into a new gate or font rewrite. Parent receives it for existing structural-tier/advisory artifact review.

No observed source-check blocker. No jobs/children/build/fullsuite/JSDoc/import/browser/server/hardware/newrunner/auditor/staging/commit/push. Protected ParentStatus/public/fixture/profile/consumer files untouched. Parent next: genuine coherent affected public build AFTER08:59:16, SAME existing QA's ONE agreed native chain, then normal813 current served captures. Source checks do not demonstrate actual captures/fonts/fidelity, installed/human/physical acceptance or change any53 gates/game freeze. Guarded normal three-claim return succeeded09:00:38: ALL h1k/9xo/2m3 read back Lead92/in_progress, not closed. Runtime unchanged. No further producer retries; parent build/existing QA next.
