// Mockup page: paints the REAL questKeyboard parts (their own draw callbacks)
// onto one 2D canvas at their design coordinates. No PlayCanvas runtime.
import { bindMenuTheme, questKeyboard, SIZE_PROFILES } from '../../src/menu-kit/index.js';

const params = new URLSearchParams(location.search);
await document.fonts.load('400 38px Selawik'); await document.fonts.load('600 38px Selawik');
bindMenuTheme({ C: { ink: '#0B3470', cloud: '#F7FBFF', sun: '#FFD23F', lagoon: '#1FA9C9' }, FONT: 'Selawik',
  VS: 'x', FS_GLASS_TINT: 'x', FS_TEX: 'x', sphereMesh() {}, torusMesh() {}, roundedBox() {} });
const handlers = new Set(), parts = [];
const kit = { metrics: SIZE_PROFILES.VR,
  menu: { app: { on: (e, fn) => handlers.add(fn), off: (e, fn) => handlers.delete(fn) } },
  add(o) { const p = { ...o, alive: true, target: o.onSelect ? { hover: false } : undefined, set(x) { Object.assign(this, x); } }; parts.push(p); return p; },
  onDispose() { return () => {}; } };
const W = 1240, H = 640;
const kb = questKeyboard(kit, { bounds: { x: W / 2, y: H / 2, w: W, h: H, inner: 0, depth: 1.8 }, value: 'linkin park', onKey() {}, onDone() {} });
const find = n => kb.find(p => p.name === n);
if (params.get('page') === 'symbols') find('key-symbols').onSelect(find('key-symbols'), 'ray');
find('key-k').target.hover = true;
for (const fn of handlers) fn(0.016);
// Let any press animation settle before painting.
await new Promise(r => setTimeout(r, 200));
const S = 2, canvas = document.getElementById('c'); canvas.width = W * S; canvas.height = H * S;
const g = canvas.getContext('2d'); g.scale(S, S);
const bg = new Image(); bg.src = 'bg.jpg'; await bg.decode();
const k = Math.max(W / bg.width, H / bg.height); g.drawImage(bg, (W - bg.width * k) / 2, (H - bg.height * k) / 2, bg.width * k, bg.height * k);
for (const p of kb) {
  g.save(); g.translate(p.x - p.w / 2, p.y - p.h / 2);
  if (p.name === 'keyboard-slab') { g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 40; g.shadowOffsetY = 12; }
  p.draw(g, p.w, p.h, p); g.restore();
}
document.body.dataset.ready = '1';
