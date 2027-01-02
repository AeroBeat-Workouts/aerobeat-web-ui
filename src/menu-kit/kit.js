// @ts-check
// Canvas/PlayCanvas menu primitives. Coordinates are design px on the 1600x1000
// frame; depth is metres from the eye. Theme shaders and meshes remain host-owned.
import { FS_GLASS_TINT, FS_TEX, VS, sphereMesh, torusMesh, roundedBox, C, FONT, assertMenuThemeBound } from './theme-bindings.js';
import { fitScore } from './score-format.js';
import { SOFT, palette, fillPanel } from './palette.js';
import { VIDEO_PANEL, VIDEO_PANEL_FS, bindVideoPanel } from './video-panel.js';
import { COVER_FACE, coverLayer, packCoverInk } from './cover-texture.js';
import { theme, themeTokens, onThemeChange } from './themes.js';
import { FRAME, FACE, frameMode, paintFrame } from './theme-materials.js';
import { TEXT_MIN, BODY, menuMetrics, menuLayout, strokeWidth, DRAW_CONTEXT, PANEL_FRAME_OUTSET } from './metrics.js';
import { drawCalibrationIcon } from './calibration-art.js';
import { drawFullscreenIcon } from './fullscreen-art.js';
import { drawShowSurroundingsIcon } from './surroundings-art.js';
import { BRAND_TYPOGRAPHY } from '../brand/index.js';

/** Canvas font string shared by brand-role measurement and painting. */
export function textFont({ size, weight = 700, font = FONT, role } = {}) {
  const brand = role ? BRAND_TYPOGRAPHY[role] : null;
  if (role && !brand) throw new RangeError(`Unknown brand text role: ${role}`);
  return `${brand?.style === 'italic' ? 'italic ' : ''}${brand?.weight ?? weight} ${size}px ${brand?.family ? `"${brand.family}"` : font}`;
}

export { C, FONT, SOFT };
/** The part whose canvas is being drawn (for the text-overflow check). */
export const TEXT_BOX = DRAW_CONTEXT;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
// One VR HUD card face in one draw: the dimmed backing (FS_TEX, or FACE inside a
// themed rim) under its separate ink (FS_TEX, or COVER_FACE with album art).
// Both keep their own textures and filtering and blend here exactly as the two
// premultiplied plates did in the framebuffer, so the card looks the same.
// An optional band (uBand, rows uBandY = [top, height]) holds ink that ticks,
// such as the song clock, so a tick uploads only that strip.
const HUD_FACE = `
uniform sampler2D uTex, uInk, uCover, uBand;
uniform float uAlpha, uBackAlpha, uFramed, uInset, uHasCover, uHasBand, uRadius, uArtBottom, uMaskExtension;
uniform vec2 uFrameSize, uSize, uCrop, uBandY;
uniform vec4 uRect;
varying vec2 vUv;
float sd(vec2 p, vec2 b, float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
void main() {
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  vec4 b = texture2D(uTex, uv);
  float ba = b.a * uAlpha * uBackAlpha;
  if (uFramed > 0.5 && sd((vUv - 0.5) * uFrameSize, uFrameSize * 0.5 - uInset, 18.0 - uInset) > 0.0) ba = 0.0;
  vec4 back = ba < 0.01 ? vec4(0.0) : vec4(b.rgb * ba, ba);
  vec4 i = texture2D(uInk, uv);
  vec4 face = vec4(i.rgb * i.a, i.a);
  if (uHasBand > 0.5) {
    // Sample outside the row test: mip selection needs uniform control flow.
    float by = (uv.y * uFrameSize.y - uBandY.x) / uBandY.y;
    vec4 s = texture2D(uBand, vec2(uv.x, by)) * (step(0.0, by) * step(by, 1.0));
    // The band paints over the card ink, as the flat overlay plate does.
    face = vec4(s.rgb * s.a, s.a) + face * (1.0 - s.a);
  }
  if (uHasCover > 0.5) {
    vec2 p = uv * uSize;
    vec2 local = p - uRect.xy - 0.5 * uRect.zw;
    vec2 maskSize = uRect.zw + vec2(0.0, uMaskExtension);
    vec2 q = abs(p - uRect.xy - 0.5 * maskSize) - 0.5 * maskSize + uRadius;
    float edge = uRadius - length(max(q, 0.0)) - min(max(q.x, q.y), 0.0);
    float mask = smoothstep(-0.5, 0.5, edge / max(fwidth(edge), 0.01));
    vec4 art = texture2D(uCover, local / uRect.zw * uCrop + 0.5);
    float behind = p.y < uArtBottom ? mask * (1.0 - i.a) : 0.0;
    face += vec4(art.rgb * art.a, art.a) * behind;
  }
  vec4 ink = face.a * uAlpha < 0.01 ? vec4(0.0) : face * uAlpha;
  gl_FragColor = ink + back * (1.0 - ink.a);
  if (gl_FragColor.a < 0.001) discard;
}`;
const approach = (cur, to, dt, rate = 10) => cur + (to - cur) * Math.min(1, dt * rate);
const easeOutBack = (x) => { x = clamp01(x); const c = 1.5; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

export function makeCanvas(w, h, draw, S = 2, previous = null) {
  const c = previous ?? document.createElement('canvas');
  const width = Math.max(2, Math.ceil(w * S)), height = Math.max(2, Math.ceil(h * S));
  const g = c.getContext('2d');
  if (!g) throw new Error('Menu kit requires a Canvas 2D context');
  if (previous && c.width === width && c.height === height && g.reset) g.reset();
  else { c.width = width; c.height = height; }
  g.scale(S, S); draw(g, w, h);
  return c;
}
export const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); };
/** Text in the bound font; returns its width. Ellipsises past max. */
export function T(g, s, x, y, { size = TEXT_BOX.current?.metrics?.BODY ?? BODY, weight = 700, color = C.ink, align = 'left', max = 9999, font = FONT, role, inkCenter = false, score = false, onBounds } = {}) {
  g.save();
  g.font = textFont({ size, weight, font, role });
  const shear = role ? Math.tan(BRAND_TYPOGRAPHY[role].skewDegrees * Math.PI / 180) : 0;
  const inkPad = Math.abs(shear) * size;
  const limit = Math.max(0, max - inkPad);
  let t = score ? fitScore(g, String(s), limit) : String(s);
  const full = g.measureText(t).width + inkPad;
  if (full > max) { while (t.length > 1 && g.measureText(t + '…').width > limit) t = t.slice(0, -1); t += '…'; }
  g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillStyle = color;
  const metrics = g.measureText(t);
  // Canvas centre alignment centres advance width, not the visible glyph bounds.
  if (inkCenter) x += (metrics.actualBoundingBoxLeft - metrics.actualBoundingBoxRight) / 2;
  // Shear around the baseline, not the canvas origin. The native font stays upright.
  if (shear) {
    g.save(); g.translate(x, y); g.transform(1, 0, shear, 1, 0, 0); g.fillText(t, 0, 0); g.restore();
  } else g.fillText(t, x, y);
  const shearTop = -shear * metrics.actualBoundingBoxAscent, shearBottom = shear * metrics.actualBoundingBoxDescent;
  if (onBounds) onBounds({ text: t, left: x - metrics.actualBoundingBoxLeft + Math.min(shearTop, shearBottom),
    right: x + metrics.actualBoundingBoxRight + Math.max(shearTop, shearBottom),
    top: y - metrics.actualBoundingBoxAscent, bottom: y + metrics.actualBoundingBoxDescent });
  const w = metrics.width; g.restore();
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  const box = TEXT_BOX.current;
  const r0 = box?.round ? box.w / 2 - 3 : 0, top = y - size * 0.72, bot = y + size * 0.2;
  const outOfDisc = box?.round && [[left, top], [left + w, top], [left, bot], [left + w, bot]].some(([px, py]) => Math.hypot(px - box.w / 2, py - box.h / 2) > r0);
  // Audit actual glyph ink; retain nominal fallbacks when metrics are unavailable.
  const ascent = Number.isFinite(metrics.actualBoundingBoxAscent) ? metrics.actualBoundingBoxAscent : size * 0.8;
  const descent = Number.isFinite(metrics.actualBoundingBoxDescent) ? metrics.actualBoundingBoxDescent : size * 0.25;
  if (box && (full > max + 0.5 || outOfDisc || left < -0.5 || left + w > box.w + 0.5 || y - ascent < -0.5 || y + descent > box.h + 0.5)) {
    (globalThis.__mlOverflow ??= []).push({ part: box.name, text: String(s), cut: full > max + 0.5, x: Math.round(left), w: Math.round(w), boxW: Math.round(box.w), boxH: Math.round(box.h), y: Math.round(y) });
  }
  return w;
}
/** Fit one label by whole design-pixel steps, then draw through T. minSize is
 * clamped to TEXT_MIN. If full copy cannot fit at the floor, T ellipsises and
 * overflow is true; width is painted width, fullWidth is the uncut measurement.
 */
export function fitText(g, s, x, y, { size = TEXT_BOX.current?.metrics?.BODY ?? BODY, minSize = TEXT_BOX.current?.metrics?.TEXT_MIN ?? TEXT_MIN, max = 9999, weight = 700, font = FONT, role, ...options } = {}) {
  if (!Number.isFinite(size) || !Number.isFinite(minSize)) throw new RangeError('fitText sizes must be finite');
  const floor = Math.max(TEXT_BOX.current?.metrics?.TEXT_MIN ?? TEXT_MIN, minSize);
  size = Math.max(floor, size);
  let fullWidth;
  g.save();
  try {
    do {
      g.font = textFont({ size, weight, font, role });
      fullWidth = g.measureText(String(s)).width + (role ? Math.abs(Math.tan(BRAND_TYPOGRAPHY[role].skewDegrees * Math.PI / 180)) * size : 0);
      if (fullWidth <= max || size === floor) break;
      size = Math.max(floor, size - 1);
    } while (true);
  } finally { g.restore(); }
  const width = T(g, s, x, y, { ...options, size, max, weight, font, role });
  return { size, width, fullWidth, overflow: fullWidth > max };
}

