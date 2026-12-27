// @ts-check
// Supplied informational notice. Host shell owns Next/Back and all policy.
import { onboardingPanel, T, FONT, wrapLines, palette, disableTarget,
  movingPart, scrollMotion, attachScrollTicker, homeV2Chevron } from '../../menu-kit/index.js';

/**
 * @param {{kit:object,menu?:object}} context Existing host kit/runtime only.
 * @param {{model:import('./age-notice-contracts.js').AgeNoticeModel}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createAgeNoticeScreen({ kit, menu = kit.menu }, { model }) {
  let current, removed = false, revealed = false, revealOptions, offset = 0;
  const measure = document.createElement('canvas').getContext('2d');
  function wrap(value, width, size, weight) {
    if (value == null || value === '') return [];
    const out = [];
    for (const line of wrapLines(measure, value, width, { size, weight })) {
      measure.font = `${weight} ${size}px ${FONT}`;
      let chunk = '';
      for (const char of Array.from(line)) {
        if (chunk && measure.measureText(chunk + char).width > width) { out.push(chunk); chunk = ''; }
        chunk += char;
      }
      if (chunk) out.push(chunk);
    }
    return out;
  }
  function geometry(s) {
    const m = kit.metrics, c = kit.layout.centre, width = c.w - 80;
    const headlinePitch = Math.round(m.H1 * 1.25), secondary = m.BODY;
    let headline = wrap(s.headline, width, m.H1, 700);
    // Canonical balanced wrapping: narrow only while retaining the line count.
    for (let room = c.w - 100; room > 200 && headline.length > 1; room -= 20) {
      const next = wrap(s.headline, room, m.H1, 700);
      if (next.length > headline.length) break;
      headline = next;
    }
    const detail = wrap(s.detail, width, secondary, 700);
    function node(key, copy, baseline, size, pitch) {
      const first = size * .95 + 8;
      return { key, copy, top: baseline - first, h: first + Math.max(0, copy.length - 1) * pitch + size * .3 + 8,
        first, size, pitch };
    }
    const baseline = m.phonePortrait ? 86 : 190;
    const nodes = [node('age-notice-headline', headline, baseline, m.H1, headlinePitch),
      node('age-notice-detail', detail, baseline + Math.max(0, headline.length - 1) * headlinePitch + 28 + secondary,
        secondary, Math.round(secondary * 1.3))];
    const start = 25, contentEnd = Math.max(...nodes.map(n => n.top + n.h));
    const scroll = !m.phonePortrait && contentEnd > c.h - 25;
    const viewH = Math.max(m.TARGET_MIN, Math.min(contentEnd - start, c.h - 50 - (scroll ? m.TARGET_MIN + m.TARGET_GAP : 0)));
    const limit = Math.max(0, contentEnd - start - viewH), stops = [0];
    const pageStep = Math.max(m.TARGET_MIN, viewH - Math.max(m.TARGET_GAP, headlinePitch, Math.round(secondary * 1.3)));
    for (const n of nodes) for (let at = n.top - start; at < n.top + n.h - start; at += pageStep) {
      const next = Math.min(limit, at); if (next > stops[stops.length - 1]) stops.push(next);
    }
    if (limit > stops[stops.length - 1]) stops.push(limit);
    const shape = JSON.stringify([Object.values(m), c, scroll, viewH, nodes.map(n => [n.key, n.top, n.h])]);
    return { m, c, nodes, start, viewH, scroll, stops, shape };
  }
  function install(geo) {
    const saved = offset; let candidate;
    try { candidate = buildBody(geo); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offset = saved; throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initialGeometry) {
    let geo = initialGeometry, dead = false, stopTick, motion;
    const before = new Set(kit.items), owned = [], bindings = [], motions = new Set(), moving = new Set(), m = geo.m;
    let panel;
    function remove() {
      if (dead) return; dead = true; stopTick?.();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      motions.clear(); moving.clear(); bindings.length = 0;
    }
    try {
      panel = onboardingPanel(kit, 'ob-panel', null, {});
      const viewport = { x: panel.x - geo.c.w / 2 + 25, y: geo.c.top + geo.start, w: geo.c.w - 50, h: geo.viewH };
      geo.nodes.forEach((n, index) => {
        const read = () => geo.nodes[index], signature = () => JSON.stringify(read());
        const it = kit.add({ kind: 'plate', noMat: true, panel, name: n.key, x: panel.x,
          y: geo.c.top + n.top + n.h / 2, w: geo.c.w - 50, h: n.h, depth: 1.72,
          draw: (g, W) => {
            const value = read();
            value.copy.forEach((line, i) => T(g, line, W / 2, value.first + i * value.pitch,
              { size: value.size, weight: 700, align: 'center', color: palette.text }));
          } });
        it.scrollViewports = [viewport];
        bindings.push({ it, index, signature, previous: signature(), move: movingPart({ kit, menu }, it, viewport, moving) });
      });
      const apply = (value, busy) => {
        const at = Math.floor(value), last = geo.stops.length - 1;
        const position = at >= last ? geo.stops[last] : geo.stops[at] + (geo.stops[at + 1] - geo.stops[at]) * (value - at);
        for (const b of bindings) { const n = geo.nodes[b.index]; b.move(panel.x, geo.c.top + n.top + n.h / 2 - position, busy); }
      };
      motion = scrollMotion(menu, offset, geo.stops.length - 1, value => { offset = value; }, apply, motions, panel, { axis: 'y', viewports: [viewport], stops: geo.stops, owner: panel, depth: 1.72 });
      if (geo.scroll) {
        const y = viewport.y + viewport.h + m.TARGET_GAP + m.TARGET_MIN / 2, stride = m.TARGET_MIN + m.TARGET_GAP;
        motion.arrows = [homeV2Chevron({ kit, menu }, 'age-notice-up', panel.x - stride / 2, y, 'up', false, () => { if (!dead && !removed) motion.move(-1); }),
          homeV2Chevron({ kit, menu }, 'age-notice-down', panel.x + stride / 2, y, 'down', false, () => { if (!dead && !removed) motion.move(1); })];
        motion.arrows.forEach(it => { it.panel = panel; moving.add(it); });
      }
      motion.reset(offset);
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      stopTick = attachScrollTicker(menu, motions, moving);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned, matches(nextGeo) { return geo.shape === nextGeo.shape; },
      update(nextGeo) {
        geo = nextGeo; motion.paint();
        for (const b of bindings) { const next = b.signature(); if (next !== b.previous) { b.previous = next; b.it.redraw(); } }
      }, reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(geometry(model));
  const phoneWindow = menu.xr?.active ? null : globalThis.window; // g3w1d: rotation can cross portrait/desktop.
  function resize() {
    if (removed) return;
    const geo = geometry(model);
    if (!current.matches(geo)) { offset = 0; install(geo); }
  }
  phoneWindow?.addEventListener('resize', resize);
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { const geo = geometry(next); if (current.matches(geo)) current.update(geo); else install(geo); model = next; } },
    remove() { if (!removed) { removed = true; phoneWindow?.removeEventListener('resize', resize); current.remove(); } } };
}
