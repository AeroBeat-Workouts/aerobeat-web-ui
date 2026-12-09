# VR secondary-text legibility diagnosis

**Bead:** aerobeat-web-ui-wsq. **Owner:** Lead92-VRProfile; return to Lead92 for affected build/QA. **Date:** 2026-12-09. **Source:** main, HEAD `07e59dfb5ba0dfdefbbfe85e5486ad14527824d4` at inspection. Other owners are concurrently editing Home and the active main plan; neither is changed here.

## Decision and next check

No product change is demonstrated by the available evidence. Current shared Search, Preview and Weekly Goal use the correct live VR floor, and their text shader is already unlit. Do not replace materials, brighten all palettes or enlarge all profiles on the strength of historical captures. The smallest next executable check is the owner's genuine public build/native check followed by813's normal affected-host adoption/build and XR capture. Measure the actual selected profile, font size and settled part opacity on those live screens. Physical/manual/installed/actual-host acceptance and candidate token/diff/residual proof remain pending.

## Exact observed failure

813 reports: “Search result/detail lines, Preview modifier descriptions, Weekly day labels and empty-state subtitles dim/small in VR.” Directly inspected original JPEGs in `/home/derrick/.dsh/projects/aerobeat/.review/home-v2-round3-20261204/critic-r2/shots/`:

- `169-home-v2-search-description-vr.jpg`: Search detail metadata/song lines are markedly smaller and less prominent than its title and description overlay.
- `175-home-v2-preview-default-vr.jpg`: modifier descriptions and song metadata are small and dim relative to headings/buttons.
- `140-home-v2-weekly-settings-vr.jpg`: day subtitles and explanatory subtitle are small relative to title/number.
- `130-home-v2-empty-vr.jpg`: empty subtitle is less prominent than its heading.

These are1280×800 captures, supplied as host72dd82e2+kit3ae58c2. They demonstrate the reported historical appearance, not current producer adoption, a measured design-pixel violation, or physical headset readability. No candidate capture was made in this worker scope.

## Expected behavior

C4's explicit01:58 ruling requires Derrick's VR legibility rules, including25-design-pixel minimum text on every shared screen. World lighting must not dim UI text; UI content must be unlit/emissive. Preserve desktop/mobile design, lifecycle/auth boundaries, real disabled/locked meaning and existing host release controls.25 design pixels do not mean25 pixels in a perspective screenshot or a guaranteed headset angular size.

## Current execution path

