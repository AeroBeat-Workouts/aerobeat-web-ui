// @ts-check
import { rr, palette, INNER, text, clipped, FONT, strokeWidth } from '../../menu-kit/index.js';
import { alignToSourcePanel } from '../../menu-kit/tooltip-placement.js';

// Reveal part with the screen, tick in seconds after tile motion, remove on teardown.
export function createPlaylistHover({ kit, menu, hoverCards, inlineMinutes = false, pooled = false }) {
  const metrics = kit.metrics, { TEXT_MIN, BODY, H3, TARGET_GAP } = metrics;
  const LABEL_SM = Math.round((BODY + TEXT_MIN) / 2);
  const card = { alpha: 0, source: null, lines: null, data: null, maxRows: 0 };
  const m = { pad: INNER, nameH: Math.round(H3 * 1.3), subH: Math.round(LABEL_SM * 1.4) + 8, rowH: Math.round(LABEL_SM * 1.5) };
  function hoverLines(p, maxRows) {
    const songs = p.hover?.songs ?? [], fits = songs.length <= maxRows, shown = fits ? songs : songs.slice(0, Math.max(1, maxRows - 1));
    return { name: p.name, length: p.hover?.summary ?? '—', rows: shown.map(s => [s.title, s.length ?? '—']), more: fits ? 0 : songs.length - shown.length };
  }
  function drawPlaylistCard(g, W, H) {
    const lines = card.lines; if (!lines) return;
    rr(g, 0, 0, W, H, 16); g.fillStyle = palette.tooltipFill; g.fill();
    const sw = strokeWidth(2, metrics), inner = W - 2 * m.pad, ink = palette.tooltipText;
    rr(g, sw / 2, sw / 2, W - sw, H - sw, 15); g.strokeStyle = palette.tooltipOutline; g.lineWidth = sw; g.stroke();
    text(g, clipped(g, lines.name, inner, H3), m.pad, m.pad + H3, { size: H3, color: ink });
    text(g, lines.length, m.pad, m.pad + m.nameH + LABEL_SM, { size: LABEL_SM, weight: 400, color: ink, max: inner });
    const rowY = k => m.pad + m.nameH + m.subH + k * m.rowH + LABEL_SM * 1.05;
    lines.rows.forEach(([title, length], k) => {
      g.font = `700 ${LABEL_SM}px ${FONT}`;
      if (inlineMinutes) {
        const value = length.trim();
        const suffix = !value || value === '—' ? '' : ` ● ${value.replace(/\s*min$/i, '')} min`;
        const name = clipped(g, title, inner - g.measureText(suffix).width, LABEL_SM);
        text(g, name + suffix, m.pad, rowY(k), { size: LABEL_SM, color: ink, max: inner });
        return;
      }
      const lw = g.measureText(length).width;
      text(g, clipped(g, title, inner - lw - 16, LABEL_SM), m.pad, rowY(k), { size: LABEL_SM, color: ink });
      text(g, length, W - m.pad, rowY(k), { size: LABEL_SM, align: 'right', color: ink });
    });
    if (lines.more) text(g, `${lines.more} more songs`, m.pad, rowY(lines.rows.length), { size: LABEL_SM, weight: 400, color: ink });
  }
  const it = kit.add({ kind: 'plate', name: 'v2-playlist-card', x: 800, y: 500, w: 400, h: 200, depth: 1.55, order: 500,
    noMat: true, hidden: true, panel: false, overlay: true, pooled, draw: drawPlaylistCard });
  function tick(dt) {
    if (!it.alive || it.removing) return;
    dt = Math.min(0.1, dt);
    let src = null;
    for (const c of hoverCards) if (c.alive && !c.removing && !c.hidden && !c.disabled && c.show >= 0.99 && c.want === 1 && c.target?.hover && c.target?.live) { src = c; break; }
    if (src) {
      const L = kit.layout;
      let vx = Infinity, vy = Infinity;
      if (!menu.xr.active) { vy = Math.tan(menu.context.camera.camera.fov * Math.PI / 360) / menu.context.pxAt(1); vx = vy * innerWidth / Math.max(1, innerHeight); }
      const panel = src.hoverPanel;
      const left = Math.max(L.left, 800 - vx, panel.x - panel.w / 2) + INNER;
      const right = Math.min(L.right, 800 + vx, panel.x + panel.w / 2) - INNER;
      const top = Math.max(L.top, 500 - vy, panel.y - panel.h / 2) + INNER;
      const bottom = Math.min(L.bottom, 500 + vy, panel.y + panel.h / 2) - INNER;
      const fixed = m.pad * 2 + m.nameH + m.subH, gap = TARGET_GAP;
      const p = src.readPlaylist(), width = Math.min(right - left, Math.max(360, BODY * 16));
      // VR (gtj6w.3): above the card, below only when there is no room above; never beside it.
      const vr = kit.metrics?.id === 'vr';
      const side = vr ? 0 : src.x + src.w / 2 + gap + width <= right ? 1
        : src.x - src.w / 2 - gap - width >= left ? -1 : 0;
      const above = src.y - src.h / 2 - gap - top, below = bottom - src.y - src.h / 2 - gap;
      // Fit detail rows to the chosen adjacent space, not the entire panel.
      const roomFor = (rows) => fixed + rows * m.rowH;
      const vrAbove = vr && above >= roomFor(Math.min(2, p.hover?.songs?.length ?? 0));
      const room = side ? bottom - top : vr ? (vrAbove ? above : below) : Math.max(above, below);
      const minRows = Math.min(2, p.hover?.songs?.length ?? 0);
      const maxRows = Math.max(0, Math.min(6, Math.floor((room - fixed) / m.rowH)));
      if (room < fixed + minRows * m.rowH) src = null;
      else {
        if (card.source !== src || card.maxRows !== maxRows || card.data !== p || it.w !== width) {
          card.source = src; card.maxRows = maxRows; card.data = p; card.lines = hoverLines(p, maxRows);
          const w = width, h = fixed + (card.lines.rows.length + (card.lines.more ? 1 : 0)) * m.rowH;
          it.w = w; it.h = h; it.plateSize = [w, h]; it.plate.setLocalScale(w, h, 1); it.redraw();
        }
        const w = it.w, h = it.h;
        // Clamp only perpendicular to placement; never push the card over its source.
        const x = side ? src.x + side * (src.w / 2 + gap + w / 2)
          : Math.max(left + w / 2, Math.min(right - w / 2, src.x));
        const y = side ? Math.max(top + h / 2, Math.min(bottom - h / 2, src.y))
          : src.y + ((vr ? !vrAbove : below >= above) ? 1 : -1) * (src.h / 2 + gap + h / 2);
        it.x = x; it.y = y; it.base.copy(menu.context.worldAt(x, y, it.depth));
        alignToSourcePanel(kit, it, src);
      }
    }
    card.alpha = src ? Math.min(1, card.alpha + dt / 0.08) : Math.max(0, card.alpha - dt / 0.08);
    if (src && !dt) card.alpha = Math.max(card.alpha, 0.01);
    it.fade = card.alpha; it.hidden = card.alpha <= 0.001; it.root.enabled = !it.hidden && it.show > 0.001; it.root.setPosition(it.base);
    for (const material of it.mats) material.setParameter('uAlpha', card.alpha * Math.min(1, it.show * 1.4));
  }
  return { part: it, tick, remove() { if (it.alive && !it.removing) kit.remove(it); } };
}
