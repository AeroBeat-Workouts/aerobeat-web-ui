# Theme materials on real menu panels

## Decision and ownership

Approved bounded slice: Derrick December5 16:00/16:12 via Coordinator434. Integration467 explicitly handed Lead92 the clean producer `31ce1c3e769b39791ee84e6a7bcdf1284accd1de` at16:25. Bead: `aerobeat-web-ui-9kh`, claimed. Layouts813 owns Settings layout; Integration owns application wiring, real entitlements, world loading and the single actual flat/IWER browser check.

Implement the existing R3 looks on the actual shared canvas/PlayCanvas panels. No new application, camera, scene, background, static Home fixture, render loop or account/authentication logic. Root/game/default component exports, dependencies, locks, other kit modules, cover scrim, footer contents and frozen arrows stay unchanged. No commit/push until Integration's quick review.

## Steps

1. DONE (source) — Port only R3 tokens, static rim painting and frame shader from assembly `4dcce9ba9275c6d96d306180c92384c0377efa64`. A bounded coder owns new `theme-materials.js`; Lead owns `themes.js` and minimal kit/palette/index hooks.
2. DONE (source) — Live `setTheme(id,{border})` redraws current and persistent parts. `themeList()` returns canonical base IDs plus distinct descriptive admin-only variants. Preview URLs come from the real host registry; absent previews remain null. Caller filters genuine entitlement policy; metadata is not authorization.
3. DONE (source) — Native per-part dimensions include760×650,360×650,760×102/124 and600-wide. Ten-pixel rim and18/8 radii; existing content/layout/targets do not move. Face texture is painted once per redraw; time updates uniforms only. Host supplies Pause/reduced-motion truth and live sky texture. Cleanup remains kit-owned.
4. DONE (implementation; runtime check handed off) — Existing API regression checks extended; API/JSDoc/import-boundary/diff checks PASS. In-memory Vite build PASS (12 modules,1output). Coder7fde and focused QA6f028 finished; Lead reran affected API/JSDoc/build successfully16:49. README documents API/real host bindings. Integration independently read the source, ran API/diff checks, confirmed the corrected CTA pairing and gave normal commit/push GO16:51. This plan is an intentional eighth owned path. Close9kh as implementation-only after clean upstream verification; Integration owns actual Home flat/VR, real preview/world registration, callback wiring and genuine admin policy across list/save/resolve. No local browser or independent renderer. Native runtime rows stay pending until actual evidence arrives.

### Source checkpoint, December5 16:45

Eight owned paths only: two new source files, kit/palette/index, existing API test, README and this plan. Native slab/targets/content plane unchanged, explicitly confirmed with813. Unit recorders exercise13choices×5part sizes and motion/resource lifecycle, not rasterization. Static painter's fixed-zero-time local state was noted as an optional simplification and accepted unchanged for direct R3 source fidelity; it runs only on redraw, so there is no demonstrated performance or behavior defect. No new cleanup gate or renderer.

The native tracker has13/19 required rows passing: the original17 retain13pass; both new actual-menu rows remain pending. Actual callback/environment wiring, genuine account filtering, screenshots and flat/IWER material checks belong to Integration and are not supplied by the synthetic unit fixture.

### Focused diagnosis: preserve existing CTA colours (16:48)

- **Observed failure:** source reproduction selecting Aero bevel with the light palette yields CTA fill `#00687F`, ink `#0B4566`, contrast1.597493:1. Existing native CTA colours yield7.508897:1. No rasterized failure is claimed.
- **Expected:** the material-only port must not introduce unreadable controls or change unrelated CTA semantics.
- **Execution path:** setTheme → palette theme listener → setPalette maps theme accent onto CTA fill → onboarding-shell lines90–91 draws the fill with unchanged ctaText; line210 also supplies that fill to sunPill's unchanged dark ink.
- **Root cause:** this port incorrectly treated a semantic highlight colour as a CTA background. The R3 references do not specify a new CTA.
- **Alternatives:** a missing font or shader gamma cannot cause this exact source-token contrast. A caller-specific override could hide it, but the kit's direct control uses demonstrate the normal risk.
- **Previous fixes:** none; the first unit test incorrectly asserted CTA equals accent rather than preserving the existing paired control colours.
- **Unknown:** actual Home rendering remains Integration-owned. The source mapping and direct control consumers are confirmed.
- **Minimal reproduction:** bind normal Aqua primitives, setPalette('light'), setTheme('frutiger-aero--aero-bevel'), calculate WCAG luminance from palette.cta/ctaText. Dark Aero does not have this low contrast.
- **Verification:** preserve native CTA/ink pairs for all themes; continue checking the exact themed highlight separately. Re-run focused API checks and in-memory bundle.
- **Recommended fix:** remove only the new CTA override. Keep the pre-existing native CTA fill/ink pair and retain the R3 accent as the highlight. No control-module changes.

```text
Problem: Aero light material selection changes an unrelated CTA background.
Observed symptom: 1.597493:1 source-token contrast versus native7.508897:1.
Root cause: New accent-to-CTA mapping retained old dark CTA ink.
Evidence: direct source reproduction and onboarding-shell90–91/210 consumers.
Failed approaches: none; initial assertion encoded the wrong semantic mapping.
Corrective action: remove CTA override, preserve native paired colours.
Verification test: existing API regression plus in-memory build; actual render pending owner.
Related files/components: palette.js; existing APIcheck; onboarding-shell consumers unchanged.
Remaining uncertainty: real flat/VR appearance is not yet captured.
```

Applied the one-field correction and updated the existing token regression. Parent reran API/JSDoc/diff checks and in-memory Vite build at16:49: all PASS. Integration was told to review the corrected palette, not the earlier source snapshot.

## Evidence and acceptance

Baseline `npm run check:menu-kit` passed16:24, explicitly source-only. Actual consumer rendering remains unproven until Integration runs it. Reuse existing project checks; no parallel validation framework. Native tracker is Lead92's existing tracker, new row keys `theme-menu-live-reskin` and `theme-menu-motion`; old review/history rows remain unchanged. No source test or bundle substitutes for the affected real-menu flow.

## UI Fidelity

```yaml
ui_fidelity:
  design_truth:
    repo: ../aerobeat-web-assembly
    files: [design/theme-panel-style/styles.js, design/theme-panel-style/panel.js, design/theme-panel-style/webgl/renderer.js]
    approved: 2026-12-05
    revision: 4
  viewports:
    desktop: { width: 1440, height: 1000 }
    mobile: { width: 390, height: 844 }
  states:
    - state: Real-menu Winter, New Year and Aero material proposals
      tier: freeform
      mockup: { file: design/theme-panel-style/index.html, anchor: '#variant' }
      drive: Real Home-v2 theme selection through owner-bound kit, flat and IWER
  real_app:
    build: Integration's normal Home-v2/0.1.4 consumer with shared producer
  human_gate: before final aesthetic acceptance
```

This is the approved move from standalone review to actual panels, not an exact screenshot recreation. Material/projection diffs are advisory. Existing actual layout, fixed cover/footer values and interaction geometry remain strict regression rules. Root/Integration owns real screenshots and the existing token/diff/residual artifact contract for its affected build; Lead92 makes no visual/golden pass from source-only checks.
