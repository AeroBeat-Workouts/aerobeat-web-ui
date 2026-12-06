// @ts-check
// Shared Home-v2 artwork. The host supplies account copy, navigation and actions.
import { FONT, T, rr, glyph } from './kit.js';
import { palette, fillPanel } from './palette.js';
import { hoverTip, isNarrow, NARROW } from './v2-common.js';
import { TEXT_MIN, H3, TARGET_MIN, TARGET_GAP } from './metrics.js';
import { modalPopup } from './controls.js';

export const INNER = NARROW.inner;
export const MOBILE_SECTIONS = Object.freeze({ headerY: NARROW.headerY, tabsY: NARROW.sectionY, footerY: NARROW.footerY });
export const text = (g, value, x, y, options = {}) => T(g, value, x, y, { color: palette.text, ...options });

export function clipped(g, value, max, size) {
  g.save(); g.font = `700 ${size}px ${FONT}`;
  let s = String(value);
  if (g.measureText(s).width > max) {
    while (s.length > 1 && g.measureText(s + '…').width > max) s = s.slice(0, -1);
    s += '…';
  }
  g.restore(); return s;
}
export function avatar(g, name, x, y, radius = 19) {
  g.beginPath(); g.arc(x, y, radius, 0, Math.PI * 2); g.fillStyle = palette.avatarFill; g.fill();
  text(g, name.slice(0, 1).toUpperCase(), x, y + radius * 0.35, { size: Math.max(TEXT_MIN, radius), align: 'center' });
}
export function check(g, x, y, yes, radius = 10) {
  g.beginPath(); g.arc(x, y, radius, 0, Math.PI * 2); g.strokeStyle = yes ? palette.highlight : palette.disabled; g.lineWidth = 2; g.stroke();
  if (yes) { g.beginPath(); g.moveTo(x - 5, y); g.lineTo(x - 1, y + 4); g.lineTo(x + 6, y - 5); g.stroke(); }
}

export function rowBackground(g, W, H) {
  rr(g, 0, 0, W, H, 14); g.fillStyle = palette.rowFill; g.fill();
}
export function part(kit, name, x, y, w, h, draw, onSelect, extra = {}) {
  return kit.add({ kind: 'panel', name, x, y, w, h, depth: 1.8,
    draw: (g, W, H, it) => { if (!extra.noMat) fillPanel(g, W, H); draw?.(g, W, H, it); }, onSelect, ...extra });
}
/** Optional labelSize changes ink only; callers own fitting and layout. */
export function button(kit, name, x, y, w, h, label, onSelect, selected = false, tab = false, { labelSize = TEXT_MIN } = {}) {
  return part(kit, name, x, y, Math.max(TARGET_MIN, w), Math.max(TARGET_MIN, h), (g, W, H) => {
    if (!tab) rowBackground(g, W, H);
    if (selected && !tab) { rr(g, 1, 1, W - 2, H - 2, 13); g.strokeStyle = palette.highlight; g.lineWidth = 2; g.stroke(); }
    text(g, label, W / 2, H / 2 + 8, { size: labelSize, align: 'center', color: selected ? palette.highlight : palette.text, max: W - 18 });
  }, onSelect, { kind: 'plate', noMat: true, depth: 1.69 });
}
export function disableTarget(menu, it, disabled) {
  const changed = it.disabled !== disabled;
  it.disabled = disabled;
  const target = menu.hands.targets.find(t => t.name === it.id);
  if (target) target.disabled = disabled;
  if (disabled && it.target) { it.target.hover = false; it.target.arm = 0; }
  return changed;
}
/** No-fill circular arrow. size is the ring radius in design pixels (default 18).
 * Larger ink enlarges the native plate only as needed; callers own spacing/clipping.
 */
