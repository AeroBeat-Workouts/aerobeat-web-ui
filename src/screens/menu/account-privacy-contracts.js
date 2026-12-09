// @ts-check
/**
 * Account sharing preferences only, not multiplayer Safety/Data or game capture/region privacy.
 * Hosts supply effective values and restrictions; an age reason is not a paid entitlement.
 * @typedef {object} AccountPrivacyPreference
 * @property {string} id Stable host preference ID.
 * @property {string} label
 * @property {string|null} [sub]
 * @property {boolean} value Authoritative effective value; never changed by the presenter.
 * @property {boolean} disabled
 * @property {string|null} [lockLabel] Restriction reason (for example 18+); disables selection.
 */
/**
 * @typedef {object} AccountPrivacyModel
 * @property {ReadonlyArray<AccountPrivacyPreference>} preferences Ordered by the host.
 * @property {string|null} [message] Optional informational copy below the title.
 * @property {boolean} [showBack] Opt into standalone Back; shared bars remain external.
 */
/**
 * @typedef {object} AccountPrivacyActions
 * @property {(id:string,nextValue:boolean,part:object,input:object|string)=>void} [setPreference] Synchronous intent only; host publishes the next snapshot.
 * @property {(part:object,input:object|string)=>void} [back]
 */
export {};
