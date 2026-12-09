# Theme reactivity and paging repair

## Assignment and boundary

- Owner: Lead92-ThemeReactive, reporting to its original Lead92 parent.
- Master: `.plans/2026-12-08-shared-menu-screens.md`.
- Beads: `aerobeat-web-ui-xqm.11` and `.12`, conditionally claimed from Lead92 with independent readback on December 9, 2026 at 11:26 ET.
- Producer baseline: `20407e7bc5e3994c4c22feb343e75dc29d2a2e36`, main.
- Own only this record, `src/screens/menu/theme.js` and `theme-contracts.js`. Protect all future Approved/Options/Dashboard files and `:memory:.ses`.
- Approved visible addition: 434's 11:14 answer to `3c3b18f6`, exact label **Reactive theme**, default ON initialized/stored by HOST. Main Settings remains link-only. C19 owns the music signal. No renderer, host adapter, persistence or service code here.
- Parent owns README/public documentation, affected public build and the SAME existing QA. QA207 already passed and stopped; unchanged checks must not be rerun here.

## Before-code reference map — 11:28 ET

Personally opened both original images with read_image:

- `../aerobeat-web-assembly-menu-layouts/design/menu-layouts/shots/183-home-v2-theme-flat.jpg`: native list left, selected outline/current-theme text over full-bleed row artwork and scrim; persistent right preview with title, 16:9 artwork, description and foot Switch CTA; shared top/bottom chrome.
- `../aerobeat-web-assembly-menu-layouts/design/menu-layouts/shots/183-home-v2-theme-vr.jpg`: same two-panel hierarchy in the world, existing art/header/CTA and persistent chrome. This is original imagery, not new affected-product acceptance.

Read the original `screens-theme-v2.js` directly at pinned canonical revision `d876a5b128b5785de93b328056c494fbd70774c5` using git show. It has 142px full-art rows, profile tokens, listFit, centred bottom arrows, dedicated preview and mobile Themes/Preview switcher. Actual current canonical checkout HEAD is now `2072bf9a78f53f9fced1b72a952a1edc82ceeaa7`; its current file is the shared-presenter host adapter. Neither reference was edited. The original image revision log is `c514a6d580355e7cc225be2a0f3c834e61875a87`.

The published producer keeps that hierarchy. Local metrics are desktop target56/gap16/BODY24/TEXT_MIN18; mobile75/16/28/22; VR75/25/38/25. The switcher section's104px is NOT a target floor. Mobile body starts at live centre.top +104 + actual barGap; barGap already includes both12px native frame outsets. Reuse this returned band, not a nominal phone panel coordinate.

### Observed paging failure and separate1280 calculation

Read the real `.review/shared-adopt-1209/e2e5/e2e.log`, including line7856:1280x900 reports theme-list/theme-up and theme-list/theme-down overlaps38.5x34.3. This is an actual earlier host result, not a new test. The reported VR all-four-fit case is consistent with the source defect: geometry returns visible=count/limit0, but the arrow allocation is unconditional.

The1280 case was also calculated from the actual current menuLayout source, not assumed to be a scrolling case.1280x900 selects DESKTOP: text floor14.4CSSpx, design frame1600x1125. Centre face bounds103.5..874.5; rowTop199.5; available room651; four142px rows plus three16px gaps occupy616, so visible4/limit0. The old unnecessary arrows are centred at859.5, native56px target spans831.5..887.5, extending13px past the face bottom and beyond the intended24px inset. Thus this viewport also exercises unused arrow allocation. The historical projected38.5x34.3 overlap is not claimed as reproduced; actual host retake remains parent/813 work.

Smallest repair: allocate the existing arrow pair only when limit>0. Keep native motion, clipping, row dimensions and paging logic. No new pager or extra state.

### Approved Reactive placement

Choose one native row at the CATALOG foot, aligned to the existing inner width and24px bottom inset. Height is the LIVE TARGET_MIN; leave LIVE TARGET_GAP above it. No new panel, preview overlay or art resizing. Keep preview title/art/description/Switch geometry unchanged, including on the mobile Preview tab. The toggle is reachable on the mobile Themes tab.

Reserve exactly TARGET_MIN+TARGET_GAP from catalog room only while the optional whole reactive fact exists. Recompute whole142px visible row count using the existing listFit rule; existing bottom arrows occupy their own reserved native row only if paging is needed. Footer top is bottom-24-TARGET_MIN; list/arrow allocated bottom cannot exceed footer.top-TARGET_GAP. No additional image cropping: complete native rows continue to page through the existing clipped viewport.

Examples from source arithmetic (not new rendered-product evidence):

