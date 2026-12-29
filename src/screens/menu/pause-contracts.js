// @ts-check
/**
 * Pause BODY only. Complete immutable host snapshots, not a run/store adapter.
 * Missing/unknown permission flags and missing callbacks gate native input.
 * All copy is already formatted by the host; nullable facts paint no substitute.
 *
 * @typedef {Readonly<{label:string,enabled:boolean,disabled:boolean}>} PauseControl
 * @typedef {Readonly<{id:string,name:string}>} PausePlaylist
 * @typedef {Readonly<{id:string,title:string,artist:string|null,artwork:import('./contracts.js').CoverArtwork|null,time:string|null,position:string|null,progress:number|null}>} PauseSong
 * @typedef {Readonly<{id:string,label:string,value:string|null,enabled:boolean,disabled:boolean,canDecrease:boolean,canIncrease:boolean}>} PauseAudioChannel
 * @typedef {Readonly<{resume:PauseControl,restartSong:PauseControl|null,nextSong?:PauseControl|null,recalibrate:PauseControl|null,exitWorkout:PauseControl}>} PauseControls
 * @typedef {Readonly<{
 * playlist:PausePlaylist,song:PauseSong,pausedLabel:string|null,score:string|null,title?:string|null,
 * controls:PauseControls,channels:readonly [PauseAudioChannel,PauseAudioChannel],
 * resumeCountdown?:Readonly<{label:string|null,progress:number}>,
 * busy:boolean,disabled:boolean
 * }>} PauseModel
 *
 * `title` replaces the playlist name in the header (Workout Interrupted). A null
 * restartSong/nextSong/recalibrate leaves that action out without an empty row.
 *
 * `song.progress` is a supplied normalized fraction in [0,1], or null when
 * unknown. Null does not imply zero, completion or a paused/playing phase.
 * The host formats score/time/position/audio values, including all units.
 * Explicit enabled/canDecrease/canIncrease are not derived from those strings.
 * busy=false and disabled=false must be explicit, also on each domain control.
 *
 * Native synchronous intents carry actual playlist/song/channel IDs and native
 * part/input. No optimistic mutation, volume step/clamp, clock, scoring, run
 * generation, phase/audio/chart operation, route or outcome lives here. The host
 * handles same-run recalibration and exit confirmation; pause-calibration is a
 * separate subsequent body. Shared chrome and its visibility stay host-owned.
 *
 * @typedef {Readonly<{
 * resume?:(playlistId:string,songId:string,part:object,input:unknown)=>void,
 * restartSong?:(playlistId:string,songId:string,part:object,input:unknown)=>void,
 * nextSong?:(playlistId:string,songId:string,part:object,input:unknown)=>void,
 * recalibrate?:(playlistId:string,songId:string,part:object,input:unknown)=>void,
 * exitWorkout?:(playlistId:string,songId:string,part:object,input:unknown)=>void,
 * decreaseAudio?:(channelId:string,part:object,input:unknown)=>void,
 * increaseAudio?:(channelId:string,part:object,input:unknown)=>void
 * }>} PauseActions
 */
export {};
