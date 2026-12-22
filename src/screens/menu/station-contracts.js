// @ts-check
/**
 * Radio Stations display facts. The host reads the station routes, keeps the
 * clock, decodes artwork and decides entitlement; nothing here fetches or plays.
 * `cover` is the host's decoded bundled cover for the station ID; until covers
 * are approved, null keeps the existing kit cover fallback.
 * `startSec`/`endSec` count from the station day start and only give the length.
 * `next` holds up to three slots after `now`; `now` is null in a gap or off air.
 *
 * @typedef {Readonly<{i:number,startSec:number,endSec:number,title:string,artist:string,artwork?:import('./contracts.js').CoverArtwork|null}>} StationSlot
 * @typedef {Readonly<{id:string,name:string,cover:import('./contracts.js').CoverArtwork|null,description:string,offAir:boolean,now:StationSlot|null,next:ReadonlyArray<StationSlot>}>} Station
 * @typedef {Readonly<{id:string,proRequired:boolean}>} PreviewStation
 */
export {};
