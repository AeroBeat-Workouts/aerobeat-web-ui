# Sharper Playlist of the Day covers without a slower Home

Superseded Dec 18 · aerobeat-web-ui-z0vt · #433 · Goal cap: Maximum safe integer

Do not integrate this separate loader. The shared cover loader in aerobeat-web-assembly-9c93t owns the 512 KTX2 Home hero and Latest checks. The original art, framing, overlays, fallback and selection requirements were handed to that owner. The results below describe only the earlier local candidate.

## Goal and diagnosis

Problem: Home enlarges thumbnail art. Observed symptom: 59 of 61 scheduled opener images were reported as 256 square. Reproduce by opening Guest Home with a daily whose original is larger. Expect the larger original without stretching or a delay to input.

Root cause and evidence: assembly api-content.js accepts only cover; app.js resolves that image, home-v2.js passes it as artwork and UI home.js drawPlaylistTile uses coverRect even for the hero. The canvas becomes an uncompressed PlayCanvas texture in runtime.js. No later sampling can recover missing source detail. A second possible limit is the final canvas resolution. Compare image, canvas and texture sizes on the build. Some originals may themselves be small.

Failed approaches: no earlier cover fix identified. The Dec 16 assembly #1561 setup experiment reduced allocations but not uploads; it never reached Home. Remaining uncertainty: Home and Quest timing. Do not infer that PNG decoding caused the stall.

Corrective action and verification: compare identical Guest routes before and after. Confirm only the hero loads larger art, verify compressed upload where supported and exercise image failure. Compare first usable frame, aspect, title, clipping and completion ring. Keep thumbnails on error. No extra release gate or new design.

## Tasks and references

1. Complete: trace image and upload paths. Reference: assembly #1561, theme kit (WebP panorama, KTX2 deferred).
2. Complete: topic plan and linked tickets. The owning session and worker IDs stay in the Bead, not in the public report.
3. Complete: verified both variants and complete mip chains for 61 openers. No enlargement: 46 sources larger than the old thumbnail, 14 equal and one 255 instead of 256. Backend owner confirmed publication alongside unchanged thumbnails. See docs/home-covers.md for preparation.
4. Complete: UI 6c650ea and assembly e8fb8d78 on topic/z0vt-daily-art. Menu API/runtime, product contract, both texture tests and 126 assembly tests passed. The local combined build used the sibling UI instead of the release pin.
5. Complete: Guest desktop, phone and immersive WebXR emulator (IWER) comparisons on the same game and SDK base. All six before/after PNGs verified on Cookie. Tracker: z0vt-local-1, keys bake, desktop, phone, xr and load. Owner recorded in the Bead.
6. Complete: independent review of screenshots and traces found no actionable differences. Usage documented in docs/home-covers.md. Temporary capture staging removed.

## Local results and limits

The J-Pop Energy Mix cover showed clearer lettering and linework. Crop, corners, title and navigation matched, including the existing phone crop. Mean RGB differences with the hero masked were 0.180% desktop, 0.026% phone and 0.346% IWER.

Only the hero requested KTX2. Chromium uploaded ten compressed ASTC levels from 630 square to 1 square after Home became usable. Preview worked during a six-second delay. Blocking KTX2 exercised WebP; blocking both left the thumbnail. Switching cards released the old texture.

Desktop Home entry to live took 206 ms before and 207 ms after; phone took 109 and 117 ms. These are single observations, not a speed benchmark or evidence of a PNG bottleneck. No physical Quest, installed release, completed-playlist ring or native non-ASTC device was tested.
