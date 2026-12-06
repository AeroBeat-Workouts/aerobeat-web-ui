# Shared menu-kit VR legibility

## Current decision and next step

**Source delivered17:46: calibration ring restyle (`aerobeat-web-ui-qj8`, Lead92).** Pin `f10234067e7cda644fa3f4a254e36065af8d3781`, tree `547b1952132763c1e3e8d260dcee476727a9396c`, pushed and handed to813/467/C4. qj8 closed for source-only delivery; actual consumer review remains pending. C4 approved this small kit gap at17:38;813 confirms the flat common-kit ring should replace the glass exception in T-pose, Settings Recalibrate and pause-calibration. The `kind:'ring'` primitive always builds a glass torus and a white238px centre inside its340px footprint. Replace only this calibration part with a transparent, flat340px plate that paints the palette track/highlight arc and solid centre. Preserve the existing centre artwork/caption footprint, x800/y548/depth/order, stable `tpose-ring` key, host-driven progress, lock callbacks, celebration and cleanup. No global ring primitive or calibration/input changes.

Implemented and checked17:45. The calibration part is now a flat plate with no glass material, palette track/highlight progress and palette centre/ink. Native recorder confirms its340px footprint/key/order/3x texture, original238px centre artwork/caption coordinates, no new targets, one initial paint per part, normal texture replacement and allocation-free repeated progress. Bounded/nonfinite progress, light/dark palette, lock-once/burst completion/unlock/removal and shared disposal regressions pass. Menu-kit/JSDoc/import/diff/exact public import and genuine public Vite build PASS. These are source/native recorder and compiled results; actual T-pose/Recalibrate/pause rendering remains consumer intake. Publish pin to813/467/C4. Document the presentation contract and send the pin to813/467/C4 for actual affected consumer checks. Do not rebuild/relabel frozen17. This is an approved design delta to the earlier glass-ring exception, not a new golden. The existing live-review/deferred-fidelity decision remains in force. Native acceptance row `menu-calibration-solid-ring` (owning session92c70166-d9d1-4bfd-bc39-71e66ccde096, revision359731) is pending for this explicitly approved feature; all earlier rows are retained. No source-build result is counted as actual consumer acceptance.

### Earlier delivered batch

Current product `5d0e60f2b117525906ccc0e2487c48dda6f59792`, tree `714a4a418a2d2ee57ae7306f24db8f79c33ae242`, pushed against upstream at12:16. It includes the second slice: measured Nav A/B, shared More modal, reusable controls, fit-text/glyphs and literal-underscore name entry. Concrete predecessor `874b7e8d65677efcae40ba8095be7cf83a0bab7e`, tree `1d3a559504cbf6a9350313cd776e19988e81fef0`, was published at11:50. The concrete approved batch adds onboarding/nav/caption, sizing, header, tooltip and Premium-copy fixes; combined source checks and affected public Vite build pass. Prior18d phone-only0.6 breakpoint and footer gap25 are retained. Exact successor messages to813/467/C4 were accepted at12:17; that is not viewport-sweep or consumer acceptance. Integration reviews at intake, not before push. Next: Layouts813 and Integration467 actual intake, rendered/input checks and fidelity artifacts. Actual consumer and physical Quest acceptance remain open.

Owner: Lead92 under Coordinator434. Parent Bead: `aerobeat-web-ui-10g`. Component child: `95p`. Primitive child: `q51`.

## Active batch: approved consumer gaps

Coordinator434 approved all13 gaps from Layouts813 on Dec6 at11:35. Parent Bead `aerobeat-web-ui-iir` owns this batch. Work from the existing menu-layouts05146491 workarounds, not a second kit. Concrete fixes first: tracker/calibration clipping; Back outline, disabled Next contrast and hide-Back; button/tabs/chevron/toggle sizing; header inset; tooltip fitting and error colour. Then deliver name-entry mode, five-item40px footer/960 option, modal More overflow and the requested reusable controls/glyphs.813 clarified11:44 that the observed name-entry defect is underscore-to-space substitution: handles must retain literal `_`; Search keeps its existing `_`→space behavior. This corrects the initially ambiguous wording, not a new scope change. C4 explicitly changes the onboardingButton default to BODY38; this supersedes the earlier default25-preserved contract. Integration absorbs the reflow at intake.

