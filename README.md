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

## Native screen presenters (additive)

`@aerobeat/web-ui/screens` exports `createHomeScreen`, `createLibraryScreen`, `createSearchScreen`, `createPreviewScreen`, `createSettingsScreen`, `createAccountScreen`, `createAccountPrivacyScreen`, `createFriendsScreen`, `createAudioScreen` and `createAchievementsScreen` for shared native screen bodies. They use an already-created menu kit; they do not create a world, register Web Components, fetch content or start application services.

```js
import { createHomeScreen } from '@aerobeat/web-ui/screens';
const screen = createHomeScreen({ kit, menu: kit.menu }, { model, actions });
screen.reveal({ delay: 0.15 });
screen.update(nextModel);
screen.remove();
```

The host supplies read-only display records, stable IDs and already-decoded artwork, plus named intent callbacks. It owns fixtures or real services, routing, account/entitlement, calibration admission, XR/fullscreen actions and authoritative asynchronous outcomes. Unknown real statistics stay unknown, not fixture zeros. See `src/screens/menu/contracts.js` for the Home model/actions. The presenter owns only its body parts and presentation motion; `remove()` is idempotent and leaves the host kit and persistent shared bars alive. Candidate creation/reveal and failed-allocation cleanup stay on the normal host lifecycle. Call trusted gesture actions synchronously; do not defer XR entry through an asynchronous presenter wrapper.

`HomeModel` and `HomeActions` are also available as JSDoc types from the public screens entry. The required model groups are `progress` (nullable goal/completed/level/points and weekday states), `rows` (stable row/card IDs and decoded artwork), `feed` (`ready`/`loading`/`empty`/`error`), and `friends`/`activity` (status, display copy and records; `unavailable` is also allowed). Host adapters supply truthful reaction counts/selection/enabled state, join availability and hover song display data. They do not pass stores or service objects.

Optional named actions are `openPlaylist`, `openAchievement`, `joinFriend`, `openFriends`, `react` and `retry`; missing actions disable their affordances. Card/social actions receive stable IDs plus the actual native part/input. `selectPanel(panel)` and `selectCommunity(tab,part,input)` optionally report local presentation selection. The existing panel-switcher API supplies only its key. `initialPanel`/`initialCommunity` seed that local state on creation. Matching model updates repaint changed fields without replacing native parts; content topology or layout changes stage a replacement before removing the prior body.

`createLibraryScreen({kit,menu},{model,actions})` uses the same handle and ownership rules. Public JSDoc types `LibraryModel`/`LibraryActions` describe supplied rows/cards, feed status (`ready`, `loading`, `empty`, `error`, `unavailable`) and optional authored two-/three-row view. Empty ready data renders an empty state. Cards use decoded artwork and nullable completion/hover metadata; local scrolling never fetches content. `selectLibraryItem(id,part,input)` is the optional synchronous selection intent; `retry(part,input)` waits for a host snapshot instead of claiming success. The host resolves the ID to its original entry: a mock workout may open Preview, while real Library entries can be downloaded songs, removed-content cards or navigation. No universal playlist/playback promise or new game capability is implied. Missing callbacks and supplied disabled entries gate their controls. See `src/screens/menu/library-contracts.js` for the exact record shape.

`createSearchScreen` uses `SearchModel`/`SearchActions` from `src/screens/menu/search-contracts.js`. The host supplies query/typing state, six filter-option groups (`genre`, `artist`, `creator`, `tag`, `time`, `source`), results, selected detail, honest feed status and optional real paging. Provider's All providers/AeroBeat/BeatSaver choices are supplied, not a fake catalog. `requestQuery(value,part,input)` opens the host's existing text-entry service and may return silent cleanup; the host owns drafts, length, change/submit/cancel policy and all query/filter results. The presenter never creates another keyboard. Named selection/bookmark/open/detail-item/page intents carry stable IDs and real native input; no optimistic domain changes occur. Filter tabs, panels and scrolling are local presentation state.

