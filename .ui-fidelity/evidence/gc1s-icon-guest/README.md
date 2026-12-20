# #412 — Guest Icon on Latest, Dec 20

Structural revision 1: same hierarchy and available actions across 12 pairs. Not exact visual parity. Independent review found no missing or clipped tiles. Guest only; no signed entitlement, native touch, reload or XR claim.

Spark-D Chromium, DPR 1, 1600×1000 and 390×844 mouse. Demo `0d94ec27` (`index-DUke25gy.js`) versus Game `71e54cec` (`integration-BC4fhnwo.js`), both UI `e3f410e3`. Before/after builds matched. Original captures, composites, snapshots, `guest412.mjs`, `run.log` and `pair412.py` are in `/home/derrick/.dsh/projects/aerobeat/.review/ui92-410/icons412/integrated/`. The launcher job handle was lost; exit status unknown. Recovered the original remote output with matching runner hashes, verified file checksums and all 24 same-load checkpoints without another run.

All four journeys used Settings → Icon. Classics showed six available and four inactive Premium tiles. Nature showed two available tiles. All four medals were inactive. Tide showed three available and three inactive tiles. The second Tide tile gained its selection mark immediately and retained it after returning through Settings. Lock checks used disabled state and target eligibility, not clicks. Avatar shortcut evidence is from an earlier run.

## Residuals

`measurements.json` lists paths, region percentages and token comparisons. Logical dimensions ±1, Aqua Sans and exact dominant opaque RGB: 1,417/1,420 matched. No missing or extra mapped keys.

- Below tier, initial state: Demo Cat versus Game Wave. First tile RGB fails on desktop Classics (#ffd978 versus #2ec9cf) and both Tide locks (#082341 versus #ffd978). Phone Classics also shows different selection despite matching dominant color. Chosen and reopened states agree.
- Below tier, supplied data: medal labels 1/10/7/25 versus 1/5/WV/MM and first medal gold versus gray. Desktop profile statistics show zero versus unknown. No inference about signed awards.
- Below tier, framing (`d6hg`): world, projection, build strip and pointer differ. Changed pixels 39.464–51.739% with dynamic top bar masked. Advisory only. No revised golden.
