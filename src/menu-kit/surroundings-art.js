// @ts-check
import { strokeWidth } from './metrics.js';
// Derrick's supplied SVG retained verbatim; the byte-identical original is in assets/.
export const SHOW_SURROUNDINGS_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><g fill="#FFFFFF" stroke="#FFFFFF" stroke-width="2.5" stroke-linejoin="round"><path d="M6 51 25 20 44 51Z"/><path d="M35 36 45 23 58 51H44Z"/><circle cx="47" cy="12" r="4.5" stroke="none"/></g></svg>
`;
export const SHOW_SURROUNDINGS_ICON_PATHS = Object.freeze([...SHOW_SURROUNDINGS_ICON_SVG.matchAll(/\bd="([^"]+)"/g)].map(match => match[1]));
/** @type {Path2D[]|undefined} */
let icon;
/** Paint the supplied white surroundings icon synchronously, preserving its geometry.
 * @param {CanvasRenderingContext2D} g
 * @param {number} x @param {number} y @param {number} size
 */
export function drawShowSurroundingsIcon(g, x, y, size) {
  icon ??= SHOW_SURROUNDINGS_ICON_PATHS.map(d => new Path2D(d));
  const scale = size / 64;
  g.save();
  g.translate(x, y); g.scale(scale, scale);
  g.fillStyle = '#FFFFFF'; g.strokeStyle = '#FFFFFF';
  g.lineCap = 'butt'; g.lineJoin = 'round';
  // Apply the existing profile floor in panel pixels without altering source bytes.
  g.lineWidth = strokeWidth(2.5 * scale) / scale;
  for (const path of icon) { g.fill(path); g.stroke(path); }
  g.beginPath(); g.arc(47, 12, 4.5, 0, Math.PI * 2); g.fill();
  g.restore();
}
