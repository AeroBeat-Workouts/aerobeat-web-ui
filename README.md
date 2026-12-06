# aerobeat-web-ui

AeroBeat native Web Components for calibration, content discovery/authoring status, gameplay HUDs, pause/countdown, profiles, fullscreen and testbed screens, plus an additive shared canvas menu kit.

## Responsibility

This repository owns product presenters built from named `aero-*` Web Components. Components accept immutable public snapshots, render accessible state, and emit documented composed/bubbling intent events. They do not own style-token definitions, BeatSaver transport, ZIP parsing, Worker conversion, IndexedDB, camera/CV, calibration math, gameplay scoring, renderer traversal, or assembly service lookup.

The embeddable product root is `aero-game`, owned by `aerobeat-web-assembly`. This package does not define or retain an `aerobeat-app` root.

## Text entry contract

The public menu-kit service reuses the approved desktop input and world keyboard. Construct it once per kit, then pass its request function to the host's Search renderer:

```js
import { createTextEntry } from '@aerobeat/web-ui/menu-kit';
const entry = createTextEntry(kit, menu);
const cleanup = entry.requestQuery({
  value: currentQuery,
  onChange: value => host.setQuery(value),
  onSubmit: value => host.finishQuery(value),
  onCancel: () => host.cancelQuery(),
});
// On route/XR-mode changes:
cleanup();
// Kit disposal also disposes the service; explicit entry.dispose() is safe.
```

Values default to the existing 32-character limit; optional `label` and `maxLength` retain a field's accessible label and length bound. `requestName({ value, label: 'Handle', maxLength: 16, onChange, onSubmit, onCancel })` uses the same request/cleanup path but preserves literal `_` in VR and uses a native text input with a Done hint on desktop. Its default label is `Name`. The equivalent explicit option is `requestQuery({ mode: 'name', ...options })`. Search remains the default: its VR `_` key enters a space, as before. Desktop uses a focused native search input; Enter or blur submits, Escape cancels, and composing Enter does not submit. VR uses the existing world keys and Done control through the same kit's targets. Callback values are current text, not search results. Cleanup is silent and idempotent; replacing a request closes the previous entry without callbacks. The host owns query/search state, hides or replaces its result rows while the VR keyboard is active, and calls cleanup on route/XR changes. This service starts no scene, input loop or network request. Actual Root input and visual verification remain with the integrating application.

For email fields, call `requestQuery({ mode: 'email', label: 'Parent email', maxLength: 128, value, onChange, onSubmit, onCancel })`. Email mode adds native `@` and `.` world keys beside Done, each at least 75px with 25px gaps, and preserves literal `_`. Letter/digit/backspace behavior and the existing request lifecycle stay the same. Desktop uses an email input with an email input-mode hint and Done action; the default accessible label is `Email`. The host still owns format validation, consent and submission. Search and Handle do not gain punctuation keys or change their text semantics.

## Canvas menu kit (additive)

`@aerobeat/web-ui/menu-kit` exports the shared Home-v2 PlayCanvas/canvas-texture parts. The default export surface and native Web Component intent/privacy contracts are unchanged. This subpath does not register elements or start an application, scene, camera, input, calibration or account service.

Bind the **loaded owning theme's** services once with `bindMenuTheme({ C, FONT, VS, FS_GLASS_TINT, FS_TEX, sphereMesh, torusMesh, roundedBox })`, then call `createKit(menu, pc)`. These are the actual theme palette, loaded font family, shader strings and geometry builders, not copied demo assets. The host supplies its existing menu runtime (`context`, `app`, `hands`, `addTarget`, `xr`) and PlayCanvas namespace. Theme loading and font readiness remain with their owner. The owning theme exposes these exact services as `@aerobeat/theme-frutiger-aqua/primitives`; the host imports that public subpath, with no dependency from this package back to a theme. Design-path aliases are not a production binding. Call the kit's `dispose()` when its host is destroyed.

```js
import * as aqua from '@aerobeat/theme-frutiger-aqua/primitives';
import { bindMenuTheme, createKit, attachMenuFraming } from '@aerobeat/web-ui/menu-kit';

// After the host's normal theme loader has loaded the Aqua fonts/material services:
bindMenuTheme(aqua);
const kit = createKit(menu, pc); // existing runtime and PlayCanvas namespace
const stopFraming = attachMenuFraming(menu, nav, {
  isMenuVisible: () => hostSnapshot.menusVisible, // real host state, false during gameplay
  framedScreens: new Set(['home']), // host's actual menu route ids
});
// On teardown: stopFraming(); kit.dispose();
```

