// @ts-check
/**
 * BODY-only snapshots for the existing setup/setup-webcam/setup-vr routes.
 * All copy and capabilities are supplied. Null copy remains absent; unknown
 * facts do not imply selected input, permission, saved calibration or success.
 * @typedef {Readonly<{title:string|null,subtitle:string|null,busy:boolean|null,disabled:boolean|null}>} SetupBase
 * @typedef {Readonly<{id:string,kind:'webcam'|'vr'|'mouse',label:string|null,detail:string|null,selected:boolean|null,available:boolean|null,disabled:boolean|null,touch?:boolean}>} SetupInputChoice
 * @typedef {Readonly<{kind:'signIn'|'switchAccount',label:string|null,available:boolean|null,disabled:boolean|null}>} SetupAccountAction
 * @typedef {Readonly<{label:string|null,available:boolean|null,disabled:boolean|null}>} SetupShowAll
 * @typedef {SetupBase & Readonly<{view:'input',choices:ReadonlyArray<SetupInputChoice>,account:SetupAccountAction|null,showAll?:SetupShowAll|null}>} SetupInputModel
 *
 * Host-borrowed, decoded, already-mirrored display-ready canvas/bitmap/image.
 * Never supply a stream, Video/service object, or a source needing a frame pump.
 * Explicit finite nonnegative frameVersion changes for every published frame;
 * width/height are known positive display dimensions, not SDK-probed metadata.
 * Presenter contains the ENTIRE image, letterboxes/masks the native picture,
 * does not mirror/crop it again, and never destroys or stops the borrowed source.
 * Same source/version/dimensions with compatible clipping means zero feed uploads.
 * Framing/status changes paint separate parts, not the unchanged image.
 * @typedef {Readonly<{source:CanvasImageSource,frameVersion:number,width:number,height:number}>} SetupDisplayFrame
 * @typedef {Readonly<{inFrame:boolean|null}>} SetupFraming
 * @typedef {Readonly<{kind:'allowCamera'|'retryCamera',label:string|null,available:boolean|null,disabled:boolean|null}>} SetupCameraAction
 * @typedef {Readonly<{
 * state:'permission'|'blocked'|'framing',label:string|null,guidance:string|null,
 * status:string|null,framing:SetupFraming|null,frame:SetupDisplayFrame|null,
 * action:SetupCameraAction|null
 * }>} SetupCamera
 * @typedef {SetupBase & Readonly<{view:'camera',camera:SetupCamera}>} SetupCameraModel
 * @typedef {Readonly<{label:string|null,detail:string|null,available:boolean|null,disabled:boolean|null}>} SetupVrEntry
 * @typedef {SetupBase & Readonly<{view:'vr',entry:SetupVrEntry|null}>} SetupVrModel
 * @typedef {SetupBase & Readonly<{view:'mouse',touch?:boolean}>} SetupMouseModel
 * @typedef {SetupInputModel|SetupCameraModel|SetupVrModel|SetupMouseModel} SetupModel
 *
 * Input choices are the current Webcam/VR/Mouse records with unique actual stable IDs,
 * not an input-provider registry. Selection is only each supplied selected fact.
 * Optional account action is explicitly offered by the host; no auth is inferred.
 * VR subtitle is the supplied native prompt; entry is only the offered body card.
 * Camera label is the permission/blocked prompt; guidance is supplied asking copy
 * or optional text above the framing picture. Status is the real host body status
 * in permission/blocked and the native picture pill in framing. Null paints none.
 * Available/disabled/selected/busy changes retain compatible parts and targets.
 * Null offered objects omit their UI; unknown capability flags disable, not hide.
 * All domain actions require available===true, disabled===false, global
 * busy/disabled===false, a matching callback and the current fully visible native
 * target. Camera allowCamera is valid only in permission; retryCamera only in
 * blocked. In framing, guide color and status are informational, never readiness
 * or admission. No progress/timeout/auto-forward/Next outcome is computed here.
 *
 * The host owns media permission/getUserMedia, streams/Video/track/play/stop,
 * decoding/mirroring/version publication, frame cadence, XR entry/session,
 * authentication, input persistence, calibration/admission/returning/skip policy,
 * routes and ALL Next/Back/step chrome. First-run permission -> tracking and
 * already-ready/returning skips are HOST routes. Existing createCalibrationScreen
 * tracking is the ONLY tracking implementation; Setup has no tracking view.
 * Body camera action may be null when the shell's Next owns Allow/Try again.
 * No polling, service, readiness inference or optimistic domain edits exist here.
 *
 * All named optional callbacks are synchronous trusted-gesture intents. Actual
 * input ID and actual current native part/input are forwarded without deferral.
 * @typedef {Readonly<{
 * selectInput?:(id:string,part:object,input:unknown)=>void,
 * showAll?:(part:object,input:unknown)=>void,
 * allowCamera?:(part:object,input:unknown)=>void,
 * retryCamera?:(part:object,input:unknown)=>void,
 * enterVr?:(part:object,input:unknown)=>void,
 * signIn?:(part:object,input:unknown)=>void,
 * switchAccount?:(part:object,input:unknown)=>void
 * }>} SetupActions
 */
export {};
