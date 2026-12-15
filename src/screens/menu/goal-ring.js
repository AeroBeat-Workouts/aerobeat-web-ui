// @ts-check
import { text, palette, strokeWidth } from '../../menu-kit/index.js';

export const goalMet = (done, target) => target > 0 && done != null && done >= target;

function star(g, x, y, points, radius, inner, color) {
  g.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = Math.PI * i / points, r = i % 2 ? inner : radius;
    const px = x + Math.sin(a) * r, py = y - Math.cos(a) * r;
    if (i) g.lineTo(px, py); else g.moveTo(px, py);
  }
  g.closePath(); g.fillStyle = color; g.fill();
}

export function drawGoalRing(g, m, x, y, done, target) {
  g.save();
  g.beginPath(); g.arc(x, y, 92, 0, Math.PI * 2); g.strokeStyle = palette.progressTrack; g.lineWidth = strokeWidth(14, m); g.stroke();
  if (target > 0 && done > 0) {
    g.beginPath(); g.arc(x, y, 92, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, done / target));
    g.strokeStyle = palette.highlight; g.lineCap = 'round'; g.stroke();
  }
  if (goalMet(done, target)) {
    const pulse = (1 + Math.sin(performance.now() / 280)) / 2;
    g.shadowColor = '#ffbe18'; g.shadowBlur = 12 + 14 * pulse;
    star(g, x, y + 4, 5, 64, 32, '#ffbf16');
    g.shadowBlur = 0;
    star(g, x, y + 4, 5, 55, 27, '#ffe569');
    star(g, x + 35, y - 39, 4, 8 + 11 * pulse, 3, '#fff');
    star(g, x - 45, y + 23, 4, 15 - 9 * pulse, 3, '#fff');
  } else {
    text(g, String(done ?? '—'), x - 46, y + 23, { size: 72, color: palette.highlight, align: 'center' });
    text(g, 'of', x, y + 13, { size: m.TEXT_MIN, color: palette.mutedText, weight: 400, align: 'center' });
    text(g, String(target ?? '—'), x + 46, y + 23, { size: 72, align: 'center' });
    text(g, 'DAYS', x, y + 63, { size: m.TEXT_MIN, color: palette.mutedText, align: 'center' });
  }
  g.restore();
}
