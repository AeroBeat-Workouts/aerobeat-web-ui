# Home critic diagnosis — aerobeat-web-ui-0nx

Status: diagnosis complete before any product edit. Scope: Home body only; parent owns build, native fixture, host intake and visual acceptance. Baseline producer: 07e59dfb5ba0dfdefbbfe85e5486ad14527824d4. Previous fixes in this task: none.

## Exact observed failure

Directly inspected both supplied actual images:
- `/home/derrick/.dsh/projects/aerobeat/.review/home-v2-round3-20261204/critic-r2/shots/273-home-v2-playlist-hover-flat.jpg` (1600×1000).
- `/home/derrick/.dsh/projects/aerobeat/.review/home-v2-round3-20261204/critic-r2/shots/273-home-v2-playlist-hover-vr.jpg` (1280×800).

The Tidal Steps hover panel extends from Workouts across Friends in both views. Flat shows a narrow fourth artwork strip and a caption fragment on the right of a workout row. Flat Friends shows three whole cards followed by a faint cropped neighbour; VR has more vertical room and a different visible-card count. Captions such as For You and Glass Horizon have different sizes. These images are host72dd82e2+kit3ae58c2, not captures of the current producer. Pixel dimensions quoted by the critic are observations, not layout constants to copy.

## Expected behavior

Keep hover information within its source panel, flipping or placing above/below the tile as needed. Keep a meaningful artwork-only carousel hint, with no partial title or badge. Show whole Friends cards at settled scroll positions. Use consistent tile-caption size at or above the live profile text floor. Preserve supplied content, native input, scroll animation, actions and persistent shell.

## Execution path and capture/source boundary

The inspected current host `design/menu-layouts/src/screens-home-v2.js` imports menu-kit plus local tokens/data, not `createHomeScreen`. Its exported `homeV2Screens['home-v2']` calls local `build` (651–682), which calls local `workouts` and `community`; `attachHomeV2` ticks local hover and motion (690–719). `main.js`24/26 imports those local Home functions. `tokens.js`34–48 publishes actual kit metrics/layout into local live bindings. Thus changing this producer cannot itself fix that legacy host; the parent/813 must adopt the shared public screen. No consumer edit is authorized here.

The owning producer repeats the relevant paths, not merely the screenshot's appearance:
1. `createHomeScreen` → `buildBody` → `workouts`165 → `tile`116 → `peekMover`78 → kit `movingPart`/`scrollViewport`.
2. Native hovered card → `tick`422 → `updatePlaylistCard`384 → bounds393–394 → placement403–406.
3. `communityView`241 → whole-row viewport248–249 → Friends `peekMover`298/306 with the expanded decorative viewport.
4. `drawPlaylistTile`103 → individual `fitSize(p.name, ..., BODY)`106 → clipped title108.

Host counterparts are `workoutGeometry`198–205, `drawPlaylistTile`180–190, `updatePlaylistCard`340–378, `communityView`386–401 and `peekMover`87–112. The causal expressions below are retained in the current producer. This establishes repeated source defects; it is not actual-host reproduction of the current producer.

## Most likely root causes

1. **Hover — established source cause.** Bounds are the whole frame/camera, not Workouts. Right placement only flips at the outer frame. A middle tile can therefore place a 384px desktop / 608px VR card across Community. Both producer393–406 and local host354–371 have this policy. Information is an overlay, so normal panel containment does not crop it.
2. **Peek — established source cause.** Producer169 sets decorative expansion to `CARD_GAP + 16`. Neighbour artwork begins one CARD_GAP beyond the full viewport: only16 design pixels remain. `peekMover` paints the entire raw tile into that band, including strip, title and badge. The name begins12px inside the tile, leaving up to4px of its first glyph visible. This exactly explains the thin hint plus stray caption without assuming a bad artwork or font.
3. **Friends — established source cause.** The viewport already ends on a whole row (`visible * pitch - gap`), but then expands up to18px. With114px rows and122px pitch, the8px inter-row gap leaves up to10px of the next card visible. The row-count calculation itself does not slice a full row. Suppressing the Friends decorative expansion addresses the cause; Activity keeps its separate existing policy.
4. **Captions — established source cause.** Each title independently fits between BODY and TEXT_MIN. Different supplied names therefore produce different sizes within the same row. Use fixed live BODY plus existing measured ellipsis, rather than adding row-wide font dependency bookkeeping.

## Ranked alternative hypotheses

- **1: repeated local presentation policy (very likely, directly supported above).** All four causal expressions exist in both implementations.
- **2: stale host implementation (confirmed boundary, not an alternative source cause).** Current host still uses its local renderer. This explains why producer tests/publication cannot prove the screenshots fixed; it does not explain away the identical producer expressions.
- **3: kit clipping or row-count error (less likely).** `src/menu-kit/scroll.js`9–43 disables partial native targets and clips to the supplied expanded viewport. The screen expressly requests the extra art. Friends viewport height is a whole-row multiple minus the last gap.
- **4: bad artwork, missing font, host model or wrong token synchronization (low likelihood for these four symptoms).** These can affect pixels, but cannot account for explicit global hover bounds,16px art budget,18px extra Friends clip and per-title fitting. Host `tokens.js` reads live kit metrics. No kit/token/adapter patch is justified.

## Why previous fixes failed

None attempted in this task. The supplied public1212/native1214 passes cover the prior producer and do not establish actual host geometry or fidelity. Existing Home fixture1911–1986 uses one short card and one friend; it checks supplied IDs, display, input/update and lifetime, not overflow or multi-card peeks.

## Unknowns

