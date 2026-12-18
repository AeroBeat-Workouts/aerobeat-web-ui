# Fresh installed playback and completion review

**GO for the scoped installed selected-playback → positive completion → same-session Preview reentry. The whole run FAILS its later Global-query assertion; real Global rankings are NOT accepted.**

Scope: aerobeat-web-ui-1l3p/#436 and hqvv/#207. Reviewed December 17, 2026, about 9:35 PM ET. Supplied installed tuple: Game57ece3e8f838e44336aa701f6ad314d095e712da / UI1128c9a1. IWER 1440×720 stereo, recorded as an unscaled 720×720 left eye. This is fresh artifact review, not a new run or exact-pixel fidelity certification. The plan records human eyes-on approval replacing historical exact fidelity.

## Inspected

- Repository README and `.plans/2026-12-17-preview-v3-port.md`; repository short status was clean.
- Entire `global570-installed467-v3.log` (316 lines).
- Complete parsed `live570-1797560818392/actor.json`, including aggregates over every attempted event and judgement, not its truncated first-line display.
- Follow-up inspection: all76 lines of `/home/derrick/.dsh/projects/aerobeat/.review/global570.mjs` and all114 lines of `/media/derrick/gambit-sdxc/aerobeat-467/rc0112/actor467/scripts/iwer-flow-actor.mjs`.
- Actual `last-play.png` and `global.png`.
- Actual `advancing.webm` and `preview.webm`, using ffprobe packet timestamps/frame counts and faithful ffmpeg frame extraction. Opened all five advancing samples (0, 6.120, 11.234, 15.658, 25.102 seconds) and fourteen Preview samples (0 through 23.739 seconds, including Results, Home, Search, Personal and Global). No resizing, repainting or synthetic replacement frames.

Original evidence root: `/media/derrick/gambit-sdxc/aerobeat-467/rc0112/`. Derivatives and complete actor aggregate: `/media/derrick/gambit-sdxc/aerobeat-06f3/installed46650-review/`.

## Supported results

- **Selected stored Expert Flow advances.** Log records readiness570 [2,3,4], successful exact `?charts=beatsaver&difficulty=4` package GET, stored=true and ZIP hash. The 6.120s video sample visibly shows Flow selected and Expert · BeatSaver. Later samples show real loading then notes/HUD at 0:06; original last-play shows 0:10/3:42 and score1,000. Runtime observations independently progress song3.563→10.282s and audio3.788→10.423s, route playing.
- **Positive natural completion is supported jointly by telemetry and Results.** Actor spans0→222,164.999ms on `ab-chart-mr-blue-sky-flow-expert`, with758 unique attempts and825 judgements:68 great hits,757 misses (341 almost/416 miss);27 obstacles are unsupported by the actor. No actor error. Results visibly says Playlist Complete,46,650, E/49.5%,3:42. Log reports completed,46,650 and saved mine/last/completions1. Actor `writes:2140` is actor activity, not remote score writes; log separately records remote writes[] and errors[]. Follow-up source inspection supports the no-injection claim: the actor reads native clocks, resolved events and non-shadow judgements, and its product-input writes are only emulator controller position/quaternion (lines59–72). It never awards a hit or writes score/clock/completion. The runner waits for native Results, reads saved localStorage and wraps import-progress/Canvas fillText only while forwarding original calls; its final Global assertion genuinely fails. No direct score/clock/completion injection is present in these two inspected files. Imported navigation/onboarding/media helpers were not audited, so this is not a blanket audit of every dependency.
- **Native reentry retains the same result.** Preview video shows Results → Home → Search for mr blue sky → selected matching cover → same Preview. At16.043–19.920s, Personal is selected with completed check, Personal Best46,650 and1 completion, unclipped. Log binds painted labels to the identical `beatsaver:570@236173d5ba7dc379d480b9cb5fb6b4fa5abe77da` ID. No actionable blocker to this narrow journey was observed.

## Findings and next action

1. **Global remains failed, not accepted.** Original global.png and final video show selected Global with “Global scores are unavailable,” no ranking rows. Log ends `Missing Expert Flow Global GET` (lines302–316). Reentered Settings visibly says Expert · AeroBeat, unlike pre-play Expert · BeatSaver. The owner should inspect intended chart/provider restoration and Global query selection; these artifacts establish the mismatch/query gap, not its root cause. Do not infer real ranking acceptance from successful Personal retention or zero page errors.
2. **Nonblocking readability follow-up:** Personal displays a tiny raw ISO timestamp beneath46,650. Prefer host-formatted human-readable date/time under the existing timestamp follow-up; score and completion count remain readable.

## Limits

Advancing clip has131 frames through28.387s (and an audio stream); Preview has70 frames through23.739s. Neither continuously records the whole3:42 song. Intervening completion relies on actor/log plus visible Results, not uninterrupted video. Audio was not listened to. No desktop/phone-layout, restart persistence, physical-headset, real-rankings or whole-run PASS credit. No new browser, replay, gate, source edit, ticket reassignment/closure or commit was performed.
