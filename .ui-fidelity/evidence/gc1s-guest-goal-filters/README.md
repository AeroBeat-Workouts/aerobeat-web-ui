# Guest Goal and Achievements — #408–409

Compare Latest Demo `0d94ec27` with Latest Game `349436ae`, both UI `170a302a`. Spark-D, Chromium, DPR 1, 1600×1000 and 390×844. The six structural comparisons cover Goal, All and Categories. Desktop Categories repeats All with the category column already visible. Phone opens the category tab. These are Guest observations, not signed-in acceptance or new golden pins.

`measurements.json` lists each reference, actual, composite (Demo | Game | difference), diff, per-property result and region metric. Original captures and same-load `run.log` files are under `/home/derrick/.dsh/projects/aerobeat/.review/ui92-410/{filters408,game408}/`. CSS motion disabled, fonts ready, two frames settled. Mask the union of the two account header targets. Count any RGB change outside the mask and report four horizontal bands. Canvas geometry uses logical pixels, not projected screen coordinates. Aqua Sans is checked for availability, not glyph identity.

## Residual differences

- All six visible key sets match. 519 of 522 measurements agree. Three exact dominant opaque color comparisons fail on First Steps: Demo gold `#ffc93c` versus Game gray `#a6bac6` on both All views and desktop Categories. Demo marks First Steps earned; fresh Game Guest does not. This is a difference in achievement status, not evidence of identical earned styling. Do not count these as color passes.
- Advisory framing differences (`d6hg`): the host version strip, projected panel positions, cursor and moving background differ. Any-channel pixel changes range from 36.336% to 61.841%. No image alignment or scaling applied.
- Earned and Unearned are interaction checks, not like-for-like visual anchors. Demo shows First Steps then Aero; Game shows an empty list then both cards. All restores both on each host. Home Progress showed 0 of 3 on Game at both widths and Demo desktop. Demo phone captured Workouts instead. Activity, locks, Goal changes and reopen are not established here.
