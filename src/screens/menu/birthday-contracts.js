// @ts-check
/**
 * Formatted display truth only; missing or not-ready labels paint unknown (em dash).
 * Hosts own date draft, month names, arithmetic, validity, age, policy and saves.
 * @typedef {Readonly<{label:string|null,options?:readonly string[],selectedIndex?:number,ready:boolean,previousDisabled:boolean,nextDisabled:boolean}>} BirthdayValue
 * @typedef {Readonly<BirthdayValue & {decreaseTenDisabled:boolean,increaseTenDisabled:boolean}>} BirthdayYear
 * @typedef {Readonly<{mode:'signup'|'edit',month:BirthdayValue,year:BirthdayYear,day:BirthdayValue,disabled:boolean,saveDisabled:boolean,saveLabel?:'Save'|'Continue',showBack?:boolean,backDisabled?:boolean,message?:string|null,error?:string|null}>} BirthdayModel
 * @typedef {Readonly<{selectValue?:(key:'month'|'year'|'day',index:number,part:object,input:unknown)=>void,adjustMonth?:(delta:number,part:object,input:unknown)=>void,adjustYear?:(delta:number,part:object,input:unknown)=>void,adjustDay?:(delta:number,part:object,input:unknown)=>void,editSave?:(part:object,input:unknown)=>void,back?:(part:object,input:unknown)=>void}>} BirthdayActions
 * All native intents run synchronously with actual part/input, never mutate the
 * date locally. Month/day steps are -1/+1; year also has -10/+10. Missing actions,
 * unknown labels, readiness and global/per-control flags gate native targets.
 * Edit Save requires all three supplied known/ready values and saveDisabled=false;
 * it does not validate, persist or navigate. Signup has no body Save/Back/Next.
 * Optional message/error are literal host outcome copy, never local success.
 * Both remain readable through native status paging; error appears first in
 * the shared error color, followed by message. Absent/null/empty adds no UI.
 * Optional edit Back uses the host's live standalone footer; onboarding shell,
 * progress tracker, Back/Next, policy and authoritative outcomes stay external.
 */
export {};
