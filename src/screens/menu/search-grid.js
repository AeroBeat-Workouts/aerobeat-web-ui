// @ts-check
import { attachScrollTicker, clipped, coverRect, disableTarget, FONT, homeV2Chevron,
  movingPart, palette, rr, scrollMotion, strokeWidth, text } from '../../menu-kit/index.js';
import { createPlaylistHover } from './playlist-hover.js';

function duration(record) {
  const value = record.duration ?? record.summary?.match(/\b\d+(?::\d{2})+\b|\b\d+(?:\.\d+)?(?=\s*min\b)/i)?.[0];
  return value ? `${String(value).replace(/\s*min$/i, '')} min` : '';
}

// Models are rebuilt on every host update: compare what the tile paints, not object identity.
const painted = r => [r.id, r.name, duration(r), r.chartLabel, r.completed, r.artwork];

function drawCover(g, W, H, record, metrics) {
  const size = metrics.TEXT_MIN, ink = palette.cover;
  g.save();
  rr(g, 0, 0, W, H, 16); g.clip();
  g.fillStyle = palette.rowFill; g.fillRect(0, 0, W, H);
  const line = size * 1.25, strip = 2 * line + 16;
  if (record.artwork) coverRect(g, record.artwork, 0, 0, W, H, record.artwork.coverTexture ? 16 : 14,
    { top: 42, bottom: strip + 6 }, strip);
  const length = duration(record), suffix = length ? ` • ${length}` : '';
  const inner = W - 24;
  g.font = `700 ${size}px ${FONT}`;
  const wrap = record.chartLabel || (suffix && g.measureText(record.name + suffix).width > inner);
  g.fillStyle = ink.strip; g.fillRect(0, H - strip, W, strip);
  const style = { size, color: ink.text, max: inner };
  const y = H - strip + 8 + size + (wrap ? 0 : line / 2);
  text(g, clipped(g, record.name, inner, size) + (wrap ? '' : suffix), 12, y, style);
  if (wrap) text(g, record.chartLabel ? record.chartLabel + suffix : suffix.trimStart(), 12, y + line, style);
  const x = W - 20, cy = 20;
  g.beginPath(); g.arc(x, cy, 16, 0, Math.PI * 2); g.fillStyle = palette.panelFill; g.fill();
  g.beginPath(); g.arc(x, cy, 11, 0, Math.PI * 2);
  g.strokeStyle = record.completed ? palette.highlight : palette.mutedText;
  g.lineWidth = strokeWidth(2.4, metrics); g.stroke();
  if (record.completed) {
    g.beginPath(); g.moveTo(x - 6, cy); g.lineTo(x - 1.5, cy + 5); g.lineTo(x + 7, cy - 6); g.stroke();
  }
  g.restore();
}

// 2f4qp (Derrick, Dec 22): the infinite grid ends in one cover-sized tile, not a text line.
// 'loading' is an empty cover with a turning arc; 'end' is an empty cover with a finish flag.
function drawScrollTile(g, W, H, state, metrics, turn) {
  g.save();
  rr(g, 0, 0, W, H, 16); g.clip();
  g.fillStyle = palette.rowFill; g.fillRect(0, 0, W, H);
  const r = Math.min(W, H) * .18, cx = W / 2, cy = H / 2, lw = strokeWidth(4, metrics);
  g.lineCap = g.lineJoin = 'round'; g.lineWidth = lw;
  if (!state) { g.restore(); return; }
  if (state === 'loading') {
    g.strokeStyle = palette.mutedText; g.globalAlpha = .35;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
    g.globalAlpha = 1; g.strokeStyle = palette.highlight;
    g.beginPath(); g.arc(cx, cy, r, turn, turn + Math.PI * .6); g.stroke();
  } else {
    g.strokeStyle = g.fillStyle = palette.text;
    const px = cx - r * .55, top = cy - r, bottom = cy + r;
    g.beginPath(); g.moveTo(px, bottom); g.lineTo(px, top); g.stroke();
    const fw = r * 1.3, fh = r * .9, cell = fw / 4, rows = 3, ch = fh / rows;
    for (let i = 0; i < 4; i++) for (let j = 0; j < rows; j++) if ((i + j) % 2 === 0) g.fillRect(px + i * cell, top + j * ch, cell, ch);
    g.strokeRect(px, top, fw, fh);
  }
  g.restore();
}

