# Make themes visible and give Aero content room

Assembly n8emn, assigned by bb75 to session-7941d8a8-6e3d-49ac-9206-551090f9e275. UI baseline 2f7e3a59. Branch n8emn-7941-picker.

1. Diagnose theme list clipping and fade bounds. Extend both to just inside the chevrons without overlapping their targets. Check first and last rows, scroll and selection.
2. Replace Aero chrome with a thin white glossy bevel, gentle glow and gradient using shared tokens. Preserve padding and readable content. Style reference: https://biagio-scaglia.github.io/frutiger-js/ by Biagio Scaglia. Upstream LICENSE verified MIT, copyright 2026 Biagio Scaglia. Retain full notice in web-ui. No new controls or animation.
3. Document changes, run focused tests and build Guest. Capture on Spark-D under shared lock, inspect and request fresh independent review. Tracker keys picker-extent, picker-scroll, aero-rim, picker-latest. Reference is style guidance, not an exact screenshot; compare unaffected layout within 5%. No Pico browser. Send tested pin to 467 for Latest after hold clears; verify served Guest separately.

## December 18, 5:20 PM ET

5b43305 removed the whole-row limit on the visible area. The new regression failed on the previous desktop picker and passed after the change. 26054d3 added the gloss and MIT notice. Guest build c158776c with private Aero default, Spark-D 1440×1000 and 1440×760: all four choices fit in the tall layout. In the short layout the fade moved down by 154 design pixels. Reviewer 306c3327 found an empty row after the second Down and scenery between the raised outline and the fill. Both were visible in the captures.

ee48217 moves only the remaining distance on the final step. It paints the bevel directly on the panel face and disables the raised slab for lacquer only. The menu kit validator passed including first and last row, matching bounds and all profiles. Spark-D Guest rerun at 1440×760: two Down clicks end with the complete Aero card at y716, 16 layout units above the chevron targets. Selecting New Year’s changes the preview and preserves Aero as current. Two Up clicks restore Aqua first. No scenery shows through the rim. Evidence: n8emn/final/guest.log and home, picker, down0, down1, preview, top PNGs. The local playlist API blocked cross-origin requests; the test covers Guest setup, Home, Settings and theme browsing, not playback.

Fresh reviewer 74d1c338 checked all six images and the log. No actionable issues. The last step moves 4 layout units and reveals the full gold edge. Faded rows stay disabled until fully visible. This run did not activate a paid theme or repeat the tall layout. Tested UI ee482174a93adfa1c68e5da5522c53b33a0e01fa (tree 0c9d124c3358cbb5ace403906197d46eeb5ea0f7).

## December 18, 6:43 PM ET

467 integrated UI 2259312 after clearance. Latest Game 4eaf7174 (integration-aBRMH0nz.js) passed the Guest mouse flow at 1440×760 on Spark-D. Settings → Themes showed all four rows across two Down clicks, with the last card complete and 16 units clear of the controls. New Year’s preview persisted after two Up clicks. Aqua stayed current. Reviewer 85c1517f checked served/latest.log and five screenshots and found no actionable mismatch. The Aero rim was visually verified in the private build only. No paid activation or headset test. All three private checks and the served Guest check passed.