`createPreviewScreen` uses `PreviewModel`/`PreviewActions` from `src/screens/menu/preview-contracts.js`. Hosts supply playlist/song display records, effective mode/modifiers/difficulty/Charts/theme, real readiness/progress, source logo/mapper badges, unavailable/skipped counts and per-song override truth. Difficulty is free. Charts offers Auto/AeroBeat/BeatSaver; a host-supplied `chartsLocked` displays Boxing's AeroBeat-only rule. The native song editor exposes Play/Skip, difficulty, Charts and Use playlist settings. Its open/close state is local; chart eligibility, exact-difficulty provider fallback, athlete/playlist persistence and playback preparation remain host responsibilities. `setSongSkipped`, `setSongDifficulty`, `setSongCharts` and `usePlaylistSettings` use stable song IDs; playlist choices/start use explicit named callbacks. Missing callbacks or supplied disabled/readiness flags gate actions instead of pretending success. Provider sources are resolved display facts, not inferred from the requested preference. These approved Preview additions still require normal host integration and visual review; old mock screenshots do not prove them.

`createSettingsScreen` uses `SettingsModel`/`SettingsActions` from `src/screens/menu/settings-contracts.js`. The host supplies ordered entries (`id`, `label`, `disabled`, `locked`), including only eligible Family rows or actual game group IDs. Optional title/message/version copy comes from the host; omitted copy adds no UI. The shared list keeps native columns, target/text floors, clipping, scrolling and bottom chevrons. `selectSetting(id,part,input)` runs synchronously; the host maps the ID to its existing route or operation and still enforces age, rights, capability and entitlement rules. Disabled/missing callbacks gate input. Locked entries use the existing kit Premium prompt and host upgrade callback, not protected selection. Account and Options are separate bodies; the Settings list does not introduce a route/provider registry or persist settings.

`createAccountScreen` uses `AccountModel`/`AccountActions` from `src/screens/menu/account-contracts.js`. Hosts supply guest/signed-in state, account labels and decoded avatar, nullable progress facts/normalized trend points and ordered rows with stable IDs. Unknown facts stay unknown; no sample identity, progress or trend curve lives in the presenter. `signIn(part,input)`, `selectAccountItem(id,part,input)`, `openProgress(part,input)` and optional standalone `back(part,input)` remain synchronous host intents. Supplied disabled flags and missing callbacks gate controls; locked rows use existing kit upgrade policy rather than protected selection. Hosts own real identity, payment, sign-out, age/privacy/rights and route outcomes. Shared chrome stays external; `showBack` opts into the source's standalone Back when appropriate.

`createAccountPrivacyScreen` uses `AccountPrivacyModel`/`AccountPrivacyActions` from `src/screens/menu/account-privacy-contracts.js`. It is the Account sharing-preferences page, not multiplayer Safety/Data or the game's different capture/region page. Hosts supply ordered preference IDs, copy, boolean values, disabled states and optional restriction labels. `setPreference(id,nextValue,part,input)` requests a change synchronously without changing display truth. A restriction label independently blocks input and paints its reason; an age restriction never becomes a Premium upsell. Optional message and standalone Back are host-supplied. Real age/privacy policy and persistence remain outside this presenter.

`createFriendsScreen` uses `FriendsModel`/`FriendsActions` from `src/screens/menu/friends-contracts.js`. Eligible host-supplied sections cover Activity, You, Code, Add, Requests, List and Referrals. The host supplies feed ordering, stable activity/reaction/request/person IDs, nullable progress, decoded QR/avatar artwork, truthful referral copy, code entry/readiness and restriction states. Named synchronous callbacks forward those IDs and the actual native part/input; no reaction, accepted request, removed friend or referral benefit is invented locally. Keypad paging is presentation state; code values, sending, sharing, confirmations and actual outcomes stay host-owned. Missing callbacks and supplied restrictions gate input, without turning an age/privacy restriction into a Premium prompt. Optional standalone Back and guest Sign in reuse the native layout; persistent chrome stays external.

