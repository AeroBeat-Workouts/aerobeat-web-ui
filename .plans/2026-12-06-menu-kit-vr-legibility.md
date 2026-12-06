# Shared menu-kit VR legibility

## Current decision and next step

Current product `18d996bd910ec32d24896a3e4c70de4a42a48477`, tree `cad7ae819368660ac5f35265f601a932328750ce`, published clean against upstream at05:56. It includes the phone-only0.6 breakpoint, ebed's explicit label-size binding and9069's footer gap correction. Exact successor messages to813/467/C4 were accepted at05:57; that is not viewport-sweep or consumer acceptance. Integration reviews at intake, not before push. Actual consumer and physical Quest acceptance remain open.

Owner: Lead92 under Coordinator434. Parent Bead: `aerobeat-web-ui-10g`. Component child: `95p`. Primitive child: `q51`.

## Current correction: phone-only narrow composition

Bead `aerobeat-web-ui-jam` is closed implementation-only and Dolt-pushed. Layouts813 reports the C4-approved framing scope and Derrick00:47 in-between-size requirement: aspects0.6–1.05 currently take the tall600px phone composition and fill only55–79% of the viewport width. Use the requested0.6 strict breakpoint, keeping phones at or below about0.56 unchanged. Tablets/square viewports use the existing wide composition.813 owns the actual viewport sweep and its≥90% narrow-screen width requirement. No release/frozen-candidate or browser work is added here.

Diagnosis: `NARROW.breakpoint` is the frozen exported1.05; `isNarrow` compares viewport aspect directly with it. `panelSwitcher`, onboarding geometry, bars and framing already call that same function, so one value change reaches all these consumers. The cause is wrong composition selection, not new font, panel-size, camera ownership or action behavior. No previous fix targeted this threshold. Actual pixel coverage after intake remains unknown to this producer;813 will run the sweep. Reproduce with the existing API at900×900/768×1024: they currently select narrow instead of wide. Verify the exact0.6 boundary, both sides, representative phones/tablets/square/desktop, shared helper agreement, frozen export and XR exclusion. Lower the existing value; do not add a mutable host setter or parallel decision path. README must match. Debug record: wrong responsive branch→old1.05 threshold→shared0.6 value; test public helper table and affected build; no speculative renderer changes.

Result05:55: old export was RED1.05 instead of0.6. One production-value change makes the existing API GREEN, including nine viewport cases (phones,599/1000 just below,600/1000 exact boundary,768×1024,900×900,1049/1000,1050/1000 and desktop). `isNarrow`, actual public switcher output, onboarding width and bars agree. Frozen export, XR exclusion and existing camera/listener ownership tests remain green. API/JSDoc/import/diff and genuine affected public Vite PASS05:54. README records0.6 and shared selection. No actual≥90% viewport sweep or pixel result claimed. Reviewed and published only the constant/test/README/this plan as18d996b, clean upstream05:56. Exact pin messages accepted813/467/C4 at05:57; jam closed/pushed. Wait155 canceled for this concrete request. No live workers or jobs. Next:813's actual viewport sweep and467 consumer intake; do not repeat passed producer checks.

## Current binding: explicit button label size

Bead `aerobeat-web-ui-kzg` is closed implementation-only and Dolt-pushed under the approved producer-gap scope. Integration467 reports confirmed Pause labels must use BODY38, but public `onboardingButton` fixes its text to TEXT_MIN25. Root84 correctly declined private ink/canvas interception. Add one explicit `labelSize` option, default TEXT_MIN so other consumers do not reflow. Root84 owns consumption and layout.9069 has not yet been intaken; frozen5 remains5948. No new browser solely for receipt.

Diagnosis before editing: the observed limitation is the fixed `T(...size:TEXT_MIN)` in `onboardingButton`, not a failing Root wrapper. The expected binding is an explicit38px font on initial construction and later redraw, with default25 unchanged. The path is caller options→eager kit.add draw→T; the helper currently drops any caller size option. Root transforms, font resources and theme state do not change that hard-coded argument. Prior geometry/paint fixes did not attempt to expose it. Actual Pause layout after consumption remains unknown and belongs to Root84. Verify with the existing native recorder: default and explicit BODY fonts, both initial enabled states, one construction paint, target/callback identity, later enable and copy redraw. First run the new explicit-font assertion against the old source to reproduce25 instead of38. Then capture `labelSize` in the existing draw closure, like the other static style options; add no new renderer, setter or interception. Defaults, dimensions and positioning stay unchanged.

Debugging record: Problem—missing public label-size binding; symptom—approved Pause38 cannot be requested; cause—hard-coded TEXT_MIN in shared draw; evidence—helper line102 and467 request; previous approaches—private interception declined, no producer fix attempted; action—optional labelSize defaultingTEXT_MIN; test—native first-paint/update/font recorder plus affected build; files—onboarding-shell/API regression/README; unknown—actual Root Pause rendering.

