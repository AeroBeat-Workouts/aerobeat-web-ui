# Partial playlist Results — 21tnz #2205

Decision: December 22, 5:18 PM ET, bb75 assigned the title fix on an isolated branch. Only a full, non-partial run may say Complete. Owner pico/session-992441ca-a9bb-4f92-a9b7-2649d179e59b. Goal cap: Maximum safe integer. Next check: verify the combined Latest build when authorized.

1. Complete: claim aerobeat-web-assembly-21tnz and link #2205. Diagnose on UI 1d31aa1f, branch fix/21tnz-results.
2. Complete: UI f7b56d5 corrects shared Results and documents the host flag. Game 7f3997b2 adds regression coverage only. Both pushed on fix/21tnz-results.
3. Local evidence complete: flat and emulated Quest (IWER) full and partial runs. Tracker rows 21tnz-flat and 21tnz-iwer in owner session. No publish.

## Diagnosis

Problem: Results claims a playlist finish after a skip. Observed symptom: finish the first track, skip the unavailable last one and see PLAYLIST COMPLETE for one song at 0:08. Evidence: workspace .review/cs2px-9924/iwer-partial2/results.png and matching log, Game a9180270 with UI efdc0303. The activity is partial and Home unchecked.

Root cause: Game workout-result.js computes complete from count, order and endings. gameplay-v2.js passes the workout through. results.js selects the grade panel whenever a workout exists. results-playlist.js:187 prints a constant title even on 1d31aa1f. A stale history read cannot change a constant. Failed approaches: no earlier title fix; checking individual partial rows misses skipped songs absent from the list.

Verification test: change only aggregate completion and inspect actual canvas text before and after the fix. Corrective action: require explicit completion for PLAYLIST COMPLETE, otherwise show PARTIAL PLAYLIST. Leave grade, animation and score untouched. Remaining uncertainty: demo inputs and installed behavior on the combined build.

## Verification and handoff

The new title check failed on 1d31aa1f. After updating the canvas and hover test doubles, all five focused Results tests passed, including false, missing and true completion flags in both views. An earlier broader run also had three unrelated Playing HUD and feedback failures; the focused pass does not establish a green gameplay suite.

Game a9180270 + UI f7b56d5 produced integration-B-32xVH3.js. In four offline browser runs, a skipped final song gave PARTIAL PLAYLIST (1 song, 0:08, partial:true). Finishing both at zero points gave PLAYLIST COMPLETE (2 songs, 0:16, partial:false). See workspace .review/cs2px-9924/{flat,iwer}-{partial,full}21/results.png and matching logs. Independent reviewer ce4ddb71-e7cd-482f-b835-63cf899e1106 confirmed all four titles against activity logs with no clipping or overlap. The second song was faint in one flat frame; recheck after animation settles on Latest. Build name comes from pinned2.log:163, not the individual run logs. Both pins queued with 81cf per bb75. Await authorized Latest; no live account or physical headset used.
