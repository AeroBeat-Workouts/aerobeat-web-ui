// @ts-check
// Shared Home-v2 bars. Hosts own navigation, account state and actions.
import { FONT, T, rr, glyph } from './kit.js';
import { palette, fillPanel } from './palette.js';
import { hoverTip, NARROW } from './v2-common.js';
import { TEXT_MIN, menuMetrics, menuLayout, sizeProfile, strokeWidth } from './metrics.js';
import { drawCalibrationIcon } from './calibration-art.js';
import { modalPopup } from './controls.js';

export const INNER = NARROW.inner;
export const MOBILE_SECTIONS = Object.freeze({ headerY: NARROW.headerY, tabsY: NARROW.sectionY, footerY: NARROW.footerY });
export const text = (g, value, x, y, options = {}) => T(g, value, x, y, { color: palette.text, ...options });
const metricsFor = kit => kit.metrics ?? menuMetrics(kit.menu);
const layoutFor = kit => kit.layout ?? menuLayout(kit.menu);
const accountNameSize = m => m.id === 'vr' ? m.H2 : Math.max(m.TEXT_MIN, Math.min(m.BODY, 30));
const utilitySize = m => m.id === 'vr' ? 104 : m.TARGET_MIN;
const barIcon = m => m.id === 'vr' ? 72 : m.ICON;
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
  text(g, name.slice(0, 1).toUpperCase(), x, y + radius * .35, { size: Math.max(TEXT_MIN, radius), align: 'center' });
}
export function check(g, x, y, yes, radius = 10, metrics) {
  g.beginPath(); g.arc(x, y, radius, 0, Math.PI * 2); g.strokeStyle = yes ? palette.highlight : palette.disabled;
  g.lineWidth = strokeWidth(2, metrics); g.stroke();
  if (yes) { g.beginPath(); g.moveTo(x - 5, y); g.lineTo(x - 1, y + 4); g.lineTo(x + 6, y - 5); g.stroke(); }
}
export function rowBackground(g, W, H) { rr(g, 0, 0, W, H, 14); g.fillStyle = palette.rowFill; g.fill(); }
export function part(kit, name, x, y, w, h, draw, onSelect, extra = {}) {
  return kit.add({ kind: 'panel', name, x, y, w, h, depth: 1.8,
    draw: (g, W, H, it) => { if (!extra.noMat) fillPanel(g, W, H); draw?.(g, W, H, it); }, onSelect, ...extra });
}
export function button(kit, name, x, y, w, h, label, onSelect, selected = false, tab = false, { labelSize, cropInShader = false } = {}) {
  const m = metricsFor(kit), size = labelSize ?? m.TEXT_MIN;
  return part(kit, name, x, y, Math.max(m.TARGET_MIN, w), Math.max(m.TARGET_MIN, h), (g, W, H) => {
    if (!tab) rowBackground(g, W, H);
    if (selected && !tab) { const line = strokeWidth(2, m); rr(g, line / 2, line / 2, W - line, H - line, 13); g.strokeStyle = palette.highlight; g.lineWidth = line; g.stroke(); }
    text(g, label, W / 2, H / 2 + size * .36, { size, align: 'center', color: selected ? palette.highlightText : palette.text, max: W - 18 });
  }, onSelect, { kind: 'plate', noMat: true, depth: 1.8, cropInShader });
}
export function disableTarget(menu, it, disabled) {
  const changed = it.disabled !== disabled;
  it.disabled = disabled;
  // Reconcile complete kit-owner eligibility, including a changed hidden/motion
  // guard, without overwriting an unchanged independent physical mute.
  if (it.syncTargetDisabled) it.syncTargetDisabled();
  else if (changed) {
    const target = menu.hands.targets.find(t => t.name === it.id);
    if (target) target.disabled = disabled || Boolean(it.hidden || it.removing || it.alive === false);
  }
  if (disabled && it.target) { it.target.hover = false; it.target.arm = 0; }
  return changed;
}
/** Caller-positioned directional control. Vertical list Up/Down controls belong
 * together as a centred pair beneath the list, never beside or above it.
 */