Exports:

- `keyboard(kit, {x,y,onKey,mode})`: the approved world-space letter/digit/backspace keys, reusing normal kit parts and input targets. Optional `mode: 'email'` adds `@` and `.` beside the reserved 220px Done slot.
- `createTextEntry(kit, menu)`: returns `{requestQuery, requestName, dispose}` for desktop native typing and the same world's VR keyboard. `requestName(options)` is the explicit name/handle mode; it preserves literal underscores. See the text-entry contract below.
- `createKit`: `add` (`panel`, `plate`, `pill`, `ring`, `bubble`), `remove`, `clear`, grouped `reveal`, hover/hold/press feedback and locked-item prompt; host supplies `onUpgrade`. Part callbacks receive `onSelect(part, input)`, retaining the part argument and forwarding the native `dwell`, `click` (mouse/touch) or `ray` (pressed controller) origin. Unlocked dwell still selects; locked Premium prompts open only on explicit `click`/`ray`, never passive dwell or an unknown origin.
- Canvas helpers: `makeCanvas`, `rr`, `T`, `wrapLines`, `mat`, `sunPill`, `hairline`, `coverDisc`, `coverRect`, `toggle`, `glyph`, `crown`, `crownBadge`; live `C`, `FONT`, `SOFT` and text bounds.
- `TOKEN_SETS` (`light`/`dark`), live `palette`, `setPalette`, `fillPanel`, always-dark `COVER_SCRIM`. Set the palette and redraw host parts; layout never changes with colours.
- `part`, `button`, `rowBackground`, `text`, `chevron` (also `homeV2Chevron`), `disableTarget`, `calibrateIcon`, `header`, `bottom`, `buildHomeV2Bars`. Bars receive display account `{ label, subLabel, initial, onSelect }`, utility actions `[{ id, icon, onSelect, tip }]`, navigation `items: [{ key, label, icon }]`, `selected`, and `onSelect(key)`. `buildHomeV2Bars` returns the same parts array plus `bars.update({selected, utilities})`, which redraws existing parts in place. Utility patches match existing IDs and update supplied `icon`/`onSelect` fields; omitted fields stay unchanged. Parts, targets, tips and geometry do not change; adding/removing utility slots requires rebuilding through the host's normal lifecycle. No account/tier fixtures, screen routes or fullscreen execution are embedded. Caller owns persistent keep/reveal and scroll/clipping lifecycle.
- `avatar`, `check`, `clipped` for shared initials, selection marks and measured ellipsis. `movingPart(ctx, part, viewports, optionalPartsSet)` accepts one live viewport or an array and returns `move(x,y,busy=false,absent=false)`. Partial/busy rows keep native targets disabled without losing intentional `part.baseFade` (grey Preview rows stay grey). `scrollMotion(menu, initial, limit, commit, apply, optionalMotionsSet, optionalOwner)` supplies one 300ms tween for Home, Search and Preview. Progress advances at most 50ms per frame, so a long render stall extends the wall-clock duration instead of skipping the visible slide; ordinary frame timing and easing are unchanged. Remove any consumer-side frame-cap wrapper when adopting this shared behavior. `limit` may be a live function and `reset(value)` clamps immediately. The host owns the registry Sets and calls `tick(now)`, or uses `attachScrollTicker(menu, motions, parts)` and its returned cleanup. There is no separate Preview renderer/tween.
- `hoverTip`, `updateV2Common`, `scrollFadeMask` for shared hover text and clipped-content fades.
- Frozen `NARROW`, `isNarrow(menu)`, `narrowFramedScreens`, `panelSwitcher(ctx,{id,tabs:[{key,label}],selected,onSelect})`. Below aspect 0.6 in flat mode, multi-panel menus show one themed switcher section at `(800,98)`, `600×104`, with text-only tabs. At aspect 0.6 or above, the existing wide composition is used, including portrait tablets and square viewports. The frozen breakpoint is shared by `isNarrow`, switchers, onboarding, bars and framing; there is no separate host override. Single-panel, wide and XR calls return no switcher. The host builds **only** its selected panel at `(800,523)`, `600×650` with 24px inner padding; selection and refresh remain callbacks. Shared IDs are `v2`, `search`, `preview`; no screen content is embedded.
- `attachMenuFraming(menu,nav,{isMenuVisible,framedScreens})` uses the existing camera and original 640px narrow-tab FOV formula. Visibility truth is required. It writes no camera pose, never writes FOV in hidden gameplay/XR, restores wide-menu framing once on a visible flat transition, and returns listener cleanup. Host menu runtime still owns world, camera and gameplay transitions.
- `ONBOARDING_STEPS`, `firstRunOnly`, `onboardingGeometry`, `stepTracker`, `buildOnboarding`, `setOnboardingEnabled`, `onboardingButton`, `onboardingChoice`, `onboardingPanel`, `calibrationPanel`, `celebrationBurst`, `readyPanel`. Calibration uses a flat, solid palette track with highlight progress on the panel, not the legacy glass torus. The `tpose-ring` key, 340px outer footprint and centre artwork/caption geometry are unchanged. It returns `setProgress(0..1)` and `setLocked(boolean)` for the host's real service; reaching full progress never infers a lock. Progress redraws only when its bounded value changes. A new lock plays the visual burst and invokes `onLock` immediately once. Pass `onCelebrated` to run after that original burst finishes and hides, if the ring is still locked/live; do not replay the burst just to attach a completion handler. The host owns real calibration and one-time persistence. The default VR instruction includes the approved sentence “You only need to do this once.” The real game passes its own `steps: [{ id, label }]` to `buildOnboarding` (or as the fourth `stepTracker` argument); `ONBOARDING_STEPS` is only the backward-compatible default flow.

