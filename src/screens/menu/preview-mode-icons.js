// @ts-check
// White, synchronous native Canvas art. SVG exports describe the identical rest pose.
// Coordinates use a centered 100×100 square with room for the complete moving pose.
export const PREVIEW_MODE_ICON_PATHS = Object.freeze({
  // Rounded blade, broad guard, separated grip and pommel: not crossed swords.
  blade: 'M-3-33 Q-3-37 0-37 Q3-37 3-33 V13 H-3 Z',
  hilt: 'M-7 16 H7 V20 H3 V29 H-3 V20 H-7 Z M-4 32 H4 V36 H-4 Z',
  // Padded knuckles, protruding inward thumb, wrist and a separated broad cuff.
  glove: 'M-13 9 V-10 C-13-18-10-23-5-23 C-2-26 3-26 6-23 C12-23 15-18 15-11 V-3 C18-8 23-5 22 0 C21 6 17 10 13 13 L11 18 H-10 Z M-10 21 H11 V29 H-10 Z',
});

const flowSvg = `<g transform="translate(-4 0) rotate(-35.523)"><path d="${PREVIEW_MODE_ICON_PATHS.blade}"/><path d="${PREVIEW_MODE_ICON_PATHS.hilt}"/></g><g transform="translate(4 0) rotate(35.523)"><path d="${PREVIEW_MODE_ICON_PATHS.blade}"/><path d="${PREVIEW_MODE_ICON_PATHS.hilt}"/></g>`;
// Mirror the same glove contour so both thumbs face inward; preserve the center gap.
const boxingSvg = `<g transform="translate(-20 -2) rotate(-10.313) scale(.78)"><path d="${PREVIEW_MODE_ICON_PATHS.glove}"/></g><g transform="translate(20 -2) rotate(10.313) scale(-.78 .78)"><path d="${PREVIEW_MODE_ICON_PATHS.glove}"/></g>`;
/** @param {string} body */
const svg = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-50 -50 100 100" fill="#FFFFFF">${body}</svg>`;
export const PREVIEW_FLOW_ICON_SVG = svg(flowSvg);
export const PREVIEW_BOXING_ICON_SVG = svg(boxingSvg);
export const PREVIEW_MIX_ICON_SVG = svg(`<g transform="translate(-25 0) scale(.52)">${flowSvg}</g><g transform="translate(25 0) scale(.52)">${boxingSvg}</g>`);
export const PREVIEW_MODE_ICON_DURATION_MS = 380;

/** @type {{blade:Path2D,hilt:Path2D,glove:Path2D}|undefined} */
let paths;

/** @param {CanvasRenderingContext2D|OffscreenCanvasRenderingContext2D} g
 * @param {number} pulse
 */
function flow(g, pulse) {
  for (const sign of [-1, 1]) {
    g.save();
    g.translate(sign * 4, 0);
    // A single outward saber sweep and return, never a continuous spin.
    g.rotate(sign * (35.523 + 14 * pulse) * Math.PI / 180);
    g.fill(paths.blade); g.fill(paths.hilt);
    g.restore();
  }
}

/** @param {CanvasRenderingContext2D|OffscreenCanvasRenderingContext2D} g
 * @param {number} pulse
 */
function boxing(g, pulse) {
  for (const sign of [-1, 1]) {
    g.save();
    g.translate(sign * (20 - 4 * pulse), -2 - 2 * pulse);
    g.rotate(sign * (10.313 - 5 * pulse) * Math.PI / 180);
    const scale = .78 * (1 + .06 * pulse);
    g.scale(-sign * scale, scale);
    g.fill(paths.glove);
    g.restore();
  }
}

/** Paint a white icon centered at (cx,cy), contained in the supplied size square.
 * `kind` is an art key, not a domain ID: flow, boxing, mix (or mixed).
 * Progress is clamped to [0,1]; nonfinite progress rests. Both endpoints paint the
 * exact same pose. The host owns selection timestamps and native repaint requests.
 * Recommend 380ms per selection, size >=64px (Mix >=80px), within the host's
 * unchanged native target floor. The painter neither creates nor shrinks targets.
 * No decoding, network, timers, looping animation or selection state is involved.
 * @param {CanvasRenderingContext2D|OffscreenCanvasRenderingContext2D} g
 * @param {'flow'|'boxing'|'mix'|'mixed'} kind
 * @param {number} cx @param {number} cy @param {number} size
 * @param {number} [progress]
 */
export function drawPreviewModeIcon(g, kind, cx, cy, size, progress = 1) {
  if (!['flow', 'boxing', 'mix', 'mixed'].includes(kind)
      || !Number.isFinite(cx) || !Number.isFinite(cy)
      || !Number.isFinite(size) || size <= 0) return;
  paths ??= {
    blade: new Path2D(PREVIEW_MODE_ICON_PATHS.blade),
    hilt: new Path2D(PREVIEW_MODE_ICON_PATHS.hilt),
    glove: new Path2D(PREVIEW_MODE_ICON_PATHS.glove),
  };
  const p = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 1;
  // Polynomial bump is exactly zero at both endpoints, with zero endpoint slope.
  const pulse = 16 * p * p * (1 - p) * (1 - p);
  g.save();
  g.translate(cx, cy); g.scale(size / 100, size / 100);
  g.fillStyle = '#FFFFFF';
  if (kind === 'flow') flow(g, pulse);
  else if (kind === 'boxing') boxing(g, pulse);
  else {
    g.save(); g.translate(-25, 0); g.scale(.52, .52); flow(g, pulse); g.restore();
    g.save(); g.translate(25, 0); g.scale(.52, .52); boxing(g, pulse); g.restore();
  }
  g.restore();
}
