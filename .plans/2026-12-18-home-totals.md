# Home progress tiles — aerobeat-web-ui-fg2h (#277)

Owner session-1916e207-b959-47b5-9d19-a0b68fb43901 · Maximum safe integer rounds. Acceptance tracker: workout, guest, account, editor, right, dash, signed, totals, served, phone, phone-served.

1. Complete locally: 5xrbr #1929 Guest panels and centered dash handed to 467. Signed reload pending.
2. In progress: fg2h #277. Game 1d93c021 plus UI 538d9dbb and local pick-order fix passed 52 tests and desktop/phone Guest. Parent panel took the first hit before Calories. Register children first. Native wrist and mouse now show the tooltip, but review found a sliver of TIME visible underneath. Matching tooltip height to the tile cleared that sliver. The rebuilt desktop Game passed mouse enter and exit assertions. Fresh reviewer f84d8a61 confirmed the restored TIME value and no stray pixels. Handed d4623464 to 467.
3. In progress: aerobeat-web-ui-gohz #442. On phones only, enlarge daily cover toward square, keep title below and move roulette toward panel bottom. Check real 512px covers, edge cards, arrows and navigation in populated Guest. The mobile profile now stacks a full-width cover, title and horizontal strip. Its vertical position uses the actual thumbnail height. Other profiles retain the previous dimensions: regrouping the subtraction changed desktop capacity rounding, so preserve the original arithmetic. Home geometry, captions, gestures, wrap and removal passed the validator before the known unrelated HUD failure. Next: compare on the isolated shared loader build, then hand off separately.
4. In progress: 467 reports #1929 and #277 served on Game 65a02659 and demo 9371326b, UI 2bcbd1dd. Guest checks queued behind the Spark-D browser lock. Signed checks remain with 467. No deployment or account use here.
5. Pending: finalize documentation, close verified owned tickets and push changes.

UI presenter slice under Assembly `.plans/2026-12-17-home-left-panel.md`. The Dec 18 assignment supersedes the earlier hold on totals. Keep the existing goal and editor action. Move the week above Level and Points. Show only supplied lifetime totals, with the calorie explanation on hover. Document the model in README and check native part updates with `node scripts/validate-menu-kit-api.js`. The parent owns Game data, browser comparisons and publication.

Source results: Home model, hover and update checks passed for desktop, mobile and VR, including null-to-number selection, zero, independent hiding, and large totals. The full validator stops later on the same unrelated HUD redraw mismatch as before this patch (`hud-center-video` plus `hud-song`). No browser or installed acceptance claimed.

## Local Game comparison

Game 1d93c021 + UI home.js blob 684c860. Pico evidence in /tmp/home-b1916/exit. Desktop fixture at the presentation boundary, not installed data. Resize reference crops to actual size with Lanczos. Mean absolute RGB difference divided by 255 per channel:

| Token | Reference | Game |
|---|---|---|
| Ring and week | 0 of 3, Mon–Sun above tiles | Same |
| First row | Level and Points 0 | Same |
| Second row | 12,480 calories, 1,560 min | Same; minutes slightly larger |
| Hover | Estimated calories burned | Same copy and gold outline; taller to hide underlying digits |
| Exit | Original grid | Mouse exit restored grid |

Panel 1.04% (panel-diff.png), tooltip 3.11% (hover-diff.png), both below 5%. Crops: panel 17,120–277,585 vs 46,44–745,1306; tooltip 154,482–413,562 vs 447,1105–1147,1241. The tooltip comparison measures appearance, not its height. No change to the shared tooltip component.

## Native selection check

Problem: selecting newly supplied Calories must open My Goal.
Observed symptom: `assert.ok(goalCalls.at(-1)?.[0] === stats && goalCalls.at(-1)[1] === 'ray')` failed after the tooltip appeared.
Root cause: mounting without totals disables the hidden target. Redraw changes `hidden` but `setRendered` only syncs when render mute changes, leaving selection disabled.
Evidence: kit.js lines 616–623, 639 and 789–792. A missing action is less likely: the same callback works on the parent panel.
Failed approaches: a frame tick alone did not release the mute.
Corrective action: sync target eligibility on tile visibility changes.
Verification test: mount without totals, publish both, assert enabled and select by ray; clear calories and check disabled.
Related files/components: home.js, kit.js and validate-menu-kit-api.js.
Remaining uncertainty: integrated pointer and XR picking require the parent build.

## UI Fidelity
```yaml
ui_fidelity:
  design_truth:
    repo: aerobeat-web-ui
    files: [review/home-calories-total-v2/index.html, review/home-calories-total-v2/panel.png, review/home-calories-total-v2/hover.png]
    revision: 2
  states:
    - {state: Home progress, tier: structural, drive: Open Home with both lifetime totals}
    - {state: Calories explanation, tier: structural, drive: Hover CALORIES}
```
