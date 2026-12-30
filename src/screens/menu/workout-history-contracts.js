// @ts-check
/**
 * Workout history BODY display records (bfbg.50, Account > Profile > Workout history).
 * The host owns the reads (GET /v1/me/history cursor pages), query/filter state, Preview routing,
 * DELETE and every label; the screen lays out what it is given and never invents a fact.
 * @typedef {'date'|'mode'|'input'|'grade'} HistoryFilterKey
 * @typedef {Readonly<{id:string,label:string,selected:boolean,disabled?:boolean}>} HistoryFilterOption
 * @typedef {Readonly<{label:string,value:string,options:ReadonlyArray<HistoryFilterOption>,disabled?:boolean}>} HistoryFilter
 * label names the filter ('Date'); value is the selected option's short label ('Last 30 days').
 * @typedef {Readonly<{id:string,title:string,artist?:string|null,grade?:string|null,pointsLabel?:string|null}>} HistorySong
 * @typedef {Readonly<{id:string,kind:'playlist'|'song',title:string,cover?:object|null,modeLabel?:string|null,inputLabel?:string|null,dateLabel:string|null,timeLabel:string|null,
 *   caloriesLabel:string|null,pointsLabel:string|null,grade:string|null,accuracy:number|null,feverKept:boolean,
 *   songs:ReadonlyArray<HistorySong>,openable:boolean,deleteDisabled?:boolean,
 *   hover?:import('./contracts.js').HomeHover|null}>} HistoryRow
 * One row per playlist run (kind 'playlist': the Playlist Complete grade/Fever ring, points, title, date,
 * time and calories, with its songs grouped under it) or one older single-song play (kind 'song').
 * accuracy (0..100) places the ring; null leaves only the letter. grade null shows an em dash.
 * openable shows Open (left of the red trash can); hover is the Search/Library playlist hover card.
 * cover is the row's thumbnail (a menu image or borrowed GPU cover, as Playlist Complete rows take), drawn left of the
 * ring or badge; null keeps the cover placeholder, and a late cover repaints only its row. modeLabel and inputLabel
 * ('Boxing', 'AR') join the date/time/calories facts (their own line on phone).
 * @typedef {'loading'|'ready'|'empty'|'unavailable'|'error'} HistoryStatus
 * @typedef {Readonly<{canNext:boolean,loading:boolean,failed?:boolean}>} HistoryPaging
 * failed: the last next-page read failed; the cursor is kept and the list ends in "Couldn't load more · Retry" (loadMore).
 * @typedef {Readonly<{status:HistoryStatus,title?:string|null,detail?:string|null,query:string,typing?:boolean,
 *   queryDisabled?:boolean,disabled?:boolean,filters:Readonly<Record<HistoryFilterKey,HistoryFilter>>,
 *   rows:ReadonlyArray<HistoryRow>,paging:HistoryPaging|null}>} HistoryModel
 * status 'unavailable' is the honest "not available yet" state (no server route); 'error' offers Retry
 * when actions.retry exists; 'empty' is a real empty page. title/detail are the host's notice copy.
 * Rows from later pages are appended by the host; the screen keeps its scroll position and asks for the
 * next page (loadMore) near the end while paging.canNext. A host that drops a removed row in place keeps the scroll position. Desktop lists every song under its run;
 * phone and VR fold them behind a tap on the row.
 * @typedef {Readonly<{
 *   requestQuery?:(value:string,part:object,input:unknown)=>(()=>void)|void,
 *   selectFilter?:(filter:HistoryFilterKey,optionId:string,part:object,input:unknown)=>void,
 *   loadMore?:()=>void,
 *   openPlaylist?:(rowId:string,part:object,input:unknown)=>void,
 *   deleteRun?:(rowId:string)=>void,
 *   retry?:(part:object,input:unknown)=>void,
 *   back?:(part:object,input:unknown)=>void
 * }>} HistoryActions
 * requestQuery opens the shared text entry exactly as Search does and returns its silent cleanup.
 * The trash can opens the screen's own confirmation; only Remove calls deleteRun. Missing callbacks
 * gate their targets; hosts re-check ownership and refresh rows and Account progress after DELETE.
 */
export {};
