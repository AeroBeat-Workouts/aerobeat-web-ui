# Home: refresh only Friends and Activity

Closed Dec 27, 4:58 AM ET by coordinator decision · aerobeat-web-ui-mhny / #425 · session-1916e207-b959-47b5-9d19-a0b68fb43901 · Maximum safe integer rounds · tracker `right`.

Dec 27, 4:05 AM ET: bb75 assigned the isolated portrait correction on cbcabd2. Mobile owner notified. Source fix eae6815 pushed. The new portrait case failed before any host update on cbcabd2. The full menu validator now passes both switches at a shared valid offset. If the new feed is shorter than the current scroll position, the page still clamps to its bottom. At 4:24 AM ET bb75 approved integration. Publisher 81cf assigned the staged center comparison to 1916 at 4:35 AM ET. PASS: staged DzUbiRsC, served from an isolated local copy with real Guest daily data, matched Grand Prix Sprint on installed BAdnzpFk. All three desktop states had zero differing RGB channels out of 1,059,480 in the 654×540 center at (396,170). Nine items retained through 185 + 183 samples, both destinations reached. Evidence: Pico `.review/home1916/DzUbiRsC/{metrics.log,desktop-run/desktop}`. B2 returned and result sent to publisher. Staged settled comparisons also matched all 15 regions across the three states.

## Installed Latest Game · Dec 27, 4:51 AM ET

PASS on DzUbiRsC. Guest switched Friends → Activity → Friends. Phone retained three items over 194 + 194 samples. Progress had zero pixels above the change threshold at peak in the last 207 video frames, down from 9,356 and 9,351. Desktop retained nine items over 172 + 175 samples. Goal and daily interiors stayed stable while Community changed. No invalid samples on either viewport. See Pico `.review/home1916/installed-DzUbiRsC/{comparison.log,phone-run/phone,desktop-run/desktop}`. B2 returned. No new controls or instructions. Coordinator accepted Game evidence. Latest UI Demo remains held and was not rerun. No VR rerun.

## Private candidate, Dec 27, 4:22 AM ET

- B2 returned after the authorized private build and serial captures. See Pico `.review/home1916/8rsQex6O/{comparison.log,panels.log,phone-run/phone,desktop-run/desktop}`. Fresh QA `d9a78337-f444-40e7-9033-e7f9abd92ab8` verified running, then completed the before/after transition, desktop parity and diff review. No actionable feedback. The reviewer found zero Progress pixels changing by more than 30 luma levels in 206 consecutive frame comparisons. Both Community transitions are inside the measured window (7.6 and 4.28 seconds before video end).
- Guest Friends → Activity → Friends reached both destinations. Phone retained Stats #27 and Workouts #21 at full opacity without displacement across 388 samples. No Progress pixel crossed the 24-level grayscale threshold in the sampled 207 video frames; Community changed. Desktop retained both panels across 387 samples; left and center interiors stayed stable in video.
- Desktop Goal, Community, header and navigation interiors matched installed BAdnzpFk exactly in all three stills. Full screenshots differ: animated world, version overlay and populated installed daily playlist versus empty private workout. Requested matched desktop baseline from bb75. No new VR visual proof. Installed phone failure stands until a corrected Latest run.

## Portrait diagnosis

