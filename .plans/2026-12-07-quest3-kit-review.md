# Binding Quest 3 shared-kit fixes

## Current decision and next check

Producer corrections are implemented and source regressions plus the actual public Vite library build pass. Next: publish the coherent pin, let Layouts813 adopt it in the actual Home-v2 build, then inspect its real flat/VR screenshots and input results before claiming acceptance. Derrick's Dec7 12:22 notes (via C4/81312:24) are the approved correction, not a second UI. Lead92 owns producer Bead `aerobeat-web-ui-bkw` on main; Coordinator434 owns cross-repository integration and human review. No new screenshot, browser, Quest or overall acceptance is claimed yet. Preserve unrelated `:memory:.ses` and frozen Integration17.

## Approved requirements

Binding review items1/2/4/6/9/10/12/14/15/16/17:
- Equal top/bottom viewport-edge insets at all sizes; centre fills the remaining space.
- Export a minimum stroke token and use profile-aware minimum strokes throughout common menu lines/rings, including tracker circles.
- One shared high-quality T-pose SVG replaces the stick figure in calibration and calibration icons.
- Webcam alone uses hold activation, common filling stroke and pre-click bump. Mouse/touch and VR use ordinary clicks.
- VR interactive surfaces share their containing panel's plane. Preserve modal ownership and cleanup.
- Country uses the common keyboard contained in the centre panel.
- Centre Back/Next and nav buttons vertically. Back stays bottom-left and Next/confirm bottom-right; the centre panel is for ceremony selection (binding item13, clarified by81313:13). Restore nav icon size.
- Expose VR-only area width/height scale, default1.5 each. Keep bar heights unchanged, allocate additional space to centre and face side panels toward the athlete.
- Show Home, Search, Library, Settings, Create, Recordings, Lobby without More when space permits.
- Export MOBILE/DESKTOP/VR profiles. Only VR inherits the large headset typography/targets.

Layouts813 owns non-kit review changes and actual mock adoption. Renderer/Root source and hardware/release work remain outside this assignment. Existing approved V6 transition art is a separate native-coordinate surface: preserve its byte-identical artwork and pose model; this menu correction does not rewrite its asset path data.

## Execution

1. Parent: shared profile/layout tokens, bars, controls/common helpers and exports. Define pure geometry once rather than separate host insets.
2. Core worker: kit runtime input/hold feedback, coplanarity and side-panel facing; owns `kit.js` only, consuming the shared profile contract.
3. Onboarding worker: shell/step tracker/profile geometry, centred navigation and shared T-pose SVG module; owns onboarding shell/art files.
4. Keyboard worker: common keyboard sizing/centre containment and request bounds; owns text-entry module.
5. Parent: integrate, update focused existing regressions and README, run affected checks and actual public build/browser. Review real captures, publish coherent commits and report exact results.

Each worker must preserve input/service boundaries, use existing harnesses and report actual failures; no new verification framework or speculative audit. One focused QA pass after integration where useful. Stop once agreed checks pass. Add native acceptance rows for these actual review outcomes without removing the existing33 required rows. Source/local-built results are not Quest acceptance.

## UI fidelity and evidence

```yaml
ui_fidelity:
  design_truth:
    repo: /home/derrick/.dsh/projects/aerobeat/aerobeat-web-assembly-menu-layouts
    files: [design/menu-layouts/index.html]
    approved: 2026-12-07
    revision: quest3-review-1222
  viewports:
    desktop: {width: 1440, height: 900}
    mobile: {width: 390, height: 844}
  states:
    - {state: shared-profile-bars-and-onboarding, tier: structural}
    - {state: shared-country-keyboard, tier: structural}
    - {state: webcam-hold-and-normal-click, tier: structural}
  real_app:
    build: existing public menu-kit Vite/browser path and Layouts813 approved mock consumer
  human_gate: actual adopted mock and Quest review before claiming acceptance
```

The Dec7 binding review is the approved design delta over earlier Home-v2 screenshots. The old mock's incorrect gap, stick figure, floating controls and universal VR sizes are not new goldens. 813 confirmed12:33 the reviewed baseline is branch menu-layouts commit e3811dd1, bundle index-DfEhOdWM.js, built against UI ddc1c03; current source is design/menu-layouts/index.html in assembly-menu-layouts. Build from its repo with node design/menu-layouts/build.mjs; existing tools/e2e.mjs --home-v2-only drives the actual consumer. There is no new approved golden; the live reviewed page is the before image and Derrick's notes are the spec. The direction-plan reference applies only to V6. Do not assert pixel parity against the intentionally superseded before. The existing Home-v2 live-review artifact deferral remains in force unless C4 changes it; capture actual built screenshots and focused geometry/token/behavior results here, with residuals and source/local-built/Quest gaps explicit. V6 retains its separate existing fidelity contract.

