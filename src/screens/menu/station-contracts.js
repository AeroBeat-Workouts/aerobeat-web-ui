// @ts-check
/**
 * Radio Stations display facts. The host reads the station routes, keeps the
 * clock, decodes artwork and decides entitlement; nothing here fetches or plays.
 * `cover` is the host's decoded bundled cover for the station ID; until covers
 * are approved, null keeps the existing kit cover fallback.
 * `startSec`/`endSec` count from the station day start and only give the length.
 * `next` holds up to three slots after `now`; `now` is null in a gap or off air.
 *
 * `stats` is this athlete's optional record for the station, shown in the Preview
 * Scoreboard. The backend computes it (GET /v1/stations/:id/stats?tz=, assigned
 * by the host as received); the presenter only displays it.
 * - `points`: total station points. All station play counts.
 * - `weeklyPoints`: this week's share of `points`. Carried, not displayed.
 * - `accuracy`: average accuracy, 0–100, over full songs only; null before the
 *   first full song.
 * - `grade`: the letter for `accuracy` on the normal grade scale (workoutGrade);
 *   omitted or null derives it from `accuracy`.
 * - `feverKept`: true paints the Fever ring around the grade, as on the playlist
 *   Scoreboard; false or null paints the plain ring.
 * - `leaderboards.friends|global.weekly|allTime`: rows ranked by total station
 *   points, in display order: the top ten, plus the athlete when outside it;
 *   `isSelf` highlights the athlete. Friends arrays are empty while Friends
 *   sharing is off; that tab is then blank. Each row shows the athlete icon left
 *   of the name (`profileIconId`, or the catalogue default).
 * Omit `stats` (or any board) while it is loading or unknown.
 *
 * @typedef {Readonly<{rank:number,name:string,points:number,isSelf:boolean,profileIconId?:string}>} StationLeaderRow
 * @typedef {Readonly<{weekly?:ReadonlyArray<StationLeaderRow>,allTime?:ReadonlyArray<StationLeaderRow>}>} StationLeaderboard
 * @typedef {Readonly<{points:number,weeklyPoints?:number,accuracy:number|null,grade?:string|null,feverKept?:boolean|null,leaderboards?:Readonly<{friends?:StationLeaderboard,global?:StationLeaderboard}>}>} StationStats
 * @typedef {Readonly<{i:number,startSec:number,endSec:number,title:string,artist:string,artwork?:import('./contracts.js').CoverArtwork|null}>} StationSlot
 * @typedef {Readonly<{id:string,name:string,cover:import('./contracts.js').CoverArtwork|null,description:string,offAir:boolean,now:StationSlot|null,next:ReadonlyArray<StationSlot>,stats?:StationStats}>} Station
 * @typedef {Readonly<{id:string,proRequired:boolean,stats?:StationStats}>} PreviewStation
 */
export {};
