# 291 Between READY — header position-label diagnostic

**Answer:** "Song N of 20 · Morning Mix" is **not pre-truncated, not painted by a different painter and not clipped.** The shared kit drew the complete host string in one line, fully inside the part. It is only **hard to read in the 1280×800 desktop VR mirror**: about 9.5 px per em, with lowercase only 5 px tall, in mutedText at 5.75:1 contrast on the panel. The "Song 2 of 20" in the archived 6c02f521 image is the same thing; the number changes per load (see the last section).

## Source of each fact

**No new run.** The fid1210 run had already finished, so no hooks were added. Every value below comes from one of three places:
- (a) what fid1210 itself recorded on the same page load as its screenshot (`live/out/shots/291-*.json` canvas `fillText` records, and the PNGs);
- (b) the exact bundle served (`index-C4bEzVYX.js`) and its kit source (`aerobeat-web-ui` `src/screens/menu/between.js`, kit d06489f4);
- (c) pixel measurement of the fid1210 original PNGs.

| Question | Finding | Source |
|---|---|---|
| Host `positionLabel` string | The host builds `` `Song ${Q.song+1} of ${playlist.songs.length} · ${playlist.name}` ``. For 291 VR it drew **"Song 4 of 20 · Morning Mix"**; the repeat drew "Song 3 of 20 · Morning Mix". | (b) host `aZ()` model in the bundle; (a) `fillText` record |
| Pre-truncated? | **No.** The drawn text is the whole string, with no "…". The kit paints each line through `T()` without `max`, so `T()` cannot ellipsize. The label is laid out by the kit's `lines()`, which wraps rather than truncates, and only **one** line was drawn. So the full string fitted the allowed width `inner − 2·INK − headingW − 30`. | (a) + (b) |
| Painter | **The shared kit Between presenter** (`aerobeat-web-ui/src/screens/menu/between.js` `createBetweenScreen`, bundled as `DY`). The host route `between → oZ() → LY(e, DY, {model: aZ(), …})` runs when the page is the Home v2 review and `Q.between.phase` is set. The part key `between-header` appears **exactly once** in the bundle, inside that presenter. The legacy `DX()` painter does not create it; it uses between-panel/stats-/between-next. | (b) |
| Font string / fill | VR: `32px "Aqua Sans"`, fill `#b4c5cf` (mutedText), alpha 1, design size 32. That is the kit "secondary" role `round((BODY 38 + TEXT_MIN 25)/2) = 32`, above the VR minimum of 25. Flat: `21px "Aqua Sans"` (DESKTOP: round((24+18)/2) = 21). The heading is `bold 40px` in VR (H3) and `bold 28px` flat. | (a) |
| Right ink bound vs part/panel | Kit geometry: the label is right-aligned at `x = inner − INK` (INK = 20), and the part width is `inner = panelW − 2·PAD` (PAD = 25). So the label's right edge is designed to sit **20 design px inside the part and 45 inside the panel**. Measured in the VR PNG: card x 514–779 (266 px); label ink x 656–765 (110 px wide); right ink **14 px inside the card edge**. Expected at the mirror scale of about 0.295 px per design px (panelW 900): 45 × 0.295 ≈ 13.3 px, and text width 382 design px × 0.295 ≈ 113 px. Both match, so the whole string is inside the part. Flat: card 192–1407, label ink 1010–1345, 62 px inside the card edge. | (b) + (c); the exact VR `kit.layout.centre.w` was not recorded, so panelW is derived from the measurements |
| Clipped? | **No.** `between.js` only clips the progress track and the scroll viewport. The header sits at the top of the viewport. The overlap check on the same load found no findings, and the legibility lint found no text below the minimum. | (a) + (b) |
| Readability in the mirror | In VR the label lowercase is **5 px tall** in the 1280×800 mirror (ink rows y 285–289); the em is about 9.5 px. Flat measures 28 px tall. Contrast of mutedText `#b4c5cf` on panelFill `#0b4566` is **5.75:1**. In the mirror the label is legible only when zoomed; at native size it blurs (see the crops). How it reads in the headset is not shown by the mirror. | (c) |

## Saved crops

All crops are in this folder:
- `291-vr-header-crop-orig.png` — the original fid1210 PNG, 1:1, region x 500–800, y 262–305
- `291-vr-header-crop-x4.png` — the same region ×4, nearest-neighbour
- `291-flat-header-crop-orig.png` — the original flat PNG header, 1:1
- `291-archived-6c02f521-vr-header-crop.png` and `-x4.png` — the archived 6c02f521 JPG at the same region ("Song 2 of 20")

## Why the number changes

The Between fixture `__mlBetweenV2({phase:'ready'})` keeps the running playlist index `Q.song`. The same page load runs several states before 291, and the repeat starts differently, so the drawn label was "Song 2" (archived), "Song 4" (fid1210 pass 1) and "Song 3" (fid1210 repeat). This is the same non-deterministic-fixture capture issue that is already recorded in index.md. It is not a truncation.
