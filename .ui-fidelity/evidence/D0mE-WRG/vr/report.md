# #495 · aerobeat-web-ui-1zyr · picker-vr · structural

Private build D0mE-WRG (UI 7494ab3, Assembly 2f0b6e9 per plan). Auto stays gold while BeatSaver Expert+ gains a cyan outline. The two-line tip clears the header and picker. The controller reticle covers part of the Expert+ label, not the tip.

## Capture and metric

`approved.png` preserves the Dec 26 revision 1 annotation `.plans/chart-picker/vr.png` at 076b94a (blob 878cc1945f87ae4bd1485c319475245bbdf89f4f). `frame.png` and `state.json` preserve `.review/picker1916/D0mE-WRG/iwer-beatsaver-5-stereo.png` and `iwer-beatsaver-5.json`. Local-built IWER, 1920×960, Preview, daily-offline, XR true. No browser rerun, installed check or physical headset check. Capture host parity, device pixel ratio, font settlement and animation freeze not independently verified.

`composite.png` = `reference.png` | `actual.png` | `diff.png`. Native 968×468 crops at (0,70) and (484,184), aligned on the panel and Back. Annotation banner excluded. No scaling or masking. The diff shows absolute RGB channel differences amplified 4× and clipped at 255. The metric counts any unequal RGB triplet before amplification, including context and pointers. It is advisory, not a structural score. Regions overlap; rectangles are crop-local x,y,width,height.

Region | Rectangle | Changed / total | %
---|---|---:|---:
Whole | 0,0,968,468 | 121687 / 453024 | 26.8610
Header | 260,15,450,75 | 3261 / 33750 | 9.6622
Tip | 175,89,619,51 | 31454 / 31569 | 99.6357
Picker | 320,142,328,324 | 29216 / 106272 | 27.4917
AeroBeat | 328,173,312,94 | 4523 / 29328 | 15.4221
Auto | 331,205,96,26 | 229 / 2496 | 9.1747
BeatSaver | 328,277,312,95 | 17896 / 29640 | 60.3779
Expert+ focus | 489,344,151,27 | 4060 / 4077 | 99.5830
Back | 329,431,310,26 | 459 / 8060 | 5.6948

## Token parity

Canvas observations, not computed CSS. Positions and color samples refer to raster pixels. Results apply to individual properties only.

Target · property | Reference / plan | Actual | Tolerance | Result
---|---|---|---|---
Difficulty · order | AeroBeat then BeatSaver then Back | same | structural | pass
provider-aerobeat · rows | Auto/Easy/Medium; Hard/Expert/Expert+ | same, keys 0–5 | exact order | pass
provider-beatsaver · rows | Medium/Hard; Expert/Expert+ | same, keys 2–5 | exact order | pass
aerobeat-0 · selection | gold Auto | gold Auto, difficulty auto | structural | pass
beatsaver-5 · focus | cyan outline | cyan outline, hover beatsaver-5#210 | structural | pass
beatsaver-5 · outline origin | 489,344 | 489,344 | ±1 px | pass
beatsaver-5 · top pixel (516,344) | #83F4EE | #7EF4F4 | exact RGB | fail
Tip · layout | two lines above Difficulty | two lines above Difficulty | structural | pass
Tip · text | approved BeatSaver Expert+ copy supersedes annotation | state.json lines 75–76 match including both plus signs | exact after joining wrap | pass
Tip · visible height | 51 px | 42 px | ±1 px | fail
Tip · obstruction | clear of header content, target and Back | clear of all three | structural | pass
difficulty-back · top | 431 | 431 | ±1 px | pass

At full-frame x=950, the header body ends at y=274, tip spans 282–323 and picker body starts at 327. That leaves 7 rows above and 3 below. Both lines are readable without clipping. Back begins at y=615. The ray crosses its right side, not the text.

Compared with `iwer-open-stereo.png`, cyan pixels in (973,528,150,27) rise from 0 to 408 (G,B>190 and G−R>40). The top edge away from the reticle alone goes from 0 to 50 in (980,528,50,2). Gold pixels in Auto (815,389,96,26) stay 45→45 (R>170,G>140,R−B>55). These counts diagnose the visual change, not color tolerances.

## Residuals

- **Below-tier — tip:** narrower, 9 px shorter and 9 px lower at the top. The fill and projected text differ from the flat annotation. Approved replacement copy wraps differently.
- **Below-tier — controls:** projected text and fills differ from overpainted buttons, especially BeatSaver. The focus stroke is thinner and the sampled RGB differs.
- **Capture-issue — pointer:** the reticle sits over the middle of Expert+ rather than at its right edge. The ray path differs. Pointer artwork is not a UI target per plan. Unobstructed center-aim label legibility is not demonstrated.
- **Below-tier — context:** Premium profile vs Guest, playlist and two song rows vs test song, results content, side controls and scene pixels differ outside the picker.
- **Capture-issue — provenance:** static annotated reference versus supplied emulator frame, not a paired deterministic rerender. Computed fonts and radii are unavailable from the capture.
