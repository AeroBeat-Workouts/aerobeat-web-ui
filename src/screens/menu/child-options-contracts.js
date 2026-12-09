// @ts-check
/**
 * @typedef {Readonly<{
 * id:string,title:string|null,detail:string|null,value:boolean|null,
 * managed:boolean|null,managedLabel:string|null,available:boolean|null,disabled:boolean|null
 * }>} ChildOptionRow
 * @typedef {Readonly<{
 * title:string|null,subtitle:string|null,rows:ReadonlyArray<ChildOptionRow>,busy:boolean|null,disabled:boolean|null
 * }>} ChildOptionsModel
 * @typedef {Readonly<{
 * setOption?:(id:string,requestedValue:boolean,part:object,input:unknown)=>void
 * }>} ChildOptionsActions
 *
 * Fully supplied child choices only. Hosts own parent/consent/account policy,
 * effective values, persistence/services and chrome/routes/Back. No parentAllows,
 * forced false, default permissions/managed sentence or optimistic mutation.
 * Only managed===false, known boolean value, available===true, disabled===false
 * and callback create a native selection intent. Screen busy/disabled must both
 * be explicitly false to invoke. Intents synchronously request !suppliedValue
 * with the actual stable ID/native part/input; hosts publish the real outcome.
 * Managed/unknown/read-only rows have no selection callback and remain normally
 * visible, not whole-opacity grey. Only managed===true paints the source lock
 * art and supplied managedLabel; null does not become allowed or OFF. Known
 * unmanaged value paints its pure switch; unknown management/value paints an
 * em dash. Null title/detail/managedLabel stays absent. No paid lock/crown or
 * game capability/adoption is inferred from this supplied mock body.
 */
export {};
