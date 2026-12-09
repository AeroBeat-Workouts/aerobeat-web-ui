// @ts-check
// Private approved vector art, shared by this screen's grid, achievement rows and profile.
import { C, T, palette, strokeWidth } from '../../menu-kit/index.js';
export function paintAvatarIcon(g, icon, cx, cy, r, m) {
  if (!icon || !(r > 0)) return;
  const id = icon.art;
  g.save(); g.translate(cx, cy); g.scale(r / 40, r / 40);
  g.fillStyle = C.lagoon; g.strokeStyle = C.ink; g.lineWidth = Math.max(3, strokeWidth(0, m) * 40 / r); g.lineJoin = 'round'; g.lineCap = 'round';
  const shape = () => { g.fill(); g.stroke(); };
  const polygon = points => { g.beginPath(); points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); shape(); };
  if (id === 'medal') {
    g.fillStyle = icon.earned === true ? '#2EC9CF' : palette.disabled;
    g.beginPath(); g.moveTo(-20, -40); g.lineTo(-4, -8); g.lineTo(4, -8); g.lineTo(20, -40); g.closePath(); g.fill();
    g.beginPath(); g.arc(0, 4.8, 31.2, 0, 7); g.fillStyle = icon.earned === true ? '#FFC93C' : palette.badgeOff; shape();
    g.restore();
    const size = Math.max(m.TEXT_MIN, Math.round(r * ((icon.badge ?? '').length > 1 ? 0.62 : 0.8)));
    T(g, icon.badge ?? '', cx, cy + r * 0.12 + size * 0.36, { size, align: 'center', color: '#0B4566', max: r * 1.5 }); return;
  }
  if (id === 'cat' || id === 'dog') {
    g.beginPath(); g.arc(0, 4, 27, 0, 7); shape();
    if (id === 'cat') { polygon([[-24, -8], [-24, -33], [-5, -21]]); polygon([[24, -8], [24, -33], [5, -21]]); }
    else { g.beginPath(); g.ellipse(-29, 2, 10, 23, 0.3, 0, 7); g.ellipse(29, 2, 10, 23, -0.3, 0, 7); shape(); }
    g.fillStyle = C.ink; for (const x of [-10, 10]) { g.beginPath(); g.arc(x, 0, 3, 0, 7); g.fill(); }
    g.beginPath(); g.arc(0, 13, 4, 0, 7); g.fill();
  } else if (id === 'bolt') polygon([[5, -34], [-22, 6], [-2, 6], [-8, 34], [24, -9], [3, -9]]);
  else if (id === 'star') polygon(Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, rad = i % 2 ? 15 : 34; return [Math.cos(a) * rad, Math.sin(a) * rad]; }));
  else if (id === 'diamond') polygon([[0, -34], [32, 0], [0, 34], [-32, 0]]);
  else if (id === 'leaf') { g.beginPath(); g.ellipse(0, 0, 19, 34, 0.6, 0, 7); shape(); g.beginPath(); g.moveTo(-18, 29); g.lineTo(17, -26); g.stroke(); }
  else if (id === 'flower') {
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.beginPath(); g.arc(Math.cos(a) * 22, Math.sin(a) * 22, 12, 0, 7); shape(); }
    g.fillStyle = C.sun; g.beginPath(); g.arc(0, 0, 12, 0, 7); shape();
  } else if (id === 'orb') { g.beginPath(); g.arc(0, 0, 32, 0, 7); shape(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-10, -11, 9, 0, 7); g.fill(); }
  else {
    g.fillStyle = '#7C6CF0'; g.strokeStyle = '#0B4566';
    if (id === 'rocket') {
      g.beginPath(); g.moveTo(0, -36); g.quadraticCurveTo(18, -14, 14, 18); g.lineTo(-14, 18); g.quadraticCurveTo(-18, -14, 0, -36); shape();
      g.fillStyle = '#FFC93C'; polygon([[-10, 20], [0, 36], [10, 20]]);
      g.fillStyle = '#F6F9FC'; g.beginPath(); g.arc(0, -8, 7, 0, 7); shape();
    } else if (id === 'planet') { g.beginPath(); g.arc(0, 0, 22, 0, 7); shape(); g.beginPath(); g.ellipse(0, 0, 36, 11, -0.35, 0, 7); g.stroke(); }
    else if (id === 'wave') { g.beginPath(); g.moveTo(-34, 22); g.quadraticCurveTo(-26, -30, 6, -26); g.quadraticCurveTo(26, -22, 20, -4); g.quadraticCurveTo(8, -14, 0, 2); g.quadraticCurveTo(-6, 18, 34, 22); g.closePath(); shape(); }
    else if (id === 'flame') {
      g.fillStyle = '#FF7A3C'; g.beginPath(); g.moveTo(0, -36); g.quadraticCurveTo(30, -4, 22, 16); g.quadraticCurveTo(14, 36, 0, 34); g.quadraticCurveTo(-14, 36, -22, 16); g.quadraticCurveTo(-26, -6, 0, -36); shape();
      g.fillStyle = '#FFC93C'; g.beginPath(); g.moveTo(0, -6); g.quadraticCurveTo(14, 12, 8, 22); g.quadraticCurveTo(0, 30, -8, 22); g.quadraticCurveTo(-12, 10, 0, -6); shape();
    } else if (id === 'heart') { g.fillStyle = '#FF6F91'; g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(-40, 2, -24, -34, 0, -14); g.bezierCurveTo(24, -34, 40, 2, 0, 30); shape(); }
    else if (id === 'moon') { g.fillStyle = '#FFD166'; g.beginPath(); g.arc(0, 0, 30, 0.6, Math.PI * 2 - 0.6); g.arc(16, 0, 22, Math.PI * 2 - 0.9, 0.9, true); g.closePath(); shape(); }
  }
  g.restore();
}
