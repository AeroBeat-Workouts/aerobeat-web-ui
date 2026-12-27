# #495 · aerobeat-web-ui-1zyr · picker-vr · structural

Private local build B2Jke8Qu (UI 53eb3535, Assembly 2f0b6e9e5 per plan). The tip fits between the header and the picker. Auto stays gold while Expert+ gains a cyan outline. The controller reticle partially obscures the Expert+ label, not the tip.

## Capture and metric

Revision 1, approved Dec 26: `approved.png` is `.plans/chart-picker/vr.png` at 076b94a (blob 878cc1945f87ae4bd1485c319475245bbdf89f4f). `frame.png` and `state.json` preserve `.review/picker1916/B2Jke8Qu/iwer-beatsaver-5-stereo.png` and `iwer-beatsaver-5.json` from the AeroBeat workspace. IWER, 1920×960, Preview, daily-offline, XR true. No browser rerun, installed or physical headset check. Capture host parity, DPR, font settlement and animation freeze not independently verified.

`composite.png` = `reference.png` | `actual.png` | `diff.png`. Native 968×468 crops at (0,70) and (484,184), aligned on the panel and Back; no scaling. Banner excluded. Diff shows absolute RGB channel differences amplified 4× and clipped at 255. Metric counts any unequal RGB triplet before amplification, including contextual content and pointers; no masks. Advisory, not a structural score. Coordinates below are crop-local x,y,width,height; regions overlap.

Region | Rectangle | Changed / total | %
---|---|---:|---:
Whole | 0,0,968,468 | 124040 / 453024 | 27.3804
Header | 260,15,450,75 | 3261 / 33750 | 9.6622
Tip | 175,89,619,51 | 31454 / 31569 | 99.6357
Picker | 320,142,328,324 | 29423 / 106272 | 27.6865
AeroBeat | 328,173,312,94 | 4523 / 29328 | 15.4221
Auto | 331,205,96,26 | 229 / 2496 | 9.1747
BeatSaver | 328,277,312,95 | 17896 / 29640 | 60.3779
Expert+ focus | 489,344,151,27 | 4060 / 4077 | 99.5830
Back | 329,431,310,26 | 459 / 8060 | 5.6948

## Token parity

Canvas observations, not CSS. No computed style selectors declared. Coordinates refer to raster positions; color samples are exact pixel comparisons, not inferred theme values. Results apply to individual properties only.

Target · property | Reference / plan | Actual | Tolerance | Result
---|---|---|---|---
Difficulty · order | AeroBeat then BeatSaver then Back | same | structural | pass
provider-aerobeat · rows | Auto/Easy/Medium; Hard/Expert/Expert+ | same, keys 0–5 | exact order | pass
provider-beatsaver · rows | Medium/Hard; Expert/Expert+ | same, keys 2–5 | exact order | pass
aerobeat-0 · selection | gold Auto | gold Auto, difficulty auto | structural | pass
beatsaver-5 · focus | cyan outline | cyan outline, hover beatsaver-5#209 | structural | pass
beatsaver-5 · outline origin | 489,344 | 489,344 | ±1 px | pass
beatsaver-5 · top pixel (516,344) | #83F4EE | #7EF4F4 | exact RGB | fail
Tip · layout | two lines above Difficulty | two lines above Difficulty | structural | pass
Tip · text | plan lines 53,58 replace annotation | state.json paint lines 75–76 reproduce approved wording and both plus signs | exact after joining wrap | pass
Tip · visible height | 51 px | 42 px | ±1 px | fail
Tip · obstruction | clear of header content, target and Back | clear of all three | structural | pass
difficulty-back · top | 431 | 431 | ±1 px | pass

At full-frame x=950, header body ends y=274, tip spans 282–323, picker body starts 327: 7 intervening rows above and 3 below. Text is softer than the annotation but both lines are visible without clipping. Back begins at y=615. The ray crosses the right side of Back, not its text.

Against `iwer-open-stereo.png`, cyan pixels in (973,528,150,27) rise from 0 to 408 (G,B>190 and G−R>40). The top edge away from the reticle alone goes from 0 to 50 in (980,528,50,2). Gold pixels in Auto (815,389,96,26) stay 45→45 (R>170,G>140,R−B>55). These are diagnostic counts, not color tolerances.

## Residuals

- **Below-tier — tip:** narrower, shorter, softer, darker blue-green styling differs from the flat annotation; approved replacement copy wraps differently. Its top moves down 9 px, leaving the header visible.
- **Below-tier — controls:** projected text and fills differ from overpainted buttons, especially the BeatSaver grid. Focus stroke is thinner and its sampled RGB differs.
- **Capture-issue — pointer:** the real reticle sits over the middle of Expert+ rather than at its right edge. The ray path differs. Pointer artwork is not a UI target per plan; unobstructed center-aim label legibility is not demonstrated.
- **Below-tier — context:** Premium profile vs Guest, playlist and two song rows vs test song, results content, side controls and scene pixels differ outside the picker.
- **Capture-issue — provenance:** static annotated pin versus supplied emulator frame, not a paired deterministic rerender. No computed font or radius values available from the capture.
