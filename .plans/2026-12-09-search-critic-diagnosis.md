# Search critic diagnosis — aerobeat-web-ui-913

**Scope:** approved shared-screen plan; only `src/screens/menu/search.js` and this note. No kit, profile, material, contract, host, data-policy or service change. Baseline producer: f52f191203bf683b67b5adc53bda1b11142e37a0. This complete diagnosis was persisted before the product edit.

**Decision:** retain the demonstrated maximum whole-row layout. Correct only Search's narrow panel captions to use the live BODY role through the existing switcher option. Parent owns the genuine public build and one focused existing-native QA pass. Actual host/fidelity/headset acceptance remains open.

## Exact observed failure

Read the original JPEGs directly:
- `/home/derrick/.dsh/projects/aerobeat/.review/home-v2-round3-20261204/critic-r2/shots/202-home-v2-search-768x1024-flat.jpg`
- `/home/derrick/.dsh/projects/aerobeat/.review/home-v2-round3-20261204/critic-r2/shots/206-home-v2-search-900x900-flat.jpg`
- `/home/derrick/.dsh/projects/aerobeat/.review/home-v2-round3-20261204/critic-r2/shots/210-home-v2-search-1024x768-flat.jpg`

All three show the Results panel, a summary saying fourteen workouts, two complete rows (Harbour Sprint and Glass Garden Flow), bottom chevrons and visible unused space beneath their ink. The switcher captions are smaller than the main navigation captions. The reported 11–12px narrow caption estimate is critic input, not a computed-font measurement from these JPEGs. Their declared historical build is host72dd82e2 + kit3ae58c2; these are not current-producer captures.

## Expected behavior

Use the available panel height for as many complete result rows as fit while preserving the full native chevron target, its gap, inner padding, header and profile floors. Never invent rows when the host supplies fewer results. The approved narrow-caption correction should use a named live profile role, not a new global floor or a screenshot-derived pixel size. Preserve actual IDs, artwork, values, input origins, host actions, guards and scoped cleanup.

## Execution path

Historical host `screens-search-v2.js` at72dd82e2 builds its own resultsPanel. It recomputes the fourteen-entry fake catalog, reads live profile tokens, computes SWITCHED bounds, subtracts header/padding/arrow reservation, then calls rowsThatFit and movingPart. The captions call the shared panelSwitcher without labelSize.

Current producer `createSearchScreen` builds from the supplied SearchModel. buildBody reads kit.metrics/layout; TOP reserves the narrow switcher and real frame gap. results calls list with rowH100. list computes count from supplied results, reserves the arrow row only when needed, creates one native row per supplied record, clips through movingPart and scrolls through scrollMotion. Hidden/off-list/busy controls remain guarded. panelSwitcher again omits labelSize, so the shared helper defaults to metrics.TEXT_MIN.

Read-only host inspection found a concurrent adoption change relative to the assignment's earlier snapshot: at inspection, current dirty `design/menu-layouts/src/screens-search-v2.js` imports createSearchScreen from the public screens entry and maps every filtered result in searchModel. HEAD is05e4903d7a1be22880a75cbea773c5058d9ad632; source is dirty. Its current catalog has fourteen entries and unfiltered query/source defaults. This is source evidence only: it does not prove that a served/built page uses this adoption. No host file was modified here. The earlier local-renderer-only boundary remains true of the historical captures, not this newly observed dirty source.

## Most likely root cause

**Fill complaint:** the apparent unused region is whole-row quantization plus the native arrow target's mostly empty artwork bounds, not a demonstrated omitted third row. With current MOBILE metrics and the minimum frame selected at all three viewports, centre.top166, centre.bottom812, switcher104 and actual inter-panel gap40 give body.top310. Padding24 and header pitch91 give result top425 and available room363. Two100px rows with16px gap consume216. The arrow gap16 plus full75px target consume91 more, leaving56 design pixels before inner bottom788. A third row adds116 and would exceed that bottom by60. The current formula floor((room - HIT)/pitch) is algebraically the historical rowsThatFit(room - (GAP + HIT), pitch, GAP). Neither formula has an arbitrary two-row cap. Thus shrinking targets, adding a third row or stretching rows would not be a demonstrated bug fix under the approved geometry.

**Caption complaint:** both historical Search and current producer inherit panelSwitcher's minimum-text default instead of requesting BODY. In MOBILE those named roles are TEXT_MIN22 and BODY28. The causal default survives extraction, independent of host result data. The smallest local correction is the already-supported `labelSize: BODY` at Search's switcher call. No kit/profile/global-font change is needed.

## Ranked alternative hypotheses

1. **Whole-row/native-target reserve explains fill (supported):** exact source arithmetic above; fourteen-result summary contradicts an intrinsically two-result historical feed.
2. **Current host supplies only two rows (possible in a filtered/page state):** presenter intentionally displays only supplied rows. Current dirty default adapter maps all fourteen, but no current served model was observed. Parent/host checks must inspect actual state, not infer it from these captures.
3. **Stale local host renderer (supported for historical shots):**72dd82e2 owns local draw functions; current dirty source now imports the producer. Current built adoption is unknown.
4. **Wrong profile/global font/material (not supported):** reviewed viewports select MOBILE through existing policy, and Search reads live metrics. No evidence supports changing VR25/BODY38, shaders, lighting or profile admission. The separate completed VR diagnosis is not reopened.
5. **Bad result-count arithmetic (contradicted for these bounds):** adding a complete row violates existing gap/target/padding constraints. Partial peeks or elastic rows would be a different layout decision, not required here.

