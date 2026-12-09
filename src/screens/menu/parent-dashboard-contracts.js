// @ts-check
/**
 * @typedef {'text'|'muted'|'highlight'} ParentDashboardTone
 * @typedef {Readonly<{text:string|null,tone:ParentDashboardTone}>} ParentDashboardCopy
 * @typedef {Readonly<{id:string,label:string|null,value:string|null,tone:ParentDashboardTone}>} ParentDashboardFact
 * @typedef {Readonly<{label:string|null,available:boolean|null,disabled:boolean|null,status:ParentDashboardCopy|null}>} ParentDashboardControl
 * @typedef {Readonly<{id:string,title:string|null,detail:string|null,value:boolean|null,valueLabel:string|null,tone:ParentDashboardTone|null}>} ParentDashboardPermission
 * @typedef {Readonly<{
 * title:string|null,name:string|null,accountLabel:string|null,country:string|null,
 * avatar:CanvasImageSource|null,consent:ParentDashboardFact,consentNote:string|null,
 * friendsLabel:string|null,friendsNames:ReadonlyArray<string>,friendsNote:string|null
 * }>} ParentDashboardChild
 * @typedef {Readonly<{
 * title:string|null,subtitle:string|null,status:ParentDashboardCopy|null,
 * permissions:ReadonlyArray<ParentDashboardPermission>,portal:ParentDashboardControl|null
 * }>} ParentDashboardFeatures
 * @typedef {Readonly<{
 * title:string|null,rows:ReadonlyArray<ParentDashboardFact>,download:ParentDashboardControl|null,
 * deleteAccount:ParentDashboardControl|null,withdrawConsent:ParentDashboardControl|null
 * }>} ParentDashboardData
 * @typedef {Readonly<{
 * childId:string|null,child:ParentDashboardChild,features:ParentDashboardFeatures,
 * data:ParentDashboardData,busy:boolean|null,disabled:boolean|null
 * }>} ParentDashboardModel
 * @typedef {Readonly<{
 * openParentPortal?:(childId:string,part:object,input:unknown)=>void,
 * downloadData?:(childId:string,part:object,input:unknown)=>void,
 * deleteAccount?:(childId:string,part:object,input:unknown)=>void,
 * withdrawConsent?:(childId:string,part:object,input:unknown)=>void
 * }>} ParentDashboardActions
 *
 * Hosts supply ALL facts, copy, IDs, decoded avatar and capabilities. No default
 * child/avatar/consent/date/week/names, permission dependency or ended-state
 * inference. Permission valueLabel overrides known boolean On/Off text; null
 * value without valueLabel paints an em dash, never inferred Off. Nullable tone
 * uses highlight for known On, muted for known Off/unknown. Known Off mutes its
 * title; these rows NEVER select, toggle or dim just because informational.
 * Null copy remains absent; no portal/account/permission default sentences.
 * Known childId plus explicit available=true, disabled=false and named callback
 * create an action; global busy/disabled must both be false to invoke it.
 * Actual native part and input pass synchronously, no local success mutation.
 * Host owns portal URL/VR exit/destructive confirmation/services/outcomes and
 * all chrome/Back/routes/Next. Only narrow tab and scroll offsets are local UI
 * state; native Child/Features/Data tabs initially select Child. This mock
 * presenter does not grant or adopt a game capability or bypass a release freeze.
 */
export {};
