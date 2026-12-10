// @ts-check
// Safety body and owned reason/confirmation views. All policy and outcomes remain host-owned.
import { part, T, FONT, rr, palette, wrapLines, disableTarget, movingPart,
  scrollMotion, attachScrollTicker, homeV2Chevron } from '../../menu-kit/index.js';

/**
 * @param {{kit:object,menu?:object}} context Existing host kit/runtime.
 * @param {{model:import('./safety-contracts.js').SafetyModel,actions:import('./safety-contracts.js').SafetyActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createSafetyScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions, offset = 0;
  const PAD = 24, ctx = { kit, menu }, measure = document.createElement('canvas').getContext('2d');
  const signature = value => JSON.stringify(value);
  const sizeFor = (role, m) => role === 'small' ? m.TEXT_MIN : role === 'title' ? m.H2 : m.BODY;
  function lines(items, width, m, fill) {
    let y = fill ? 18 : 0; const out = [];
    for (const item of items) {
      const size = sizeFor(item.role, m), weight = item.weight ?? 400;
      for (const text of wrapLines(measure, item.text, width - (fill ? PAD * 2 : 0), { size, weight })) {
        out.push({ ...item, text, size, weight, y: y + size * 0.95 }); y += size * 1.32;
      }
    }
    return { lines: out, h: y + (fill ? 18 : 0) };
  }
  function geometry(s) {
    const m = kit.metrics, c = kit.layout.centre, narrow = m.id === 'mobile', manage = s.view === 'manage';
    const w = m.id === 'desktop' ? Math.min(manage ? 1300 : 760, kit.layout.width - 2 * kit.layout.inset) : c.w, inner = w - PAD * 2;
    const subtitle = s.subtitle ? wrapLines(measure, s.subtitle, inner, { size: m.TEXT_MIN, weight: 400, role: 'subtitle' }).slice(0, 2) : [];
    const contentTop = c.top + (subtitle.length ? 130 + (subtitle.length - 1) * 32 : 96), gap = narrow ? m.TARGET_GAP : 30;
    const specs = [], hit = m.TARGET_MIN;
    const textRow = (key, read, fill = false, before = 0, after = 0) => {
      const layout = lines(read(s), inner, m, fill);
      if (layout.h > 0) specs.push({ key, kind: 'text', read, fill, h: layout.h, before, after });
    };
    const buttons = (key, entries, before = 0, after = 0) => { specs.push({ key, kind: 'buttons', entries, h: hit, before, after }); };
    if (manage) {
      for (let start = 0; start < s.athletes.length; start += 3) {
        const indices = Array.from({ length: Math.min(3, s.athletes.length - start) }, (_, i) => start + i);
        buttons(`athletes-${start}`, indices.map(index => ({ key: `safety-athlete-${index}`, id: s.athletes[index].id,
          read: next => ({ ...next.athletes[index], primary: next.athletes[index].id === next.selected?.id }),
          blocked: next => next.athletes[index]?.enabled !== true || !actions.chooseAthlete,
          invoke: (next, nativePart, input) => actions.chooseAthlete?.(next.athletes[index].id, nativePart, input) })), 0, m.TARGET_GAP);
      }
      // Preserve the authored 30px wide gap after the last athlete row.
      if (specs.length) specs.at(-1).after = gap;
      if (s.selected) {
        textRow('safety-status', next => [
          ...(!narrow ? [{ text: next.selected.label, role: 'title', weight: 700 }] : []),
          ...(next.selected.status ? [{ text: next.selected.status, role: 'body', tone: narrow ? 'text' : 'muted' }] : []),
        ], true, 0, gap);
        buttons('actions', ['mute', 'block', 'report'].map(key => ({ key: `safety-${key}`, read: next => next.controls[key] ?? { label: '' },
          blocked: next => {
            return next.controls[key]?.enabled !== true || !next.selected || (key === 'mute'
              ? typeof next.selected.muted !== 'boolean' || !actions.setMuted
              : key === 'block' ? typeof next.selected.blocked !== 'boolean' || !actions.requestBlock : !actions.requestReport);
          },
          invoke: (next, nativePart, input) => {
            if (key === 'mute') actions.setMuted?.(next.selected.id, !next.selected.muted, nativePart, input);
            else if (key === 'block') actions.requestBlock?.(next.selected.id, next.selected.blocked ? 'unblock' : 'block', nativePart, input);
            else actions.requestReport?.(next.selected.id, nativePart, input);
          } })), 0, gap);
        textRow('safety-history', next => next.history);
      } else textRow('safety-empty', next => next.emptyMessage ? [{ text: next.emptyMessage }] : [], false, 24);
    } else if (s.view === 'report') {
      s.reasons.forEach((reason, index) => buttons(`reason-${index}`, [{ key: `safety-reason-${index}`, id: reason.id, read: next => next.reasons[index],
        blocked: next => !next.selected || next.reasons[index].enabled !== true || !actions.chooseReason,
        invoke: (next, nativePart, input) => actions.chooseReason?.(next.selected.id, next.reasons[index].id, nativePart, input) }], index ? 0 : 24, m.TARGET_GAP));
      if (!s.reasons.length) textRow('safety-empty', next => next.emptyMessage ? [{ text: next.emptyMessage }] : [], false, 24);
    } else if (s.view === 'confirm') textRow('safety-confirm-body', next => next.confirmation, true, 24);
    else throw new TypeError('Unknown supplied Safety view');
    const footerTop = s.view === 'confirm' ? c.bottom - PAD - hit - m.TARGET_GAP : c.bottom - PAD;
    const full = footerTop - contentTop, tops = []; let total = 0;
    for (const spec of specs) { total += spec.before; tops.push(total); total += spec.h + spec.after; }
    if (specs.length) total -= specs.at(-1).after;
    const scroll = total > full + 0.5, h = full - (scroll ? hit + m.TARGET_GAP : 0);
    let limit = 0; while (limit < specs.length - 1 && total - tops[limit] + (tops[0] ?? 0) > h + 0.5) limit++;
    return { m, c, w, inner, narrow, subtitle, contentTop, specs, tops, scroll, h, limit,
      shape: signature([m, c.x, c.top, c.bottom, w, contentTop, h, s.view, specs.map(sp => [sp.key, sp.h, sp.before, sp.after, sp.entries?.map(e => [e.key, e.id])])]) };
  }
  function install(next) {
    const saved = offset; let candidate;
    try { candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offset = saved; throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial) {
    let snapshot = initial, dead = false, stopTick, motion;
    const geo = geometry(initial), { m, c, w, inner, contentTop, specs, tops, scroll, h, limit } = geo;
    const before = new Set(kit.items), owned = [], bindings = [], gates = [], rows = [], motions = new Set(), moving = new Set();
    const viewport = { x: c.x - inner / 2, y: contentTop, w: inner, h };
    const globalBlocked = () => Boolean(snapshot.disabled || snapshot.busy);
    const bind = (it, read) => { bindings.push({ it, read, previous: signature(read(snapshot)) }); return it; };
    const tone = value => value === 'error' ? (palette.name === 'light' ? '#B3261E' : '#FF8A80') : value === 'muted' ? palette.mutedText : value === 'highlight' ? palette.highlight : palette.text;
    function button(entry, x, y, width) {
      const it = bind(kit.add({ kind: 'plate', noMat: true, name: entry.key, label: entry.read(snapshot).label ?? '', x, y, w: width, h: m.TARGET_MIN, depth: 1.69,
        draw: (g, W, H, item) => {
          const live = entry.read(snapshot), label = live.label ?? '', primary = live.primary && !item.disabled;
          item.label = label;
          item.fade = item.disabled ? 1 / 0.45 : 1;
          rr(g, 0, 0, W, H, 18); g.fillStyle = primary ? palette.cta : palette.rowFill; g.fill();
          let size = m.BODY; measure.font = `700 ${size}px ${FONT}`;
          while (size > m.TEXT_MIN && measure.measureText(label).width > W - 40) { size--; measure.font = `700 ${size}px ${FONT}`; }
          T(g, label, W / 2, H / 2 + size * 0.36, { size, align: 'center', color: primary ? palette.ctaText : item.disabled ? palette.mutedText : palette.text, max: W - 24 });
        }, onSelect: (nativePart, input) => {
          if (!dead && !removed && !nativePart.disabled && !globalBlocked() && !entry.blocked(snapshot)) entry.invoke(snapshot, nativePart, input);
        } }), entry.read);
      gates.push({ it, blocked: () => entry.blocked(snapshot) });
      if (entry.id != null) it.safetyId = entry.id;
      return it;
    }
    function sync() {
      for (const { it, blocked } of gates) {
        const clipped = it.scrollViewports && (motion?.busy || it.hidden || it.x - it.w / 2 < viewport.x - 0.01 || it.x + it.w / 2 > viewport.x + viewport.w + 0.01 || it.y - it.h / 2 < viewport.y - 0.01 || it.y + it.h / 2 > viewport.y + viewport.h + 0.01);
        if (disableTarget(menu, it, Boolean(globalBlocked() || blocked() || clipped))) it.redraw();
      }
    }
    function remove() { if (dead) return; dead = true; stopTick?.(); for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); } moving.clear(); motions.clear(); }
    try {
      const panel = bind(part(kit, 'safety-panel', c.x, (c.top + c.bottom) / 2, w, c.bottom - c.top, (g, W) => {
        measure.font = `700 ${m.H2}px ${FONT}`; const size = measure.measureText(snapshot.title).width <= inner ? m.H2 : m.H3;
        T(g, snapshot.title, PAD, 66, { size, color: palette.text, max: inner });
        const subtitles = snapshot.subtitle ? wrapLines(g, snapshot.subtitle, inner, { size: m.TEXT_MIN, weight: 400, role: 'subtitle' }).slice(0, 2) : [];
        subtitles.forEach((text, i) => T(g, text, PAD, 106 + i * 32, { size: m.TEXT_MIN, weight: 400, role: 'subtitle', color: palette.mutedText, max: W - PAD * 2 }));
      }, undefined, { v2Centre: true }), next => [next.title, next.subtitle]);
      specs.forEach((spec, index) => {
        const y = contentTop + tops[index] + spec.h / 2, parts = [];
        if (spec.kind === 'text') {
          const it = bind(kit.add({ kind: 'plate', noMat: true, name: spec.key, x: c.x, y, w: inner, h: spec.h, depth: 1.72, draw: (g, W, H) => {
            if (spec.fill) { rr(g, 0, 0, W, H, 16); g.fillStyle = palette.rowFill; g.fill(); }
            for (const line of lines(spec.read(snapshot), W, m, spec.fill).lines) T(g, line.text, spec.fill ? PAD : 0, line.y, { size: line.size, weight: line.weight, color: tone(line.tone), max: W - (spec.fill ? PAD * 2 : 0) });
          } }), spec.read); parts.push(it);
        } else {
          // Athlete/action rows retain the authored thirds, even when fewer chips are supplied.
          const cols = snapshot.view === 'manage' ? 3 : 1, width = (inner - m.TARGET_GAP * (cols - 1)) / cols;
          if (width < m.TARGET_MIN) throw new RangeError('Safety row cannot retain the native minimum target width');
          spec.entries.forEach((entry, i) => parts.push(button(entry, c.x - inner / 2 + width / 2 + i * (width + m.TARGET_GAP), y, width)));
        }
        for (const it of parts) { it.panel = panel; if (scroll) it.scrollViewports = [viewport]; rows.push({ it, index, x: it.x, place: scroll ? movingPart(ctx, it, viewport, moving) : null }); }
      });
      if (scroll) {
        const pos = value => { const i = Math.floor(value); return (i >= limit ? tops[limit] ?? 0 : tops[i] + (tops[i + 1] - tops[i]) * (value - i)) - (tops[0] ?? 0); };
        motion = scrollMotion(menu, offset, limit, value => { offset = value; }, (value, busy) => {
          rows.forEach(row => row.place(row.x, contentTop + tops[row.index] + specs[row.index].h / 2 - pos(value), busy));
          sync();
        }, motions, panel, { axis: 'y', viewports: [viewport], stops: tops.slice(0, limit + 1).map(top => top - (tops[0] ?? 0)), owner: panel, depth: rows[0]?.it.depth });
        const dx = Math.max(55, (m.TARGET_MIN + m.TARGET_GAP) / 2), y = contentTop + h + m.TARGET_GAP + m.TARGET_MIN / 2;
        motion.arrows = ['up', 'down'].map((direction, i) => { const it = homeV2Chevron(ctx, `safety-list-${direction}`, c.x + (i ? dx : -dx), y, direction, false,
          () => { if (!dead && !removed) motion.move(i ? 1 : -1); }); it.panel = panel; moving.add(it); return it; });
        motion.reset(offset);
      }
      if (snapshot.view === 'confirm') {
        const width = Math.min(400, (inner - m.TARGET_GAP) / 2), y = c.bottom - PAD - m.TARGET_MIN / 2;
        const x0 = c.x + inner / 2 - 2 * width - m.TARGET_GAP;
        const confirmBlocked = () => {
          const selected = snapshot.selected, op = snapshot.operation;
          return snapshot.controls.confirm?.enabled !== true || !selected || (op === 'report'
            ? typeof snapshot.reasonId !== 'string' || !actions.sendReport : (op !== 'block' && op !== 'unblock') || !actions.confirmBlock);
        };
        const entries = [
          { key: 'safety-confirm-cancel', read: next => next.controls.cancel ?? { label: '' }, blocked: () => snapshot.controls.cancel?.enabled !== true || !actions.cancel,
            invoke: (next, nativePart, input) => actions.cancel?.(next.selected?.id ?? null, nativePart, input) },
          { key: 'safety-confirm-yes', read: next => ({ ...next.controls.confirm, primary: true }), blocked: confirmBlocked,
            invoke: (next, nativePart, input) => { if (next.operation === 'report') actions.sendReport?.(next.selected.id, next.reasonId, nativePart, input); else actions.confirmBlock?.(next.selected.id, next.operation, nativePart, input); } },
        ];
        entries.forEach((entry, i) => { const it = button(entry, x0 + width / 2 + i * (width + m.TARGET_GAP), y, width); it.panel = panel; });
      }
      sync();
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      if (scroll) stopTick = attachScrollTicker(menu, motions, moving);
    } catch (error) { for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it); remove(); throw error; }
    return { parts: owned, matches(next) { return geometry(next).shape === geo.shape; },
      update(next) {
        snapshot = next;
        for (const binding of bindings) { const value = signature(binding.read(next)); if (value !== binding.previous) { binding.previous = value; binding.it.redraw(); } }
        sync();
      }, reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model);
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { if (current.matches(next)) current.update(next); else install(next); } },
    remove() { if (!removed) { removed = true; current.remove(); } } };
}
