# Shared V6 gameplay transition signs

## Approved scope and next check

**Producer complete:** final source/QA `e4f9bcb2c2887aa76c14c3a10b8b9158eee5640e`, tree `81d5cd5cca22ffbce6b29d639142eb4a36fc95a4`, pushed18:48; Bead `aerobeat-web-ui-zrd` closed. It supersedes initial source30b01bc and fixes the demonstrated consumer type-export failure. Public art/model remain byte-identical to approved renderer source. Existing kit/JSDoc/import/diff/public build checks pass, as do37 native checks,30 actual built-browser comparisons at0% native-ink difference,194 token checks and47 behavior checks. Lead reran the commands and actual renderer type check and opened the full-sign/reference/actual/diff images.

**Renderer consumer ready:** C19 published `edadb1df274d3c2b4590fb0a9501ec1118ed6ea9`, tree `3b2e8dd8024cc35acf5c5fd9e49f2c13080a30ec`, on `origin/review/014-shared-transition-signs-c19`. Lead verified commit/tree and the remote branch at18:54. C19 reports all18 renderer checks,1515 pose cases,3792 frame vertices, normal offline install and a genuine renderer Vite bundle passed. Its four shared transition modules have no root runtime cycle. Old modules are compatibility exports and shared-geometry upload adapters, not duplicate art/model/frame implementations. Existing3D placement/depth remains unchanged. C19 delivered the packet to467/C4.

**Next acceptance check:**467 exercises the renderer packet in actual Root/HUD;813 adopts the shared draw API in the approved mock. Review their real screenshots/results and normal human disposition. Keep the native acceptance row pending until its actual-consumer requirements are met. Local component/renderer build results are not installed/headset acceptance. No new producer code is currently required.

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

## Coverage inventory

- **visual-anchor:** actual built15-sign sheet at1600×1000 and30 fixed native-ink comparisons against original V6 `window.drawSign`:0% difference at every region,194 exact-token checks. Files `.tmp/transition-signs-zrd/full-sign-sheet.png`, `native-reference.png`, `native-actual.png`, `native-diff.png`, `native-composite.png` and `browser-results.json` (per-token parity table, per-region metrics, residuals). Lead opened the full sheet and separate reference/actual/diff. Composite exceeds the image tool's8192px-side limit; separate sheets are viewable. No approved golden is inferred.
- **rule-covered:**37 repeatable native checks cover exact paths/model/labels/palettes, canonical mesh positions/linear colors via actual original `pc.Color.linear`,120 native ink/pose cases and the public wrapper. Supplied SVG files remain untouched in design truth. Original worker also ran1515 approved model comparisons. Dedicated commands require the pinned source/mock and are not new gates on unrelated UI checks.
- **interaction-covered:**47 real built-browser behavior checks include caller-owned pause/seek/restart, motion, looping and one-shot hold, custom timing, stance direction, caller graphics-state restoration and all15 framed signs with exact field colors. No new input targets or hidden clock. Browser and original-reference page have no errors.
- **explicit gap:** actual renderer/HUD/mock uptake, world depth/camera composition, human acceptance and physical-headset readability. C19/813/467 own normal consumer intake. Flat front-frame projection is intentionally not a pixel-identical 3D view.

## Consumer type-export regression,18:42

- **Exact observed failure:** C19's actual renderer `check:types` reports `transition-signs.js(9,1) TS2308: transition-cue-model.js already exported TransitionCueTheme`. Lead reproduced exit2 by running the same TypeScript options directly against the public leaf with the existing renderer compiler.
- **Expected behavior:** renderer imports the public leaf without type ambiguity; no check is weakened.
- **Execution path:** renderer imports shared leaf → leaf star-exports pure cue model and frame module → both modules expose a JSDoc typedef called `TransitionCueTheme` → TypeScript rejects the ambiguous export.
- **Most likely root cause:** the frame module's local type alias becomes an exported JS/JSDoc name under star export. The original model already owns that type; the public frame surface needs only its two functions.
- **Alternative hypotheses:** metadata cycle is contradicted by C19's successful ordinary offline install/runtime import and the isolated leaf reproduction. Runtime canvas behavior cannot cause this compile-time error. No prior attempted fix exists.
- **Verification result:** explicit frame function exports fixed the collision. Lead's focused leaf compiler and actual `.mixed-engine-renderer` `npm run check:types` both passed18:44 with C19's real adapter/install. A first parent command used the wrong relative source path (TS6053); corrected the command, not product code. Runtime exports/art remain unchanged. C19 retains ownership of the rest of the consumer build.
- **Minimal reproduction:** run renderer's installed `tsc --noEmit --allowJs --checkJs --skipLibCheck --target ES2022 --module NodeNext --moduleResolution NodeNext --lib ES2022,DOM src/menu-kit/transition-signs.js` from web-ui.
- **Proposed verification:** this focused compile must pass after removing only the ambiguous frame star-export; then actual renderer `check:types` and the public build must pass.
- **Recommended fix:** explicitly re-export `transitionFrameLayers` and `transitionSignFrameGeometry`, retaining the model-owned type and all runtime functions.
- **Debugging record:** Problem=public type ambiguity; symptom=TS2308/exit2; cause=duplicate typedef via star exports; evidence=consumer and isolated leaf compile; failed approaches=none; corrective action=explicit frame function exports; verification=focused tsc + C19 consumer; remaining uncertainty=actual renderer rerun.

## Live acceptance

Owner session92c70166-d9d1-4bfd-bc39-71e66ccde096 owns native row `menu-shared-v6-transition-signs`, pending actual consumer/human acceptance after source and local-build QA. Query the native tracker for its current revision/evidence. All32 prior required rows and evidence are retained. No duplicate matrix lives in this plan.
