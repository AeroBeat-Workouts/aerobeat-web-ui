# Home: refresh only Friends and Activity

In progress · aerobeat-web-ui-mhny / #425 · session-1916e207-b959-47b5-9d19-a0b68fb43901 · Maximum safe integer rounds.

1. Claimed and linked. Both neighboring Leads report no overlap. Base 90147e3.
2. Next: test that switching tabs retains unrelated parts, then narrow the refresh in src/screens/menu/home.js. Preserve routes and existing design.
3. After 467 CLEAR plus lock, check Guest desktop and phone on local game and Demo (session tracker keys game, demo; local-built, no golden change).
4. Review recordings, copy to Cookie, check docs, push only fix/home-right-panel and update tickets. No promotion without Derrick.

## Diagnosis — Derrick Dec 17 1:12 PM ET
Problem: Home tabs. Observed symptom: “The Friends and Activity buttons refresh the left and center panels” instead of only the right.
Root cause: on Home select Activity then Friends. Each changed tab calls refresh → install → buildBody → reveal, removing every old part. Active-tab clicks return early. Evidence: home.js lines 38–45, 317–320, 456–469. Community also enters the whole-screen structural key. Host updates could compound this but are not needed; independent cover loading would not explain removal. Failed approaches: none attempted.
Verification test: activate both controls without host updates and check retained part identity and reveal sets. Corrective action: isolate community ownership and lifecycle; check repeated switches, mobile switcher, updates and disposal. Remaining uncertainty: host callbacks and real visual behavior require local runs.
