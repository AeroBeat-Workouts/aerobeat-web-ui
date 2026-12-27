# Desktop picker · 1zyr #495 · B2Jke8Qu · structural evidence only

Expert+ now has a cyan hover outline. Auto remains gold. All labels are readable, but the tooltip covers the bottom 2 px of both last-row buttons and touches the cyan outline.

## Inputs and alignment

- Design revision 1: `.plans/chart-picker/desktop.png` verified against 076b94a. `.plans/2026-12-26-chart-picker.md` governs final copy. Remove the 70 px banner from the 1010×756 reference. Pointer art remains in the comparison, not a product requirement.
- Private local build, not Latest: `../.review/picker1916/B2Jke8Qu/` relative to repo root. `desktop-beatsaver-5.png` and `.json` (Preview, daily-offline, non-XR, auto, hover beatsaver-5#196); `desktop-open.png` and `.json` are the no-hover control. Full captures 1600×1000. Crop actual at (330,144), no scaling. Inner panel starts at (160,22) in both crops. Title and AeroBeat area identical to the previous actual crop.
- `reference.png`, `actual.png`, `diff.png` each 1010×686. `composite.png` 3030×686 in that order. Reopened and verified dimensions, panel bytes and red count. Red #ff3045 = maximum absolute RGB channel change >12/255, black otherwise. No masks. Exact nonzero: 173,884/692,860 (25.0966%). Threshold percentages are diagnostic. Regions overlap; crop coordinates exclude right and bottom edges.

|Region|Left,top,right,bottom|Red pixels|%|
|---|---|---:|---:|
|Full|0,0,1010,686|85239|12.3025|
|Inner picker|160,22,780,668|38272|9.5556|
|Title and AeroBeat|160,22,780,320|2701|1.4619|
|BeatSaver heading band|160,320,780,388|560|1.3283|
|Medium / Hard|184,388,757,445|1547|4.7365|
|Expert|184,460,463,517|1158|7.2816|
|Expert+ including annotation|478,460,757,517|2198|13.8213|
|Design tip area|258,524,973,581|40538|99.4675|
|Actual tip area|259,514,975,571|35765|87.6335|
|Back|184,588,756,644|260|0.8117|

## Token observations

Canvas pixels and JSON keys, not computed CSS. Solid interior colors and visible bounds. Token checks only, not a reviewer disposition.

|Target · property|Design / plan|Real|Tolerance|Check|
|---|---|---|---|---|
|Difficulty · inner size|620×646|620×646|±1 px|pass|
|Provider order and icons|AeroBeat waveform then BeatSaver diamond|same|structural|pass|
|aerobeat-0…5 · rows|Auto Easy Medium / Hard Expert Expert+|same|structural|pass|
|AeroBeat · button size|180×56|180×56|±1 px|pass|
|aerobeat-0 · selected text|#ffd978|#ffd978, auto in both JSONs|exact|pass|
|beatsaver-2…5 · rows|Medium Hard / Expert Expert+|same, all visible|structural|pass|
|beatsaver-5 · size|279×57|278×56 open|±1 px|pass|
|beatsaver-5 · hover target|Expert+|beatsaver-5#196|identity|pass|
|beatsaver-5 · distinct highlight|cyan outline|cyan outline|visible cue|pass|
|beatsaver-5 · outline|#83f4ee|#7ef4f4|exact sample|fail|
|beatsaver-5 · fill|#205771|#205574|exact sample|fail|
|Tip · copy|approved Expert+ text|JSON paint lines 74–75 match, two lines, unclipped|approved copy|pass|
|Tip · focused label clear|yes|12 px gap|structural|pass|
|Tip · button clearance|7 px gap|2 px overlap|±1 px|fail|
|Tip · position|below target|below target|relative|pass|
|Tip · bounds|715×57|716×57|±1 px|pass|
|Tip · fill|#082e44|#0b4566|exact sample|fail|
|Tip · border|#ffdb78|#ffd978|exact sample|fail|
|Tip · text|#f4faff|#f6f9fc|exact sample|fail|
|difficulty-back · position|below grid at (184,588)|same|±1 px|pass|

## Changes and remaining differences

- Compared with BVQxED3W, threshold difference fell from 17.2277% to 12.3025% (34,125 fewer red pixels). Inner picker fell from 15.5470% to 9.5556%. Revised copy, wrap, glyphs, colors, surrounding playlist data and pointer artwork affect the raw comparison.
- Open versus hover: 2,289 of 15,903 pixels changed in viewport (808,604,1087,661), previously zero. Excluding tooltip rows, 1,452 changed above y658, including 1,322 solid cyan pixels. Headers, Medium, Hard and Back are unchanged from open.
- Tooltip viewport bounds (589,658,1305,715) start 10 px higher than the aligned design. Expert+ text ends at y645 inclusive. At x830 cyan remains at y657, then gold replaces the bottom edge at y658–659. The neighboring Expert button is also partially covered along those two rows. Back starts at y732, leaving 17 px. A 10 px downward shift would restore design alignment and leave 7 px before Back.
- The first song is now clear. The tip overlaps the lower left of Second Wind (2,052 changed pixels in the row, including thumbnail), but not its text. Its provider icon ends at y656, one clear pixel before the tip.
- Historical annotated PNG, not a live paired render. Host equivalence, DPR, freeze, font readiness, family and exact screenshot/JSON timing are unverified. No new captures or interaction tests. No reviewer verdict.
