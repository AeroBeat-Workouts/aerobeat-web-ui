// @ts-check
// Pure display mapping for the shared Library grid and Playlist Preview.
/** @typedef {import('./station-contracts.js').Station} Station */
/** @typedef {import('./station-contracts.js').StationSlot} StationSlot */

/** Pinned station order (also the order of the station list route). */
export const STATION_IDS = Object.freeze(['warm-up-wave', 'chill-flow', 'pulse-pop', 'neon-drive',
  'hip-hop-heat', 'k-pop-power', 'otaku-arena', 'level-up', 'riff-riot', 'bass-drop', 'peak-hour',
  'eras-80s', 'eras-90s', 'eras-2000s', 'eras-2010s', 'eras-2020s']);

const OFF_AIR = 'Off air today';
const rank = id => { const at = STATION_IDS.indexOf(id); return at < 0 ? STATION_IDS.length : at; };
const length = slot => {
  const seconds = Math.round(slot.endSec - slot.startSec);
  return seconds > 0 ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}` : null;
};
/** Now playing (when known) plus the next three. @param {Station} station */
const slots = station => station.offAir ? []
  : [...(station.now ? [station.now] : []), ...station.next.slice(0, 3)];
// Stable records keep unchanged tiles from repainting on every Library update.
const records = new WeakMap();
function result(station) {
  let record = records.get(station);
  if (!record) {
    record = Object.freeze({ id: station.id, name: station.name, artwork: station.cover, station: true,
      completed: null, duration: '', summary: station.offAir ? OFF_AIR : 'Live station',
      songs: slots(station).map(slot => ({ id: `${slot.i}`, title: slot.title, length: length(slot) })),
      ...(station.offAir && { disabled: true, chartLabel: OFF_AIR }) });
    records.set(station, record);
  }
  return record;
}

/** Library grid records in pinned order; unlisted IDs follow in host order.
 * @param {ReadonlyArray<Station>} stations */
export function stationResults(stations) {
  return [...stations].sort((a, b) => rank(a.id) - rank(b.id)).map(result);
}

/**
 * Playlist Preview model for one station. The host supplies its normal Preview
 * settings facts; charts are always AeroBeat and songs are read-only. Publish a
 * new model through update() when the playing slot changes.
 * @param {Station} station
 * @param {Pick<import('./preview-contracts.js').PreviewModel,'modes'|'mode'|'modifiers'|'settings'|'theme'>
 *   & {proRequired:boolean,busy?:boolean,message?:string|null,
 *     audioPreview?:(slot:StationSlot)=>import('./preview-contracts.js').PreviewAudio|null|undefined}} host
 * `audioPreview` gives a slot's song Preview button state, as a playlist song's; null or omitted shows no button.
 * @returns {import('./preview-contracts.js').PreviewModel}
 */
export function stationPreviewModel(station, { proRequired, settings, busy = false, message = null, audioPreview, ...host }) {
  const locked = Object.freeze({ ...settings, charts: 'aerobeat', chartsLocked: true,
    beatsaverAvailable: false, beatsaverPreparing: false });
  const source = Object.freeze({ kind: 'aerobeat', label: 'AeroBeat', mapper: null, logo: null });
  return { ...host, settings: locked, busy, message, initialPanel: 'playlist',
    station: { id: station.id, proRequired: proRequired === true, ...(station.stats && { stats: station.stats }) },
    playlist: { id: station.id, name: station.name, summary: station.description,
      description: station.description, artwork: station.cover, saved: null, completed: null,
      unavailableSkippedCount: 0,
      songs: slots(station).map(slot => ({ id: `slot:${slot.i}:${slot.startSec}`, title: slot.title,
        artist: slot.artist, length: length(slot), artwork: slot.artwork ?? null, source, settings: locked,
        skipped: false, overridden: false, playEnabled: true, unavailableReason: null,
        nowPlaying: slot === station.now, ...(audioPreview && { audioPreview: audioPreview(slot) ?? null }) })) },
    // The station Scoreboard reads station.stats; this only satisfies the model shape.
    progress: { label: '', detail: '' },
    start: { label: 'Tune in', enabled: !station.offAir, reason: station.offAir ? OFF_AIR : null } };
}
