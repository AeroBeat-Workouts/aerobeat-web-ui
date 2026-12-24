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
const PHONE_PORTRAIT = Object.freeze({ ...SIZE_PROFILES.MOBILE, phonePortrait: true });
/** @param {string} [profile] */
export function sizeProfile(profile = 'desktop') {
  const key = String(profile).toUpperCase();
  const result = SIZE_PROFILES[key];
  if (!result) throw new RangeError(`Unknown menu size profile: ${profile}`);
  return result;
}
/** Explicit profile wins. Otherwise XR is VR; flat MOBILE also protects rendered text.
 * @param {{xr?: {active?: boolean}}} [menu]
 * @param {string} [requested]
 * @param {{width: number, height: number}} [viewport]
 */
export function menuMetrics(menu = {}, requested, viewport) {
  if (requested != null) return sizeProfile(requested);
  if (menu.xr?.active) return SIZE_PROFILES.VR;
  const width = viewport?.width ?? (typeof innerWidth === 'number' ? innerWidth : 1600);
  const height = viewport?.height ?? (typeof innerHeight === 'number' ? innerHeight : 1000);
  if (width <= 600 && width < height && globalThis.matchMedia?.('(pointer: coarse)').matches) return PHONE_PORTRAIT;
  const aspect = width / height, desktopFrameWidth = Math.max(1600, 1000 * aspect);
  const desktopTextPx = width / desktopFrameWidth * SIZE_PROFILES.DESKTOP.TEXT_MIN;
  return aspect < 0.6 || desktopTextPx < 12 ? SIZE_PROFILES.MOBILE : SIZE_PROFILES.DESKTOP;
}
/** Common layout in the existing centred 1600x1000 design coordinate space.
 * Both bars use the same edge inset. Only the centre gains VR area; bar heights
 * stay fixed. Consumers use centre bounds for panels and keyboard placement.
 * projection.pxPerDepth is the host's live pxAt(depth)/depth (world units per
 * design pixel per unit camera depth). Omit it for nominal standalone bounds.
 * @param {{xr?: {active?: boolean}}} [menu]
 * @param {{profile?: string, vrScale?: {width?: number, height?: number, sideYawDegrees?: number}, viewport?: {width: number, height: number}, projection?: {pxPerDepth: number}}} [options]
 */
