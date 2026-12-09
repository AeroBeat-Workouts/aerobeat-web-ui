// @ts-check
/**
 * Capture/region device preferences, NOT account/Friends sharing or paid policy.
 * @typedef {Readonly<{
 * id:string,label:string|null,sub:string|null,value:string|null,on:boolean|null,
 * restricted:boolean|null,restriction:string|null,available:boolean|null,disabled:boolean|null
 * }>} DevicePrivacyPreference
 * @typedef {Readonly<{label:string,available:boolean|null,disabled:boolean|null}>} DevicePrivacyBack
 * @typedef {Readonly<{
 * title:string|null,message:string|null,preferences:ReadonlyArray<DevicePrivacyPreference>,
 * showBack:boolean,back:DevicePrivacyBack|null,busy:boolean|null,disabled:boolean|null
 * }>} DevicePrivacyModel
 *
 * Stable IDs and all formatted copy/effective values/restrictions come from hosts.
 * Null copy stays absent; null/non-boolean on paints the native unknown marker,
 * never OFF. Restricted ON is valid and remains visibly ON. Restriction is not a
 * paid lock: no Premium target metadata or crown is set. Optional value and
 * restriction strings are supplied display facts, never policy calculations.
 * Select requires known boolean on, restricted===false, available===true,
 * disabled===false, screen busy/disabled===false, known ID and callback.
 * Standalone Back is opt-in showBack===true with a supplied enabled capability
 * and callback; shared chrome/navigation remains external. All intents are
 * synchronous native ID/part/input requests only. Hosts toggle/save/publish the
 * actual outcome and own camera/capture/region/account/consent/persistence/errors.
 * @typedef {Readonly<{
 * selectPreference?:(id:string,part:object,input:unknown)=>void,
 * back?:(part:object,input:unknown)=>void
 * }>} DevicePrivacyActions
 */
export {};
