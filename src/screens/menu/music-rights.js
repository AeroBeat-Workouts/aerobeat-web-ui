// @ts-check
// Supplied acknowledgement body; the host owns legal truth, saves and Next.
import { onboardingPanel, T, textFont, rr, wrapLines, palette, strokeWidth,
  disableTarget, movingPart, scrollMotion, attachScrollTicker, homeV2Chevron } from '../../menu-kit/index.js';

/**
 * @param {{kit:object,menu?:object}} context Existing host kit only.
 * @param {{model:import('./music-rights-contracts.js').MusicRightsModel,actions?:import('./music-rights-contracts.js').MusicRightsActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createMusicRightsScreen({ kit, menu = kit.menu }, { model, actions = {} }) {
  let current, removed = false, revealed = false, revealOptions, offset = 0;
  const measure = document.createElement('canvas').getContext('2d');
  const blocked = s => s.available !== true || s.busy !== false || s.disabled !== false
    || typeof s.checked !== 'boolean' || typeof actions.setChecked !== 'function';
  function wrap(value, width, size, weight, role = undefined) {
    if (value == null || value === '') return [];
    const out = [];
    for (const line of wrapLines(measure, value, width, { size, weight, role })) {
      measure.font = textFont({ size, weight, role });
      let chunk = '';
      for (const char of Array.from(line)) {
        if (chunk && measure.measureText(chunk + char).width > width) { out.push(chunk); chunk = ''; }
        chunk += char;
      }
      if (chunk) out.push(chunk);
    }
    return out;
  }
  function ascent(value, size, weight, role = undefined) {
    measure.font = textFont({ size, weight, role }); measure.textBaseline = 'alphabetic';
    return measure.measureText(value ?? '').actualBoundingBoxAscent;
  }
  function geometry(s) {
    const m = kit.metrics, c = kit.layout.centre, w = c.w - 80;
    function heading(key, value, top, size, weight, muted, role = undefined) {
      const copy = wrap(value, w, size, weight, role), first = Math.max(size, key === 'rights-title' ? 38 : 0, ascent(value, size, weight, role));
      const pitch = Math.ceil(size * 1.32), h = copy.length ? first + (copy.length - 1) * pitch + size * .3 : 0;
      return { key, top, w, h, copy, first, pitch, size, weight, muted, role };
    }
    const title = heading('rights-title', s.title, 24, m.H3, 700, false);
    const subtitle = heading('rights-subtitle', s.subtitle, Math.max(100 - m.TEXT_MIN, title.top + title.h + 12), m.TEXT_MIN, 400, true, 'subtitle');
    const statement = wrap(s.statement, w - 108, m.BODY, 700), guidance = wrap(s.guidance, w - 48, m.TEXT_MIN, 400);
    const first = Math.max(50, 24 + ascent(s.statement, m.BODY, 700)), pitch = Math.ceil(m.BODY * 1.32);
    const last = statement.length ? first + (statement.length - 1) * pitch : 0;
    const noteFirst = Math.max(120, last + m.BODY * .3 + 16 + ascent(s.guidance, m.TEXT_MIN, 400)), notePitch = Math.ceil(m.TEXT_MIN * 1.32);
    const end = guidance.length ? noteFirst + (guidance.length - 1) * notePitch + m.TEXT_MIN * .3 : Math.max(60, last + m.BODY * .3);
    const row = { key: 'rights-checkbox', checkbox: true, top: Math.max(185, subtitle.top + subtitle.h + 32, title.top + title.h + 32), w,
      h: Math.max(190, m.TARGET_MIN, end + 24), statement, guidance, first, pitch, noteFirst, notePitch };
    const nodes = [title, subtitle, row], start = 24, contentEnd = row.top + row.h;
    const scroll = contentEnd > c.h - 24, viewH = Math.max(m.TARGET_MIN, c.h - 48 - (scroll ? m.TARGET_MIN + m.TARGET_GAP : 0));
    const limit = Math.max(0, contentEnd - start - viewH), stops = [0, limit], step = Math.max(m.TARGET_MIN, viewH - Math.max(pitch, notePitch, m.TARGET_GAP));
    for (const n of nodes) for (let at = Math.max(0, n.top - start); at < n.top + n.h - start; at += step) stops.push(Math.min(limit, at));
    const split = row.h > viewH, shape = JSON.stringify([Object.values(m), kit.profile, c, scroll, viewH, split, nodes.map(n => [n.key, n.top, n.w, n.h])]);
    return { m, c, nodes, start, viewH, scroll, split, stops: [...new Set(stops)].sort((a, b) => a - b), shape };
  }
  function install(next, geo) {
    const saved = offset; let candidate;
    try { candidate = buildBody(next, geo); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offset = saved; throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial, initialGeometry) {
    let snapshot = initial, geo = initialGeometry, dead = false, stopTick, motion;
    const before = new Set(kit.items), owned = [], bindings = [], places = [], motions = new Set(), movers = new Set(), ctx = { kit, menu };
    function remove() {
      if (dead) return; dead = true; stopTick?.();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      bindings.length = 0; places.length = 0; motions.clear(); movers.clear();
    }
    const signature = n => JSON.stringify([n, n.checkbox ? snapshot.checked : null]);
    const live = it => !dead && !removed && it.alive && !it.removing && !it.hidden && !it.disabled
      && it.target && !it.target.disabled && it.show > .5 && it.want > .5;
    function select(it, input) { if (live(it) && !blocked(snapshot)) actions.setChecked?.(!snapshot.checked, it, input); }
    try {
      const panel = onboardingPanel(kit, 'ob-panel', null, {}), m = geo.m;
      const viewport = { x: panel.x - geo.c.w / 2 + 40, y: geo.c.top + geo.start, w: geo.c.w - 80, h: geo.viewH };
      geo.nodes.forEach((n, index) => {
        const get = () => geo.nodes[index], split = n.checkbox && geo.split;
        const it = kit.add({ kind: 'plate', noMat: true, panel, name: `${n.key}${split ? '-copy' : ''}`, x: panel.x,
          y: geo.c.top + n.top + n.h / 2, w: n.w, h: Math.max(1, n.h), depth: 1.72,
          draw: (g, W, H) => {
            const node = get();
            if (node.checkbox) {
              rr(g, 0, 0, W, H, 16); g.fillStyle = palette.rowFill; g.fill();
              g.strokeStyle = palette.text; g.lineWidth = strokeWidth(3, m); g.strokeRect(24, 28, 32, 32);
              if (snapshot.checked === true) { g.beginPath(); g.moveTo(30, 44); g.lineTo(39, 53); g.lineTo(52, 35); g.stroke(); }
              else if (snapshot.checked === null) { g.beginPath(); g.moveTo(31, 44); g.lineTo(49, 44); g.stroke(); }
              node.statement.forEach((line, i) => T(g, line, 80, node.first + i * node.pitch, { size: m.BODY, color: palette.text }));
              node.guidance.forEach((line, i) => T(g, line, 24, node.noteFirst + i * node.notePitch, { size: m.TEXT_MIN, weight: 400, color: palette.mutedText }));
            } else node.copy.forEach((line, i) => T(g, line, 0, node.first + i * node.pitch, { size: node.size, weight: node.weight, role: node.role, color: node.muted ? palette.mutedText : palette.text }));
          }, onSelect: n.checkbox && !split ? select : undefined });
        it.scrollViewports = [viewport]; bindings.push({ it, get, previous: signature(n) });
        places.push({ it, index, copy: !!split, move: movingPart(ctx, it, viewport, movers) });
        if (split) {
          const target = kit.add({ kind: 'plate', noMat: true, panel, name: n.key, x: panel.x, y: geo.c.top + n.top + m.TARGET_MIN / 2,
            w: n.w, h: m.TARGET_MIN, depth: 1.69, draw: () => {}, onSelect: select });
          target.scrollViewports = [viewport]; places.push({ it: target, index, target: true, move: movingPart(ctx, target, viewport, movers) });
        }
      });
      motion = scrollMotion(menu, offset, geo.stops.length - 1, value => { offset = value; }, (value, busy) => {
        const at = Math.floor(value), last = geo.stops.length - 1;
        const shift = at >= last ? geo.stops[last] : geo.stops[at] + (geo.stops[at + 1] - geo.stops[at]) * (value - at);
        for (const place of places) {
          const n = geo.nodes[place.index];
          place.move(panel.x, geo.c.top + n.top + (place.target ? m.TARGET_MIN / 2 : Math.max(1, n.h) / 2) - shift, busy);
          if (n.checkbox && !place.copy && blocked(snapshot)) disableTarget(menu, place.it, true);
          place.it.fade = place.it.disabled ? 1 / .45 : 1;
        }
      }, motions, panel, { axis: 'y', viewports: [viewport], stops: geo.stops, owner: panel, depth: 1.72 });
      if (geo.scroll) {
        const y = viewport.y + viewport.h + m.TARGET_GAP + m.TARGET_MIN / 2, stride = m.TARGET_MIN + m.TARGET_GAP;
        motion.arrows = ['up', 'down'].map((direction, i) => homeV2Chevron(ctx, `rights-${direction}`, panel.x + (i ? 1 : -1) * stride / 2, y, direction, false,
          () => { if (!dead && !removed) motion.move(i ? 1 : -1); }));
        motion.arrows.forEach(it => { it.panel = panel; movers.add(it); });
      }
      motion.reset(offset);
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      if (geo.scroll) stopTick = attachScrollTicker(menu, motions, movers);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned, matches(nextGeo) { return geo.shape === nextGeo.shape; },
      update(next, nextGeo) {
        snapshot = next; geo = nextGeo; motion.paint();
        for (const b of bindings) { const value = signature(b.get()); if (value !== b.previous) { b.previous = value; b.it.redraw(); } }
      }, reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model, geometry(model));
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { const geo = geometry(next); if (current.matches(geo)) current.update(next, geo); else install(next, geo); } },
    remove() { if (!removed) { removed = true; current.remove(); } } };
}
