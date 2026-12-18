// @ts-check
import { strokeWidth } from './metrics.js';

// Twenty round dots around the VR visor and its nose bridge.
const dotSpacing = 8.37;
const dotWidth = 4;
export const SHOW_SURROUNDINGS_ICON_PATHS = Object.freeze(['M32 18H52A10 10 0 0 1 62 28V36A10 10 0 0 1 52 46H39.5A7.5 7.5 0 0 0 24.5 46H12A10 10 0 0 1 2 36V28A10 10 0 0 1 12 18Z']);
export const SHOW_SURROUNDINGS_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="${dotWidth}" stroke-linecap="round" stroke-dasharray="0 ${dotSpacing}"><path d="${SHOW_SURROUNDINGS_ICON_PATHS[0]}"/></svg>
`;
/** @type {Path2D|undefined} */
let icon;
/** Paint in the caller's current stroke color.
 * @param {CanvasRenderingContext2D} g
 * @param {number} x @param {number} y @param {number} size
 */
export function drawShowSurroundingsIcon(g, x, y, size) {
  icon ??= new Path2D(SHOW_SURROUNDINGS_ICON_PATHS[0]);
  const scale = size / 64;
  g.save();
  g.translate(x, y); g.scale(scale, scale);
  g.lineCap = 'round';
  g.lineWidth = strokeWidth(dotWidth * scale) / scale;
  g.setLineDash([0, dotSpacing]);
  g.lineDashOffset = 0;
  g.stroke(icon);
  g.restore();
}