Result02:13: native first-paint assertion was RED `25 !== 38`, then GREEN with the explicit option. Default25 and explicit BODY38 both pass for enabled/disabled initial states, exactly one initial texture, final initial ink/target state and normal callbacks. Later enable and copy redraws retain font size and the same target; normal disposal/2× resolution assertions pass. Existing API, JSDoc, imports, diff and genuine affected Vite build all PASS. README documents `labelSize` and unchanged defaults. No browser/actual Pause rendering is claimed. Reviewed the minimal diff and published only onboarding/test/README/this plan as ebed287, clean upstream02:14. Exact successor and option messages accepted467/813/C4 at02:15; `kzg` closed/pushed. Wait150 canceled for this concrete binding. No jobs or live workers remain; next is actual Root84 consumption/rendering, not another producer test loop.

## Current correction: bottom navigation gap

Bead `aerobeat-web-ui-fqn`, linked from `10g`, is closed implementation-only and Dolt-pushed. Successor9069bf35 is delivered to467/813/C4; actual intake remains pending. Integration467 normally intook5948 and reports producer API plus16 supplier checks passed. Its actual consumer relayout found a14px edge gap in public bottom navigation, below approved TARGET_GAP25. Root7cd owns route-target relayout and cannot repair this producer geometry without copying the kit. Correct only the producer stride, run the existing API/build checks and publish a successor. No old UI, font shrinking, frozen-candidate change or new browser run solely for receipt.

### Diagnosis before editing

- **Exact observed failure:** Integration reports `buildHomeV2Bars` nav targets only14px apart. Source `bottom` uses142px wide-layout pitch and128px targets:142−128=14. Narrow uses108−100=8.
- **Expected behavior:** Adjacent default nav targets retain the approved exported25px gap, with their current widths, heights, labels and callbacks.
- **Execution path:** `buildHomeV2Bars` calls `bottom`; the mapped target center uses the fixed pitch; `part` passes that width and position to the existing native kit. Center distance minus the two half-widths is the edge gap.
- **Most likely root cause:** The previous scale pass changed other target geometry but retained the footer's old hard-coded pitches. Both arithmetic cases directly demonstrate the defect before any Root projection.
- **Alternatives:** Root projection or caller transforms could change apparent spacing, but cannot explain the same deficient design-pixel gap returned directly by the public function. Font and canvas scale do not set these target bounds. No evidence points to callback or lifecycle state.
- **Why previous checks missed it:** No previous correction targeted footer pitch. Existing bar regressions cover refresh/identity/actions, not adjacent edge gaps.
- **Unknowns:** Actual consumer rendering after the successor remains with813/467. A source regression and affected public build do not settle that boundary.
- **Minimal reproduction and proposed verification:** Call public `bottom` with five items in each width. Assert adjacent edge gaps equal TARGET_GAP, minimum target dimensions and unchanged outer panel bounds. Existing live-bar tests continue checking actions, target identity and paints. The old source must fail this focused assertion before the correction.
- **Recommended fix:** Derive stride from the unchanged target width plus TARGET_GAP:153px wide,125px narrow. Five targets still fit within760px/600px backgrounds. No new API or layout abstraction.

Debugging record: Problem—footer target spacing; observed symptom—14px wide/8px narrow instead of25; root cause—old fixed pitch; evidence—public `bottom` geometry and actual Integration report; failed approaches—none attempted for this gap, prior tests omitted it; corrective action—width plus shared gap; verification—both-width public regression and affected build; components—bars.js/API regression; remaining uncertainty—actual consumer intake after publication.

Result at02:00: focused API regression was RED with `14 !== 25`, then GREEN after the three-line producer change. It checks five targets in both widths, exact25px edge gaps, unchanged dimensions/background bounds and callbacks. Existing native live-bar identity/action/paint regressions also pass. API, JSDoc, imports, diff and genuine affected public-entry Vite build all PASS. README records the shared-gap behavior. No new browser or actual-consumer pass is claimed. Published only bars/test/README/this plan as9069bf35, clean upstream02:01. Successor pin messages were accepted and `fqn` closed/pushed02:02. Wait149 was canceled for this concrete correction. No jobs or live workers remain; await changed consumer evidence without repeating passed checks.

## Approved scope

Derrick approved larger VR type and targets at00:30. His00:40 revision supersedes the earlier Meta-minimum text set. C4 confirmed the revised values at00:44:

| Token | Design px |
| --- | ---: |
| TEXT_MIN | 25 |
| BODY | 38 |
| H3 | 40 |
| H2 | 45 |
| H1 | 55 |
| TARGET_MIN | 75 |
| TARGET_HAND | 94 |
| TARGET_GAP | 25 |

These are project design-pixel values for the1600×1000 frame at approximately40° vertical field of view. They are not universal CSS-pixel or dp conversions. Derrick checks physical reading on Quest in0.1.4.

The producer owns public exports and default type/target geometry. Layouts813 owns full-screen relayout and lint using the same exports. Integration467 owns application intake and actual rendering/input checks. No consumer working tree, server, hardware, deployment or new input API is part of this slice.

## Product changes