/** Word wrap into lines of at most maxW. */
export function wrapLines(g, text, maxW, { size = TEXT_BOX.current?.metrics?.BODY ?? BODY, weight = 400, font = FONT, role } = {}) {
  g.save(); g.font = textFont({ size, weight, font, role });
  const limit = maxW - (role ? Math.abs(Math.tan(BRAND_TYPOGRAPHY[role].skewDegrees * Math.PI / 180)) * size : 0);
  const out = []; let cur = '';
  for (const w of String(text).split(/\s+/)) { const t = cur ? cur + ' ' + w : w; if (!cur || g.measureText(t).width <= limit) cur = t; else { out.push(cur); cur = w; } }
  if (cur) out.push(cur); g.restore();
  return out;
}
/** The theme's white mat with an ink hairline. */
export function mat(g, x, y, w, h, r) {
  rr(g, x, y, w, h, r); g.fillStyle = C.cloud; g.fill();
  g.lineWidth = strokeWidth(1.6, TEXT_BOX.current?.metrics); g.strokeStyle = 'rgba(11,69,102,0.55)'; rr(g, x + 0.5, y + 0.5, w - 1, h - 1, r); g.stroke();
}
/** The theme's cue pill: sunlight with ink type. */
export function sunPill(g, s, x, y, size = TEXT_BOX.current?.metrics?.TEXT_MIN ?? TEXT_MIN, { align = 'left', fill = C.sun } = {}) {
  g.save(); g.font = `700 ${size}px ${FONT}`;
  const w = g.measureText(s).width + size * 1.3, h = Math.round(size * 1.8), left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  rr(g, left, y, w, h, h / 2); g.fillStyle = fill; g.fill(); g.restore();
  T(g, s, left + w / 2, y + h / 2 + size * 0.36, { size, align: 'center' });
  return w;
}
export function hairline(g, x, y, w) { g.fillStyle = 'rgba(11,69,102,0.16)'; g.fillRect(x, y, w, strokeWidth(1.2, TEXT_BOX.current?.metrics)); }
export function coverDisc(g, img, cx, cy, r) {
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip();
  if (img?.coverTexture) coverRect(g, img, cx - r, cy - r, 2 * r, 2 * r, r);
  else if (img) { const k = Math.max(2 * r / img.width, 2 * r / img.height); g.drawImage(img, cx - img.width * k / 2, cy - img.height * k / 2, img.width * k, img.height * k); }
  else { g.fillStyle = C.lagoon; g.fill(); }
  g.restore();
  g.lineWidth = strokeWidth(1.2, TEXT_BOX.current?.metrics); g.strokeStyle = 'rgba(11,69,102,0.30)'; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
}
export function coverRect(g, img, x, y, w, h, r = 14, inkBands = undefined, captionHeight = 0, maskExtension = 0) {
  // A separate caption extends the card outline, never the sampled artwork.
  g.save(); rr(g, x, y, w, h + maskExtension, r); g.clip();
  if (img?.coverTexture && TEXT_BOX.current) {
    // Cut out the row fill, leaving subsequent labels and badges above the art.
    g.clearRect(x, y, w, h);
    TEXT_BOX.current.cover = coverLayer(img, x, y, w, h, r, TEXT_BOX.current, maskExtension);
    TEXT_BOX.current.cover.uArtBottom = y + h - captionHeight;
    TEXT_BOX.current.inkBands = inkBands;
  } else if (img) { const k = Math.max(w / img.width, h / img.height); g.drawImage(img, x + (w - img.width * k) / 2, y + (h - img.height * k) / 2, img.width * k, img.height * k); }
  else { g.fillStyle = C.lagoon; g.fillRect(x, y, w, h); }
  g.restore();
}
/** A two-tone toggle switch, drawn at 54×30 by default; scale sizes all ink proportionally.
 * Kit draws retain knob motion by call order within each part; standalone draws paint immediately.
 * Only the supplied host value changes the target, never selection feedback.
 */
