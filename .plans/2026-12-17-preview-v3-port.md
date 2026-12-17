# Preview v3: isolated SDK and Demo port

Status: approved bounded assignment from Coordinator bb75, December 17, 2026.
Owner: session-06f3d9d1-7928-4bf7-9598-040351850733.
Bead: aerobeat-web-ui-hqvv (GitHub #207). Design: aerobeat-web-ui-s1d (closed history).

## Current decision
Port only Preview v3 onto published SDK 90147e318dbeeb3567bfa0e9a159f78348755600 in this SD worktree. Do not merge diverged shared main. Step 1 exposes AeroBeat chart choices only. BeatSaver original selection is deferred to e5a4's server. Preserve existing Share/Report behavior; no new changes there. Integration467 owns game binding and publication. No main push without joint readiness.

Next passing check: full scripts/validate-menu-kit-api.js on the isolated port, then actual Preview at 1600×1000 and 390×844. One fresh review, then paired Latest guest IWER and phone captures through 467's queue. Local browser admission must be coordinated; do not compete for Pico's single browser.

Dependencies: supported hqvv transfer requested from current holder92; Demo base menu-layouts8d16f7e0 and Preview reference f9d66e10; 467's paired build and publication queue. Historical accessibility/Ghost acceptance remains open and on standby, separate from this lane.

## Goal and scope
Deliver the approved Scoreboard/Settings panels, combined Difficulty/Chart picker, two-column modifiers and song editor through real SDK consumers. Keep atomic host publication: setChoice(difficulty,provider,part,input), setSongChoice(songId,difficulty,provider,part,input). No optimistic domain updates or invented scores. Retain normal native eligibility, lifetime, guards and host truth.

## References
- Approved design: UI review/preview-progress-design-v3/index.html and original image assets, revision3, approved December16.
- Product source: UI739d239d3114a9ac5e521699d4dc0739287a53e8.
- Validator source: UI6d475c50563e72369f4d023763b4d68b93ee3974.
- Existing declaration: canonical UI .plans/2026-12-08-shared-menu-screens.md lines382–400.
- Demo reference f9d66e10; target menu-layouts8d16f7e0.

## UI Fidelity
```yaml
ui_fidelity:
  design_truth:
    repo: aerobeat-web-ui
    files: [review/preview-progress-design-v3/index.html, review/preview-progress-design-v3/*.webp]
    approved: 2026-12-16
    revision: 3
  viewports: {desktop: {width: 1600, height: 1000}, mobile: {width: 390, height: 844}}
  states:
    - {state: Personal empty and complete, tier: exact, drive: open playlist Scoreboard}
    - {state: Settings and modifiers, tier: exact, drive: scroll Settings}
    - {state: Playlist and song difficulty, tier: exact, drive: open AeroBeat picker and scroll song editor}
  real_app: {build: shared SDK in Demo and game via 467}
  human_gate: none
```
Approved scope delta from bb75 December17: AeroBeat choices only in step1; BeatSaver selection/hover is deferred, not silently credited. Preserve exact-tier requirements for remaining states. Fidelity verdict requires token table, original reference and actual images, diff/composite, metric and residual list. Existing functional checks remain separate; missing artifacts mean incomplete fidelity, not a pass.

Live acceptance remains owned by this session's acceptance_tracker. Add Preview-specific semantic rows without replacing the eleven historical accessibility/Ghost rows. References and evidence levels remain separate.

## Tasks
1. In progress: recover references, transfer hqvv, link design/delivery IDs and GitHub, checkpoint this plan before product changes.
2. Pending: port only Preview SDK pieces and relevant validator migration; independently port Preview Demo binding. Explicit file ownership for workers.
3. Pending: full validator, actual both-width local checks, required fidelity evidence and one fresh review. No unrelated gate weakening; diagnose any observed failure.
4. Pending: provide SDK/Demo commits and contract to467; paired Latest guest IWER and phone evidence, both Latest surfaces athlete-used. No public push before joint readiness.
5. Pending: update affected API documentation and Bead/GitHub, commit/push owned branch, record remaining gaps and exact resume point. Close only supported completed scope.

## Gate review and simplicity
Keep requested full validator, both-width product check and one review. Reuse existing native renderer, Demo and runners; no new matching framework or broad audit. Documentation covers the changed picker contract and AeroBeat-only scope. Source-green is not installed acceptance.

## Execution notes
10:13 AM ET: created clean SD branch review/06f3-preview-v3 at90147e31. Shared local UI main is dirty and diverged; untouched. hqvv reassignment refused because92 holds it; requested supported holder transfer, no force. s1d is closed design history and is not reopened. Goal continuation limit: Maximum safe integer.