`createAudioScreen` uses `AudioModel`/`AudioActions` from `src/screens/menu/audio-contracts.js`. The host supplies Music and Sound Effects display values (nullable), optional formatted labels, readiness and per-direction disabled flags. `adjustVolume(channelId, delta, part, input)` forwards the authored -2/+2 display-step intent without local volume changes or an assumed underlying 0–10 domain. The host maps, clamps, persists and applies real audio. Unknown/unready values, missing callbacks and supplied disable flags gate native input.

`createAchievementsScreen` uses `AchievementsModel`/`AchievementsActions` from `src/screens/menu/achievements-contracts.js`. The host supplies every stable milestone ID, title, detail, selected highlight and animation request. Cards remain informational; they do not grant or select achievements. The existing kit flash runs on an initially selected animation request or a rising selected/animate event, not on identical updates or a retained event's structural rebuild. Overflowing supplied cards use native clipped scrolling and bottom chevrons. Both utility screens optionally expose standalone Back while persistent chrome and routes remain host-owned.

Hosts migrating any shared screen must import this public export rather than copying its layout. The mock's normal build resolves the producer export; game review builds consume the latest **approved** producer pin through existing supplier staging. This is not automatic deployment or permission to bypass immutable release pins. Host adoption and visual acceptance are validated separately; this producer export does not imply those checks passed. Existing Web Component/default/menu-kit exports are unchanged.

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
- `part`, `button`, `rowBackground`, `text`, `chevron` (also `homeV2Chevron`), `disableTarget`, `calibrateIcon`, `header`, `bottom`, `buildHomeV2Bars`. Bars receive display account `{ label, subLabel, initial, onSelect }`, utility actions `[{ id, icon, onSelect, tip, selected, locked }]`, navigation `items: [{ key, label, icon }]`, `selected`, and `onSelect(key)`. `buildHomeV2Bars` returns the same parts array plus `bars.update({selected, utilities})`, which redraws existing parts in place. Utility patches match existing IDs and update supplied `icon`/`onSelect`/`selected`/`locked` fields; omitted fields stay unchanged. Optional `selected` paints the existing highlight outline; `locked` uses the existing crown, dimming and Premium prompt, suppressing protected actions and the selected outline. Both default to false. Hosts own the state: activation only invokes the supplied action, never optimistically changes it. Parts, targets, tips and geometry do not change; adding/removing utility slots requires rebuilding through the host's normal lifecycle. No account/tier fixtures, screen routes or fullscreen execution are embedded. Caller owns persistent keep/reveal and scroll/clipping lifecycle.
- `avatar`, `check`, `clipped` for shared initials, selection marks and measured ellipsis. `movingPart(ctx, part, viewports, optionalPartsSet)` accepts one live viewport or an array and returns `move(x,y,busy=false,absent=false)`. Partial/busy rows keep native targets disabled without losing intentional `part.baseFade` (grey Preview rows stay grey). `scrollMotion(menu, initial, limit, commit, apply, optionalMotionsSet, optionalOwner)` supplies one 300ms tween for Home, Search and Preview. Progress advances at most 50ms per frame, so a long render stall extends the wall-clock duration instead of skipping the visible slide; ordinary frame timing and easing are unchanged. Remove any consumer-side frame-cap wrapper when adopting this shared behavior. `limit` may be a live function and `reset(value)` clamps immediately. The host owns the registry Sets and calls `tick(now)`, or uses `attachScrollTicker(menu, motions, parts)` and its returned cleanup. There is no separate Preview renderer/tween.
- `hoverTip`, `updateV2Common`, `scrollFadeMask` and `scrollViewport` for shared hover text and clipped-content hints. `scrollViewport(g,W,H,viewport,{axis='y',offset=0,contentSize,peek=18,edge=18},draw)` clips/translates content and fades only edges with more hidden content. The callback paints from content origin (0,0). Use a content-only canvas part, not the panel background, and reserve peek margins inside the owning panel. Its returned `viewport` includes decorative peeks; keep native input clipping on returned `inputViewport` and disable partial/busy rows with existing `movingPart`. Repaint through the existing scroll callback/tween. The helper creates no parts, targets, listeners or disposal work.
- Frozen `NARROW`, `isNarrow(menu)`, `narrowFramedScreens`, `panelSwitcher(ctx,{id,tabs:[{key,label}],selected,onSelect})`. Automatic MOBILE selection is shared by switchers, onboarding, bars and framing. Multi-panel MOBILE menus show one themed text-tab switcher; the host builds **only** its selected panel within live layout bounds, with24px inner padding. Single-panel, DESKTOP and XR calls return no switcher. Selection and refresh remain callbacks. Shared IDs are `v2`, `search`, `preview`; no screen content is embedded.
- `attachMenuFraming(menu,nav,{isMenuVisible,framedScreens})` uses the existing camera to fit both axes of the live MOBILE frame, retaining tall-phone framing. Visibility truth is required. It writes no camera pose, never writes FOV in hidden gameplay/XR, restores wide-menu framing once on a visible flat transition, and returns listener cleanup. Host menu runtime still owns world, camera and gameplay transitions.
- `ONBOARDING_STEPS`, `firstRunOnly`, `onboardingGeometry`, `stepTracker`, `buildOnboarding`, `setOnboardingEnabled`, `onboardingButton`, `onboardingChoice`, `onboardingPanel`, `calibrationPanel`, `celebrationBurst`, `readyPanel`. Calibration uses a flat, solid palette track with highlight progress on the panel, not the legacy glass torus. The `tpose-ring` key, 340px outer footprint and centre artwork geometry are unchanged. Pass `calibrationPanel(ctx, {caption:false})` to omit both idle and locked text inside the ring when the host displays its own status below it; the default remains `caption:true`. This changes no progress, lock, celebration or input behavior. It returns `setProgress(0..1)` and `setLocked(boolean)` for the host's real service; reaching full progress never infers a lock. Progress redraws only when its bounded value changes. A new lock plays the visual burst and invokes `onLock` immediately once. Pass `onCelebrated` to run after that original burst finishes and hides, if the ring is still locked/live; do not replay the burst just to attach a completion handler. The host owns real calibration and one-time persistence. The default VR instruction includes the approved sentence “You only need to do this once.” The real game passes its own `steps: [{ id, label }]` to `buildOnboarding` (or as the fourth `stepTracker` argument); `ONBOARDING_STEPS` is only the backward-compatible default flow.