## Diagnosis before regression-suite changes

**Observed failure:** both bounded workers report `npm run check:menu-kit` stops at validate-menu-kit-api.js23, whose exact assertion is “Public design-space scale is shared by producer defaults and consumer lint”: it expects BODY38/TEXT_MIN25 globally. Direct source inspection confirms metrics now exports the approved desktop BODY20/TEXT_MIN14 while preserving38/25 in SIZE_PROFILES.VR. Expected new behavior is per-profile tokens, not universal VR defaults. Execution is public bare import → index metrics exports → line23 deepEqual against old constants. The leading cause is stale expected design values after the explicitly approved profile change. Wrong entry resolution is less likely because the observed20/14 matches the current public source; run the parent command and public build to confirm. No prior attempted fixes or hidden compatibility branch. Minimal reproduction is the existing API command. Corrective action is to replace the obsolete global-VR assertions with exact desktop/default and all-three-profile expectations, then update only geometry assertions actually changed by the binding review. Preserve functional/lifecycle checks. Unknowns are the complete downstream assertion set and actual consumer appearance; resolve with the same suite and genuine affected build, not weakened assertions.

**Physical-review defects:** the observed symptoms are Derrick's Quest3 gap/overlap, thin tracker, floating controls and hold-to-click. Existing shell uses headerY-53/114 vs footer958/915, independent fixed centre dimensions, and fixed glyph12 icons. Kit add/update used each control's nearer1.69/1.7/1.79 depth versus panel1.8 and independent hover/arm lift; the native target shares that root. Shader occlusion can affect visibility but does not explain geometric separation. Runtime hands also applied HOLD_MS to mouse and VR rays and addTarget discarded input origin. No earlier attempted fix in this slice. Minimal checks: compare bar edge distances and panel remaining bounds, then compare panel/contained-target plane normals and distances through side yaw and modal1.3. Fix shared geometry/profile values and containing-panel transforms, suppress independent VR lift, keep native target on that same root, and let the existing host own click/dwell dispatch. Verification includes minimum strokes, centered nav, actual host input trace and a real adopted build. Unknowns are final headset occlusion/art aesthetics; normal Quest review remains required.

Problem: binding Quest3 menu defects plus old universal-VR assertion. Evidence: reviewed source/worker test failure and confirmed host hands/runtime path. Failed approaches: none; do not keep old geometry just to satisfy stale snapshots. Corrective action: shared profiles/layout/plane and host-owned input policy. Verification: focused checks, unchanged lifecycle suite and actual affected build. Remaining uncertainty: actual adopted mock and physical Quest review.

**12:53 retained-check finding:** QA reached API1127 and demonstrated header ink breaking the existing24px internal inset: VR BODY38 baseline47 puts name top19.64; status25 baseline81 leaves16 below. Expected102px bar must preserve both24px content insets. Header → two fixed baselines is the failing path;38/25 consume57.96px ink but only54px remain, so baseline adjustment alone cannot fix it. Leading cause is the new general-body role applied unchanged to a two-line fixed-height header, not a false test. Font-specific metrics can change exact ink but not the observed sizing conflict. No prior attempted repair. Fix the specialized header-name role to30 (still aboveVR25 minimum), calculate both baselines from the centred two-line ink block, and rerun the unchanged padding checks; actual-font/browser placement remains a consumer capture check. This retains bar height and profile legibility rather than weakening padding assertions.

## Results and continuation

**13:22 correction implemented and checked.** Back/Next use the left/right footer edges with24px inset; lone actions retain their slots. Ready Continue now uses footerY and the right edge, with no extra shell or input path. Three-profile regression asserts these placements and the Continue callback. Focused onboarding, full API suite, jsdoc and actual20module public Vite library build PASS; whitespace clean. Publishing the four-file corrective pin next;813 continues actual mock adoption, with no actual visual acceptance claimed.