Execution: two independent concrete source lanes (onboarding; bars) run first; Lead92 owns tips/tabs, coordination, shared docs and affected build. Verified running11:38: onboarding coder84f2e84c-3f95-4fa8-995d-479d4723819d on `aeq`; bars coder2c30c444-c82b-467e-9145-6419a1a2c91d on `4vn`. Both read actual813 workarounds, diagnose before editing, run focused existing tests and return changes without staging/committing. Onboarding owns only its existing API test blocks; bars appends a separate block, avoiding overlap. Primitive/control and name-entry lanes follow concrete delivery. The footer/More lane starts after the bars lane settles, avoiding shared-file overlap. Children do not commit or push this shared tree; Lead92 reviews and publishes coherent slices. Keep existing API/native recorder tests, one-paint/target/callback/disposal/2x and live-theme invariants. Actual mockup and normal consumer rendered/interaction acceptance remain813/467; producer tests do not pass them. Document public options and defaults before delivery. No release/deploy/hardware changes are approved by this batch.

Concrete parent diagnosis11:41: tab labels ignore any requested size because `panelSwitcher` hard-codes TEXT_MIN in the T call. T already accepts sizes, so expose one `labelSize` option with unchanged default25; do not replace the renderer or change all tab dimensions. The reported180px hover-tip default is actually header's explicit override: hoverTip itself defaults360 and two lines. The bars lane removes that constraining override. Source does not yet establish actual text bounds; exercise the real callbacks in the existing API recorder, then813's actual font/rendered checks. Earlier floor/token corrections did not expose these options. Alternative font-loading or projection causes do not explain the ignored size argument. Primitive lane lu9 coder6f92bd00-e8e8-43b4-af35-a0e276396b31 was verified running11:41 and owns only kit/palette plus a separate test block.

### Second-phase source lanes and shared API

After publishing874b, reuse the settled coders: onboarding worker owns new `controls.js` (`1sc`); bars worker owns footer/buildHomeV2Bars (`gfv`); primitive worker owns fit-text/glyphs in kit.js (`arh`). All three were verified running11:55. Early genuine public Vite build with the real controls module passed11:58. Source primitive checks passed12:00; a controls-fixture geometry binding error was routed to its owner, not patched in production geometry. Parent source review identified ownerless native world targets remaining muted after modal close; the controls worker must add that concrete regression/fix and match approved More depth/order before integration. Shared test edits were safely refused when other writers changed the file: controls now has the exclusive write window, then footer, then parent name tests. No guard bypass or whole-file overwrite is allowed. Lead92 owns name-entry in text-entry.js (`7v1`), shared index exports, README and final build. Tests remain disjoint: controls append a new block after EOF, bars extend their existing delimited block, primitive worker extends lu9's block, parent owns existing text-entry test regions. No child stages or commits.

Shared dependency contract: controls exports `modalPopup(ctx, { name, x, y, w, rows, selected, labelSize, keepTargets, onSelect, onClose })`. `rows` are `{key,label,icon}` records; labelSize defaults H3=40; keepTargets is an array of native target IDs (More anchor). It opens immediately and returns `{parts, close(), isOpen()}`. Rows use native min75 targets and gap25,24px padding, panel height derived from rows. Selection closes before calling onSelect(key); close is idempotent, calls onClose once and disables own native targets immediately. Capture/mute only previously enabled underlying targets, clear hover/arm, then restore still-live eligible ones on close/dispose. Respect any underlying part's changed disabled/hidden/removing state (`kit.items`), not blind re-enabling. Use existing kit.add/remove/reveal/onDispose and overlay material settings. No new renderer/controller loop, mandatory backdrop, modal stack or arbitrary new decoration. Footer owns anchor positioning/More toggle/highlight and calls close on navigation/teardown. Generic popup has caller-driven dismissal via returned close/selection; no new global keyboard interception is required.

Footer uses the exact813 source Nav A/B data/layout and More380px panel; the modal contract provides the common input/row lifecycle. Existing footer defaults stay backward-compatible; approved expanded nav options are explicit. Fit-text/glyph names remain ordinary additive exports from kit.js. Controls may import kit/metrics/palette/scroll, not bars (avoids a bars↔controls cycle). Parent exports controls from index.js when the real module exists. Footer may implement its source while the helper is being written; run the genuine bundle only after the shared module is present, rather than invent a stub renderer.

### Second-phase delivery and resume point

All three workers have finished and their results were collected. Parent inspected the product diff and added desktop/VR name-entry regressions after the shared test writer window closed. Combined checks at12:15 passed: `check:menu-kit`, `check:jsdoc`, `check:imports`, `git diff --check`, and a genuine Vite build of the public index with `write:false`. The native recorder covers Nav A/B geometry/fonts, More open/toggle/selection/update/reskin/disposal, disabled/hidden/removing and ownerless target restoration, controls and literal handle underscores. Search semantics remain unchanged. These checks are source and compilation proof, not a rendered consumer verdict.