Shared header hover labels are **Personal Settings**, **Fullscreen**, **Calibrate**, **Volume** and **Show Surroundings**. Every `hoverTip` prefers above its live source, then automatically tries below, left and right to stay inside the actual camera viewport. The Premium prompt shares this fit, including its frame, Close bubble and Upgrade button. Fit follows source motion, camera changes and both XR eyes through normal fades; oversized custom footprints scale together. No header-only placement override is needed. A mode utility changing to a VR icon retains its supplied VR tip (or Enter VR/Exit VR). Native parts, targets and callbacks stay in place.

Search filters can use `glyph(g,kind,cx,cy,u,ink)` with `genre` (music note), `artist` (the existing microphone), `creator` (pencil), `tag` (price tag), `time` (clock) and `cloud` (Provider). They follow the existing theme ink and profile stroke floors. Hosts own icon-only buttons, filter state/actions and the visible `hoverTip` names Genre, Artist, Creator, Tag, Time and Provider; the kit adds no filter values or service.

Vertical list Up/Down controls always form a centred horizontal pair **beneath the list**, never beside or above it. Reserve their full native target size and the profile gap below the final row. `arrowScrollList` supplies this placement. `scrollViewport` only clips/fades content, so its consumers position the pair themselves; caller-positioned `chevron`/`homeV2Chevron` follows the same rule when used for list paging. Generic directional controls retain their other non-list uses.