// Search owns the surrounding panel and rebuilds the grid when result identities change.
export function createSearchGrid({ kit, menu, x, width, top, bottom, records, onSelect,
  owner, disabled, busy, hidden, canContinue, onContinue, initialRow = 0, onRowChange, arrowY, endTile = false }) {
  const read = records, hoverCards = new Set();
  const ctx = { kit, menu }, { TARGET_GAP: gap, TARGET_MIN: hit } = kit.metrics;
  const columns = Math.max(2, Math.min(4, Math.floor((width + gap) / (210 + gap))));
  const height = bottom - top;
  const side = Math.floor(Math.min(height, (width + gap) / columns - gap));
  const pitch = side + gap, visible = Math.max(1, Math.floor((height + gap) / pitch));
  let count = read().length, slots = count + (endTile && count ? 1 : 0), limit = Math.max(0, Math.ceil(slots / columns) - visible);
  // Results alone end here; the end tile's own row is only reached once it shows.
  let contentLimit = Math.max(0, Math.ceil(count / columns) - visible);
  const reach = () => scroll?.state ? limit : contentLimit;
  const start = Math.min(limit, Math.max(0, Math.round(initialRow)));
  const viewport = { x: x - width / 2, y: top, w: width, h: height };
  const movers = new Set(), motions = new Set(), tiles = [];
  let removed = false, row = start;
  if (start !== initialRow) onRowChange?.(start);
  const motion = scrollMotion(menu, start, () => limit, value => {
    const next = Math.round(value);
    if (!removed && next !== row) { row = next; onRowChange?.(next); }
  }, (value, busy) => {
    if (!building) around(value);
    tiles.forEach(({ tile, place, cx, index }, i) => {
      place(cx, top + side / 2 + (index - value) * pitch, busy, hidden());
      if (disabled(read()[i])) disableTarget(menu, tile, true);
    });
    if (scroll) scroll.place(scroll.cx, top + side / 2 + (scroll.index - value) * pitch, busy, hidden() || !scroll.state);
  }, motions, owner, { axis: 'y', viewports: () => busy() ? [] : [viewport], pixelsPerUnit: pitch, owner, depth: 1.7, snap: true });
  const paint = motion.paint;
  motion.paint = mute => {
    // Motion syncs native hit targets using the current visibility on XR submit.
    for (const arrow of motion.arrows) arrow.hidden = hidden();
    paint(mute || busy());
    const down = motion.arrows[1];
    if (down && onContinue && !mute && !motion.busy && row >= reach() && canContinue()) {
      if (disableTarget(menu, down, false)) down.redraw();
    }
  };

  // Every tile starts unpainted: movingPart paints it when it is first in view, in reading order.
  // Off-screen results cost no canvas or upload until the athlete scrolls to them.
  // zyfct: only the rows in view (and one beyond) exist on the first frame. The rest are
  // built a few per update, or at once if scrolling reaches them first: they are off
  // screen either way, and a long result list no longer stalls a frame.
  const late = [], made = new Set();
  let building = true;
  function makeTile(i) {
    const index = Math.floor(i / columns), cx = x + (i % columns - (columns - 1) / 2) * pitch;
    const record = () => read()[i];
    const tile = kit.add({ kind: 'plate', noMat: true, name: `search-result-${i}`, panel: owner, paintOnShow: true, cropInShader: true,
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
    const entry = { tile, place: movingPart(ctx, tile, viewport, movers), cx, index, last: painted(record()) };
    tiles[i] = entry;
    if (building) return;
    late.push(tile);
    // Join the screen's reveal, so a tile built early never shows before the panel.
    const group = owner?.revealPanel;
    if (group) { tile.revealPanel = group; tile.show = group.show; tile.want = group.want; }
  }
  function ensure(from, to) {
    const missing = [];
    for (let i = Math.max(0, from); i < Math.min(count, to); i++) if (!made.has(i)) missing.push(i);
    if (missing.length) kit.batch(() => { for (const i of missing) { made.add(i); makeTile(i); } });
  }
  // One row either side of the view.
  const around = value => ensure((Math.floor(value) - 1) * columns, (Math.ceil(value) + visible + 1) * columns);
  // Only on screens that paint within a budget; everything else builds whole.
  if (kit.paintBudget) around(start); else ensure(0, count);
  // The end tile has no target: it is status, never a button.
  let scroll = null;
  if (slots > count) {
    const index = Math.floor(count / columns), cx = x + (count % columns - (columns - 1) / 2) * pitch;
    const tile = kit.add({ kind: 'plate', noMat: true, name: 'search-scroll-tile', panel: owner, paintOnShow: true,
      x: cx, y: top + side / 2 + (index - start) * pitch, w: side, h: side, depth: 1.7,
      draw: (g, W, H) => drawScrollTile(g, W, H, scroll?.state ?? null, kit.metrics, scroll?.turn ?? 0) });
    tile.hidden = true;
    scroll = { tile, state: null, turn: 0, cx, index, place: movingPart(ctx, tile, viewport, movers) };
    tile.label = 'End of results';
  }
  if (limit || onContinue) {
    const dx = (hit + gap) / 2;
    motion.arrows = [homeV2Chevron(ctx, 'search-results-up', x - dx, arrowY, 'up', !start, () => motion.move(-1)),
      homeV2Chevron(ctx, 'search-results-down', x + dx, arrowY, 'down', start === limit, () => {
        if (row < reach()) motion.move(1);
        else if (!removed && !motion.busy) onContinue?.();
      })];
  }
  motion.paint();
  building = false;
  const stop = attachScrollTicker(menu, motions, movers);
  const hover = createPlaylistHover({ kit, menu, hoverCards, inlineMinutes: true });
  const tick = (dt = 0) => {
    if (made.size < count && !removed) {
      // The rest, a row per update, nearest the view first.
      let next = 0, best = Infinity;
      for (let i = 0; i < count; i++) if (!made.has(i) && Math.abs(Math.floor(i / columns) - row) < best) { best = Math.abs(Math.floor(i / columns) - row); next = i - i % columns; }
      ensure(next, next + columns); motion.paint();
    }
    hover.tick(dt);
    // About ten redraws a second while loading; none otherwise.
    if (scroll?.state === 'loading' && !scroll.tile.hidden) {
      const next = Math.floor(performance.now() / 100) * Math.PI / 8;
      if (next !== scroll.turn) { scroll.turn = next; scroll.tile.redraw(); }
    }
  };
  menu.app.on('update', tick);
  return {
    /** Tiles built after construction; the section does not collect those itself. */
    late,
    get limit() { return contentLimit; },
    /** More results after the same ones: keep every tile and add the rest.
     * False when the grid has to be rebuilt instead. */
    grow() {
      const next = read().length, total = next + (endTile ? 1 : 0), bound = Math.max(0, Math.ceil(total / columns) - visible);
      if (removed || !count || next < count || (bound && !motion.arrows.length)) return false;
      count = next; slots = total; limit = bound; contentLimit = Math.max(0, Math.ceil(count / columns) - visible);
      if (scroll) { scroll.index = Math.floor(count / columns); scroll.cx = x + (count % columns - (columns - 1) / 2) * pitch; }
      if (kit.paintBudget) around(row); else ensure(0, count);
      motion.paint();
      return true;
    },
    /** @param {'loading'|'end'|null} state */
    setEnd(state) {
      if (!scroll || removed || scroll.state === state) return;
      scroll.state = state; scroll.tile.label = state === 'loading' ? 'Loading more results' : 'End of results';
      motion.paint(); scroll.tile.redraw();
    },
    refresh() {
      if (removed) return;
      motion.paint();
      tiles.forEach((entry, i) => {
        const next = painted(read()[i]);
        // A hidden tile repaints when it next comes into view.
        if (next.some((v, k) => v !== entry.last[k])) { entry.last = next; if (!entry.tile.hidden) entry.tile.redraw(); }
      });
    },
    remove() {
      if (removed) return;
      removed = true; stop(); motion.cancelDrag(true); motions.clear();
      menu.app.off('update', tick); hoverCards.clear(); movers.clear();
      for (const it of late) { disableTarget(menu, it, true); kit.remove(it); }
    },
  };
}
