# Beat Effects modifier

Status: in progress; approved bounded assignment from Coordinator bb75, December 20, 2026.
Bead: aerobeat-web-ui-q57o. Owner: pico/session-06f3d9d1-7928-4bf7-9598-040351850733.
Coordinator: pico/session-bb753827-0df8-4e8c-ab91-f9a08e21b1d1.

## Current decision and next check
Use one default-on Beat Effects workout modifier. It controls theme beat motion and Fever visuals only. The modifier is the only control; Settings > Theme gets no new option. Next check: source regressions for default, saved Reactive migration, score-neutral modifier identity, and absent Theme hook.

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
2. Remove unused Reactive Theme UI hook, contract, obsolete checks and docs — in progress, bounded coder lane.
3. Add Game modifier, migrate preference, gate theme context without altering scorer; update Demo shared-host modifier — in progress, Lead owns runtime integration.
4. Run affected existing tests and actual built native desktop/IWER on/off, navigation, reload persistence and Theme absence checks — pending.
5. Fresh independent artifact review; fix concrete in-scope defects — pending.
6. Update docs, commit/push explicit files, hand off to publisher, verify approved Latest Game and Demo, close Bead — pending.

## Acceptance and gate review
Acceptance tracker owner is this session. Prospective row keys q57o-source, q57o-desktop, q57o-iwer, q57o-latest-game, q57o-latest-demo. Existing historical rows remain unchanged; no historical gate is reopened. Source tests protect migration and scoring neutrality; actual screenshots and native actions protect visible state. Installed results remain distinct from local-built results. IWER is emulation, not physical-headset evidence.

UI fidelity: no new mockup is design truth. Retain current shared Preview layout, use its existing generic toggle row, and remove the unused Theme hook. No new styling, placement machinery, proof framework or speculative gates.

Documentation: update affected UI, Game and Demo README sections to explain the sole modifier and its visual-only behavior before handoff.

## Execution notes
- Old score-tooltip checkout is clean and pushed. Its documentation commit diverges from publisher UI, so a fresh detached worktree preserves it rather than merging unrelated history.
- Themes Lead explicitly transferred Assembly/UI wiring ownership to06f3 and retains suppliers only.
- Native goal creation is unavailable for peer-origin assignments; timer schedule-138 is armed for open work.