`glyph(g,'fullscreen',cx,cy,u)` and the flat fullscreen utility use Derrick's supplied white artwork, not a palette recolour. `FULLSCREEN_ICON_SVG`, `FULLSCREEN_ICON_PATHS` and `drawFullscreenIcon(g,x,y,size)` expose the same synchronous art. The raw `assets/fullscreen-icon.svg` and exported SVG preserve all347 supplied bytes (SHA256 `df5bf9d04f3ed0212e54a8faa96652459d2f11629ba4b707227553f38fc2b8b3`); normal profile stroke floors still apply after scaling. Headset/Exit VR artwork is unchanged.

`glyph(g,'show-surroundings',cx,cy,u)` paints Derrick's supplied white artwork synchronously. `SHOW_SURROUNDINGS_ICON_SVG`, `SHOW_SURROUNDINGS_ICON_PATHS` and `drawShowSurroundingsIcon(g,x,y,size)` expose it; the raw `assets/show-surroundings-icon.svg` and exported SVG retain all260 supplied bytes (SHA256 `05979aeebd6fab086d7e08ab04fe1fc1da0fd7362975525e1eba9bf0eaa90f26`). The two filled/outlined paths and unstroked circle keep their geometry, white ink and profile stroke floors in every state. Add a header utility with `icon:'show-surroundings'`, `selected:surroundingsEnabled`, `locked:!hasPro` and the host's action; it gets the exact **Show Surroundings** hover label. Patch those booleans through `bars.update({utilities:[{id,selected,locked}]})` after authoritative host state changes. The kit neither inserts the slot nor owns AR capability, entitlement or renderer state; locked activation uses the normal Upgrade route rather than calling the protected action.

Both built-in navigation options and the default seven destinations follow **Home, Search, Library, Lobby, Create, Recordings, Settings**; constrained layouts use the first four plus More, with the last three in that order. Explicit host-supplied item order remains supported.

`calibrationPanel(ctx,{caption:false})` omits all in-ring status copy **and** the lock celebration's `Locked!` label/pill, so the host can show its own status below. Default captions and `Locked!` remain unchanged. Ring/T-pose/sparkle artwork, geometry, lock callbacks,800ms celebration and input behavior are unchanged; there is no separate calibration label option.

`readyPanel(ctx,{celebrationLabel:false})` omits only the celebration's text pill. The default remains `All set!`; a custom string is also supported. Direct callers can pass `false` as the fifth `celebrationBurst(kit,name,x,y,label)` argument. Burst artwork, timing, callbacks, parts, geometry and Continue are unchanged. Hosts should use this option instead of clipping the shared burst artwork to hide its label.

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

### Device profiles and shared layout

The shared kit separates MOBILE, DESKTOP and VR. Coordinator434's December 8 amendment selects MOBILE in flat mode when aspect < 0.6 **or** fitting the DESKTOP frame would render its 18-design-pixel minimum text below 12 CSS pixels. Thus 768×1024, 900×900 and 1024×768 use MOBILE; 1280×800 uses DESKTOP. Automatic XR selection stays VR. Explicit profiles still override automatic selection. Import profile values instead of copying numbers into screens or lint:

```js
import { createKit, SIZE_PROFILES, STROKE_MIN, menuLayout } from '@aerobeat/web-ui/menu-kit';
const kit = createKit(menu, pc); // XR → VR; narrow aspect or small rendered desktop text → MOBILE
// Optional explicit selection and VR-only area tuning:
// createKit(menu, pc, { profile: 'vr', vrScale: { width: 1.5, height: 1.5, sideYawDegrees: 16 } });
const { metrics, layout } = kit;
```

