# Preview and Search adoption gaps

Date: 2026-12-09. Owner: Lead92. Beads: Preview23s and Searchzmq, discovered from xqm. Initial diagnosis04:18; populated score reference resolved04:20 in the final section, superseding the earlier score unknowns. All five causes now have source/reference support before product edits. The stable Safety/Data batch on5/lij continues its existing QA independently.

## Exact observed failure

813 reported five source-adoption limitations, with Spark verification still queued: theme policy hover copy cannot be supplied; the mode description is hover-only; Preview parts omit viewport metadata; focused flat Search cannot retain live results; Last/Best score columns collapse into one line. This is a source report, not a current browser or fidelity verdict.

Parent confirmed four source causes and the score contract limitation:
- `preview-contracts.js15` has no theme reason/tip. `preview.js146–154` builds the theme control without `hoverTip`.
- `PreviewChoice.detail` exists, but `preview.js135–144` uses it only for hover. The Workout list155–158 has no visible mode-description item. Original175 flat visibly places “Sweep through the notes in smooth arcs.” below the three modes; original153 flat independently shows it. Both originals were read, not regenerated thumbnails.
- `preview.js65–82` creates an actual viewport and passes it to `movingPart` but never assigns it to the native parts. `scroll.js9–43` closes over that viewport for real cropping/hit guards and does not expose it itself. Native clipping is not shown broken; consumer viewport inspection is incomplete.
- `search.js124–131` uses `typing` to paint field focus/caret. Results disabled184, extraBusy186 and page guard197 use it unconditionally, while query77, result hiding94, arrows102 and empty-state187 already qualify it by `menu.xr.active`.
- `PreviewProgress` is only label/detail (`preview-contracts.js16`). The current mock adapter119–121 combines both scores and accuracy/date details into those strings. Source proves that separate columns cannot be represented, but the populated original score layout has not yet been inspected.

## Expected behavior

One shared producer must retain the approved visible layout and let hosts supply truthful copy/facts. The selected mode description must be visible as in the registered original, not available only through hover. A host must be able to supply the theme explanation without implementing its own painter or policy inside the producer. Existing clipped rows must expose their actual viewport, not a guessed rectangle. A focused flat text field must allow normal live-result interaction; XR keyboard replacement must remain guarded. Separate score layout must use supplied display records, never parse a formatted string or invent progress.

## Execution path

Preview: host adapter `previewModel` supplies mode ID/choices/detail, theme and progress → public `createPreviewScreen` → `workout` → `list`/native plates. Mode detail reaches only the button's `hoverTip`; theme has neither a carrier nor a hover attachment; progress reaches the generic two-line `simple` painter. List clipping works through a private viewport closure, while consumers inspecting part metadata see none.

Search: the host opens its existing query service → publishes `typing` → the query painter shows focus/caret → the results disabled predicate and list extraBusy suppress controls on every platform → paging also disables. The mock adapter therefore publishes typing only in XR (`screens-search-v2.js195–204`), preserving flat results by sacrificing the field's focus appearance. This workaround does not remove the producer coupling.

## Most likely root causes

1. Theme copy was omitted at the display-contract/painter boundary. Adding only adapter text cannot reach a nonexistent field/hover attachment.
2. Extraction retained the mode tooltip but omitted the original visible description. The host already supplies the needed detail; no new service or inferred mode policy is necessary.
3. Preview omitted the same metadata assignment used by other native screen lists. The clipping helper does not make that assignment on its behalf.
4. Search incompletely qualified keyboard suppression by XR. A new independent focus API is not yet justified: the existing fact can paint focus while result suppression becomes consistently XR-only.
5. The progress display contract flattened structured score presentation. Exact score-cell geometry/roles and populated reference state remain unknown; do not invent their painter.

## Ranked alternative hypotheses

- Stale installed producer: possible for a served page, but cannot explain the confirmed current source omissions. Normal host build/navigation will distinguish it.
- Missing host data: relevant to score facts and possibly theme explanation. It does not explain omitted visible mode copy because current choices already supply detail.
- Broken native clip/hit code: contradicted by the actual movingPart closure and existing full/partial/busy target guards. No global scroll patch is justified by missing metadata alone.
- A deliberate rule to disable focused flat results: contradicted by the existing XR-only hiding and the host's normal live filtering contract. Loading/disabled/popup guards remain independent.
- Another font/profile/material defect: no evidence here. Keep existing BODY preference, VR25 minimum and bound unlit materials unchanged.

## Why previous fixes did not address these gaps

No fix was attempted for these five findings. Published mxq/afd addressed measured mode-font/crown clearance and locked-toggle paint only; those changes remain valid. The flat typing workaround and combined progress strings are adapter compromises, not successful parity fixes. Do not repeat global font or lighting changes.

## Unknowns

