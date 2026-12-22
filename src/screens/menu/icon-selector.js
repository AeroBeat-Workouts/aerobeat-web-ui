import { part, panelSwitcher, NARROW, homeV2Chevron, disableTarget, T, glyph, rr,
  palette, rowBackground, strokeWidth, movingPart, scrollMotion, attachScrollTicker } from '../../menu-kit/index.js';

import { paintProfileCard } from './profile-card.js';

// Host supplies a stable catalogue (up to six icons per tier), entitlement and profile.
// Browsing never changes the current icon. Host publishes the accepted selection.
export function createIconSelectorScreen({ kit, menu = kit.menu }, { model, actions }) {
  const m = kit.metrics, L = kit.layout, c = L.centre;
  // Keep previous selections paintable without offering those collections for browsing.
  const categories = model.categories.filter(({ label }) => !['Classics', 'Nature', 'Achievements'].includes(label));
  const mobile = m.id === 'mobile', pad = 24, gap = m.TARGET_GAP, min = m.TARGET_MIN;
  const barGap = c.top - (L.headerY + L.headerH / 2);
  const top = mobile ? c.top + NARROW.sectionH + barGap : c.top, height = c.bottom - top;
  const [list, grid, profile] = mobile ? [c, c, c] : L.columns(m.id === 'vr' ? [428, 614, 428] : [408, 614, 448]);
  const icons = category => [...category.free, ...category.premium];
  const catalog = model.categories.flatMap(icons);
  let category = categories.find(entry => icons(entry).some(icon => icon.id === model.selected)) ?? categories[0];
  const header = pad + m.H2 + 12;
  const count = Math.min(6, categories.length, Math.max(1, Math.floor((height - header - pad - min) / (min + gap))));
  const limit = categories.length - count;
  let offset = Math.max(0, categories.indexOf(category) - count + 1), tab = 'grid';
  let dead = false, shown = false, revealOptions, owned = [], preview, gridPanel;
  const rows = [], tiles = [], arrows = [];
  const plate = { kind: 'plate', noMat: true, depth: 1.7 };
  function label(g, value, x, y, size, max, align = 'left', color = palette.text) {
    T(g, value, x, y + size * 0.36, { size, max, align, color });
  }
  function panel(name, slot, title, draw) {
    return part(kit, `icon-${name}`, slot.x, top + height / 2, slot.w, height, (g, W, H) => {
      label(g, title(), pad, pad + m.H2 / 2, m.H2, W - 2 * pad);
      draw?.(g, W, H);
    }, undefined, { v2Centre: true });
  }
  function background(g, W, H, selected) {
    rowBackground(g, W, H);
    if (!selected) return;
    const line = strokeWidth(4, m);
    rr(g, line / 2, line / 2, W - line, H - line, 14);
    g.strokeStyle = palette.highlight; g.lineWidth = line; g.stroke();
  }
  let stopList;
  function buildList() {
    const owner = panel('categories', list, () => 'Categories');
    const pitch = (height - header - pad - min) / count, h = pitch - gap;
    const viewport = { x: list.x - list.w / 2 + pad, y: top + header, w: list.w - 2 * pad, h: count * pitch - gap };
    const motions = new Set(), movers = new Set(), places = [];
    let first = Math.floor(offset);
    // Recycle the visible rows plus one entering row, as in the country list.
    for (let i = 0; i <= count; i++) {
      const entry = () => categories[first + i];
      const row = part(kit, `icon-category-${i}`, list.x, top + header + i * pitch + h / 2,
        list.w - 2 * pad, h, (g, W, H) => {
          const current = entry(); if (!current) return;
          const active = current === category, r = Math.min(25, H * 0.38);
          background(g, W, H, active);
          current.free[0].draw(g, 15 + r, H / 2, r);
          label(g, current.label, 28 + 2 * r, H / 2, m.BODY, W - 78 - 2 * r);
          if (active) glyph(g, 'check', W - 29, H / 2, 14, palette.highlight);
        }, () => {
          if (dead || row.disabled || !entry()) return;
          category = entry();
          if (mobile) return changeTab('grid');
          rows.forEach(item => item.redraw()); gridPanel.redraw(); syncTiles();
        }, plate);
      row.panel = owner; row.scrollViewports = [viewport]; rows.push(row);
      places.push(movingPart({ menu }, row, viewport, movers));
    }
    for (const [i, direction] of ['up', 'down'].entries()) {
      const arrow = homeV2Chevron({ kit, menu }, `icon-${direction}`, list.x + (i ? 1 : -1) * Math.max(55, (min + gap) / 2),
        c.bottom - pad - min / 2, direction, false, () => {
          if (!dead) motion.move(i ? 1 : -1);
        });
      arrow.panel = owner; arrows.push(arrow);
    }
    function paint(value, busy) {
      const previous = first;
      first = Math.floor(value);
      places.forEach((place, i) => {
        place(list.x, viewport.y + (i - (value - first)) * pitch + h / 2, busy, first + i >= categories.length);
        if (previous !== first && !rows[i].hidden) rows[i].redraw();
      });
    }
    const motion = scrollMotion(menu, offset, limit, value => { offset = value; }, paint, motions, owner,
      { axis: 'y', viewports: [viewport], pixelsPerUnit: pitch, depth: plate.depth, snap: true });
    motion.arrows = arrows;
    motion.reset(offset);
    const stop = attachScrollTicker(menu, motions, movers);
    stopList = () => { stop(); motions.clear(); movers.clear(); };
  }
  function eligible(icon, paid) {
    return !!icon && !icon.disabled && !model.disabled && typeof actions?.chooseIcon === 'function' && (!paid || model.premium === true);
  }
  function syncTiles(previous) {
    for (const { tile, entry, paid } of tiles) {
      const icon = entry();
      if (previous && previous.premium === model.premium && previous.disabled === model.disabled &&
          icon?.id !== previous.selected && icon?.id !== model.selected) continue;
      tile.hidden = !icon;
      disableTarget(menu, tile, !eligible(icon, paid));
      // The artwork is muted separately; preserve full contrast on the lock.
      tile.fade = icon?.disabled || (paid && model.premium !== true) ? 1 / 0.45 : 1;
      if (icon) tile.redraw();
    }
  }
  function buildGrid() {
    const start = mobile ? 10 : header, band = (height - start - pad) / 2;
    const titleH = Math.min(m.BODY + 20, band - gap - 2 * min);
    const w = (grid.w - 2 * pad - 2 * gap) / 3, h = (band - titleH - gap) / 2;
    gridPanel = panel('grid', grid, () => mobile ? '' : category.label, (g, W) => {
      const y = start + titleH / 2;
      label(g, category.freeLabel ?? 'Free', pad, y, m.BODY, W - 2 * pad);
      if (!category.premium.length) return;
      glyph(g, 'crown', pad + 16, y + band, 14, palette.text);
      label(g, 'Premium', pad + 40, y + band, m.BODY, W - 2 * pad - 40);
    });
    for (const tier of ['free', 'premium']) {
      const paid = tier === 'premium';
      for (let i = 0; i < 6; i++) {
        const entry = () => category[tier][i];
        const x = grid.x + (i % 3 - 1) * (w + gap);
        const y = top + start + (paid ? band : 0) + titleH + Math.floor(i / 3) * (h + gap) + h / 2;
        const tile = part(kit, `icon-${tier}-${i}`, x, y, w, h, (g, W, H) => {
          const icon = entry(); if (!icon) return;
          const selected = icon.id === model.selected, locked = icon.disabled || (paid && !model.premium);
          background(g, W, H, selected);
          g.save(); if (locked) g.globalAlpha *= 0.68;
          icon.draw(g, W / 2, H / 2, Math.min(W, H) * 0.41); g.restore();
          if (selected || locked) {
            const radius = m.id === 'vr' ? 29 : 17, inset = radius + 6;
            g.beginPath(); g.arc(W - inset, H - inset, radius, 0, Math.PI * 2);
            g.fillStyle = locked ? '#123f5a' : palette.highlight; g.fill();
            glyph(g, locked ? 'lock' : 'check', W - inset, H - inset, Math.round(radius * 0.6), locked ? '#ffe298' : '#123f5a');
          }
        }, (nativePart, input) => {
          if (!dead && eligible(entry(), paid)) actions.chooseIcon(entry().id, nativePart, input);
        }, plate);
        tile.panel = gridPanel; tiles.push({ tile, entry, paid });
      }
    }
    syncTiles();
  }
  function buildProfile() {
    preview = panel('profile', profile, () => 'Profile preview', (g, W, H) => {
      g.save(); g.translate(pad, header);
      paintProfileCard(g, W - 2 * pad, H - pad - header, m, catalog.find(icon => icon.id === model.selected),
        model.profile.name, model.premium ? 'Premium' : 'Free');
      g.restore();
    });
  }
  function clear() {
    stopList?.(); stopList = undefined;
    for (const item of owned) { disableTarget(menu, item, true); kit.remove(item); }
    rows.length = tiles.length = arrows.length = 0; preview = gridPanel = undefined;
  }
  function build() {
    const before = new Set(kit.items);
    panelSwitcher({ kit, menu }, { id: 'icon', selected: tab, onSelect: changeTab,
      tabs: [{ key: 'list', label: 'Categories' }, { key: 'grid', label: 'Icons' }, { key: 'profile', label: 'Profile' }] });
    if (!mobile || tab === 'list') buildList();
    if (!mobile || tab === 'grid') buildGrid();
    if (!mobile || tab === 'profile') buildProfile();
    owned = [...kit.items].filter(item => !before.has(item));
    if (shown) kit.reveal(owned, revealOptions);
  }
  function changeTab(key) {
    if (dead || tab === key) return;
    clear(); tab = key; build();
  }
  build();
  return {
    get parts() { return owned; },
    reveal(options) { if (!dead) { shown = true; revealOptions = options; kit.reveal(owned, options); } },
    update(next) { if (!dead) { const previous = model; model = next; syncTiles(previous); preview?.redraw(); } },
    remove() { if (!dead) { dead = true; clear(); } },
  };
}
