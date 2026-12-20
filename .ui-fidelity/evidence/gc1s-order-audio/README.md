# Guest Settings order and Audio — #410–411

Dec 19, Spark-D, Latest Demo `b16e1fa9` (`index-u6HFusBz.js`) as reference and Latest Game `2a7a7a9a` (`integration-DMm58crh.js`) as actual. Both loaded shared UI `a2310391`. Structural comparison under the Dec 8 shared menu plan. Guest browser, desktop 1600×1000 and phone 390×844 at DPR 1. No signed-in paging or physical phone verdict.

Evidence root on Pico: `/home/derrick/.dsh/projects/aerobeat/.review/ui92-410/`. Use `run.log` for Game and `demo/run.log` for Demo. Ignore the earlier failed Demo stamp lookup in the Game log. `guest.mjs` checks the manifest and loaded script, settles CSS and fonts, and records menu geometry from the same load as each capture. `pair.py` compares those observations. `measurements.json` indexes originals, Demo | Game | diff composites and committed differences. Changed pixels count any RGB change outside the Guest account rectangle, not a perceptual score. Header utilities remain visible. Regions are horizontal quarters.

All six pairs have the same control keys. Every measured logical position and size agrees within one pixel. Aqua Sans loaded on both; the sampled dominant opaque colors match exactly where recorded (Settings panel, Audio entry and selected navigation). Font availability is not a glyph or fallback check. No color claim for unsampled controls.

- Settings: ten entries alphabetically by row on desktop and in one phone list. More: alphabetical within Legal and Your data on desktop and across the phone list, including disabled data actions. Guest has no second page.
- Header speaker, not Back or Settings, opened Audio. Changed both channels, returned through Settings, opened Audio and checked both displayed values against their changed canvases. Both restored to their original displays after reversing the steps in all four runs. This does not test audible gain or reloading.

## Residuals

- Below structural tier (`d6hg`): different projection scale, shell build strip position/text, animated water, sky and floating objects, and Demo pointer ring. CSS animation suppression does not freeze the 3D scene. Nonzero differences span all four bands. Root, More and reopened Audio respectively: desktop 62.696%, 43.315%, 61.807%; phone 47.126%, 38.532%, 37.505%.
- Expected data: reopened Demo displays 9/7, Game 6/6. Each retained its own adjustments. These values are not masked.
- Separate functional failure: Game Legal actions leave Latest (#415, Game `bludz`); the navigation attempts were aborted. Matching More layout does not establish destination correctness.
