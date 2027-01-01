// @ts-check
/**
 * @typedef {'mouse-only'|'two-hand-hold'|'point-swipe'|'one-hand-hold'|'wrist-confirm-left'|'wrist-confirm-right'} CameraMenuControlId
 * @typedef {Readonly<{
 * id:CameraMenuControlId,label:string|null,description:string|null,enabled:boolean|null
 * }>} CameraMenuControlOption
 * @typedef {Readonly<{
 * title:string|null,experiment:string,subtitle:string|null,value:CameraMenuControlId|null,
 * enabled:boolean|null,options:ReadonlyArray<CameraMenuControlOption>,error:string|null
 * }>} CameraMenuControlsModel
 * @typedef {Readonly<{
 * setCameraControls?:(id:CameraMenuControlId,part:object,input:unknown)=>void
 * }>} CameraMenuControlsActions
 *
 * Host supplies unique ordered supported ID records (suffix denotes primary wrist), all literal copy,
 * current selection and capabilities. Null value means unknown, not a default.
 * Rows are single-choice display/intents only; requests never change value.
 * Native target presence does not depend on callback/enabled facts; missing
 * callback and unknown/false enabled facts disable the SAME target. Requests
 * are synchronous with current ID and actual native part/input, guarded by
 * global+row enabled===true, known ID, callback and live whole native visibility.
 * Host owns enum validation, defaults, local persistence, routes/auth/media,
 * pose/gesture mechanics and thresholds, calibration, Back/chrome and outcomes.
 * Error is supplied display copy only, not an admission or readiness policy.
 * Existing SettingsModel.entries/selectSetting supplies the host entry; no new
 * Settings API is required. No paid lock, secondary action or SDK behavior.
 */
export {};
