# Between-song body extraction

Date: 2026-12-09. Owner: Lead92-BetweenProducer. Bead: aerobeat-web-ui-gj0.
Parent: `.plans/2026-12-08-shared-menu-screens.md`, next bounded owners05:44.

## Before-code mapping

Read README, actionable plan, repository status and assigned Bead; normally claimed with actor Lead92-BetweenProducer before implementation. Protected parent plan and `:memory:.ses` were already dirty. No prior Pause/parity changes are in this slice.

Directly read all four original critic-R2 images: `187-home-v2-between-loading-flat.jpg` (1600×1000), `187-home-v2-between-loading-vr.jpg` (1280×800), `188-home-v2-between-error-flat.jpg` (1600×1000), `188-home-v2-between-error-vr.jpg` (1280×800), under the project's `.review/home-v2-round3-20261204/critic-r2/shots`. These anchor structure only, not modern browser fonts, physical readability or fidelity acceptance.

The live readonly mock has moved since the parent registered line numbers: current `gameplay.js618–674` is the complete Between record/copy/body; 638–697 now includes its latter body and host tick. Read the requested638–742 range plus618–640 to recover the full function. Actual registration is now829–830, not the old853–854; read it directly. Source centre constants are544 onward; reusable song card563–570, native panel550–553, host-only stats324–343, tick/phase/demo676–720 were read. The source was not edited.

- Native centre:900×650, authored x800/y523/top198, inner25/text inset45. Keep authored dimensions where they fit; use actual live kit safe bounds and mobile width rather than Settings1300 or generic760.
- Heading: Up next, H3 at72; right song-position/playlist copy is secondary role rounded from live BODY/TEXT_MIN. All heading/detail strings come from the host.
- Song: card95/h130, disc radius34, titleH2 baseline54, secondary artist-length baseline94. Source title hierarchy supersedes old screenshot tokens. Receive decoded art and host-formatted subtitle, never parse or synthesize a duration.
- Progress: top250/h130, label/percent BODY baseline43, track64/h16, hint TEXT_MIN baseline118. Error adds native warning and shifts progress50px right. The host supplies phase, every string including formatted percent, and nullable normalized progress. No source3s/5s ticks or automatic readiness.
- Optional last-song stats: top395; heading/group label TEXT_MIN at22, divider38, three columns with muted TEXT_MIN labels at74 and BODY values116. Supplied arbitrary IDs/values only. Null never becomes the source's difficulty-dot convention or a sample score. Mobile uses readable measured rows. Long tokens wrap by code point without reducing live role floors.
- Footer: top550, live native target height. Loading/ready has Exit left/Start now right; error has label-measured Retry/Skip/Exit with a shared fitting role no lower than TEXT_MIN. Reserve the full footer before the existing clipped/paged body; long supplied labels wrap rather than silently ellipsize.

Read current public `controls.js78–149` (buttonRow/progressBar), existing Results body and the previously inspected Pause/native scrolling primitives. buttonRow/onboardingButton discard native input, while progressBar derives percent and zero from unknown values and only fits single-line copy. Therefore use small scoped painters with existing public native primitives and direct named callbacks, not a global helper patch or another layout framework.

## Host boundary

Factory `createBetweenScreen({kit,menu=kit.menu},{model,actions})` returns readonly parts/reveal/update/remove. Complete immutable host truth owns playlist/song/stat IDs, explicit phase, decoded art, nullable formatted display copy/stats/progress and exact enabled/busy/disabled facts. Named synchronous Start now/Retry/Skip song/Exit intents carry actual playlist/song IDs and native part/input; no generic bus, local outcome or optimistic phase update.

Do not extract run/store/world/highway, loading/download/network/retry, countdown/automatic advancement, confirmation/navigation, audio/chart/scoring, synthetic moves/calories/streak/presence/demo controls or Playing/calibration bodies. Persistent chrome is host-owned. Unknown flags and missing callbacks gate native actions independently of percent/labels/progress.

## Ownership and checks

Own only `src/screens/menu/between.js`, `between-contracts.js` and this scoped record. Parent owns exports/types/README/main plan/kit/build/fixture/publish; sibling owns Playing. Reuse established retained-target/primitive paint dependencies, actual viewport/native guards, staged allocate+reveal-before-retire rollback and scoped ticker/texture cleanup. No child, runner, audit, build, suite, browser/server/hardware, commit/push or consumer edits.

Allowed checks only: `node --check` on the two owned JS and `git diff --check --` the exact three owned paths. New untracked files are not covered by the Git whitespace command; parent stages the real check. Parent must genuine-build promptly and run one combined existing-native QA after final edits. Actual served adoption/journeys/fonts/per-token parity/diff/metric/residual/physical XR remain open.

## Correction diagnosis before code — unknown artwork

