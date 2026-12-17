# Sharper Playlist of the Day covers without a slower Home

In progress · aerobeat-web-ui-z0vt · #433 · Goal cap: Maximum safe integer

Decision: load the larger image only for the big Home card after the thumbnail is usable. Preserve the approved layout, clipping, title and completion ring. Next check: compare the current playlist openers with the baked images. The UI Lead owns this candidate; backend owns production writes. Release approval is separate. Topic branches only.

## Goal and diagnosis

Problem: Home enlarges thumbnail art. Observed symptom: 59 of 61 scheduled opener images were reported as 256 square. Reproduce by opening Guest Home with a daily whose original is larger. Expect the larger original without stretching or a delay to input.

Root cause and evidence: assembly api-content.js accepts only cover; app.js resolves that image, home-v2.js passes it as artwork and UI home.js drawPlaylistTile uses coverRect even for the hero. The canvas becomes an uncompressed PlayCanvas texture in runtime.js. No later sampling can recover missing source detail. A second possible limit is the final canvas resolution. Compare image, canvas and texture sizes on the build. Some originals may themselves be small.

Failed approaches: no earlier cover fix identified. The Dec 16 assembly #1561 setup experiment reduced allocations but not uploads; it never reached Home. Remaining uncertainty: Home and Quest timing. Do not infer that PNG decoding caused the stall.

Corrective action and verification: compare identical Guest routes before and after. Confirm only the hero loads larger art, verify compressed upload where supported and exercise image failure. Compare first usable frame, aspect, title, clipping and completion ring. Keep thumbnails on error. No extra release gate or new design.

## Tasks and references

1. Complete: trace image and upload paths. Reference: assembly #1561, theme kit (WebP panorama, KTX2 deferred).
2. In progress: checkpoint topic plan and linked tickets. The owning session and worker IDs stay in the Bead, not in the public report.
3. Bake original opening-song WebP and KTX2 on Spark CPU, cap 1024, no enlargement. Hand off dimensions, checksums and identities. Encoder worker verified running: prepare and test an isolated ARM64 encoder only.
4. Update the shared Home presenter and game integration. Use the thumbnail until the replacement is ready. Never retrieve ZIPs from Home.
5. Local build, tests and Guest captures against the same game and SDK base. Acceptance tracker keys: bake (nonvisual), desktop, phone, xr (IWER), load (functional). Compare approved-baseline and before captures, allowing only the intended artwork detail change. Transfer real PNGs to Cookie. No Latest changes.
6. Fresh review, document usage and results, push topic commits and verify upstream. Installed checks await separate approval.
