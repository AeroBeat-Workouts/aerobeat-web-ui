// Settings owns the category selection; hosts own achievement records and navigation.
import { part, text, rr, check, palette, panelSwitcher, NARROW, INNER, movingPart,
  scrollMotion, attachScrollTicker, homeV2Chevron, disableTarget, wrapLines } from '../../menu-kit/index.js';
import { paintAvatarIcon } from './avatar-art.js';

export function createSettingsAchievementsScreen({ kit, menu = kit.menu }, { model }) {
  const ctx = { kit, menu }, phoneWindow = menu.xr?.active ? null : globalThis.window;
  let selected = 'all', tab = 'rows', current, shown = false, removed = false, options;

  // focusId marks that card with the existing selected/animate pulse and scrolls the All list to it.
  const focus = next => !next?.focusId ? next : { ...next, achievements: next.achievements.map(a => a.id === next.focusId ? { ...a, selected: true, animate: true } : a) };
  model = focus(model);
  function build({ achievements, focusId }) {
    const m = kit.metrics, L = kit.layout, mobile = m.id === 'mobile', gap = m.TARGET_GAP, hit = m.TARGET_MIN;
    const c = m.phonePortrait ? { ...L.centre, bottom: L.bottom - L.inset } : L.centre;
    const [left, wide] = mobile ? [c, c] : L.columns([400, 1120]);
    const top = mobile ? c.top + NARROW.sectionH + c.top - L.headerY - L.headerH / 2 : c.top;
    const categories = [{ key: 'all', label: 'All', rows: achievements }];
    const names = new Set(achievements.map(a => a.category).filter(Boolean));
    for (const name of names) categories.push({ key: `category:${name}`, label: name, rows: achievements.filter(a => a.category === name) });
    if (!names.size) {
      categories.push({ key: 'earned', label: 'Earned', rows: achievements.filter(a => a.earned === true) },
        { key: 'unearned', label: 'Unearned', rows: achievements.filter(a => a.earned === false) });
    }
    const active = categories.find(group => group.key === selected) ?? categories[0];
    const before = new Set(kit.items), motions = new Set(), moving = new Set();
    let stop, dead = false;
    const pulses = [];
    function repaint() {
      for (const pulse of pulses) pulse();
    }
    function select(key) {
      if (dead || removed || (!mobile && key === selected)) return;
      selected = key; tab = 'rows'; install(model);
    }
    function list({ x, w }, id, title, entries, height, draw, choose) {
      const inner = w - 2 * INNER, start = top + INNER + hit + gap, pitch = height + gap;
      const room = c.bottom - INNER - start + gap;
      const scroll = entries.length * pitch > room;
      const count = !scroll ? entries.length : m.phonePortrait ? room / pitch
        : Math.max(1, Math.floor((room - hit - gap) / pitch));
      const viewport = { x: x - inner / 2, y: start, w: inner, h: count * pitch - gap };
      const panel = part(kit, id, x, (top + c.bottom) / 2, w, c.bottom - top, (g, W) => {
        text(g, title, INNER, INNER + hit / 2 + m.H2 * .36, { size: m.H2, color: palette.text, max: inner });
        if (!entries.length) text(g, 'No achievements', W / 2, start - top + hit / 2, { size: m.BODY, align: 'center', color: palette.mutedText, max: inner });
      }, undefined, { v2Centre: true, frontFacing: m.id === 'vr' && x === wide.x });
      const places = entries.map((entry, i) => {
        const flash = entry.selected && entry.animate && !(current && model.achievements.some(a => a.id === entry.id && a.selected && a.animate));
        let phase = flash ? 12 : 0;
        const row = part(kit, `${id}-${entry.id ?? i}`, x, start + height / 2 + pitch * i, inner, height,
          (g, W, H) => {
            rr(g, 0, 0, W, H, 16); g.fillStyle = entry === active ? palette.selectedFill : palette.rowFill; g.fill();
            if (phase) { g.fillStyle = `rgba(255,255,255,${phase / 12 * .35})`; g.fill(); }
            draw(g, W, H, entry);
          }, choose ? () => choose(entry.key) : undefined, { kind: 'plate', noMat: true, depth: 1.72 });
        row.panel = panel;
        if (flash) {
          row.flash = 1;
          // The kit advances flash; repaint only when its visible phase changes.
          pulses.push(() => {
            const next = Math.ceil(Math.max(0, row.flash) * 12);
            if (phase !== next) { phase = next; row.redraw(); }
          });
        }
        if (scroll) {
          row.scrollViewports = [viewport];
          return movingPart(ctx, row, viewport, moving);
        }
      });
      if (!scroll) return;
      const motion = scrollMotion(menu, 0, entries.length - count, () => {}, (value, busy) => {
        places.forEach((place, i) => place(x, start + height / 2 + pitch * (i - value), busy));
      }, motions, panel, { axis: 'y', viewports: [viewport], pixelsPerUnit: pitch, owner: panel, depth: 1.72 });
      const stride = Math.max(100, hit + gap), y = c.bottom - INNER - hit / 2;
      if (!m.phonePortrait) motion.arrows = ['up', 'down'].map((dir, i) => {
        const arrow = homeV2Chevron(ctx, `${id}-${dir}`, x + (i - .5) * stride, y, dir, false, () => {
          if (!dead && !removed) motion.move(i ? 1 : -1);
        });
        arrow.panel = panel; moving.add(arrow); return arrow;
      });
      const target = focusId ? entries.findIndex(entry => entry.id === focusId) : -1;
      motion.reset(Math.max(0, Math.min(entries.length - count, target)));
    }
    function achievement(g, W, H, row) {
      const r = mobile ? 36 : 44, x = 2 * INNER + 2 * r, max = W - x - 2 * INNER - 48;
      paintAvatarIcon(g, { ...row, art: row.art ?? 'medal' }, INNER + r, H / 2, r, m);
      const size = mobile ? m.TEXT_MIN : m.BODY;
      const lines = wrapLines(g, row.detail, max, { size, weight: 400 }).slice(0, 2);
      const y = H / 2 + m.H3 * .36 - lines.length * size * .62;
      text(g, row.title, x, y, { size: m.H3, color: row.selected ? palette.highlightText : palette.text, max });
      lines.forEach((line, i) => text(g, line, x, y + (i + 1) * size * 1.25, { size, weight: 400, color: palette.text, max }));
      g.save(); g.translate(W - INNER - 24, H / 2); g.scale(2, 2);
      check(g, 0, 0, row.earned === true, 11, m); g.restore();
    }
    const owned = () => [...kit.items].filter(it => !before.has(it));
    function release(parts) {
      dead = true; stop?.();
      if (pulses.length) menu.app.off('update', repaint);
      for (const it of parts) { disableTarget(menu, it, true); kit.remove(it); }
    }
    try {
      if (mobile) panelSwitcher(ctx, { id: 'settings-achievements', selected: tab,
        tabs: [{ key: 'categories', label: 'Categories' }, { key: 'rows', label: 'Achievements' }],
        onSelect(key) { if (!dead && !removed && tab !== key) { tab = key; install(model); } } });
      if (!mobile || tab === 'categories') list(left, 'achievement-categories', 'Categories', categories, hit, (g, W, H, group) => {
        text(g, group.label, INNER, H / 2 + m.BODY * .36, { size: m.BODY, max: W - 2 * INNER, color: group === active ? palette.highlightText : palette.text });
      }, select);
      if (!mobile || tab === 'rows') list(wide, 'settings-achievements', mobile ? active.label : 'Achievements', active.rows, 150, achievement);
      if (motions.size) stop = attachScrollTicker(menu, motions, moving);
      if (pulses.length) menu.app.on('update', repaint);
      const parts = owned();
      if (shown) kit.reveal(parts, options);
      return { parts, remove: () => release(parts) };
    } catch (error) { release(owned()); throw error; }
  }
  function install(next) {
    if (removed) return;
    next = focus(next);
    const previous = current;
    current = build(next); model = next; previous?.remove();
  }
  const resize = () => install(model);
  install(model);
  phoneWindow?.addEventListener('resize', resize);
  return {
    get parts() { return current.parts; },
    reveal(opts) { if (!removed) { shown = true; options = opts; kit.reveal(current.parts, opts); } },
    update: install,
    remove() { if (!removed) { removed = true; phoneWindow?.removeEventListener('resize', resize); current.remove(); } },
  };
}
