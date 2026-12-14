# Shared UI baseline — candidates for Coordinator review only

These are unedited local sample-host captures, not approved references, deployed game results or a fidelity verdict. Home and navigation are unchanged from `068235a`. Preview and Playing replace the earlier candidates.

## What changed and what was checked

**Preview.** Harbour Sprint shows 22 minutes, completion ring, Boxing gloves without a Video badge, a larger report mark and Read More. No zero-unavailable message. Use Videos follows Use Theme. The capture runner checked Pro default on and Free locked off in flat and emulated VR. In flat Pro it clicked Use Videos off and back on and opened Read More, verifying the final sentence in the full description. The Free check now includes Videos among the locked rows because it displaced Obstacles below the first flat page.

**Playing — right-panel text under art: pending Derrick.** The title is separate from the artwork. Keep the current version until Derrick chooses between art alone and art with metadata.

Score, Combo and Multiplier are on the left. The right panel contains the current song, rounded art, artist, time, progress and difficulty. No Next, playlist or index. A separate test supplied a solid canvas frame instead of the cover and read its RGB (0,119,85) from the song canvas in both views. This tests frame substitution, not video playback or entitlement enforcement in the game.

The sample projects its highway edges at the first note’s approach plane. It does not use a calibrated game lane or prove tracking during a turn. Sample notes, clock, combo, score and feedback are not recorded gameplay. The fixture holds Great on the majority side (left for Flow and Turn Left, right for Boxing). Supported labels are Great, Good, Almost and Miss. Ties show nothing pending a decision. The runner checked rendered positions, cue kind, world depth, center opacity and text overflow. All six Playing views passed after fixing clipped panels and updating the feedback world position.

**Aspect and readability.** Flat 1600×1000 and emulated Quest 3 mirror 1280×800 are both 16:10. All eight revised images were inspected. The round signs are about 250 pixels across flat and 73 in the mirror. Notes clear their lower rims. No obvious whole-frame stretching. The VR side panels show perspective. The enlarged sign words and Preview metadata remain small in the mirror. The simulated pointer crosses the upper edge of Great in VR Boxing. Thin horizontal lines are visible at the sign quad edges. Stills do not prove animation or physical headset readability.

**Home.** The hero binds to today independently of the centered history tile. Nine previous dates (December 12 through 4) use alternating completion in one unlabeled strip. Not all are visible at once. Full width shows seven destinations. At 390×844 the footer shows Home, Search, Library, Lobby and More. Clicking More opened Create, Recordings and Settings with Settings highlighted. Only the sample Demo button was hidden for the narrow pair because it covered the username.

**Toast — MISSING shared state.** Derrick’s December 13, 8:33 PM ET requirement: in menus a toast temporarily replaces the top navigation bar, then animates back on timeout. In gameplay it uses the same style, height and sky position as the navigation bar and follows the playfield. No toast was staged. The game’s HTML note and Account notifications are not substitutes.

## Reproduce in isolated copies only

Apply `ui.patch` to a disposable SDK `536de25` archive and `host.patch` to a disposable menu-layouts assembly `59f83f10` archive with `git apply`. These patches preserve the actual shared presenter and sample-host edits, including the earlier `687f01a` Home layout. Do not apply them to live integration. Keep the usual dependencies, theme demo and sibling Frutiger Aqua theme available. With `ui` and `host` as sibling directories:

```sh
AEROBEAT_WEB_UI_ROOT=$PWD/ui node host/design/menu-layouts/build.mjs
runner=host/design/menu-layouts/tools/shots.mjs
for key in home-v2-free home-v2-narrow-settings home-v2-preview-boxing home-v2-preview-free; do
  SHOTS_OUT=$PWD/$key node "$runner" --home-v2-only "$key"
done
for mode in flow boxing turn; do
  BASELINE_MODE=$mode SHOTS_OUT=$PWD/$mode node "$runner" --home-v2-only home-v2-play-hud
done
BASELINE_VIDEO=1 SHOTS_OUT=$PWD/media node "$runner" --home-v2-only home-v2-play-hud
```

Serialize browser runs on Pico. The sample starts mode cues at 24.5 seconds and Turn Left at 30.5 seconds. Water, particles, notes and scores advance while capturing. These are not deterministic pixel references.

## Separate game gaps

The game sample `20261213-213839-game` had five destinations including Friends rather than Lobby, no Create or Recordings, and missing history/completion data. Preview lacked description, duration and completion circle; flat also showed zero skipped and a small report mark. The current SDK still uses the categorized Home carousel. No live SDK, game, theme, pins or releases changed.
