// @ts-check
import { strokeWidth } from './metrics.js';
// Derrick's supplied SVG retained verbatim; the byte-identical original is in assets/.
export const FULLSCREEN_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none">
  <rect x="3" y="3" width="58" height="58" rx="4" stroke="#FFFFFF" stroke-width="2.5"/>
  <g stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M35 14 H50 V29"/>
    <path d="M14 35 V50 H29"/>
  </g>
</svg>
`;
export const FULLSCREEN_ICON_PATHS = Object.freeze([...FULLSCREEN_ICON_SVG.matchAll(/\bd="([^"]+)"/g)].map(match => match[1]));
/** @type {Path2D[]|undefined} */
let icon;
/** Paint the supplied fullscreen icon synchronously in the caller's ink, preserving its geometry.
 * The supplied SVG is white; white remains the default only when no ink is passed.
 * @param {CanvasRenderingContext2D} g
 * @param {number} x @param {number} y @param {number} size
 * @param {string} [ink]
 */
export function drawFullscreenIcon(g, x, y, size, ink = '#FFFFFF') {
  icon ??= FULLSCREEN_ICON_PATHS.map(d => new Path2D(d));
  const scale = size / 64;
  g.save();
  g.translate(x, y); g.scale(scale, scale);
  g.strokeStyle = ink; g.lineCap = 'butt'; g.lineJoin = 'miter';
  // Apply the existing profile floor in panel pixels without altering source bytes.
  g.lineWidth = strokeWidth(2.5 * scale) / scale;
  g.beginPath(); g.roundRect(3, 3, 58, 58, 4); g.stroke();
  g.lineWidth = strokeWidth(4 * scale) / scale;
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const path of icon) g.stroke(path);
  g.restore();
}