| Frame/profile | Without reactive | With reactive footer |
| --- | --- | --- |
|1280x900 desktop, four themes |616px fits651px:4rows, no arrows |579px room:3whole rows plus paging; footer top794.5, paging bottom729.5,65px clear |
|1600x1000 desktop, four themes |526px room:2rows plus paging |454px room:2rows plus paging; footer top732, paging bottom634,98px clear |
|Nominal VR, four themes |980px room:4rows fit |880px room:4rows fit; footer top954, catalog ends692,262px clear |
|648x1000 mobile, four themes |363px room:1row plus paging |272px room:1row plus paging; footer top713, paging bottom658,55px clear |

VR host projection can tighten the returned live centre. Implementation uses that actual centre, not the nominal example. Reactive label uses one BODY line and existing native toggle at1.4scale; label room is552-48-75.6-16=412.4px on narrow, ample for the exact14-character label at BODY28. VR inner712 gives572.4px at BODY38. Unknown value uses the existing em-dash pattern, not Off.

Only the approved Reactive row and unused-paging repair supersede the old mock references. No blanket fidelity waiver; parent must arrange the approved mock-reference update. All53 actual-host/font/token-diff-metric/residual/fidelity/installed/human/physical/game-freeze gates remain OPEN.

## Exact optional API before runtime edits

- `ThemeModel.reactive?: Readonly<{value:boolean|null, enabled:boolean|null}> | null`.
- `ThemeActions.setReactive?: (next:boolean, part:object, input:unknown) => void`.
- Missing/null whole fact preserves legacy geometry. Present fact with unknown value paints em dash and cannot invoke an action.
- Invoke requested `!value` synchronously only for known boolean + enabled===true + callback + existing global/native lifetime/disabled/visibility guards. No optimistic change, invented true default, policy/capability inference, loading, waiting or readiness reset.
- Matching value/enabled updates retain native parts/targets and redraw only this row when its facts/global gate change. Identical facts cause zero additional paint. Whole-feature add/remove is structural and uses existing staged reveal-before-retire/rollback/cleanup.

## Implementation and check results

Product implementation complete at 11:33:52 ET; no observed source blocker. Only the two assigned product files and this record changed in this lane.

- Existing arrow pair allocation now runs only for limit>0. No pager, motion or clip helper rewrite.
- Optional native `theme-reactive` footer uses rowBackground/toggle with the exact label Reactive theme. Unknown value shows em dash; missing/null whole fact creates no row or catalog reservation. The row has no Premium lock and is independent of theme Switch policy.
- Existing callback/global gate plus actual alive/removing/hidden/disabled guards protect synchronous setReactive(!value,part,input). No local preference write or fabricated capability/default.
- Value/enabled/global-disabled changes only invalidate this row; identical facts add no paint. Presence is one structural signature bit; existing candidate allocation/reveal-before-retire and rollback/scoped ticker cleanup are retained. These are implemented source properties, not claims of new runtime QA.
- Preview title/art/description/Switch and mobile returned switched band are unchanged. Catalog rows retain source size/full-art drawing and use existing whole-target paging above the optional footer.
- Demonstrated avoidable complexity was allocating unused disabled arrow parts when limit0; the simpler conditional allocation is implemented. No speculative cleanup or new helper introduced.

Exactly the allowed checks ran once after both final source writes, command exit0:

1. `node --check src/screens/menu/theme.js` — exit0, no diagnostics.
2. `node --check src/screens/menu/theme-contracts.js` — exit0, no diagnostics.
3. `git diff --check -- src/screens/menu/theme.js src/screens/menu/theme-contracts.js .plans/2026-12-09-theme-reactivity-and-paging.md` — exit0, no diagnostics.

Final product mtimes from stat:

- theme.js: `2026-12-09 11:33:52.253454247 -0500`.
- theme-contracts.js: `2026-12-09 11:30:08.928957918 -0500`.

This new record was untracked, so ordinary git diff --check did NOT validate its whitespace; the record was subsequently updated with results. Parent owns staged-record whitespace, public documentation, genuine affected public build AFTER final source writes and SAME existing focused QA, then actual813 retakes. No build, full QA, JSDoc/import/browser/server/hardware/exports/shared-kit/fixture change, stage/commit/push, child or auditor was performed here. QA207 remains stopped, not rerun.

Normal conditional return of ONLY .11/.12 to Lead92/in_progress with full source/check/gap notes and independent readback follows. No task closure. All53 actual-host/font/token-diff-metric/residual/fidelity/installed/human/physical/game-freeze gates remain OPEN; producer-ready is not adoption or release authority.
