# Shared V6 gameplay transition signs

## Approved scope and next check

Coordinator434 confirmed at18:22 that Lead92 owns this slice. Move the approved V6 transition artwork and visual animation into web-ui as the single shared owner. Renderer, HUD and mock consumers must use the public kit source rather than keep duplicate artwork. Bead: `aerobeat-web-ui-zrd`, claimed by Lead92. Existing menu-kit delivery and unrelated acceptance remain under the VR-legibility plan.

Preserve FLOW, BOXING, TURN LEFT, TURN RIGHT and SWITCH STANCE; Derrick's SVG files byte for byte; the V6 pose/timing rules and white, dark-outlined labels without text boxes; Aqua circular, Winter hexagonal and New Year diamond frames. No gameplay scheduling, note placement, calibration, input, release or deployment changes. Do not rebuild/relabel frozen Integration17.

Source truth: renderer `.mixed-engine-renderer` at1fd68545d039653654711e3b92f9d03d545871a3 on origin/review/mixed-engine-cues, including the approved art and fit fixes. Design truth is assembly `.mixed-direction-plan/.plans/mockups/transition-cue-v6.html` at8a155b34 and sibling assets/derrick-v4 SVG files. Renderer consumer/removal is coordinated with C19, session-c19cd218-3f85-4a64-bfcb-ac617b1fc6bc, not edited unilaterally. Layouts813 waits for the producer pin and must not build a duplicate.

## Implementation and ownership

1. Bounded art worker68bce674 moves the native artwork and pure visual pose helpers into menu-kit and exposes canonical themed-frame data/geometry without importing an engine or the renderer. The seven supplied SVG files remain untouched in the approved design source; do not make unused archive copies. The runtime native path strings are transferred exactly from the approved renderer art module. Lead92 owns the public canvas adapter, package exports, kit integration, tests and docs. The existing pure cue model may be shared to preserve its already-tested visual timing contract; no clock or scheduling service is added.
2. Provide a leaf public export for renderer consumption. The existing web-ui root depends on renderer, so the renderer must import this leaf, not the web-ui root, to avoid a runtime import cycle. Coordinate package metadata and deletion/re-export of old renderer art with C19.
3. Expose `drawTransitionSign(g, kind, tSeconds, theme)` with documented dimensions/time semantics for existing canvas plates. Keep the existing phase-based native paint function available for the actual world-space renderer, including its fit fixes. A kit part factory is optional only if it removes real consumer glue; no hidden animation loop.
4. Validate source parity, SVG bytes, five kinds/three themes, representative animation phases, label outline/frame tokens, palette-independent V6 art, disposal and unchanged old menu-kit behavior. Run exact public leaf imports and a genuine public Vite build. Exercise the actual built canvas API in a local browser and retain a real screenshot/result; do not substitute recorder fixtures for browser or consumer evidence.
5. Document the API, ownership and migration; commit/push coherent changes and send the pin to813/C19/467/C4. Consumer uptake and final visual/human acceptance remain their normal integration work.

## UI Fidelity

```yaml
ui_fidelity:
  design_truth:
    repo: /home/derrick/.dsh/projects/aerobeat/.mixed-direction-plan
    files: [.plans/mockups/transition-cue-v6.html, .plans/mockups/assets/derrick-v4/]
    approved: 2026-12-06
    revision: 8a155b34-plus-renderer-fit-fixes-76944ed-29dc9f5
  viewports:
    desktop: {width: 1600, height: 1000}
  states:
    - {state: five-signs-three-theme-frames, tier: structural, mockup: {file: .plans/mockups/transition-cue-v6.html, anchor: '#icon-sheet'}, drive: 'public built canvas API, fixed elapsed times'}
  real_app:
    build: public menu-kit leaf via genuine Vite build and local browser
  human_gate: before whole-feature acceptance
```

Artwork path strings, supplied SVG bytes and declared palette colors are exact contracts. The existing 3D renderer retains native mesh/depth/gamma behavior through canonical shared frame geometry. A canvas plate can use the same front-frame recipe; any projection/depth differences must be recorded as residual deltas, not called pixel-identical. Retain a token parity table, bounded comparison metric/diff artifact and explicit residuals for the built canvas visual check. This is not the previously deferred Home-v2 artifact set and does not create a physical-headset acceptance claim.

## Live acceptance

Owner session92c70166-d9d1-4bfd-bc39-71e66ccde096 owns the native acceptance tracker. Add one meaningful pending shared-transition-sign feature row when the source pin is published; preserve all prior required rows. No duplicate matrix lives in this plan.
