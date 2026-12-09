# Preview critic216 causal diagnosis

Date: 2026-12-09. Owner: Lead92-PreviewCritic; Bead: aerobeat-web-ui-mxq.
Scope: only `src/screens/menu/preview.js` and this diagnosis. Parent owns shared kit, contracts, native fixture, public build and host handoff. Diagnosis completed before product edits.

## Exact observed failure

Read the original `216-home-v2-preview-free-flat.jpg` and `216-home-v2-preview-free-vr.jpg` in `/home/derrick/.dsh/projects/aerobeat/.review/home-v2-round3-20261204/critic-r2/shots/`. Flat is1600×1000; VR is1280×800. Both show Flow/Boxing/Mixed, right-corner crowns on Boxing/Mixed, and a crown beside a right-positioned ON Use Theme switch. VR projects the whole menu small; mode labels are visibly smaller than the panel headings and primary Workout action. Crowns occupy the mode/right-switch content area. These are historical host72dd82e2+kit3ae58c2 pixels, not current producer-built pixels. No numeric pixel comparison or current fidelity verdict is claimed.

Current source independently repeats two presentation causes: modes explicitly request the minimum text role, and Use Theme omits the existing toggle helper's locked-presentation option. Crown placement is a shared-helper/content-reservation issue, not a leaf-owned badge painter.

## Expected behavior

Primary mode captions should prefer the live BODY role, fitting only when their existing target width requires it and never below TEXT_MIN. Crowns must remain inside their native control without crowding its caption or switch. Locked theme controls must communicate the supplied lock while preserving the host's actual enabled state. A lock means the user cannot change the choice; it does not mean the playlist theme is OFF.

The approved source explicitly says a playlist theme applies for everyone and only Premium can turn it off (`screens-preview-v2.js:35–36`). The current free model truthfully supplies `enabled:true, locked:true`; forcing OFF would violate that rule. No new entitlement, applied-theme or gameplay policy belongs here.

## Execution path

1. Canonical mock `design/menu-layouts/src/main.js:49–61` creates its existing menu and one `createKit(menu,pc)` without a profile override. `bind-theme.js:4–9` binds the loaded Aqua palette/font/shaders/geometry. Current source imports the public `createPreviewScreen`, not a local Preview renderer (`screens-preview-v2.js:6–7`). Imports alone do not establish served adoption.
2. `previewModel` resolves host account/mode/settings. `effectiveMode` preserves free Flow; modes supply separate selected/locked/disabled facts (`:33–36,126`). Theme supplies `effectiveUseTheme()`, independent `locked:!paid`, actual name/artwork and disabled state (`:133`). Host `setUseTheme` requires `isPaid()` (`:167`).
3. `createPreviewScreen` obtains live `kit.metrics` (`preview.js:36–39`). Automatic `menuMetrics` selects VR only from actual `menu.xr.active`; current VR values are TEXT_MIN25/BODY38 (`metrics.js:12,26–33`).
4. Workout modes divide the existing row into stable targets (`preview.js:135–144`), then explicitly draw captions at TEXT_MIN (`:139`), bypassing the preferred BODY role. The text helper is the common `T`; it does not choose a smaller profile itself.
5. Each mode's native `locked` state reaches `it.set` through `bind` (`:45–48,141`). Kit `drawContent` calls the custom painter, then adds its own crown (`kit.js:569,593`). Rectangular badge centre is `(w-min(22,h*.32)-4,min(22,h*.32)+4)`, radius `min(18,h*.28)`. At the reviewed native row heights this is `(w-26,26),r18`, with stroke beyond the disc. Centred text's `max:W-50` does not reserve a right-only badge slot: its right bound can reach `W-25`, while badge begins at `W-44`. That is a repeated shared composition/reservation mismatch, worsened by longer/larger labels.
6. Theme paints a54×30 switch at `(W-74,12)` using `t.enabled`, without `{locked:t.locked}` (`preview.js:145–152`). The same native lock then paints the badge over the custom content. Toggle and badge overlap over x`W-44..W-20`, y`12..42` before strokes. `toggle` already supports a muted outlined locked track and preserves ON/OFF thumb position (`kit.js:112–121`).
7. Input remains kit-owned: a locked native target opens Premium only for explicit pointer/XR, returns without protected selection, and passive webcam dwell does not invoke it (`kit.js:521–530`). Snapshot updates repaint theme/mode values and lock state through bindings. No local domain state is mutated.

## Most likely root cause

**Mode caption hierarchy:** demonstrated producer role choice, not a global font-floor defect. Primary mode captions request TEXT_MIN25 rather than BODY38 in VR (18 rather than24 desktop;22 rather than28 mobile). The current kit already meets its VR floor.

**Locked theme paint:** demonstrated omitted presentation argument. The painter passes authoritative `enabled` but does not pass equally authoritative `locked` to a helper that already supports it. ON itself is not a bug under current canonical host policy. Muting the locked track can remove the active/unlocked appearance without lying about enabled truth.

**Crown crowding:** shared kit appends a fixed corner badge after arbitrary custom content without exposing/reserving the corresponding content area. Current Preview mode text is centred across the full target and Theme puts its switch in that same corner. Parent owns approved shared crown/lock-inset task afd. Do not add a local crown, guessed badge-size constant, per-profile exception or target relocation here.

## Ranked alternative hypotheses