export function toggle(g, x, y, on, { locked = false, scale = 1 } = {}) {
  const box = TEXT_BOX.current;
  const target = on ? 1 : 0;
  let value = target;
  if (box?.toggleSlots) {
    const index = box.toggleIndex++;
    let slot = box.toggleSlots[index];
    if (!slot) slot = box.toggleSlots[index] = { value: target, from: target, target, elapsed: 0.2 };
    if (slot.target !== target) Object.assign(slot, { from: slot.value, target, elapsed: 0 });
    if (box.reducedMotion()) Object.assign(slot, { value: target, from: target, elapsed: 0.2 });
    value = slot.value;
  }
  rr(g, x, y, 54 * scale, 30 * scale, 15 * scale); g.fillStyle = locked ? 'rgba(11,69,102,0.12)' : on ? C.lagoon : 'rgba(11,69,102,0.18)'; g.fill();
  if (!on || locked) {
    // Fixed ink disappears on Aqua. Outline with a live palette token, inset so
    // the original track bounds and unlocked ON paint stay unchanged.
    const line = Math.min(30 * scale, strokeWidth(1.2 * scale, TEXT_BOX.current?.metrics));
    rr(g, x + line / 2, y + line / 2, 54 * scale - line, 30 * scale - line, 15 * scale - line / 2);
    g.strokeStyle = palette.mutedText; g.lineWidth = line; g.stroke();
  }
  g.beginPath(); g.arc(x + (15 + 24 * value) * scale, y + 15 * scale, 12 * scale, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = strokeWidth(1.2 * scale, TEXT_BOX.current?.metrics); g.strokeStyle = 'rgba(11,69,102,0.4)'; g.stroke();
}

/** Icons: ink strokes centred on (cx, cy), half-size u. */
export function glyph(g, kind, cx, cy, u, ink = C.ink) {
  const textMin = TEXT_BOX.current?.metrics?.TEXT_MIN ?? TEXT_MIN;
  g.save();
  g.fillStyle = ink; g.strokeStyle = ink; g.lineWidth = strokeWidth(u * 0.22, TEXT_BOX.current?.metrics); g.lineCap = 'round'; g.lineJoin = 'round';
  const line = (...p) => { g.beginPath(); g.moveTo(cx + p[0] * u, cy + p[1] * u); for (let i = 2; i < p.length; i += 2) g.lineTo(cx + p[i] * u, cy + p[i + 1] * u); g.stroke(); };
  if (kind === 'pause') { rr(g, cx - u * 0.78, cy - u, u * 0.55, u * 2, u * 0.16); g.fill(); rr(g, cx + u * 0.23, cy - u, u * 0.55, u * 2, u * 0.16); g.fill(); }
  else if (kind === 'play' || kind === 'resume') { g.beginPath(); g.moveTo(cx - u * 0.6, cy - u); g.lineTo(cx + u * 1.05, cy); g.lineTo(cx - u * 0.6, cy + u); g.closePath(); g.fill(); }
  else if (kind === 'calibrate') {
    drawCalibrationIcon(g, cx - u, cy - u, u * 2, ink);
  } else if (kind === 'volume' || kind === 'music') {
    g.beginPath(); g.moveTo(cx - u * 1.05, cy - u * 0.36); g.lineTo(cx - u * 0.6, cy - u * 0.36); g.lineTo(cx - u * 0.1, cy - u * 0.86);
    g.lineTo(cx - u * 0.1, cy + u * 0.86); g.lineTo(cx - u * 0.6, cy + u * 0.36); g.lineTo(cx - u * 1.05, cy + u * 0.36); g.closePath(); g.fill();
    g.beginPath(); g.arc(cx + u * 0.05, cy, u * 0.5, -0.85, 0.85); g.stroke(); g.beginPath(); g.arc(cx + u * 0.05, cy, u * 0.95, -0.85, 0.85); g.stroke();
  } else if (kind === 'fullscreen') {
    drawFullscreenIcon(g, cx - u, cy - u, u * 2, ink);
  } else if (kind === 'show-surroundings') {
    drawShowSurroundingsIcon(g, cx - u, cy - u, u * 2);
  } else if (kind === 'recenter') {
    const r = u * 0.88, t0 = -0.3 * Math.PI, t1 = 1.42 * Math.PI;
    g.beginPath(); g.arc(cx, cy, r, t0, t1); g.stroke();
    const ex = cx + r * Math.cos(t1), ey = cy + r * Math.sin(t1), dx = -Math.sin(t1), dy = Math.cos(t1), nx = Math.cos(t1), ny = Math.sin(t1), h = u * 0.46;
    g.beginPath(); g.moveTo(ex + dx * h, ey + dy * h); g.lineTo(ex + nx * h * 0.75, ey + ny * h * 0.75); g.lineTo(ex - nx * h * 0.75, ey - ny * h * 0.75); g.closePath(); g.fill();
    g.beginPath(); g.arc(cx, cy, u * 0.24, 0, Math.PI * 2); g.fill();
  } else if (kind === 'exitvr') {
    g.lineWidth = strokeWidth(u * 0.2, TEXT_BOX.current?.metrics); rr(g, cx - u * 1.05, cy - u * 0.38, u * 2.1, u * 1.0, u * 0.3); g.stroke();
    g.beginPath(); g.arc(cx, cy + u * 0.62, u * 0.26, Math.PI, 0); g.stroke();
    line(0, -0.15, 0, -1.1); line(-0.36, -0.76, 0, -1.12, 0.36, -0.76);
  } else if (kind === 'settings') {
    g.lineWidth = strokeWidth(u * 0.2, TEXT_BOX.current?.metrics);
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; line(Math.cos(a) * 0.62, Math.sin(a) * 0.62, Math.cos(a) * 1.0, Math.sin(a) * 1.0); }
    g.lineWidth = strokeWidth(u * 0.24, TEXT_BOX.current?.metrics); g.beginPath(); g.arc(cx, cy, u * 0.62, 0, 7); g.stroke(); g.beginPath(); g.arc(cx, cy, u * 0.24, 0, 7); g.stroke();
  } else if (kind === 'account') {
    g.beginPath(); g.arc(cx, cy - u * 0.38, u * 0.42, 0, 7); g.fill();
    g.beginPath(); g.arc(cx, cy + u * 1.05, u * 0.9, Math.PI * 1.12, Math.PI * 1.88); g.closePath(); g.fill();
  } else if (kind === 'back') { g.lineWidth = strokeWidth(u * 0.3, TEXT_BOX.current?.metrics); line(0.4, -0.9, -0.5, 0, 0.4, 0.9); }
  else if (kind === 'next') { g.lineWidth = strokeWidth(u * 0.3, TEXT_BOX.current?.metrics); line(-0.4, -0.9, 0.5, 0, -0.4, 0.9); }
  else if (kind === 'library') { g.lineWidth = strokeWidth(u * 0.18, TEXT_BOX.current?.metrics); for (const dx of [-0.72, 0, 0.72]) { rr(g, cx + dx * u - u * 0.24, cy - u * 0.9, u * 0.48, u * 1.8, u * 0.08); g.stroke(); } }
  else if (kind === 'search') { g.lineWidth = strokeWidth(u * 0.24, TEXT_BOX.current?.metrics); g.beginPath(); g.arc(cx - u * 0.2, cy - u * 0.2, u * 0.62, 0, 7); g.stroke(); line(0.25, 0.25, 0.95, 0.95); }
  else if (kind === 'check') { g.lineWidth = strokeWidth(u * 0.3, TEXT_BOX.current?.metrics); line(-0.8, 0, -0.25, 0.6, 0.85, -0.6); }
  else if (kind === 'close') { g.lineWidth = strokeWidth(u * 0.28, TEXT_BOX.current?.metrics); line(-0.7, -0.7, 0.7, 0.7); line(0.7, -0.7, -0.7, 0.7); }
  else if (kind === 'rewind') { g.lineWidth = strokeWidth(u * 0.22, TEXT_BOX.current?.metrics); g.beginPath(); g.arc(cx, cy, u * 0.85, -0.5 * Math.PI, 1.2 * Math.PI); g.stroke(); line(-0.35, -1.15, 0.05, -0.85, -0.35, -0.5); T(g, '10', cx, cy + u * 0.35, { size: Math.max(textMin, u * 0.9), align: 'center' }); }
  else if (kind === 'restart') { g.lineWidth = strokeWidth(u * 0.22, TEXT_BOX.current?.metrics); g.beginPath(); g.arc(cx, cy, u * 0.85, -0.3 * Math.PI, 1.5 * Math.PI); g.stroke(); line(0.25, -1.2, 0.5, -0.7, 0.0, -0.55); }
  else if (kind === 'quit') { g.lineWidth = strokeWidth(u * 0.22, TEXT_BOX.current?.metrics); rr(g, cx - u * 0.9, cy - u, u * 1.1, u * 2, u * 0.2); g.stroke(); line(0.0, 0, 1.0, 0); line(0.65, -0.35, 1.0, 0, 0.65, 0.35); }
  else if (kind === 'skip') { g.beginPath(); g.moveTo(cx - u * 0.9, cy - u * 0.8); g.lineTo(cx + u * 0.4, cy); g.lineTo(cx - u * 0.9, cy + u * 0.8); g.closePath(); g.fill(); rr(g, cx + u * 0.5, cy - u * 0.8, u * 0.32, u * 1.6, u * 0.1); g.fill(); }
  else if (kind === 'shuffle') {
    line(-1, -.65, -.5, -.65, .5, .65, 1, .65);
    line(-1, .65, -.5, .65, .5, -.65, 1, -.65);
    line(.6, -1, 1, -.65, .6, -.3);
    line(.6, .3, 1, .65, .6, 1);
  }
  else if (kind === 'options') { g.lineWidth = strokeWidth(u * 0.2, TEXT_BOX.current?.metrics); for (const [y, k] of [[-0.6, -0.3], [0, 0.4], [0.6, -0.1]]) { line(-1, y, 1, y); g.beginPath(); g.arc(cx + k * u, cy + y * u, u * 0.22, 0, 7); g.fillStyle = C.cloud; g.fill(); g.stroke(); } }
  else if (kind === 'link') { g.lineWidth = strokeWidth(u * 0.22, TEXT_BOX.current?.metrics); rr(g, cx - u * 1.0, cy - u * 0.4, u * 1.1, u * 0.8, u * 0.4); g.stroke(); rr(g, cx - u * 0.1, cy - u * 0.4, u * 1.1, u * 0.8, u * 0.4); g.stroke(); }
  else if (kind === 'browser') { g.lineWidth = strokeWidth(u * 0.2, TEXT_BOX.current?.metrics); rr(g, cx - u, cy - u * 0.8, u * 2, u * 1.6, u * 0.2); g.stroke(); line(-1, -0.35, 1, -0.35); }
  else if (kind === 'phone') { g.lineWidth = strokeWidth(u * 0.2, TEXT_BOX.current?.metrics); rr(g, cx - u * 0.55, cy - u, u * 1.1, u * 2, u * 0.25); g.stroke(); line(-0.15, 0.72, 0.15, 0.72); }
  else if (kind === 'webcam') { g.lineWidth = strokeWidth(u * 0.2, TEXT_BOX.current?.metrics); g.beginPath(); g.arc(cx, cy - u * 0.15, u * 0.75, 0, 7); g.stroke(); g.beginPath(); g.arc(cx, cy - u * 0.15, u * 0.3, 0, 7); g.fill(); line(-0.6, 1.0, 0.6, 1.0); line(0, 0.6, 0, 1.0); }
  else if (kind === 'headset') { g.lineWidth = strokeWidth(u * 0.2, TEXT_BOX.current?.metrics); rr(g, cx - u * 1.05, cy - u * 0.5, u * 2.1, u * 1.0, u * 0.35); g.stroke(); g.beginPath(); g.arc(cx, cy + u * 0.5, u * 0.26, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(cx - u * 0.5, cy, u * 0.18, 0, 7); g.arc(cx + u * 0.5, cy, u * 0.18, 0, 7); g.fill(); }
  else if (kind === 'flow') { g.lineWidth = strokeWidth(u * 0.26, TEXT_BOX.current?.metrics); g.beginPath(); g.moveTo(cx - u, cy + u * 0.5); g.bezierCurveTo(cx - u * 0.3, cy - u * 1.2, cx + u * 0.3, cy + u * 1.2, cx + u, cy - u * 0.5); g.stroke(); }
  else if (kind === 'boxing') { rr(g, cx - u * 0.75, cy - u * 0.9, u * 1.5, u * 1.3, u * 0.55); g.fill(); rr(g, cx - u * 0.5, cy + u * 0.45, u * 1.0, u * 0.5, u * 0.12); g.fill(); }
  else if (kind === 'friends') { for (const [dx, k] of [[-0.45, 0.8], [0.5, 1]]) { g.beginPath(); g.arc(cx + dx * u, cy - u * 0.35, u * 0.32 * k, 0, 7); g.fill(); g.beginPath(); g.arc(cx + dx * u, cy + u * 0.85, u * 0.62 * k, Math.PI * 1.1, Math.PI * 1.9); g.closePath(); g.fill(); } }
  else if (kind === 'mic' || kind === 'artist') { rr(g, cx - u * 0.35, cy - u, u * 0.7, u * 1.3, u * 0.35); g.fill(); g.lineWidth = strokeWidth(u * 0.18, TEXT_BOX.current?.metrics); g.beginPath(); g.arc(cx, cy - u * 0.05, u * 0.65, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke(); line(0, 0.6, 0, 1.0); line(-0.4, 1.0, 0.4, 1.0); }
  else if (kind === 'genre') {
    g.beginPath(); g.ellipse(cx - u * 0.3, cy + u * 0.6, u * 0.48, u * 0.32, -0.3, 0, Math.PI * 2); g.fill();
    line(0.12, 0.55, 0.12, -0.95, 0.8, -0.6, 0.8, -0.15);
  } else if (kind === 'creator') {
    line(-0.85, 0.9, -0.65, 0.25, 0.5, -0.9, 0.95, -0.45, -0.2, 0.7, -0.85, 0.9);
    line(0.25, -0.65, 0.7, -0.2);
  } else if (kind === 'tag') {
    line(-0.95, -0.85, 0.05, -0.85, 0.95, 0.05, 0.05, 0.95, -0.95, -0.05, -0.95, -0.85);
    g.beginPath(); g.arc(cx - u * 0.5, cy - u * 0.4, u * 0.13, 0, Math.PI * 2); g.fill();
  } else if (kind === 'time') {
    g.beginPath(); g.arc(cx, cy, u * 0.95, 0, Math.PI * 2); g.stroke();
    line(0, -0.55, 0, 0, 0.45, 0.25);
  } else if (kind === 'cloud') {
    g.beginPath(); g.moveTo(cx - u * 0.55, cy + u * 0.65); g.lineTo(cx + u * 0.55, cy + u * 0.65);
    g.quadraticCurveTo(cx + u * 1.2, cy + u * 0.65, cx + u * 1.05, cy);
    g.quadraticCurveTo(cx + u * 0.95, cy - u * 0.45, cx + u * 0.5, cy - u * 0.35);
    g.quadraticCurveTo(cx + u * 0.25, cy - u * 1.15, cx - u * 0.4, cy - u * 0.65);
    g.quadraticCurveTo(cx - u * 0.65, cy - u * 0.45, cx - u * 0.65, cy - u * 0.15);
    g.quadraticCurveTo(cx - u * 1.2, cy - u * 0.15, cx - u * 1.05, cy + u * 0.35);
    g.quadraticCurveTo(cx - u * 0.95, cy + u * 0.65, cx - u * 0.55, cy + u * 0.65); g.closePath(); g.stroke();
  } else if (kind === 'plus' || kind === 'create') {
    g.lineWidth = strokeWidth(u * 2.6 / 12, TEXT_BOX.current?.metrics);
    if (kind === 'create') { g.beginPath(); g.arc(cx, cy, u, 0, Math.PI * 2); g.stroke(); }
    g.beginPath(); g.moveTo(cx - u / 2, cy); g.lineTo(cx + u / 2, cy);
    g.moveTo(cx, cy - u / 2); g.lineTo(cx, cy + u / 2); g.stroke();
  } else if (kind === 'record') {
    g.lineWidth = strokeWidth(u * 2.6 / 12, TEXT_BOX.current?.metrics);
    g.beginPath(); g.arc(cx, cy, u, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(cx, cy, u / 2, 0, Math.PI * 2); g.fill();
  } else if (kind === 'more') {
    for (const dx of [-10, 0, 10]) { g.beginPath(); g.arc(cx + dx * u / 12, cy, 3.2 * u / 12, 0, Math.PI * 2); g.fill(); }
  } else if (kind === 'warning') {
    // Gameplay's two-tone warning: CTA disc, requested ink for the exclamation.
    g.beginPath(); g.arc(cx, cy, u, 0, 7); g.fillStyle = palette.cta; g.fill();
    T(g, '!', cx, cy + 10 * u / 18, { size: Math.max(textMin, 28 * u / 18), align: 'center', color: ink });
  }
  else if (kind === 'crown') crown(g, cx, cy, u);
  else if (kind === 'lock') { g.lineWidth = strokeWidth(u * 0.22, TEXT_BOX.current?.metrics); g.beginPath(); g.arc(cx, cy - u * 0.25, u * 0.5, Math.PI, 0); g.stroke(); rr(g, cx - u * 0.75, cy - u * 0.25, u * 1.5, u * 1.15, u * 0.2); g.fill(); }
  g.restore();
}
/** The Premium crown: sunlight gold with an ink outline. */
export function crown(g, cx, cy, u) {
  g.save(); g.beginPath();
  g.moveTo(cx - u, cy + u * 0.6); g.lineTo(cx - u, cy - u * 0.35); g.lineTo(cx - u * 0.45, cy + u * 0.05); g.lineTo(cx, cy - u * 0.7);
  g.lineTo(cx + u * 0.45, cy + u * 0.05); g.lineTo(cx + u, cy - u * 0.35); g.lineTo(cx + u, cy + u * 0.6); g.closePath();
  g.fillStyle = '#FFC93C'; g.fill(); g.lineWidth = strokeWidth(u * 0.14, TEXT_BOX.current?.metrics); g.lineJoin = 'round'; g.strokeStyle = C.ink; g.stroke();
  g.restore();
}
/** Rectangular locked-part badge geometry; bounds include its white disc stroke.
 * Omitted metrics use the current draw profile, or the normal desktop fallback.
 * @param {number} w @param {number} h
 * @param {{STROKE_MIN?: number}} [metrics]
 */
export function lockBadgeLayout(w, h, metrics) {
  const inset = Math.min(22, h * 0.32) + 4;
  const cx = w - inset, cy = h / 2, r = Math.min(18, h * 0.28);
  const extent = r + strokeWidth(1.6, metrics) / 2;
  return { cx, cy, r, left: cx - extent, top: cy - extent, right: cx + extent, bottom: cy + extent };
}

/** A crown badge: white disc with the crown, vertically centered on locked controls. */
export function crownBadge(g, cx, cy, r) {
  g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = strokeWidth(1.6, TEXT_BOX.current?.metrics); g.strokeStyle = 'rgba(11,69,102,0.55)'; g.stroke();
  crown(g, cx, cy + r * 0.05, r * 0.58);
}

/** An achievement lock badge: the crown badge's white disc with a lagoon padlock, so it never reads as Pro. */
export function lockBadge(g, cx, cy, r) {
  const line = strokeWidth(1.6, TEXT_BOX.current?.metrics), u = r * 0.56;
  g.save();
  g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = line; g.strokeStyle = 'rgba(11,69,102,0.55)'; g.stroke();
  // Ink-edged lagoon shackle and body stay legible on the white disc.
  const shackle = () => { g.beginPath(); g.moveTo(cx - u * 0.5, cy - u * 0.05); g.lineTo(cx - u * 0.5, cy - u * 0.42); g.arc(cx, cy - u * 0.42, u * 0.5, Math.PI, 0); g.lineTo(cx + u * 0.5, cy - u * 0.05); };
  g.lineCap = 'round'; g.lineJoin = 'round';
  shackle(); g.lineWidth = u * 0.42; g.strokeStyle = C.ink; g.stroke();
  shackle(); g.lineWidth = u * 0.24; g.strokeStyle = C.lagoon; g.stroke();
  rr(g, cx - u * 0.82, cy - u * 0.12, u * 1.64, u * 1.12, u * 0.22); g.fillStyle = C.lagoon; g.fill();
  g.lineWidth = Math.max(line, u * 0.12); g.strokeStyle = C.ink; g.stroke();
  g.beginPath(); g.arc(cx, cy + u * 0.38, u * 0.17, 0, 7); g.fillStyle = C.ink; g.fill();
  g.restore();
}

/** Create native menu parts. Optional callbacks read the host's actual motion and
 * environment state; the kit never owns Pause, a theme loader or a render loop.
 */
export function createKit(menu, pc, { profile, vrScale, isMotionPaused = () => false, isReducedMotion, getEnvironmentTexture } = {}) {
  assertMenuThemeBound();
  const metrics = () => menuMetrics(menu, profile);
  const ctx = menu.context;
  // worldAt/pxAt share the host's perspective camera-depth convention. The
  // ratio is depth-independent, including panels at authored modal depths.
  const layout = () => menuLayout(menu, { profile, vrScale,
    projection: { pxPerDepth: ctx.pxAt(1.75) / 1.75 } });
  layout(); // Validate explicit options before acquiring resources.
  const webcam = () => !menu.xr?.active && menu.hands.tracking === true;
  // Same camera (including XR), separate painter domain; retain the world's depth.
  const layers = menu.app.scene.layers, camera = ctx.camera.camera;
  const worldIndex = layers.layerList.lastIndexOf(ctx.worldLayer);
  if (worldIndex < 0) throw new Error('Menu kit requires the runtime World layer');
  const uiLayer = new pc.Layer({ name: 'AeroBeat Menu UI',
    opaqueSortMode: pc.SORTMODE_MANUAL, transparentSortMode: pc.SORTMODE_MANUAL,
    clearColorBuffer: false, clearDepthBuffer: false, clearStencilBuffer: false });
  layers.insert(uiLayer, worldIndex + 1);
  camera.layers = [...camera.layers, uiLayer.id];
  const skyMat = menu.app.root.findByName('sky').render.meshInstances[0].material;
  const SKY = skyMat.getParameter('uSky')?.data, SKY_LO = skyMat.getParameter('uSkyLo')?.data;
  // Pin shared meshes so destroying individual parts never frees their geometry.
  const keep = (m) => { m.incRefCount(); return m; };
  keep(ctx.quad);
  const SPHERE = keep(sphereMesh(ctx.mesh));
  const boxCache = new Map();
  const box = (hx, hy, hz, r, panel) => {
    const k = [hx, hy, hz, r].map(Math.round).concat(Number(panel)).join();
    if (!boxCache.has(k)) boxCache.set(k, keep(roundedBox(ctx.mesh, hx, hy, hz, r, 5, panel).mesh));
    return boxCache.get(k);
  };
  const torusCache = new Map();
  const torus = (R, r) => { const k = R + ',' + r; if (!torusCache.has(k)) torusCache.set(k, keep(torusMesh(ctx.mesh, R, r, 96, 22))); return torusCache.get(k); };

  function material(name, fs, { cull = pc.CULLFACE_NONE, params = {} } = {}) {
    const m = new pc.ShaderMaterial({ uniqueName: 'ml-' + name, vertexGLSL: VS, fragmentGLSL: fs,
      attributes: { aPosition: pc.SEMANTIC_POSITION, aNormal: pc.SEMANTIC_NORMAL, aUv0: pc.SEMANTIC_TEXCOORD0 } });
    m.blendType = pc.BLEND_PREMULTIPLIED; m.depthTest = true; m.depthWrite = false; m.cull = cull;
    m.depthBias = 0; m.slopeDepthBias = 0;
    for (const [k, v] of Object.entries({ uWob: 0, uAlpha: 1, uSink: 1000, uFloor: -100, uSky: SKY, uSkyLo: SKY_LO, ...params })) m.setParameter(k, v);
    m.update(); return m;
  }
  const glass = (base, mode = 1, extra = {}) => material('glass', FS_GLASS_TINT, { cull: pc.CULLFACE_BACK,
    params: { uTint: [1, 1, 1], uTube: 1, uBand: 1, uProg: 0, uHead: 0, uHover: 0, uFlash: 0, uMode: mode, uRefl: 0, uBase: base, uPx: 0.001, ...extra } });
  // The premium border uses the existing plate draw and respects its alpha and clipping.
  const sparkleFS = `#define main paintPlate
${FS_TEX}
#undef main
uniform vec4 uIcon;
uniform float uPulse;
float glint(vec2 p, float strength) {
  vec2 d = abs(p);
  float shape = max(d.x,d.y) + 3.0*min(d.x,d.y);
  return strength * (1.0-smoothstep(0.035,0.09+0.15*strength,shape));
}
void main() {
  paintPlate();
  vec2 p = (vec2(vUv.x,1.0-vUv.y)-uIcon.xy)*uIcon.zw;
  float a = glint(p-vec2(0.79,-0.62), uPulse) + glint(p+vec2(0.83,-0.56), 1.0-uPulse);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0,0.98,0.79)*gl_FragColor.a, a);
}`;
  // Reveal a ring painted once, clockwise from noon with round ends. uRing is radius, half width.
  const sweepFS = `#define main paintPlate
${FS_TEX}
#undef main
uniform float uSweep;
uniform vec2 uRing;
void main() {
  paintPlate();
  vec2 p = vec2(vUv.x,1.0-vUv.y)-0.5;
  float turn = uSweep*6.2831853;
  float inside = step(fract(atan(p.x,-p.y)/6.2831853), uSweep);
  float cap = min(distance(p,vec2(0.0,-uRing.x)), distance(p,uRing.x*vec2(sin(turn),-cos(turn))));
  gl_FragColor *= uSweep <= 0.0 ? 0.0 : max(inside, 1.0-smoothstep(uRing.y-0.002,uRing.y+0.002,cap));
}`;
  // A scrolling plate's viewport clip and edge fade as uniforms, so scrolling repaints nothing.
  const cropFS = `#define main paintPlate
${FS_TEX}
#undef main
uniform vec2 uSize;
uniform vec4 uClip, uFade;
void main() {
  paintPlate();
  vec2 p = vec2(vUv.x,1.0-vUv.y)*uSize;
  vec4 d = vec4(p-uClip.xy, uClip.zw-p);
  vec4 f = clamp(d/max(uFade,vec4(0.0001)), 0.0, 1.0);
  gl_FragColor *= f.x*f.y*f.z*f.w;
}`;
  const texMat = (sparkle, sweep) => sweep
    ? material('ring-sweep', sweepFS, { params: { uTex: null, uSink: 1, uSweep: 0, uRing: sweep } })
    : material(sparkle ? 'icon-glint' : 'tex', sparkle ? sparkleFS : FS_TEX, { params: { uTex: null, uSink: 1 } });
  const items = new Set();
  const disposeCallbacks = new Set();
  let disposed = false;
  let nextId = 0;
  let onPremiumNotice;
  let frameTime = 0;
  let drawnProfile = metrics().id;
  const motionQuery = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const reducedMotion = () => isReducedMotion?.() ?? motionQuery?.matches ?? false;
  const environmentTexture = getEnvironmentTexture ?? (() => skyMat.getParameter('uSky')?.data);
  const setPartMaterial = (entity, mat) => {
    for (const instance of entity.render.meshInstances) instance.material = mat;
  };
  function partRender(it, entity, geometry, mat, order) {
    ctx.addRender(entity, geometry, mat, order, uiLayer);
    for (const instance of entity.render.meshInstances) it.renders.push({ instance, order });
  }
  function panelRendering(it) {
    const depthTest = !Boolean(it.overlay || it.corner);
    for (const m of it.mats) {
      const changed = m.depthTest !== depthTest || m.depthWrite || m.depthBias !== 0 || m.slopeDepthBias !== 0;
      m.depthTest = depthTest; m.depthWrite = false;
      m.depthBias = 0; m.slopeDepthBias = 0;
      if (changed) m.update();
    }
  }
  const authoredOrder = it => it.order ?? (it.kind === 'panel' || it.kind === 'plate' ? 150 : 160);
  const compareParts = (a, b) => authoredOrder(a) - authoredOrder(b) || a.renderSequence - b.renderSequence;
  // Rendering ownership uses authored coordinates in flat AND XR. Projection/hits
  // still use panelFor below. Nested panels on the same plane belong to their
  // background; a nearer modal panel remains a separate, higher-priority group.
  function renderParent(it) {
    if (it.panel === false) return null;
    const explicit = it.panel ?? (it.removing ? it.renderParent : null);
    if (explicit !== it && explicit?.kind === 'panel' && items.has(explicit)) return explicit;
    const containing = [...items].filter(panel => panel !== it && panel.kind === 'panel'
      && panel.renderSequence < it.renderSequence && panel.removing === it.removing
      && authoredOrder(panel) <= authoredOrder(it)
      && (it.kind !== 'panel' || (authoredOrder(panel) === authoredOrder(it)
        && (panel.depth ?? 1.75) === (it.depth ?? 1.75))) && contains(panel, it))
      .sort((a, b) => area(a) - area(b) || b.renderSequence - a.renderSequence)[0];
    if (containing) return containing;
    const revealed = it.revealPanel;
    return revealed !== it && revealed?.kind === 'panel' && items.has(revealed)
      && authoredOrder(revealed) <= authoredOrder(it) ? revealed : null;
  }
  // Movers and reveal groups edit parts directly, outside set(). Check the live
  // inputs to renderParent and compareParts before rebuilding the whole tree.
  const sortedParts = [];
  function orderUnchanged() {
    if (sortedParts.length !== items.size) return false;
    let i = 0;
    for (const it of items) {
      const last = sortedParts[i++];
      if (last.it !== it || last.kind !== it.kind || last.order !== it.order || last.renderSequence !== it.renderSequence
        || last.x !== it.x || last.y !== it.y || last.w !== it.w || last.h !== it.h || last.depth !== it.depth
        || last.panel !== it.panel || last.removing !== it.removing || last.revealPanel !== it.revealPanel
        || last.renderParent !== it.renderParent || last.rows.length !== it.renders.length) return false;
      for (let j = 0; j < it.renders.length; j++) {
        const row = it.renders[j], saved = last.rows[j];
        if (saved.instance !== row.instance || saved.order !== row.order || saved.drawOrder !== row.instance.drawOrder) return false;
      }
    }
    return true;
  }
  function sortParts() {
    if (orderUnchanged()) return;
    const children = new Map(), roots = [];
    for (const it of items) {
      const owner = renderParent(it);
      it.renderParent = owner;
      if (!owner) roots.push(it);
      else { if (!children.has(owner)) children.set(owner, []); children.get(owner).push(it); }
    }
    let order = 0;
    const seen = new Set();
    const draw = it => {
      if (seen.has(it)) return;
      seen.add(it);
      // Keep each native face/glass pair together (corner glass before ink).
      for (const row of [...it.renders].sort((a, b) => a.order - b.order)) row.instance.drawOrder = order++;
      for (const child of (children.get(it) ?? []).sort(compareParts)) draw(child);
    };
    for (const it of roots.sort(compareParts)) draw(it);
    // An invalid cyclic explicit owner must not drop meshes from the sequence.
    for (const it of [...items].sort(compareParts)) draw(it);
    sortedParts.length = 0;
    for (const it of items) {
      const { kind, order, renderSequence, x, y, w, h, depth, panel, removing, revealPanel, renderParent } = it;
      const rows = it.renders.map(({ instance, order }) => ({ instance, order, drawOrder: instance.drawOrder }));
      sortedParts.push({ it, kind, order, renderSequence, x, y, w, h, depth, panel, removing, revealPanel, renderParent, rows });
    }
  }
  function reskinPart(it) {
    const framed = !!(theme.active && theme.border && it.frameEntity);
    if (framed && !it.frameMat) {
      it.frameMat = material('theme-frame', FRAME, { params: { uSink: 1 } });
      it.framedPlateMat = it.videoTexture ? it.nativePlateMat : material('theme-face', FACE, { params: { uSink: 1 } });
      it.mats.push(it.frameMat);
      if (!it.videoTexture) it.mats.push(it.framedPlateMat);
    }
    it.framed = framed;
    it.plateMat = it.hudMat ?? (it.hasCover ? it.coverMat : framed ? it.framedPlateMat : it.nativePlateMat);
    setPartMaterial(it.plate, it.plateMat);
    if (it.hudMat) {
      it.hudMat.setParameter('uFramed', framed ? 1 : 0);
      it.hudMat.setParameter('uInset', framed && theme.border !== 'white-lacquer' ? 10 : 0);
      it.hudMat.setParameter('uFrameSize', [...it.plateSize]);
    }
    if (it.frameEntity) {
      // Seasonal paint lives on the front cap. Align it with the face, not the slab center.
      const seasonal = framed && (theme.border === 'christmas-lights' || theme.border === 'gold-sparkle');
      it.frameEntity.setLocalPosition(0, 0, seasonal ? -it.frameHalfDepth : 0);
      it.frameEntity.enabled = !framed || theme.border !== 'white-lacquer';
      setPartMaterial(it.frameEntity, framed ? it.frameMat : it.nativeFrameMat);
    }
    if (framed) {
      const size = [...it.plateSize];
      const color = new pc.Color().fromString(themeTokens(palette.name)?.border ?? '#F6F9FC');
      it.frameMat.setParameter('uFrameSize', size);
      it.framedPlateMat.setParameter('uFrameSize', size);
      it.frameMat.setParameter('uColor', [color.r, color.g, color.b]);
      const mode = frameMode(theme.border);
      // Keep the thin stroke and fill coplanar: a raised slab separates them at oblique angles.
      it.framedPlateMat.setParameter('uInset', theme.border === 'white-lacquer' ? 0 : 10);
      it.frameMat.cull = mode === 1 || mode === 2 ? pc.CULLFACE_BACK : pc.CULLFACE_NONE;
      it.frameMat.setParameter('uMode', mode);
      it.frameMat.setParameter('uTime', frameTime);
      it.frameMat.setParameter('uEnv', environmentTexture());
    }
    panelRendering(it);
  }
  disposeCallbacks.add(onThemeChange(() => {
    frameTime = 0;
    for (const it of items) if (it.alive && !it.removing) {
      reskinPart(it);
      it.redraw(); // Includes keep:true bars; content/targets stay in place.
    }
  }));

  const area = it => it.w * (it.h ?? it.w);
  const contains = (outer, inner) => outer !== inner && area(outer) > area(inner)
    && Math.abs(inner.x - outer.x) + inner.w / 2 <= outer.w / 2 + 12
    && Math.abs(inner.y - outer.y) + (inner.h ?? inner.w) / 2 <= (outer.h ?? outer.w) / 2 + 12;
  function panelFor(it) {
    if (it.panel === false) return null; // Non-selecting informational overlays keep their own plane.
    if (it.kind === 'panel') return it; // A modal owns its plane, never the page behind it.
    const explicit = it.panel ?? (it.removing ? it.containingPanel : null) ?? it.revealPanel;
    if (explicit?.kind === 'panel' && explicit.alive) return explicit;
    return [...items].filter(panel => panel.kind === 'panel' && panel.alive && !panel.removing
      && (panel.order ?? 150) <= (it.order ?? 160) && contains(panel, it))
      .sort((a, b) => area(a) - area(b))[0];
  }
  // Siblings share a hinge and camera basis. Only reuse it within this update:
  // worldAt can change between frames, and movers can overwrite base and root.
  function panelBasis(x, y, depth, px, last) {
    if (last && last.x === x && last.y === y && last.depth === depth && last.px === px) return last;
    const origin = ctx.worldAt(x, y, depth);
    const right = ctx.worldAt(x + 1, y, depth), down = ctx.worldAt(x, y + 1, depth);
    const rx = right.x - origin.x, ry = right.y - origin.y, rz = right.z - origin.z;
    const dx = down.x - origin.x, dy = down.y - origin.y, dz = down.z - origin.z;
    // Camera-facing normal, in design-pixel world units. Use the host's camera basis.
    const nx = dy * rz - dz * ry, ny = dz * rx - dx * rz, nz = dx * ry - dy * rx;
    const normalScale = px / (Math.hypot(nx, ny, nz) || 1);
    return { x, y, depth, px, origin, rx, ry, rz, dx, dy, dz, nx, ny, nz, normalScale };
  }
  function placeOnPanel(it, last) {
    const vr = metrics().id === 'vr';
    const panel = vr ? panelFor(it) : null;
    if (!panel && !it.panelProjected) { panelRendering(it); return; }
    const owner = panel ?? it, depth = owner.depth ?? 1.75;
    // Symmetric column sums can be800±1e-13; that is still the front-facing center.
    const yaw = panel && !panel.frontFacing && Math.abs(panel.x - 800) > 1e-9 ? Math.sign(800 - panel.x) * layout().sideYawDegrees : 0;
    // Hinge each side at its inner face edge on the centre's world-depth plane.
    const hinge = yaw ? Math.sign(800 - owner.x) * owner.w / 2 : 0;
    // Bars rotate around their inward edge. Child plates share the same pivot.
    const pitch = panel && !yaw ? panel.pitchDegrees ?? 0 : 0;
    const pivotY = owner.y + Math.sign(pitch) * owner.h / 2;
    const basis = panelBasis(owner.x + hinge, pivotY, depth, ctx.pxAt(depth), last);
    const { px, origin, rx, ry, rz, dx, dy, dz, nx, ny, nz, normalScale } = basis;
    const a = yaw * Math.PI / 180, b = pitch * Math.PI / 180;
    const x = it.x - owner.x - hinge, y = it.y - pivotY;
    const lateral = x * Math.cos(a), vertical = y * Math.cos(b);
    const normal = -(x * Math.sin(a) + y * Math.sin(b)) * normalScale;
    it.base.x = origin.x + lateral * rx + vertical * dx + normal * nx;
    it.base.y = origin.y + lateral * ry + vertical * dy + normal * ny;
    it.base.z = origin.z + lateral * rz + vertical * dz + normal * nz;
    it.px = px; it.panelProjected = Boolean(panel); it.containingPanel = panel;
    it.root.setRotation(ctx.cameraRotation);
    if (pitch || yaw) it.root.rotateLocal(pitch, yaw, 0);
    it.root.setLocalScale(px, px, px);
    // Bubble art normally sits ahead of its ball. In VR all control art shares the panel.
    it.plate.setLocalPosition(0, 0, vr ? 0 : it.kind === 'bubble' ? it.w * 0.05 : 0);
    panelRendering(it);
    return basis;
  }

  // Register geometry and targets now, but let a hidden panel paint on a later update.
  let paintGroup = null;
  function deferInitialPaint(build) {
    const previous = paintGroup;
    paintGroup = Symbol();
    try { return build(); } finally { paintGroup = previous; }
  }

  // With a paint budget, new parts paint a few per update: controls, then panels,
  // then content tiles, each in reading order. Until painted a part is not rendered
  // or selectable.
  // WHY: controls are exempt from the budget. They are small, and a slow device
  // painting one part per update left tabs unselectable behind every tile above
  // them. Painting them on the next update is preferred to a live target with no
  // art, which could be selected unseen. Content tiles (readPlaylist) stay budgeted.
  let paintBudget = null;
  const isControl = it => Boolean(it.onSelect) && !it.readPlaylist;
  const paintRank = it => isControl(it) ? 0 : it.kind === 'panel' ? 1 : 2;
  const readingOrder = (a, b) => paintRank(a) - paintRank(b)
    || (a.y - (a.h ?? a.w) / 2) - (b.y - (b.h ?? b.w) / 2) || (a.x - a.w / 2) - (b.x - b.w / 2);
  function paintQueued() {
    const queue = [...items].filter(it => it.queued && !it.removing && !it.hidden).sort(readingOrder);
    const start = performance.now();
    let pixels = 0;
    for (let n = 0; n < queue.length; n++) {
      const it = queue[n], [w, h] = it.plateSize, budgeted = n > 0 && !isControl(it);
      // Always at least one, so the queue drains on any device.
      if (budgeted && (n >= (paintBudget?.parts ?? Infinity) || performance.now() - start >= (paintBudget?.ms ?? Infinity))) break;
      // Uploads land after this loop, so the time budget cannot see them: cap backing pixels too.
      pixels += w * h * (it.canvasScale ?? (it.kind === 'panel' || it.kind === 'plate' ? 2 : 3)) ** 2;
      if (budgeted && pixels > (paintBudget?.pixels ?? Infinity)) break;
      it.queued = false; it.redraw();
    }
  }

  // Bulk builders sort once, after the last add.
  let batching = false;
  function batch(build) {
    const previous = batching;
    batching = true;
    try { return build(); } finally { batching = previous; if (!batching) sortParts(); }
  }

  /**
   * Add one part on the design frame. Custom draw callbacks receive its canvas dimensions.
   * @param {object} o
   * @param {'panel'|'pill'|'bubble'|'ring'|'plate'} o.kind
   * @param {number} o.x Centre on the 1600x1000 design frame, in px.
   * @param {number} o.y
   * @param {number} o.w A bubble uses w as its diameter.
   * @param {number} [o.h]
   * @param {(g: CanvasRenderingContext2D, w: number, h: number, it: object) => void} [o.draw]
   * @param {string} [o.label]
   * @param {string} [o.sub]
   * @param {string} [o.icon]
   * @param {(it: object) => void} [o.onSelect] Makes the part a target.
   * @param {boolean} [o.locked] Explicit activation sends a Premium notice instead of selecting.
   * @param {boolean} [o.lockPaint] false: the part's own draw paints its badges instead of the default crown.
   * @param {boolean} [o.shaded] Darken the face as a locked part does, without the Premium guard.
   * @param {boolean} [o.corner] Prominent white pill action.
   * @param {boolean} [o.overlay] Foreground UI ignores world depth, including future reskins.
   * @param {number} [o.pitchDegrees] VR panel pitch at the inward edge; positive for headers, negative for footers.
   * @param {boolean} [o.frontFacing] Keep this panel and its children on the camera-facing plane, for example a footer popover.
   * @param {boolean} [o.accent]
   * @param {number} [o.depth] Metres from the eye, default 1.75.
   * @param {object} [o.panel] Explicit containing panel (including controls outside its bounds).
   * @param {string} [o.name] Stable target name.
   * @param {number} [o.order]
   * @param {number} [o.canvasScale]
   * @param {boolean} [o.noMat]
   * @param {boolean} [o.live] Frequently repainted art: reuse one texture without mipmaps.
   * @param {boolean} [o.reuseTexture] Frequently repainted plate: reuse one canvas and texture, keeping mipmaps.
   * @param {boolean} [o.keep]
   * @param {boolean} [o.hidden]
   * @param {boolean} [o.cropInShader] Bare scrolling plate: movingPart crops and fades it without repainting.
   * @param {boolean} [o.paintOnShow] Skip the initial paint; the caller redraws before the part is first shown.
   * @param {Array<{x:number,y:number,w:number,h:number}>|{x:number,y:number,w:number,h:number}} [o.scrollViewports] Live design-frame crop for the complete painted face.
   */
  function add(o) {
    if (disposed) throw new Error('Cannot add parts to a disposed menu kit');
    // Native mesh geometry is the hit region; leave informational parts unchanged.
    if (o.onSelect) o = { ...o, w: Math.max(metrics().TARGET_MIN, o.w), h: Math.max(metrics().TARGET_MIN, o.h ?? o.w) };
    const it = { ...o, renderSequence: nextId, key: o.name ?? null, id: `${o.name ?? 'ml-' + o.kind}#${nextId++}`, show: 0, want: 1, hoverAmt: 0, armSm: 0, flash: 0, mats: [], glassMats: [], renders: [], texs: [], alive: true };
    const depth = o.depth ?? 1.75, px = ctx.pxAt(depth);
    // Existing movers and camera fitting must use the actual rendered plane.
    it.depth = depth;
    it.px = px;
    const root = new pc.Entity(it.id); (o.worldParent ?? menu.app.root).addChild(root);
    it.root = root;
    if (!o.worldParent) {
      it.base = ctx.worldAt(o.x, o.y, depth);
      root.setPosition(it.base); root.setRotation(ctx.cameraRotation); root.setLocalScale(px, px, px);
    }
    const inner = new pc.Entity('inner'); root.addChild(inner); it.inner = inner;
    const order = o.order ?? (o.kind === 'panel' || o.kind === 'plate' ? 150 : 160);
    const w = o.w, h = o.h ?? o.w;
    it.canvasSize = [w, h];
    const plateW = o.kind === 'bubble' ? w * 0.86 : o.kind === 'ring' ? w * 0.7 : w;
    const plateH = o.kind === 'bubble' ? w * 0.86 : o.kind === 'ring' ? w * 0.7 : h;
    it.plateSize = [plateW, plateH];
    const plate = new pc.Entity('plate'); inner.addChild(plate);
    it.plateMat = o.videoTexture ? material('video-face', VIDEO_PANEL_FS, { params: {
      uVideo: o.videoTexture, uFrameSize: it.plateSize, uInset: 0, uContentRadius: VIDEO_PANEL.contentRadius, uSink: 1,
    } }) : texMat(o.sparkle, o.sweep);
    it.nativePlateMat = it.plateMat; it.mats.push(it.plateMat);
    // A merged HUD face draws after its glass, where the separate ink plate drew.
    partRender(it, plate, ctx.quad, it.plateMat, o.corner || o.hudInk ? order + 2 : order);
    if (o.hudInk) { it.hudMat = material('hud-face', HUD_FACE, { params: { uSink: 1, uBackAlpha: 1, uHasCover: 0, uHasBand: 0 } }); it.mats.push(it.hudMat); }
    plate.setLocalScale(plateW, plateH, 1); it.plate = plate;
    if (o.kind === 'panel' || o.kind === 'pill') {
      const pad = o.kind === 'panel' ? PANEL_FRAME_OUTSET : 6, r = o.kind === 'panel' ? 12 : Math.min((h + 2 * pad) / 2, (w + 2 * pad) / 2), hz = o.kind === 'panel' ? 12 : r;
      const gm = glass(o.kind === 'panel' ? 0.05 : 0.06, 1); it.glassMats.push(gm); it.mats.push(gm);
      const slab = new pc.Entity('slab'); inner.addChild(slab);
      if (o.kind === 'panel') { it.frameEntity = slab; it.frameHalfDepth = hz; it.nativeFrameMat = gm; }
      partRender(it, slab, box(w / 2 + pad, h / 2 + pad, hz, r, o.kind === 'panel'), gm, order + 1);
      plate.setLocalPosition(0, 0, 0);
    } else if (o.kind === 'bubble') {
      const gm = glass(0.07, 1); it.glassMats.push(gm); it.mats.push(gm);
      const ball = new pc.Entity('ball'); inner.addChild(ball);
      partRender(it, ball, SPHERE, gm, order + 1); ball.setLocalScale(w / 2, w / 2, w / 2);
      plate.setLocalPosition(0, 0, w * 0.05);
    } else if (o.kind === 'ring') {
      const R = w / 2, tube = w * 0.068, gm = glass(0.45, 0, { uTube: tube });
      it.glassMats.push(gm); it.mats.push(gm);
      const ring = new pc.Entity('ring'); inner.addChild(ring);
      ring.setLocalEulerAngles(0, 14, 0);
      partRender(it, ring, torus(R - tube, tube), gm, order + 1);
    }
    it.toggleSlots = [];
    // Fever HUD fades and animated mode icons repaint every frame. Reuse the
    // surfaces like live art, but keep mipmaps and the initial paint budget.
    const reuseSurface = o.live || o.reuseTexture;
    // Looping art: paint and upload each frame once, then only swap textures.
    // An ordinary redraw (theme or profile change) discards the stored frames.
    const frames = new Map();
    const dropFrames = () => { for (const tex of frames.values()) if (tex !== it.tex) tex.destroy(); frames.clear(); };
    it.showFrame = (key) => {
      if (!frames.has(key)) {
        const [pw, ph] = it.plateSize, previousBox = TEXT_BOX.current;
        TEXT_BOX.current = { name: it.key ?? it.id, w: pw, h: ph, metrics: metrics(), reducedMotion };
        try { frames.set(key, ctx.texture(makeCanvas(pw, ph, g => drawContent(g, pw, ph, it), o.canvasScale ?? 2), { mips: false })); }
        finally { TEXT_BOX.current = previousBox; }
      }
      it.nativePlateMat.setParameter('uTex', frames.get(key));
    };
    it.dropFrames = dropFrames;
    // A HUD face band: o.hudBand = { rect() -> [top, height] | null, draw(g, W, H, it) }.
    // It paints at the card's scale and full width, so its texels match the card's.
    const paintBand = () => {
      const rect = o.hudBand.rect(), m = it.hudMat;
      if (!rect) { m.setParameter('uHasBand', 0); return; }
      const [pw] = it.plateSize, [top, h] = rect, previousBox = TEXT_BOX.current;
      TEXT_BOX.current = { name: it.key ?? it.id, w: pw, h, metrics: metrics(), reducedMotion };
      let c;
      try { c = makeCanvas(pw, h, g => o.hudBand.draw(g, pw, h, it), o.canvasScale ?? (o.kind === 'panel' || o.kind === 'plate' ? 2 : 3), it.bandCanvas ?? null); }
      finally { TEXT_BOX.current = previousBox; }
      it.bandCanvas = c;
      const prior = it.bandTex;
      if (prior?.setSource && prior.width === c.width && prior.height === c.height) prior.setSource(c);
      else { it.bandTex = ctx.texture(c, { mips: !o.live }); prior?.destroy(); }
      m.setParameter('uBand', it.bandTex); m.setParameter('uBandY', [top, h]); m.setParameter('uHasBand', 1);
    };
    // Repaint only the band. A queued or unpainted face paints it with its first redraw.
    it.redrawBand = () => { if (o.hudBand && !it.queued && it.inkTex) paintBand(); };
    it.redraw = (draw = it.draw, inkOnly = false) => {
      it.draw = draw;
      // The queue paints it later with whatever is current then.
      if (it.queued) return;
      const [pw, ph] = it.plateSize;
      it.textBounds = [];
      const previousBox = TEXT_BOX.current;
      const drawBox = { name: it.key ?? it.id, w: pw, h: ph, metrics: metrics(), round: o.kind === 'bubble' || o.kind === 'ring',
        toggleSlots: it.toggleSlots, toggleIndex: 0, reducedMotion };
      TEXT_BOX.current = drawBox;
      if (globalThis.__mlOverflow) globalThis.__mlOverflow = globalThis.__mlOverflow.filter((r) => r.part !== (it.key ?? it.id));
      let c, ink, hudCover = null;
      // A merged HUD face keeps its dimmed backing and its ink on separate textures.
      const backing = !(inkOnly && it.hudInk && it.tex);
      const scale = o.canvasScale ?? (o.kind === 'panel' || o.kind === 'plate' ? 2 : 3);
      try {
        if (!backing) c = it.canvas;
        else c = makeCanvas(pw, ph, (g) => {
          const viewports = Array.isArray(it.scrollViewports) ? it.scrollViewports : it.scrollViewports ? [it.scrollViewports] : [];
          const cropped = viewports.length > 0 && !it.shaderCrop;
          if (cropped) {
            // Custom drawing restores its clip before common badges, frames and hold strokes.
            g.save(); g.beginPath();
            for (const v of viewports) g.rect(v.x - (it.x - pw / 2), v.y - (it.y - ph / 2), v.w, v.h);
            g.clip();
          }
          try {
            drawContent(g, pw, ph, it);
            // shaded darkens like a lock without the Premium activation guard.
            if (it.locked || it.shaded) {
              g.save(); g.globalCompositeOperation = 'source-atop';
              g.fillStyle = 'rgba(0,20,35,0.28)'; g.fillRect(0, 0, pw, ph); g.restore();
            }
            if (it.framed) paintFrame(g, pw, ph, theme.border, themeTokens(palette.name)?.border);
            if (it.holdProgress > 0) {
              // Shared webcam fill-stroke, including noMat plates with no glass shell.
              g.save(); g.strokeStyle = palette.highlight; g.lineWidth = strokeWidth(3, metrics());
              const inset = g.lineWidth / 2 + 2;
              if (o.kind === 'bubble' || o.kind === 'ring') {
                g.beginPath(); g.arc(pw / 2, ph / 2, Math.min(pw, ph) / 2 - inset, -Math.PI / 2, -Math.PI / 2 + it.holdProgress * Math.PI * 2);
              } else {
                const width = pw - inset * 2, height = ph - inset * 2, radius = Math.min(o.kind === 'pill' ? height / 2 : 24, width / 2, height / 2);
                const perimeter = 2 * (width + height - 4 * radius) + 2 * Math.PI * radius;
                g.setLineDash([perimeter * it.holdProgress, perimeter]);
                rr(g, inset, inset, width, height, radius);
              }
              g.stroke(); g.restore();
            }
          } finally { if (cropped) g.restore(); }
        }, scale, reuseSurface ? it.canvas : null);
        if (it.hudInk) {
          ink = makeCanvas(pw, ph, g => it.hudInk(g, pw, ph, it), scale, reuseSurface ? it.inkCanvas : null);
          hudCover = drawBox.cover ?? null; drawBox.cover = null; drawBox.inkBands = null;
        }
      } finally {
        it.toggleSlots.length = drawBox.toggleIndex;
        TEXT_BOX.current = previousBox;
      }
      if (drawBox.inkBands && !it.framed && !it.locked && !it.shaded && !(it.holdProgress > 0)) {
        c = packCoverInk(c, drawBox.cover, drawBox.inkBands);
      }
      const old = it.tex;
      it.canvas = c;
      if (!backing) { /* Unchanged backing: upload only the ink below. */ }
      else if (reuseSurface && old?.setSource && old.width === c.width && old.height === c.height) old.setSource(c);
      else it.tex = ctx.texture(c, { mips: !o.live });
      if (ink) {
        const prior = it.inkTex;
        it.inkCanvas = ink;
        if (reuseSurface && prior?.setSource && prior.width === ink.width && prior.height === ink.height) prior.setSource(ink);
        else { it.inkTex = ctx.texture(ink, { mips: !o.live }); prior?.destroy(); }
        const m = it.hudMat;
        m.setParameter('uTex', it.tex); m.setParameter('uInk', it.inkTex);
        m.setParameter('uHasCover', hudCover ? 1 : 0);
        // The sampler always needs a texture; without art it is never read.
        m.setParameter('uCover', hudCover?.uCover ?? it.inkTex);
        m.setParameter('uBand', it.bandTex ?? it.inkTex);
        if (hudCover) for (const key of ['uRect', 'uRadius', 'uArtBottom', 'uMaskExtension', 'uSize', 'uCrop']) m.setParameter(key, hudCover[key]);
        // The ink paint just placed the band, so paint it after.
        if (o.hudBand) paintBand();
      }
      it.pendingPaint = null;
      // Keep the ordinary material for image fallback. Only a GPU cover needs
      // the second sampler; the host retains ownership across redraw/removal.
      if (drawBox.cover) {
        if (!it.coverMat) {
          it.coverMat = material('cover', COVER_FACE, { params: { uSink: 1 } });
          it.mats.push(it.coverMat);
        }
        for (const [key, value] of Object.entries(drawBox.cover)) it.coverMat.setParameter(key, value);
        if (it.crop) applyCrop(it);
        it.coverMat.setParameter('uTex', it.tex);
      } else if (it.coverMat) {
        it.coverMat.setParameter('uCover', null);
        it.coverMat.setParameter('uTex', null);
      }
      if (!!it.hasCover !== !!drawBox.cover) {
        it.hasCover = !!drawBox.cover;
        reskinPart(it);
      }
      it.nativePlateMat.setParameter('uTex', it.tex);
      it.framedPlateMat?.setParameter('uTex', it.tex);
      it.frameMat?.setParameter('uFace', it.tex);
      if (old && old !== it.tex) old.destroy();
      if (frames.size) dropFrames();
    };
    // Logical eligibility and temporary modal ownership share this native handle.
    it.nativeTargetMutes = 0;
    let ownedTargetDisabled;
    it.syncTargetDisabled = (explicit = false) => {
      if (!it.target) return;
      const disabled = Boolean(disposed || it.disabled || it.hidden || it.renderMuted || it.removing || !it.alive || it.nativeTargetMutes);
      // Clear a finished owner mute (e.g. hidden), but not an unchanged external mute.
      if (explicit || disabled || disabled !== ownedTargetDisabled) it.target.disabled = disabled;
      ownedTargetDisabled = disabled;
      if (it.target.disabled) { it.target.hover = false; it.target.arm = 0; }
    };
    it.set = (patch) => {
      Object.assign(it, patch);
      // Native picking must exclude disabled artwork before hover arbitration.
      // Only explicit state changes write the handle; frames/redraws must not
      // undo independent host or modal target mutes.
      if (Object.prototype.hasOwnProperty.call(patch, 'disabled')) it.syncTargetDisabled(true);
      panelRendering(it); it.redraw(); sortParts();
    };
    // Bare scrolling plates may crop in the shader; anything with a mat or frame keeps canvas crop.
    if (o.cropInShader && o.kind === 'plate' && o.noMat && !o.sparkle && !o.sweep && !o.videoTexture) it.setCrop = (clip, fade) => {
      if (!it.shaderCrop) {
        it.shaderCrop = true;
        const m = material('tex-crop', cropFS, { params: { uTex: it.tex ?? null, uSink: 1, uSize: it.plateSize } });
        it.mats.splice(it.mats.indexOf(it.nativePlateMat), 1, m);
        it.nativePlateMat.destroy();
        it.nativePlateMat = m; it.crop = { clip, fade };
        reskinPart(it);
      }
      it.crop = { clip, fade }; applyCrop(it);
    };
    reskinPart(it);
    if (o.worldParent) {
      // The gameplay owner positions, fades and releases this part outside menu layout.
      it.redraw();
      return it;
    }
    // Parts born hidden (tooltips, hover cards) show from their own update: keep painting those on add.
    it.budgeted = Boolean(paintBudget && !o.live && !o.hidden);
    if (it.budgeted) it.queued = true;
    else if (paintGroup) it.pendingPaint = paintGroup;
    else if (!o.paintOnShow) it.redraw();
    root.enabled = false;
    if (o.onSelect) {
      it.target = menu.addTarget(it.id, root, {
        onSelect: (input) => {
          if (disposed || !it.alive || it.show < 0.9 || it.want < 1 || it.disabled || it.target?.disabled || it.selectionDisabled || it.hidden || it.removing) return;
          // The host owns hit testing and activation. Never synthesize a click here.
          // Native mouse holds and camera wrists both emit dwell; only tracked wrists are webcam input.
          const origin = input === 'click' ? 'pointer' : input === 'ray' ? 'xr' : input === 'dwell' && menu.hands.tracking === true ? 'webcam' : input;
          if (origin === 'webcam' && !webcam()) return;
          if (it.locked) {
            if (origin === 'pointer' || origin === 'xr') onPremiumNotice?.('Part of AeroBeat Premium');
            return;
          }
          if (origin === 'webcam' && webcam()) it.inner.setLocalScale(1.06, 1.06, 1);
          it.flash = 1; o.onSelect(it, input);
        },
      });
      // Hosts may expose a setter-backed handle rather than the registration.
      it.syncTargetDisabled();
    }
    items.add(it); placeOnPanel(it); if (!batching) sortParts(); return it;
  }

  disposeCallbacks.add(bindVideoPanel(menu.app, (parent, layer, videoTexture, size = VIDEO_PANEL) => {
    const it = add({ name: 'aero-song-video', kind: 'panel', worldParent: parent, videoTexture,
      w: size.width, h: size.height, noMat: true,
      draw: (g, w, h) => fillPanel(g, w, h) });
    for (const entity of [it.plate, it.frameEntity]) entity.render.layers = [layer];
    const unsubscribe = onThemeChange(() => {
      it.nativePlateMat.setParameter('uInset', 0);
      reskinPart(it);
      it.redraw();
    });
    const release = () => { unsubscribe(); disposeCallbacks.delete(release); destroy(it); };
    disposeCallbacks.add(release);
    return { root: it.root, material: it.nativePlateMat, destroy: release,
      update(alpha) {
        for (const m of it.mats) m.setParameter('uAlpha', alpha);
        if (it.framed) {
          it.frameMat.setParameter('uTime', frameTime);
          it.frameMat.setParameter('uEnv', environmentTexture());
        }
      } };
  }));

  /** Default white mat, icon, label and sub-line, plus a crown if locked. */
  function drawContent(g, w, h, it) {
    const { TEXT_MIN, BODY } = metrics();
    const k = it.kind;
    if (k === 'bubble' || k === 'ring') {
      const r = w / 2;
      if (k === 'ring' || it.label || it.icon || it.draw) {
        g.beginPath(); g.arc(r, r, r - 1.5, 0, Math.PI * 2); g.fillStyle = it.accent ? C.sun : C.cloud; g.fill();
        g.lineWidth = strokeWidth(1.6, TEXT_BOX.current?.metrics); g.strokeStyle = 'rgba(11,69,102,0.55)'; g.beginPath(); g.arc(r, r, r - 2, 0, Math.PI * 2); g.stroke();
      }
      if (it.draw) it.draw(g, w, h, it);
      else {
        const hasIcon = Boolean(it.icon);
        if (hasIcon) glyph(g, it.icon, r, it.label ? r - w * 0.12 : r, w * 0.16);
        if (it.label && !hasIcon && [...it.label].length <= 2) T(g, it.label, r, r + w * 0.17, { size: Math.max(TEXT_MIN, Math.round(w * 0.46)), align: 'center' });
        else if (it.label) {
          const size = Math.max(TEXT_MIN, Math.round(w * 0.15)), subSize = Math.max(TEXT_MIN, Math.round(w * 0.11));
          const pitch = Math.max(w * 0.16, size * 1.2, subSize * 1.2);
          const lines = wrapLines(g, it.label, w * 0.76, { size, weight: 700 }).slice(0, 2);
          const y0 = hasIcon ? r + w * 0.2 : r + size * 0.36 - (lines.length - 1 + (it.sub ? 1 : 0)) * pitch / 2;
          lines.forEach((l, i) => T(g, l, r, y0 + i * pitch, { size, align: 'center', max: w * 0.8 }));
          if (it.sub) T(g, it.sub, r, y0 + lines.length * pitch, { size: subSize, weight: 400, align: 'center', color: SOFT, max: w * 0.74 });
        }
      }
      if (it.locked) crownBadge(g, w * 0.78, h / 2, w * 0.12);
      return;
    }
    const r = k === 'pill' ? h / 2 : 26;
    if (!it.noMat) {
      rr(g, 2, 2, w - 4, h - 4, r); g.fillStyle = it.accent && !it.corner ? C.sun : C.cloud; g.fill();
      g.lineWidth = strokeWidth(1.6, TEXT_BOX.current?.metrics); g.strokeStyle = 'rgba(11,69,102,0.55)'; rr(g, 2.5, 2.5, w - 5, h - 5, r); g.stroke();
    }
    if (it.draw) it.draw(g, w, h, it);
    else if (k === 'pill' && it.corner) {
      const size = it.size ?? Math.max(TEXT_MIN, Math.round(Math.min(40, h * 0.32)));
      const subSize = Math.max(TEXT_MIN, Math.round(size * 0.58));
      const cy = it.sub ? h / 2 - subSize * 0.65 : h / 2;
      g.font = `700 ${size}px ${FONT}`;
      const tw = g.measureText(it.label ?? '').width;
      if (it.icon) glyph(g, it.icon, w / 2 - tw / 2 - size * 0.36 - 12, cy, size * 0.36);
      const centered = (role) => it.label === 'Back' ? {
        inkCenter: true, onBounds: (bounds) => it.textBounds.push({ role, ...bounds }),
      } : {};
      T(g, it.label ?? '', w / 2, cy + size * 0.36, { size, align: 'center', max: w - 32, ...centered('label') });
      if (it.sub) T(g, it.sub, w / 2, cy + size * 0.36 + subSize * 1.35,
        { size: subSize, weight: 400, align: 'center', color: SOFT, max: w - 32, ...centered('subtitle') });
    } else if (k === 'pill') {
      const size = it.size ?? Math.max(TEXT_MIN, Math.round(Math.min(BODY, h * 0.36)));
      g.font = `700 ${size}px ${FONT}`;
      const tw = it.label ? g.measureText(it.label).width : 0, iw = it.icon ? size * 1.1 : 0, gap = it.icon && it.label ? 12 : 0;
      const subSize = Math.max(TEXT_MIN, Math.round(size * 0.62)), pitch = Math.max(size * 0.89, subSize * 1.2);
      const x0 = (w - tw - iw - gap) / 2, cy = it.sub ? h / 2 - pitch / 2 : h / 2;
      if (it.icon) glyph(g, it.icon, x0 + iw / 2, cy, size * 0.42);
      if (it.label) T(g, it.label, x0 + iw + gap, cy + size * 0.36, { size });
      if (it.sub) T(g, it.sub, w / 2, cy + size * 0.36 + pitch, { size: subSize, weight: 400, align: 'center', color: SOFT, max: w - 24 });
    }
    if (it.locked && it.lockPaint !== false) {
      const { cx, cy, r } = lockBadgeLayout(w, h, metrics());
      crownBadge(g, cx, it.lockBadgeY ?? cy, r);
    }
  }

  function applyCrop(it) {
    for (const m of [it.nativePlateMat, it.coverMat]) if (m) {
      m.setParameter('uClip', it.crop.clip); m.setParameter('uFade', it.crop.fade);
    }
  }

  function remove(it) {
    it.want = 0; it.removing = true; it.syncTargetDisabled();
    if (it.revealPanel === it) for (const member of items) {
      if (member !== it && member.revealPanel === it) remove(member);
    }
  }
  function destroy(it) {
    if (!it.alive) return;
    it.alive = false; items.delete(it);
    it.toggleSlots.length = 0;
    it.root.destroy(); it.dropFrames(); it.tex?.destroy(); it.inkTex?.destroy(); it.bandTex?.destroy();
    for (const m of it.mats) m.destroy();
    if (it.target) {
      if (menu.removeTarget) menu.removeTarget(it.id);
      else { const h = menu.hands.targets.find((t) => t.name === it.id); if (h) { h.disabled = true; menu.hands.targets.splice(menu.hands.targets.indexOf(h), 1); } }
    }
  }

  // Only a change in rendered eligibility may release a native mute. A normal
  // visible frame must not overwrite an independent host mute.
  let inputParts = null;
  function setRendered(it, visible) {
    if (it.toastMuted || (it.queued && !it.tex)) visible = false;
    // Keep the page rendered under the menu. Mute picking and scroll on late arrivals too.
    it.root.enabled = visible && !it.hidden;
    it.menuMasked = inputParts !== null && !inputParts.has(it);
    if (it.menuMasked) visible = false;
    if (!it.target || Boolean(it.renderMuted) === !visible) return;
    it.renderMuted = !visible;
    it.syncTargetDisabled();
  }

  const tmp = new pc.Vec3();
  /** Per frame: group reveal, hover lift, hold band and flash. */
  function update(dt) {
    if (drawnProfile !== metrics().id) {
      drawnProfile = metrics().id;
      for (const it of items) if (it.alive && !it.removing) it.redraw();
    }
    if (frameMode(theme.border) > 0 && !isMotionPaused() && !(isReducedMotion?.() ?? motionQuery?.matches ?? false)) frameTime += dt;
    const env = theme.border ? environmentTexture() : null;
    for (const it of items) if (it.revealPanel === it) {
      let step = dt;
      if (it.want > it.show && it.revealDelay > 0) {
        it.revealDelay -= dt;
        if (it.revealDelay > 0) continue;
        step = -it.revealDelay; it.revealDelay = 0;
      }
      it.show = it.want > it.show ? Math.min(it.want, it.show + step / 0.375) : Math.max(it.want, it.show - dt / 0.32);
    }
    paintQueued();
    let painting, lastBasis;
    for (const it of [...items]) {
      const owner = it.revealPanel;
      if (owner && it !== owner) it.show = it.removing && !owner.removing ? 0 : owner.show;
      else if (!owner) it.show = it.want;
      if (it.removing && it.show <= 0) { destroy(it); continue; }
      // Paint one hidden group per update, but never delay a visible part.
      if (it.pendingPaint && !it.removing) {
        painting ??= it.pendingPaint;
        if (painting === it.pendingPaint || it.show > 0.001) it.redraw();
      }
      setRendered(it, it.show > 0.001);
      if (!it.root.enabled) continue;
      if (it.sparkle) {
        if (!reducedMotion() && !isMotionPaused()) it.glintTime = ((it.glintTime ?? 0) + dt) % 3;
        const pulse = reducedMotion() ? 0.65 : 0.5 + 0.5 * Math.cos((it.glintTime ?? 0) * 2 * Math.PI / 3);
        it.nativePlateMat.setParameter('uPulse', pulse);
      }
      const t = it.target;
      if (t && it.show < 0.99 && t.hover) t.blocked = true;
      const hover = t && t.hover && t.live && !it.disabled ? 1 : 0;
      it.hoverAmt = approach(it.hoverAmt, hover, dt, 10);
      const hold = webcam() && t && t.live && !t.blocked && !t.disabled && !it.disabled && it.want === 1 && it.show >= 0.99
        ? clamp01(Number.isFinite(t.arm) ? t.arm : 0) : 0;
      it.armSm = approach(it.armSm, hold, dt, 12);
      let repaint = false;
      for (const slot of it.toggleSlots) {
        if (slot.value === slot.target) continue;
        const before = slot.value;
        if (reducedMotion()) { slot.value = slot.target; slot.elapsed = 0.2; }
        else if (!isMotionPaused()) {
          slot.elapsed = Math.min(0.2, slot.elapsed + Math.max(0, dt));
          const p = slot.elapsed / 0.2;
          slot.value = p >= 1 ? slot.target : slot.from + (slot.target - slot.from) * p * p * (3 - 2 * p);
        }
        if (slot.value !== before) repaint = true;
      }
      // The HUD's pause gesture shares the pointer hold border without arming a target.
      const holdProgress = Math.round(Math.max(hold, it.gestureHold ?? 0) * 100) / 100;
      if ((it.holdProgress ?? 0) !== holdProgress) { it.holdProgress = holdProgress; repaint = true; }
      if (repaint) it.redraw();
      const bump = 1 + 0.06 * clamp01((hold - 0.8) / 0.2);
      it.inner.setLocalScale(bump, bump, 1);
      it.flash = Math.max(0, it.flash - dt * 2.5);
      const s = it.want >= it.show ? easeOutBack(it.show) : it.show;
      lastBasis = placeOnPanel(it, lastBasis);
      // In XR the native target root and ink stay on the owner's plane, even while hovered.
      const lift = metrics().id === 'vr' ? 0 : (s - 1) * 90 + it.hoverAmt * 8 + it.armSm * 14;
      tmp.copy(it.base); it.root.setPosition(tmp.x, tmp.y + lift * it.px, tmp.z);
      const revealAlpha = clamp01(it.show * 1.4) * (it.disabled ? 0.45 : 1);
      const alpha = revealAlpha * (it.fade ?? 1);
      for (const m of it.mats) m.setParameter('uAlpha', m === it.hudMat ? revealAlpha : alpha);
      it.hudMat?.setParameter('uBackAlpha', it.fade ?? 1);
      if (it.framed) {
        it.frameMat.setParameter('uTime', frameTime);
        it.frameMat.setParameter('uEnv', env);
      }
      for (const m of it.glassMats) {
        m.setParameter('uTint', it.locked ? [0.48, 0.55, 0.6] : [1, 1, 1]);
        m.setParameter('uHover', it.hoverAmt); if (!it.manualProg) m.setParameter('uProg', it.accent ? Math.max(it.armSm, 1) : it.armSm);
        m.setParameter('uFlash', it.flash);
      }
    }
    sortParts();
  }
  const updateHandler = (dt) => update(Math.min(0.1, dt));
  menu.app.on('update', updateHandler);

  /** Live Back ink bounds, in local canvas and camera render-target px. */
  function textBounds() {
    const rows = [];
    for (const it of items) {
      if (!it.corner || it.label !== 'Back' || !it.alive || it.removing || it.hidden || it.show < 0.99 || it.want < 1) continue;
      const [w, h] = it.plateSize;
      const bubble = ctx.camera.camera.worldToScreen(it.root.getPosition());
      const matrix = it.plate.getWorldTransform();
      for (const b of it.textBounds ?? []) {
        const points = [[b.left, b.top], [b.right, b.top], [b.left, b.bottom], [b.right, b.bottom]].map(([x, y]) =>
          ctx.camera.camera.worldToScreen(matrix.transformPoint(new pc.Vec3(x / w - 0.5, 0.5 - y / h, 0))));
        const left = Math.min(...points.map((p) => p.x)), right = Math.max(...points.map((p) => p.x));
        rows.push({ part: it.key ?? it.id, id: it.id, role: b.role, text: b.text,
          local: { left: b.left, right: b.right, top: b.top, bottom: b.bottom,
            centerX: (b.left + b.right) / 2, bubbleCenterX: w / 2, deltaX: (b.left + b.right - w) / 2 },
          projected: { left, right, top: Math.min(...points.map((p) => p.y)), bottom: Math.max(...points.map((p) => p.y)),
            centerX: (left + right) / 2, bubbleCenterX: bubble.x, deltaX: (left + right) / 2 - bubble.x } });
      }
    }
    return rows;
  }
  globalThis.__mlTextBounds = textBounds;

  return {
    ctx, pc, menu, uiLayer, add, batch, deferInitialPaint, remove, items, textBounds,
    limitInputTo(parts) {
      inputParts = parts ? new Set(parts) : null;
      for (const it of items) setRendered(it, it.show > 0.001 && !it.removing);
    },
    get profile() { return metrics().id; },
    /** `{ ms, parts, pixels }` caps first paints of non-controls per update for parts added afterwards; null paints on add. */
    set paintBudget(value) { paintBudget = value; },
    get paintBudget() { return paintBudget; },
    /** Shared presenters use the same host motion policy as native kit art. */
    get motionPaused() { return Boolean(isMotionPaused()); },
    get reducedMotion() { return Boolean(reducedMotion()); },
    get metrics() { return metrics(); },
    get layout() { return layout(); },
    set onPremiumNotice(fn) { onPremiumNotice = fn; },
    /** Register cleanup for kit-owned helpers, such as hover tooltips. */
    onDispose(fn) { if (disposed) fn(); else disposeCallbacks.add(fn); return () => disposeCallbacks.delete(fn); },
    /** Detach updates and destroy this kit's entities, textures, materials and meshes. */
    dispose() {
      if (disposed) return;
      disposed = true;
      menu.app.off('update', updateHandler);
      for (const fn of disposeCallbacks) fn();
      disposeCallbacks.clear();
      onPremiumNotice = undefined;
      for (const it of [...items]) destroy(it);
      sortedParts.length = 0;
      camera.layers = camera.layers.filter(id => id !== uiLayer.id);
      layers.remove(uiLayer);
      ctx.quad.decRefCount(); // Borrowed runtime geometry is not ours to destroy.
      for (const mesh of new Set([SPHERE, ...boxCache.values(), ...torusCache.values()])) {
        mesh.decRefCount(); if (mesh.refCount < 1) mesh.destroy();
      }
      boxCache.clear(); torusCache.clear();
      if (globalThis.__mlTextBounds === textBounds) delete globalThis.__mlTextBounds;
    },
    /** Remove every item except those flagged keep. */
    clear(filter = () => true) { for (const it of items) if (!it.keep && filter(it)) remove(it); },
    /** Reveal outer panels, carrying their complete content with them. */
    reveal(list, { delay = 0.12, stagger = 0.04 } = {}) {
      const parts = [...new Set(list)].filter(it => it?.alive && !it.removing);
      if (!parts.length) return;
      const panels = parts.filter(it => it.kind === 'panel');
      const owners = panels.filter(it => !panels.some(outer => contains(outer, it)));
      if (!owners.length) owners.push(parts[0]);
      const distance = (panel, it) => Math.hypot(
        Math.max(0, Math.abs(it.x - panel.x) - panel.w / 2),
        Math.max(0, Math.abs(it.y - panel.y) - (panel.h ?? panel.w) / 2));
      for (const it of parts) {
        const containing = owners.filter(panel => panel === it || contains(panel, it));
        it.revealPanel = (containing.length ? containing.sort((a, b) => area(a) - area(b))
          : [...owners].sort((a, b) => distance(a, it) - distance(b, it)))[0];
        it.show = 0; it.want = 0;
      }
      owners.forEach((owner, i) => { owner.revealDelay = delay + i * stagger; });
      for (const it of parts) it.want = 1;
    },
  };
}
