# Achievement selected-card brightness repair — 079

## Current decision and scope

This report supersedes the earlier report in this file recommending restored child glass. That recommendation and the parent's09:02 depth-only restoration were incorrect: they would regress the approved ibp correction and existing native flat-card guards. The earlier critic diagnosis remains authoritative for one enclosing frame, content-only child plates and no child slabs. No old fixture assertion may be weakened.

434's explicit09:24 approval: “Approved: keep the flat cards and add a brief brightness pulse inside only the selected card, using the existing flash duration and trigger.” This is a temporary background brightness channel, not permission for a new frame, art, shader, timer, service, animation API or account policy. Own only achievements.js, achievements-contracts.js and this report. This complete diagnosis is written before this repair's product edits.

## Exact observed failure

813 actual adopted host e2e.log5586 reports missing selected achievement flash. The supplied existing sampler filters glassMats and reads native uFlash; flat child plates have no glassMats. The producer sets native card.flash=1 but its uploaded canvas does not change from that value. A positive field alone is not visible proof. Source inspection confirms the rendering gap; actual uploaded-paint regression and transitions remain SAME existing QA's responsibility, unrun at this handoff.

## Expected behavior

Only the currently selected card briefly brightens inside its existing rounded background. Preserve the existing native flash trigger and decay, initial and false-to-true event behavior, identical-update/no structural replay behavior and independent earned===true check. Idle paint, badges, text, geometry, IDs, informational target absence, ordinary colors and host authority remain unchanged. Retain one outer panel with flat child cards.

## Execution path

Supplied host Activity nav116 forwards actual achievement ID plus animateAchievement; utilities62–63 map them to selected and animate. createAchievementsScreen's event/shouldFlash sets card.flash on initial/rising selected+animate only. The existing kit update handler is registered when the host constructs its single kit, before a screen is built. kit.js708–710 skips invisible/hidden parts; visible parts decay flash at2.5/sec (line722), using the kit's existing capped dt. Only glassMats receive uFlash at734–737. Plate texture material uses theme-bound FS_TEX (kit.js288). The actual Aqua FS_TEX shader165–175 samples uTex and applies native opacity/sinking; it contains no uFlash. Thus the flat plate needs the approved visible canvas brightness channel. No shader or kit change is necessary.

## Root cause and ranked alternatives

1. Confirmed: no visible consumer of card.flash in the flat card's painter/texture. The native event arrives and decays, but no background paint samples it.
2. Wrong host ID/animate forwarding: contradicted by supplied actual host mapping and existing producer event path. No DTO change.
3. Timing/reveal failure: not established. Native hidden parts skip decay; the existing0.4s visible duration must remain unchanged. Do not add another duration/clock or prolong the flash speculatively.
4. Need for child glass: contradicted by approved critic157 correction and old fixture2570/2602 plate/noMat/zero-glass guards. The old local renderer is stale on this point.
5. Theme/world lighting: not this failure. The bound texture shader is already unlit; restoring a glass shader is not an acceptable brightness fix.

## Why previous fixes failed

Original ibp correctly removed unwanted child glass shells but left the inherited flash field with no visible consumer. The new079 parent diagnosis treated the old host's glass implementation as current design truth and restored the unwanted primitive, conflicting with the accepted flat-card result before QA ran. It addressed the flash channel by reintroducing a known layout/rendering regression. This repair retains flat cards and adds only the now-explicitly approved selected-background pulse. Earned truth was separately resolved by the parent; it stays earned===true and is unrelated to animation.

## Unknowns

The final real host rendered/uploaded brightness, fonts, candidate captures and fidelity artifact results are not yet measured here. Parent must build after final source; SAME existing QA must inspect actual uploaded canvas paint, not only flash metadata.813 then updates its actual sampler to the approved new channel on the final published pin. All53 host/font/fidelity/installed/human/physical acceptance rows and game freeze remain open.

## Minimal reproduction

Use the real public presenter and kit with one selected+animate row and one unselected row, reveal through the normal handle. With the correct flat primitive restored but no new painter, selected card.flash starts positive yet uploaded card background stays constant. An identical update must not restart it; selected+animate false-to-true must restart it; earned false/null/absent must never gain a check. Hidden cards must retain the native hidden decay behavior.