`onboardingButton` paints once during construction, using its initial `enabled` state for both ink and the registered target. Pass the initial label/icon/primary/enabled values into the constructor instead of repainting them immediately afterward. Later `setOnboardingEnabled` calls keep their normal repaint behavior; changing a field used by a draw callback still needs a redraw, but host-only metadata does not.

All coordinates preserve the existing 1600×1000 design frame. Package API/source checks do not establish in-engine visual fidelity or physical-headset acceptance. The integration owner runs those checks on both real consumers.

### Shared V6 transition signs

The shared kit owns the approved FLOW, BOXING, TURN LEFT, TURN RIGHT and SWITCH STANCE vector artwork, visual poses and Aqua circular/Winter hexagonal/New Year diamond frame recipe. The supplied Derrick SVGs stay unchanged in the approved assembly design source; their native path data is retained exactly here. Consumers must not maintain another artwork or animation copy.

```js
import { drawTransitionSign } from '@aerobeat/web-ui/menu-kit';
// Inside a kit canvas draw callback; W/H are its logical drawing dimensions:
drawTransitionSign(g, 'boxing', elapsedSeconds, 'aqua', { width: W, height: H });
```

`drawTransitionSign(g, kind, tSeconds, theme = 'aqua', options = {})` paints a complete sign without clearing the canvas. `kind` is `flow`, `boxing`, `left`, `right` or `stance`; `theme` is the V6 artwork family `aqua`, `winter` or `newyear`, not an application world-theme ID. A Frutiger Aero world keeps its actual world theme and the existing native V6 Aqua artwork family; passing `frutiger-aero` directly is invalid and does not select or restyle the world. Default dimensions are the canvas's raw pixel dimensions. Pass logical `width`/`height` when the context is already scaled. Time is supplied by the host: repeating it pauses, reducing it seeks and zero restarts. The V6 preview loops by default; `loop: false` plays once and holds. Optional `durations: {flow, boxing, arrow, stance}` uses positive integer milliseconds, with defaults 2400/2400/600/1000; stance is one-way, so its looping round trip takes twice that duration. `targetStance: 'left_front'` reverses the stance direction. No timer, animation loop, input or gameplay service is created. The caller redraws its existing plate through its own update loop.

Renderer and HUD consumers can import the engine-free `@aerobeat/web-ui/transition-signs` leaf. It exposes the same canvas helper plus `paintTransitionSign(g, kind, phase, theme, boxingDurationMs)` for the original y-up native ink, the existing pure cue timeline/pose helpers and canonical themed frame geometry. The phase painter requires the caller's original centered/y-up transform and separate 3D frame; it preserves the approved white dark-outlined label and no text box. `transitionFrameLayers(theme)` supplies four back-to-front `{radius, z, depth, sides, rotation, color}` descriptors with display/sRGB colors. `transitionSignFrameGeometry(theme)` supplies native positions and linear RGBA colors for the engine's mesh adapter. Import this leaf rather than the web-ui root to avoid a renderer/UI runtime cycle. The host still owns cue windows, world placement, visibility, camera and resource disposal.

