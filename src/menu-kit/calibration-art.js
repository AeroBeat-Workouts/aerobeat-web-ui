// @ts-check
// Original filled T-pose artwork. SVG and canvas share these exact contours.
// 256-square viewBox: rounded shoulders/hands, a natural waist and separated legs.
export const CALIBRATION_PATHS = Object.freeze([
  'M128 20 C116 20 109 29 109 41 C109 53 116 62 128 62 C140 62 147 53 147 41 C147 29 140 20 128 20 Z',
  'M119 65 L119 69 C111 70 105 74 98 75 L29 78 C24 77 17 75 13 78 C9 81 10 87 14 90 C18 93 24 93 29 92 L98 94 C103 94 107 96 109 100 L111 137 C111 145 108 156 107 165 L101 222 C100 229 104 234 111 234 L117 234 C123 234 126 230 126 224 L128 171 L130 224 C130 230 133 234 139 234 L145 234 C152 234 156 229 155 222 L149 165 C148 156 145 145 145 137 L147 100 C149 96 153 94 158 94 L227 92 C232 93 238 93 242 90 C246 87 247 81 243 78 C239 75 232 77 227 78 L158 75 C151 74 145 70 137 69 L137 65 C131 68 125 68 119 65 Z',
]);
export const CALIBRATION_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor" role="img" aria-label="T-pose calibration">${CALIBRATION_PATHS.map(d => `<path d="${d}"/>`).join('')}</svg>`;
/** @type {Path2D[]|undefined} */
let paths;
/** Paint synchronously on the first frame, with no image request or decode.
 * Coordinates describe the bounding square; ink inherits the caller's colour by default.
 * @param {CanvasRenderingContext2D} g
 * @param {number} x @param {number} y @param {number} size
 * @param {string} [color]
 */
export function drawCalibrationArt(g, x, y, size, color = 'currentColor') {
  paths ??= CALIBRATION_PATHS.map(d => new Path2D(d));
  g.save();
  g.translate(x, y); g.scale(size / 256, size / 256);
  if (color !== 'currentColor') g.fillStyle = color;
  for (const path of paths) g.fill(path);
  g.restore();
}