1. Host binds loaded theme services through `bindMenuTheme`. Read-only mock `design/menu-layouts/src/bind-theme.js` binds `VS`/`FS_TEX` from its actual theme alias.
2. Mock `main.js:62` calls `createKit(menu, pc)` without an explicit profile override. `syncTokens(kit)` at74 publishes live metrics to the current local mock renderers. `tokens.js:34–48` assigns live profile sizes; its early-return key includes profile ID.
3. Kit `kit.js:236–243` derives metrics through `menuMetrics(menu, profile)`. `metrics.js:26–33` selects VR when real `menu.xr.active` is true unless explicitly overridden. VR already has TEXT_MIN25/BODY38/H340/H245/H155. Flat desktop/mobile selection is separate.
4. Current shared Search `search.js:51–52` and Preview `preview.js:37` destructure live `kit.metrics`. Search secondary painters180–181/209–211/228–238 and Preview modifier detail124 request TEXT_MIN. Weekly Goal `weekly-goal.js:18/63/85` uses `m.TEXT_MIN`. Search's local `fit` shortens strings; it does not reduce font size. Weekly fitting loops stop at TEXT_MIN. Current Home empty copy uses BODY and palette.text, not a dimmer below-floor subtitle.
5. `bars.js:12` forwards text to `T`. `kit.js:479–510` scopes synchronous drawing with the part's live metrics. `T` paints the supplied size and ellipsises against max width; `fitText:58–73` explicitly enforces the current floor. Raw `T` intentionally accepts explicit caller sizes rather than globally clamping all artwork. No below-floor request was demonstrated in the reported current secondary painters.
6. Palette `palette.js:17–65` defines opaque dark muted ink `#B4C5CF` on `C.ink`, and light `#41657B` on `C.cloud`. Theme substitutions in `themes.js:3–9` are also opaque strings. These values are not world-light multipliers. Actual final contrast still requires actual settled rendered pixels/state, especially disabled/locked/translucent cases.
7. `kit.js:266–276` creates a custom ShaderMaterial with FS_TEX, not a lit StandardMaterial. The actual mock alias resolves through `build.mjs:23–24` to `design/theme-demo/frutiger-aqua/theme/src/shaders.js`; its FS_TEX165–175 samples canvas RGB, applies only sinking tint and reveal alpha, then outputs premultiplied color. No light/normal/world illumination term is present. Canonical Aqua source has the same path. Framed content `theme-materials.js:7–21` is likewise unlit; decorative FRAME lighting does not shade text FACE.
8. Settled ordinary opacity comes from `kit.js:713–714`: show, disabled multiplier0.45, and explicit fade. Locked canvas ink receives the deliberate overlay at490–493. Scrolling hit gating is compensated in `scroll.js:35–37`; intentional baseFade remains. These are possible state-specific dimming sources, not proof they affected the historical captures.
9. Crucially, the inspected canonical mock checkout has no public screens import in its source. `build.mjs` aliases menu-kit only; current Search/Preview/Weekly modules are still local renderer functions. This is current read-only source evidence, not a claim about what is deployed remotely. No current public producer adoption can be inferred from the old shots.

## Most likely root cause / ranked alternatives

**Conclusion:** the current kit has no demonstrated token, profile-selection or world-lighting defect for the reported text. The historical failure's exact root cause is unresolved without the same-load affected host observation. Patching compliant tokens would be speculative.

1. **Historical local screen implementation, prior token use or projection/readability:** most plausible attribution boundary. The shots precede current shared producer delivery; inspected current host source still uses local producers. Titles and larger description overlay are substantially more legible within the same frame. Confirm with normal producer adoption and same-state capture; do not ascribe to a current shared producer by filename alone.
2. **Actual-host profile or framing mismatch:** possible but unproven. Automatic source selection correctly chooses VR from real XR, and no explicit override is passed by inspected mock main. Resolve by observing actual `kit.metrics.id`, XR state, painted size and projected bounds in the affected build. A shot alone cannot distinguish25 design pixels projected small from a wrong18px profile.
3. **State opacity / locked or disabled copy:** plausible for specific Preview rows, not a universal explanation for unselected Weekly labels and empty copy. Normal disabled, locked and baseFade paths intentionally affect appearance. Resolve actual part.disabled/baseFade/fade/show/uAlpha after reveal settles, distinguishing enabled text from genuinely unavailable controls. Do not remove state meaning globally.
4. **Below-floor fitting:** contradicted for the inspected current secondary painters: they request25 in VR, string-fit instead of shrink, and fitting loops stop at floor. Raw T allows custom sizes, but that alone does not establish a bug in these call sites.
5. **Host-world lighting dimming text:** contradicted for the inspected bound shader path. Both ordinary and framed content are already unlit. Only an actually different host binding could revive this hypothesis; inspect that binding rather than add redundant emissive flags to a custom shader.

## Why previous fixes failed

No fix was attempted in this worker lane. No verified failed prior correction is supplied. Current host Weekly source contains a comment about a prior critic-r1 font increase, but its current text and the historical JPEG do not establish what that earlier running build painted. Do not label that attempt successful or failed without its actual affected-build evidence.

## Unknowns