| Design-pixel token | MOBILE | DESKTOP | VR |
| --- | ---: | ---: | ---: |
| `TEXT_MIN` / `BODY` | 22 / 28 | 18 / 24 | 25 / 38 |
| `H3` / `H2` / `H1` | 28 / 34 / 44 | 28 / 32 / 40 | 40 / 45 / 55 |
| `TARGET_MIN` / `TARGET_HAND` | 75 / 80 | 56 / 64 | 75 / 94 |
| `TARGET_GAP` | 16 | 16 | 25 |
| `STROKE_MIN` | 2 | 2 | 4 |
| `ICON` | 40 | 36 | 48 |

`SIZE_PROFILES`, its members and `VR_UI_SCALE` are frozen. `sizeProfile(name)` accepts case-insensitive names and rejects unknown ones. The old scalar imports (`BODY`, `TEXT_MIN`, etc.) now mean **DESKTOP defaults**, not universal VR values. Inside a kit draw, text and primitive strokes use that kit's current profile. Explicit custom sizes remain the host's responsibility. These are design pixels, not CSS pixels or universal angular conversions.

Use live `kit.layout` for the frame, equal 24-design-pixel bar insets, unchanged header/footer heights (102/124), and safe `centre: {x,y,w,h,left,right,top,bottom}` bounds between the bars. The layout reserves both adjacent native frame rims (`PANEL_FRAME_OUTSET`, 12px per edge), so they do not consume `TARGET_GAP`.

