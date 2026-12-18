// @ts-check
/**
 * Hosts supply real newest-first results and retain query, filter and row across Preview.
 * @typedef {'recent'|'bookmarks'|'daily'|'popular'|'for-you'|'your-workouts'} LibraryFilter
 * @typedef {Readonly<{query:string,filter:LibraryFilter,row:number,results:ReadonlyArray<import('./search-contracts.js').SearchResult>,loading?:boolean,error?:string}>} LibraryModel
 * @typedef {Readonly<{
 * requestQuery?:(entry:{value:string,part:object,input:unknown,bounds?:{x:number,y:number,w:number,h:number},onChange:(text:string)=>void,onSubmit:(text:string)=>void,onCancel:()=>void})=>(()=>void)|void,
 * setQuery?:(query:string)=>void,setFilter?:(filter:LibraryFilter)=>void,
 * rememberPosition?:(filter:LibraryFilter,row:number)=>void,
 * openResult?:(id:string,part:object,input:unknown)=>void
 * }>} LibraryActions
 */
export {};
