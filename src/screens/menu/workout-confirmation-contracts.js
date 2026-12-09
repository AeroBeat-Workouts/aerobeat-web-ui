// @ts-check
/**
 * Workout confirmation BODY only. The route owner closes over its actual target
 * and operation. No request ID, provenance token or label-based operation exists.
 * Host-formatted null copy paints nothing, never default Yes/Cancel or policy.
 *
 * @typedef {Readonly<{label:string|null,enabled:boolean,disabled:boolean}>} WorkoutConfirmationControl
 * @typedef {Readonly<{
 * title:string|null,body:string|null,
 * cancel:WorkoutConfirmationControl|null,confirm:WorkoutConfirmationControl|null,
 * busy:boolean,disabled:boolean
 * }>} WorkoutConfirmationModel
 *
 * Native input requires explicit enabled=true, control.disabled=false,
 * busy=false, model.disabled=false and an actual callback. Unknown flags gate.
 * No optimistic copy/state or implicit nav.back behavior is provided. Hosts own
 * exit/results/partial scoring, restart/run/services, confirmation routes and
 * all real outcomes. Persistent chrome and its visibility remain host-owned.
 *
 * @typedef {Readonly<{
 * cancel?:(part:object,input:unknown)=>void,
 * confirm?:(part:object,input:unknown)=>void
 * }>} WorkoutConfirmationActions
 */
export {};
