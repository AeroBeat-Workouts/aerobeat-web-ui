// @ts-check
/**
 * Supplied notice capability, never inferred from selected input or XR availability.
 * @typedef {Readonly<{kind:'inputSettings'|'enterVr',label:string,available:boolean|null,disabled:boolean|null}>} CalibrationNoticeAction
 * Host-borrowed live frame. Publish only a drawable source with known positive
 * dimensions and an actual new nonnegative finite frameVersion for each frame.
 * The presenter contains the ENTIRE image (letterboxing allowed), never crops it.
 * No source/stream/texture ownership transfers: host starts, decodes and stops it.
 * Frame cadence is host publication cadence; no video readiness or time polling.
 * Only changes to the frame, dimensions, source, pose version or guide side repaint the feed.
 * @typedef {Readonly<{source:CanvasImageSource,frameVersion:number,width:number,height:number,
 * poseVersion?:number,landmarks?:ReadonlyArray<{name:string,x:number,y:number,confidence:number}>}>} CalibrationTrackingFeed
 * @typedef {Readonly<{label:string,available:boolean|null,disabled:boolean|null}>} CalibrationTrackingRetry
 * @typedef {Readonly<{inFrame:boolean|null,label:string|null}>} CalibrationTrackingFraming
 * @typedef {Readonly<{
 * state:'loading'|'error'|'ready',guidance:string|null,label:string|null,error:string|null,
 * feed:CalibrationTrackingFeed|null,retry:CalibrationTrackingRetry|null,
 * framing?:CalibrationTrackingFraming|null
 * }>} CalibrationTracking
 * @typedef {Readonly<{
 * view:'calibration'|'notice'|'tracking',title:string|null,subtitle:string|null,status:string|null,
 * notice:string|null,progress:number|null,locked:boolean|null,
 * noticeAction:CalibrationNoticeAction|null,busy:boolean|null,disabled:boolean|null,
 * tracking?:CalibrationTracking|null,activeHand?:'left'|'right'|null
 * }>} CalibrationModel
 *
 * Tracking is download-only. Supply a MediaPipe label, not a camera preview.
 * The host skips this view if ready and switches automatically to calibration
 * when loading completes. No Next, guidance or framing information is painted.
 * For Webcam calibration, supply tracking.state='ready' and the raw, unmirrored
 * feed. The presenter mirrors the entire frame above the native pose ring.
 * VR omits tracking. The host owns readiness, capture and routing.
 * While loading, top-level progress
 * finite0..1 paints actual progress; null/nonfinite rotates a constant segment
 * as an indeterminate UI animation, never fake accumulating loading progress.
 * Ready/error stops this loading animation and leaves a neutral ring; no native
 * lock/burst or business event is implied by the explicit informational ready view.
 * Tracking ignores locked/status/noticeAction and NEVER celebrates, transitions
 * or grants Next, including progress1 or elapsed UI time. Error state paints only
 * supplied error copy and exposes Retry only when supplied. retry(part,input)
 * requires state error, available===true, retry.disabled===false, global
 * busy/disabled===false, live current native part and a callback. No optimistic
 * retry/status/readiness is published. Removal releases only owned parts/tickers.
 *
 * All copy is host supplied. Existing subtitle is the calibration instruction
 * seam, including any host-confirmed VR pose/grip prompt. It renders above the
 * ring in the center panel at VR BODY size (otherwise TEXT_MIN), with matching
 * measurement, complete wrapping and native scrolling. Null/empty adds no
 * instruction or extra controls; this never lowers a global profile floor.
 * Hosts supply exact input policy/copy; the UI never assumes grips are required.
 * Null stays absent; no default input, instruction, success or readiness is invented. Progress is a known normalized fraction, not
 * time; null/non-finite paints no fill. Only locked===true requests the native
 * visual lock burst. Native caption is off; status uses the large H1 role.
 * Notice actions exist only in view notice and require available===true,
 * disabled===false, screen busy/disabled===false and their matching callback.
 * Native intents are synchronous and do not request camera/XR/services themselves.
 * celebrationComplete reports ONLY an800ms native UI animation completion using
 * its actual ring. It is not calibration success, Next permission or persistence.
 * A structural replacement can replay the native new-body visual burst; hosts
 * must not use that callback as a once-only business event. Removed/replaced
 * bodies cannot notify. Hosts own all progress/lock truth, input selection,
 * grips/tracking, native readiness, one-time policy, storage, real stepIDs,
 * Next/return timing/routes and chrome. No onLock business callback is invoked.
 * Optional activeHand selects anatomical left/right half T-pose; omitted/null
 * preserves two-handed art. Host supplies matching subtitle, owns sampling,
 * remembered choice and skipping the corner check. The presenter never adds a
 * selector. Hosts pass activeHand/selectHand to buildOnboarding for the single
 * native bottom-nav choice and update its acknowledged value with setActiveHand.
 * Chrome handEnabled must reflect host busy/disabled/locked state. Selection is
 * never optimistic. Hosts omit selectHand outside calibration and reserve the
 * centre footer with hideBack:true,nextLabel:null to avoid navigation overlap.
 * @typedef {Readonly<{
 * inputSettings?:(part:object,input:unknown)=>void,
 * enterVr?:(part:object,input:unknown)=>void,
 * retry?:(part:object,input:unknown)=>void,
 * celebrationComplete?:(ring:object)=>void
 * }>} CalibrationActions
 */
export {};
