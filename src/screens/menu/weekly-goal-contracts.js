// @ts-check
/**
 * Host-owned unsaved goal selection; null/invalid values remain unknown, never 3.
 * saveLabel is the host's existing flow copy, not an inferred onboarding state.
 * @typedef {Readonly<{selectedDays:number|null,completedDays?:number|null,disabled:boolean,saveDisabled:boolean,saveLabel:'Save'|'Continue',showBack?:boolean,backDisabled?:boolean}>} WeeklyGoalModel
 * @typedef {Readonly<{chooseDays?:(days:number,part:object,input:unknown)=>void,save?:(days:number,part:object,input:unknown)=>void,back?:(part:object,input:unknown)=>void}>} WeeklyGoalActions
 * All callbacks are synchronous native intents. Choosing does not change the
 * model or persist; Save forwards only a valid integer 1..7 and never navigates.
 * Missing actions/global disable gate their controls. saveDisabled and invalid
 * selection independently gate Save; backDisabled gates optional standalone Back.
 * Shared bars, draft updates, validation, persistence and routing are host-owned.
 */
export {};