export function chevron({ kit, menu }, name, x, y, direction, disabled, onSelect, { size = 18, filled = false, popupPanel } = {}) {
  const m = metricsFor(kit), targetSize = Math.max(m.TARGET_MIN, size * 2 + strokeWidth(2.5, m)), scale = size / 18;
  const it = kit.add({ kind: 'plate', noMat: true, name, x, y, w: targetSize, h: targetSize, depth: popupPanel ? 1.25 : 1.8, disabled,
    ...(popupPanel && { panel: popupPanel, overlay: true, order: 490 }),
    draw: (g, W, H, item) => {
      const cx = W / 2, cy = H / 2;
      g.strokeStyle = item.disabled ? palette.disabled : palette.text; g.lineWidth = strokeWidth(2.5, m);
      g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.arc(cx, cy, size, 0, Math.PI * 2);
      if (filled) { g.fillStyle = palette.rowFill; g.fill(); }
      g.stroke();
      const angle = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[direction];
      g.save(); g.translate(cx, cy); g.rotate(angle);
      g.beginPath(); g.moveTo(-4 * scale, -7 * scale); g.lineTo(4 * scale, 0); g.lineTo(-4 * scale, 7 * scale); g.stroke(); g.restore();
    }, onSelect });
  disableTarget(menu, it, disabled); return it;
}
export { chevron as homeV2Chevron };
export function calibrateIcon(g, x, y, ink, size = 32) { drawCalibrationIcon(g, x - size / 2, y - size / 2, size, ink); }

export const MOUSE_WORKOUT_TOAST = 'Workouts require webcam or VR';
const notices = new WeakMap();
export function showMenuToast(kit, message) {
  notices.get(kit)?.(message);
}

export function headerToast(kit, W, H, m) {
  let toast = '', timer;
  return {
    draw(g) {
      if (!toast) return false;
      text(g, toast, W / 2, H / 2 + m.H2 * .36, { size: m.H2, align: 'center', max: W - 2 * INNER, color: palette.highlightText });
      return true;
    },
    bind(out) {
      function replaceHeader(message) {
        if (!out[0].alive || out[0].removing) return;
        toast = message;
        for (const item of out.slice(1)) item.toastMuted = Boolean(message);
        out[0].redraw();
        kit.reveal(out, { delay: 0 });
      }
      notices.set(kit, message => {
        clearTimeout(timer);
        replaceHeader(message);
        timer = setTimeout(() => replaceHeader(''), 4000);
      });
    }
  };
}

