// @ts-check
import { strokeWidth } from './metrics.js';
// Derrick's supplied SVG source, retained verbatim as portable JavaScript strings.
// Raw byte-identical originals are in assets/; Node source checks need no Vite loader.
export const CALIBRATION_SVG = `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<svg
   width="780"
   height="902"
   viewBox="0 0 780 902"
   version="1.1"
   id="svg1"
   sodipodi:docname="tpose-icon.svg"
   xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape"
   xmlns:sodipodi="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd"
   xmlns="http://www.w3.org/2000/svg"
   xmlns:svg="http://www.w3.org/2000/svg">
  <defs
     id="defs1" />
  <sodipodi:namedview
     id="namedview1"
     pagecolor="#ffffff"
     bordercolor="#000000"
     borderopacity="0.25"
     inkscape:showpageshadow="2"
     inkscape:pageopacity="0.0"
     inkscape:pagecheckerboard="0"
     inkscape:deskcolor="#d1d1d1">
    <inkscape:page
       x="0"
       y="0"
       width="780"
       height="902"
       id="page2"
       margin="0"
       bleed="0" />
  </sodipodi:namedview>
  <g
     fill="#000000"
     id="g1"
     style="fill:#ffffff;fill-opacity:1"
     transform="translate(-20,-15)">
    <circle
       cx="410"
       cy="128"
       r="113"
       id="circle1"
       style="fill:#ffffff;fill-opacity:1" />
    <path
       d="m 72,261 h 676 a 52,52 0 0 1 0,104 H 534 q -11,0 -11,13 v 487 a 52,52 0 0 1 -104,0 V 621 q 0,-12 -9,-12 -9,0 -9,12 v 244 a 52,52 0 0 1 -104,0 V 378 q 0,-13 -11,-13 H 72 a 52,52 0 0 1 0,-104 z"
       id="path1"
       style="fill:#ffffff;fill-opacity:1" />
  </g>
</svg>
`;
export const CALIBRATION_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <g fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">
    <path d="M18 62 V18 H62 M194 18 H238 V62 M238 194 V238 H194 M62 238 H18 V194"/>
  </g>
  <g fill="#fff" transform="translate(47 34) scale(.1975)">
    <circle cx="410" cy="128" r="113"/>
    <path d="M72 261 H748 A52 52 0 0 1 748 365 H544 Q523 365 523 386 V865 A52 52 0 0 1 419 865 V621 Q419 609 410 609 Q401 609 401 621 V865 A52 52 0 0 1 297 865 V386 Q297 365 276 365 H72 A52 52 0 0 1 72 261 Z"/>
  </g>
</svg>
`;
// Read the exact path attributes from the retained source; circles stay circles.
export const CALIBRATION_PATHS = Object.freeze([...CALIBRATION_SVG.matchAll(/\bd="([^"]+)"/g)].map(match => match[1]));
export const CALIBRATION_ICON_PATHS = Object.freeze([...CALIBRATION_ICON_SVG.matchAll(/\bd="([^"]+)"/g)].map(match => match[1]));
/** @type {Path2D|undefined} */
let pose;
/** @type {Path2D[]|undefined} */
let icon;
/** Paint the supplied T-pose synchronously, fitting its 780×902 viewBox in a square.
 * The default inherits caller fill; an explicit ink replaces the SVG's white.
 * @param {CanvasRenderingContext2D} g
 * @param {number} x @param {number} y @param {number} size
 * @param {string} [color]
 * @param {'left'|'right'|null} [activeHand] Athlete's anatomical hand; front-facing art.
 */
export function drawCalibrationArt(g, x, y, size, color = 'currentColor', activeHand = null) {
  pose ??= new Path2D(CALIBRATION_PATHS[0]);
  const scale = size / 902;
  g.save();
  g.translate(x + (size - 780 * scale) / 2, y); g.scale(scale, scale);
  g.translate(-20, -15);
  if (color !== 'currentColor') g.fillStyle = color;
  g.beginPath(); g.arc(410, 128, 113, 0, Math.PI * 2); g.fill();
  if (activeHand === 'left' || activeHand === 'right') {
    // Keep the supplied torso/legs and selected extended arm. The other arm
    // rests down. Front-facing athlete left is the viewer's right, not a mirror.
    const left = activeHand === 'left';
    g.save(); g.beginPath(); g.rect(left ? 297 : 20, 250, 503, 700); g.clip();
    g.fill(pose); g.restore();
    g.strokeStyle = g.fillStyle; g.lineWidth = 104; g.lineCap = 'round';
    g.beginPath(); g.moveTo(left ? 309 : 511, 313); g.lineTo(left ? 270 : 550, 520); g.stroke();
  } else g.fill(pose);
  g.restore();
}
/** Paint the distinct supplied bracketed calibration icon synchronously.
 * @param {CanvasRenderingContext2D} g
 * @param {number} x @param {number} y @param {number} size
 * @param {string} [color]
 */
export function drawCalibrationIcon(g, x, y, size, color = 'currentColor') {
  icon ??= CALIBRATION_ICON_PATHS.map(d => new Path2D(d));
  g.save();
  g.translate(x, y); g.scale(size / 256, size / 256);
  if (color !== 'currentColor') g.fillStyle = color;
  // Apply the shared floor in panel pixels, then undo the SVG viewBox scale.
  // Raw SVG bytes and path geometry stay unchanged.
  const scale = size / 256;
  g.strokeStyle = g.fillStyle; g.lineWidth = strokeWidth(9 * scale) / scale; g.lineCap = 'round'; g.lineJoin = 'round';
  g.stroke(icon[0]);
  g.translate(47, 34); g.scale(.1975, .1975);
  g.beginPath(); g.arc(410, 128, 113, 0, Math.PI * 2); g.fill();
  g.fill(icon[1]);
  g.restore();
}
