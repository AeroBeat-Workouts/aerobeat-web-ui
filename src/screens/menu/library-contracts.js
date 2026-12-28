// @ts-check
/**
 * Hosts supply real newest-first results and retain query, filter and row across Preview.
 * Supplying `stations` (on every filter) lists the Radio Stations category; on that
 * filter the grid shows those stations instead of `results`. openResult gets the station ID.
 * `proLocked` gives For You and Radio Stations the locked-Pro treatment; `proRequired`
 * replaces the open For You or Radio Stations grid with the Pro offer.
 * failed = load failed (offline, timeout, 429, 5xx); retrying = the replay is running;
 * usable results win over the panel; genuine empty keeps the empty message.
 * @typedef {'recent'|'bookmarks'|'daily'|'popular'|'for-you'|'radio-stations'|'your-workouts'} LibraryFilter
 * @typedef {Readonly<{query:string,filter:LibraryFilter,row:number,results:ReadonlyArray<import('./search-contracts.js').SearchResult>,loading?:boolean,error?:string,failed?:boolean,retrying?:boolean,proRequired?:boolean,proLocked?:boolean,stations?:ReadonlyArray<import('./station-contracts.js').Station>}>} LibraryModel
 * @typedef {Readonly<{
 * requestQuery?:(entry:{value:string,part:object,input:unknown,onChange:(text:string)=>void,onSubmit:(text:string)=>void,onCancel:()=>void})=>(()=>void)|void,
 * retry?:(part:object,input:unknown)=>void,
 * setQuery?:(query:string)=>void,setFilter?:(filter:LibraryFilter)=>void,
 * rememberPosition?:(filter:LibraryFilter,row:number)=>void,
 * openResult?:(id:string,part:object,input:unknown)=>void
 * }>} LibraryActions
 */
export {};