## Proposed verification before change

Parent performs genuine affected public build after the final runtime. SAME QA preserves every old assertion, observation,800ms decay and final texture-once check under its existing256MiB chain. It verifies initial/rising/identical/retained structural events, selected-only actual background fill in the uploaded canvas, bounded phase changes/idle no-redraw/final normal paint, independent earned facts, hidden/reveal/scroll/profile behavior and scoped handler removal/rollback. Flat child kind/noMat/zero glass/frame guards remain unchanged. No check is run by this coder beyond the two owned JS syntax checks and exact-three-file diff whitespace.

## Recommended smallest repair

Restore child options to kind:'plate',noMat:true,depth:1.72. In its existing draw callback, read the native part argument (safe during initial kit.add drawing, without referencing an uninitialized card variable). Derive12 bounded brightness steps from the current selected fact and native flash value. Paint a white alpha fill using that step over only the existing rounded background path, before the unchanged badge/text. Zero adds no fill. Track the last actually painted step locally per card.

Register one body-owned app update observer after the kit and scroll handlers. It reads, never advances, native flash and redraws only live visible/non-removing cards whose quantized phase differs from their last paint. Native material alpha/scroll fade still controls the complete canvas. Hidden cards do not repaint or introduce another clock. Triggered initial/update events set native flash and repaint immediately; updates retain current native phase, unselection restores normal paint, phase zero paints once then stays idle. Detach the observer on removal and partial-build rollback alongside existing scroll cleanup. No public model/action/handle change.

Nonblocking simplicity tradeoff: twelve quantized steps bound transient texture uploads rather than one upload per frame. A shader uniform would avoid uploads but require unauthorized shared shader/theme work; a second timeline/controller would duplicate native timing. The local observer is the smallest scoped bridge from the existing native phase to the approved canvas channel.

## Implemented result and bounded validation

Implemented the recommended scoped canvas repair without changing the public API or introducing any native timing source. Initial draw reads the supplied native part argument, so it cannot hit the uninitialized card binding. Initial/rising events assign flash before repaint; ordinary updates coalesce field/phase changes into one redraw. The observer skips hidden/invisible/removing parts, and removal/partial rollback detaches it. Phase zero returns to the exact original background painter; badge/text and earned-only check remain unchanged.

Final runtime write: achievements.js `2026-12-09 09:30:53.397415947 -0500`. Contract-only comment write: achievements-contracts.js `2026-12-09 09:31:04.106400001 -0500`. `node --check src/screens/menu/achievements.js`, `node --check src/screens/menu/achievements-contracts.js`, and `git diff --check HEAD -- src/screens/menu/achievements.js src/screens/menu/achievements-contracts.js .plans/2026-12-09-achievement-flash-repair.md` passed, exit0. The HEAD comparison includes the complete owned staged-plus-unstaged changes without staging anything. No native/JSDoc/import/build/browser/server/hardware/children/new runner or background job was started; none to collect. All protected other files/index entries and :memory:.ses remain untouched. Parent final build and SAME QA actual-canvas verification remain the next boundary, not a claimed pass here.

## Compact debugging record

Problem: selected achievement flash invisible on flat cards.
Observed symptom: actual813 missing flash; native flash positive without a painted/material consumer.
Root cause: plate FS_TEX has no uFlash and existing card painter ignores native phase.
Evidence: supplied host5586/nav116/utilities62–63; achievements event/painter; kit288,708–722,734–744; Aqua shaders165–175; prior ibp report and old flat-card fixture guards.
Failed approaches: parent depth-only child-glass restoration conflicts with accepted flat cards; superseded before QA.
Corrective action: restore flat primitive and selected-only rounded-background brightness sampled from native flash, scoped quantized redraw observer.
Verification test: parent affected public build then SAME existing native actual-canvas/transition/lifecycle regression;813 actual new-channel sampler after final pin.
Related files/components: achievements.js, achievements-contracts.js, existing kit update and theme-bound texture path (read-only).
Remaining uncertainty: actual rendered/uploaded result and all host/fidelity/installed/human/physical gates pending.
