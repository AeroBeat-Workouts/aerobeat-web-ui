# Beat Effects modifier

Status: in progress; approved bounded assignment from Coordinator bb75, December 20, 2026.
Bead: aerobeat-web-ui-q57o. Owner: pico/session-06f3d9d1-7928-4bf7-9598-040351850733.
Coordinator: pico/session-bb753827-0df8-4e8c-ab91-f9a08e21b1d1.

## Current decision and next check
Use one default-on Beat Effects workout modifier. It controls theme beat motion and Fever visuals only. The modifier is the only control; Settings > Theme gets no new option. Source regressions and actual Game desktop/stereo IWER pass, including real Daily playing OFF and ON. Demo desktop passes. Next check: final Demo stereo IWER and fresh artifact review, then publisher integration and authorized Latest athlete verification. Coordinator reports the profiling hold lifted at 3:12 PM ET; q57o is next in publication order after final Demo IWER and fresh review pass.

## Goal and scope
Derrick: “For reactive and fever, perhaps we should combine those two options and turn them into a modifier that the athlete can turn on and off, like we did for no hops and the note distance”. Clarification: “That would replace it needing an option in the Settings > Theme, which doesn't currently have the reactive toggle button anyways”.

Off passes null to the themes' gameplayFever context, suppressing ordinary beat effects and Fever visuals across the four themes. Fever gameplay, multiplier, scoring, note colors and readability remain unchanged. The new modifier has no score tooltip line. Existing saved aerobeat.reactiveThemes on/off values migrate into the new preference. No legacy separate control remains.

## Source and dependencies
- UI isolated worktree: ../beat-effects-ui, baseline e7e6508.
- Game isolated worktree: ../beat-effects-game, publisher baseline 10a648e8 plus Reactive319b783e (local cherry-pick25828a51).
- Demo: ../score-tooltips-demo, baseline b7d9e1b7; use isolated worktree for this task.
- Themes Lead6d owns supplier edits. It confirms null gameplayFever suppresses both effects. No supplier pins belong in our patch.
- Publisher81cf integrates reviewed patches; no direct publication by this Lead.
- Assigned Coordinator Spark-C claim a783a362f8754f7c91a8687fc321441a. CPU only; builds/tests/browsers run there, browser/build lock /tmp/aerobeat-sparkc-browser.lock. No Pico build/test.

## Tasks
1. Record scope/source ownership and claim Bead — complete.
2. Remove unused Reactive Theme UI hook, contract, obsolete checks and docs — complete in 2a477ca0; full SDK validator and hover-yaw checks pass on Spark-C (source-only).
3. Add Game modifier, migrate preference, gate theme context without altering scorer; update Demo shared-host modifier — complete. Game64c0f4aa +8e0058e2; test-only fd4a0158. Demo9cbe8156. All pushed.
4. Run affected existing tests and actual built native desktop/IWER on/off, navigation, reload persistence and Theme absence checks — complete. Game111/111 and Demo19/19 source tests pass, UI validators pass. Both real builds succeed on Spark-C. Game desktop and actual stereo playing OFF/ON pass; Demo desktop and native IWER XR menu flow pass. Demo images are XR mirrors, not dual-eye captures.
5. Fresh independent artifact review; fix concrete in-scope defects — complete. Combined reviewer8d649220 finalized GO for the actual local-built Game and Demo artifacts with no actionable in-scope change request. Demo XR mirror limits and untriggered Game x8 limits remain explicit.
6. Update docs, commit/push explicit files, hand off to publisher, verify approved Latest Game and Demo, close Bead — in progress. All three affected README sections already updated in product commits; installed verification lanes prepared. Publication follows final review.

## Acceptance and gate review
Acceptance tracker owner is this session. Prospective row keys q57o-source, q57o-desktop, q57o-iwer, q57o-latest-game, q57o-latest-demo. Existing historical rows remain unchanged; no historical gate is reopened. Source tests protect migration and scoring neutrality; actual screenshots and native actions protect visible state. Installed results remain distinct from local-built results. IWER is emulation, not physical-headset evidence.

UI fidelity: no new mockup is design truth. Retain current shared Preview layout, use its existing generic toggle row, and remove the unused Theme hook. No new styling, placement machinery, proof framework or speculative gates.

Documentation: update affected UI, Game and Demo README sections to explain the sole modifier and its visual-only behavior before handoff.