- **Exact observed failure:** Installed Game BAdnzpFk Guest: `activity: retained parts lost`, `friends: retained parts lost`. Progress faded and doubled twice. Workouts was offscreen. Desktop retained nine items over 346 frames and both non-social interiors stayed stable across 216 video frames.
- **Expected behavior:** Only Community changes. Retain the page, scroll and workout targets.
- **Execution path:** Selecting a new tab sets ui.community, invokes selectCommunity and calls install(current.model, true). Portrait forces buildBody(false), where phoneHome builds all sections. Reveal starts again and install removes the old body.
- **Most likely root cause:** The single scrolling page also became one replacement unit. Stats IDs 37 → 59 → 81, show reset to zero within 32 ms in both directions. See Pico `.review/home1916/BAdnzpFk/phone-restart/` retention data and peak0/peak100 stills.
- **Alternative hypotheses:** Host feed updates could also rebuild, but the tab handler alone requests it. Scroll drift is less likely: settled coordinates matched. Video compression cannot replace item identities.
- **Why previous fixes failed:** The earlier mobile switcher did not share a page. Settled comparisons miss the half-second reveal.
- **Unknowns:** Check changing feed heights and scroll bounds in the validator; confirm actual clipping in candidate video.
- **Minimal reproduction:** Guest phone 412×810 DPR2, scroll to Community, tap Activity then Friends and watch Progress throughout.
- **Proposed verification:** Assert retained identity immediately after selection without a host update, then after update. Inspect both transitions in video and check desktop parity.
- **Recommended fix:** Keep one phone scroll owner and replace only its Community children, updating bounds without replaying other reveals.

```text
Problem: #425 portrait regression
Observed symptom: Progress fades and doubles
Root cause: portrait forces full replacement on tab selection
Evidence: BAdnzpFk video and 381 phone samples
Failed approaches: settled screens alone
Corrective action: isolate Community ownership
Verification test: no-host tab selection and real transition captures
Related files/components: home.js, validate-menu-kit-api.js
Remaining uncertainty: candidate clipping and parity
```

## Previous layout history

1. Claimed and linked. Both neighboring Leads report no overlap. Base 90147e3.
2. Done: e39f776 isolates Community ownership. The new identity check failed on the old desktop Home. The full validate-menu-kit-api.js suite now passes. No route or design changes.
   Demo preparation: verified child bd9262d3-b70a-41ec-9006-f5ca723578bf located compatible 6cc437ca. Both Demo and Assembly 92097829 built with this UI. The first Assembly attempt refreshed shared generated snapshots; notified their owner and switched to private staging before rebuilding.
3. Guest checks (session tracker keys game, demo; local-built, no golden change). Demo desktop and phone passed Friends → Activity → Friends using mouse and touch. The visible Progress, Workouts and mobile switcher parts kept their IDs and full visibility (check-1797535676.log). The initial game recording lacked a held T-pose. The Coordinator moved the check to Chip. A held pose cleared calibration in both Guest viewports. Friends → Activity → Friends changed the empty message while desktop Progress, Workouts and the first card and phone tabs kept full visibility and identity across 12 samples per switch (game-check.log). Released the browser to the covers Lead and removed the Chip scratch directory.
4. README updated. Independent Demo reviewer 49a7b4b1-33e3-4479-9b44-d3f37ee6bc32 inspected six screenshots, both recordings and logs. No flash or actionable issues. Verified copies on Cookie at /home/derrick/aerobeat-review/home-right-panel/demo-{desktop,phone}.webm. Game reviewer 212e7fb9-23cc-4fdd-b13b-795fde72185b checked six screenshots, logs and 190 frames per clip. Only Community faded; no phone reset. Game Guest showed sign-in and unavailable messages, not populated feeds. Verified game-{desktop,phone}.webm alongside both Demo files on Cookie. Topic only: fix/home-right-panel. Keep #425 open for both Latest checks after Derrick authorizes promotion.

## Diagnosis — Derrick Dec 17 1:12 PM ET
Problem: Home tabs. Observed symptom: “The Friends and Activity buttons refresh the left and center panels” instead of only the right.
Root cause: on Home select Activity then Friends. Each changed tab calls refresh → install → buildBody → reveal, removing every old part. Active-tab clicks return early. Evidence: home.js lines 38–45, 317–320, 456–469. Community also enters the whole-screen structural key. Host updates could compound this but are not needed; independent cover loading would not explain removal. Failed approaches: none attempted.
Verification test: activate both controls without host updates and check retained part identity and reveal sets. Corrective action: isolate community ownership and lifecycle; check repeated switches, mobile switcher, updates and disposal. Remaining uncertainty: host callbacks and real visual behavior require local runs.
