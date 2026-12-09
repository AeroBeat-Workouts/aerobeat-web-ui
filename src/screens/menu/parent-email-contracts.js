// @ts-check
/**
 * @typedef {Readonly<{available:boolean|null,disabled:boolean|null}>} ParentEmailCapability
 * @typedef {Readonly<{label:string|null,available:boolean|null,disabled:boolean|null}>} ParentEmailControl
 * @typedef {Readonly<{
 * title:string|null,subtitle:string|null,email:string|null,placeholder:string|null,
 * status:string|null,info:ReadonlyArray<string|null>,note:string|null,typing:boolean,
 * emailEntry:ParentEmailCapability,privacy:ParentEmailControl,guest:ParentEmailControl,
 * busy:boolean|null,disabled:boolean|null
 * }>} ParentEmailModel
 *
 * All copy/draft/status/capabilities are host facts, with no email default,
 * normalization, validation, truncation or consent policy. Null stays absent;
 * only the supplied placeholder is painted for a null/empty draft. Native entry
 * requires available===true, disabled===false and screen busy/disabled===false;
 * labelled secondary controls also require known nonempty labels/callbacks.
 * Only actual XR plus typing===true suppresses secondary body content. Flat
 * focus never hides it. Send/Back/steps are host shell, not body controls.
 * requestEmail calls the EXISTING host email-mode entry synchronously, forwarding
 * the literal nullable draft and actual native part/input. Its optional cleanup
 * is owned by the screen, retained across reentrant snapshot/profile/body
 * replacement, replaced once by the next request and released once on final
 * removal or a Privacy/Guest intent. Hosts own entry callbacks and publish the
 * next model; no second keyboard/input service or asynchronous wrapper exists.
 * This supplied body is currently for the mock: game Parent Email is unavailable
 * pending a future real consent service. No send/account/guest outcome is implied.
 * @typedef {Readonly<{
 * requestEmail?:(email:string|null,part:object,input:unknown)=>(void|(()=>void)),
 * privacy?:(part:object,input:unknown)=>void,
 * guest?:(part:object,input:unknown)=>void
 * }>} ParentEmailActions
 */
export {};
