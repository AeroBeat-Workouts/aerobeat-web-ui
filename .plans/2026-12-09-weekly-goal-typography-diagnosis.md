# Weekly Goal day-cell typography diagnosis

Written before product edits on Dec9 2026. Baseline published producer: 0ae0d1363199ac3d0bf8f1748dfbfebedc154d4b. Scope is the Weekly Goal leaf and its existing native regression cases, not a global profile change.

## Observed and expected

813 reported critic-R2 states140/141: the day number and day/days caption remain small in VR after adoption. Parent directly inspected `140-home-v2-weekly-settings-vr.jpg` in the existing critic-r2 shots folder. Its seven choice cells have small number/caption ink relative to Save. This historical image is not a current producer capture or a computed-font measurement.

813 supplied the approved host correction: number starts at H2 and steps down only if needed to fit the cell; secondary caption is round((BODY + TEXT_MIN)/2). Expected normal roles are VR45/32, desktop caption21 and phone caption25. Cell height must accommodate both. Actual host build/captures and physical review remain necessary.

## Execution path and root cause

`createWeeklyGoalScreen` reads live kit metrics and computes seven desktop/VR columns or four mobile columns. Every native day cell uses the authored common painter. Current lines83/85 explicitly paint the number at BODY and the secondary caption at TEXT_MIN. That leaf choice survives host migration, independent of selected-day data. In VR it requests38/25 rather than the approved45/32 roles.

The current host file is now an adapter importing this producer. It cannot retain its previous local typography fix without duplicating the layout. The owning producer must carry the approved change. The source still meets the25px minimum, so this is a role-size correction, not evidence of a broken profile floor, lit material, wrong account state or missing font service.

## Alternatives and previous attempts

1. Repeated explicit small roles in the leaf: demonstrated by current source and813's adopted-route report.
2. Old local captures/current served build mismatch: remains possible for the image; normal owner capture is required after intake. It does not remove the repeated source choice.
3. World lighting, wrong profile or unready font: not demonstrated here. Earlier VR diagnosis found compliant live floors and bound unlit materials; do not reopen it speculatively.
4. Host-supplied day values or local persistence: unrelated. Choices, labels and callbacks retain their current meanings.

No prior fix for this bounded typography issue was attempted. Do not describe successful extraction or unrelated corrections as failed attempts.

## Smallest proposed correction and reproduction

Open either normal Weekly Goal Settings or signup route with VR metrics. Inspect the native day-cell painter and settled labels. Compute the secondary size from the two live roles. Start the number at H2 and reduce only while its measured width exceeds W-12, never below TEXT_MIN. Increase cell height only when required by the two roles plus the existing internal padding. Keep all coordinates relative to the cell, native target size/gaps, selected check, arbitrary host selection/readiness, action inputs, Save/Back guards and staged/scoped lifetime unchanged. Do not change any global token or add a helper/API.

## Verification and remaining boundary

Immediately exercise the genuine affected public screens entry after the leaf edit. Extend the existing native Weekly Goal cases in the next single focused QA pass: measure requested number/caption sizes and full ink bounds across desktop/mobile/VR, selected/unselected cells, all seven choices, retained targets/publication, host guards and cleanup. Keep the existing suite. No duplicate proof runner or extra audit is warranted.

Current normal host intake/build, same-state candidate/token/diff/metric/residual artifacts and headset/physical acceptance remain unknown. Source/native checks cannot close those outcomes.

## Debugging record

Problem: Weekly Goal day-cell typography did not carry the approved host role correction into the shared producer.
Root cause: explicit BODY/TEXT_MIN at the leaf's number/caption calls.
Evidence: current weekly-goal.js geometry/painter, original140 VR image,813 direct report and exact role formula.
Failed approaches: none.
Proposed correction: H2 number with measured width fallback; derived secondary role and sufficient cell height.
Next check: genuine public build, then focused cases inside the existing native suite and normal813 candidate captures.
