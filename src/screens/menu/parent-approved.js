// @ts-check
// Supplied Parent Approved information only. Hosts own approval and navigation.
import { onboardingPanel, celebrationBurst, T, textFont, palette, strokeWidth, disableTarget,
  movingPart, scrollMotion, attachScrollTicker, homeV2Chevron } from '../../menu-kit/index.js';

/**
 * @param {{kit:object,menu?:object}} context Existing host native kit only.
 * @param {{model:import('./parent-approved-contracts.js').ParentApprovedModel}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createParentApprovedScreen({ kit, menu = kit.menu }, { model }) {
  let current, removed = false, revealed = false, revealOptions, offset = 0, settling = null;
  let requested = model.celebrate === true, pending = requested;
  const measure = document.createElement('canvas').getContext('2d');
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function wrap(value, width, size, weight, role = undefined) {
    if (value == null || value === '') return [];
    measure.font = textFont({ size, weight, role });
    const lines = []; let line = '';
    for (const word of String(value).split(/\s+/)) {
      if (line && measure.measureText(`${line} ${word}`).width <= width) { line += ` ${word}`; continue; }
      if (line) lines.push(line); line = '';
      for (const char of Array.from(word)) {
        if (line && measure.measureText(line + char).width > width) { lines.push(line); line = ''; }
        line += char;
      }
    }
    if (line) lines.push(line); return lines;
  }
  function geometry(s) {
    const m = kit.metrics, c = kit.layout.centre, inner = c.w - 48, header = [], features = [];
    function copy(dest, value, width, size, weight, first, muted, role = undefined) {
      const lines = wrap(value, width, size, weight, role);
      lines.forEach((text, i) => dest.push({ text, size, weight, role, y: first + i * size * 1.32, muted }));
      return lines.length ? first + (lines.length - 1) * size * 1.32 + size * .3 : 0;
    }
    // Preserve source62 only when the full conservative ascent fits clipInset24.
    let headerEnd = copy(header, s.title, c.w - 80, m.H3, 700, Math.max(62, 24 + m.H3 * .95), false);
    headerEnd = Math.max(headerEnd, copy(header, s.subtitle, c.w - 80, m.TEXT_MIN, 400,
      Math.max(100, headerEnd + 12 + m.TEXT_MIN * .95), true, 'subtitle'));
    const badgeTop = Math.max(165, headerEnd + m.TARGET_GAP), badgeY = badgeTop + 70;
    const featuresTop = Math.max(330, badgeTop + 140 + m.TARGET_GAP);
    let end = 0;
    for (const paragraph of s.paragraphs) {
      const size = paragraph.role === 'body' ? m.BODY : m.TEXT_MIN, weight = paragraph.role === 'body' ? 700 : 400;
      const next = copy(features, paragraph.text, inner, size, weight, end + size * .95 + 4, paragraph.tone === 'muted');
      if (next) end = next + size * .37;
    }
    const nodes = [
      { key: 'parent-approved-header', w: c.w - 80, top: 0, h: Math.max(1, headerEnd + 8), lines: header, centred: false },
      { key: 'u13-approved-features', w: inner, top: featuresTop, h: Math.max(1, end + 4), lines: features, centred: true },
    ];
    // The canonical400px burst is visual artwork, not a native hit region.
    const contentEnd = Math.max(headerEnd + 8, badgeY + 200, featuresTop + end + 4);
    const scroll = contentEnd > c.h - 24, viewH = Math.max(m.TARGET_MIN, c.h - 48 - (scroll ? m.TARGET_MIN + m.TARGET_GAP : 0));
    const limit = Math.max(0, contentEnd - 24 - viewH), stops = [0];
    const regions = [...nodes, { top: badgeTop, h: 140 }, { top: badgeY - 200, h: 400 }];
    const step = Math.max(m.TARGET_MIN, viewH - Math.max(m.TARGET_GAP, m.BODY * 1.32, m.H3 * 1.32));
    for (const n of regions) for (let at = Math.max(0, n.top - 24); at < n.top + n.h - 24; at += step) {
      const next = Math.min(limit, at); if (!stops.includes(next)) stops.push(next);
    }
    if (!stops.includes(limit)) stops.push(limit); stops.sort((a, b) => a - b);
    const shape = [Object.values(m), c, badgeTop, featuresTop, viewH, stops, nodes.map(n => [n.key, n.w, n.top, n.h])];
    return { m, c, inner, nodes, badgeY, badgeTop, viewH, scroll, stops, shape };
  }
  function clearSettling() { if (settling !== null) clearTimeout(settling); settling = null; }
  function schedule() {
    if (removed || !revealed || !pending || settling !== null) return;
    // Screen-scoped: profile replacement does not retain a retired native part.
    settling = setTimeout(() => {
      settling = null;
      if (removed || !pending) return;
      pending = false; current.play();
    }, 450);
  }
  function install(next, geo = geometry(next)) {
    const saved = offset; let candidate;
    try { candidate = buildBody(next, geo); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offset = saved; throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial, initialGeo) {
    let snapshot = initial, geo = initialGeo, dead = false, playing = false, stopTick, motion, badge, burst;
    const before = new Set(kit.items), owned = [], bindings = [], places = [], motions = new Set(), movers = new Set(), ctx = { kit, menu }, m = geo.m;
    function remove() {
      if (dead) return; dead = true; playing = false; stopTick?.();
      // celebrationBurst's existing private interval observes native removal and
      // clears itself on its next tick; no replacement animation service exists.
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      motions.clear(); movers.clear(); bindings.length = 0;
    }
    const bind = (it, read) => { bindings.push({ it, read, previous: read() }); return it; };
    try {
      const panel = onboardingPanel(kit, 'ob-panel', null, { title: '', subtitle: '' });
      const viewport = { x: panel.x - geo.inner / 2, y: geo.c.top + 24, w: geo.inner, h: geo.viewH };
      geo.nodes.forEach((node, index) => {
        const get = () => geo.nodes[index];
        const it = bind(kit.add({ kind: 'plate', noMat: true, panel, name: node.key, x: panel.x,
          y: geo.c.top + node.top + node.h / 2, w: node.w, h: node.h, depth: 1.72,
          draw: (g, W) => {
            const n = get();
            for (const line of n.lines) T(g, line.text, n.centred ? W / 2 : 0, line.y,
              { size: line.size, weight: line.weight, role: line.role, align: n.centred ? 'center' : 'left', color: line.muted ? palette.mutedText : palette.text });
          } }), get);
        it.scrollViewports = [viewport]; places.push({ it, index, move: movingPart(ctx, it, viewport, movers) });
      });
      badge = bind(kit.add({ kind: 'plate', noMat: true, panel, name: 'ob-ready-badge', x: panel.x,
        y: geo.c.top + geo.badgeY, w: 140, h: 140, depth: 1.72,
        draw: (g, W, H) => {
          if (snapshot.showBadge !== true) return;
          g.beginPath(); g.arc(W / 2, H / 2, 62, 0, Math.PI * 2); g.fillStyle = palette.highlight; g.fill();
          g.strokeStyle = palette.panelFill; g.lineWidth = strokeWidth(10, m); g.lineCap = 'round'; g.lineJoin = 'round';
          g.beginPath(); g.moveTo(W / 2 - 27, H / 2 + 2); g.lineTo(W / 2 - 7, H / 2 + 22); g.lineTo(W / 2 + 30, H / 2 - 20); g.stroke();
        } }), () => snapshot.showBadge === true);
      burst = celebrationBurst(kit, 'ob-ready-celebrate', panel.x, geo.c.top + geo.badgeY, false); burst.panel = panel;
      for (const [it, kind] of [[badge, 'badge'], [burst, 'burst']]) {
        it.scrollViewports = [viewport]; places.push({ it, kind, move: movingPart(ctx, it, viewport, movers) });
      }
      motion = scrollMotion(menu, offset, geo.stops.length - 1, value => { offset = value; }, (value, busy) => {
        const at = Math.floor(value), last = geo.stops.length - 1;
        const shift = at >= last ? geo.stops[last] : geo.stops[at] + (geo.stops[at + 1] - geo.stops[at]) * (value - at);
        for (const p of places) {
          const n = p.kind ? null : geo.nodes[p.index], y = p.kind ? geo.badgeY : n.top + n.h / 2;
          p.move(panel.x, geo.c.top + y - shift, busy, p.kind === 'badge' ? snapshot.showBadge !== true : p.kind === 'burst' ? !playing : false);
        }
      }, motions, panel, { axis: 'y', viewports: [viewport], stops: geo.stops, owner: panel, depth: 1.72 });
      if (geo.scroll) {
        const pitch = m.TARGET_MIN + m.TARGET_GAP, y = viewport.y + viewport.h + m.TARGET_GAP + m.TARGET_MIN / 2;
        motion.arrows = ['up', 'down'].map((direction, i) => homeV2Chevron(ctx, `parent-approved-${direction}`, panel.x + (i ? 1 : -1) * pitch / 2, y, direction, false,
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
    return { parts: owned, matches(nextGeo) { return same(geo.shape, nextGeo.shape); },
      update(next, nextGeo) {
        snapshot = next; geo = nextGeo; motion.paint();
        for (const b of bindings) { const value = b.read(); if (!same(value, b.previous)) { b.previous = value; b.it.redraw(); } }
      },
      play() {
        if (dead || removed) return;
        if (snapshot.showBadge === true) badge.flash = 1;
        playing = true; burst.play(() => { if (!dead) playing = false; }); motion.paint();
      }, reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model);
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; schedule(); } },
    update(next) {
      if (removed) return;
      const geo = geometry(next); if (current.matches(geo)) current.update(next, geo); else install(next, geo);
      const nextRequest = next.celebrate === true;
      if (nextRequest && !requested) pending = true;
      if (!nextRequest) { pending = false; clearSettling(); }
      requested = nextRequest; schedule();
    }, remove() { if (!removed) { removed = true; pending = false; clearSettling(); current.remove(); } } };
}
