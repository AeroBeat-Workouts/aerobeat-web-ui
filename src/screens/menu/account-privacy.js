// @ts-check
// Account sharing Privacy body. Values, restrictions, persistence and chrome are host-owned.
import { part, button, chevron, disableTarget, movingPart, scrollMotion, attachScrollTicker,
  T, FONT, palette, rr, toggle, wrapLines, strokeWidth } from '../../menu-kit/index.js';

/**
 * @param {{kit:object,menu?:object}} context Existing host kit and runtime.
 * @param {{model:import('./account-privacy-contracts.js').AccountPrivacyModel,actions:import('./account-privacy-contracts.js').AccountPrivacyActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createAccountPrivacyScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions, offset = 0;
  const PAD = 24, SWITCH = 1.4;
  const measure = document.createElement('canvas').getContext('2d');
  function width(text, size, weight = 700) {
    measure.font = `${weight} ${size}px ${FONT}`;
    return measure.measureText(text).width;
  }
  function rowLayout(entry, w, m) {
    const { BODY, TEXT_MIN, TARGET_MIN } = m;
    const lockWidth = entry.lockLabel ? width(entry.lockLabel, TEXT_MIN) + 28 : 0;
    const room = Math.max(1, w - PAD * 2 - (lockWidth ? lockWidth + 14 : 0) - 54 * SWITCH - 16);
    const sizes = [BODY, Math.round((BODY + TEXT_MIN) / 2), TEXT_MIN];
    const size = sizes.find(s => width(entry.label, s) <= room) ?? TEXT_MIN;
    const labels = width(entry.label, size) <= room ? [entry.label] : wrapLines(measure, entry.label, room, { size: TEXT_MIN, weight: 700 });
    const subs = entry.sub ? wrapLines(measure, entry.sub, room, { size: TEXT_MIN, weight: 400 }) : [];
    const lineSize = labels.length > 1 ? TEXT_MIN : size;
    return { room, labels, subs, size: lineSize, lockWidth,
      h: Math.max(TARGET_MIN, Math.ceil(16 + labels.length * lineSize * 1.2 + subs.length * TEXT_MIN * 1.24 + 12)) };
  }
  function geometry(s) {
    const m = kit.metrics, L = kit.layout, c = L.centre;
    const w = m.id === 'desktop' ? Math.min(1300, L.width - 2 * L.inset) : c.w, inner = w - PAD * 2;
    const message = s.message ? wrapLines(measure, s.message, inner, { size: m.TEXT_MIN, weight: 400 }).slice(0, 2) : [];
    const top = c.top + (message.length ? 130 + (message.length - 1) * 32 : 96), bottom = c.bottom - PAD;
    const colW = (inner - m.TARGET_GAP) / 2;
    const half = [s.preferences.slice(0, 4), s.preferences.slice(4)];
    const total = entries => entries.reduce((sum, entry) => sum + rowLayout(entry, colW, m).h, 0) + m.TARGET_GAP * Math.max(0, entries.length - 1);
    const columns = m.id !== 'mobile' && Math.max(...half.map(total)) <= bottom - top + 0.5;
    const rowW = columns ? colW : inner, layouts = s.preferences.map(entry => rowLayout(entry, rowW, m));
    const tops = []; let y = 0;
    layouts.forEach((r, i) => { if (columns && i === 4) y = 0; tops.push(y); y += r.h + m.TARGET_GAP; });
    const allHeight = layouts.reduce((sum, r) => sum + r.h, 0) + m.TARGET_GAP * Math.max(0, layouts.length - 1);
    const scroll = !columns && allHeight > bottom - top + 0.5;
    let h = bottom - top;
    if (scroll) {
      h -= m.TARGET_MIN + m.TARGET_GAP;
      let used = 0;
      for (const row of layouts) { const next = used + (used ? m.TARGET_GAP : 0) + row.h; if (next > h + 0.5) break; used = next; }
      h = Math.min(h, Math.max(Math.min(layouts[0]?.h ?? 0, h), used));
    }
    let limit = 0;
    if (scroll) while (limit < layouts.length - 1 && allHeight - tops[limit] > h + 0.5) limit++;
    const shape = [m.id, L.width, L.height, c.x, c.top, c.h, c.w, w, top, h, columns, Boolean(s.showBack), ...s.preferences.flatMap((e, i) => [e.id, layouts[i].h])];
    return { m, c, w, inner, top, h, rowW, layouts, tops, scroll, limit, columns, message, shape };
  }
  function install(next) {
    const saved = offset; let candidate;
    try { candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offset = saved; throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial) {
    let snapshot = initial, dead = false, stopTick, panel, back;
    const geo = geometry(snapshot), { m, c, w, inner, top, h, rowW, layouts, tops, scroll, limit, columns } = geo;
    const before = new Set(kit.items), owned = [], rows = [], motions = new Set(), scrollParts = new Set();
    const ctx = { kit, menu }, left = c.x - inner / 2;
    const viewport = { x: left, y: top, w: inner, h };
    offset = Math.max(0, Math.min(limit, offset));
    let motion;
    const restricted = entry => entry.disabled || Boolean(entry.lockLabel) || !actions.setPreference;
    function paintRows(value = 0, busy = false) {
      const i = Math.floor(value), pos = value >= limit ? (tops[limit] ?? 0) : tops[i] + (tops[i + 1] - tops[i]) * (value - i);
      rows.forEach(row => {
        row.place(row.x, top + tops[row.index] + layouts[row.index].h / 2 - (scroll ? pos : 0), busy);
        if (restricted(snapshot.preferences[row.index])) disableTarget(menu, row.it, true);
        // Restrictions disable input without dimming the reason or clipping artwork.
        row.it.fade = (row.it.disabled ? 1 / 0.45 : 1) * (row.it.baseFade ?? 1);
      });
    }
    function remove() {
      if (dead) return; dead = true; stopTick?.();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      motions.clear(); scrollParts.clear(); rows.length = 0;
    }
    try {
      panel = part(kit, 'privacy-panel', c.x, c.y, w, c.h, (g, W) => {
        T(g, 'Privacy', PAD, 66, { size: m.H2, color: palette.text, max: W - PAD * 2 });
        const lines = snapshot.message ? wrapLines(g, snapshot.message, inner, { size: m.TEXT_MIN, weight: 400 }).slice(0, 2) : [];
        lines.forEach((line, i) => T(g, line, PAD, 106 + i * 32, { size: m.TEXT_MIN, weight: 400, color: palette.mutedText, max: inner }));
      }, undefined, { v2Centre: true });
      snapshot.preferences.forEach((entry, index) => {
        const x = columns ? left + rowW / 2 + (index < 4 ? 0 : rowW + m.TARGET_GAP) : c.x;
        const it = part(kit, `privacy-${entry.id}`, x, top + tops[index] + layouts[index].h / 2, rowW, layouts[index].h,
          (g, W, H) => {
            const live = snapshot.preferences[index], r = rowLayout(live, W, m);
            rr(g, 0, 0, W, H, 16); g.fillStyle = palette.rowFill; g.fill();
            let right = W - PAD;
            if (live.lockLabel) {
              rr(g, right - r.lockWidth, H / 2 - 20, r.lockWidth, 40, 20);
              g.strokeStyle = palette.highlight; g.lineWidth = strokeWidth(2, m); g.stroke();
              T(g, live.lockLabel, right - r.lockWidth / 2, H / 2 + 9, { size: m.TEXT_MIN, color: palette.highlight, align: 'center' });
              right -= r.lockWidth + 14;
            }
            toggle(g, right - 54 * SWITCH, H / 2 - 15 * SWITCH, live.value, { locked: Boolean(live.lockLabel), scale: SWITCH });
            const block = r.labels.length * r.size * 1.2 + r.subs.length * m.TEXT_MIN * 1.24;
            let y = (H - block) / 2;
            r.labels.forEach(line => { T(g, line, PAD, y + r.size * 0.95, { size: r.size, color: palette.text, max: r.room }); y += r.size * 1.2; });
            r.subs.forEach((line, i) => T(g, line, PAD, y + m.TEXT_MIN + i * m.TEXT_MIN * 1.24, { size: m.TEXT_MIN, weight: 400, color: palette.mutedText, max: r.room }));
          }, (nativePart, input) => {
            const live = snapshot.preferences[index];
            if (!dead && !removed && !nativePart.disabled && !restricted(live)) actions.setPreference?.(live.id, !live.value, nativePart, input);
          }, { kind: 'plate', noMat: true, depth: 1.72 });
        it.preferenceId = entry.id; it.panel = panel; it.scrollViewports = [viewport];
        rows.push({ it, x, index, place: movingPart(ctx, it, viewport, scrollParts) });
      });
      motion = scrollMotion(menu, offset, limit, value => { offset = value; }, paintRows, motions, panel, { axis: 'y', viewports: [viewport], stops: tops.length ? tops.slice(0, limit + 1) : [0], owner: panel, depth: 1.72 });
      if (scroll) {
        const stride = Math.max(100, m.TARGET_MIN + m.TARGET_GAP), y = top + h + m.TARGET_GAP + m.TARGET_MIN / 2;
        motion.arrows = [chevron(ctx, 'privacy-list-up', c.x - stride / 2, y, 'up', false, () => motion.move(-1)),
          chevron(ctx, 'privacy-list-down', c.x + stride / 2, y, 'down', false, () => motion.move(1))];
        motion.arrows.forEach(it => { it.panel = panel; scrollParts.add(it); });
      }
      if (snapshot.showBack) {
        back = button(kit, 'back', kit.layout.left + 220, kit.layout.footerY, 240, m.TARGET_MIN, 'Back', (nativePart, input) => {
          if (!dead && !removed && !nativePart.disabled) actions.back?.(nativePart, input);
        }, false, false, { labelSize: m.BODY });
        disableTarget(menu, back, !actions.back);
      }
      motion.paint();
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      stopTick = attachScrollTicker(menu, motions, scrollParts);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned,
      matches(next) { const shape = geometry(next).shape; return shape.length === geo.shape.length && shape.every((v, i) => v === geo.shape[i]); },
      update(next) {
        const prior = snapshot; snapshot = next;
        if (prior.message !== next.message) panel.redraw();
        rows.forEach(({ it, index }) => {
          const a = prior.preferences[index], b = next.preferences[index];
          if (a.label !== b.label || a.sub !== b.sub || a.value !== b.value || a.disabled !== b.disabled || a.lockLabel !== b.lockLabel) it.redraw();
        });
        motion.paint();
      },
      reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model);
  return {
    get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { if (current.matches(next)) current.update(next); else install(next); } },
    remove() { if (!removed) { removed = true; current.remove(); } },
  };
}