The flat canvas helper paints the canonical front-frame recipe; it does not simulate the renderer's depth or perspective. Its local built-browser proof is not actual HUD/mock adoption or physical-headset acceptance.

### VR type and target scale

Import the shared scale from `@aerobeat/web-ui/menu-kit` rather than copying values into a screen or lint:

```js
import { TEXT_MIN, BODY, H3, H2, H1, TARGET_MIN, TARGET_HAND, TARGET_GAP } from '@aerobeat/web-ui/menu-kit';
```

| Token | Design px |
| --- | ---: |
| `TEXT_MIN` | 25 |
| `BODY` | 38 |
| `H3` | 40 |
| `H2` | 45 |
| `H1` | 55 |
| `TARGET_MIN` | 75 |
| `TARGET_HAND` | 94 |
| `TARGET_GAP` | 25 |

These are the approved project values for the 1600×1000 menu frame at approximately 40° vertical field of view. One design pixel represents approximately 0.04°. They are not universal CSS-pixel or dp conversions. Derrick's December 6 larger-text revision supersedes the earlier Meta-minimum mapping.

Default canvas text is at least `TEXT_MIN`; generic `T` and `wrapLines` default to `BODY`. Bars, rows, onboarding, tips and derived pill subtitles share the same floor. Explicit custom font sizes are still honored, so hosts must apply their layout lint to custom drawing too.

`onboardingButton` defaults to `BODY` (38px), following the approved December 6 relayout. An explicit `{ labelSize: TEXT_MIN }` still requests 25px. The font reaches the first paint and enable/copy redraws. By default, icons are omitted when the full label needs their space; hosts remain responsible for fitting their copy.

Opt in with `{ fit: true }` to shrink from the preferred `labelSize` (default 38px) to the 25px floor. Fitting reserves the requested icon first, then omits it if needed before ellipsizing unavoidable floor overflow. Copy and enabled redraws recalculate the fit without changing native target geometry or identity. For other labels, import the existing public `fitText(g, text, x, y, { size: BODY, minSize: TEXT_MIN, max: slotWidth })` from `@aerobeat/web-ui/menu-kit`; it returns the selected size and overflow result. `{ outline: true }` draws the secondary outline style. Primary buttons retain CTA fill when disabled, dimmed to a 50% composite over the panel, with opaque label ink chosen for at least 3:1 contrast. The existing native disabled fade is compensated only for these owned styles.

`buildOnboarding` uses outline Back and primary Next. Pass `{ hideBack: true }` to omit Back and its target entirely (`back` is then null); the default retains the existing disabled-Back behavior. On phones, the tracker keeps its circles and shows the current full label once as “Step n of N · Label”. Calibration captions use the approved wider room inside the ring. The same target/callback, state and disposal paths remain in use.

Other sizing options preserve their defaults: `button(..., selected, tab, { labelSize: BODY })`; `panelSwitcher(ctx, { ...options, labelSize: BODY })`; and `homeV2Chevron(ctx, name, x, y, direction, disabled, onSelect, { size: 30 })`. Chevron `size` is the ring radius in design pixels (default 18), not the target diameter. Its arrow scales with the ring; the target grows when needed to contain the ink and is never smaller than `TARGET_MIN`. Header account text follows the approved 24px-inset metrics. Utility tips use the shared 360px two-line default rather than forcing a 180px plate.

`toggle(g, x, y, on, { scale: 1.4, locked: false })` scales its track, knob and stroke together. The default remains 54×30; this is drawing only, so callers still provide the native target. The Premium prompt wraps the full “Part of AeroBeat Premium” copy at 25px without renaming it; its larger panel clears the existing Upgrade target. Use live `palette.error` for error labels. Its light/dark semantic colours meet at least 4.5:1 against the supported nominal panel surfaces; actual scene contrast remains a consumer check.

Selectable native parts are enlarged to at least `TARGET_MIN` in both dimensions. Shared button, tab and chevron helpers also supply compliant geometry to structural hosts. Chevron ink remains smaller inside its 75px plate; there is no separate input loop or hitbox API. Bottom navigation retains its existing target widths and derives their pitch from width plus `TARGET_GAP` in both narrow and wide layouts. World keys use 75px squares on a 100px pitch, with separate digit/back and Done controls. The existing canvas-resolution multipliers and input/state lifecycle are unchanged.

Consumers must relayout for the larger controls and text before accepting a new candidate. Narrow labels still use their existing ellipsis behavior rather than shrinking below the floor. Tooltip content gets a taller two-line plate; hosts must check its placement in their actual frame. Built consumer lint, rendered interaction checks and physical Quest legibility remain separate from producer API/build checks.

