// @ts-check
/**
 * Audio display truth only; hosts clamp, normalize, persist and play audio.
 * value is a display number, not an assumed 0..10 domain. Null stays unknown.
 * Optional valueLabel supplies an already-formatted unit/normalized display;
 * null value still paints an em dash. ready must be true to enable adjustment.
 * @typedef {Readonly<{value:number|null,valueLabel?:string|null,ready:boolean,previousDisabled:boolean,nextDisabled:boolean}>} AudioChannel
 * @typedef {Readonly<{music:AudioChannel,sfx:AudioChannel,disabled:boolean,showBack?:boolean,backDisabled?:boolean}>} AudioModel
 * @typedef {Readonly<{adjustVolume?:(channelId:'music'|'sfx',delta:number,part:object,input:unknown)=>void,back?:(part:object,input:unknown)=>void}>} AudioActions
 * adjustVolume is synchronous; -2/+2 are authored display-step intents only.
 * No optimistic value change or inferred boundary/readiness. Missing callbacks,
 * unknown values, global disable and per-direction flags gate native targets.
 * showBack opts into standalone Back; shared chrome remains host-owned.
 */
export {};