- Actual currently served host source/build and whether it adopted shared presenters: resolve via813's ordinary intake/build and route execution, not local source assumptions.
- Exact selected profile/font sizes/settled opacity in historical or candidate frames: observe the existing actual build at the relevant named controls after fonts/reveal settle.
- Whether25-design-pixel secondary text is sufficiently readable at actual headset distance: retain physical Quest/manual review and normal emulated-XR capture. A uniform profile enlargement is not justified before this check.
- Final contrast and any alias/texture filtering impact: actual-host same-state token observation plus screenshots is required. No screenshot-derived exact color/floor verdict is asserted here.

## Minimal reproduction

On the genuine normal mock build, use existing Demo/navigation controls to drive Search description/result/detail, default Preview modifiers, Weekly Goal settings, and Home empty, then enter actual emulated XR through its normal UI. Wait for fonts, reveal and scroll motion to settle. Compare desktop/mobile controls as well. No injected store state, fake XR-active flag, screenshot-only pass, browser/server/hardware job or alternate renderer is introduced by this worker.

## Proposed verification

Parent owns the genuine public build and one focused native QA. Reuse current source checks rather than duplicate them here. Ask the existing native fixture to observe25px minimum for these live VR painters, with desktop/mobile values unchanged. Then813 must adopt the public producers in the normal host build and capture equivalent states with real XR. Read actual metrics and draw sizes, settled opacity/state, and bound shader. This distinguishes wrong profile, under-floor fitting, intentional opacity, old renderer adoption and projection without speculative token changes. Candidate/reference token table, diff/composite/metric and residual list remain required under the active plan's existing fidelity policy; this document is not a fidelity verdict.

## Recommended minimal fix

**None in the kit yet.** No product source file is edited. Inspected candidate ownership paths were `src/menu-kit/metrics.js`, `kit.js`, `palette.js`, `themes.js`, `theme-materials.js`, `bars.js` and `scroll.js`; no demonstrated correction warrants changing them. If actual evidence shows a wrong profile, fix only the host's selection/rebuild path. If a local renderer is still running, complete813's approved adapter/public-screen adoption rather than reimplementing its layout in the kit. If actual enabled text has unintended opacity, correct that single state assignment with owner authorization. Only change font/material tokens after such evidence identifies the causal defect.

**Nonblocking simplicity finding:** adding a second VR material/emissive abstraction would duplicate the already-unlit content shader. Simpler alternative: retain existing shader and inspect the real bound shader/opacity once. Tradeoff: host adoption and headset readability still need their existing boundary checks; no new proof/logging framework is needed.

## Debugging record

```text
Problem: historical VR secondary text appears dim/small.
Observed symptom: original169/175/140/130 JPEGs and813 report.
Root cause: unresolved historically; no demonstrated current kit defect.
Evidence: VR TEXT_MIN25; current secondary painters use live floor; actual bound FS_TEX and FACE are unlit; inspected mock still has local producers/no screens import.
Failed approaches: none established; none attempted here.
Corrective action: preserve compliant kit; normal host public-producer adoption and actual same-load measurements next.
Verification test: parent genuine public/native checks,813 normal XR named-state check, then physical/manual review and required fidelity artifacts.
Related files/components: kit metrics/text/palette/material/scroll; Search/Preview/Weekly/Home painters; mock build/theme binding.
Remaining uncertainty: deployed adoption, actual selected profile/opacity/projected size, final contrast and physical headset readability.
```

## Validation / handoff

Syntax PASS: `node --check` individually for the seven inspected kit files listed above. No product source was modified. Owned whitespace: `git diff --no-index --check /dev/null .plans/2026-12-09-vr-legibility-diagnosis.md` emitted no whitespace diagnostics; its status1 is the normal no-index new-file difference status. The initial combined command consequently exited1 after successful syntax checks; an explicit rerun printed all seven syntax checks PASS, recorded the whitespace status and completed successfully. `job_list` reports no background jobs. No public/native suite was duplicated. Only this new diagnostic document was changed. No commit, child, browser, server or hardware work was performed. Protected `:memory:.ses`, the active main plan, native fixture and other owners' producers remain untouched.