## Execution notes
- Old score-tooltip checkout is clean and pushed. Its documentation commit diverges from publisher UI, so a fresh detached worktree preserves it rather than merging unrelated history.
- Themes Lead explicitly transferred Assembly/UI wiring ownership to06f3 and retains suppliers only.
- Native goal creation is unavailable for peer-origin assignments; timer schedule-138 is armed for open work.
- UI coder 00720aca (verified direct child) delivered clean pushed 2a477ca0. Demo coder 66644149 (verified direct child) delivered clean pushed 9cbe8156; focused source tests 19/19 pass on Spark-C. Demo's old Reactive preference was session-only, so it migrates the actual existing object rather than inventing storage.
- Lead's Game code adds default-on beatEffects, migrates aerobeat.reactiveThemes to aerobeat.beatEffects, keeps the choice free, and gates theme context plus HUD/renderer Fever. Scoring IDs and multiplier are untouched. Affected source tests pending in bash-181 after bounded sync. Whole-tree sync was stopped because it copied irrelevant release/design evidence; one missing public directory returned rsync23, while required inputs transferred successfully.
- QA child 84aca762 (verified running) owns actual Demo desktop/IWER build and native flow evidence. Lead owns Game build and native checks. All Spark work is serialized under the existing lock.
- Scratch four-theme contract pins supplied by Themes Lead: Aqua9f7a1eff, Winter3c5cf284, Aerobbec3ade, NewYear48b3e44b. Null suppresses beat/new Fever effects; existing launched rockets finish and ordinary round fireworks remain. These scratch pins do not enter the product patch.
- December20 2:52 PM ET: lock released enough for actual Game source/build. Initial111 cases failed14 stale test fixtures (missing actual createSongFever/state dependencies and full-record defaults); corrected test-only fd4a0158, now111/111 exit0 and Vite build exit0. Diagnosis and logs in project .review/q57o-game. Game product8e0058e2, UI2a477ca0, Demo9cbe8156. Desktop native default/off/reopen/on/Theme absence/reload PASS; IWER and genuine on/off run checks executing bash-205. Demo real build PASS; QA child retries native slot. Fresh reviewer8d649220 verified running, inspecting actual artifacts; no completion verdict yet. Publisher passed bounded apply checks but holds Latest for Quest3 profiling.
- December20 3:24 PM ET: collected bash-205 exit1. Game desktop passed; stereo XR Preview/Theme checks reached expected states. The first workout snapshot was countdown, not playing; the later framebuffer shows running notes. Runner failed selecting round5 `hud-pause`, while actual XR HUD says click stick to pause. No product defect established. Runner diagnosis is in .review/q57o-game/native-runner-diagnosis.md. Corrected runner uses separate native ON/OFF sessions and waits for actual playing, avoiding unrelated pause cleanup. Spark-C job bash-25 is running. Demo attempt1 failed native projection/lookup; QA child owns diagnosis and bounded rerun. Fresh reviewer resumed against actual artifacts; disposition pending.
- December20 3:28 PM ET: corrected Game bash-25 exited0. Native desktop plus separate stereo IWER OFF/ON sessions pass with no page errors. Both real Daily sessions explicitly reach playing: OFF position1649.887ms, locked false-choice, null theme context; ON position1530.884ms, locked true-choice, finite beat context. Both remain ranked. Actual PNGs inspected; ordinary note colors/readability preserved. x8 Fever awards were not injected or newly earned in this check; visual gating/scoring separation is additionally covered by111 source cases. Demo desktop native flow passes with no errors; parent inspected actual OFF screenshot. Fresh review reports no actionable issue in inspected Game source/desktop/stereo Preview artifacts; final playing and Demo review pending. Coordinator milestone sent. Feature rows2/5 pass (source and desktop); IWER awaits final Demo evidence. Latest rows remain pending.
- December20 3:39 PM ET: Demo native IWER completed exit0; defaultON→OFF→Home/reopenOFF→ON→Settings/Theme absence, errors[]. Final six nonblack XR mirror PNG/JSON pairs are in .review/q57o-demo/iwer-final; parent inspected reopenedOFF. Independent Demo desktop and final-XR reviewers both GO. Demo documentation is already complete in design/menu-layouts/README.md354–358. Local feature rows3/5 pass; installed rows remain pending. Publisher81cf received exact tested slices/evidence for staging, with promotion waiting for final combined review. Spark-C installed Game runner prepared in separate aerobeat-06f3-beat-effects-installed directory; no installed run before the new tuple is live.
- December20 3:40 PM ET: combined fresh review8d649220 finalized GO with no actionable product changes. Publisher81cf received the final reviewed handoff and may proceed under Coordinator direction. All actual source work is clean/pushed; no local product fix was needed after native QA. Current feature acceptance is3/5 (all source/local-built rows);0/2 installed rows. No new follow-up Bead is justified by the runner-only issues.
- Next precise step: receive publisher's actual live Game/Demo tuple, report it to Coordinator, and immediately execute separate installed native athlete checks. No installed acceptance yet.
