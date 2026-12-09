# Pause body extraction

Date: 2026-12-09. Owner: Lead92-PauseProducer. Bead: aerobeat-web-ui-b7z.
Approved parent plan: `.plans/2026-12-08-shared-menu-screens.md`, group 4, current 05:03 slice.

## Before-code source mapping

Read the current readonly mock `aerobeat-web-assembly-menu-layouts/design/menu-layouts/src/gameplay.js` imports 10–18, V2 selector 21, panel constants 536–547, fit helper 549–553, native centre panel 555–558, song card 566–575, complete Pause 577–627 and active registrations 842–856. Verified `screens.js398` includes those registrations and `main.js14–15` imports them. Read the original `186-home-v2-pause-flat.jpg` (1600×1000) and `186-home-v2-pause-vr.jpg` (1280×800) in `.review/home-v2-round3-20261204/critic-r2/shots` before implementation.

- Source centre is **900×650**, authored at x800/y523/top198, inner25, text inset45. It is not the Settings 1300px page and not the generic 760px centre width. Keep these authored dimensions where they fit; use the actual kit centre to fit/position within the live safe band and mobile width. No presenter owns host bars or their visibility.
- Playlist header is current H3; song title is H2, the largest line. The old screenshot has an older title hierarchy and is only a structural anchor. Paused badge and formatted score accompany the playlist header.
- Song card top95/h130, disc radius34, title baseline54, artist94; right time/position baselines50/91. Current secondary role is rounded mean of live BODY/TEXT_MIN. Track at203/h8. Preserve supplied unknowns rather than inventing scores, time, art, positions or progress.
- Action row tops250/350, two columns `(900−3×25)/2`, heights live TARGET_MIN. Named source actions Resume/Restart/Next/Recalibrate map to host synchronous intents, not source run/navigation code.
- Paired audio row top450, two native left/right chevrons per channel, value width50, source labels prefer30 then live TEXT_MIN. Audio limits and numeric steps are **not** extracted. Labels, formatted values, IDs and explicit decrement/increment capability come from the host.
- Divider at537 and centered Exit at550/live target height. Keep Exit fixed and wholly inside the panel. When the measured body cannot fit, use only existing movingPart/scrollMotion/attachScrollTicker and paired bottom list arrows; narrow audio may put its label above the native value/arrows rather than shrink targets.

Read public kit `metrics.js`, `onboarding-shell.js129–176`, `kit.js98–104`, `bars.js35–70`, `scroll.js`, and the established Data lifecycle. Reuse native kit primitives and existing scrolling. The onboardingButton wrapper drops input, so the Pause body uses the same native plate artwork with direct `(part,input)` callbacks rather than lose native input or modify the shared helper.

## Host boundary and contract

Factory: `createPauseScreen({kit,menu=kit.menu},{model,actions})` returns readonly parts/reveal/update/remove. Complete immutable host snapshots own arbitrary playlist/song/channel IDs, decoded artwork, all display strings, nullable normalized song progress, explicit busy/disabled/enabled/canDecrease/canIncrease facts. Unknown permission flags and missing named actions disable their actual native controls. Calls carry current playlist/song IDs or the actual channel ID and actual native part/input. No optimistic display or host state mutation occurs.

No run/store/state import, timer/clock/score computation, volume conversion/step/clamp, confirmation, navigation, spawning, world/highway, persistence or success outcome is extracted. The host retains phase, audio/scoring/chart/run generation, same-run recalibration and all outcomes. Pause-calibration630–637 and the remaining gameplay bodies are outside this assignment.

## Scope and acceptance limits

Own only `src/screens/menu/pause.js`, `pause-contracts.js` and this record. Protect sibling Results, parent API/docs/build/QA and `:memory:.ses`. Retain matching native parts/targets; primitive paint dependencies support zero uploads for identical snapshots and only changed paints. Geometry/ID changes allocate and reveal before retiring the prior body, with allocation/reveal rollback, safe stale inputs and scoped ticker/native-part cleanup.

Allowed checks: `node --check` on the two owned JS files and `git diff --check --` the three owned paths. Parent owns the genuine affected public-entry build and one combined existing-native QA. No child, build, full suite, browser, server, hardware, new runner, commit or push here. Source checks do not establish served fonts, actual journeys, fidelity/token-diff metrics or physical XR acceptance.

## Delivery status

Source implementation is product-ready. The early integration report was sent at 05:14:37. The final runtime edit is 05:16:01 ET; it preserves primary disabled-ink compensation after clipping. Final review also moved shared audio-label size out of structural identity: a same-height label fit now repaints the affected audio labels without replacing native targets.

The exact contract is in `pause-contracts.js`: playlist `{id,name}`, song `{id,title,artist,artwork,time,position,progress}`, nullable host `pausedLabel`/`score`, five named `controls` records `{label,enabled,disabled}`, two ordered audio channels `{id,label,value,enabled,disabled,canDecrease,canIncrease}`, and explicit top-level `busy`/`disabled`. Optional named workout actions receive `(playlistId,songId,part,input)`; `decreaseAudio`/`increaseAudio` receive `(channelId,part,input)`. No numeric audio convention or route is embedded. Required false/true guard facts are checked explicitly, including unknown/missing flags at runtime.

The panel retains the authored 900×650 size and y523 where they fit. Host safe-band fitting can shift/shrink the panel; mobile keeps its live width. The source grid remains paired; narrow song metadata/audio labels may stack inside their own rows, with measured heights. The existing native clipping/paging path scrolls all body content above the fixed divider and full Exit target when needed. Every moving native part exposes its actual viewport. Matching geometry retains parts/targets, primitive read dependencies repaint only changed records, and unchanged snapshots do not upload textures. ID/profile/height changes use allocate/reveal-before-retire; failed candidate creation/reveal leaves the prior body and saved scroll offset usable. Old callbacks check their dead body and actual current guards.

Nonblocking simplicity finding: a small button painter repeats the kit onboarding-button label/icon fitting because that existing helper drops native input. Forwarding input through the shared helper would permit reuse, but expands public-kit behavior and testing outside this bounded assignment. Keep the local painter for this pass; no shared refactor or new registry was added. Geometry is computed once per update and passed into retained update or replacement rather than measured twice.

First allowed checks passed at 05:14:24. Final `node --check src/screens/menu/pause.js`, `node --check src/screens/menu/pause-contracts.js` and `git diff --check -- src/screens/menu/pause.js src/screens/menu/pause-contracts.js .plans/2026-12-09-pause-extraction.md` all exited 0 at 05:17. These new files remain untracked for the parent to integrate; the scoped Git whitespace command has no staged/tracked hunks to inspect yet. The actor normally returned b7z to Lead92/in_progress with appended results; the Bead readback confirmed it. This last documentation update changes no runtime. No build, native suite, browser, server, hardware, child, background job, commit or push was started. Parent must rebuild after the final runtime edit and run the one combined existing-native QA. Current served adoption, browser fonts, all actual journeys, per-token parity/diff/metric/residual artifacts and physical XR remain unverified. Pause-calibration and remaining group4 bodies are still outside this delivery.
