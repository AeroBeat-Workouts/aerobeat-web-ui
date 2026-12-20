# Score-factor hover text

Status: complete; approved by Coordinator bb75, December 20, 2026, 11:54 AM ET. Installed checks and fresh review complete at 1:57 PM ET.
Bead: aerobeat-web-ui-wv8t. Owner: pico/session-06f3d9d1-7928-4bf7-9598-040351850733.
Coordinator: pico/session-bb753827-0df8-4e8c-ab91-f9a08e21b1d1.
Publisher: pico/session-81cfd4e4-cb92-4d8b-81e1-1457b99971a5.

## Current decision and next check

Delivered on both Latest surfaces: Game43eb7450, UI dad721cc, Demo b7d9e1b7. Game native desktop and straight/angled IWER checks pass. Demo native Guest-to-sample-Pro journey passes all 16 checks. Fresh installed-artifact reviewer6b7e05df-5a90-4074-a167-36b16a64812d gives final GO with no product defect or actionable change feedback. No further product work remains in this assignment. Selected-song factors are correctly omitted when genuine prepared-package metadata is unavailable; positive known-metadata behavior is source-tested, not claimed as an installed positive.

Approved baseline: UI 5daa926, Game 4a67a8f6. Preserve published AR utility tooltip behavior. Stay out of kit.js and the keyboard Lead's tooltip-placement.js / v2-common placement blocks.

## Goal and scope

Derrick's words, relayed by bb75 at 11:52 AM ET: "For each modifier and game mode that effects the score, add a new line on the hover text that shows the '#x score'."

- Slow speed: 0.7× score; fast: 1.08× score; Normal: no line.
- Ghost Notes: 1.11× score; obstacles off: 0.95× score; Flow bombs off: 0.9× score.
- Early Spawn: 0.9× score only if separately approved and live. Currently omitted.
- Mirror, handedness and seated: no score line.
- Selected-song Flow/Mix/Boxing: song fairness factor rounded to two decimals. No selected song: no line. Backend3 notes adaptive final-span factors cannot be known before play; only genuine available selected-package metadata may support a starting estimate. Never start a pick merely to populate a tooltip.
- No copied numeric factor table in presenters or demo.

## Tasks

1. Complete: coordinate shared files, record Bead and source baseline, establish scorer-owned table/factor contract.
2. Complete: minimal content/model plumbing and focused existing regression tests; UI b3cfa14, Game e89f5dc6, Demo b7d9e1b7 pushed.
3. Complete: actual Spark-C Game desktop and straight/angled IWER pass; Demo two-checkout build and native Guest pass; fresh independent screenshot review GO.
4. Complete: publisher promoted both Latest surfaces. Installed native Game and Demo checks and independent review pass. Documentation and delivery records are finalized; final handoff goes to Coordinator bb75.

## Validation and boundaries

Use existing Preview/menu source tests and real game/demo routes. Confirm factor is the last visible tooltip line, follows current speed/state/song selection, and disappears for Normal/no-effect/no-song. Check no clipping or placement regression at desktop and straight/angled emulated Quest views. Keep source-only, local-built, installed and physical-device evidence distinct.

Assigned Spark-C CPU-only claim a783a362f8754f7c91a8687fc321441a verified live December20 at11:55AMET. Serialize browser/build with flock -w 180 /tmp/aerobeat-sparkc-browser.lock. Do not run builds or browsers on Pico. Reuse .review/ui92-410/metrics20 recipe, adapting scratch fingerprint to exact source; use vite.integration.config.js, not build:friend-game.

No design mockup is newly declared: this is the approved additive text change to existing tooltips. Existing surrounding design and layout remain unchanged. No new framework, release gate, scoring policy or speculative cleanup.

## Dependencies and ownership

- Backend3: current scorer uses additive percentage points, not multiplicative modifier stacking; fairness is straight-ahead Flow scheduled targets / selected scheduled targets for matching spans and levels.
- Publisher81cf: scorer export extraction ownership and Game baseline; Latest publication.
- AR1d13: bars content clear; preserve live tip patch keys and removed Show Surroundings override.
- Keyboard9d8: content/model clear; avoid placement code and rotation changes.

## Results

December20, 12:54 PM ET restart recovery: verified coder child 8e5c4c67-72af-4869-b037-531d2851298d exists (ready), resumed same child. Lost bash-59 has no surviving job and Game worktree is absent; coder authorized to finish creation at approved baseline. UI now consumes modifier.scoreLine and selected song.modeScoreLines, with tooltip-local explicit newline wrapping; no placement/kit changes. Focused existing-validator regressions and README contract added; validation next on Spark-C. Claim confirmed live. Prior completed delivery remains closed. Native create_goal refused (requires direct top-level human turn); no goal authority workaround. Timer schedule-137 remains armed, native recovery-owner hold unchanged.

December20, 1:07 PM ET: full menu-kit validator passes on Spark-C (source-only), including five modifier lines, live omission and host selectedSongId mode mapping across desktop/VR/mobile recorder profiles. Fixed an existing AR test fixture to provide the now-host-owned tooltip; unchanged baseline failed identically before that correction. Diagnosis in 2026-12-20-tooltip-validator-diagnosis.md. SelectedSongId is needed because opening the editor suspends Settings; no modal guard or layout changed. Coder8e5c running Game extraction/host/tests; coder2cc2f84e-2947-41f9-957d-b41162f07af9 verified running for publisher-requested isolated Demo adapter at b1d29f9 (no genuine Demo mode metadata => omission). Parent owns real build/IWER evidence; approved supplier archives and baseline Game staged on Spark-C.