1. Historical host framing/profile/font/settled opacity makes all VR text small or dim: plausible for the screenshots, but does not explain away the current explicit role mismatch. Confirm through the real adopted host's XR metrics, bound font and projected dimensions, not this source check.
2. Free entitlement mistakenly turns theme ON: contradicted by the explicit playlist-theme-for-everyone rule and `effectiveUseTheme`; enabled and editable are intentionally different facts.
3. Disabled or selected/highlight implies OFF/applied/earned: unsupported. Those facts are independent. No such inference is used or proposed.
4. World lighting needs another unlit material: contradicted by prior wsq diagnosis of already-unlit bound FS_TEX/FACE. No material or global font patch is justified.
5. Current built page still runs historical local Preview: unknown. Dirty current source uses the public producer, but actual served bundle/navigation/captures must be checked by the host owner.

## Why previous fixes failed

No prior fix was attempted in this bounded assignment. Prior global VR investigation wsq found compliant25/38 tokens and already-unlit materials; it is evidence against speculative repetition, not a failed Preview fix. Historical screenshots precede the approved Charts/provider layout and cannot verify those new controls.

## Unknowns

- Current served adoption, actual XR profile/font readiness/projected caption size/settled opacity: host owner must build and navigate normally, inspect actual values and capture the same free state.
- Exact final crown reservation API/placement: parent resolves approved shared afd with the common painter, then applies its actual contract at Preview call sites if required. Required display fact is already `locked`; no new entitlement fact is needed for these observed controls.
- Whether a product requirement now wants separate requested versus applied theme status: no such fact is currently in PreviewTheme. Parent must request an explicit authoritative display fact and contract before showing it; do not derive it from lock/disabled/highlight. Current rule supplies a valid ON-and-locked state.
- Actual token/diff/metric/residual and physical-headset readability: not measured here; remain open acceptance boundaries.

## Minimal reproduction

Construct the actual public Preview with three supplied modes and a free snapshot: Flow selected/unlocked; Boxing/Mixed locked; theme enabled=true and locked=true. In actual XR use the existing host route to Preview. Current source paints mode captions at25 even though BODY=38, adds crowns in the right corners, and paints the theme track as ordinary ON because the lock option is omitted. A paid snapshot removes crowns and permits theme switching; enabled=false must still show OFF without a local state mutation.

## Proposed verification

Parent first builds the genuine public entry after the minimal leaf edit. One focused addition to the existing native fixture is warranted: in all three profiles observe actual mode caption draw sizes preferring BODY, bounded below by TEXT_MIN when measured fitting is necessary; test theme enabled/locked combinations retain supplied thumb truth while locked track uses existing helper paint. Verify unchanged native IDs/parts/input forwarding, no protected locked callback, host-publication-only state, retained redraws and scoped cleanup. Shared crown resolution needs its own actual content/badge bounds check under afd, not a duplicated local badge workaround.

Host813 then uses normal free/paid Preview navigation and captures actual flat/VR output with the public producer. Inspect mode caption readability and crown/switch separation after shared correction. Existing structural fidelity still requires token parity, reference/actual/diff/composite/metric and residuals; this diagnosis supplies none of those artifacts and is not a fidelity verdict. Physical Quest remains separate.

## Recommended smallest fix

Use existing `fitText` for mode captions, starting at live BODY with the existing bounded width and floor. This repairs the primary-caption role without new sizes, geometry, services or a new fitting algorithm. Pass `{locked:t.locked}` to the existing theme toggle helper while leaving `t.enabled` untouched. Preserve every action/target/guard/lifetime path. Leave shared crown crowding to parent afd, with exact conflicting rectangles documented above. Do not force theme OFF or fabricate an applied state.

Nonblocking simplicity finding: `drawContent`'s implicit post-painter crown plus callers' independent reserved-width constants create two owners of one content footprint. A single shared inset/bounds contract is simpler than leaf-specific crown sizes and offsets; tradeoff is a small additive shared-kit contract and updating actual affected painters. Parent already owns that approved work; no additional audit or abstraction is requested.

## Debugging record

Problem: critic216 Preview primary labels and lock presentation.
Observed symptom: small VR modes; crowns crowd labels/switch; enabled locked theme looks ordinarily active.
Root cause: mode painter requests minimum role; theme omits existing locked paint option; shared post-painter crown has no coordinated content reservation.
Evidence: original216 flat/VR images; preview.js36–39,135–152; kit.js112–121,569–593; metrics.js12,26–33; canonical mock screens-preview-v2.js35–36,126–133,167.
Failed approaches: none here; no speculative global VR/material fix repeated.
Corrective action: prefer live BODY through existing fitText; pass locked paint fact; parent resolves common crown/content inset.
Verification test: parent genuine public entry then one focused existing native QA; normal host free/paid flat/VR captures after shared crown correction.
Related files/components: owned Preview leaf; parent-owned shared kit and Preview contracts/fixture; read-only canonical mock adapter.
Remaining uncertainty: actual served pixels/fidelity/physical readability, final shared crown reservation contract.

## Execution result

Delivered the two minimal leaf changes above (plus the existing fitText import). Early ready-for-public-build report sent to the parent immediately after the edit. No IDs, artwork, native parts, targets, callbacks, guards, snapshot binding, scrolling, staged replacement, reveal/rollback or cleanup paths changed.

Allowed checks: `node --check src/screens/menu/preview.js` PASS; `git diff --check -- src/screens/menu/preview.js` PASS; a Node trailing-whitespace/final-newline check on this new diagnosis PASS. The first attempted untracked-file whitespace command `git diff --no-index --check /dev/null .plans/2026-12-09-preview-critic-diagnosis.md` emitted no whitespace errors but returned1 (new-file difference status), stopping its chained success message. Replaced that command with the explicit Node whitespace-only check; no product failure was observed.

No browser, server, hardware, children, background jobs, public/native-suite run or commit was started by this worker. Only these two owned files changed; unrelated `:memory:.ses` remains untouched. Parent's next executable boundary is the genuine public build followed by one focused existing native QA, shared afd correction and actual host captures. This source result is not built/served/fidelity/physical acceptance.
