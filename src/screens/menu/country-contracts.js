// @ts-check
/**
 * Supplied already-filtered display rows, never a country catalog or policy data.
 * Hosts own IDs, ordering, selection, query/filtering, locale, consent and saves.
 * @typedef {Readonly<{id:string,label:string,selected:boolean,disabled?:boolean}>} CountryDisplay
 * @typedef {'ready'|'loading'|'empty'|'error'|'unavailable'|'unknown'} CountryStatus
 * @typedef {Readonly<{countries:ReadonlyArray<CountryDisplay>,query:string,status:CountryStatus,typing:boolean,disabled?:boolean,queryDisabled?:boolean,message?:string|null}>} CountryModel
 * status ready enables supplied rows. Empty/status message is host copy; omitted
 * message paints nothing, never an invented No results or readiness claim.
 * typing is host truth; in XR it replaces rows with the host's existing keyboard.
 * @typedef {Readonly<{requestQuery?:(value:string,part:object,input:unknown)=>(()=>void)|void,chooseCountry?:(id:string,part:object,input:unknown)=>void}>} CountryActions
 * Native synchronous callbacks only; choosing never changes selection locally.
 * requestQuery opens the host's one text-entry service. Host owns maxLength40,
 * draft/onChange/onSubmit/onCancel and platform/XR input. Optional returned silent
 * idempotent cleanup belongs to the screen, survives result/body rebuilds and is
 * invoked only on replacement request or final removal. Synchronous host updates
 * or removal while opening cannot lose cleanup. No keyboard or input is created.
 * Onboarding shell, tracker, Back/Next and all route/persistence outcomes are external.
 */
export {};
