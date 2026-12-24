# Partial playlist Results — 21tnz #2205

Decision: December 22, 5:18 PM ET, bb75 assigned the title fix on an isolated branch. Only a full, non-partial run may say Complete. Owner pico/session-992441ca-a9bb-4f92-a9b7-2649d179e59b. Goal cap: Maximum safe integer. December 24: 81cf confirmed Latest d99a70f9 pins d1f82012, already including both product changes and the Game test. No republish. Flat, IWER and Guest passed locally. Published Game beb7a474 / d1f82012 on Chip: flat Guest full and skipped-final checks passed. Complete: published Game emulated Quest checks passed on b0291bb5 with the same UI and unchanged Game src. Per bb75, close on Game checks. Stale UI demo 79957cc5 / efdc0303 still uses the unconditional title; refresh tracked separately in P3 4dofi. The separate Review navigation test mismatch is tracked in aerobeat-web-assembly-be33b.

Problem: five of seven Results tests stop before checking the title. Observed symptom: “Cannot read properties of undefined (reading 'setParameter')”. Root cause: the Game test kit returns a plain plate without the material used by the new sweep. Evidence: vite24.log:355–374 traces fixture → renderResultsV2 → build → paintRing at results-playlist.js:238. A wrong completion flag cannot explain this unconditional call. Failed approaches: the old gradient stub only handles canvas calls. The missing npm script was separate; direct Vite built successfully. Verification test: run the Results and Playlist Complete subset with only the missing material method supplied. Corrective action: adapt the test fixture, not the product. Related file: test/integration-gameplay-v2.test.js. Remaining uncertainty: further fixture drift and browser behavior.

1. Complete: claim aerobeat-web-assembly-21tnz and link #2205. Diagnose on UI 1d31aa1f, branch fix/21tnz-results.
2. Complete: UI f7b56d5 corrects shared Results and documents the host flag. Game 7f3997b2 adds regression coverage only. Both pushed on fix/21tnz-results.
3. Local evidence complete: flat and emulated Quest (IWER) full and partial runs. Tracker rows 21tnz-flat and 21tnz-iwer in owner session. No publish.

4. Complete: tracker 21tnz-latest. QA 5f94beb7-f185-4bec-badf-0e73e560b5d0 verified running, then independently checked the published flat Guest evidence in .review/cs2px-9924/{flat-full-chip1,flat-partial-chip2}. Both used integration-DVRlNZz3.js and synthetic content. Two songs in 0:16 said PLAYLIST COMPLETE; skipping the final song left one song in 0:08 and said PARTIAL PLAYLIST. Fresh independent QA inspected all ten emulated Quest frames and both PASS logs from iwer-full-chip1 and iwer-partial-chip1 on integration-C45OnZV8.js. Identical titles and counts. Checked Home and reopened songs matched the completed tracks. This is published Game using synthetic inputs, not a physical headset or live account. No further product edits needed.

## December 24 verification

Game test-only c243fd89 restores the title regression on the pinned presenter. Five of seven Results tests passed, including missing, false and true aggregate flags in both views. Two unrelated tests expect a results-review button absent from the pinned presenter. No assertions removed.

Fresh reviewer 64468aa0-f4b2-4afe-b36f-2a4f116a0752 checked all 18 frames and six logs in workspace .review/cs2px-9924 on local integration-B6Abnu1L.js. Guest flat-full24, flat-partial24, iwer-full24b and iwer-partial24 passed. The original iwer-full24 Home capture was blank and excluded. Synthetic flat-partial-signed24 and iwer-full-signed24 matched. Only two songs in 0:16 showed PLAYLIST COMPLETE; one song in 0:08 showed PARTIAL PLAYLIST. Tracker: 21tnz-flat, 21tnz-iwer and 21tnz-guest. Published integration-D_4I_STN.js has only a navigation check, not installed Results proof.

## Diagnosis

Problem: Results claims a playlist finish after a skip. Observed symptom: finish the first track, skip the unavailable last one and see PLAYLIST COMPLETE for one song at 0:08. Evidence: workspace .review/cs2px-9924/iwer-partial2/results.png and matching log, Game a9180270 with UI efdc0303. The activity is partial and Home unchecked.

Root cause: Game workout-result.js computes complete from count, order and endings. gameplay-v2.js passes the workout through. results.js selects the grade panel whenever a workout exists. results-playlist.js:187 prints a constant title even on 1d31aa1f. A stale history read cannot change a constant. Failed approaches: no earlier title fix; checking individual partial rows misses skipped songs absent from the list.

Verification test: change only aggregate completion and inspect actual canvas text before and after the fix. Corrective action: require explicit completion for PLAYLIST COMPLETE, otherwise show PARTIAL PLAYLIST. Leave grade, animation and score untouched. Remaining uncertainty: demo inputs and installed behavior on the combined build.

## Verification and handoff

The new title check failed on 1d31aa1f. After updating the canvas and hover test doubles, all five focused Results tests passed, including false, missing and true completion flags in both views. An earlier broader run also had three unrelated Playing HUD and feedback failures; the focused pass does not establish a green gameplay suite.

Game a9180270 + UI f7b56d5 produced integration-B-32xVH3.js. In four offline browser runs, a skipped final song gave PARTIAL PLAYLIST (1 song, 0:08, partial:true). Finishing both at zero points gave PLAYLIST COMPLETE (2 songs, 0:16, partial:false). See workspace .review/cs2px-9924/{flat,iwer}-{partial,full}21/results.png and matching logs. Independent reviewer ce4ddb71-e7cd-482f-b835-63cf899e1106 confirmed all four titles against activity logs with no clipping or overlap. The second song was faint in one flat frame; recheck after animation settles on Latest. Build name comes from pinned2.log:163, not the individual run logs. Both pins queued with 81cf per bb75. Await authorized Latest; no live account or physical headset used.
