# Shared UI baseline — candidates for Coordinator review only

These are unedited local sample-host captures, not approved references, deployed game results or a fidelity verdict. Flat and emulated VR are paired by filename. Home includes both navigation bars. Preview uses Boxing. Playing retains the existing HUD and shows the Turn Left, Flow and Boxing cues.

## Source and checks

Built the menu-layouts host at `59f83f10` in isolation against SDK `536de25` with its earlier shared Home presenter from `687f01a`. In the isolated sample only, bound the existing hero tile to `snapshot.today` rather than the selected history item. Supplied the daily cover and nine prior dates (Dec 12 through 4) as a single unlabeled row, alternating completion. The historical strip centers the middle item initially. This is a still-state candidate, not a change to production selection behavior.

The existing `design/menu-layouts/tools/shots.mjs --home-v2-only` runner captured `home-v2-free`, `home-v2-preview-boxing` and `home-v2-play-hud` without page errors. For both mode frames the fixture used 24.5 seconds and the selected mode instead of the 30.5-second left-turn fixture. The original fixed-left check rejected Flow as expected. Matching the sign check to the requested mode passed for both modes and both views. No screenshot painting or compositing.

## Design conflicts and gaps

Derrick chose the large cover and previous nine days over the later categorized carousel. The current SDK still uses that carousel. The daily binding above is necessary because the historical presenter used one selected playlist for both the cover and centered tile. Full-width Home shows all seven destinations. Narrow overflow and toast captures remain open. The SDK search found no named toast presenter; do not substitute the Account notification list. Still frames cannot establish animation or interaction.

## Game integration deviations

The separate game sample `20261213-213839-game` supplied five destinations including Friends rather than Lobby, omitted Create and Recordings, and lacked the history strip and completion data. The flat game Preview lacked description, duration and completion circle, showed zero skipped and a small report icon. These are not resolved by the sample build. No game files, pins or releases changed.