export function header({ kit }, narrow, { account = {}, utilities = [], reserveEnd = 0 } = {}) {
  const m = metricsFor(kit), layout = layoutFor(kit), W = layout.homeCentre.w, y = layout.headerY, H = layout.headerH;
  const utilityStride = utilitySize(m) + m.TARGET_GAP;
  const utilityWidth = utilities.length ? utilities.length * utilityStride + INNER : 0;
  const profileWidth = W - utilityWidth - reserveEnd;
  const notice = headerToast(kit, W, H, m);
  const out = [part(kit, 'v2-header-bg', 800, y, W, H, notice.draw, null, { pitchDegrees: 45 }),
    part(kit, 'v2-top-bar', 800 - W / 2 + profileWidth / 2, y, profileWidth, H, (g, width) => {
      const compact = m.id === 'mobile' && utilities.length >= 4;
      const radius = m.id === 'vr' ? 48 : Math.max(19, m.ICON / 2), cx = (compact ? m.TARGET_GAP : INNER) + radius;
      g.beginPath(); g.arc(cx, H / 2, radius, 0, Math.PI * 2); g.fillStyle = palette.avatarFill; g.fill();
      const icon = account.icon;
      if (icon) icon.draw(g, cx, H / 2, radius);
      else text(g, account.initial ?? String(account.label ?? '').slice(0, 1).toUpperCase(), cx, H / 2 + m.H3 * .36, { size: m.H3, align: 'center' });
      const left = cx + radius + 12;
      const nameSize = accountNameSize(m), subSize = m.id === 'vr' ? m.BODY : m.TEXT_MIN;
      const inkHeight = (nameSize + subSize) * .92;
      const lineGap = Math.max(2, Math.min(6, H - INNER * 2 - inkHeight));
      const nameY = (H - inkHeight - lineGap) / 2 + nameSize * .72;
      const subY = nameY + nameSize * .2 + lineGap + subSize * .72;
      // The first utility already has a full target gap outside the account plate.
      const max = width - left - (compact ? 0 : INNER);
      text(g, account.label ?? '', left, nameY, { size: nameSize, max });
      text(g, account.subLabel ?? '', left, subY, { size: subSize, color: palette.highlightText, max });
    }, account.onSelect, { kind: 'plate', noMat: true, depth: 1.8 })];
  hoverTip(kit, out[1], 'Personal Settings');
  const utilityParts = headerUtilities({ kit }, utilities);
  out.push(...utilityParts);
  notice.bind(out);
  return Object.assign(out, { update(patch = {}) {
    utilityParts.update(patch);
    for (const item of out.slice(0, 2)) if (item.alive && !item.removing) item.redraw();
  } });
}

/** Existing native header slots, without the account plate or header background.
 * The host owns placement lifetime/reveal/removal, just as for header() parts.
 */