### Live panel themes

`setTheme(id)` reskins existing screen parts and persistent `keep:true` bars without rebuilding their layout or targets. Newly added parts inherit that choice. `themeList()` returns `{ id, baseId, label, border, adminOnly, previewImage }` rows. The four normal IDs are `frutiger-aqua`, `frutiger-aero`, `winter-holidays` and `new-years`. Each border study has a separate ID, such as `frutiger-aero--aero-aurora`, and `adminOnly:true`.

The host must enforce its **real account entitlement policy** when listing, saving and resolving variant IDs; hiding rows alone is not authorization. The kit has no account service and its metadata does not authorize access. Show separate eligible theme rows, not a public border selector. The optional `setTheme(id,{border})` argument is an internal convenience; invalid or incompatible choices return `false` without changing the current theme.

Pass real host preview records to `themeList([{id,previewImage}, ...])`. Variant rows may use their base theme's preview. Missing previews are `null`; the kit supplies no review-page URLs, synthetic image or preview renderer. The host also loads the selected row's `baseId` world through its normal theme loader; `setTheme` changes menu appearance only.

Bind motion and environment truth when creating the kit:

```js
const kit = createKit(menu, pc, {
  isMotionPaused: () => hostSnapshot.menuMotionPaused,
  isReducedMotion: () => hostSnapshot.reducedMotion,
  getEnvironmentTexture: () => getLoadedThemeSkyTexture(),
});
```

These callbacks are host-provided reads, not new SDK services. Without overrides, reduced motion follows the operating-system preference, motion is unpaused, and the environment comes from the existing bound sky material's `uSky`. Supply the environment callback if the host replaces that material. Dispose the kit through its existing `dispose()` API.

Winter bulbs and New Year gold shapes are painted into each part's existing content texture once per redraw. The frame shares that texture. The three animated Aero borders use the same native slab. Animation advances only a shader time uniform; paused/reduced-motion time stays fixed. The native padded slab, part dimensions, content plane, cover scrim, footer and hit regions do not move. A 10px decorated rim with 18/8px canvas masks fits inside the existing face. No scene, camera, mesh, frame loop or per-frame canvas upload is added.

API/unit checks and an in-memory Vite build are source proof only. The owning application's real flat and VR checks are required before claiming the themes render correctly.

## Shared navigation and reusable controls

All helpers below create ordinary parts in the same menu kit. They add no renderer, scene, controller loop or service state. Import them from `@aerobeat/web-ui/menu-kit`.

For the approved expanded footer, pass `buildHomeV2Bars(ctx, { account, utilities, navOption: 'a', selected, onSelect })`. `NAV_OPTIONS.a` and `.b` expose the approved five-item arrangements and More rows. Wide labels default to `H3` (40px); phones measure both arrangements and step down only as far as 25px, widening the bar if necessary. `navLayout(narrow, options)` exposes the measured result. Optional `width` is a minimum, not a clipping cap: use 960 for an explicitly wide bar, but leave the default for adaptive phones. Existing calls without `navOption`, `labelSize` or `width` keep legacy geometry. The returned bars also expose `closeMore()`, `isMoreOpen()` and `dispose()`. Selection updates close More before repainting. Call `dispose()` before manually removing the bars; normal kit disposal also cleans up.

| Helper | Contract |
| --- | --- |
| `fitText(g, label, x, y, options)` | Starts at `size` (default 38), fits down to `minSize` (never below 25), then calls normal `T` once. Returns `{size, width, fullWidth, overflow}`. If it still overflows at the floor, enlarge/wrap the host layout or explicitly accept the reported ellipsis. |
| `modalPopup(ctx, options)` | `name`, centre `x/y`, padded `w`, `rows: [{key,label,icon}]`, `selected`, `labelSize` (default 40), native `keepTargets` IDs, `onSelect(key)`, `onClose`. Returns `{parts, close, isOpen}`. Rows are 75px high, 25px apart, with 24px panel padding. It mutes other enabled native targets and closes before selecting. Call `close()` on route/teardown; kit disposal also closes it. |
| `buttonRow(ctx, options)` | Label-measured `rows: [{key,label,primary,disabled}]` in `x/y/w`, with `onSelect(key)`. Returns `{parts,labelSize,update(rows)}`. Starts at 38px with a 25px floor; geometry and targets remain stable during updates. Recreate if replacement copy needs a different layout. |
| `checkbox(ctx, options)` | `name,x,y,w,label,checked,disabled,onChange(checked)`. Returns `{parts,part,update({checked,disabled,label})}`. A native 75px selectable row; host owns persistence. |
| `progressBar(ctx, options)` | `name,x,y,w,value,label,hint,error`. Host-driven fraction is clamped to 0–1; no timer or target. Returns `{parts,part,update(patch)}`. |
| `arrowScrollList(ctx, options)` | `name,x,y,w,rows,visibleRows,offset,selected,disabled,onSelect(key),onMove(offset)`. Returns `{parts,rows,arrows,update(patch),move(delta),getOffset()}`. Stable native slots use 75px targets and 25px gaps; absent rows and boundary arrows are disabled. This is discrete paging, not a replacement for the existing continuous scroll tween. |

