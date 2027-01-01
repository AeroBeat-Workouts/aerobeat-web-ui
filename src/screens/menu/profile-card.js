import { T, palette, rowBackground, strokeWidth } from '../../menu-kit/index.js';

// Shared by Settings > Icons and the signed-in Account card.
export function paintProfileCard(g, W, H, m, icon, name, tier) {
  const r = Math.min(W * 0.3, (H - m.H2 - m.BODY - 68) / 2);
  const y = (H - m.H2 - m.BODY - 32) / 2;
  rowBackground(g, W, H);
  g.beginPath(); g.arc(W / 2, y, r + 11, 0, Math.PI * 2);
  g.strokeStyle = palette.highlight; g.lineWidth = strokeWidth(4, m); g.stroke();
  icon?.draw(g, W / 2, y, r);
  T(g, name, W / 2, y + r + 30 + m.H2 * 0.86, { size: m.H2, max: W - 24, align: 'center', color: palette.text });
  T(g, tier, W / 2, y + r + 42 + m.H2 + m.BODY * 0.86, { size: m.BODY, max: W, align: 'center', color: palette.highlightText });
}
