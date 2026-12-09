// @ts-check
/**
 * Supplied parental-consent status BODY for mock/host facts. These game
 * capabilities are unavailable until a future real consent service exists.
 * No phase, email masking, consent/age/country/provider or guest policy lives here.
 *
 * @typedef {'resend'|'changeEmail'|'playGuest'|'askAgain'} ParentConsentStatusIntent
 * @typedef {Readonly<{text:string|null,role:'message'|'note',tone:'text'|'highlight'|'muted'}>} ParentConsentStatusParagraph
 * @typedef {Readonly<{intent:ParentConsentStatusIntent,label:string|null,enabled:boolean,disabled:boolean}>} ParentConsentStatusControl
 * @typedef {readonly [ParentConsentStatusControl]|readonly [ParentConsentStatusControl,ParentConsentStatusControl]} ParentConsentStatusRow
 * @typedef {Readonly<{
 * title:string|null,subtitle:string|null,
 * paragraphs:ReadonlyArray<ParentConsentStatusParagraph>,
 * controls:ReadonlyArray<ParentConsentStatusRow>,busy:boolean,disabled:boolean
 * }>} ParentConsentStatusModel
 * @typedef {(part:object,input:unknown)=>void} ParentConsentStatusAction
 * @typedef {Readonly<{
 * resend?:ParentConsentStatusAction,changeEmail?:ParentConsentStatusAction,
 * playGuest?:ParentConsentStatusAction,askAgain?:ParentConsentStatusAction
 * }>} ParentConsentStatusActions
 *
 * Rows explicitly describe body topology: paired Resend/Change then full Guest,
 * paired Change/Guest, or full AskAgain. No consent phase is inferred. A missing
 * row is absent; a null label paints no substitute. Message=bold native BODY;
 * note=normal native TEXT_MIN. Copy is already formatted/masked by the host.
 * Actions are synchronous native intents only; explicit enabled=true and clear
 * disabled/busy flags plus an actual callback are required. AskAgain is distinct
 * from Resend and ChangeEmail; no local retry, edit, send or approval is invented.
 * Check/Send/Continue belong to HOST bottom-nav Next, never this body's controls.
 * Hosts own shell/real step IDs, all routes/outcomes and resend/expiry/account/
 * approval/guest services. No clocks, sample grants, default email or once rule.
 */
export {};
