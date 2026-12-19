# Settings and Theme Preview — Guest, Dec 18

Both Latest hosts show the same ten Guest choices and the same Preview layout at each width. This is a structural comparison, not signed-in acceptance or pixel equivalence. Game does not forward Family or Friends in `renderSettingsV2` at the tested revision. Eligible account access remains open under #418–419.

## Sources and method

Shared menu plan, Dec 16 revision 1: `.review/settings92/host/design/menu-layouts/src/screens-home-v2.js` (`settings`) and sibling `ui/src/screens/menu/theme.js` (`createThemeScreen`), built reference `index-DDPfW4LO.js`. Latest Demo `b16e1fa9` (`index-BXjr9OrL.js`) and Game `f4a4ce77` (`integration-zJkqXtuV.js`) both report UI `74202977`.

Spark-D Chromium with SwiftShader, isolated Guests, DPR 1. Home → Settings (via More on phone) → Theme → Preview (tab on phone). CSS motion disabled; fonts ready, two animation frames, pointer parked at right. Reference and real captures used the same machine and script. No signed session. Each state in `measurements.json` links the original PNGs and reference | real | difference composite under `/media/derrick/gambit-sdxc/aerobeat-92/latest18/rows/fidelity1/tokens/`. That directory also contains `check.mjs`, `compare.py`, `run.log` and `reference/run.log`.

Settings masks the union of the two `v2-top-bar` Guest segments, leaving right-side utilities in the diff. Theme masks the union of the two Preview art rectangles. See inclusive bounds in JSON. Each diff is absolute RGB difference, black in masked areas. Values below are percent of unmasked pixels with any change / mean absolute channel difference as percent of full scale. JSON includes horizontal quarter bands. Pixel drift is advisory at this tier.

| Host | Size | Settings | Theme |
|---|---|---:|---:|
| Demo | 1600×1000 | 26.531 / 0.990 | 36.808 / 2.331 |
| Game | 1600×1000 | 62.909 / 4.781 | 68.676 / 7.727 |
| Demo | 390×844 | 42.544 / 5.225 | 49.746 / 6.451 |
| Game | 390×844 | 57.496 / 8.654 | 61.617 / 11.112 |

## Sampled tokens

Reference and actual logical sizes agree within one pixel. Dominant opaque RGB samples match exactly (every fourth canvas pixel, alpha ≥240). Per-key expected and measured values are in JSON. Aqua Sans was loaded; this does not verify every glyph, face, weight or corner radius.

| Part | Desktop | Phone | Sample |
|---|---:|---:|---|
| Settings | 760×646 | 600×1048.34 | #0b4566 |
| Audio | 348×56 | 552×75 | #f6f9fc |
| Active navigation | Settings | More | #ffd978 |
| Preview | 560×646 | 600×904.34 | #0b4566 |
| Current theme | 512×56 | 552×75 | #b4c5cf |
| Reactive (Demo only) | 512×66 | 552×75 | #2ec9cf |

## Differences from revision 1

- Dec 17 approval at 10:37 AM ET (#408–410, #419) supersedes the old order, Weekly goal, combined Themes & achievements and Safety. Both hosts now show Achievements, Audio, Avatar, Camera Menu Controls, Goal, Icon, More, Multiplayer, Theme and Theme collection. Two columns on desktop, one on phone. Demo restricts Friends to signed-in teens and adults (`screens-home-v2.js:191`). Guest absence does not establish report or block access.
- Game omits Reactive per #276 pending functional support and approval. Demo retains it. Current theme stays below the description. Desktop still has a list beside Preview; both Latest lists fit New Year’s as a third card, use different Winter Holidays art and place the pager lower. Phone retains the two tabs.
- Camera framing enlarges the panels, especially on Game phone. Version strips, cursor, animated ocean and sky, and Game cubes also differ. The Game phone strip sits between panel and navigation. No clipped choices observed. These differences remain visible in the diffs.
- `aerobeat-web-ui-d6hg` tracks the stale design and framing review. Keep revision 1 unchanged until a revision is approved. Signed-in checks and other Settings destinations are outside this capture set.