`glyph` also accepts `plus`, `create` (circled plus), `record`, `more` and `warning`. Existing size/ink arguments remain in design pixels; the warning disc uses live CTA fill and the supplied ink for `!`. Hosts still own actual field/list/upload/workout state, route actions, fitting and rendered-theme verification.

## Product Presenter API

`src/elements/aero-product-presenters.js` exports the Task 9 presenter set and the single `aero:ui:intent` event contract:

- `aero-beatsaver-browser`: bounded search/latest/results/detail/version, remote Preview/Stop and local-ZIP-picker intents. Populated map results are one native radio group checked from a valid `selectedMap.mapId`, otherwise the first result. Compact detail is version-level Preview, Version and Download only: singleton Version is a labeled static value and two or more versions use one native select. The game picks the difficulty chart automatically, so neither mode shows a Difficulty select or difficulty names; default development import needs only a selected version.
- `aero-content-import-progress`: acquisition/conversion/persistence progress and cancellation intent.
- `aero-content-library`: authored packages, bounded quota truth, select/export, compact local Preview/Stop, and explicit two-step delete-confirmation intents. Default mode retains per-package development management. Compact Music consumes bounded downloaded-song collection summaries, renders one checked song/version radio, and exposes Preview, Export and collection Delete exactly once for the selected song. Difficulty packages are siblings inside one song entry; Preview and Export use the song's active package. Selected-song `Reimport` sits beside `Reimport All` and stays visible but disabled when private persisted BeatSaver provenance is unavailable; it emits only the selected collection ID. Legacy package summaries become independent singleton song choices.
- `aero-calibration-badge` and `aero-calibration-screen`: automatic T-pose waiting/holding/cooldown/ready/loss composition and explicit reset intent.
- `aero-grid-playfield`: visible shared 4×3 renderer host; `getRenderSurface()` is the public attachment seam.
- `aero-flow-hud`, `aero-boxing-track-hud`, `aero-boxing-spatial-hud`: mode-specific presentation only; the Flow presenter uses the exact visible `Flow` label (backed by `flow_colliders_v1`) while preserving its public element name.
- `aero-tracking-pause` and `aero-resume-countdown`: tracking-loss/recalibration and frozen-time countdown overlays.
- `aero-background-environment`: cosmetic environment state; loading/fallback policy remains external.
- `aero-session-actions`: compact native Start/Test action row. It consumes bounded `downloadedPlayable`, `activeAction`, `pendingAction`, and decoded `modelDownloadProgress` byte truth; gates both actions with one minimal Music prerequisite; and emits empty-payload `session-start`/`session-test` intents. Pending Play shows only an indeterminate native bar before valid bytes, then that bar with an adjacent bare percentage of received pose-model bytes (100% is not pose readiness); only a fully received, verified model with an explicit `almostReady` flag replaces that number in the same slot with `Almost Ready` while the bar stays full. The runtime may still be downloading or initializing. The existing queued-Test message remains when Test is truly queued; non-model errors and private/GPU statuses retain their existing presentation. It never receives packages, media, camera, score, or session services.
- `aero-visual-test-transport`: compact bottom transport for Visual Test and active Play. Its exact immutable state is `{ active, playing, currentMs, durationMs, musicVolume, soundVolume }`; it is hidden when `active` is false, clamps time to a bounded duration, and presents Play/Pause, a native timeline, right-side total-minute `mm:ss` timecode, a non-muting volume button, a T-pose Calibrate button, and a Fullscreen button. The volume button toggles a stable accessible popover with Music/Sound vertical native ranges (`0..1`, step `0.01`, default `0.5`) and deterministic inclusive `0.04` magnetic snapping at `0`, `0.5`, and `1`. It emits empty `visual-test-play`/`visual-test-pause`/`visual-test-calibrate`/`visual-test-fullscreen`, exact `visual-test-seek` `{ milliseconds }`, and exact `visual-test-music-volume`/`visual-test-sound-volume` `{ volume }` intents. Beginning a scrub requests Pause once; release never infers resume. UI owns only ephemeral popover state; assembly owns audio, persistence, generation binding, seek coalescing, timeline synchronization, camera/calibration recovery and rendering.
- `aero-fullscreen-button`: child-owned user-gesture `fullscreen-request`/`fullscreen-exit` intent and public state.
- `aero-capabilities-panel` and `aero-error-panel`: capability/limitation and user-safe diagnostics.
- `aero-prototype-selector`: the default, omitted-`scope` mode exposes exactly five development choices: `Flow` (the sole Flow mode, backed by `flow_colliders_v1`) and all four internal Boxing ruleset/recipe combinations, alongside bounded `profileClasses` states for `live_visual`, `between_run_ruleset`, and `converter_regeneration`. Flow preserves profile ID `flow` and ruleset `flow_colliders_v1`; the retired Flow Grid and Flow Colliders labels no longer appear in product copy. Each state consumes the exact public seven-field tuning identity (`schema`, `version`, ID/version, bare SHA-256, class, regeneration truth) and may separately label the host choice as experimental; visual choices apply immediately, scoring choices are disabled with a live reason during play/countdown and enabled between runs, and converter telemetry distinguishes selected/applied/pending hashes plus regeneration truth. Product embeds may instead set `scope="gameplay"` for exactly `Flow`, `Boxing Lanes`, and `Boxing Grid`; a Boxing selection also shows a separate `Conversion` native-radio group containing `Balanced Height` and `Source Height`. The exact `selectedProfileId` snapshot deterministically selects the corresponding ruleset and recipe, while invalid or omitted snapshots fall back to Flow (backed by `flow_colliders_v1`). Flow omits Boxing conversion and exposes the existing Flow obstacle choices. Scoped views omit development metadata and management controls. Import/export/reset and profile-selection intents retain scalar identity fields only; the host resolves and owns profile bundles.

