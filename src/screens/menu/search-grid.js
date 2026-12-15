// @ts-check
import { attachScrollTicker, clipped, coverRect, disableTarget, FONT, homeV2Chevron,
  movingPart, palette, rr, scrollMotion, strokeWidth, text } from '../../menu-kit/index.js';
import { createPlaylistHover } from './playlist-hover.js';

function duration(record) {
  const value = record.duration ?? record.summary?.match(/\b\d+(?::\d{2})+\b|\b\d+(?:\.\d+)?(?=\s*min\b)/i)?.[0];
  return value ? `${String(value).replace(/\s*min$/i, '')} min` : '';
}

function drawCover(g, W, H, record, metrics) {
  const size = metrics.TEXT_MIN, ink = palette.cover;
  g.save();
  rr(g, 0, 0, W, H, 16); g.clip();
  g.fillStyle = palette.rowFill; g.fillRect(0, 0, W, H);
  if (record.artwork) coverRect(g, record.artwork, 0, 0, W, H);
  const length = duration(record), suffix = length ? ` • ${length}` : '';
  const inner = W - 24, line = size * 1.25;
  g.font = `700 ${size}px ${FONT}`;
  const wrap = suffix && g.measureText(record.name + suffix).width > inner;
  const strip = (wrap ? 2 : 1) * line + 16;
  g.fillStyle = ink.strip; g.fillRect(0, H - strip, W, strip);
  const style = { size, color: ink.text, max: inner };
  const y = H - strip + 8 + size;
  text(g, clipped(g, record.name, inner, size) + (wrap ? '' : suffix), 12, y, style);
  if (wrap) text(g, suffix.trimStart(), 12, y + line, style);
  if (record.completed) {
    const x = W - 22, cy = 22;
    g.beginPath(); g.arc(x, cy, 15, 0, Math.PI * 2); g.fillStyle = ink.fill; g.globalAlpha = ink.alpha; g.fill(); g.globalAlpha = 1;
    g.beginPath(); g.arc(x, cy, 11, 0, Math.PI * 2); g.strokeStyle = ink.check; g.lineWidth = strokeWidth(2.4, metrics); g.stroke();
    g.beginPath(); g.moveTo(x - 6, cy); g.lineTo(x - 1.5, cy + 5); g.lineTo(x + 7, cy - 6); g.stroke();
  }
  g.restore();
}

// Search owns the surrounding panel and rebuilds the grid when result identities change.
export function createSearchGrid({ kit, menu, x, width, top, bottom, records, onSelect,
  owner, disabled, busy, hidden, initialRow = 0, onRowChange, arrowY }) {
  const read = records, hoverCards = new Set();
  const ctx = { kit, menu }, { TARGET_GAP: gap, TARGET_MIN: hit } = kit.metrics;
  const columns = Math.max(2, Math.min(4, Math.floor((width + gap) / (210 + gap))));
  const height = bottom - top;
  const side = Math.floor(Math.min(height, (width + gap) / columns - gap));
  const pitch = side + gap, visible = Math.max(1, Math.floor((height + gap) / pitch));
  const count = read().length, limit = Math.max(0, Math.ceil(count / columns) - visible);
  const start = Math.min(limit, Math.max(0, Math.round(initialRow)));
  const viewport = { x: x - width / 2, y: top, w: width, h: visible * pitch - gap };
  const movers = new Set(), motions = new Set(), tiles = [];
  let removed = false, row = start;
  if (start !== initialRow) onRowChange?.(start);
  const motion = scrollMotion(menu, start, limit, value => {
    const next = Math.round(value);
    if (!removed && next !== row) { row = next; onRowChange?.(next); }
  }, (value, busy) => {
    tiles.forEach(({ tile, place, cx, index }, i) => {
      place(cx, top + side / 2 + (index - value) * pitch, busy, hidden());
      if (disabled(read()[i])) disableTarget(menu, tile, true);
    });
  }, motions, owner, { axis: 'y', viewports: () => busy() ? [] : [viewport], pixelsPerUnit: pitch, owner, depth: 1.7, snap: true });
  const paint = motion.paint;
  motion.paint = mute => {
    paint(mute || busy());
    for (const arrow of motion.arrows) arrow.hidden = hidden();
  };

  for (let i = 0; i < count; i++) {
    const index = Math.floor(i / columns), cx = x + (i % columns - (columns - 1) / 2) * pitch;
    const record = () => read()[i];
    const tile = kit.add({ kind: 'plate', noMat: true, name: `search-result-${i}`, panel: owner,
      x: cx, y: top + side / 2 + (index - start) * pitch, w: side, h: side, depth: 1.7,
      draw: (g, W, H) => drawCover(g, W, H, record(), kit.metrics),
      onSelect(part, input) { if (!removed && !part.disabled && !disabled(record())) onSelect(record(), part, input); } });
    tile.scrollViewports = [viewport]; tile.scrollList = 'results';
    let source, playlist;
    tile.readPlaylist = () => {
      const r = record();
      if (source !== r) {
        source = r;
        playlist = { name: r.name, hover: { summary: r.summary || duration(r) || r.subtitle,
          songs: r.songs } };
      }
      return playlist;
    };
    tile.hoverPanel = owner; hoverCards.add(tile);
    tiles.push({ tile, place: movingPart(ctx, tile, viewport, movers), cx, index, last: record() });
  }
  if (limit) {
    const dx = (hit + gap) / 2;
    motion.arrows = [homeV2Chevron(ctx, 'search-results-up', x - dx, arrowY, 'up', !start, () => motion.move(-1)),
      homeV2Chevron(ctx, 'search-results-down', x + dx, arrowY, 'down', start === limit, () => motion.move(1))];
  }
  motion.paint();
  const stop = attachScrollTicker(menu, motions, movers);
  const hover = createPlaylistHover({ kit, menu, hoverCards });
  const tick = (dt = 0) => hover.tick(dt);
  menu.app.on('update', tick);
  return {
    refresh() {
      if (removed) return;
      motion.paint();
      tiles.forEach((entry, i) => {
        const next = read()[i];
        if (next !== entry.last) { entry.last = next; entry.tile.redraw(); }
      });
    },
    remove() {
      if (removed) return;
      removed = true; stop(); motion.cancelDrag(true); motions.clear();
      menu.app.off('update', tick); hoverCards.clear(); movers.clear();
    },
  };
}