December20, 1:23 PM ET: final sources pushed Game e89f5dc6 (selectedSongId host/model plus20/20 focused follow-up), UI b3cfa14, Demo67b28af7 (14/14 source regression). Original scorer extraction648 parity combinations preserved; expanded acquisition52/54 baseline has identical two stale failures, filed nonblocking aerobeat-web-assembly-lhuep. Exact Game+UI Vite build succeeds on assigned Spark-C, entry integration-C2d7CSn5.js. Initial npm toolchain lacked npm; explicit scratch-local npm10.9.4 fixes setup. First native XR journey reaches Home but Daily unavailable: observed API CORS rejects local41993 origin. Current attempt serves exact local static build under normal app origin, with API untouched/live, no data fixture or auth injection. Startup race fixed in harness by waiting for setup. Demo worker preparing actual build and resolving publisher's two-checkout build layout; no promotion or installed pass yet. Publisher prepared combined Game d38e4bc7/UI da58caca and retains newer AR tests. Parent owns native evidence, fresh review and both Latest checks.

December20, 1:36 PM ET milestone: Native Game desktop6/IWER6 hover checks pass on actual integration-C2d7CSn5.js; live API200, no page errors. Fresh reviewer9b35 inspected11 PNGs and found correct final0.95/0.9/1.11 lines, normal/mirror omission and readable/unclipped straight+26° angled stereo. Evidence `.review/wv8t-score-tooltips/game-e89f5dc6/fresh-review.md` in session project. Parent directly inspected desktop obstacles and angled Ghost. Built speed changes remain pending Demo native chooser check. Game worker read-only probe shows all five genuine Daily56fc packages lack scoreMetadata; family not prepared at3/18seconds, so Flow omission is correct, not a demonstrated product defect. No metadata invented or extra picks. Positive known-factor path remains covered by scorer/host source tests, unavailable on this observed live content.

Demo packaging resolved without pipeline edits: bccfc647 includes identical Game-owned scorer at its canonical Assembly path (blob27b2e86c556db333d64f40cf487c1a35daffc152), b7d9e1b7 keeps optional external root but defaults own tree. Actual Demo+combined UIda58caca-only layout/no Game sibling/no override builds index-C1-MuV-0.js and native Guest5/5 passes; source14/14. Sources pushed, worker jobs collected. Publisher81cf has four Demo commits a220b68c/67b28af7/bccfc647/b7d9e1b7, combined Game d38e4bc7/UI da58caca, and ready-for-integration handoff. Required next: publisher actual worker/promotion, then parent both Latest native checks. Do not claim installed acceptance before then.

December20, 1:52 PM ET installed milestone: publisher promoted Game43eb74501c9aca6f11b6b7dc5d14d2a881c31906, UI dad721cc60c432b18bb8e5b94c1a6e3bef5bb279 and Demo b7d9e1b7041ee940a0ff1b00471554ea7eb31598. Native Guest Game desktop6/IWER6 plus angled Ghost pass exit0, API200 and no page errors. Full latest.json pins and abbreviated runtime labels corroborate the build. Fresh reviewer6b7 directly inspected13 Game PNGs, GO; parent inspected installed angled stereo. Evidence `.review/wv8t-score-tooltips/latest-game-43eb7450/` and `installed-fresh-review.md`. Demo native Guest5 and sample-Pro controls now have14 passing tooltip checkpoints including Fast1.08, Slow0.7, restored Normal omission, obstacles0.95 and Flow bombs0.9. Fresh reviewer inspected nine follow-up positive PNGs, GO for these checkpoints. Test-only buffer lifecycle and wrong Mix key corrected without product changes; final native Mix retest remains running. No full Demo acceptance until collected. Source changes remain pushed and clean; local UI plan checkpoint is the only pending repo edit.

December20, 1:57 PM ET final result: installed Demo native Guest-to-sample-Pro journey passes16/16, including final Mix unknown-factor omission and Mix bombs-off0.9. Final evidence is `/home/derrick/.dsh/projects/aerobeat/.review/score-tooltips-demo-bccfc647/latest-demo-positive-final/` (results.json, run.log, served-build.json and actual screenshots). Fresh reviewer6b7 independently inspected final Slow0.7, Mix omission, Mix bombs0.9 and chooser images; all are readable with no clipping, no product defect, final GO. Game desktop6/IWER6/angled Ghost GO remains unchanged. Final review is `/home/derrick/.dsh/projects/aerobeat/.review/wv8t-score-tooltips/installed-fresh-review.md`. Parent inspected final Mix0.9. Both Latest pins are unchanged from the installed milestone. All five assignment acceptance rows pass: scorer parity source-only; desktop, IWER and both Latest rows installed. Historical project rows are not counted as this assignment. No physical-headset, genuine paid Game completion or installed positive known-mode-metadata claim. No new follow-up defect found; existing baseline acquisition follow-up aerobeat-web-assembly-lhuep remains separate. All workers and shell jobs are collected. Coordinator retains the Spark-C claim. Close the assigned Bead, push this final plan checkpoint, send completion and disarm the hourly timer; do not open another verification cycle.

Acceptance tracker owner: pico/session-06f3d9d1-7928-4bf7-9598-040351850733. Prospective wv8t rows: wv8t-scorer-parity, wv8t-desktop, wv8t-iwer, wv8t-latest-game, wv8t-latest-ui. Historical rows retained unchanged; source-only pass is not installed acceptance.
