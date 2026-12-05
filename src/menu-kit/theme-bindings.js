// @ts-check
// The host supplies owning-theme services; no theme internals or fallback theme live here.
export let C;
export let FONT;
export let VS;
export let FS_GLASS_TINT;
export let FS_TEX;
export let sphereMesh;
export let torusMesh;
export let roundedBox;

let bound = false;
const listeners = new Set();

/** Bind before creating a kit. Rebinding refreshes live tokens, not existing GPU resources. */
export function bindMenuTheme(theme) {
  if (!theme || !theme.C || ['ink', 'cloud', 'sun', 'lagoon'].some(key => typeof theme.C[key] !== 'string')
    || ['FONT', 'VS', 'FS_GLASS_TINT', 'FS_TEX'].some(key => typeof theme[key] !== 'string' || !theme[key])
    || ['sphereMesh', 'torusMesh', 'roundedBox'].some(key => typeof theme[key] !== 'function')) {
    throw new TypeError('bindMenuTheme requires { C, FONT, VS, FS_GLASS_TINT, FS_TEX, sphereMesh, torusMesh, roundedBox } from the owning theme');
  }
  ({ C, FONT, VS, FS_GLASS_TINT, FS_TEX, sphereMesh, torusMesh, roundedBox } = theme);
  bound = true;
  for (const listener of listeners) listener();
}

export function assertMenuThemeBound() {
  if (!bound) throw new Error('Menu theme is not bound. Call bindMenuTheme({ C, FONT, VS, FS_GLASS_TINT, FS_TEX, sphereMesh, torusMesh, roundedBox }) before createKit(menu, pc).');
}

/** Internal token-initialization hook; also handles importing palette after binding. */
export function onMenuThemeBound(listener) {
  listeners.add(listener);
  if (bound) listener();
  return () => listeners.delete(listener);
}
