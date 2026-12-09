# Shared Results extraction — aerobeat-web-ui-hft

Owner: Lead92-ResultsProducer. Approved plan: `.plans/2026-12-08-shared-menu-screens.md`, group4/workout-transitions structural tier. This mapping was persisted before product code. Only results.js, results-contracts.js and this record belong to this coder; parent owns public exports, docs, build and combined existing-native QA.

## Exact source and anchor mapping

Read canonical read-only mock `design/menu-layouts/src/gameplay.js`: imports10–18, V2 selector21, centre definitions542–545, centrePanel555–557, buildResultsV2779–809/buildResults810–811, active route842–856. `screens.js398` spreads gameplay.screens; `main.js14–15` imports those owners. `main.js155–175` builds the route in an existing kit, suppresses per-screen Home with shared bars and does not refit v2Centre bodies. Read live tokens.js and kit metrics/scroll helpers, plus the existing Data producer's retained/staged lifecycle.

Read original critic-R2 `232-home-v2-results-flat.jpg` (1600×1000) and `232-home-v2-results-vr.jpg` (1280×800) directly in the existing review shots root. Both show title, status, three-column/two-row stat cells, emphasized first supplied value, athlete/account line, friend/comparison line and centered full-height Play again above the shared footer. These are historical structural anchors, not current browser-font, projection, fidelity or physical proof.

Source centrePanel uses authored CENTRE.w900 and inner25, not Settings1300 or the generic desktop centre width760. With shared bars, vertical bounds come from live kit.layout.centre; horizontal source width stays900. Preserve that width on desktop/VR subject to the actual frame's safe width; mobile uses its narrower live centre. Source stat cells have110px minimum height,25px gaps and20px text inset. Title is live H2, status/stat labels/friend copy live TEXT_MIN, stat values live BODY; athlete line prefers30 but never below live BODY. No old caption font is copied below a role floor.

## Product model and service boundary

Expose createResultsScreen({kit, menu=kit.menu}, {model, actions}) with readonly parts/reveal/update/remove. Model contains nullable actual playlistId, nullable supplied title/status/accountLine/friendLine, arbitrary immutable stats `{id,label,value:string|null,emphasis?}`, required PlayAgain capability `{available:boolean|null,disabled?,label?}` and optional Home capability of the same shape. Busy/disabled are supplied host facts. Null/omitted display text is omitted, never inferred. Null stat values retain the label without a fabricated number. The host may supply unknown capability as null, which is never enabled. No source score91%, minutes/calorie8.5 calculation, streak, +12, account/friend identity or signedIn inference is extracted.

Named synchronous `playAgain(playlistId,part,input)` requires known playlistId, available===true, callback and clear busy/disabled/native lifecycle guards. Optional `home(part,input)` requires its explicit available===true and callback; omit Home entirely when shared chrome owns it. Controls only forward actual native intent: the host owns preparation, scoring, completion, retry, phase, run/audio/chart/world/server/persistence/routes/eligibility. No timers or optimistic domain edits.

## Layout and lifecycle approach

One existing native panel; independent native plates for measured/wrapped title/status, each stat, account/friend copy and bottom controls. Keep desktop/VR three columns and source minimum cell dimensions; narrow layouts use fewer columns. Long/arbitrary supplied rows wrap and the content region scrolls with the existing movingPart/scrollMotion/chevrons, with full native arrow/button targets and a reserved footer. No text or control is hidden under the footer. Long prose can use intermediate scroll stops, not silently clipped lines.

Same topology/geometry keeps native parts and targets. Per-part display signatures avoid identical uploads and repaint only changed plates. Structural/profile/measurement changes allocate and reveal a candidate before retiring the prior body, restoring presentation offset on allocation/reveal failure. Native clipping and stale-event guards, one scoped ticker, idempotent teardown and actual kit removal preserve host chrome and normal texture ownership. No new layout framework or validation runner.

## Verification and outstanding boundaries

Worker runs only node syntax checks for the two owned JS and owned whitespace. Parent performs genuine public build and one combined existing-native QA: three profiles, known/unknown values/capabilities, arbitrary stats and long strings/scroll reachability, default3×2 hierarchy, footer clearance, exact intent IDs/origins, native missing-callback/busy/disabled/off-list/stale guards, zero identical uploads/targeted paint, staged allocation+reveal rollback and scoped cleanup. Normal host adoption, current candidate captures/token table/diff+metric/residual list and physical headset review remain open. No fidelity verdict follows from these source anchors.

## Worker delivery

Source pass is ready; product-ready report89d30c9a sent the exact factory and DTO to the parent before its affected build. Final runtime write: results.js2026-12-09T05:10:54.332090789-05:00; contracts05:08:26.575071829-05:00. No later runtime edit at this handoff.

Requested command chain exited0: `node --check src/screens/menu/results.js && node --check src/screens/menu/results-contracts.js && git diff --check -- src/screens/menu/results.js src/screens/menu/results-contracts.js .plans/2026-12-09-results-extraction.md`. The three newly created files are untracked at coder handoff; ordinary git diff does not inspect untracked content, so that whitespace command alone is not a staged-whitespace acceptance claim. Parent integration retains its normal staged/native checks. No native suite, build, browser, server, hardware, children, background jobs, runner, commit, push or consumer changes were performed by this coder. Protect unrelated work and `:memory:.ses`.

Parent build/native QA and actual host/fidelity/physical checks remain open. This source delivery does not close group4 or claim Playing/Between/calibration coverage.

## Nonblocking simplicity observation

The mock's buildResultsV2 mixes derived score/account/friend facts with painting and retry/navigation services. Supplying already-formatted display facts and named intents is the smaller reusable boundary; the tradeoff is a host adapter mapping step. Do not extract a second score engine or carry the mock run object just to save that mapping.