export function chevron({ kit, menu }, name, x, y, direction, disabled, onSelect, { size = 18 } = {}) {
  const targetSize = Math.max(TARGET_MIN, size * 2 + 5), scale = size / 18;
  const it = kit.add({ kind: 'plate', noMat: true, name, x, y, w: targetSize, h: targetSize, depth: 1.69, disabled,
    draw: (g, W, H, item) => {
      const cx = W / 2, cy = H / 2;
      g.strokeStyle = item.disabled ? palette.disabled : palette.text; g.lineWidth = 2.5;
      g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.arc(cx, cy, size, 0, Math.PI * 2); g.stroke();
      const angle = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[direction];
      g.save(); g.translate(cx, cy); g.rotate(angle);
      g.beginPath(); g.moveTo(-4 * scale, -7 * scale); g.lineTo(4 * scale, 0); g.lineTo(-4 * scale, 7 * scale); g.stroke(); g.restore();
    }, onSelect });
  disableTarget(menu, it, disabled);
  return it;
}
export { chevron as homeV2Chevron };

export function calibrateIcon(g, x, y, ink) {
  g.save(); g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 2.2; g.lineCap = 'round';
  g.setLineDash([3, 3]); g.strokeRect(x - 14, y - 14, 28, 28); g.setLineDash([]);
  g.beginPath(); g.arc(x, y - 7, 3, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(x - 9, y - 2); g.lineTo(x + 9, y - 2); g.moveTo(x, y - 3); g.lineTo(x, y + 4);
  g.moveTo(x, y + 4); g.lineTo(x - 4, y + 10); g.moveTo(x, y + 4); g.lineTo(x + 4, y + 10); g.stroke();
  g.restore();
}

/** Account is display-only copy plus a callback; no service object is retained. */
export function header({ kit }, narrow, { account = {}, utilities = [] } = {}) {
  const W = narrow ? 600 : 760, y = narrow ? MOBILE_SECTIONS.headerY : 114;
  const utilityStride = TARGET_MIN + TARGET_GAP;
  const utilityWidth = utilities.length ? utilities.length * utilityStride + 24 : 0;
  const profileWidth = W - utilityWidth;
  const out = [part(kit, 'v2-header-bg', 800, y, W, 102),
    part(kit, 'v2-top-bar', 800 - W / 2 + profileWidth / 2, y, profileWidth, 102, (g, width) => {
      g.beginPath(); g.arc(47, 51, 23, 0, Math.PI * 2); g.fillStyle = palette.avatarFill; g.fill();
      text(g, account.initial ?? String(account.label ?? '').slice(0, 1).toUpperCase(), 47, 63, { size: 33, align: 'center' });
      text(g, account.label ?? '', 84, 46, { size: 30, max: width - 92 });
      text(g, account.subLabel ?? '', 84, 73, { size: TEXT_MIN, color: palette.highlight, max: width - 92 });
    }, account.onSelect, { kind: 'plate', noMat: true, depth: 1.79 })];
  const right = 800 + W / 2;
  utilities.forEach((utility, i) => {
    const { id, tip } = utility;
    const x = right - 24 - TARGET_MIN / 2 - (utilities.length - 1 - i) * utilityStride;
    const item = part(kit, `v2-utility-${id}`, x, y, TARGET_MIN, TARGET_MIN, (g, w, h) => {
      if (utility.icon === 'calibrate') calibrateIcon(g, w / 2, h / 2, palette.text);
      else glyph(g, utility.icon, w / 2, h / 2, 12, palette.text);
    }, utility.onSelect ? (part, input) => utility.onSelect?.(part, input) : undefined,
    { kind: 'plate', noMat: true, depth: 1.68 });
    out.push(item);
    if (tip) hoverTip(kit, item, tip);
  });
  return out;
}

const navItem = ([key, label, icon]) => ({ key, label, icon });
/** Approved comparison data; route keys are emitted to the host, never executed here. */
export const NAV_OPTIONS = {
  a: { label: 'Nav A', items: [['home', 'Home', 'home'], ['search', 'Search', 'search'], ['library', 'Library', 'library'], ['settings', 'Settings', 'settings'], ['more', 'More', 'more']].map(navItem),
    more: [['create', 'Create', 'create'], ['recordings', 'Recordings', 'record'], ['lobby', 'Lobby', 'friends']].map(navItem) },
  b: { label: 'Nav B', items: [['home', 'Home', 'home'], ['search', 'Search', 'search'], ['recordings', 'Recordings', 'record'], ['settings', 'Settings', 'settings'], ['more', 'More', 'more']].map(navItem),
    more: [['library', 'Library', 'library'], ['create', 'Create', 'create'], ['lobby', 'Lobby', 'friends']].map(navItem) },
};

/** Measured reference layout. width is a minimum; phones never shrink below TEXT_MIN. */
export function navLayout(narrow, { navOption, items = [], labelSize = H3, width = narrow ? 600 : 760 } = {}) {
  const variant = navOption ? NAV_OPTIONS[navOption] ?? NAV_OPTIONS.a : null;
  const groups = variant ? Object.values(NAV_OPTIONS).map(option => option.items) : [items];
  const g = document.createElement('canvas').getContext('2d');
  if (!g) throw new Error('Menu navigation requires a Canvas 2D context');
  const widthsAt = (rows, size) => {
    g.font = `700 ${size}px ${FONT}`;
    return rows.map(row => Math.max(TARGET_MIN, Math.ceil(g.measureText(row.label).width) + (narrow ? 0 : 16)));
  };
  const needAll = size => Math.max(...groups.map(rows => widthsAt(rows, size).reduce((sum, w) => sum + w, 0) + TARGET_GAP * Math.max(0, rows.length - 1)));
  let size = Math.max(TEXT_MIN, labelSize);
  if (narrow) while (size > TEXT_MIN && needAll(size) > width - INNER * 2) size--;
  const needed = needAll(size) + INNER * 2;
  const W = Math.max(width, narrow ? Math.ceil(needed) : Math.ceil(needed / 20) * 20);
  const rows = variant?.items ?? items, widths = widthsAt(rows, size);
  const spare = W - INNER * 2 - widths.reduce((sum, w) => sum + w, 0) - TARGET_GAP * Math.max(0, rows.length - 1);
  let x = 800 - W / 2 + INNER;
  return { W, size, gap: TARGET_GAP, items: rows.map((row, i) => {
    const w = widths[i] + spare / rows.length, item = { ...row, x: x + w / 2, w };
    x += w + TARGET_GAP; return item;
  }) };
}

function navIcon(g, icon, cx, cy, ink) {
  g.save(); g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 2.6; g.lineCap = 'round'; g.lineJoin = 'round';
  if (icon === 'home') {
    g.beginPath(); g.moveTo(cx - 12, cy); g.lineTo(cx, cy - 11); g.lineTo(cx + 12, cy);
    g.moveTo(cx - 9, cy - 2); g.lineTo(cx - 9, cy + 11); g.lineTo(cx + 9, cy + 11); g.lineTo(cx + 9, cy - 2); g.stroke();
  } else glyph(g, icon, cx, cy, 12, ink);
  g.restore();
}

/** Legacy geometry stays unchanged unless navOption, labelSize or width is supplied. */
export function bottom(ctx, narrow, options = {}) {
  const { kit } = ctx, y = narrow ? MOBILE_SECTIONS.footerY : 915;
  const variant = options.navOption ? NAV_OPTIONS[options.navOption] ?? NAV_OPTIONS.a : null;
  const rows = options.more ?? variant?.more ?? [];
  const measured = options.navOption !== undefined || options.labelSize !== undefined || options.width !== undefined;
  const items = variant?.items ?? options.items ?? [], targetWidth = narrow ? 100 : 128;
  const layout = measured ? navLayout(narrow, options) : { W: narrow ? 600 : 760, size: TEXT_MIN,
    items: items.map((row, i) => ({ ...row, x: 800 + (i - (items.length - 1) / 2) * (targetWidth + TARGET_GAP), w: targetWidth })) };
  let popup = null, anchor = null, disposed = false;
  const isMoreOpen = () => Boolean(popup?.isOpen());
  const redrawAnchor = () => { if (!disposed && anchor?.alive && !anchor.removing) anchor.redraw(); };
  const closeMore = () => popup?.close();
  const footer = [part(kit, 'v2-nav-bg', 800, y, layout.W, 124)];
  for (const item of layout.items) {
    const it = part(kit, `v2-nav-${item.key}`, item.x, y, item.w, measured ? 92 : 76, (g, W) => {
      const selected = options.selected === item.key || (item.key === 'more' && (rows.some(row => row.key === options.selected) || isMoreOpen()));
      const ink = selected ? palette.highlight : palette.text;
      if (measured) navIcon(g, item.icon, W / 2, 24, ink);
      else if (item.icon === 'home') {
        g.beginPath(); g.moveTo(W / 2 - 12, 24); g.lineTo(W / 2, 13); g.lineTo(W / 2 + 12, 24);
        g.moveTo(W / 2 - 9, 22); g.lineTo(W / 2 - 9, 35); g.lineTo(W / 2 + 9, 35); g.lineTo(W / 2 + 9, 22);
        g.strokeStyle = ink; g.lineWidth = 2.5; g.lineJoin = 'round'; g.stroke();
      } else glyph(g, item.icon, W / 2, 24, 12, ink);
      text(g, item.label, W / 2, measured ? 73 : 60, { size: layout.size, align: 'center', color: ink, max: measured ? W : W - 8 });
    }, () => {
      if (disposed) return;
      if (item.key !== 'more' || !rows.length) { closeMore(); options.onSelect?.(item.key); return; }
      if (isMoreOpen()) closeMore();
      else {
        const w = 380, h = INNER * 2 + rows.length * TARGET_MIN + (rows.length - 1) * TARGET_GAP;
        popup = modalPopup({ ...ctx, menu: ctx.menu ?? kit.menu }, { name: 'v2-more',
          x: Math.min(it.x, 800 + layout.W / 2 - w / 2), y: y - 62 - 20 - h / 2, w, rows,
          selected: options.selected, labelSize: H3, keepTargets: [it.id],
          onSelect: key => options.onSelect?.(key),
          onClose: () => { popup = null; redrawAnchor(); } });
      }
      redrawAnchor();
    }, { kind: 'plate', noMat: true, depth: 1.7 });
    footer.push(it); if (item.key === 'more') anchor = it;
  }
  let unsubscribe;
  const dispose = () => { if (disposed) return; disposed = true; closeMore(); unsubscribe?.(); };
  if (rows.length) unsubscribe = kit.onDispose(dispose);
  return Object.assign(footer, { closeMore, isMoreOpen, dispose });
}

/** Existing bars only. Host owns keep/reveal and navigation lifecycle. */
export function buildHomeV2Bars(ctx, { account, utilities = [], items, selected, onSelect, ...footerOptions } = {}) {
  const narrow = isNarrow(ctx.menu);
  const liveUtilities = utilities.map(({ id, icon, onSelect, tip }) => ({ id, icon, onSelect, tip }));
  const navigation = { ...footerOptions, items, selected, onSelect };
  const top = header(ctx, narrow, { account, utilities: liveUtilities }), footer = bottom(ctx, narrow, navigation);
  const bars = [...top, ...footer];
  return Object.assign(bars, {
    closeMore: footer.closeMore, isMoreOpen: footer.isMoreOpen, dispose: footer.dispose,
    // Only existing IDs change ink/actions; original targets, tips and geometry stay fixed.
    update(patch = {}) {
      if (Object.hasOwn(patch, 'selected')) { navigation.selected = patch.selected; footer.closeMore(); }
      for (const utility of patch.utilities ?? []) {
        const live = liveUtilities.find(item => item.id === utility.id);
        if (live) {
          if (Object.hasOwn(utility, 'icon')) live.icon = utility.icon;
          if (Object.hasOwn(utility, 'onSelect')) live.onSelect = utility.onSelect;
        }
      }
      for (const item of bars) if (item.alive && !item.removing) item.redraw();
    },
  });
}