export function menuLayout(menu = {}, { profile, vrScale = {}, viewport, projection } = {}) {
  const metrics = menuMetrics(menu, profile, viewport), vr = metrics.id === 'vr', mobile = metrics.id === 'mobile';
  const widthScale = vr ? vrScale.width ?? VR_UI_SCALE.width : 1;
  const heightScale = vr ? vrScale.height ?? VR_UI_SCALE.height : 1;
  // Widen the default only; explicit public width overrides keep their contract.
  const widthGrowth = vr && vrScale.width == null ? 1.5 : 1;
  if (![widthScale, heightScale].every(v => Number.isFinite(v) && v > 0)) throw new RangeError('VR UI scale must be positive and finite');
  const inset = 24, headerH = vr ? 176 : 102, footerH = vr ? 248 : 124, gap = metrics.TARGET_GAP;
  const screenW = viewport?.width ?? (typeof innerWidth === 'number' ? innerWidth : mobile ? 648 : 1600);
  const screenH = viewport?.height ?? (typeof innerHeight === 'number' ? innerHeight : 1000);
  if (![screenW, screenH].every(v => Number.isFinite(v) && v > 0)) throw new RangeError('Menu viewport must be positive and finite');
  const aspect = screenW / screenH;
  // Match the existing host camera: flat desktop fits the 1600x1000 frame;
  // MOBILE fits at least648x1000; tall phones extend height to retain width-fit.
  // Default VR grows from its existing 2400px frame, not from desktop.
  const width = vr ? 1600 * widthScale * widthGrowth : mobile ? 600 + 2 * inset : Math.max(1600, 1000 * aspect);
  const height = vr ? 1000 * heightScale : mobile ? Math.max(1000, width / aspect) : Math.max(1000, 1600 / aspect);
  const left = 800 - width / 2, top = 500 - height / 2;
  // Grow VR bars outward from the original inner edges, preserving body bounds.
  const headerY = top + inset + 102 - headerH / 2;
  const footerY = top + height - inset - 124 + footerH / 2;
  // Reserve both adjacent native frame outsets so TARGET_GAP is visible space,
  // not a nominal face gap that the two 12px rims consume.
  let centreTop = headerY + headerH / 2 + gap + 2 * PANEL_FRAME_OUTSET;
  let centreBottom = footerY - footerH / 2 - gap - 2 * PANEL_FRAME_OUTSET;
  const authoredPanelW = mobile ? 600 : 760 + (vr ? 1600 * widthScale - 1600 : 0);
  const panelW = authoredPanelW * widthGrowth;
  const sideYawDegrees = vr ? vrScale.sideYawDegrees ?? VR_UI_SCALE.sideYawDegrees : 0;
  if (!Number.isFinite(sideYawDegrees)) throw new RangeError('VR side yaw must be finite');
  if (vr && sideYawDegrees !== 0 && projection) {
    const q = projection.pxPerDepth, rim = PANEL_FRAME_OUTSET;
    if (!Number.isFinite(q) || q <= 0) throw new RangeError('Menu projection scale must be positive and finite');
    const angle = sideYawDegrees * Math.PI / 180;
    // Default VR's widest side is Avatar's authored530px face, widened uniformly.
    // Its inner hinge sweeps the FULL face width toward the eye; the wide centre
    // faces forward. Explicit width overrides retain the legacy half-box reserve.
    const extent = ((widthGrowth > 1 ? 530 * widthGrowth : panelW / 2) + rim)
      * Math.abs(Math.sin(angle)) + rim * Math.abs(Math.cos(angle));
    const near = 1 - q * extent, far = 1 + q * extent;
    if (near <= 0) throw new RangeError('VR panel frame reaches the projection eye plane');
    // Project the bars' inward-most slab bounds, including their +/-rim depth.
    // Then invert perspective for the worst side-panel depth. Reserving a box
    // envelope is conservative for the native rounded slab. No meshes, type or
    // targets are scaled. Flat/zero-yaw and nominal standalone calls stay exact.
    const headerEdge = headerY + headerH / 2 + rim - 500;
    const footerEdge = footerY - footerH / 2 - rim - 500;
    const safeTop = headerEdge / (1 + (headerEdge < 0 ? 1 : -1) * q * rim) + gap;
    const safeBottom = footerEdge / (1 + (footerEdge > 0 ? 1 : -1) * q * rim) - gap;
    centreTop = Math.max(centreTop, 500 + safeTop * (safeTop < 0 ? near : far) + rim);
    centreBottom = Math.min(centreBottom, 500 + safeBottom * (safeBottom > 0 ? near : far) - rim);
    if (centreBottom <= centreTop) throw new RangeError('VR projection leaves no safe centre area');
  }
  const centre = { x: 800, y: (centreTop + centreBottom) / 2, w: panelW,
    h: centreBottom - centreTop, top: centreTop, bottom: centreBottom,
    left: 800 - panelW / 2, right: 800 + panelW / 2 };
  const columnGutter = gap + 2 * PANEL_FRAME_OUTSET;
  /** Centre authored face widths with space for both native outlines.
   * Default VR uniformly widens existing faces; explicit overrides keep fitting.
   * Slots use face bounds; the kit hinges side faces at their inner edge.
   * @param {number[]} [widths] */
  function columns(widths = [authoredPanelW]) {
    if (!Array.isArray(widths) || !widths.length || widths.some(w => !Number.isFinite(w) || w <= 0)) {
      throw new RangeError('Column widths must be positive and finite');
    }
    const requested = widths.reduce((sum, w) => sum + w, 0);
    let gutter = columnGutter;
    if (widthGrowth > 1 && sideYawDegrees !== 0 && projection && widths.length > 1) {
      const q = projection.pxPerDepth, rim = PANEL_FRAME_OUTSET;
      const angle = sideYawDegrees * Math.PI / 180;
      // Reserve perspective motion of the two adjacent native rims as well as
      // their face gap. The inner hinge stays on the centre's world-depth plane.
      const reach = (requested * widthGrowth + columnGutter * (widths.length - 1)) / 2 + rim;
      const rimDepth = rim * (Math.abs(Math.sin(angle)) + Math.abs(Math.cos(angle)));
      gutter += q * (rim + rimDepth) * reach / (1 - q * rim);
    }
    const gutters = gutter * (widths.length - 1), available = width - 2 * inset - gutters;
    if (available <= 0) throw new RangeError('Column gutters exceed the menu frame');
    const scale = widthGrowth > 1 ? widthGrowth : Math.min(1, available / requested);
    let cursor = 800 - (requested * scale + gutters) / 2;
    return widths.map(requestedWidth => {
      const w = requestedWidth * scale, left = cursor;
      cursor += w + gutter;
      return { ...centre, x: left + w / 2, w, left, right: left + w };
    });
  }
  return { profile: metrics.id, metrics, width, height, left, right: left + width,
    top, bottom: top + height, inset, gap, headerY, headerH, footerY, footerH,
    centre, homeCentre: vr ? columns([360, 760, 360])[1] : centre, columnGutter, columns, sideYawDegrees };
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
