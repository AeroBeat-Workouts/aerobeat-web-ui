// @ts-check
import { strokeWidth } from './metrics.js';

// Twenty round dots around the VR visor and its nose bridge.
const dotSpacing = 8.37;
const dotWidth = 7;
export const SHOW_SURROUNDINGS_ICON_PATHS = Object.freeze(['M32 16.5H50.5A10 10 0 0 1 60.5 26.5V37.5A10 10 0 0 1 50.5 47.5H39.5A7.5 7.5 0 0 0 24.5 47.5H13.5A10 10 0 0 1 3.5 37.5V26.5A10 10 0 0 1 13.5 16.5Z']);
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
