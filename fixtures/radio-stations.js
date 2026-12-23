// @ts-check
// Invented stations and songs for tests and captures. Not real schedules or art.
import { STATION_IDS } from '../src/screens/menu/station.js';

const NAMES = ['Warm-Up Wave', 'Chill Flow', 'Pulse Pop', 'Neon Drive', 'Hip-Hop Heat', 'K-Pop Power',
  'Otaku Arena', 'Level Up', 'Riff Riot', 'Bass Drop', 'Peak Hour', "Eras: '80s Rewind", "Eras: '90s Remix",
  'Eras: 2000s Replay', 'Eras: 2010s Refresh', 'Eras: 2020s Now'];
const DESCRIPTIONS = ['Easy songs from every genre; a gentle first station', 'Lo-fi, downtempo, indie and acoustic',
  'Mainstream pop hits', 'Synthwave and retro electronic', 'Hip-hop and rap', 'K-pop',
  'Anime openings, J-pop and J-rock', 'Video game and game-soundtrack music', 'Rock, punk and metal',
  'EDM, dubstep and drum & bass', 'The hardest songs from every genre', 'Top hits of 1980–1989, any genre',
  'Top hits of 1990–1999, any genre', 'Top hits of 2000–2009, any genre', 'Top hits of 2010–2019, any genre',
  'Top hits of 2020 to today, any genre'];
const SONGS = [['Glass Harbour', 'The Sample Tides', 184], ['Second Wind', 'Mira Demo', 201],
  ['Lantern Run', 'Fixture Club', 167], ['Open Sky', 'Placeholder Parade', 222]];

const rows = list => Object.freeze(list.map(([rank, name, points, isSelf = false]) => Object.freeze({ rank, name, points, isSelf })));
const board = (weekly, allTime) => Object.freeze({ weekly: rows(weekly), allTime: rows(allTime) });
const STATS = {
  'warm-up-wave': Object.freeze({ points: 48250, weeklyPoints: 11310, accuracy: 91.4, grade: 'A', feverKept: true, leaderboards: Object.freeze({
    friends: board([[1, 'RiverDemo', 12840], [2, 'You', 11310, true], [3, 'MiraSample', 8420]],
      [[1, 'You', 48250, true], [2, 'RiverDemo', 45910], [3, 'MiraSample', 30275], [4, 'FixtureFox', 9180]]),
    global: board([[1, 'NovaDemo', 33120], [2, 'BeatSample', 29870], [3, 'TideRunner', 27440], [4, 'EchoFixture', 22010],
      [5, 'LumaDemo', 19780], [6, 'PaceMaker', 17350], [7, 'RiverDemo', 12840], [8, 'You', 11310, true],
      [9, 'JetSample', 10960], [10, 'MiraSample', 8420]],
    [[1, 'NovaDemo', 214600], [2, 'TideRunner', 189320], [3, 'BeatSample', 176905], [4, 'LumaDemo', 141230],
      [5, 'EchoFixture', 122480], [6, 'PaceMaker', 98760], [7, 'JetSample', 75310], [8, 'OrbitDemo', 61040],
      [9, 'You', 48250, true], [10, 'RiverDemo', 45910]]) }) }),
  // Partial songs only: points count, no accuracy or grade yet.
  'chill-flow': Object.freeze({ points: 1320, weeklyPoints: 1320, accuracy: null, grade: null, feverKept: null, leaderboards: Object.freeze({
    friends: board([[1, 'You', 1320, true]], [[1, 'You', 1320, true]]), global: board([], []) }) }),
  // Friends sharing off: no friend rows. The athlete is outside this week's global top ten.
  'neon-drive': Object.freeze({ points: 7640, weeklyPoints: 2210, accuracy: 78.2, grade: 'C', feverKept: false, leaderboards: Object.freeze({
    friends: board([], []),
    global: board([[1, 'NovaDemo', 21400], [2, 'TideRunner', 19860], [3, 'BeatSample', 18230], [4, 'LumaDemo', 15540],
      [5, 'EchoFixture', 13980], [6, 'PaceMaker', 11720], [7, 'JetSample', 9310], [8, 'OrbitDemo', 8044],
      [9, 'RiverDemo', 6120], [10, 'MiraSample', 5480], [27, 'You', 2210, true]],
    [[1, 'NovaDemo', 98200], [2, 'BeatSample', 87340], [3, 'You', 7640, true]]) }) }),
};

/** Pulse Pop is off air; Warm-Up Wave has stats with Fever kept,
 * Chill Flow no full song yet, Neon Drive empty friends boards. @type {ReadonlyArray<import('../src/screens/menu/station-contracts.js').Station>} */
export const radioStations = Object.freeze(STATION_IDS.map((id, index) => {
  let at = 0;
  const [now, ...next] = SONGS.map(([title, artist, seconds], i) => {
    const startSec = at; at += seconds + 10;
    return Object.freeze({ i, startSec, endSec: startSec + seconds, title, artist, artwork: null });
  });
  const offAir = id === 'pulse-pop';
  return Object.freeze({ id, name: NAMES[index], cover: null, description: DESCRIPTIONS[index], offAir,
    now: offAir ? null : now, next: Object.freeze(offAir ? [] : next),
    ...(STATS[id] && { stats: STATS[id] }) });
}));
