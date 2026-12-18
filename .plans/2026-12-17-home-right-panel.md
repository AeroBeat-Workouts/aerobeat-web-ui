# Home: refresh only Friends and Activity

Ready for integration; Latest not authorized or tested · aerobeat-web-ui-mhny / #425 · session-1916e207-b959-47b5-9d19-a0b68fb43901 · Maximum safe integer rounds.

## December 18 — 5xrbr / mhny #425

Rebased all six patches unchanged onto UI `4a9e8d42` for `fix/mhny-latest-b`. Product commit `d148cab20f7b708a46267c859e15e183849a8be5`. Next: integration owner to check the rebuilt game and Demo. Earlier browser results below apply only to the previous base.

Syntax and diff checks passed. The isolated renderer lacked PlayCanvas, so run `NODE_PATH="$PWD/../demo-570/node_modules" node scripts/validate-menu-kit-api.js`. Both Home groups passed, including retained parts across tab switches. The suite then stopped at line 5305: the HUD repainted `hud-center-video` as well as the expected `hud-song`. The unchanged base reproduced this at line 5296. No HUD changes or browser runs in this rebase.

## December 17 — original topic

1. Claimed and linked. Both neighboring Leads report no overlap. Base 90147e3.
2. Done: e39f776 isolates Community ownership. The new identity check failed on the old desktop Home. The full validate-menu-kit-api.js suite now passes. No route or design changes.
   Demo preparation: verified child bd9262d3-b70a-41ec-9006-f5ca723578bf located compatible 6cc437ca. Both Demo and Assembly 92097829 built with this UI. The first Assembly attempt refreshed shared generated snapshots; notified their owner and switched to private staging before rebuilding.
3. Guest checks (session tracker keys game, demo; local-built, no golden change). Demo desktop and phone passed Friends → Activity → Friends using mouse and touch. The visible Progress, Workouts and mobile switcher parts kept their IDs and full visibility (check-1797535676.log). The initial game recording lacked a held T-pose. The Coordinator moved the check to Chip. A held pose cleared calibration in both Guest viewports. Friends → Activity → Friends changed the empty message while desktop Progress, Workouts and the first card and phone tabs kept full visibility and identity across 12 samples per switch (game-check.log). Released the browser to the covers Lead and removed the Chip scratch directory.
4. README updated. Independent Demo reviewer 49a7b4b1-33e3-4479-9b44-d3f37ee6bc32 inspected six screenshots, both recordings and logs. No flash or actionable issues. Verified copies on Cookie at /home/derrick/aerobeat-review/home-right-panel/demo-{desktop,phone}.webm. Game reviewer 212e7fb9-23cc-4fdd-b13b-795fde72185b checked six screenshots, logs and 190 frames per clip. Only Community faded; no phone reset. Game Guest showed sign-in and unavailable messages, not populated feeds. Verified game-{desktop,phone}.webm alongside both Demo files on Cookie. Topic only: fix/home-right-panel. Keep #425 open for both Latest checks after Derrick authorizes promotion.

## Diagnosis — Derrick Dec 17 1:12 PM ET
Problem: Home tabs. Observed symptom: “The Friends and Activity buttons refresh the left and center panels” instead of only the right.
Root cause: on Home select Activity then Friends. Each changed tab calls refresh → install → buildBody → reveal, removing every old part. Active-tab clicks return early. Evidence: home.js lines 38–45, 317–320, 456–469. Community also enters the whole-screen structural key. Host updates could compound this but are not needed; independent cover loading would not explain removal. Failed approaches: none attempted.
Verification test: activate both controls without host updates and check retained part identity and reveal sets. Corrective action: isolate community ownership and lifecycle; check repeated switches, mobile switcher, updates and disposal. Remaining uncertainty: host callbacks and real visual behavior require local runs.
