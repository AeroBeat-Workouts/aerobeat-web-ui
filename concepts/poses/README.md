# Avatar equipment and motion review

## Helmet diagnosis

The padded shell dominates the face in the Boxing preview. It should follow the head without swallowing the neck or cutting through the hair. The suggested cause was a second equipment scale during retarget. Reproduced the bulk with both fitted bodies, loaded as textured layers into GhostActor (renderer 89b25ec) and replayed all 360 frames of each recorded XR fixture on SwiftShader. At both Boxing endpoints every prop ratio was 1. Flow hand ratios were approximately 2.9. `ghost-body-render.js:setPropEquipmentScale` compensates hand equipment only; the helmet rides the Head joint at body scale. This rules out a second runtime enlargement in this path.

The fitted art is the first place to change. `tools/fit_gear.py` sizes the shell around the top of the model including hair. Style B uses a deeper shell (.46 vs .34 source depth factor) and a wider one (.35 vs .32). An earlier pass bowed the rear crown by .015 to clear hair. Uniform shrink risks cutting through that hair, especially the bun. Compare against bare heads at identical camera settings, adjust only the shell, and check front, three-quarter and rear clearance before adopting. The guard also puts gloves directly in front of the face; use a separate neutral fit view to isolate the effect. No runtime change or art replacement authorized.

## Fit proposal

Measured rest widths in model units, using vertices with at least 50% Head influence (including hair) and all shell vertices:

|Style|Head|Current shell|Proposed shell|Width over head|
|---|---:|---:|---:|---:|
|A|.366|.482|.419|32% → 15%|
|B|.409|.527|.443|29% → 8%|

Those are outer widths, not interior clearances. Uniform .84 scaling exposed both crowns and Style B’s fringe and chin. Instead, scale around the shell bounds midpoint before skinning: X/Y/Z .87/.92/.95 for A and .84/.90/.87 for B. Offset forward and down, pull the lower lip forward locally, and tuck covered hair. See `render.mjs` for the exact comparison deformation. This approximates a helmet-specific hair shape by moving vertices in the crown, rear and side-lock regions. It is for visual feedback only. For production, fit the liner and covered hair locally, preserve the face, recalculate normals and check intersections in motion. Do not globally shrink the Head bone or change the gameplay equipment scale.

**Tint: yes.** Textured props multiply decoded albedo by per-instance `uBaseColorFactor`; hue rotation needs shader work, and preserving logos or separate emissive accents needs a mask or separate treatment.

## Motion source and reproduction

The two fitted `ghost-{male,female}-meshy-001.glb` files have no animation tracks. The renderer’s layered review page loops two emulated XR recordings. Replay `test/fixtures/ghost-layered/recording-xr-{flow,boxing}.json` in order, including the spring and inferred legs, from song time 140000 to 151966.66667 ms. Show opacity 1 for inspection. The four authored Blender motion tests and alternate recording comparisons are not extra animations in these assets. Neither the old procedural Settings illustration nor any new interpolation is used here.

Run from the canonical UI directory with this branch checked out under `.tmp/avatar-poses`, sibling `.ghosts-renderer` at 89b25ec, `.ghosts-runtime-candidate` at 23f8caac (fitted art in `design/ghosts/evidence/meshy-review-fixes-001`), `aerobeat-web-contracts`, and PlayCanvas 2.21.4 from `aerobeat-web-assembly-menu-integration`. Requires Playwright Chromium and Python Pillow with WebP. Reserve the local browser slot first.

```sh
p=.tmp/avatar-poses/concepts/poses
(flock -n 9 && node "$p/render.mjs") 9<../.browser.lock
python3 "$p/gallery.py"
(flock -n 9 && node "$p/check.mjs") 9<../.browser.lock
```

Open `index.html` by itself. It contains 34 embedded 840×1080 images, displayed no wider than 420 CSS pixels. The comparison captures and raw PNGs remain under `.tmp/pose-output`. This is local renderer evidence, not installed UI or a headset capture.
