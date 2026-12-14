# Playing and Preview · six changes for review

Serve this folder over local HTTP (for example `python3 -m http.server 8765 --bind 127.0.0.1`) and open `/review-index.html`. The two live pages use browser modules; opening them directly from disk can block the scripts. The links open interactive builds, not image viewers. The small JPGs underneath are unedited backups. The additional Free captures check the locked video setting.

## Compare

1. VR Pause faces forward like score and song. Keep that orientation for comparison rather than turning all three panels inward.
2. The difficulty word and dots center together. The video sample uses Expert+ with five dots.
3. Cover art stays square. The loop uses 16:9 video within the same area, so the song details stay put.
4. Selected Flow and Boxing use the gameplay sign animation without its caption. Other modes show the resting art.
5. Mix is centered in its own button.
6. Modifiers use the same bottom fade as the playlist. The flat capture shows a partial row; the VR capture fits the last visible row.

## Reproduce

Start from the corrected candidate `a9a84b3` in this repository: use the parent and follow-up patch pairs on SDK `536de25` and menu-layouts host `59f83f10`, in that order. Work in disposable copies. Apply this folder’s `host.patch` to the host for **both** versions to add the same four sample links. Copy `live/sample.webm` to `design/menu-layouts/sample.webm`. It is a 640×360 VP8 loop made from the Aqua preview, not workout footage. Build with `AEROBEAT_WEB_UI_ROOT` pointing at the SDK copy and `node design/menu-layouts/build.mjs`. Save that build as Before. Apply this folder’s `ui.patch` to the SDK copy and build again for After. Keep each build’s assets alongside its HTML. No change to the game or the production SDK is included in this review.

Both incremental patches applied and reproduced the candidate sources exactly. Playwright opened 8 live routes and 16 full-size images. Both video routes advanced. The selected Flow and Boxing canvases each showed 8 distinct frames in 12 samples. The sample runner captured desktop and simulated VR without page errors. The tiny waveform next to the song provider appears in the fixture JPGs but not the live Preview sample. This review does not establish headset readability, Latest acceptance or approval to ship.
