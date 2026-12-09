// @ts-check
/**
 * @typedef {Readonly<{
 * title:string|null,subtitle:string|null,statement:string|null,guidance:string|null,
 * checked:boolean|null,available:boolean|null,busy:boolean|null,disabled:boolean|null
 * }>} MusicRightsModel
 * @typedef {Readonly<{
 * setChecked?:(requestedValue:boolean,part:object,input:unknown)=>void
 * }>} MusicRightsActions
 *
 * Supplied Music rights acknowledgement BODY only, not account Data rights.
 * Hosts supply ALL legal copy and effective truth. Null copy stays absent;
 * null checked paints an unknown dash, never an inferred acknowledgement.
 * A synchronous intent requests !suppliedChecked only with a known boolean,
 * available=true, busy=false, disabled=false and a real callback. The native
 * input/visibility guards still apply. No optimistic checkbox change occurs.
 *
 * Hosts own rights policy, authentication, saves/errors, legal interpretation,
 * Continue/Next/Back, step chrome, routes and actual outcomes. This export adds
 * no mock/game route or service and does not grant readiness or music rights.
 */
export {};