Published product5d0e60f/tree714a4a4 contains only the seven intended product/docs/test files. The plan record is separate. Unknown untracked `:memory:.ses` was not created or edited by these workers and is excluded from staging; no speculative deletion. The initial Beads remote push timed out at10seconds; a later managed job completed the push successfully. Memory search required one approved wider-access retry for its private audit write and returned healthy local-vector results.

Next executable acceptance belongs to Layouts813 and Integration467: normal supplier intake, replace local helpers and run actual approved viewport/input/fidelity checks. Layouts813 reported12:05 that874b intake is underway, including full Premium copy restoration; its footer/More workarounds remain until this successor. Keep the four new native rows pending until actual evidence arrives. Producer iir source work is delivered. Parent10g was already closed for implementation-only delivery; the12:23 Bead read confirms that closure did not cover acceptance. Actual consumer/manual/camera/Quest gates remain open in the native tracker. Do not rerun unchanged compilation checks or create a parallel mock consumer while those owners are testing.

### Consumer correction at13:25

Layouts813 explicitly clarified that its earlier same-pass successor intake statement was intent, not completed adoption. Actual mockup intake commit `bba65dc6` uses predecessor874b only. It reports local Home-v2 E2E6014/0 and captures under `.review/home-v2-round3-20261204/local-kit2`, showing tracker, Back/Next, ring caption and full wrapped Premium tip. Spark run46 is still in progress. No kit regression or producer change is requested.

Successor5d0e60f is **not adopted yet**. Local960 footer/More/Nav A/B/checkbox/progress/fitSize remain until the next pass after that publish, with the Avatar mock. Therefore no rendered successor acceptance exists. C4 was informed of this correction; required native rows stay pending. At13:35 the owner supplied the actual pico artifact directory `/home/derrick/.dsh/projects/aerobeat/.review/home-v2-round3-20261204/local-kit2/`. Lead read E2E final6014/0/exit0 and viewport/IWER assertions, and opened actual narrow196, Pause186 and preview216 images. Narrow Camera tracker and disabled Next fit visibly, with no Back target; preview216 does not show the Premium popup, so it cannot prove that visual state. Native press log2443/2599 confirms the full two-line Premium wording. Calibrate/Multiplayer, ring/Back states and applicable fidelity artifacts still need review. Native onboarding row now holds this partial local-built evidence and screenshot at revision335736, still pending; total remains13/30. No successor rendering claim. Next: collect run46 and actual successor adoption results.

### Settled successor intake at15:09–15:12

Layouts813 confirms actual live consumer `d5b7da5b`, bundle `index-DWHYfQvN.js` (reported SHA prefix301b6e20), using producer checkout0ed43b7 containing5d0e60f. Consumer commit `da80cecb` deleted local navBar/navLayout/More in favour of buildHomeV2Bars/NAV_OPTIONS/update/dispose; adopted progressBar/Create+Between, buttonRow/error actions, rights checkbox, playlist arrowScrollList, warning glyph, fitText and requestName/Handle. Its two-line rows, corner arrows and multiple-label fit helpers remain local because they are not equivalent single-label replacements.

Lead read mirrored public native run51 `e2e.log`:6017 passed,0failed, with actual viewport/IWER assertions. Cleanup JSON reports owned units inactive. Tests commit681aa2c1 and consumer/bundle pins are owner-reported. Local kit5d0e run2 also reads6014/0/exit0. Lead opened actual successor191Upload,188BetweenError and217NavA: full rights copy, error/progress/actions and anchored More labels visibly fit. Screenshot batch run49 contains87states/148images per owner; no independent whole-batch verdict. No producer defect is reported. Native339416 records partial controls/More/name evidence;13/30 remains unchanged. Handle typing/save is logged, but an explicit actual underscore-versus-Search-space case and representative Handle image were not found, so name mode stays pending rather than inheriting source-fixture proof.

At15:12,813 relayed C4's decision: defer the structural-fidelity artifact set; Derrick's live review is acceptance for now. Produce that set only if he approves the design and Integration needs a0.1.4golden. Keep affected rows pending; do not invent or silently pass a golden, start new comparison runs, or add a new hardware requirement. Existing design reference remains historical truth, not authority to bypass the live review. Await C4/Derrick review outcome and Integration intake results. Source work remains delivered.

### Approved constrained-label fix gx1 (C4 at15:49)

Observed report: Integration's0.1.4 pin lacks public fitText; Music has106.5px atBODY38 and Back Home has190.67px after icon spacing. Current producer already exports fitText through index.js `export * from './kit.js'`, so the missing export is consistent with an older consumer pin, not a missing latest-source declaration. onboardingButton currently ellipsizes at its fixed requested size after dropping an optional icon; it has no fit option. No fixes attempted yet.