## Why previous fixes failed

No prior Search correction was attempted in this assignment. Extraction retained the minimum-size switcher default; it was not a caption-role fix. Do not characterize unrelated Home/VR work as failed Search attempts.

## Unknowns

- Actual current built/served adapter, model count, camera projection, font readiness and screenshot output. Resolve through the parent's genuine affected public build and813's normal adopted Search route/captures.
- Actual caption fit in the loaded theme/font at all three reviewed viewports and390px phone. Resolve with native measured-text QA and normal host capture, not guessed CSS font sizes.
- Fidelity: candidate captures, same-state token table, diff/metric/composite and residual list are absent. No fidelity verdict is issued.
- Physical headset legibility/input remain a separate owner-controlled gap; software/source checks do not close it.

## Minimal reproduction

Historical symptom: open Home→Search Results with the normal unfiltered fourteen-entry mock catalog at768×1024,900×900 or1024×768 in flat mode; wait for scrolling/rendering to settle. Two complete rows are the expected maximum under the existing geometry. The caption issue follows any MOBILE Search switcher: its labels inherit TEXT_MIN without an explicit role. Desktop/VR do not create this switcher. A host with fewer rows should show only those real rows and no overflow arrows when all fit.

## Proposed verification

Parent should exercise the genuine public entry promptly, then use one focused pass in the existing native fixture. Check MOBILE switcher caption ink requests BODY without clipping, while desktop/VR remain unchanged. With fourteen supplied arbitrary-ID results, verify maximum complete-row capacity and full bottom target/padding; do not assert three rows at the reviewed minimum frame. Check fewer/all-fit rows, real paging, scrolling boundary guards, native IDs/input origins, unchanged model publications/targets, one-kit staged rollback and query cleanup. Existing broad suite belongs to the parent; this worker runs only syntax and owned whitespace. Actual host captures remain necessary after normal adoption/build.

## Recommended smallest fix

Pass the existing live BODY value as Search panelSwitcher's labelSize. Leave list geometry, data, query, paging, contracts and actions unchanged. This directly corrects the demonstrated repeated minimum-caption choice. Do not force a fill patch when two rows are the maximum permitted by existing geometry. A requirement for three rows or zero residual space would need an explicit layout decision about header/row/target reservation; it cannot be met honestly by inventing host data or silently reducing native targets.

## Nonblocking simplicity finding

The list capacity expression `(room - GAP - HIT + GAP + 0.5)` contains canceling GAP terms. The simpler equivalent is `(room - HIT + 0.5)`; the current form makes correct reserve arithmetic harder to review. Safe cleanup can be folded into a future owned geometry change, with the tradeoff that the longer form visually resembles the two-step arrow-reserve formula. No extra helper, test runner or proof/logging layer is warranted, and no cleanup is included in this caption-only patch.

## Worker delivery and checks

The one-line BODY caption correction is now applied. No list geometry changed. Early ready-for-QA report fa48fc0e-a587-4676-b3db-0174199d1dc5 sent the exact source/note paths and current host-source boundary finding to the parent before its public build/native pass.

- `node --check src/screens/menu/search.js`: exit0.
- `git diff --check -- src/screens/menu/search.js`: exit0.
- `git diff --no-index --check -- /dev/null .plans/2026-12-09-search-critic-diagnosis.md`: no whitespace diagnostics; exit1 denotes the new-file difference. The initial chained command stopped at that expected difference status; separate rerun confirmed syntax0/tracked whitespace0. No product failure occurred.
- No public/native suite was duplicated. Parent owns the genuine affected build and focused existing-native QA; results are pending at worker handoff.
- No background jobs, children, browser, server or hardware were started. No commits were made. Protected `:memory:.ses`, parent active plan and independent Achievements edits remain untouched.

## Debugging record

Problem: reviewed Search fill and narrow captions.
Observed symptom: historical shots202/206/210 show fourteen-workout count, two visible rows, apparent blank below arrows and small switcher captions.
Root cause: whole-row quantization/full native target reserve explains fill; inherited TEXT_MIN default explains repeated small caption role.
Evidence: original JPEGs; historical72dd82e2 local renderer; current producer list/switcher path; metrics/v2-common; current dirty public-import host adapter and catalog.
Failed approaches: none attempted.
Corrective action: only request live BODY for Search switcher captions; no forced geometry/data/kit patch.
Verification test: parent public build plus one existing-native focused pass; worker syntax/owned whitespace; normal host captures next.
Related files/components: search.js; read-only metrics.js/v2-common.js, host screens-search-v2.js/tokens.js/data.js; existing native fixture.
Remaining uncertainty: current built host adoption/model/projection/font output, complete fidelity artifacts and physical review.
