// @ts-check
/**
 * The host owns query, filter, page and Preview routing. Supply immutable display
 * facts, not provider records. Omit unknown completion, duration and song data.
 * @typedef {'genre'|'artist'|'creator'|'tag'|'time'|'source'} SearchFilterKey
 * @typedef {'filters'|'results'} SearchPanel
 * @typedef {'ready'|'loading'|'empty'|'error'|'unavailable'} SearchStatus
 * @typedef {Readonly<{id:string,label:string,selected:boolean,disabled?:boolean,tip?:string}>} SearchFilterOption
 * @typedef {Readonly<{options:ReadonlyArray<SearchFilterOption>,disabled?:boolean}>} SearchFilter
 * @typedef {Readonly<{id:string,name:string,subtitle?:string,summary?:string,duration?:string,chartLabel?:string,completed?:boolean,bookmarked?:boolean,songs?:ReadonlyArray<import('./contracts.js').HomeSong>,artwork:import('./contracts.js').CoverArtwork|null,disabled?:boolean}>} SearchResult
 * @typedef {Readonly<{status:SearchStatus,title?:string,detail?:string,summary?:string}>} SearchFeed
 * @typedef {Readonly<{id:string,canPrevious:boolean,canNext:boolean,loading?:boolean,previousLabel?:string,nextLabel?:string}>} SearchPaging
 * @typedef {Readonly<{
 * query:string,queryDisabled?:boolean,typing?:boolean,disabled?:boolean,
 * filters:Readonly<Record<SearchFilterKey,SearchFilter>>,results:ReadonlyArray<SearchResult>,
 * feed:SearchFeed,paging?:SearchPaging,initialRow?:number,
 * initialPanel?:SearchPanel,initialFilter?:SearchFilterKey
 * }>} SearchModel
 *
 * Flat typing keeps results live. XR typing reserves their space for the keyboard:
 * requestQuery's optional fourth argument is that space as world key panel bounds.
 * requestQuery returns silent idempotent cleanup, retained across results changes.
 * openResult resolves the clicked ID directly, without an intermediate selection.
 * To restore Search, remember the filter and row alongside the host's existing query.
 * @typedef {Readonly<{
 * requestQuery?:(value:string,part:object,input:unknown,bounds?:{x:number,y:number,w:number,h:number})=>(()=>void)|void,
 * selectFilter?:(filter:SearchFilterKey,optionId:string,part:object,input:unknown)=>void,
 * rememberPosition?:(filter:SearchFilterKey,row:number)=>void,
 * toggleBookmark?:(id:string,part:object,input:unknown)=>void,
 * openResult?:(id:string,part:object,input:unknown)=>void,
 * loadMore?:(pageId:string,part:object,input:unknown)=>void,
 * previousPage?:(pageId:string,part:object,input:unknown)=>void,
 * nextPage?:(pageId:string,part:object,input:unknown)=>void
 * }>} SearchActions
 */
export {};
