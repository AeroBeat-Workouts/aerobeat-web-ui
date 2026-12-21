// @ts-check
/**
 * Data/rights/policy BODY only. The host owns legal destinations, services,
 * account/age/consent policy, confirmation, routes, chrome and actual outcomes.
 * All copy and stable IDs are supplied; this module contains no legal assertions.
 *
 * @typedef {Readonly<{id:string,label:string,available:boolean,disabled?:boolean}>} DataControl
 * `available` must be explicitly true to enable a supplied control. Missing or
 * unknown capability and missing callbacks remain disabled, not assumed ready.
 * @typedef {'legal'|'policy'|'sharing'|'download'|'deletion'} DataEntryKind
 * @typedef {Readonly<DataControl & {kind:DataEntryKind}>} DataEntry
 * @typedef {Readonly<{id:string,text:string,tone?:'text'|'muted'|'error',emphasis?:boolean}>} DataParagraph
 * @typedef {Readonly<{title:string,subtitle?:string|null,disabled?:boolean}>} DataPage
 * @typedef {Readonly<DataPage & {
 * view:'more',legalTitle:string,personalTitle:string,
 * legal:ReadonlyArray<DataEntry>,personal:ReadonlyArray<DataEntry>,note:string|null
 * }>} DataMoreModel
 * @typedef {Readonly<DataPage & {
 * view:'download'|'delete-review'|'delete-confirm',
 * explanation:ReadonlyArray<DataParagraph>,status:DataParagraph|null,
 * downloadAgain?:DataControl|null,review:DataControl|null,confirm:DataControl|null,done:DataControl|null
 * }>} DataRightsModel
 * @typedef {Readonly<DataPage & {
 * view:'policy',paragraphs:ReadonlyArray<DataParagraph>,
 * fullPolicy:DataControl|null,done:DataControl|null
 * }>} DataPolicyModel
 * @typedef {DataMoreModel|DataRightsModel|DataPolicyModel} DataModel
 *
 * More uses Legal/Your data columns in wide layouts. Mobile orders personal
 * entries, legal entries, then note. Labels/headings are host copy, not defaults.
 * Download explanation and deletion review/confirmation/status are published
 * facts. A click never advances a view, claims deletion or invents unavailable.
 * Supply review only for delete-review, confirm only for delete-confirm; download
 * may offer downloadAgain alongside explanation/status/Done. Omitted controls add no replacement UI.
 * Policy paragraphs are informational; fullPolicy requests a host action only.
 * `sharing` refers to sharing preferences, not device capture/region privacy.
 *
 * Every named synchronous intent carries the actual supplied control ID and
 * native part/input. The host rechecks capability/policy and publishes the next
 * model. No URL, window, download, delete, fetch, persistence or navigation runs
 * in the presenter. Local scroll offsets are the only mutable presentation state.
 *
 * @typedef {Readonly<{
 * openLegal?:(id:string,part:object,input:unknown)=>void,
 * openPolicy?:(id:string,part:object,input:unknown)=>void,
 * openSharing?:(id:string,part:object,input:unknown)=>void,
 * openDownload?:(id:string,part:object,input:unknown)=>void,
 * openDeletion?:(id:string,part:object,input:unknown)=>void,
 * reviewDeletion?:(id:string,part:object,input:unknown)=>void,
 * confirmDeletion?:(id:string,part:object,input:unknown)=>void,
 * done?:(id:string,part:object,input:unknown)=>void
 * }>} DataActions
 */
export {};
