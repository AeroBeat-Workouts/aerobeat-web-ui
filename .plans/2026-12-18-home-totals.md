# Home progress tiles — aerobeat-web-ui-fg2h (#277)

UI presenter slice under Assembly `.plans/2026-12-17-home-left-panel.md`. The Dec 18 assignment supersedes the earlier hold on totals. Keep the existing goal and editor action. Move the week above Level and Points. Show only supplied lifetime totals, with the calorie explanation on hover. Document the model in README and check native part updates with `node scripts/validate-menu-kit-api.js`. The parent owns Game data, browser comparisons and publication.

Source results: Home model, hover and update checks passed for desktop, mobile and VR, including null-to-number selection, zero, independent hiding, and large totals. The full validator stops later on the same unrelated HUD redraw mismatch as before this patch (`hud-center-video` plus `hud-song`). No browser or installed acceptance claimed.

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