- Exact observed failure: parent source review found `between.js150` calls `coverDisc` whenever `node.disc`, including null artwork. Direct reads confirm this call and `kit.js98–103`: null fills C.lagoon and strokes a substitute circle.
- Expected behavior: the Between contract says null facts paint no substitute; unknown artwork must leave its reserved slot empty while known decoded artwork still renders.
- Execution path: host song.artwork=null → geometry creates song node with disc=true/artwork=null → native song draw invokes coverDisc → the helper's null branch fills and strokes a fake disc.
- Root cause: the presenter invoked a known-art painter without checking the nullable host image. This is an adapter guard error, not loader or service state.
- Alternatives: a failed network/decode could produce unknown art, but the host explicitly supplies null and this presenter performs no fetch. Layout/phase does not cause the substitute: the helper itself paints it for every null input.
- Previous approaches: no attempted fix or failed loop; parent caught this before native QA. The first actual public1298 passed49 modules/194ms/539253B, which does not exercise null-art drawing.
- Unknowns: actual browser/physical appearance remains untested. Parent will perform the one affected build and existing native QA; no new runner is authorized here.
- Minimal reproduction: create/update Between with song.artwork=null and draw the song part. A known non-null decoded image does not take the substitute branch.
- Verification: source trace establishes the null call and exact helper fallback. After the guard, native null-art QA should record no song artwork fill/stroke while supplied-art QA still records drawImage; layout must remain unchanged. Only permitted syntax/exact-owned whitespace checks run in this child.
- Recommended fix: add `node.artwork != null` to the existing `node.disc` conditional, leaving geometry, helper, known-image paint and services untouched.

Problem: null artwork violates no-substitute contract. Observed symptom: fabricated lagoon disc. Root cause/evidence: unconditional disc helper invocation and its explicit null fill/stroke at kit98–103. Failed approaches: none. Corrective action: guard nullable artwork at the owned call site. Verification: allowed source checks here; parent's existing native null/known-art cases and affected build. Related components: between.js150, unchanged coverDisc. Remaining uncertainty: served/physical acceptance.

Normal reassignment back to the producer was refused because Lead92 currently holds gj0/in_progress; no force/reclaim was attempted. The parent explicitly assigned this one-line owned correction, so its existing Lead92 claim was retained. The normal update/appended results readback confirmed Lead92/in_progress at05:58:20. One-line correction applied; **latest runtime05:58:09 ET** supersedes every earlier timestamp below. The two owned syntax checks and exact-three-path Git whitespace command all exited0 after the correction. Known-art rendering and layout are unchanged. Public1298 is intermediate; parent must build after05:58:09 then run the existing native QA. No other product edit, job or runner was started.

## Delivery

Pre-code mapping was persisted before either product file. Product-ready report959cd540 was sent at05:53:54 with complete DTOs/actions for parent exports and early genuine build. Final runtime edit05:55:57 ET restores the source error-fill palette token; parent must build after that final edit, not rely on its earlier build.

The complete immutable DTO is declared in `between-contracts.js`: playlistId, song `{id,title,subtitle,artwork}`, explicit phase, nullable heading/positionLabel, status `{label,percent,hint,progress}`, nullable lastSong `{heading,group,stats:[{id,label,value,emphasis?}]}`, optional four control records `{label,enabled,disabled}` and explicit busy/disabled. All display strings except IDs are nullable. Percent is host-formatted independently of the nullable normalized fraction; no percentage or countdown is calculated. StartNow/retry/skipSong/exitWorkout callbacks each receive actual `(playlistId,songId,part,input)`. Null/unknown flags and absent callbacks gate. Optional emphasis paints highlight only for strict true; null stat value paints no dots or fabricated value.

Native source names between-next/retry/skip/exit are retained. Loading-to-ready changes preserve matching topology and native targets; error's warning/progress shift and different footer stage a replacement. Image identity is compared directly, separately from primitive serialized paint dependencies. Identical fresh snapshots do not repaint; changed progress/score-like stat/copy only redraw their own native painter if geometry remains stable. Geometry is computed once per update. Replacement allocation/reveal happens before retiring prior parts, with failed-candidate removal and saved offset rollback; callbacks from retired bodies are inert. Removal disables native targets and scopes ticker/plane cleanup without touching chrome.

Measured full text (including unbroken tokens) wraps at current live roles, not historical shot font sizes. The optional stats use three columns on desktop/VR and readable mobile rows. Shared native viewport/paging handles long body text above reserved whole footer controls. Error actions use the largest shared fitting size down to TEXT_MIN; if the measured row still cannot fit, mobile/narrow layouts use full-width stacked actions. No native input wrapper discards actual input.

Concrete simplicity finding: local button/progress paint repeats a small amount of kit artwork because existing buttonRow/onboardingButton drop native input and progressBar manufactures a percent/zero and single-line fitted copy. A future shared-helper extension could eliminate repetition, at the cost of public-kit behavior changes and broader tests. Keep this bounded source implementation; no speculative abstraction, cache, validator or new gate was added.

The first exact allowed syntax/whitespace chain exited0 at05:53:34. Final `node --check src/screens/menu/between.js`, `node --check src/screens/menu/between-contracts.js` and `git diff --check -- src/screens/menu/between.js src/screens/menu/between-contracts.js .plans/2026-12-09-between-extraction.md` exited0 at05:56:53, followed by the normal actor update returning gj0 to Lead92/in_progress; actual Bead readback confirms it. This final record update changes no runtime. Files are new/untracked: Git diff cannot yet check their whitespace; parent stages the complete files for real whitespace/native QA. This is source-only evidence, not genuine build, served adoption, browser fonts, visual acceptance or physical XR proof. No jobs, children, builds, suites, browser/server/hardware, runner, audit, commit or push were started. No observed source-check blocker. Parent next: affected public build after05:55:57 and one existing-native QA after both producers' final runtime edits.
