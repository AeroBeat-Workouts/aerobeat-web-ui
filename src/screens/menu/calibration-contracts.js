// @ts-check
/**
 * Supplied notice capability, never inferred from selected input or XR availability.
 * @typedef {Readonly<{kind:'inputSettings'|'enterVr',label:string,available:boolean|null,disabled:boolean|null}>} CalibrationNoticeAction
 * @typedef {Readonly<{
 * view:'calibration'|'notice',title:string|null,subtitle:string|null,status:string|null,
 * notice:string|null,progress:number|null,locked:boolean|null,
 * noticeAction:CalibrationNoticeAction|null,busy:boolean|null,disabled:boolean|null
 * }>} CalibrationModel
 *
 * All copy is host supplied. Null stays absent; no default input, instruction,
 * success or readiness is invented. Progress is a known normalized fraction, not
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
 * @typedef {Readonly<{
 * inputSettings?:(part:object,input:unknown)=>void,
 * enterVr?:(part:object,input:unknown)=>void,
 * celebrationComplete?:(ring:object)=>void
 * }>} CalibrationActions
 */
export {};