**13:20 correction diagnosis (binding item13).** Observed:813 reports the f831 ceremony actions violate Derrick's exact rule: “next/confirm always goes bottom right of the bottom nav; the centre panel is for selection during ceremonies.” Expected: Back left, Next/Continue right, all vertically centred in the footer. Execution: `buildOnboarding` computes a central pair from half its button pitch; `readyPanel` places Continue at `centre.bottom`. Root cause: producer misread “centred” as horizontal pair centring instead of vertical centring and omitted item13's positional constraint. Host framing is a less likely alternative because these authored coordinates directly show the mistake; actual screenshots remain813's check. Previous f831 tests encoded that mistaken horizontal interpretation, so their green result could not protect this rule. Minimal reproduction: build any profile's shell or ready panel and inspect action coordinates. Proposed verification: assert each outer button edge is24px from its footer edge and every action y equals footerY, including lone Next and Ready Continue; preserve callbacks, disabled state and disposal. Fix: use existing footer bounds for x/y rather than centre-pair/centre-panel placement, update the mistaken regression expectations and README; keep existing public part shape and no extra footer/input loop. Remaining uncertainty: adopted rendering until813 returns its actual build captures. Problem record: ceremony placement; observed centralpair/centreContinue; cause misread rule12/13; evidence source228/395 plus813's binding quote; failed approach f831 horizontalcentering; corrective action edge slots; verification three profiles plus actual813 build; related onboarding-shell/profile regression; unknown actual visual result.

**13:04 source ready for adoption.** All three implementation children returned; one bounded QA pass updated the existing suite without weakening semantics/privacy/input/modal/lifecycle or account inset checks. Parent collected/re-ran: `npm run check:menu-kit` (all4 groups), `node scripts/validate-onboarding-profiles.js`, `node scripts/validate-text-entry-bounds.js`, `node scripts/validate-menu-kit-runtime.js`, jsdoc/import/components and whitespace checks: PASS. The actual public menu-kit Vite library builds20 modules: PASS. Canonical pointer/xr/webcam origins additionally pass the runtime regression. QA corrected a false modal-plane alarm by measuring `containingPanel`/projected native base rather than authored depth; no speculative modal repair retained.

The parent fixed actual viewport sizing too: portrait camera/layout share648px width and aspect-derived height; desktop layout matches the fitted runtime frame, rather than assuming every visible frame is1000px tall. NARROW remains a fixed baseline, while bars/onboarding/tabs use live layout. README records profile values, single canonical art, host origins, geometry/plane ownership, keyboard bounds, overflow navigation and real adoption limits. All child/browser-free source work is collected; no worker owns product files now. No parent browser/server job was launched. Layouts813 owns its existing actual build/browser and will send real captures/results after pin adoption. Source pin publication is the next executable step, followed by actual consumer review; bkw remains open. Native new rows remain pending, with no fabricated visual/Quest pass.

-12:25: main synchronized with origin; only unrelated untracked `:memory:.ses`. New Bead created and claimed. Old daily goal deferral canceled because owned execution is available; same goal remains active.
-12:31: core worker `cb6257b4`, onboarding/art worker `2c0aa6a6`, keyboard worker `1ed5c6f0` all registered/running. Parent wrote shared profiles/layout and is integrating bars/controls. Native acceptance appended5 required review outcomes, preserving original33: now13/38 verified (34%), all new outcomes pending; row keys `menu-quest3-profiles-layout-nav`, `menu-quest3-strokes-calibration-art`, `menu-quest3-input-policy`, `menu-quest3-panel-coplanarity`, `menu-quest3-contained-keyboard` in session92c70166 tracker. No prior pass was removed.
-12:34: verified actual host hands145–214/runtime1191–1200 also require item6 changes: mouse/VR used520ms dwell and input origin was discarded. Reported concrete boundary to434/813.813 confirms the mock-owned review runtime copy worker handles immediate pointer/XRclick, webcam-onlyhold and origin forwarding; kit retains single host input ownership. Actual Root owner remains C4's integration responsibility.
-12:36: keyboard and onboarding/art slices returned and focused source regressions pass; parent collected their results. Existing full API suite currently stops on obsolete universal-VR token expectations, not a new keypad failure. Parent must update affected profile/geometry expectations and run genuine built boundary. Keyboard explicit bounds errors before allocating if a world keyboard cannot fit; ordinary mobile/desktop text entry remains native input. New canonical art requires actual visual and human disposition; no acceptance claimed.
