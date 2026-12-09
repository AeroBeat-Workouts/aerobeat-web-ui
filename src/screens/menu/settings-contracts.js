// @ts-check
/**
 * Settings list BODY only. Hosts supply complete read-only entries in display
 * order, including any eligible Family row and the real game's group IDs.
 * No fixture, provider registry, route function or account/service enters here.
 *
 * @typedef {Readonly<{id:string,label:string,disabled:boolean,locked:boolean}>} SettingsEntry
 * @typedef {Readonly<{
 * entries:ReadonlyArray<SettingsEntry>,title?:string,message?:string,versionText?:string
 * }>} SettingsModel
 *
 * Title defaults to Settings. Message/versionText are optional honest host copy;
 * omitted copy adds no UI. Hosts translate loading/saving into disabled entries.
 * Local scroll state is presentation-only. Updates never replay actions.
 *
 * @typedef {Readonly<{
 * selectSetting?:(id:string,part:object,input:unknown)=>void
 * }>} SettingsActions
 *
 * Selection is synchronous and forwards the stable ID and actual native input.
 * The host resolves IDs to its routes/groups and enforces age, rights, family,
 * capability and entitlement policy. Missing callbacks/disabled rows gate input.
 * Locked rows use the existing kit Premium prompt (explicit pointer/XR only),
 * not protected selection; its host-owned onUpgrade receives the native part.
 * Persistent chrome, account/options bodies and kit disposal stay external.
 */
export {};
