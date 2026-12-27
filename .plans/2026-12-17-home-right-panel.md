# Home: refresh only Friends and Activity

In progress · aerobeat-web-ui-mhny / #425 · session-1916e207-b959-47b5-9d19-a0b68fb43901 · Maximum safe integer rounds.

**Dec 27, 4:00 AM ET — desktop passed; phone needs a new start.** Publisher 81cf assigned Spark B slot 2 instead of Spark D. Latest Game BAdnzpFk (a505ac4+ / cbcabd2), Guest 1440×900: Friends → Activity → Friends retained all nine tracked items in 171 + 175 animation frames. Across 216 recorded frames from 13 seconds onward, no sampled pixel in either left or center panel interior changed by more than 24 grayscale levels (100×100 per crop). Only the right panel switched. Evidence: Pico `.review/home1916/BAdnzpFk/desktop.log` and `desktop-run/desktop/` video and stills. This is partial evidence for `right`, not a phone or Demo pass.

Desktop load 12.96. Phone load 16.42 exceeded the limit of 14 before launch. Both separate 8 GiB scopes inactive; B2 returned. Requested a phone-only start from 81cf (a272652c). Next: confirm assigned claim and bundle, then capture both phone transitions and check scroll retention. Demo remains held.

History · Dec 26 decision: This Lead owns Guest Home transition capture (tracker row `right`). Cookie is unavailable. Per bb75, wait for 81cf’s explicit start after installs on Spark D. Confirm the assigned claim, then use one browser on CPUs 10–19 with MemoryMax=4G. Launch with `systemd-run --user --scope -p AllowedCPUs=10-19 -p MemoryMax=4G env -u DBUS_SESSION_BUS_ADDRESS bash …` so the variable is unset inside the scope. Verify all Chrome processes for the run stay in that scope and that forcibly stopping the owned scope leaves none. Do not stop unrelated processes.

On Latest Game desktop and phone, record Friends → Activity → Friends through both transitions. Check that Progress and Workouts do not flash and phone tabs do not reset. Repeat on Latest UI Demo only after Derrick lifts the hold.

Dec 25 Latest Game 0f55941+ / UI 867a0d5: Guest phone stats were identical across all 567,060 pixels after both switches. Activity showed Unavailable and Friends returned to the original prompt. The three stills in Pico `phone-proof-driver/installed-BmLe_eBu-chip` do not show the transitions.

## Local verification history

1. Claimed and linked. Both neighboring Leads report no overlap. Base 90147e3.
2. Done: e39f776 isolates Community ownership. The new identity check failed on the old desktop Home. The full validate-menu-kit-api.js suite now passes. No route or design changes.
   Demo preparation: verified child bd9262d3-b70a-41ec-9006-f5ca723578bf located compatible 6cc437ca. Both Demo and Assembly 92097829 built with this UI. The first Assembly attempt refreshed shared generated snapshots; notified their owner and switched to private staging before rebuilding.
3. Guest checks (session tracker keys game, demo; local-built, no golden change). Demo desktop and phone passed Friends → Activity → Friends using mouse and touch. The visible Progress, Workouts and mobile switcher parts kept their IDs and full visibility (check-1797535676.log). The initial game recording lacked a held T-pose. The Coordinator moved the check to Chip. A held pose cleared calibration in both Guest viewports. Friends → Activity → Friends changed the empty message while desktop Progress, Workouts and the first card and phone tabs kept full visibility and identity across 12 samples per switch (game-check.log). Released the browser to the covers Lead and removed the Chip scratch directory.
4. README updated. Independent Demo reviewer 49a7b4b1-33e3-4479-9b44-d3f37ee6bc32 inspected six screenshots, both recordings and logs. No flash or actionable issues. Verified copies on Cookie at /home/derrick/aerobeat-review/home-right-panel/demo-{desktop,phone}.webm. Game reviewer 212e7fb9-23cc-4fdd-b13b-795fde72185b checked six screenshots, logs and 190 frames per clip. Only Community faded; no phone reset. Game Guest showed sign-in and unavailable messages, not populated feeds. Verified game-{desktop,phone}.webm alongside both Demo files on Cookie. Topic only: fix/home-right-panel. Keep #425 open for both Latest checks after Derrick authorizes promotion.

## Diagnosis — Derrick Dec 17 1:12 PM ET
Problem: Home tabs. Observed symptom: “The Friends and Activity buttons refresh the left and center panels” instead of only the right.
Root cause: on Home select Activity then Friends. Each changed tab calls refresh → install → buildBody → reveal, removing every old part. Active-tab clicks return early. Evidence: home.js lines 38–45, 317–320, 456–469. Community also enters the whole-screen structural key. Host updates could compound this but are not needed; independent cover loading would not explain removal. Failed approaches: none attempted.
Verification test: activate both controls without host updates and check retained part identity and reveal sets. Corrective action: isolate community ownership and lifecycle; check repeated switches, mobile switcher, updates and disposal. Remaining uncertainty: host callbacks and real visual behavior require local runs.
