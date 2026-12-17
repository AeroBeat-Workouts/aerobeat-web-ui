// @ts-check
/**
 * Results BODY only. All values are immutable host-formatted display truth.
 * No scoring, completion, account/friend policy, preparation, retry or navigation runs here.
 *
 * @typedef {Readonly<{id:string,label:string,value:string|null,emphasis?:boolean}>} ResultsStat
 * @typedef {Readonly<{available:boolean|null,disabled?:boolean,label?:string}>} ResultsCapability
 * Completed workout only. Both accuracies are unrounded percentages (0–100).
 * Final letters, score, elapsed seconds and song order come from the host.
 * @typedef {Readonly<{name:string,seconds:number,score:number,accuracy:number,grade:string,
 * maxCombo:number,hits:number,misses:number,calories?:number,
 * allFever:boolean,songs:ReadonlyArray<Readonly<{title:string,accuracy:number,score:number,
 * keptFever:boolean,feverIntervals:ReadonlyArray<readonly [number,number]>}>>}>} ResultsWorkout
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
