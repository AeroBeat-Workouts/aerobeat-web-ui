// @ts-check
/**
 * Search BODY only. Hosts supply immutable display snapshots and decoded images,
 * never provider records, URLs, catalogs, stores or services. No query/filter engine
 * runs here. Empty/unavailable provider facets stay empty/disabled, not fake data.
 *
 * @typedef {'genre'|'artist'|'creator'|'tag'|'time'|'source'} SearchFilterKey
 * @typedef {'filters'|'results'|'detail'} SearchPanel
 * @typedef {'ready'|'loading'|'empty'|'error'|'unavailable'} SearchStatus
 * @typedef {Readonly<{id:string,label:string,selected:boolean,disabled?:boolean,tip?:string}>} SearchFilterOption
 * @typedef {Readonly<{options:ReadonlyArray<SearchFilterOption>,disabled?:boolean}>} SearchFilter
 * @typedef {Readonly<{id:string,name:string,subtitle:string,summary:string,artwork:CanvasImageSource|null,providerLogo?:CanvasImageSource|null,disabled?:boolean}>} SearchResult
 * @typedef {Readonly<{id:string,title:string,artist:string,length:string,selected?:boolean,disabled?:boolean}>} SearchDetailItem
 * @typedef {Readonly<{id:string,name:string,artwork:CanvasImageSource|null,summary:string,creator:string,provider:string,description:string,bookmarked:boolean,bookmarkDisabled?:boolean,selectDisabled?:boolean,items:ReadonlyArray<SearchDetailItem>}>} SearchDetail
 * @typedef {Readonly<{status:SearchStatus,title?:string,detail?:string,summary:string}>} SearchFeed
 * @typedef {Readonly<{id:string,canPrevious:boolean,canNext:boolean,previousLabel?:string,nextLabel?:string}>} SearchPaging
 * @typedef {Readonly<{
 * query:string,queryDisabled?:boolean,typing?:boolean,disabled?:boolean,
 * filters:Readonly<Record<SearchFilterKey,SearchFilter>>,results:ReadonlyArray<SearchResult>,
 * selectedId:string|null,detail:SearchDetail|null,feed:SearchFeed,paging?:SearchPaging,
 * initialPanel?:SearchPanel,initialFilter?:SearchFilterKey
 * }>} SearchModel
 *
 * Six icon-only filters retain Genre/Artist/Creator/Tag/Time/Provider (cloud).
 * The host supplies Provider's All providers/AeroBeat/BeatSaver options and stable
 * IDs, marking unsupported choices disabled. `summary`, `subtitle` and detail facts
 * are already formatted display copy; unknown truth stays unknown. Detail items are
 * songs in the mock; the real host may supply its existing selectable version rows.
 * Without selectDetailItem they remain normal informational rows with hover only;
 * supplied disabled flags still apply and no selection action is manufactured.
 * Optional paging exposes only the real host's existing Previous/Next controls.
 * `typing` is host truth for query focus/caret in both flat and XR modes. Flat typing
 * keeps ready results, scrolling and paging live; only actual XR typing suppresses
 * them for the existing host keyboard. Loading and supplied disabled guards still apply.
 *
 * Actions run synchronously on the native gesture stack with actual part/input.
 * IDs resolve in the host; no optimistic bookmark, selection, query or filter changes.
 * requestQuery opens the host's ONE existing text-entry service. The host owns its
 * maxLength, onChange/onSubmit/onCancel and draft/submit policy (mock live filtering,
 * real controller submission). Return silent idempotent cleanup for route teardown;
 * normal completed requests must also tolerate cleanup later. Cleanup is screen-owned:
 * ordinary result/detail body replacements never end an active request. Screen removal,
 * a replacement request or deliberate popup/filter/panel exit ends it. No keyboard is created.
 * Missing callbacks and supplied disabled flags gate their corresponding controls.
 * Panel/filter-tab selection and scrolling are presentation-only local state.
 *
 * @typedef {Readonly<{
 * requestQuery?:(value:string,part:object,input:unknown)=>(()=>void)|void,
 * selectFilter?:(filter:SearchFilterKey,optionId:string,part:object,input:unknown)=>void,
 * selectResult?:(id:string,part:object,input:unknown)=>void,
 * toggleBookmark?:(id:string,part:object,input:unknown)=>void,
 * openResult?:(id:string,part:object,input:unknown)=>void,
 * selectDetailItem?:(id:string,itemId:string,part:object,input:unknown)=>void,
 * previousPage?:(pageId:string,part:object,input:unknown)=>void,
 * nextPage?:(pageId:string,part:object,input:unknown)=>void
 * }>} SearchActions
 */
export {};