Intent details are `{ type, payload }`. Payloads contain scalar IDs/query values only. Scoped Gameplay emits `gameplay-mode-select` with exactly `{ rulesetId }`; the value is one of `flow_colliders_v1`, `boxing_semantic_track_v1`, or `boxing_spatial_grid_v1`. The Flow mode's Obstacles group emits `flow-obstacle-mode-select` with exactly `{ mode }` for `default`, `no_obstacles`, or `obstacle_visual_only`. The Boxing-only Conversion group emits `boxing-conversion-select` with exactly `{ recipeId }`; the value is `row_family_balanced_height_v1` or `cut_family_source_height_v1`. Assembly combines either scalar intent with its bounded current/retained mode and conversion state and returns the resolved exact `selectedProfileId` snapshot. Flow has no conversion selection, so assembly must retain its last Boxing conversion choice (or establish product policy outside this presenter) before resolving a Flow-to-Boxing mode intent; this UI does not choose a conversion winner. The UI never emits a combined variant, package, or profile object. Compact BeatSaver Download carries exact `mapId`/`versionHash`; default development import carries the same two IDs. Compact downloaded-song selection carries `collectionId`, Preview/Export carry `packageId`, and Delete carries `collectionId`. Raw `File`, ZIP/audio bytes, media objects, screenshots, provider DTOs and service objects never leave UI. External snapshots are narrowed into immutable JSON-like records without executing accessors. Visual Test transport state rejects accessors, prototypes, symbols, extra fields and non-finite/negative values; no package, media, service or authored-event object crosses its boundary.

Every product presenter supports the provider-neutral boolean `compact` property/`[compact]` attribute for gameplay drawer composition. Compact product mode limits visible copy to human option and required group labels (including Boxing `Conversion`) and true action labels, plus concise errors, import progress/cancel, and blocking limitations. Compact remote Music has no pre-download Difficulty. Compact local Music shows concise downloaded-song radios and one selected-song Preview/Export/Delete area; repeated difficulty packages stay inside their song collection and no Play action is rendered. Author/map/package IDs, mapped-by details, redundant selected-item details, storage/quota, variant counts, schema/version/hash/development metadata, explanatory copy and nonerror status copy remain visually suppressed while accessible control names and live announcements are preserved. Controls remain native, keyboard-operable and at least 42px high. Removing `[compact]` restores the exact default presentation without changing presenter state or emitting intents. Drawer open/close and hamburger ownership remain with assembly. The current `aero-game` shell also owns the raw top action markup; its Task 4 integration must replace that markup with `aero-session-actions`, project exact selected-downloaded-package readiness plus active/pending mode truth, and map `session-start`/`session-test` to generation-bound orchestration. Camera, calibration, Preview stop, audio, scoring, and menu pause/restart behavior remain assembly responsibilities.