For flat multi-panel layouts, call `kit.layout.columns([360,760,360])` (or the host's other authored face widths). It returns centred `{x,y,w,h,left,right,top,bottom}` slots in the live centre band. Use the returned widths: they shrink proportionally only when needed to retain the frame's insets. `layout.columnGutter` is `TARGET_GAP + 2 * PANEL_FRAME_OUTSET`, so adjacent native outlines leave exactly the same visible design-pixel gap as the bars. `columns()` preserves the existing single-centre geometry. Recompute slots when the host rebuilds for resize/profile changes. Exact equality is a flat DESKTOP/MOBILE contract; keep the existing projected VR placement and reserve. Nominal VR column coordinates are not a guarantee of equal projected gaps.

In yawed VR, the near edge of a side panel projects taller than its authored bounds. The kit also reserves room for that growth using the host's pixel/depth scale and configured yaw. This conservatively fits any panel contained inside the returned centre, including one as wide as `centre.w`; narrower panels can leave larger visible gaps. Fit content and scroll viewports to the returned shorter `centre.h`. Text/target sizes, panel/control coplanarity, bar geometry and centre width are not scaled. Flat and zero-yaw bounds are unchanged. The pure `menuLayout(menu, {profile, vrScale, viewport?, projection?})` helper needs `projection: {pxPerDepth: menu.context.pxAt(1.75) / 1.75}` for the same reservation; omitting it returns nominal bounds. `createKit` supplies this live perspective scale automatically.

`onboardingGeometry(menu, options)` is also a standalone calculation and forwards those same layout options. Supply the kit's profile, VR scale and projection, or position the host's body from live `kit.layout.centre`. `onboardingPanel` already uses the live bounds. Pairing it with nominal helper bounds can put body controls over the panel's heading in yawed VR.

MOBILE uses a minimum 648×1000 design-pixel frame (600px centre plus insets). Taller viewports expand its height with aspect; shorter or wider viewports keep the 1000px minimum so content space stays valid. The existing flat-menu camera fits **both** frame axes. Tall-phone and VR framing stay unchanged. DESKTOP matches the runtime's fitted 1600×1000 frame. VR defaults to 2400×1500 around the existing centre (800,500), adding space primarily to the centre without scaling the bars or overriding the XR camera. `viewport: {width,height}` lets pure layout callers supply dimensions; normal browser calls use the viewport. Rebuild the host's parts on resize/profile changes; live getters do not relayout already-created parts. `NARROW` is the immutable 648×1000 baseline template, not a substitute for current responsive `kit.layout`.

`attachMenuFraming` still requires the host's real menu-visibility callback and registered screens. It never overrides hidden gameplay or XR cameras. Hosts with their own flat MOBILE camera must fit both the648px width and the returned layout height. For tabs inside the centre, `panelSwitcher` uses the live layout, profile target size and gap.

`STROKE_MIN` exports the common 2px floor; `strokeWidth(requested, metrics)` also respects the profile floor. Common primitives, tracker rings/checks/connectors, panel outlines and canvas frame lines use it. Tracker and calibration canvases render at 3× resolution. Calibration artwork uses Derrick's December 7 supplied SVGs, retained byte-identical. `CALIBRATION_SVG`, `CALIBRATION_PATHS` and `drawCalibrationArt(g,x,y,size,ink)` expose the supplied T-pose figure for the calibration panel, fitted without changing its aspect ratio. The bar's Calibrate utility and `glyph('calibrate')` use the separate supplied bracketed calibration icon. Both shared painters are synchronous on first paint. The rendered calibration icon applies the profile's minimum stroke after scaling; the supplied SVG bytes and paths stay unchanged. The host still owns calibration progress, input gating and persistence.

`buildOnboarding` vertically centres outline Back at the bottom-left and primary Next at the bottom-right of the bottom bar,24 design pixels inside its edges. `{hideBack:true}` omits Back and its target; a lone Next keeps its right-hand slot. `readyPanel` puts Continue in that bottom-right footer slot too, leaving the ceremony's centre panel for selection/content. The host supplies the normal onboarding footer shell. `onboardingButton` defaults to the profile's BODY. `{fit:true}` fits only down to the profile's TEXT_MIN, reserving or omitting the icon before reporting unavoidable ellipsis. Copy/enable redraws retain native target identity and geometry. `{outline:true}` keeps the secondary style; disabled primary buttons retain CTA fill and readable opaque ink. The fixed two-line account header uses a specialized name role capped at30px (never below the profile floor), preserving its 24px internal insets.

All native selectable parts meet their profile's minimum target dimensions. Chevron `size` remains the ink radius (default18), not target diameter; the target contains the scaled arrow/ring. `toggle` remains drawing-only (54×30 by default); the host supplies its native target. Off/locked tracks have an inset outline using the live `palette.mutedText` colour so their boundary stays visible on dark/light panels. Track bounds, thumb and unlocked ON paint stay unchanged. Native state, callbacks and disposal remain unchanged.

#### Input and containing-panel planes

The host owns hit testing and activation. Forward `'pointer'`, `'xr'` or `'webcam'` to the existing target's `onSelect`; the kit also normalizes the prior click/ray/dwell origin names. Pointer/touch and XR controller select immediately. **Only webcam wrists dwell**. The host must stop applying its hold timer to pointer/XR paths; a kit pin alone cannot repair an old host dispatcher. The kit reads real `menu.hands.tracking` and target arm progress for its common filling perimeter stroke and final-hold bump. It adds no input listeners, second timer, synthesized click or controller loop.

In VR, the native target root and its artwork share the smallest containing panel's plane and side yaw, without independent hover/arm depth lift. A modal owns its own plane rather than flattening onto the page. Use `part.panel = owningPanel` when a close/action control lies outside that panel's rectangle. `containingPanel` and projected native transforms describe the rendered plane; the authored `depth` remains available for normal flat-mode restoration. A non-selecting hover tooltip keeps its informational overlay plane.

All kit meshes use one dedicated `AeroBeat Menu UI` layer (`kit.uiLayer`) on the host's existing camera. Its transparent sequence is manually sorted: each owning background and native frame finishes before its child controls, with deterministic part/submesh ties. All kit materials are premultiplied, never write depth and use no polygon bias, in both flat and XR modes and after theme changes. Ordinary parts retain scene depth testing; this removes competition within UI without making menus visible through nearer world geometry. `{overlay:true}` parts, modals and informational overlays skip scene testing explicitly and retain that policy across reskin. The layer does not clear depth, create a camera or change hit planes/targets. Host-created UI must use the kit allocation path or register on the same documented layer/policy; do not route unrelated gameplay meshes to UI. Existing wrists/controller cursors that must cover UI belong on a host-owned foreground layer after `kit.uiLayer`. Kit disposal removes only its layer and camera membership, preserving host-owned foreground layers.

The common world keyboard lays out its letters, digits/back utilities and Done inside the centre panel. `requestQuery({...options, bounds?:{x,y,w,h,depth?,inner?}})` and `requestName` accept explicit owning-panel bounds; omitted bounds use `kit.layout.centre`. Bounds x/y are centre coordinates, padding defaults24, and depth defaults to the owning centre or1.8. It rejects insufficient room **before allocating targets**, rather than overflowing or shrinking below profile floors. Default VR fits (minimum1023×423 including padding); smaller world panels must provide enough room or use the existing native flat text-entry path. Query spaces, name/email literals, max length, native DOM events and silent cancellation/disposal remain unchanged.

Producer source tests and a public Vite build are not actual mock/Root or headset acceptance. The adopted app must verify its real flat/XR layout, native hit alignment, webcam hold and ordinary pointer/controller clicks. Physical Quest review remains separate.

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

`buildHomeV2Bars(ctx, { account, utilities, selected, onSelect })` shows Home, Search, Library, Lobby, Create, Recordings and Settings together when their measured labels, full-size icons and profile targets fit. Default labels start at the header username size:24 DESKTOP,28 MOBILE and30 VR design pixels. Explicit `labelSize` remains supported; measured fitting never goes below the profile's TEXT_MIN. Icons and targets keep their full profile size. `NAV_OPTIONS.a`/`.b` remain the five-slot **overflow fallback**, not mandatory More menus. `navLayout(narrow, {profile,width,...options})` exposes the measured destinations and overflow rows. Optional bar `width` requests a minimum within the actual frame; it cannot widen a phone beyond its available room. Every footer button and its icon/label group is vertically centred. The returned bars expose `closeMore()`, `isMoreOpen()` and `dispose()`; selection updates close More before repainting. Call `dispose()` before manually removing the bars; normal kit disposal also cleans up.

| Helper | Contract |
| --- | --- |
| `fitText(g, label, x, y, options)` | Fits from `size` (current draw profile's BODY) to `minSize` (never below its TEXT_MIN), then calls `T` once. Returns `{size,width,fullWidth,overflow}`. Enlarge/wrap host copy or explicitly accept reported floor ellipsis. |
| `modalPopup(ctx, options)` | `name`, centre `x/y`, padded `w`, `rows:[{key,label,icon}]`, `selected`, `labelSize` (profile H3), native `keepTargets`, `onSelect(key)`, `onClose`. Returns `{parts,close,isOpen}`. Profile target heights/gaps and24px padding. Mutes other enabled native targets and restores them before selection. Close on route/teardown; kit disposal also closes it. |
| `buttonRow(ctx, options)` | Label-measured `rows:[{key,label,primary,disabled}]` in `x/y/w`, with `onSelect(key)`. Returns `{parts,labelSize,update(rows)}`. Fits profile BODY to TEXT_MIN; targets stay stable during updates. Recreate when replacement copy needs a different layout. |
| `checkbox(ctx, options)` | `name,x,y,w,label,checked,disabled,onChange(checked)`. Returns `{parts,part,update({checked,disabled,label})}`. Native profile-minimum selectable row; host owns persistence. |
| `progressBar(ctx, options)` | `name,x,y,w,value,label,hint,error`. Host-driven fraction is clamped to0–1; no timer or target. Returns `{parts,part,update(patch)}`. |
| `arrowScrollList(ctx, options)` | `name,x,y,w,rows,visibleRows,offset,selected,disabled,onSelect(key),onMove(offset)`. Returns `{parts,rows,arrows,update(patch),move(delta),getOffset()}`. Stable slots use profile targets/gaps; the Up/Down pair is centred below the final allocated row, never on the sides or above. Missing rows and boundary arrows disable. Discrete paging does not replace the existing continuous scroll tween. |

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
