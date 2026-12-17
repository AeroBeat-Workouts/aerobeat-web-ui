// @ts-check
// Appearance only. Host owns world loading, preview assets and real entitlements.
const aqua = { surface: '#0B4566', text: '#F6F9FC', muted: '#B4C5CF', accent: '#FFD978', border: '#F6F9FC', backing: '#0B4566' };
const aeroWhite = { surface: '#F6F9FC', text: '#0B4566', muted: '#41657B', accent: '#00687F', border: '#F6F9FC', backing: '#F6F9FC' };
const bases = [
  { id: 'frutiger-aqua', label: 'Frutiger Aqua', tokens: aqua, borders: [] },
  { id: 'winter-holidays', label: 'Winter Holidays', tokens: { surface: '#123E8C', text: '#FFFFFF', muted: '#BFE3FF', accent: '#F2B642', border: '#EEF4FF', backing: '#0A1E4A' }, borders: [['christmas-lights', 'Twinkling Christmas lights'], ['peppermint', 'Peppermint candy']] },
  { id: 'new-years', label: 'New Year’s', tokens: { surface: '#F7EED9', text: '#0E1B3D', muted: '#344565', accent: '#896100', border: '#E9B949', backing: '#F7EED9' }, borders: [['gold-sparkle', 'Gold champagne bubbles & glints'], ['confetti', 'Confetti celebration']] },
  { id: 'frutiger-aero', label: 'Frutiger Aero', tokens: aqua, borders: [['aero-bevel', 'Chrome-aqua bevel & highlight sweep'], ['aero-aurora', 'Aurora edge ribbons'], ['aero-droplets', 'Condensation glass & lens flare'], ['white-lacquer', 'White glossy edge'], ['chrome-cobalt', 'Chrome & cobalt']] },
];
const worldBorders = { 'winter-holidays': 'christmas-lights', 'new-years': 'gold-sparkle', 'frutiger-aero': 'white-lacquer' };
const catalog = bases.flatMap(base => [
  { id: base.id, baseId: base.id, label: base.label, border: worldBorders[base.id] ?? null, adminOnly: false },
  ...base.borders.map(([border, label]) => ({ id: `${base.id}--${border}`, baseId: base.id, label: `${base.label} — ${label}`, border, adminOnly: true })),
]).map(row => Object.freeze(row));
const listeners = new Set();
/** Internal live appearance state; no account or host service is retained. */
export const theme = { active: false, ...catalog[0] };

/** List normal themes and separate admin-only variants. Optional real host metadata
 * is an array of {id, previewImage}; no demo/review URL or synthetic preview is used.
 * adminOnly is presentation metadata, NEVER an entitlement grant.
 */
export function themeList(metadata = []) {
  return catalog.map(row => {
    const exact = metadata.find?.(entry => entry.id === row.id);
    const base = metadata.find?.(entry => entry.id === row.baseId);
    const preview = exact?.previewImage ?? base?.previewImage;
    return { ...row, previewImage: typeof preview === 'string' && preview ? preview : null };
  });
}

const worldArt = {
  // Show Aqua's sea rather than its pale horizon in short rows.
  'frutiger-aqua': { description: 'Clear water and bright clouds over a calm sea.', gradient: ['#7CC8F0', '#2EC9CF'], focusY: 0.78 },
  'winter-holidays': { description: 'Snowy pines, cabin lights and a glowing tree.', gradient: ['#0E4C6B', '#DCEAF2'] },
  'new-years': { description: 'Fireworks over a city skyline on the night sea.', gradient: ['#141B4D', '#4A2E7A'] },
  'frutiger-aero': { description: 'Green meadows, glass towers and floating bubbles.', gradient: ['#8FD3F4', '#5DBB3F'] },
};

/** Settings lists worlds, not border studies, for every athlete including admins. */
export function themeWorlds(metadata = []) {
  return themeList(metadata).filter(row => row.id === row.baseId)
    .map(row => ({ ...row, ...worldArt[row.id] }));
}

/** Select by a stable row id. {border} is an INTERNAL convenience.
 * Returns false without changing state for unknown ids or incompatible borders.
 */
export function setTheme(id, { border } = {}) {
  let row = catalog.find(entry => entry.id === id);
  if (!row) return false;
  if (border !== undefined) {
    // Null resets a study to the world default, which may itself be decorated.
    const id = border === null ? row.baseId : `${row.baseId}--${border}`;
    row = catalog.find(entry => entry.id === id);
    if (!row) return false;
  }
  Object.assign(theme, row, { active: true });
  for (const listener of listeners) listener(theme);
  return true;
}

/** Internal subscription, released when the owning kit is disposed. */
export function onThemeChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Preserve the pre-existing Aqua light/dark preference. Aero compares both fills
 * with the identical chosen border; Winter and New Year retain their own tokens.
 */
export function themeTokens(name = 'dark') {
  if (!theme.active || theme.baseId === 'frutiger-aqua') return null;
  if (theme.baseId === 'frutiger-aero' && name === 'light') return aeroWhite;
  return bases.find(base => base.id === theme.baseId)?.tokens ?? null;
}