export function headerUtilities({ kit }, utilities = [], menuY) {
  const m = metricsFor(kit), layout = layoutFor(kit), W = layout.homeCentre.w, y = menuY ?? layout.headerY;
  const utilityStride = utilitySize(m) + m.TARGET_GAP, out = [];
  // Legacy rows stay live until explicit publication replaces our slot; never patch host rows.
  const liveUtilities = utilities.slice();
  liveUtilities.forEach((utility, i) => {
    const target = utilitySize(m), icon = barIcon(m);
    const x = menuY == null ? 800 + W / 2 - INNER - target / 2 - (utilities.length - 1 - i) * utilityStride
      : 800 + (i - (utilities.length - 1) / 2) * (W - 2 * INNER) / utilities.length;
    const item = part(kit, `v2-utility-${utility.id}`, x, y, target, target, (g, w, h, it) => {
      const utility = liveUtilities[i];
      if (utility.selected && !it.locked) {
        const line = strokeWidth(2, m);
        rr(g, line / 2, line / 2, w - line, h - line, 13);
        g.strokeStyle = palette.highlight; g.lineWidth = line; g.stroke();
      }
      if (utility.icon === 'calibrate') calibrateIcon(g, w / 2, h / 2, palette.text, icon);
      else glyph(g, utility.icon, w / 2, h / 2, icon / 2, palette.text);
    }, utility.onSelect ? (part, input) => liveUtilities[i].onSelect?.(part, input) : undefined,
    { kind: 'plate', noMat: true, depth: menuY == null ? 1.8 : 1.5,
      ...(menuY == null ? {} : { panel: false, cropInShader: true, order: 202 }),
      locked: Boolean(utility.locked), disabled: Boolean(utility.disabled) });
    out.push(item);
    // Read the live icon so persistent mode buttons retain their native VR copy.
    const tip = () => {
      const utility = liveUtilities[i];
      if (utility.icon === 'fullscreen') return 'Fullscreen';
      if (utility.icon === 'calibrate') return 'Calibrate';
      if (utility.icon === 'volume') return 'Volume';
      if (utility.tip) return typeof utility.tip === 'function' ? utility.tip(item) : utility.tip;
      return utility.icon === 'headset' ? 'Enter VR' : utility.icon === 'exitvr' ? 'Exit VR' : '';
    };
    if (utility.tip || (utility.onSelect && tip())) hoverTip(kit, item, tip);
  });
  return Object.assign(out, { update(patch = {}) {
    for (const utility of patch.utilities ?? []) {
      const index = liveUtilities.findIndex(item => item.id === utility.id), item = out[index];
      if (!item?.alive || item.removing) continue;
      const live = { ...liveUtilities[index] };
      for (const key of ['icon', 'tip', 'onSelect', 'selected', 'locked', 'disabled']) {
        if (Object.hasOwn(utility, key)) live[key] = utility[key];
      }
      liveUtilities[index] = live;
      if (Object.hasOwn(utility, 'locked')) item.locked = Boolean(live.locked);
      if (Object.hasOwn(utility, 'disabled')) disableTarget(kit.menu, item, Boolean(live.disabled));
    }
    for (const item of out) if (item.alive && !item.removing) item.redraw();
  } });
}
const navItem = ([key, label, icon]) => ({ key, label, icon });
export const NAV_ITEMS = Object.freeze([
  ['home', 'Home', 'home'], ['search', 'Search', 'search'], ['library', 'Library', 'library'],
  ['lobby', 'Lobby', 'friends'], ['create', 'Create', 'create'], ['recordings', 'Recordings', 'record'], ['settings', 'Settings', 'settings'],
].map(navItem));
// Keep the ordered catalog when it fits; VR uses More only for two or more hidden destinations.
export const NAV_OPTIONS = {
  a: { label: 'Nav A', items: [...NAV_ITEMS.slice(0, 4), navItem(['more', 'More', 'more'])], more: NAV_ITEMS.slice(4) },
  b: { label: 'Nav B', items: [...NAV_ITEMS.slice(0, 4), navItem(['more', 'More', 'more'])], more: NAV_ITEMS.slice(4) },
};
export function navLayout(narrow, { navOption, items, more, profile = narrow ? 'mobile' : 'desktop', labelSize, width } = {}) {
  const m = sizeProfile(profile), variant = NAV_OPTIONS[navOption] ?? NAV_OPTIONS.a;
  const base = items ?? (navOption ? variant.items : NAV_ITEMS), overflow = more ?? variant.more;
  const expanded = base.some(row => row.key === 'more') ? [...base.filter(row => row.key !== 'more'), ...overflow] : base;
  const W = width ?? (narrow ? 600 : m.id === 'vr' ? 1560 : 760);
  const g = document.createElement('canvas').getContext('2d');
  if (!g) throw new Error('Menu navigation requires a Canvas 2D context');
  const widthsAt = (rows, size) => {
    g.font = `700 ${size}px ${FONT}`;
    return rows.map(row => Math.max(m.TARGET_MIN, m.ICON, Math.ceil(g.measureText(row.label).width) + 12));
  };
  const needed = (rows, size) => widthsAt(rows, size).reduce((a, b) => a + b, 0) + m.TARGET_GAP * Math.max(0, rows.length - 1) + INNER * 2;
  const preferredSize = Math.max(m.TEXT_MIN, labelSize ?? accountNameSize(m));
  let size = preferredSize;
  while (size > m.TEXT_MIN && needed(expanded, size) > W) size--;
  const fits = needed(expanded, size) <= W;
  let rows = fits ? expanded : base.some(row => row.key === 'more') ? base : variant.items;
  let hidden = fits ? [] : overflow;
  if (m.id === 'vr' && expanded.length) {
    rows = expanded; hidden = [];
    if (!fits && expanded.length > 1) {
      // A lone destination replaces More directly. If the whole catalog cannot
      // fit at the floor, retain room for More with at least two hidden entries.
      const retained = Math.max(0, expanded.length - 2);
      rows = [...expanded.slice(0, retained), navItem(['more', 'More', 'more'])];
      hidden = expanded.slice(retained);
      while (rows.length > 1 && needed(rows, m.TEXT_MIN) > W) hidden.unshift(rows.splice(rows.length - 2, 1)[0]);
    }
  }
  if (!fits || m.id === 'vr') { size = preferredSize; while (size > m.TEXT_MIN && needed(rows, size) > W) size--; }
  if (needed(rows, size) > W) throw new RangeError('Navigation does not fit the available profile width');
  const widths = widthsAt(rows, size), spare = W - needed(rows, size);
  let x = 800 - W / 2 + INNER;
  return { W, size, gap: m.TARGET_GAP, profile: m.id, more: hidden, items: rows.map((row, i) => {
    const w = widths[i] + spare / rows.length, item = { ...row, x: x + w / 2, w };
    x += w + m.TARGET_GAP; return item;
  }) };
}
function navIcon(g, icon, cx, cy, ink, m) {
  const u = barIcon(m) / 2;
  g.save(); g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = strokeWidth(u * .2, m); g.lineCap = 'round'; g.lineJoin = 'round';
  if (icon === 'home') {
    g.beginPath(); g.moveTo(cx - u, cy); g.lineTo(cx, cy - u * .92); g.lineTo(cx + u, cy);
    g.moveTo(cx - u * .75, cy - u / 6); g.lineTo(cx - u * .75, cy + u * .92); g.lineTo(cx + u * .75, cy + u * .92); g.lineTo(cx + u * .75, cy - u / 6); g.stroke();
  } else glyph(g, icon, cx, cy, u, ink);
  g.restore();
}
export function bottom(ctx, narrow, options = {}) {
  const { kit } = ctx, m = metricsFor(kit), bounds = layoutFor(kit), y = bounds.footerY;
  const requestedWidth = Math.max(bounds.centre.w, options.width ?? 0);
  const layout = navLayout(narrow, { ...options, profile: m.id, width: Math.min(bounds.width - INNER * 2, requestedWidth) });
  const rows = layout.more;
  let popup = null, anchor = null, disposed = false;
  const isMoreOpen = () => Boolean(popup?.isOpen());
  const redrawAnchor = () => { if (!disposed && anchor?.alive && !anchor.removing) anchor.redraw(); };
  const closeMore = () => popup?.close();
  const footer = [part(kit, 'v2-nav-bg', 800, y, layout.W, bounds.footerH, null, null, { pitchDegrees: -45 })];
  const targetH = bounds.footerH - 24, icon = barIcon(m);
  for (const item of layout.items) {
    const it = part(kit, `v2-nav-${item.key}`, item.x, y, item.w, targetH, (g, W, H) => {
      const selected = options.selected === item.key || (item.key === 'more' && (rows.some(row => row.key === options.selected) || isMoreOpen()));
      const ink = selected ? palette.highlightText : palette.text;
      const contentH = icon + 8 + layout.size;
      const top = (H - contentH) / 2;
      navIcon(g, item.icon, W / 2, top + icon / 2, ink, m);
      text(g, item.label, W / 2, top + icon + 8 + layout.size * .8, { size: layout.size, align: 'center', color: ink, max: W - 8 });
    }, () => {
      if (disposed) return;
      if (item.key !== 'more' || !rows.length) { closeMore(); options.onSelect?.(item.key); return; }
      if (isMoreOpen()) closeMore();
      else {
        const w = 380, h = INNER * 2 + rows.length * m.TARGET_MIN + (rows.length - 1) * m.TARGET_GAP;
        popup = modalPopup({ ...ctx, menu: ctx.menu ?? kit.menu }, { name: 'v2-more',
          x: Math.min(it.x, 800 + layout.W / 2 - w / 2), y: y - bounds.footerH / 2 - Math.max(20, m.TARGET_GAP) - h / 2, w, rows,
          selected: options.selected, labelSize: m.H3, frontFacing: m.id === 'vr', keepTargets: [it.id], onSelect: key => options.onSelect?.(key),
          onClose: () => { popup = null; redrawAnchor(); } });
      }
      redrawAnchor();
    }, { kind: 'plate', noMat: true, depth: 1.8 });
    footer.push(it); if (item.key === 'more') anchor = it;
  }
  let unsubscribe;
  const dispose = () => { if (disposed) return; disposed = true; closeMore(); unsubscribe?.(); };
  if (rows.length) unsubscribe = kit.onDispose(dispose);
  return Object.assign(footer, { closeMore, isMoreOpen, dispose, layout });
}
// Reveal a single sheet below the fixed account header. The page keeps its scroll and artwork.
function phoneBars(ctx, account, utilities, navigation) {
  const { kit } = ctx, m = metricsFor(kit), layout = layoutFor(kit);
  const { headerY: y, headerH: H, centre: { w: W } } = layout;
  const live = utilities.map(u => ({ ...u }));
  const top = y + H / 2, row = m.TARGET_MIN, stride = row + m.TARGET_GAP;
  // Seven links and one tools row fit even the shortest 1000-unit phone frame.
  const divider = INNER + NAV_ITEMS.length * stride - m.TARGET_GAP + INNER;
  const height = divider + INNER + row + INNER;
  let icons, dim, disposed = false, open = false, progress = 0;
  const isMoreOpen = () => open;
  const headerParts = header(ctx, true, { account, reserveEnd: H + m.TARGET_GAP });
  const anchor = part(kit, 'v2-hamburger', 800 + W / 2 - H / 2, y, H, H, g => {
    g.strokeStyle = isMoreOpen() ? palette.highlight : palette.text;
    g.lineWidth = 6; g.lineCap = 'round'; g.beginPath();
    for (const offset of open ? [-20, 20] : [-15, 0, 15]) {
      g.moveTo(H / 2 - 22, H / 2 + offset); g.lineTo(H / 2 + 22, H / 2 + (open ? -offset : offset));
    }
    g.stroke();
  }, toggle, { kind: 'plate', noMat: true });
  headerParts.push(anchor);
  const bars = [...headerParts];
  // Keep every overlay plate outside the retained page's panel draw group.
  const sheet = { kind: 'plate', panel: false, noMat: true, cropInShader: true, depth: 1.5, order: 202 };
  function mount() {
    // The flat camera fits height on wider phones, exposing more than the design width.
    const aspect = typeof innerWidth === 'number' ? innerWidth / innerHeight : layout.width / layout.height;
    const width = Math.max(layout.width, layout.height * aspect);
    // Keep the account and close button above one continuous face throughout the reveal.
    headerParts[0].hidden = true;
    for (const item of headerParts) item.order = 203;
    const panel = part(kit, 'v2-phone-menu', 800, y + height / 2, W, H + height, g => {
      fillPanel(g, W, H + height);
      g.fillStyle = palette.highlight;
      g.fillRect(INNER, H + divider, W - 2 * INNER, strokeWidth(2, m));
    }, undefined, { ...sheet, order: 201 });
    const links = NAV_ITEMS.map(({ key, label, icon }, i) => part(kit, `v2-nav-${key}`, 800,
      top + INNER + i * stride + row / 2, W - 2 * INNER, row, (g, w, h) => {
        const selected = navigation.selected === key, ink = selected ? palette.highlightText : palette.text;
        if (selected) rowBackground(g, w, h);
        navIcon(g, icon, INNER + m.ICON / 2, h / 2, ink, m);
        text(g, label, INNER * 2 + m.ICON, h / 2 + m.BODY * .32, { size: m.BODY, color: ink });
      }, () => { closeMore(); navigation.onSelect?.(key); }, sheet));
    icons = headerUtilities(ctx, live.map(u => ({ ...u, onSelect: u.onSelect && ((item, input) => {
      closeMore(); u.onSelect?.(item, input);
    }) })), top + divider + INNER + row / 2);
    // Hit testing takes the first matching target. Register the backdrop last but paint it first.
    dim = part(kit, 'v2-phone-dim', 800, 500, width, layout.height, (g, w, h) => {
      g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, 0, w, h);
    }, (_, input) => {
      // A resting wrist outside the sheet should not dismiss it. Mouse holds also emit dwell.
      if (input === 'dwell' && kit.menu.hands.tracking === true) return;
      closeMore();
    }, { kind: 'plate', panel: false, noMat: true, depth: 1.9, order: 200 });
    bars.push(dim, panel, ...links, ...icons);
  }
  function unmount() {
    kit.menu.app.off('update', tick);
    if (!icons) return;
    icons = null;
    headerParts[0].hidden = false;
    for (const item of headerParts) delete item.order;
    for (const item of bars.splice(headerParts.length)) kit.remove(item);
    kit.limitInputTo(null);
  }
  // One eased clip edge across all plates. No canvas repaint or layout during the tween.
  function tick(dt) {
    const step = kit.reducedMotion ? 1 : dt / .2;
    progress = open ? Math.min(1, progress + step) : Math.max(0, progress - step);
    if (!open && !progress) return unmount();
    dim.fade = 1 - (1 - progress) ** 3;
    const edge = top + height * dim.fade;
    for (let i = headerParts.length + 1; i < bars.length; i++) {
      const item = bars[i];
      item.setCrop([-4, -4, item.w + 4, edge - item.y + item.h / 2], [0, 0, 0, 0]);
    }
    if (progress === 1 && open) {
      kit.menu.app.off('update', tick);
      kit.limitInputTo([anchor, ...bars.slice(headerParts.length)]);
    }
  }
  function toggle() {
    if (disposed) return;
    open = !open;
    if (!icons) kit.batch(mount);
    anchor.redraw();
    kit.limitInputTo([anchor]);
    kit.menu.app.off('update', tick);
    kit.menu.app.on('update', tick);
    tick(0);
  }
  function closeMore() { if (open) toggle(); }
  const dispose = () => { disposed = true; open = false; unmount(); unsubscribe(); };
  const unsubscribe = kit.onDispose(dispose);
  return Object.assign(bars, { layout, closeMore, isMoreOpen, dispose, update(patch = {}) {
    if (Object.hasOwn(patch, 'selected')) { navigation.selected = patch.selected; closeMore(); }
    for (const change of patch.utilities ?? []) {
      const utility = live.find(u => u.id === change.id);
      if (!utility) continue;
      Object.assign(utility, change);
    }
    headerParts.update(patch);
    icons?.update({ utilities: (patch.utilities ?? []).map(({ onSelect, ...state }) => state) });
  } });
}
export function buildHomeV2Bars(ctx, { account, utilities = [], items, selected, onSelect, phoneNavigation = false, ...footerOptions } = {}) {
  const narrow = metricsFor(ctx.kit).id === 'mobile';
  const navigation = { ...footerOptions, items, selected, onSelect };
  if (metricsFor(ctx.kit).phonePortrait && !items && (phoneNavigation || selected === 'friends' || selected === 'home' || selected === 'search' || selected === 'library' || selected === 'lobby' || selected === 'recordings' || selected === 'settings' || selected === 'create')) return phoneBars(ctx, account ?? {}, utilities, navigation);
  const top = header(ctx, narrow, { account, utilities }), footer = bottom(ctx, narrow, navigation);
  const bars = [...top, ...footer];
  return Object.assign(bars, { closeMore: footer.closeMore, isMoreOpen: footer.isMoreOpen, dispose: footer.dispose, layout: layoutFor(ctx.kit),
    update(patch = {}) {
      const selectionChanged = Object.hasOwn(patch, 'selected') && navigation.selected !== patch.selected;
      if (Object.hasOwn(patch, 'selected')) { navigation.selected = patch.selected; footer.closeMore(); }
      top.update(patch);
      // Utility updates never change navigation ink. The first part is the static background.
      if (selectionChanged) for (const item of footer.slice(1)) if (item.alive && !item.removing) item.redraw();
    },
  });
}