Execution: consumer uses an older public entry, while current onboardingButton measures labelSize, conditionally hides its icon and calls T with a constrained max; T ellipsizes but never reduces font. Proposed verification: public-entry fitText import plus actual-draw regression for106.5px Music and190.67px Back Home; default38 and explicit25 must remain unchanged. Exact installed clipping and old pin are Integration-reported, not reproduced in an installed build here.

Smallest approved fix: add opt-in `{ fit: true }` to onboardingButton. Keep preferred labelSize (default38), floor25 and native geometry/identity/lifecycle. Reserve the requested icon while fitting; if full copy cannot fit even at25, omit the optional icon before ellipsizing at the floor. Re-evaluate copy on normal redraw. Document the option, regress exact slots and redraw/callback state, then run the existing API/JSDoc/import checks plus public Vite build. Publish the current pin to467/813/C4 for actual consumer check. No new browser/input loop, design scope or release work.

Debug record: Problem constrained labels clip; root cause fixed-font T plus older consumer API pin (latter inferred pending pin check); evidence current index export and onboarding draw path; failed approaches none; correction opt-in fit; verification focused slots/default-font/redraw/native callbacks and genuine public build; remaining uncertainty actual Integration rendering.

Implemented and validated15:54–15:55: opt-in `fit` reserves icon space, measures from preferred38 down to25, drops an optional icon only if necessary, and adjusts baseline with fitted size. Existing default38/explicit25 is untouched. Existing API recorder passes exact106.5px Music and190.67px Back Home constrained-slot fixtures, full-copy/floor/icon handling, one eager paint, target identity/callback/disabled/copy-redraw checks. These use synthetic text metrics and actual shared/native draw closures, not installed font/pixel proof. All menu-kit/JSDoc/import/diff checks PASS; exact `@aerobeat/web-ui/menu-kit` import exposes both fitText and onboardingButton; genuine affected public Vite build PASS. No export patch was needed because current public entry already exposes fitText. Source ready for467/813 intake; actual clipped consumer labels still need their normal rendered check.

### Actual label-fit consumer result at16:56–16:58

Lead opened Integration's genuine17 Canvas images `08-Pause-Next-enabled-canvas.png` and `15-Exit-Results-canvas.png` under `/home/derrick/.dsh/projects/aerobeat/aerobeat-web-assembly-menu-integration/.tmp/m14s17/product/`. Music and Back Home render completely, without observed ellipsis; Results shows Mega Man, Stopped, Score1,200. Read `014-smoke17-result.json`: bounded native guest Home multi-playlist/Flow/audio/Restart/Next/Recalibrate/Pause/Resume/Exit PASS, including actual Music/SFX target lower/restore and no page errors.467 reports65/65. Software renderer/recorded-camera/fake-permission setup, not physical camera/VR, audible-volume, golden or full-release acceptance.

Exact tested UI pin is5a616bec/treea422787. Main **asset** SHA startsdadeffec (`integration-3eyqSVgJ.js`,4318977B), not a source commit.At16:57,467 reported product source uncommitted atop a19cb5c. **Superseded17:30**: consumer product commit `37ead748c0ea1c7e53d1ea7143bb7d10130b75d9` (treeebcf1fbd2338decc3cada799bace6cbf3d54c0ee), docs-only `08d09c9d51ba8b357694f8a85e574b550d5a5655`, now pushed. Lead read those commits and confirmed product37ead748 is contained by origin/menu-integration. This publication changes only source traceability: same5a616be UI pin, same immutable genuine17 result/screens/asset SHA, no product/build changes after that run and no rerun/relabel/new acceptance. c975email remains unadopted. Native352534 stores these actual partial controls results and the Pause screenshot, still pending broader/live-review acceptance. Frozen17 does NOT contain c975email and must not be rebuilt/relabelled for it; email intake is a separate normal next pass.

### Approved email keyboard mode 5n7 (813 relays C4 at16:38)

Under13 parent-email entry currently falls back to the Quest system keyboard in mockup533f49dd. The shared world keyboard has letters/digits/underscore/backspace but no `@` or `.`, so the field cannot use it for a complete email address. Add explicit `requestQuery({mode:'email'})` (and keyboard mode passthrough), showing75px punctuation targets with25px gaps beside the existing Done row. Keep Search and Handle rows/keys/semantics unchanged; email retains literal underscore. Desktop email mode uses the same native input lifecycle with email type/input hint. The consumer owns validation, parent consent and submission; no backend or consent policy changes.

