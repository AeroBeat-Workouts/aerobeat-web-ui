// @ts-check
/**
 * Supplied notice capability, never inferred from selected input or XR availability.
 * @typedef {Readonly<{kind:'inputSettings'|'enterVr',label:string,available:boolean|null,disabled:boolean|null}>} CalibrationNoticeAction
 * Host-borrowed live frame. Publish only a drawable source with known positive
 * dimensions and an actual new nonnegative finite frameVersion for each frame.
 * The presenter contains the ENTIRE image (letterboxing allowed), never crops it.
 * No source/stream/texture ownership transfers: host starts, decodes and stops it.
 * Frame cadence is host publication cadence; no video readiness or time polling.
 * Equal source/version/dimensions produce zero feed uploads, even for live video.
 * @typedef {Readonly<{source:CanvasImageSource,frameVersion:number,width:number,height:number}>} CalibrationTrackingFeed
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
 * Tracking is a distinct flat/webcam/mobile view AFTER host camera permission.
 * Adapter supplies guidance 'Step back so your whole body is in frame' and label
 * 'Getting body tracking ready…'; null copy paints nothing. Host owns MediaPipe
 * lazy loading after choosing Camera, actual progress/error/retry/readiness and
 * switching view to calibration. State ready is EXPLICIT HOST truth, never
 * derived from progress1, locked, elapsed time or animation. The optional framing
 * label is soft NONBLOCKING information shown only in ready; inFrame may only
 * style that supplied label. Unknown remains unknown/absent. It never gates ANY
 * target, Next, navigation, readiness or success. Continue stays the EXISTING
 * HOST chrome bottom-right Next; no body button or continue action exists here.
 * Before ready, guidance is text only with the approved live feed/progress ring:
 * no pose/tracking overlay. A host already ready on entry may skip this view by
 * its own routing; the SDK never auto-skips. While loading, top-level progress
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
 * remembered choice and skipping the corner check. Supplying actions.selectHand
 * adds the presenter's single cycling current-value control in the native footer,
 * independent of chrome. Its width reserves the existing Back/Continue slots and
 * TARGET_GAP on both sides. Narrow portrait labels use TEXT_MIN and three short
 * lines rather than shrinking existing navigation or any profile floor.
 * Busy/disabled/locked and native visibility/lifetime guards apply. Selection is
 * acknowledged-only. No choice is added to tracking/notice or buildOnboarding.
 * @typedef {Readonly<{
 * selectHand?:(value:'left'|'right'|null,part:object,input:unknown)=>void,
 * inputSettings?:(part:object,input:unknown)=>void,
 * enterVr?:(part:object,input:unknown)=>void,
 * retry?:(part:object,input:unknown)=>void,
 * celebrationComplete?:(ring:object)=>void
 * }>} CalibrationActions
 */
export {};
