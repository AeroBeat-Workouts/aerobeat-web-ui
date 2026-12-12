# Home37.23 before/after evidence — local-built candidate

**Layout review: GO WITH FOLLOW-UPS. Functional result: incomplete, native Next acquisition failed. Formal fidelity: INVALID/INCOMPLETE.** This is not installed or human-approved golden evidence.

## Identity and originals

Candidate UI687f01a318d1bbd802a216f10846ef0be4b792df, tree2317b864840e590b780b3a5ad78c85ddfb0b8df3; normal mockc6cbf8da. App GByKft0q,3194764 bytes, SHA256f26e8bc67ab2146a973a3776fceed89768888bdd95d525a74c16f35aebe32497. Both flat captures are1600×1000,DPR1, same normal mock. Original images remain unchanged:

- Flat before: `/home/derrick/.dsh/projects/aerobeat/.review/vr-preshell-20261211/home-687-before-flat/shots/127-home-v2-free-flat.jpg`, SHA25650533f3919f3841c4b0c7e1461dbe8f828b11de2927e67ca98cb32601bea83d3; adjacent geometry JSON.
- Flat after: `/home/derrick/.dsh/projects/aerobeat/.review/vr-preshell-20261211/home-687-after/flat/127-home-v2-free-flat.jpg`, SHA256b480d89a4a396ce48e30b2e1fb6768139572aa1ff8ee613e11f797fcaf5998b7; adjacent geometry JSON.
- XR before: `/home/derrick/.dsh/projects/aerobeat/.review/vr-preshell-20261211/quest3-8a8b-r3/shots/xr-layout-home-start.png`, SHA prefix91d543ae.
- XR after: `/home/derrick/.dsh/projects/aerobeat/.review/vr-preshell-20261211/home-687-after/xr/xr-layout-home-start.png`, SHA256072d1a80ce903a1aa9a4c8b0406208dca06d87edd27875ece83fb79fdf35a9b8.

ONE fresh reviewer d8d5ffaf-6b37-418e-b1b5-b41bbe18b757 inspected these actual images/geometry and the failure evidence, without edits or test runs. Parent also opened both flat images and the XR after image.

## Partial native token parity

Written Derrick20:00 approval supersedes the old nine-small-tile strip only: enlarge downward about2×, preserve Hero size/position, end chevrons and fewer whole tiles permitted. Structural lengths use±1design-pixel tolerance. Measurements below come from the captured native geometry, not a second renderer.

| Native part/property | Reference or approved delta | Actual687 | Assessment |
|---|---:|---:|---|
| Flat Hero x/y |800 /412.783783784|800 /412.783783784|unchanged|
| Flat Hero w/h |707.891891892 /445.567567568|707.891891892 /445.567567568|unchanged|
| Flat tile w/h |2×64.432432432|128.864864865 square|approved2×|
| Flat end-arrow target |at least56×56|56×56, x474.054/1125.946,y716|floor met; visibly at ends|
| XR Hero x/y |800 /378.896991005|800 /378.896991005|unchanged|
| XR Hero w/h |1092 /651.044775961|1092 /651.044775961|unchanged|
| XR tile w/h |2×99.111111111|198.222222222 square|approved2×|
| XR Next target |at least75×75|75×75 at1308.5,828.530490096,yaw0|floor met; acquisition NOT proved|
| Colors/fonts/radii |existing exact colors; font family and structural radius policy retained|same-load computed/paint token facts not captured here|GAP, not pass|

No visual defect or actionable complexity was identified. The change from nine small tiles to three whole tiles plus masked edges is approved, not a defect against the superseded image.

## Advisory image differences

Existing Pillow10.2.0 produced lossless PNG decodes, raw absolute RGB diff and reference/real/diff composite for each pair. No image was cropped, resized, aligned or masked. A pixel differs when any RGB channel differs by more than40. These are advisory old-layout comparisons, NOT a new5% acceptance gate.

| Pair | Changed pixels /1,600,000 | Percent | Top y0–160 | Body y160–820 | Footer y820–1000 |
|---|---:|---:|---:|---:|---:|
| Flat |66891|4.1806875%|0%|6.33267045%|0.00625%|
| XR |48527|3.0329375%|0%|2.80918561%|6.54930556%|

Artifacts in this directory: `flat-reference.png`, `flat-real.png`, `flat-diff.png`, `flat-composite.png`, and equivalent `xr-*`. Large reference/real decodes are ignored; diffs/composites and this report are committed. Original capture bytes remain at the paths above.

## Residuals and disposition

- **Approved structural delta:** larger downward strip/end arrows/fewer whole tiles. Updated human-approved reference imagery has not been supplied. Old images are not new goldens.
- **Capture issue:** native scene time, controller rays and view framing were not frozen/masked for these retained XR runs. The XR images are1600×1000; the older plan declares1280×800 mirror. They are useful matched supporting evidence, not a silent canonical-viewport change. Dynamic pixels and mirror mismatch remain explicit gaps.
- **Missing token coverage:** same-load fonts/colors/radii and the complete registered state set are not measured here. Partial geometry parity cannot pass full fidelity.
- **Functional gap:** actual XR run stopped at6000ms Next hover acquisition timeout,31passed/1failed; unchanged687 diagnostic repeated32passed/1failed. QA813's retained `home-687-aim-diagnostic/shots/xr-layout-aim-failure.json` places the real native ray at1308.49998999,828.53052762 versus Next1308.5,828.5304901,pressed=false. Physical hover instead belongs to partial card v2-card-4-1#474. Its hit rectangle1146.24..1347.28 overlaps Next1270.44..1346.65 despite logical/part disabled=true. The separately registered hand target has no disabled flag. SDK already writes disabled to the addTarget return; the old mock returns a detached logical handle. QA813 owns the existing host bridge diagnosis/repair and actual recheck. No geometry shift, forced trigger/hover or mask weakening is authorized. Guard sampling had92frames/no bad but0busyframes; flags alone missed this actual arbitration failure, so they are not complete guard proof.
- **Human gate:** Derrick/Coordinator434 before-after and residual disposition is pending. No human approval is inferred from fresh layout review.

Next executable check is the existing QA813 controller-aim diagnosis. No second reviewer or competing browser is needed. Keep formal fidelity INVALID/INCOMPLETE and functional acceptance open until the applicable missing facts and human gate are resolved.
