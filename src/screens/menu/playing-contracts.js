// @ts-check
/**
 * Playing presentation only; hosts publish immutable, already-formatted facts.
 * Null copy/art/progress stays unknown, never a mock score, clock or next song.
 * @typedef {Readonly<{label:string|null,dots:ReadonlyArray<boolean|null>}>} PlayingDifficulty
 * @typedef {Readonly<{label:'Great'|'Good'|'Almost'|'Miss',side:'left'|'right'|null,visible:boolean,tone:'muted'|'text'|'highlight',opacity:number,scale:number}>} PlayingFeedback
 * @typedef {Readonly<{
 * playlistId:string|null,songId:string|null,title:string|null,mode?:string,
 * artist:string|null,time:string|null,videoFrame?:CanvasImageSource|null,
 * playfield?:Readonly<{left:number,right:number}>|null,
 * hudScale?:number|null,
 * artwork:import('./contracts.js').CoverArtwork|null,progress:number|null,difficulty:PlayingDifficulty|null,
 * scoreLabel:string|null,score:string|null,comboLabel:string|null,combo:string|null,
 * multiplier?:string|null,multiplierLabel?:string|null,beatPhase?:number|null,feverIntensity?:number|null,
 * feedback?:PlayingFeedback|null,feedbackBySide?:Readonly<{left:PlayingFeedback|null,right:PlayingFeedback|null}>,
 * glance:Readonly<{panelOpacity:number,pauseOpacity:number}>,
 * pause:Readonly<{label:string,enabled:boolean|null,disabled:boolean|null,holdProgress?:number}>,
 * busy:boolean|null,disabled:boolean|null
 * }>} PlayingModel
 *
 * hudScale (phone portrait only, clamped 0.5–2) scales the score, song and Pause cards
 * from their outer top corners; other profiles ignore it.
 * progress is a known normalized fraction, not elapsed seconds. Dot booleans are
 * explicit display facts; null dots are not inferred as inactive. Feedback tone,
 * visibility, opacity and scale come from the actual host, as do glance opacities.
 * The presenter has no clock, feedback lifetime, hit sequence, tracking or glance policy.
 * Unknown/non-finite progress paints no fill. Opacities clamp0–1; scale must be
 * finite and positive (otherwise feedback is hidden). No domain values are derived.
 * Pause requires both known IDs, enabled===true, disabled===false, busy===false,
 * screen disabled===false and a callback. Missing/unknown capability fails closed.
 * The native synchronous intent does not change local run/phase/navigation state.
 * All actual world/notes/highway, V6 sign/cue policy/art lifecycle, scoring, audio,
 * chart, preparation, server and persistence work remains with the host.
 * @typedef {Readonly<{pause?:(playlistId:string,songId:string,part:object,input:unknown)=>void}>} PlayingActions
 */
export {};
