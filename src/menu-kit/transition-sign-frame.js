// @ts-check
import { transitionPalettes } from './transition-sign-art.js';

/** @typedef {import('./transition-cue-model.js').TransitionCueTheme} TransitionCueTheme */
/** @typedef {{radius:number,z:number,depth:number,sides:number,rotation:number,color:number[]}} TransitionFrameLayer */

/** Canonical V6 prisms, back to front, in native y-up sign units.
 * `z` is the prism centre, `rotation` is radians, and `color` is display RGB
 * in 0..1 (before back-face .6 and side-face .48 tints, not linear RGB).
 * @param {TransitionCueTheme} theme
 * @returns {TransitionFrameLayer[]}
 */
export function transitionFrameLayers(theme) {
  if (theme !== 'aqua' && theme !== 'winter' && theme !== 'newyear') throw new TypeError('Invalid transition cue theme');
  const palette = transitionPalettes[theme];
  const sides = theme === 'winter' ? 6 : theme === 'newyear' ? 4 : 72;
  const rotation = theme === 'winter' ? Math.PI / 6 : 0;
  return [
    { radius: 4.2, z: -.8, depth: .65, sides, rotation, color: tint(rgb(palette[0]), .65) },
    { radius: 3.93, z: -.42, depth: .12, sides, rotation, color: rgb(palette[2]) },
    { radius: 3.72, z: -.33, depth: .04, sides, rotation, color: tint(rgb(palette[0]), .3) },
    { radius: 3.64, z: -.29, depth: .04, sides, rotation, color: rgb(palette[2]) }
  ];
}

/** Merged unindexed triangles, matching the native renderer's vertex order.
 * `positions` contains xyz triples; `colors` contains LINEAR rgba quadruples.
 * V6 tints display values first, then applies pc.Color.linear's pow(2.2)
 * exactly once to the final face colour. No engine, clock or scene is needed.
 * @param {TransitionCueTheme} theme
 * @returns {{positions:number[],colors:number[]}}
 */
export function transitionSignFrameGeometry(theme) {
  /** @type {number[]} */ const positions = [];
  /** @type {number[]} */ const colors = [];
  /** @param {number[]} a @param {number[]} b @param {number[]} c @param {number[]} color */
  const triangle = (a, b, c, color) => {
    const linear = color.map(x => Math.pow(x, 2.2));
    for (const p of [a, b, c]) {
      positions.push(...p);
      colors.push(linear[0], linear[1], linear[2], 1);
    }
  };
  for (const { radius: r, z, depth, sides: n, rotation, color } of transitionFrameLayers(theme)) {
    /** @param {number} zz */
    const face = zz => Array.from({ length: n }, (_, i) => {
      const x = r * Math.sin(i * 2 * Math.PI / n), y = r * Math.cos(i * 2 * Math.PI / n);
      return [Math.cos(rotation) * x - Math.sin(rotation) * y, Math.sin(rotation) * x + Math.cos(rotation) * y, zz];
    });
    const front = face(z + depth / 2), back = face(z - depth / 2);
    for (let i = 1; i < n - 1; i++) {
      triangle(front[0], front[i], front[i + 1], color);
      triangle(back[0], back[i + 1], back[i], tint(color, .6));
    }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      triangle(front[i], back[i], back[j], tint(color, .48));
      triangle(front[i], back[j], front[j], tint(color, .48));
    }
  }
  return { positions, colors };
}

/** @param {string} hex @returns {number[]} */
function rgb(hex) { return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255); }
/** @param {number[]} color @param {number} factor @returns {number[]} */
function tint(color, factor) { return color.map(x => x * factor); }