- Exact current candidate raster/projection, font ink and host adoption outcome: resolve by the parent's genuine affected build and813's normal flat/VR captures.
- Whether the faint Friends fragment remains perceptible in every theme: resolve at initial and final scroll positions with overflowing supplied data. Source requests the fragment regardless.
- Hover projection for side-panel Activity cards: bound to that actual source panel too; inspect flat/VR candidate. Native targets and side-panel transforms remain kit-owned.
- Fidelity: candidate/reference token table, diff/composite, metric and residual list are missing. No fidelity verdict is made.

## Minimal reproduction

Use normal Home with enough cards to overflow a row, mixed short/long playlist names and at least five Friends. Hover a middle/right workout tile. Inspect initial and settled horizontal/vertical scroll endpoints. Repeat in flat DESKTOP and VR; select Workouts/Community through normal MOBILE tabs. No service/domain fixture is added to the producer.

## Proposed verification (before fix)

Compare existing geometry algebra: neighbour artwork exposure = decorative peek minus CARD_GAP =16; caption exposure can start at12; Friends exposure =18 minus8 =10. Compare actual returned input/decorative viewports and painted text through the parent's existing native fixture. Hover all workout columns and assert card edges inside owning-panel INNER bounds and camera bounds; a merely global-frame assertion cannot catch this defect. Use long supplied names, host-only updates, animation and disabled partial targets to distinguish source fixes from a screenshot crop or stale host.

## Recommended minimal fix

- Record each tile's existing owning panel and intersect hover fit with its padded bounds plus current camera/frame bounds. Reuse current side-flip/above-below/clamp, width and max-row fitting. Do not introduce a helper/API/renderer.
- Reserve artwork peek `max(INNER, TARGET_GAP)` rather than16; decorative peek includes CARD_GAP. Derive full viewport edges from the arrow's native half-target plus this decorative peek and1px clearance. Desktop with width760: old view542/peek32/art16; proposed view526/peek40/art24 (three columns remain). VR width760: old view487/peek41/art16; proposed view487/peek50/art25 (two columns remain). Thus the improvement does not accidentally collapse the VR column count. Other widths keep the existing responsive-count calculation.
- On horizontal partial tile draws paint only supplied artwork, not caption strip/title/completion badge. Calculate containment from live part/input rectangles during draw, not the `peeking` flag assigned after mover redraw. Vertical Activity behavior stays unchanged.
- Friends uses zero decorative peek and computes its whole-row capacity with that same zero reservation. Preserve native tween clipping and disabled partial targets during motion. Follow-up inspection of `v2-common.js`139–163 before this correction confirms that `peek:0` alone still applies the default18px fade inside the full viewport. Pass zero edge fade for a zero-peek viewport too, so the last whole Friends card retains its full background instead of fading its bottom. Other viewport fades stay unchanged.
- Use live BODY for tile captions with existing clipping. This intentionally ellipsizes longer supplied names instead of shrinking individual captions; the full supplied title remains in hover.

Potential regressions to check: minimum-width phone rows, two-row mode, all horizontal endpoints, Friends last page/Join target clipping, Activity hover, text-only updates and remove/rebuild cleanup. Relevant avoidable complexity: per-row common font fitting would require repainting sibling cards on each name update. Fixed BODY plus ellipsis is simpler and consistent, with earlier ellipsis as its tradeoff. No extra audit or proof framework is needed.

## Debugging record

Problem: Home hover/peek/Friends/caption findings.
Observed symptom: hover covers Friends; tiny fourth artwork with title fragment; faint partial Friends card; unequal captions.
Root cause: frame-wide hover bounds;16px art budget and uncensored partial tile ink; vertical decorative expansion beyond whole Friends rows; per-title font fitting.
Evidence: actual273 flat/VR inspection; matching current producer and legacy-host expressions; kit movingPart uses caller viewports; geometry comparison above.
Failed approaches: none.
Corrective action: owning-panel fit; reserved image-only peek; zero Friends peek; fixed profile BODY captions.
Verification test: parent genuine public build plus existing native multi-card geometry/ink/target checks, then normal host intake and flat/VR/MOBILE captures.
Related files/components: owned src/screens/menu/home.js; read-only host screens-home-v2.js/tokens.js; existing kit scroll.js and native fixture.
Remaining uncertainty: current built-host pixels, projected side hover, fidelity artifacts and physical acceptance remain unproven.

## Implementation and validation handoff

Implemented the recommended Home-only correction after preserving the complete diagnosis above. Fixed BODY captions deliberately prefer consistent size and ellipsis over per-title shrink. Carousel partial draws use actual input rectangles, not stale mover flags. Each hover tile retains its existing source panel; fit now intersects that panel and camera/frame bounds. Friends requests no decorative peek or edge fade. No kit, contract, fixture, API, service, consumer, shell or artwork change was made.

Actual checks: `node --check src/screens/menu/home.js` exit0; `git diff --check -- src/screens/menu/home.js` exit0; a direct trailing-whitespace scan of both complete owned files PASS. An initial combined check stopped at `git diff --no-index --check /dev/null <new-report>` exit1 with no diagnostics: no-index reports that the new file differs from the empty file. The subsequent explicit file scan removes that ambiguity. No background jobs were started. Public/native suites, browser, server and hardware were intentionally left to the parent, as assigned. Protected `:memory:.ses` remains untouched.

Next executable checks: parent genuine affected public build, then `node scripts/validate-menu-kit-api.js` with the existing fixture extended for overflowing rows/Friends, varied caption names and hover edge containment. Next real boundary:813 normal shared-screen adoption/build and matched flat/VR/MOBILE states. Source syntax/whitespace results do not establish those outcomes or fidelity. Return the still-in-progress Bead normally to Lead92 for integration; do not close it.
