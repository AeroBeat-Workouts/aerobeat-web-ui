// @ts-check
// Public design-pixel profiles. Only VR uses the headset legibility scale.
export const STROKE_MIN = 2;
// Native panel frames extend beyond their authored canvas bounds on each edge.
export const PANEL_FRAME_OUTSET = 12;
/** Scoped by the kit's synchronous draw callback; also used for overflow checks. */
export const DRAW_CONTEXT = { current: null };
export const VR_UI_SCALE = Object.freeze({ width: 1.5, height: 1.5, sideYawDegrees: 16 });
export const SIZE_PROFILES = Object.freeze({
  MOBILE: Object.freeze({ id: 'mobile', TEXT_MIN: 22, BODY: 28, H3: 28, H2: 34, H1: 44, TARGET_MIN: 75, TARGET_HAND: 80, TARGET_GAP: 16, STROKE_MIN: 2, ICON: 40 }),
  DESKTOP: Object.freeze({ id: 'desktop', TEXT_MIN: 18, BODY: 24, H3: 28, H2: 32, H1: 40, TARGET_MIN: 56, TARGET_HAND: 64, TARGET_GAP: 16, STROKE_MIN: 2, ICON: 36 }),
  VR: Object.freeze({ id: 'vr', TEXT_MIN: 25, BODY: 38, H3: 40, H2: 45, H1: 55, TARGET_MIN: 75, TARGET_HAND: 94, TARGET_GAP: 25, STROKE_MIN: 4, ICON: 48 }),
});
/** @param {string} [profile] */
export function sizeProfile(profile = 'desktop') {
  const key = String(profile).toUpperCase();
  const result = SIZE_PROFILES[key];
  if (!result) throw new RangeError(`Unknown menu size profile: ${profile}`);
  return result;
}
/** Explicit profile wins. Otherwise XR is VR; tall phones (aspect < 0.6) are MOBILE.
 * @param {{xr?: {active?: boolean}}} [menu]
 * @param {string} [requested]
 */
export function menuMetrics(menu = {}, requested) {
  return sizeProfile(requested ?? (menu.xr?.active ? 'vr'
    : typeof innerWidth === 'number' && typeof innerHeight === 'number' && innerWidth / innerHeight < 0.6 ? 'mobile' : 'desktop'));
}
/** Common layout in the existing centred 1600x1000 design coordinate space.
 * Both bars use the same edge inset. Only the centre gains VR area; bar heights
 * stay fixed. Consumers use centre bounds for panels and keyboard placement.
 * @param {{xr?: {active?: boolean}}} [menu]
 * @param {{profile?: string, vrScale?: {width?: number, height?: number, sideYawDegrees?: number}, viewport?: {width: number, height: number}}} [options]
 */
export function menuLayout(menu = {}, { profile, vrScale = {}, viewport } = {}) {
  const metrics = menuMetrics(menu, profile), vr = metrics.id === 'vr', mobile = metrics.id === 'mobile';
  const widthScale = vr ? vrScale.width ?? VR_UI_SCALE.width : 1;
  const heightScale = vr ? vrScale.height ?? VR_UI_SCALE.height : 1;
  if (![widthScale, heightScale].every(v => Number.isFinite(v) && v > 0)) throw new RangeError('VR UI scale must be positive and finite');
  const inset = 24, headerH = 102, footerH = 124, gap = metrics.TARGET_GAP;
  const screenW = viewport?.width ?? (typeof innerWidth === 'number' ? innerWidth : mobile ? 648 : 1600);
  const screenH = viewport?.height ?? (typeof innerHeight === 'number' ? innerHeight : 1000);
  if (![screenW, screenH].every(v => Number.isFinite(v) && v > 0)) throw new RangeError('Menu viewport must be positive and finite');
  const aspect = screenW / screenH;
  // Match the existing host camera: flat desktop fits the 1600x1000 frame;
  // portrait framing fits the 600px centre plus equal outer insets, not a fixed height.
  const width = vr ? 1600 * widthScale : mobile ? 600 + 2 * inset : Math.max(1600, 1000 * aspect);
  const height = vr ? 1000 * heightScale : mobile ? width / aspect : Math.max(1000, 1600 / aspect);
  const left = 800 - width / 2, top = 500 - height / 2;
  const headerY = top + inset + headerH / 2;
  const footerY = top + height - inset - footerH / 2;
  // Reserve both adjacent native frame outsets so TARGET_GAP is visible space,
  // not a nominal face gap that the two 12px rims consume.
  const centreTop = headerY + headerH / 2 + gap + 2 * PANEL_FRAME_OUTSET;
  const centreBottom = footerY - footerH / 2 - gap - 2 * PANEL_FRAME_OUTSET;
  const panelW = metrics.id === 'mobile' ? 600 : 760 + (vr ? width - 1600 : 0);
  return { profile: metrics.id, metrics, width, height, left, right: left + width,
    top, bottom: top + height, inset, gap, headerY, headerH, footerY, footerH,
    centre: { x: 800, y: (centreTop + centreBottom) / 2, w: panelW,
      h: centreBottom - centreTop, top: centreTop, bottom: centreBottom,
      left: 800 - panelW / 2, right: 800 + panelW / 2 },
    sideYawDegrees: vr ? vrScale.sideYawDegrees ?? VR_UI_SCALE.sideYawDegrees : 0 };
}
/** Minimum physical design-pixel stroke, including the selected profile floor.
 * @param {number} [requested] @param {{STROKE_MIN?: number}} [metrics]
 */
export function strokeWidth(requested = STROKE_MIN, metrics = DRAW_CONTEXT.current?.metrics ?? SIZE_PROFILES.DESKTOP) {
  return Math.max(STROKE_MIN, metrics.STROKE_MIN ?? STROKE_MIN, Number.isFinite(requested) ? requested : STROKE_MIN);
}
// Standalone canvas helpers have restrained desktop defaults. Components select
// kit.metrics for their profile rather than applying VR values to all devices.
export const { TEXT_MIN, BODY, H3, H2, H1, TARGET_MIN, TARGET_HAND, TARGET_GAP } = SIZE_PROFILES.DESKTOP;
