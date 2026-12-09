# Playing HUD extraction — aerobeat-web-ui-4cz

Owner: Lead92-PlayingProducer. Approved group4/workout-transitions structural tier, main6316be6404a91facdf148897c4d6e3c807c29596. Only playing.js, playing-contracts.js and this record belong to this coder. Mapping persisted BEFORE product writes.

## Canonical mapping inspected

Read actual read-only mock gameplay.js407–534: source HUD score900×250 at800,146, depth=z/rayAt(x,y).z for world z−20, order16/hudPlate; feedback620×130 at800,600 on z−14, order21/noMat/hudPlate. Source lower-left glass panel520×272 at300,636, depth1.6; Pause520×88 below with25px gap atdepth1.55. Playlist/song titles30, labelsTEXT_MIN, PauseBODY; current live role floors take precedence over old small captions. coverDisc, rr, text/T/glyph/strokeWidth and actual kit.ctx projection are reused. No substitute camera/projection.

Read original185-home-v2-play-hud-flat.jpg1600×1000 and185-home-v2-play-hud-vr.jpg1280×800 directly under existing critic-r2 shots. They show far score/combo, world cue, far feedback and lower-left song/progress/difficulty/Pause glass. Historical composition is a structural anchor, not current browser-font, physical headset or complete fidelity proof.

Actual current source has shifted from the assignment's line estimates: play registration is824–825, not848–849 (those current lines are in tick's mock schedule). Inspected817–836 and882–904. The active route ensures a stand-in world and demo Finish before building; neither belongs in the producer. Source tick derives score/hit words and glance, and tickFeedback self-animates. Those are host responsibilities, not extracted behavior. Existing world V6 cue/sign drawTransitionSign, placeSign, drawSign, schedule and theme policy remain untouched.

## Host DTO and intent boundary

PlayingModel supplies nullable playlist/song IDs; nullable formatted playlist/song/artist/position/time/next copy; decoded artwork; known normalized progress or null; optional difficulty label and explicit nullable per-dot facts; supplied score/combo labels/values; optional feedback label/tone/visible/opacity/scale; explicit glance panel/pause opacity; Pause label/enabled/disabled and top-level busy/disabled. Unknown display facts stay absent and capability unknown is never permission. No score/combo defaults, difficulty calculation, next-song inference or mock account/run values.

Named pause(playlistId,songId,part,input) forwards the actual native gesture synchronously only with both IDs known, callback, enabled===true and disabled/busy explicitly false. Host owns actual pause/preparation/navigation/audio/chart/phase/server/tracking/world state. Feedback/glance are supplied appearance facts, not timers or tracking policy; no self-running hit sequence, score clock, note/highway/world, sign service or demo Finish is created.

## Geometry and lifecycle

Preserve source far-plane geometry/metadata through kit.ctx.rayAt and native part depth/order. Source authored lower-left panel/Pause fit the full Playing frame (there are no shared menu bars in this transient route); narrow uses the live safe frame and centre x. Wrap long copy at role floors; grow the song content and use native crop/scroll if it exceeds the safe panel height, keeping a full fixed Pause below. Score/feedback use measured wrap at named source sizes/floors without shrinking below live TEXT_MIN. Null progress leaves only an honest empty track; dots appear only for explicit known facts.

Matching topology retains parts/targets; per-surface signatures avoid identical uploads and target changed painting. IDs, content dimensions/profile/projection changes stage allocate+reveal before retiring old; rollback preserves the prior body and scroll offset. Existing scoped scroll ticker only when overflow is present; no domain timer. Idempotent removal/stale-event gates and native kit removal preserve textures and persistent host chrome.

## Verification boundary

Worker only checks syntax of its two JS and requested git diff whitespace on three owned paths (untracked files are not inspected by ordinary diff). Parent wires public API/docs, genuine affected build promptly and one existing-native pass after finals. Required coverage: actual ray/world plane depths and metadata,3profiles/safe bounds/role floors/long/null copy/decoded art, explicit progress/dot/feedback/glance facts, missing IDs/callback/unknown/busy/disabled input guards, retained/targeted updates, allocation+reveal rollback/scoped cleanup. Actual host adoption, candidate/token/diff/metric/residual artifacts, physical legibility and V6 acceptance remain open.

## Source handoff and actual checks

Product-ready reportca1dc915 sent the complete DTO/actions and exact paths to the parent for immediate public wiring/build. Final runtime write: playing.js2026-12-09T05:51:08.580182274-05:00; contracts05:48:00.458210665-05:00. No later runtime write at handoff.

Actual requested command chain exited0: `node --check src/screens/menu/playing.js && node --check src/screens/menu/playing-contracts.js && git diff --check -- src/screens/menu/playing.js src/screens/menu/playing-contracts.js .plans/2026-12-09-playing-extraction.md`. These new files are untracked, so ordinary diff does not inspect their content; parent retains the normal real staged whitespace check. No build/native suite/browser/server/hardware/children/background jobs/new runner/audit/commit/push/consumer edits were started here. No observed implementation blocker; actual native/public/host/fidelity/physical acceptance remains unverified by this worker. No V6 acceptance is claimed.

## Nonblocking simplicity

The mock combines display paint, score/hit clocks and world cue ownership. A host-formatted DTO and one native Pause intent are simpler than extracting that run object and adding another clock; the tradeoff is explicit adapter mapping and appearance updates by the real host. No new framework or validation gate is needed.
