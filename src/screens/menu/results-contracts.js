// @ts-check
/**
 * Results BODY only. All values are immutable host-formatted display truth.
 * No scoring, completion, account/friend policy, preparation, retry or navigation runs here.
 *
 * @typedef {Readonly<{id:string,label:string,value:string|null,emphasis?:boolean}>} ResultsStat
 * @typedef {Readonly<{available:boolean|null,disabled?:boolean,label?:string}>} ResultsCapability
 * Finished playlist (Playlist Complete). Accuracies are unrounded percentages (0–100).
 * The host owns every fact: final letter (S only for a perfect run), the separate
 * Fever award (Fever on for at least half the playlist), hazard hits and modifiers.
 * Partly played songs stay listed with partial=true and their played seconds.
 * Modifier multipliers are already included in the scores.
 * @typedef {Readonly<{title:string,artist?:string|null,cover?:object|null,seconds?:number|null,
 * playedSeconds?:number|null,partial?:boolean,accuracy:number,score:number,grade?:string,
 * hits?:number,misses?:number,maxCombo?:number,bombs?:number,walls?:number,feverShare?:number|null,
 * keptFever:boolean,feverIntervals:ReadonlyArray<readonly [number,number]>|null}>} ResultsSong
 * @typedef {Readonly<{name:string,note:string,multiplier:number}>} ResultsModifier
 * Only the host can confirm a full run. Skipped songs may have no visible row.
 * @typedef {Readonly<{name:string,complete:boolean,seconds:number,score:number,accuracy:number,grade:string,
 * maxCombo:number,hits:number,misses:number,calories?:number|null,bombs:number,walls:number,
 * perfect:boolean,feverShare:number|null,feverAward:boolean,songs:ReadonlyArray<ResultsSong>,
 * modifiers?:ReadonlyArray<ResultsModifier>,multiplier?:number}>} ResultsWorkout
 * @typedef {Readonly<{
 * playlistId:string|null,title?:string|null,status?:string|null,workout?:ResultsWorkout|null,
 * stats:ReadonlyArray<ResultsStat>,accountLine?:string|null,friendLine?:string|null,
 * playAgain:ResultsCapability,home?:ResultsCapability,busy?:boolean,disabled?:boolean
 * }>} ResultsModel
 *
 * Null/omitted display copy stays absent; a null stat value keeps its label but
 * never invents a number. Emphasis is supplied per stat, not inferred from its ID.
 * Capabilities require available===true; null means unknown, not permission.
 * Home is omitted when shared host chrome owns it. Play again additionally
 * requires a known playlistId. Labels default only to the named action captions.
 *
 * Named actions run synchronously with the actual native part/input. The host
 * owns all real preparation, phase, scoring, run/audio/chart/world state,
 * persistence, routes and eligibility. No optimistic result or retry is made.
 * Missing callbacks, unavailable/unknown capability, busy and disabled facts gate input.
 * @typedef {Readonly<{
 * home?:(part:object,input:unknown)=>void,
 * playAgain?:(playlistId:string,part:object,input:unknown)=>void
 * }>} ResultsActions
 */
export {};
