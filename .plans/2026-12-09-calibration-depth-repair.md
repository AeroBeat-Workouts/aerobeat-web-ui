# Preserve the rendered native depth — d3h

## Observed failure

813 reported real adoption of de2e5f7 Calibration at09:29 ET: Settings > Recalibrate and Pause > Recalibrate render only sky/Demo at1600 and390, in webcam/VR. Behaviour still reaches Calibrated and returns. The reported moving-ring position and camera-fit field of view are NaN. Root has not independently rerun or viewed a blank capture.813 held its adapter patch in .review/home-v2-round3-20261204/calibration-adoption-held and temporarily restored the old host body; that is not successful shared adoption.

## Expected behavior and execution path

Every native part moved at its existing render plane must retain finite world coordinates. calibrationPanel creates its ring without an explicit depth at onboarding-shell.js332. Native kit.js455 copies the options, then456 computes depth=o.depth??1.75 and uses that local value for scale/worldAt. It never writes the effective value into the returned part. Calibration.js95–101 sends the ring through movingPart. scroll.js14 reads it.depth to compute world-space movement vectors. An actual context that requires depth therefore receives undefined rather than the rendered1.75. Subsequent base-position arithmetic propagates NaN, which813 observes in camera fitting.

## Established cause and alternatives

The default render plane is valid, but its public native descriptor is incomplete. This is a mismatch between the actual geometry and the data consumed by existing movement, not calibration policy, a host progress problem or a new need for a projection framework. The existing fixture's permissive context can mask it; source-only passing800ms tests never proved this real camera path.

813 initially mentioned both ring and burst missing depth. Root read the actual helper: celebrationBurst explicitly supplies1.66 at285; only the ring omits depth. One NaN ring is sufficient to invalidate fitting. Do not spread the unverified both-missing claim. Falling back to the owning panel's1.8 would also be wrong: the ring already renders at1.75. Adding a depth only to this helper would hide the incomplete default descriptor from future existing movers.

## Previous attempts and unknowns

No source repair has been attempted for d3h.813's temporary host restoration isolates/holds adoption; it is not the final shared implementation. Actual current-host retake, browser glyph/camera/capture/fidelity/installed/physical acceptance remain unknown. The archived held test patch is a source artifact, not proof of the corrected flow.

## Minimal reproduction and proposed verification

Create an actual native kit part without depth, then use movingPart with a context whose worldAt consumes the supplied depth. Before repair the returned descriptor is undefined despite an initial valid1.75 geometry. Require the existing native Calibration fixture to verify ring.depth1.75, burst.depth1.66, actual finite base/root transforms through ordinary reveal/progress/scroll and preserved explicit-depth parts. Use the same fixture and actual native kit; do not invent another runner. Keep existing progress/action/800ms/rollback/cleanup/texture-once tests unchanged. Parent builds the genuine public entries after the final change;813 then retakes only the affected actual adopted routes on the published pin.

## Recommended smallest fix

Store the already-computed effective depth on the returned native part immediately after computing it in kit.add. No new fallback in movingPart, new validation gate, explicit-plane change, helper duplication or service. Explicit depths remain exact; omitted depths remain the existing rendered1.75. This also makes the descriptor honest for the existing camera path without changing any stationary geometry.

Problem: actual adopted Calibration frame goes blank.
Observed symptom: reported NaN moving-ring base/fov despite working behaviour transitions.
Root cause: kit.add computes a valid default render depth but leaves it.depth undefined.
Evidence: onboarding-shell332 versus285; kit455–460; calibration95–101; scroll14/31;813 actual report and held patch.
Failed approaches: no source attempt; temporary host fallback is not final adoption.
Corrective action: preserve computed depth on the native descriptor.
Verification test: same native finite-coordinate regression plus genuine public build and actual813 affected-route retake.
Related components: native kit only product change; existing Calibration fixture; readonly host adapter.
Remaining uncertainty: actual corrected host/captures/fonts/fidelity/installed/human/physical results.
