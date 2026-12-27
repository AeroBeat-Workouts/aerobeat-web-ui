// Flat Home fits the design frame to the CSS viewport. Short phones can be
// as narrow as 1.43:1 inside the rails; taller panels need extra width to
// justify replacing the hero (2:1 separates wide phones from 720p desktop).
export function compactHomeTitle(layout, panelWidth, xr, height = globalThis.innerHeight ?? layout.height,
  coarse = globalThis.matchMedia?.('(pointer: coarse)')?.matches === true) {
  if (!coarse || xr || layout.profile !== 'desktop') return 0;
  const scale = height / layout.height;
  const panelHeight = layout.centre.bottom - layout.centre.top;
  const h = panelHeight * scale;
  if (h >= 480 || panelWidth < panelHeight * (h < 300 ? 1.4 : 2)) return 0;
  return Math.max(layout.metrics.H2, Math.ceil(layout.metrics.TEXT_MIN / scale));
}

// Align vertical roulette controls to the panel edge, not the last whole row.
export const rouletteArrowY = (panelBottom, metrics) => panelBottom - 24 - metrics.TARGET_MIN / 2;
