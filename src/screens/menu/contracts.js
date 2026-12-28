// @ts-check
/**
 * Home receives plain read-only display records, not provider DTOs or services.
 * IDs are stable host identities. Artwork is already decoded; null means unavailable.
 * Unknown lifetime totals hide their own tiles. Other unknown stats show an em dash.
 * Hosts replace snapshots through update; no record/array/image is mutated or serialized.
 *
 * @typedef {'stats'|'workouts'|'community'} HomePanel
 * @typedef {'friends'|'activity'} HomeCommunity
 * @typedef {'heart'|'applause'|'fire'} HomeReaction
 * @typedef {'ready'|'loading'|'empty'|'error'} HomeFeedStatus
 * @typedef {Readonly<{id:string,title:string,length:string|null}>} HomeSong
 * @typedef {Readonly<{summary:string|null,songs:ReadonlyArray<HomeSong>}>} HomeHover
 * @typedef {CanvasImageSource|Readonly<{coverTexture:object,width:number,height:number}>} CoverArtwork
 * @typedef {Readonly<{id:string,name:string,minutes?:number|null,artwork:CoverArtwork|null,heroArtwork?:CoverArtwork|null,completed:boolean|null,disabled:boolean,hover:HomeHover|null}>} HomePlaylist
 * @typedef {Readonly<{id:string,label:string,cards:ReadonlyArray<HomePlaylist>}>} HomeWorkoutRow
 * @typedef {Readonly<{goalDays:number|null,completedDays:number|null,level:number|null,points:number|null,lifetimeWorkoutMinutes?:number|null,lifetimeEstimatedCalories?:number|null,days:ReadonlyArray<boolean|null>}>} HomeProgress
 * @typedef {Readonly<{id:string,name:string,profileIconId?:string|null,status:string,online:boolean,joinLabel:string,joinEnabled:boolean}>} HomeFriend
 * @typedef {Readonly<{status:HomeFeedStatus|'unavailable',title:string,detail:string,items:ReadonlyArray<HomeFriend>}>} HomeFriends
 * @typedef {Readonly<{count:number|null,selected:boolean,enabled:boolean}>} HomeReactionState
 * @typedef {Readonly<{id:string,name:string,profileIconId?:string|null,event:string,playlist:HomePlaylist|null,achievementId:string|null,reactions:Readonly<{heart:HomeReactionState,applause:HomeReactionState,fire:HomeReactionState}>}>} HomeActivityEvent
 * @typedef {Readonly<{status:HomeFeedStatus|'unavailable',title:string,detail:string,items:ReadonlyArray<HomeActivityEvent>}>} HomeActivity
 * @typedef {Readonly<{status:HomeFeedStatus,title?:string,detail?:string}>} HomeFeed
 * Optional offline replaces only the workout feed. The host supplies playable cards in Recent order
 * and handles openPlaylist by stable ID. Unavailable or empty items use HomeActions.retry.
 * Omit offline on recovery to resume Daily.
 * Both states use HomeActions.retry(part,input); set retrying until the request settles.
 * Supply newest first, including one-song playlists. Missing covers use artwork:null.
 * @typedef {Readonly<{kind:'downloads',items:ReadonlyArray<HomePlaylist>,retrying?:boolean}>|Readonly<{kind:'unavailable',retrying?:boolean}>} HomeOffline
 * @typedef {Readonly<{progress:HomeProgress,offline?:HomeOffline,rows:ReadonlyArray<HomeWorkoutRow>,feed:HomeFeed,friends:HomeFriends,activity:HomeActivity,view?:'three-rows'|'two-rows',initialPanel?:HomePanel,initialCommunity?:HomeCommunity,initialPlaylistId?:string|null}>} HomeModel
 *
 * Rows/cards retain host order in one strip; `view` is compatibility-only.
 * Supply three cards per category (Recommended, Popular, New to you). Each
 * occurrence paints its own row.label. The host supplies real playlists only.
 * initialPlaylistId seeds the center, otherwise the middle occurrence centers.
 * Portrait scrolls vertically; landscape and XR scroll horizontally. End padding
 * keeps the first and last cards reachable. Only a whole settled card invokes
 * openPlaylist. Unknown completed paints no completion circle/check.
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
 * heroChanged?:(playlistId:string)=>void,
 * openAchievement?:HomeOpen,
 * openFriends?:(part:object,input:unknown)=>void,
 * openProgress?:(part:object,input:unknown)=>void,
 * joinFriend?:HomeOpen,
 * react?:(eventId:string,reaction:HomeReaction,part:object,input:unknown)=>void,
 * retry?:(part:object,input:unknown)=>void,
 * selectPanel?:(panel:HomePanel)=>void,
 * selectCommunity?:(community:HomeCommunity,part:object,input:unknown)=>void
 * }>} HomeActions
 */
export {};