- Added dependency-free `metrics.js` and public re-exports.
- Generic text and wrapping default to BODY. Default and derived kit text uses a25px floor. Explicit custom font sizes remain host-controlled.
- Native selectable parts have at least75px width and height. Shared button/tab/chevron helpers also pass compliant geometry to structural hosts. Chevron ink stays smaller within its target plate.
- Header utilities reserve75px plates with25px gaps. Account and subtitle spacing reflects the new text scale.
- Onboarding text, step markers, buttons and choice captions use the shared tokens. Existing callbacks, state and single initial button paint remain intact.
- Tooltips have a taller two-line plate. Removed the header's old52px override, which could clip two25px lines.
- World keys use75px squares and100px pitch. Side controls and Done retain the25px gap. Letters, space, digits, back and submit callbacks are unchanged.
- Fixed a demonstrated minimum-button copy failure: a no-icon75px button still reserved76px for an absent icon. Its short label became `G…` instead of `Go`. Reserve24px without an icon and keep the original76px reservation with one.
- Kept canvas-resolution multipliers, palette, input targets, lifecycle, reskin behavior, calibration completion and scroll cap. No pool, renderer fork or hitbox API.

## Delegation and verification

Both background children were verified as direct running children after launch. Component child `6cd06ed4-71b6-4a68-bfb1-1b9506b0282a` changed only bars/onboarding. Primitive child `a3c12f60-bd7f-4de1-bf53-180d77ceae8c` changed only kit/v2-common/text-entry. Both finished, including the revised-token follow-up. Neither committed or pushed. Lead reviewed both actual diffs and integrated tests, docs, exports and the two small clipping fixes above.

The early public-entry Vite build passed at00:41. It did not yet include all component work. The completed entry passed again at00:53, then after the short-label fix at00:57.

The existing API suite initially rejected old exact geometry fixtures: tab width174→159 and chevron44→75. Those expectations were updated for the approved design revision, not waived. Keyboard fixtures now assert the revised geometry and all30 pairwise target gaps. The recorder captures default canvas font writes and checks the exported floor. The existing initial-state/allocation test still requires one construction paint and normal later disposal; its enlarged75px target keeps2x resolution.

Focused short-label regression: RED at00:55, actual `G…` versus expected `Go`. GREEN after the absent-icon padding fix.

Final agreed checks at00:57:

- `npm run check:menu-kit`: PASS.
- `npm run check:jsdoc`: PASS.
- `npm run check:imports`: PASS.
- `git diff --check`: PASS.
- Existing public-entry Vite build with `write:false`: PASS.

The API recorder exercises real kit code with synthetic engine/canvas services. It is not rasterized, browser, installed or headset proof. No extra framework, counterfactual gate or audit chain was added. Stop repeating these checks once publication-only records change.

## Documentation and fidelity

README documents the exports, design-space units, geometry normalization, explicit custom-font responsibility and consumer sequencing.

This is an approved design delta to shared defaults, not a new producer screen. Existing approved consumer mockups remain design truth except for Derrick's explicit type/target revision. Layouts813 owns the revised relayout/mockups and inherited token/diff/residual artifacts. Integration retains frozen-candidate and actual input/rendering authority. No producer golden or whole-screen fidelity pass is claimed.

Narrow account, step and footer labels can use the existing ellipsis behavior rather than shrink below25px. A75px hit minimum is not a promise that an arbitrary icon/label/subtitle tile fits in75px. Hosts must provide enough content space. Larger tooltip placement must be checked in the real frame. These are consumer relayout responsibilities, not a reason to fork the kit.

## Live acceptance

The owning session is `session-92c70166-d9d1-4bfd-bc39-71e66ccde096`. Native tracker row `menu-vr-legibility` requires real built consumer lint, interaction and screenshot evidence from813/467. It stays pending after source/build checks. All prior25 rows remain unchanged; this plan does not maintain a duplicate live matrix.

Prior scroll evidence remains partial: retained run43 logs show4874/0 and normal intermediate motion with the canonical8f cap and no local wrapper. The owner explicitly confirms no recorded long frame gap and only an at-rest screenshot. The stalled-frame row remains pending. No new run was requested.

## Reference context

Meta source search found14px minimal and18px comfortable legibility,32/24/20 headline values,48dp targets and60dp primary hand targets. Derrick intentionally chose the larger community-informed project text set above; the old mapping is no longer the implementation contract.

- https://developers.meta.com/vr/design/styles_typography/
- https://developers.meta.com/vr/design/fonts-icons/
- https://developers.meta.com/vr/design/accessibility/
- https://developers.meta.com/vr/design/pwa/
- https://latest.developers.meta.com/horizon/design/styles_inputs_hit_targets/

## Resume point

Both children are settled. There are no background shell jobs. Wait147 was canceled for this approved slice. All three Beads are closed implementation-only and Dolt-pushed at01:01. Their descriptive assignee labels differed from the shared CLI actor; Lead92 used the documented explicit override only for its own finished lanes. Current product pin is18d996b after the phone-only breakpoint, footer correction and explicit label-size binding; a later plan-only record must not silently replace that consumer pin. Await the consumer intake verdict and actual evidence without repeating passed checks. Keep the same goal/session active for the original manual/camera/physical/human style gates.
