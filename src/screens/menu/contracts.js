// @ts-check
/**
 * Home receives plain read-only display records, not provider DTOs or services.
 * IDs are stable host identities. Artwork is already decoded; null means unavailable.
 * Nullable statistics mean unknown (rendered as an em dash), never an inferred zero.
 * Hosts replace snapshots through update; no record/array/image is mutated or serialized.
 *
 * @typedef {'stats'|'workouts'|'community'} HomePanel
 * @typedef {'friends'|'activity'} HomeCommunity
 * @typedef {'heart'|'applause'|'fire'} HomeReaction
 * @typedef {'ready'|'loading'|'empty'|'error'} HomeFeedStatus
 * @typedef {Readonly<{id:string,title:string,length:string|null}>} HomeSong
 * @typedef {Readonly<{summary:string|null,songs:ReadonlyArray<HomeSong>}>} HomeHover
 * @typedef {Readonly<{id:string,name:string,artwork:CanvasImageSource|null,completed:boolean|null,disabled:boolean,hover:HomeHover|null}>} HomePlaylist
 * @typedef {Readonly<{id:string,label:string,cards:ReadonlyArray<HomePlaylist>}>} HomeWorkoutRow
 * @typedef {Readonly<{goalDays:number|null,completedDays:number|null,level:number|null,points:number|null,days:ReadonlyArray<boolean|null>}>} HomeProgress
 * @typedef {Readonly<{id:string,name:string,status:string,online:boolean,joinLabel:string,joinEnabled:boolean}>} HomeFriend
 * @typedef {Readonly<{status:HomeFeedStatus|'unavailable',title:string,detail:string,items:ReadonlyArray<HomeFriend>}>} HomeFriends
 * @typedef {Readonly<{count:number|null,selected:boolean,enabled:boolean}>} HomeReactionState
 * @typedef {Readonly<{id:string,name:string,event:string,playlist:HomePlaylist|null,achievementId:string|null,reactions:Readonly<{heart:HomeReactionState,applause:HomeReactionState,fire:HomeReactionState}>}>} HomeActivityEvent
 * @typedef {Readonly<{status:HomeFeedStatus|'unavailable',title:string,detail:string,items:ReadonlyArray<HomeActivityEvent>}>} HomeActivity
 * @typedef {Readonly<{status:HomeFeedStatus,title?:string,detail?:string}>} HomeFeed
 * @typedef {Readonly<{progress:HomeProgress,rows:ReadonlyArray<HomeWorkoutRow>,feed:HomeFeed,friends:HomeFriends,activity:HomeActivity,view?:'three-rows'|'two-rows',initialPanel?:HomePanel,initialCommunity?:HomeCommunity,initialPlaylistId?:string|null}>} HomeModel
 *
 * Rows/cards retain host order in one strip; `view` is compatibility-only.
 * initialPlaylistId seeds Hero/center. Otherwise the middle supplied occurrence
 * centers, filling both sides where enough records exist. Ends allow center padding.
 * Portrait follows actual viewport aspect, never XR: strip right, Hero alongside.
 * Landscape/XR place the strip below a full-inner-width Hero in the Workout pane.
 * About nine rounded squares fit where native target/gap floors permit; smaller
 * panes show fewer, without shrinking targets or deleting Stats/Community panes.
 * Hero invokes openPlaylist. Thumbnails only focus/center locally; completed shared
 * scroll motion promotes that same supplied occurrence. Unknown completed paints
 * no completion circle/check. No domain facts, order or service outcomes change.
 *
 * Every action runs synchronously on the native selection stack. `part` and `input`
 * are the unmodified kit arguments (pointer/XR/webcam origins included). Hosts own
 * authorization, routing and authoritative join/reaction/retry results. Missing
 * actions disable their controls; invocation never fabricates a successful result.
 * UI-only panel/community selection is local, with optional notification intents.
 * Bars/account/settings/calibration/navigation remain entirely host-owned.
 *
 * @callback HomeOpen
 * @param {string} id
 * @param {object} part
 * @param {unknown} input
 * @returns {void}
 * @typedef {Readonly<{
 * openPlaylist?:HomeOpen,
 * openAchievement?:HomeOpen,
 * openFriends?:(part:object,input:unknown)=>void,
 * joinFriend?:HomeOpen,
 * react?:(eventId:string,reaction:HomeReaction,part:object,input:unknown)=>void,
 * retry?:(part:object,input:unknown)=>void,
 * selectPanel?:(panel:HomePanel)=>void,
 * selectCommunity?:(community:HomeCommunity,part:object,input:unknown)=>void
 * }>} HomeActions
 */
export {};
