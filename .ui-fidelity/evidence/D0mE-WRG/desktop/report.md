# Desktop picker · 1zyr #495 · D0mE-WRG · structural evidence only

Both tips sit between the last row and Back, with 7 px above and 8 px below. Neither covers Auto, a focus outline or the song rows. Hard and Expert+ show cyan focus while Auto remains gold.

## Inputs and alignment

- Design revision 1: `.plans/chart-picker/desktop.png` verified against 076b94a. `.plans/2026-12-26-chart-picker.md` governs copy. Remove the 70 px banner from the 1010×756 reference. Pointer art remains in the diff, not a product requirement.
- Private local build, not Latest: `../.review/picker1916/D0mE-WRG/` relative to repo root. PNG and JSON pairs: `desktop-beatsaver-5` (primary), `desktop-aerobeat-3` (Hard clearance), `desktop-open` (no hover). Preview, daily-offline, non-XR, auto throughout. Crop 1600×1000 Expert+ at (330,144), no scaling. Inner panel starts at (160,22) in both crops. Reference bytes match the previous crop. Inner picker above viewport y658 matches B2Jke8Qu exactly.
- `reference.png`, `actual.png`, `diff.png` each 1010×686. `composite.png` 3030×686 in that order. Reopened and verified dimensions, panel bytes and red count. Red #ff3045 = maximum absolute RGB channel change >12/255, black otherwise. No masks. Exact nonzero: 176,054/692,860 (25.4098%). Threshold percentages are diagnostic. Regions overlap; crop coordinates exclude right and bottom edges.

|Region|Left,top,right,bottom|Red pixels|%|
|---|---|---:|---:|
|Full|0,0,1010,686|87367|12.6096|
|Inner picker|160,22,780,668|38224|9.5436|
|Title and AeroBeat|160,22,780,320|2701|1.4619|
|BeatSaver heading band|160,320,780,388|560|1.3283|
|Medium / Hard|184,388,757,445|1547|4.7365|
|Expert|184,460,463,517|777|4.8859|
|Expert+ including annotation|478,460,757,517|1676|10.5389|
|Design tip area|258,524,973,581|39296|96.4201|
|Actual tip area|112,523,828,580|35190|86.2246|
|Back|184,588,756,644|260|0.8117|

## Token observations

Canvas samples and JSON keys, not computed CSS. Checks apply to individual tokens only.

|Target · property|Design / plan|Real|Tolerance|Check|
|---|---|---|---|---|
|Difficulty · inner size|620×646|620×646|±1 px|pass|
|Provider order and icons|AeroBeat waveform then BeatSaver diamond|same|structural|pass|
|aerobeat-0…5 · rows|Auto Easy Medium / Hard Expert Expert+|same|structural|pass|
|AeroBeat · button size|180×56|180×56|±1 px|pass|
|aerobeat-0 · selected text|#ffd978|#ffd978 in both hovers|exact|pass|
|aerobeat-3 · Hard hover|clear of Auto|aerobeat-3#190, cyan, Auto unchanged|structural|pass|
|beatsaver-2…5 · rows|Medium Hard / Expert Expert+|same, all visible|structural|pass|
|beatsaver-5 · size|279×57|278×56|±1 px|pass|
|beatsaver-5 · hover target|Expert+|beatsaver-5#197|identity|pass|
|beatsaver-5 · distinct highlight|cyan outline|cyan outline|visible cue|pass|
|beatsaver-5 · outline|#83f4ee|#7ef4f4|exact sample|fail|
|beatsaver-5 · fill|#205771|#205574|exact sample|fail|
|Tip · copy|approved Expert+ text|JSON paint lines 74–75 match, two lines, unclipped|approved copy|pass|
|Tip · focused label clear|yes|yes|structural|pass|
|Tip · last row / Back clearance|7 / 7 px|7 / 8 px|±1 px|pass|
|Tip · position|below target|below target|relative|pass|
|Tip · crop origin|258,524|112,523|±1 px|fail|
|Tip · bounds|715×57|716×57|±1 px|pass|
|Tip · fill|#082e44|#0b4566|exact sample|fail|
|Tip · border|#ffdb78|#ffd978|exact sample|fail|
|Tip · text|#f4faff|#f6f9fc|exact sample|fail|
|difficulty-back · position|below grid at (184,588)|same|±1 px|pass|

## Clearance and remaining differences

- Both tips occupy viewport (442,667,1158,724). The Hard tip is one line. Auto (514,316,694,372) has 16 px before Hard (514,388,694,444) and 295 px before the tip. Hard has 223 px before its tip. Compared with open, 1,388 Hard pixels changed, including 1,244 solid cyan. All Auto pixels are unchanged, including 259 solid gold.
- Expert+ hover changes 1,976/15,903 pixels in (808,604,1087,661), including 1,832 solid cyan. Changes above the tip inside the picker are confined to the focused button in each capture. Both last-row buttons end at y660 exclusive. Back starts at y732. Neighboring Expert, Auto, Back and the song area (1174,470,1474,674) are identical to open in both hovers. The tips stop 16 px left of the song rows.
- Compared with B2Jke8Qu the tip moved 147 px left and 9 px down. This removes the 2 px button overlap and the Second Wind obstruction. Its left edge is now 146 px left of the design, centered on the picker instead of Expert+. It extends 48 px beyond each inner panel edge over empty space. Full threshold difference rose from 12.3025% by 2,128 pixels; inner picker fell from 9.5556% by 48 pixels. Revised copy, wrap, glyphs, color differences, surrounding playlist data, animated scenery and pointer artwork also affect the comparison.
- Historical annotated PNG, not a live paired render. Host equivalence, DPR, freeze, font readiness, family and exact screenshot/JSON timing are unverified. No new captures or interaction tests. No reviewer verdict.