Actual current served bundle, fonts, native journeys, captures and fidelity metrics are not supplied by this diagnosis.813 continues the normal Spark pass. The current adapter has already replaced the local Preview painter, so its combined score strings are not an authoritative original score layout.813 was asked for the exact model/reference state in its next artifact handoff. Inspect the populated original or pre-adapter source before score code. Unknown host scores, capability, account and entitlement remain unknown.

## Minimal reproduction

- Supply a selected mode choice with detail. Current public Preview can show its tooltip but never paints the description line.
- Try to supply a theme explanation. The current documented model has no carrier and its native control has no hover attachment.
- Inspect a Preview list part after construction: actual cropping is installed but `scrollViewports` is absent.
- Construct flat Search with typing=true, ready results, enabled native callbacks and valid paging. Focus paints, but results and paging disable. With typing=false results return and focus disappears. In XR, typing=true must continue replacing/suppressing results.
- Supply separate Last/Best facts: the current progress model requires collapsing them into label/detail. A populated original is still required to establish their exact visual mapping.

## Proposed verification

After the stable batch publishes, implement each bounded producer correction and promptly build the actual public entry. Use one focused addition to the existing native fixture, not another runner: visible host-selected detail/update/no guessed fallback; exact supplied theme hover copy without entitlement mutation; actual viewport object metadata and unchanged clipping/hit guards; flat focused result/page input while XR keyboard and loading/disabled/popup guards remain intact. Preserve IDs/native part/input, retained targets, targeted updates, staged rollback and scoped cleanup. For scores, first pin the populated reference, then test distinct supplied columns and unchanged guest/not-played copy without parsing or fake values.813 owns normal actual adoption/build/actions and matched captures with the existing token/diff/metric/residual contract. Physical acceptance stays separate.

## Recommended smallest fixes

Preview23s: add an optional host-supplied theme reason and attach the existing hover helper; render the already-supplied effective mode detail in its authored position using the private list layout; expose each list part's existing viewport. Preserve locks, valid locked-ON state, BODY fitting, native callback guards and all lifecycle behavior. Resolve the exact score reference before selecting an additive structured progress contract/painter. Do not duplicate layout in adapters or add a general page framework.

Searchzmq: qualify the three remaining typing suppression sites by actual XR, retaining the field focus painter and all unrelated guards. Clarify the existing typing documentation. A small local predicate may remove inconsistent repeated expressions; its tradeoff is one local name, not another state mechanism.

## Debugging record

Problem: Preview/Search source adoption loses approved presentation or normal focused-flat input.
Observed symptom: missing theme/visible mode/viewport channels, flat focus-result coupling, collapsed score representation.
Root cause: four confirmed extraction/guard omissions; progress DTO cannot encode separate cells, exact populated geometry not yet verified.
Evidence: producer/contract/scroll lines above, current readonly adapters, original175+153 flat images and813 report.
Failed approaches: none; adapter compromises are not accepted parity.
Corrective action: minimal bounded producer fields/paint/metadata/XR qualification after stable on5/lij publication; score code waits for actual populated reference.
Verification test: genuine public entry, focused existing native cases, normal813 host adoption/captures; no source-only visual claim.
Related files/components: Preview/Search bodies/contracts, existing native fixture and host adapters.
Remaining uncertainty after04:20 resolution: current served/font/fidelity and physical evidence.

## Score reference resolved04:20, before product code

Parent then read the original `154-home-v2-playlist-preview-flat.jpg` (1600×1000) and `154-home-v2-playlist-preview-vr.jpg` (1280×800). These directly resolve the earlier score-layout unknown. Both show Morning Mix with a shared filled progress plate: Last on the left, Best on the right; each column has a small muted heading, prominent bold score and small muted accuracy/time detail. Flat shows Last46,800 /91%·today and Best48,900 /94%·this week. These are historical reference facts, not values to copy into the producer or present as real host progress. Neither image is a current acceptance comparison.

The fifth causal conclusion is now supported: flattening this plate into one label/detail pair drops the original two-column, three-role structure. The smallest additive contract is a supplied structured score variant alongside the existing guest/not-played label/detail variant. Each of the two cells carries display label/value/detail; the host formats all strings. Do not parse combined text, infer scores or default absent progress to played state. Preserve legacy copy-only snapshots.

The mode composite and this three-role score plate require their measured authored heights rather than the existing generic two-line height. Extend only Preview's private clipped list as necessary for these two demonstrated cases; do not create a global layout framework. Retain whole native targets, actual viewport metadata, bottom arrows, live role floors and targeted/structural lifetime behavior. Existing-native cases must distinguish both score columns, guest/not-played fallback, partial/unknown host facts and score-only updates. Normal813 adoption must publish structured display facts and supply matching actual captures. All five fixes can proceed after on5/lij publication without waiting for another reference question.
