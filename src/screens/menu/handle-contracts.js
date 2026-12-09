// @ts-check
/**
 * Host display facts only. No handle catalog, normalization, validation, inferred
 * age, discriminator generation, service or successful signup lives here.
 * @typedef {Readonly<{id:string,label:string,disabled?:boolean}>} HandleSuggestion
 * @typedef {Readonly<{label:string,tone?:'normal'|'error'}>} HandleStatus
 * @typedef {'text'|'keyboard'|'speech'} HandleEntryMethod
 * @typedef {Readonly<{textEntry:boolean,keyboard:boolean,speech:boolean}>} HandleCapabilities
 * @typedef {Readonly<{name:string,suffix:string,subtitle:string,placeholder:string,typing:boolean,status?:HandleStatus|null,suggestions:ReadonlyArray<HandleSuggestion>,demoVR?:boolean,disabled?:boolean,fieldDisabled?:boolean,keyboardDisabled?:boolean,speechDisabled?:boolean,capabilities:HandleCapabilities}>} HandleModel
 * Supply up to four suggestions in authored 2x2 order. Missing slots are hidden
 * and disabled. Supply subtitle/instructions, suffix and placeholder literally.
 * Status includes host Heard/error copy; omission paints nothing. Actual XR or
 * explicit demoVR selects the VR body, never a capability or service claim.
 * @typedef {Readonly<{chooseSuggestion?:(id:string,part:object,input:unknown)=>void,requestEntry?:(value:string,method:HandleEntryMethod,part:object,input:unknown)=>(()=>void)|void}>} HandleActions
 * Callbacks are synchronous native intents, not optimistic display changes.
 * requestEntry opens the host's existing input/dictation service. Host owns
 * validation/maxLength16, change/submit/cancel and every value/status outcome.
 * Optional silent idempotent cleanup belongs to the SCREEN, survives body/XR/
 * suggestion rebuilds and closes on replacement request or final removal, even
 * when the host synchronously publishes, removes or opens a newer request.
 * Host owns ceremony shell, Back, Save handle/step/burst and avatar navigation.
 */
export {};
