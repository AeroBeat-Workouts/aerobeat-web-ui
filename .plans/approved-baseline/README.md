# Shared UI baseline — candidates for Coordinator review only

These are unedited local sample-host captures, not approved references, deployed game results or a fidelity verdict. Flat and emulated VR are paired by filename. Home includes both navigation bars. Preview uses Boxing. Playing retains the existing HUD and shows the Turn Left, Flow and Boxing cues.

## Source and checks

Built the menu-layouts host at `59f83f10` in isolation against SDK `536de25` with its earlier shared Home presenter from `687f01a`. In the isolated sample only, bound the existing hero tile to `snapshot.today` rather than the selected history item. Supplied the daily cover and nine prior dates (Dec 12 through 4) as a single unlabeled row, alternating completion. The historical strip centers the middle item initially. This is a still-state candidate, not a change to production selection behavior.

The existing `design/menu-layouts/tools/shots.mjs --home-v2-only` runner captured `home-v2-free`, `home-v2-preview-boxing` and `home-v2-play-hud` without page errors. For both mode frames the fixture used 24.5 seconds and the selected mode instead of the 30.5-second left-turn fixture. The original fixed-left check rejected Flow as expected. Matching the sign check to the requested mode passed for both modes and both views. No screenshot painting or compositing.

## Design conflicts and gaps

Derrick chose the large cover and previous nine days over the later categorized carousel. The current SDK still uses that carousel. The daily binding above is necessary because the historical presenter used one selected playlist for both the cover and centered tile. Full-width Home shows all seven destinations. The cover check, end chevrons and completion rings are visible, but small in VR.

**Narrow navigation.** At 390×844, the `home-v2-narrow-settings` fixture shows Home, Search, Library, Lobby and More. Clicking the footer More opened Create, Recordings and Settings above the footer with Settings highlighted. The runner logged all three targets and no page errors. See `narrow-closed.jpg` and `narrow-open.jpg`. Only the sample host’s Demo button was hidden before capture because it covered the username. The account shows sam_e and Free Athlete. This pair does not test a nonzero notification count or selecting every destination.

**Toast — MISSING shared state.** Derrick’s Dec 13, 8:33 PM ET requirement: in menus a toast temporarily replaces the top navigation bar, then animates back to the bar on timeout. In gameplay it uses the same style, height and sky position as the navigation bar and follows the playfield. No shared presenter was located. The game’s HTML `#note` and Account notifications are not substitutes. No toast was implemented or staged here.

**Aspect and readability.** Flat 1600×1000 and emulated Quest 3 browser mirror 1280×800 are both 16:10. The runner captures the viewport directly. Center signs appear round (about 250 pixels across flat and 73 in the mirror). The angled VR side panels and receding edges show perspective, not obvious whole-frame stretching. Sign words and Preview metadata are difficult to read in the mirror. No physical headset or animation check is implied.

**Preview and Playing.** Preview shows a truncated description, 22 minutes, completion ring and gloves without a Video tag. The zero-unavailable line and undersized report `!` conflict with the requested design in the shared sample too. Playing keeps the left HUD. Flow and Boxing show their respective icons and words. Notes overlap the lower sign edge and Great! sits over the lane. These are existing states, not a proposed split layout.

## Game integration deviations

The separate game sample `20261213-213839-game` supplied five destinations including Friends rather than Lobby, omitted Create and Recordings, and lacked the history strip and completion data. The flat game Preview lacked description, duration and completion circle, showed zero skipped and a small report icon. These are not resolved by the sample build. No game files, pins or releases changed.
