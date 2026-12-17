# Home: refresh only Friends and Activity

In progress · aerobeat-web-ui-mhny / #425 · session-1916e207-b959-47b5-9d19-a0b68fb43901 · Maximum safe integer rounds.

1. Claimed and linked. Both neighboring Leads report no overlap. Base 90147e3.
2. Done: e39f776 isolates Community ownership. The new identity check failed on the old desktop Home. The full validate-menu-kit-api.js suite now passes. No route or design changes.
   Demo preparation: verified child bd9262d3-b70a-41ec-9006-f5ca723578bf located compatible 6cc437ca. Both Demo and Assembly 92097829 built with this UI. The first Assembly attempt refreshed shared generated snapshots; notified their owner and switched to private staging before rebuilding.
3. Guest checks (session tracker keys game, demo; local-built, no golden change). Demo desktop and phone passed Friends → Activity → Friends using mouse and touch. The visible Progress, Workouts and mobile switcher parts kept their IDs and full visibility (check-1797535676.log). The default camera recording shows vertical swings, not a held T-pose; the game stayed on calibration. Released browser at 2:30 PM ET. Next: after renewed 467 CLEAR plus lock, run the game with the Guest recording used by Lead 813.
4. README updated. Independent Demo reviewer 49a7b4b1-33e3-4479-9b44-d3f37ee6bc32 inspected six screenshots, both recordings and logs. No flash or actionable issues. Verified copies on Cookie at /home/derrick/aerobeat-review/home-right-panel/demo-{desktop,phone}.webm. Game review and copies still pending. Push only fix/home-right-panel and update tickets. No promotion without Derrick.

## Diagnosis — Derrick Dec 17 1:12 PM ET
Problem: Home tabs. Observed symptom: “The Friends and Activity buttons refresh the left and center panels” instead of only the right.
Root cause: on Home select Activity then Friends. Each changed tab calls refresh → install → buildBody → reveal, removing every old part. Active-tab clicks return early. Evidence: home.js lines 38–45, 317–320, 456–469. Community also enters the whole-screen structural key. Host updates could compound this but are not needed; independent cover loading would not explain removal. Failed approaches: none attempted.
Verification test: activate both controls without host updates and check retained part identity and reveal sets. Corrective action: isolate community ownership and lifecycle; check repeated switches, mobile switcher, updates and disposal. Remaining uncertainty: host callbacks and real visual behavior require local runs.
