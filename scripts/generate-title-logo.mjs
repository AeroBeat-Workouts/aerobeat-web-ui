// Development-only: turns the Michroma wordmark and the wrist-trace icon into flat outlines for
// menu-kit/title-logo.js, so nothing loads a font at runtime.
// Run from the repo root: npm i --no-save opentype.js@1 earcut@3 && node scripts/generate-title-logo.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(process.env.LOGO_DEPS ?? import.meta.url);
const opentype = require('opentype.js'), earcut = require('earcut').default ?? require('earcut');

const CAP = 82, SKEW = Math.tan(12 * Math.PI / 180), TRACK = 9, STROKE = 3;
const round = (v) => Math.round(v * 10) / 10;
const area = (p) => p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0) / 2;
const inside = ([x, y], p) => p.reduce((odd, [ax, ay], i) => {
  const [bx, by] = p[(i + 1) % p.length];
  return (ay > y) !== (by > y) && x < ax + (y - ay) / (by - ay) * (bx - ax) ? !odd : odd;
}, false);
/** Move each corner d away from the filled side (mitred, limited). */
const offset = (p, d) => p.map((pt, i) => {
  const normal = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); return [y / l, -x / l]; };
  const a = normal(p[(i + p.length - 1) % p.length], pt), b = normal(pt, p[(i + 1) % p.length]);
  const k = d / Math.max(0.35, 1 + a[0] * b[0] + a[1] * b[1]);
  return [pt[0] + (a[0] + b[0]) * k, pt[1] + (a[1] + b[1]) * k];
});
/** One solid: outlines (first is the outside, rest are holes) -> face, front stroke and wall outlines. */
function solid(rings, stroke) {
  rings = rings.map((r, i) => (area(r) > 0) === (i === 0) ? r : [...r].reverse());
  const flat = [], holes = [];
  rings.forEach((r, i) => { if (i) holes.push(flat.length / 2); for (const p of r) flat.push(...p); });
  return { inner: rings.map((r) => r.flatMap((p) => p.map(round))),
    outer: rings.map((r) => offset(r, stroke).flatMap((p) => p.map(round))), tris: earcut(flat, holes) };
}

// Wordmark: baseline at y=0, y up, slanted like BRAND_TYPOGRAPHY.title, centred on x=0.
const bytes = readFileSync('src/brand/fonts/michroma/Michroma-Regular.ttf');
const font = opentype.parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
const size = CAP / (font.charToGlyph('E').getBoundingBox().y2 / font.unitsPerEm);
const letters = [];
let pen = 0;
for (const ch of 'AEROBEAT') {
  const glyph = font.charToGlyph(ch), contours = [];
  let ring = [], last;
  const add = (x, y) => { const p = [pen + x + y * SKEW, y];
    if (!ring.length || Math.hypot(p[0] - ring.at(-1)[0], p[1] - ring.at(-1)[1]) > 0.8) ring.push(p); };
  for (const c of glyph.getPath(0, 0, size).commands) {
    if (c.type === 'M' || c.type === 'L') { add(c.x, -c.y); }
    else if (c.type === 'Q' || c.type === 'C') for (let i = 1; i <= 3; i++) {
      const t = i / 3, u = 1 - t;
      const at = (a, b, d, e) => c.type === 'Q' ? u * u * a + 2 * u * t * b + t * t * e : u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * d + t ** 3 * e;
      add(at(last.x, c.x1, c.x2, c.x), -at(last.y, c.y1, c.y2, c.y));
    } else if (c.type === 'Z') {
      if (Math.hypot(ring[0][0] - ring.at(-1)[0], ring[0][1] - ring.at(-1)[1]) <= 0.8) ring.pop();
      contours.push(ring); ring = [];
    }
    if (c.x !== undefined) last = c;
  }
  const depth = (r) => contours.filter((o) => o !== r && inside(r[0], o)).length;
  for (const outside of contours.filter((r) => depth(r) % 2 === 0))
    letters.push(solid([outside, ...contours.filter((r) => depth(r) === depth(outside) + 1 && inside(r[0], outside))], STROKE));
  pen += glyph.advanceWidth * size / font.unitsPerEm + TRACK;
}
const xs = letters.flatMap((s) => s.outer.flatMap((r) => r.filter((_, i) => i % 2 === 0)));
const min = Math.min(...xs), max = Math.max(...xs), mid = (min + max) / 2;
for (const s of letters) for (const key of ['inner', 'outer']) s[key] = s[key].map((r) => r.map((v, i) => i % 2 ? v : round(v - mid)));

// Icon: 128 square centred on 0,0. The plate, then the wrist-trace line as one raised solid.
function roundedSquare(half, r) {
  const out = [];
  for (const [sx, sy, start] of [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]])
    for (let i = 0; i <= 6; i++) { const a = (start + i * 15) * Math.PI / 180; out.push([sx * (half - r) + r * Math.cos(a), sy * (half - r) + r * Math.sin(a)]); }
  return out;
}
const svg = readFileSync('src/brand/01-wrist-trace.svg', 'utf8');
const line = [...svg.match(/ d="([^"]+)"/)[1].matchAll(/[ML] ?([\d.]+) ([\d.]+)/g)].map(([, x, y]) => [(x - 128) * 0.56, (125 - y) * 0.62]);
const half = 4.4, side = (points) => points.map((p, i) => {
  const normal = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); return [y / l, -x / l]; };
  const a = i ? normal(points[i - 1], p) : normal(p, points[i + 1]), b = i < points.length - 1 ? normal(p, points[i + 1]) : a;
  const k = half / Math.max(0.12, 1 + a[0] * b[0] + a[1] * b[1]);
  return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
});
const plate = solid([roundedSquare(57, 25)], 7), pulse = solid([[...side(line), ...side([...line].reverse())]], 1.6);
const json = JSON.stringify;
writeFileSync('src/menu-kit/title-logo-shapes.js', `// Generated by scripts/generate-title-logo.mjs. Do not edit.
// Michroma outlines: SIL OFL 1.1, see ../brand/fonts/michroma/OFL.txt.
export const CAP = ${CAP};
export const WORD_WIDTH = ${round(max - min)};
export const PLATE = ${json(plate)};
export const PULSE = ${json(pulse)};
export const WORD = ${json(letters)};
`);
console.log('word width', round(max - min), 'solids', letters.length);
