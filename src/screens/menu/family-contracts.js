// @ts-check
/**
 * @typedef {'text'|'muted'|'highlight'} FamilyTone
 * @typedef {Readonly<{
 * id:string,name:string|null,meta:string|null,metaTone:FamilyTone,
 * avatar:CanvasImageSource|null,available:boolean|null,disabled:boolean|null
 * }>} FamilyChildRow
 * @typedef {Readonly<{text:string|null,role:'body'|'note',tone:FamilyTone}>} FamilyParagraph
 * @typedef {Readonly<{label:string|null,available:boolean|null,disabled:boolean|null}>} FamilyControl
 * @typedef {Readonly<{
 * view:'list',title:string|null,subtitle:string|null,rows:ReadonlyArray<FamilyChildRow>,
 * note:string|null,busy:boolean|null,disabled:boolean|null
 * }>|Readonly<{
 * view:'confirmation',title:string|null,subtitle:string|null,childId:string|null,
 * paragraphs:ReadonlyArray<FamilyParagraph>,cancel:FamilyControl|null,confirm:FamilyControl|null,
 * busy:boolean|null,disabled:boolean|null
 * }>} FamilyModel
 * @typedef {Readonly<{
 * selectChild?:(childId:string,part:object,input:unknown)=>void,
 * cancel?:(childId:string,part:object,input:unknown)=>void,
 * confirm?:(childId:string,part:object,input:unknown)=>void
 * }>} FamilyActions
 *
 * Existing Family list/parent confirmation BODY only, not new routes. Hosts
 * supply real IDs, formatted name/meta/tone, decoded avatars and every sentence,
 * label/capability/global fact. Null stays absent/unknown, never age, consent,
 * deadline, sample child or success. Borrowed images are not fetched/destroyed.
 * Known nonempty ID, available===true, disabled===false, global busy===false
 * and disabled===false plus named callback are required to invoke. Callback
 * presence defines stable native topology; blocked native targets stay inert.
 * Requests are synchronous with actual native part/input, no optimistic state.
 * Host closes over destructive operation/context; it is never inferred from
 * label or a new token/requestID. Host owns eligibility/account/consent/services,
 * confirmation outcome/persistence/routes/chrome/Back and deletion deadlines.
 * Only local scroll is presentation state. No game capability/adoption/freeze
 * change or default child/avatar/policy copy is provided by this presenter.
 */
export {};
