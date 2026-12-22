// @ts-check
/**
 * Between BODY: immutable host display truth, not a loader/countdown/run service.
 * All strings are already formatted. Null facts paint no substitute or level dots.
 *
 * @typedef {'loading'|'ready'|'error'|'queued'} BetweenPhase
 * @typedef {Readonly<{id:string,title:string|null,subtitle:string|null,artwork:import('./contracts.js').CoverArtwork|null}>} BetweenSong
 * @typedef {Readonly<{label:string|null,percent:string|null,hint:string|null,progress:number|null,progressLimit?:number|null}>} BetweenStatus
 * @typedef {Readonly<{id:string,label:string|null,value:string|null,emphasis?:boolean}>} BetweenStat
 * @typedef {Readonly<{heading:string|null,group:string|null,stats:ReadonlyArray<BetweenStat>}>} BetweenLastSong
 * @typedef {Readonly<{label:string|null,enabled:boolean,disabled:boolean,hidden?:boolean}>} BetweenControl
 * @typedef {Readonly<{retry?:BetweenControl|null,skipSong?:BetweenControl|null,exitWorkout?:BetweenControl|null}>} BetweenControls
 * @typedef {Readonly<{
 * playlistId:string,song:BetweenSong,phase:BetweenPhase,heading:string|null,
 * positionLabel:string|null,status:BetweenStatus,lastSong:BetweenLastSong|null,
 * controls:BetweenControls,busy:boolean,disabled:boolean
 * }>} BetweenModel
 *
 * positionLabel contains the host's formatted song-position/playlist line.
 * song.subtitle contains the host's formatted artist/length line. No parsing,
 * identity lookup, time/unit/locale formatting or concatenated policy lives here.
 * status.progress is a known normalized [0,1] fraction or null; status.percent
 * is independent formatted copy, never derived from progress. Unknown stat values
 * never imply difficulty dots, scores, calories, streaks or sample progress.
 *
 * VR measures the body and whole footer before sizing its card, using the live
 * centre height when essential content exceeds the authored650 height. Its key
 * status.hint uses the BODY role with clearance below the progress track; flat
 * and mobile retain their authored hint role/card budget, except the queued
 * hint (queue position and wait), which uses BODY on every surface. Oversized supplied
 * content still uses native scrolling; no text or target floor is lowered.
 * This C4-approved VR design delta is not host/fidelity/physical acceptance.
 *
 * Phase selects only the source presentation/footer: loading/ready Exit only,
 * error Retry+Skip+Exit, queued (song not converted yet) Skip+Exit. Explicit enabled=true, disabled=false, clear busy=false
 * and top-level disabled=false plus an actual callback govern requests. Progress,
 * percent and labels never imply readiness or permission. Missing facts gate.
 * Hosts own loading, retries, automatic advance/countdown, confirmation/routes,
 * run generation, audio/chart/scoring/server work and every actual outcome.
 *
 * @typedef {Readonly<{
 * retry?:(playlistId:string,songId:string,part:object,input:unknown)=>void,
 * skipSong?:(playlistId:string,songId:string,part:object,input:unknown)=>void,
 * exitWorkout?:(playlistId:string,songId:string,part:object,input:unknown)=>void
 * }>} BetweenActions
 */
export {};
