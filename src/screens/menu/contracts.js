// @ts-check
/**
 * Home receives read-only display records. Stable IDs, decoded art and progress
 * come from the host. Null means unavailable, not zero or incomplete.
 *
 * @typedef {'stats'|'workouts'} HomePanel
 * @typedef {'ready'|'loading'|'empty'|'error'} HomeFeedStatus
 * @typedef {Readonly<{id:string,title:string,length:string|null}>} HomeSong
 * @typedef {Readonly<{summary:string|null,songs:ReadonlyArray<HomeSong>}>} HomeHover
 * @typedef {Readonly<{id:string,name:string,artwork:CanvasImageSource|null,completed:boolean|null,disabled:boolean,hover:HomeHover|null}>} HomePlaylist
 * @typedef {Readonly<{id:string,label:string,cards:ReadonlyArray<HomePlaylist>}>} HomeWorkoutRow
 * @typedef {Readonly<{goalDays:number|null,completedDays:number|null,level:number|null,points:number|null,days:ReadonlyArray<boolean|null>}>} HomeProgress
 * @typedef {Readonly<{status:HomeFeedStatus,title?:string,detail?:string}>} HomeFeed
 * @typedef {Readonly<{progress:HomeProgress,rows:ReadonlyArray<HomeWorkoutRow>,feed:HomeFeed,today?:HomePlaylist|null,view?:'three-rows'|'two-rows',initialPanel?:HomePanel,initialPlaylistId?:string|null}>} HomeModel
 *
 * Rows retain host order, newest first. Portrait scrolls vertically; landscape
 * and XR scroll horizontally. Only a whole settled card invokes openPlaylist.
 * The native selection stack passes the unmodified part and input to the host.
 * Panel selection is local. Authorization, navigation and retries are host-owned.
 *
 * @callback HomeOpen
 * @param {string} id
 * @param {object} part
 * @param {unknown} input
 * @returns {void}
 * @typedef {Readonly<{
 * openPlaylist?:HomeOpen,
 * retry?:(part:object,input:unknown)=>void,
 * selectPanel?:(panel:HomePanel)=>void
 * }>} HomeActions
 */
export {};