Implemented in text-entry and documented16:42. Email punctuation sits at x627.5/972.5,y720 beside Done (request at800,420),75px square with25px gaps. Existing native recorder passes all-pairs spacing for32email controls, entering `a_b@q1.c` with digits/underscore/punctuation/backspace/Done, maxLength and idempotent removal. Desktop email type/hints/custom label, input/Enter/Escape and email→Handle replacement/old-cleanup isolation pass. Existing Search/Handle30-control and semantics regressions remain green, along with shared disposal. All menu-kit/JSDoc/import/diff/exact public import and genuine affected Vite build PASS16:42. This is native recorder/compiled proof, not actual under13 rendered/XR acceptance. Publish pin to813/467/C4 for normal consumer intake; no duplicate consumer or new keyboard/input loop. The native tracker gains required semantic row `menu-email-entry-mode` for this explicitly approved new feature; earlier required rows are preserved.

### Concrete first delivery

All three concrete coders settled11:46 with only their assigned source/test regions changed. Lead92 reviewed the diffs and ran the combined existing API recorder, JSDoc/import checks, whitespace check and genuine affected public Vite library build (`write:false`): all PASS11:46. The new tab font regression exercises actual draw closures for default25 and requested BODY38. Onboarding tests cover all13 theme rows in both palettes for disabled-label contrast>=3:1; error-colour tests cover the same semantic surfaces>=4.5:1. Native synthetic callbacks, one-paint/state updates, targets,2x and disposal remain checked. These are source recorder results and real bundle compilation, not actual813/467 rendering or fidelity acceptance. Publish the coherent concrete slice before starting the dependent footer/More/new-control work.

The native tracker is owned by session92c70166-d9d1-4bfd-bc39-71e66ccde096. New required row keys are `menu-onboarding-relayout`, `menu-shared-control-relayout`, `menu-footer-more-modal` and `menu-name-entry-mode`; all remain pending actual consumer evidence. No earlier row is removed or counted complete by this source work.

### UI fidelity and consumer evidence

Design source: `aerobeat-web-assembly-menu-layouts`, commit `05146491a8c5e234954f93523822ce4eac206c31`, files `design/menu-layouts/src/onboarding-nav.js`, `mock-calibration.js`, `screens-home-v2.js` and their imported shared controls. This is the approved13-gap source supplied by813 and confirmed by C4 at11:35, including the new BODY38 default. Preserve the consumer plan's provisional structural tier and existing40-state/70-image selection. Its Home-v2 design candidate has no approved pixel golden: do not invent one, repin old anchors or weaken their existing tiers.

```yaml
ui_fidelity:
  design_truth:
    repo: /home/derrick/.dsh/projects/aerobeat/aerobeat-web-assembly-menu-layouts
    files: [design/menu-layouts/src/onboarding-nav.js, design/menu-layouts/src/mock-calibration.js, design/menu-layouts/src/screens-home-v2.js]
    approved: 2026-12-06
    revision: 05146491a8c5e234954f93523822ce4eac206c31-plus-C4-BODY38-default-plus-C4-flat-calibration-qj8
  viewports:
    desktop: { width: 1600, height: 1000 }
    mobile: { width: 390, height: 844 }
    vr_mirror: { width: 1280, height: 800 }
  states:
    - { state: phone-onboarding-tracker-and-nav, tier: structural, mockup: { file: design/menu-layouts/src/onboarding-nav.js, anchor: buildOnboardingNav }, drive: 'normal onboarding with Calibrate/Multiplayer selected, disabled Next and no Back action', selectors: {} }
    - { state: calibration-caption, tier: structural, mockup: { file: design/menu-layouts/src/mock-calibration.js, anchor: calibration }, drive: 'normal calibration before lock', selectors: {} }
    - { state: shared-header-footer-and-more, tier: structural, mockup: { file: design/menu-layouts/src/screens-home-v2.js, anchor: home }, drive: 'normal Home navigation then More overflow open', selectors: {} }
  real_app:
    build: 'normal package intake by Integration467; actual mockup checks owned by Layouts813'
  human_gate: 'existing Derrick gameplay/style acceptance; no new producer-only gate'
```

Coverage: current API recorder checks are rule/interaction source evidence only. Real anchors, actual normal-app interactions, token parity, applicable paired images/diff metric and residual lists remain pending with813/467. No fidelity verdict is issued without that artifact set. New controls/name-entry states use approved Create/Recordings/nav flows; register exact additional anchors as813 supplies them. This producer changes the shared implementation, not the design or reference tier.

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