Existing reusable primitives remain exported: `aero-button`, `aero-select`, `aero-status-panel`, `aero-media-pose-preview`, and `aero-pose-flow-panel`.

## Lifecycle, accessibility and embedding

- Product presenters attach DOM/listeners only while connected and remove delegated listeners on disconnect; reconnect installs one listener set. Applying exact equivalent narrowed snapshot data is idempotent and preserves the same native controls and focus; genuinely changed snapshots retain existing identity-based focus restoration. Calibration composition preserves the same media preview and renderer surface across snapshot updates.
- Components fill their assigned parent and never assume `100vh`, body ownership, routes, or browser history.
- Controls use native keyboard semantics, visible focus, touch-sized targets, labels and live regions. Prototype radios use roving arrow-key selection; tracking pause moves focus into its alert dialog and restores it afterward. Desktop, 390px portrait and phone-landscape layouts are exercised in Chromium.
- Platform reduced-motion preferences suppress component transitions; gameplay animation policy remains with renderer/theme owners.
- Stable selected `::part` surfaces support controlled direct-embed theming. Arbitrary slots are not an integration contract.
- Assembly consumes public setters and events; it must not traverse component shadow roots.

## Adjacent Repositories

- `aerobeat-web-contracts` owns public element names, ruleset/recipe IDs, snapshots and host/iframe contracts.
- `aerobeat-web-style` owns generic theme tokens consumed through CSS custom properties.
- `aerobeat-web-renderer` owns the PlayCanvas gameplay and landmark-overlay renderer attached through stable UI canvas surfaces.
- `aerobeat-web-video` owns camera/video lifecycle consumed by the preview presenter.
- `aerobeat-web-vendor-beatsaver` owns browser provider acquisition and inspection.
- `aerobeat-web-content-authoring` owns conversion, persistence and export.
- `aerobeat-web-assembly` composes presenters and owns `aero-game`, commands, fullscreen execution and service policy.

Runtime code imports only documented public package exports. Do not import sibling `src/`, testbed, internal or vendor-native surfaces.

## Testbed and validation

Component scenes live under `.testbed/scenes/`; representative state modules live under `.testbed/debug-data/`. Generated testbed links and installed modules remain uncommitted.

Run:

```bash
npm run check
npm test
npm run test:browser
npm pack --dry-run --json
```

Validation covers strict JSDoc/no-escape and public imports, named-component scenes, existing media-pose composition, product intent privacy, bounded BeatSaver results, content/calibration/gameplay/profile states, 390px layout, focusable names, live regions, reconnect listener exactness, package allowlisting and zero warning/error console noise.

For the shared V6 migration, run `npm run check:transition-signs` and `npm run check:transition-signs:browser`. These dedicated checks compare against the approved renderer history and original mock rather than copied expected artwork. `TRANSITION_SIGNS_REFERENCE` selects a renderer checkout containing commit `1fd68545d039653654711e3b92f9d03d545871a3` and installed PlayCanvas (default sibling `.mixed-engine-renderer`). `TRANSITION_V6_HTML` selects the approved V6 HTML (default sibling `.mixed-direction-plan/.plans/mockups/transition-cue-v6.html`). The browser check makes a genuine Vite build of the public leaf and retains actual/reference/diff PNGs, token and motion results in `.tmp/transition-signs-zrd/`. These reference-dependent migration checks are explicit commands, not a new gate on unrelated component checks. Native ink parity does not prove a flat frame is pixel-identical to the 3D renderer or establish actual HUD/headset acceptance.

Implementation decisions remain in `docs/decisions/`. Public contributor/user documentation belongs in `aerobeat-web-docs` after acceptance.

## License

The code is [MIT](LICENSE), Copyright (c) 2026 Gambit Games LLC.

AeroBeat, the AeroBeat logo and AeroBeat art are trademarks of Gambit Games LLC. The open-source license covers the code only and grants no right to use the AeroBeat name or branding; forks must use a different name.
