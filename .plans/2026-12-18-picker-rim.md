# Make themes visible and give Aero content room

Assembly n8emn, assigned by bb75 to session-7941d8a8-6e3d-49ac-9206-551090f9e275. UI baseline 2f7e3a59. Branch n8emn-7941-picker.

1. Diagnose theme list clipping and fade bounds. Extend both to just inside the chevrons without overlapping their targets. Check first and last rows, scroll and selection.
2. Replace Aero chrome with a thin white glossy bevel, gentle glow and gradient using shared tokens. Preserve padding and readable content. Style reference: https://biagio-scaglia.github.io/frutiger-js/ by Biagio Scaglia. Upstream LICENSE verified MIT, copyright 2026 Biagio Scaglia. Retain full notice in web-ui. No new controls or animation.
3. Document changes, run focused tests and build Guest. Capture on Spark-D under shared lock, inspect and request fresh independent review. Tracker keys picker-extent, picker-scroll, aero-rim, picker-latest. Reference is style guidance, not an exact screenshot; compare unaffected layout within 5%. No Pico browser. Send tested pin to 467 for Latest after hold clears; verify served Guest separately.
