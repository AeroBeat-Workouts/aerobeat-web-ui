// @ts-check
// Supplied child options BODY; parent/consent/value policy remains host-owned.
import { part, T, FONT, textFont, rr, glyph, toggle, palette, disableTarget,
  movingPart, scrollMotion, attachScrollTicker, homeV2Chevron } from '../../menu-kit/index.js';

const PAD = 24, SWITCH = 1.4;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * @param {{kit:object,menu?:object}} context Existing native host kit only.
 * @param {{model:import('./child-options-contracts.js').ChildOptionsModel,actions:import('./child-options-contracts.js').ChildOptionsActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createChildOptionsScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions, offset = 0;
  const measure = document.createElement('canvas').getContext('2d');
  const targetable = row => row.managed === false && typeof row.value === 'boolean' && row.available === true
    && row.disabled === false && typeof row.id === 'string' && row.id !== '' && typeof actions.setOption === 'function';
  function wrap(value, width, size, weight = 400, role = undefined) {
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
    const m = kit.metrics, L = kit.layout, c = L.centre;
    const w = Math.min(m.id === 'desktop' ? 1400 : c.w, L.width - 2 * L.inset), inner = w - PAD * 2;
    measure.font = `700 ${m.H2}px ${FONT}`;
    const titleSize = s.title != null && measure.measureText(s.title).width > inner ? m.H3 : m.H2;
    const headerLines = [];
    function lines(dest, value, width, size, weight, first, pitch, tone, indent = PAD, role = undefined) {
      const copy = wrap(value, width, size, weight, role);
      copy.forEach((text, i) => dest.push({ text, size, weight, role, y: first + i * pitch, tone, indent }));
      return copy.length ? first + (copy.length - 1) * pitch : 0;
    }
    let headerLast = lines(headerLines, s.title, inner, titleSize, 700, Math.max(66, PAD + titleSize * .95), titleSize * 1.32, 'text', 0);
    const titleBottom = headerLast ? headerLast + titleSize * .3 : 0;
    const subtitle = lines(headerLines, s.subtitle, inner, m.TEXT_MIN, 400,
      Math.max(106, titleBottom + 12 + m.TEXT_MIN * .95), Math.max(32, m.TEXT_MIN * 1.32), 'mutedText', 0, 'subtitle');
    const headerEnd = subtitle ? subtitle + m.TEXT_MIN * .3 : titleBottom;
    const header = { key: 'child-options-header', top: 0, h: Math.max(1, headerEnd + 8), lines: headerLines };
    const contentTop = Math.max(subtitle ? 130 : 96, headerEnd + m.TARGET_GAP);
    const combined = c.h - PAD - contentTop < 2 * m.TARGET_MIN + m.TARGET_GAP;
    function rowNode(row, index, width) {
      const copy = [], titlePitch = Math.max(46, m.BODY * 1.32), notePitch = Math.max(32, m.TEXT_MIN * 1.32);
      let last = lines(copy, row.title, width - PAD * 3 - 54 * SWITCH, m.BODY, 700,
        Math.max(52, PAD + m.BODY * .95), titlePitch, row.managed === true ? 'mutedText' : 'text');
      const detailFirst = last ? last + Math.max(36, m.BODY * .3 + 12 + m.TEXT_MIN * .95) : Math.max(52, PAD + m.TEXT_MIN * .95);
      const detailLast = lines(copy, row.detail, width - PAD * 2, m.TEXT_MIN, 400, detailFirst, notePitch, 'mutedText');
      if (detailLast) last = detailLast;
      let managedY = null;
      if (row.managed === true && row.managedLabel != null && row.managedLabel !== '') {
        managedY = last ? last + Math.max(36, m.TEXT_MIN * 1.25 + 12) : Math.max(52, PAD + m.TEXT_MIN * .95);
        last = lines(copy, row.managedLabel, width - PAD * 2 - 32, m.TEXT_MIN, 700, managedY, notePitch, 'highlight', PAD + 32);
      }
      return { key: row.id, index, w: width, h: Math.max(m.TARGET_MIN, last + PAD), lines: copy, managedY, action: targetable(row) };
    }
    const room = c.h - PAD - contentTop, colW = (inner - m.TARGET_GAP) / 2;
    const pairs = s.rows.map((row, i) => rowNode(row, i, colW)), heights = [];
    for (let i = 0; i < pairs.length; i += 2) heights.push(Math.max(pairs[i].h, pairs[i + 1]?.h ?? 0));
    const pairHeight = heights.reduce((a, b) => a + b, 0) + Math.max(0, heights.length - 1) * m.TARGET_GAP;
    const columns = m.id !== 'mobile' && !combined && pairHeight <= room + .5;
    const nodes = columns ? pairs : s.rows.map((row, i) => rowNode(row, i, inner));
    let end = contentTop;
    if (columns) {
      let top = contentTop;
      heights.forEach((height, pair) => {
        for (let side = 0; side < 2; side++) {
          const node = nodes[pair * 2 + side]; if (!node) continue;
          node.h = height; node.top = top; node.x = c.x + (side ? 1 : -1) * (colW + m.TARGET_GAP) / 2;
        }
        top += height + m.TARGET_GAP;
      });
      end = top - (heights.length ? m.TARGET_GAP : 0);
    } else for (const node of nodes) { node.top = end; node.x = c.x; end += node.h + m.TARGET_GAP; }
    if (!columns && nodes.length) end -= m.TARGET_GAP;
    // The source explicitly permits half-pixel paired-row rounding. Keep that
    // allowance in the native clip too, so a fitting last target is wholly live.
    const start = combined ? PAD : contentTop, available = c.h - PAD - start + (columns ? .5 : 0);
    const scroll = !columns && end > c.h - PAD + .01, viewH = Math.max(m.TARGET_MIN, available - (scroll ? m.TARGET_MIN + m.TARGET_GAP : 0));
    const limit = Math.max(0, end - start - viewH), stops = [0];
    const regions = combined ? [header, ...nodes] : nodes;
    const step = Math.max(m.TARGET_MIN, viewH - Math.max(m.TARGET_GAP, m.BODY * 1.32, titleSize * 1.32));
    for (const n of regions) for (let at = Math.max(0, n.top - start); at < n.top + n.h - start; at += step) {
      const next = Math.min(limit, at); if (!stops.includes(next)) stops.push(next);
    }
    if (!stops.includes(limit)) stops.push(limit); stops.sort((a, b) => a - b);
    const shape = [Object.values(m), c, L.width, L.inset, w, combined, columns, header.h, start, viewH, stops,
      nodes.map(n => [n.key, n.x, n.w, n.top, n.h, n.action])];
    return { m, c, w, inner, header, nodes, combined, columns, start, viewH, scroll, stops, shape };
  }
  function install(next, geo = geometry(next)) {
    const saved = offset; let candidate;
    try { candidate = buildBody(next, geo); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offset = saved; throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial, initialGeo) {
    let snapshot = initial, geo = initialGeo, dead = false, stopTick;
    const before = new Set(kit.items), owned = [], bindings = [], places = [], motions = new Set(), movers = new Set(), ctx = { kit, menu }, m = geo.m;
    const blocked = index => snapshot.busy !== false || snapshot.disabled !== false || !targetable(snapshot.rows[index]);
    const live = it => !dead && !removed && it.alive && !it.removing && !it.hidden && !it.disabled;
    const bind = (it, read) => { bindings.push({ it, read, previous: read() }); return it; };
    function remove() {
      if (dead) return; dead = true; stopTick?.();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      motions.clear(); movers.clear(); bindings.length = 0;
    }
    try {
      const panel = part(kit, 'multiplayer-panel', geo.c.x, geo.c.y, geo.w, geo.c.h, undefined, undefined, { v2Centre: true });
      const viewport = { x: geo.c.x - geo.inner / 2, y: geo.c.top + geo.start, w: geo.inner, h: geo.viewH };
      const header = bind(kit.add({ kind: 'plate', noMat: true, panel, name: 'child-options-header', x: geo.c.x,
        y: geo.c.top + geo.header.h / 2, w: geo.inner, h: geo.header.h, depth: 1.72,
        draw: g => geo.header.lines.forEach(line => T(g, line.text, 0, line.y, { size: line.size, weight: line.weight, role: line.role, color: palette[line.tone] })) }), () => geo.header);
      if (geo.combined) { header.scrollViewports = [viewport]; places.push({ it: header, header: true, move: movingPart(ctx, header, viewport, movers) }); }
      geo.nodes.forEach((node, index) => {
        const get = () => geo.nodes[index], row = () => snapshot.rows[get().index], split = node.action && node.h > geo.viewH;
        const select = (it, input) => { const value = row(); if (live(it) && !blocked(get().index)) actions.setOption?.(value.id, !value.value, it, input); };
        function control(g, W, H, value, separate = false) {
          const x = separate ? W / 2 : W - PAD - 27 * SWITCH, y = separate ? H / 2 : 39;
          if (value.managed === true) glyph(g, 'lock', x, y, 13, palette.mutedText);
          else if (value.managed === false && typeof value.value === 'boolean') toggle(g, x - 27 * SWITCH, y - 15 * SWITCH, value.value, { scale: SWITCH });
          else T(g, '—', x, y + m.TEXT_MIN * .36, { size: m.TEXT_MIN, align: 'center', color: palette.mutedText });
        }
        const it = bind(kit.add({ kind: 'plate', noMat: true, panel, name: `u13-child-${node.key}${split ? '-copy' : ''}`,
          x: node.x, y: geo.c.top + node.top + node.h / 2, w: node.w, h: node.h, depth: 1.72, managed: row().managed,
          draw: (g, W, H) => {
            const n = get(); rr(g, 0, 0, W, H, 16); g.fillStyle = palette.rowFill; g.fill();
            n.lines.forEach(line => T(g, line.text, line.indent, line.y, { size: line.size, weight: line.weight, role: line.role, color: palette[line.tone] }));
            if (!split) control(g, W, H, row());
            if (n.managedY !== null) glyph(g, 'lock', PAD + 11, n.managedY - 9, 9, palette.highlight);
          }, onSelect: node.action && !split ? select : undefined }), () => [get(), split ? null : [row().managed, row().value], node.action && !split && blocked(get().index)]);
        it.optionId = node.key; it.scrollViewports = [viewport];
        places.push({ it, index, action: node.action && !split, move: movingPart(ctx, it, viewport, movers) });
        if (split) {
          const target = bind(kit.add({ kind: 'plate', noMat: true, panel, name: `u13-child-${node.key}`, optionId: node.key,
            x: node.x + node.w / 2 - PAD - 27 * SWITCH, y: geo.c.top + node.top + Math.max(39, m.TARGET_MIN / 2),
            w: Math.max(m.TARGET_MIN, 54 * SWITCH + 16), h: m.TARGET_MIN, depth: 1.71,
            draw: (g, W, H) => control(g, W, H, row(), true), onSelect: select }), () => [row().value, blocked(get().index)]);
          target.scrollViewports = [viewport]; places.push({ it: target, index, target: true, action: true, move: movingPart(ctx, target, viewport, movers) });
        }
      });
      const motion = scrollMotion(menu, offset, geo.stops.length - 1, value => { offset = value; }, (value, busy) => {
        const at = Math.floor(value), last = geo.stops.length - 1;
        const shift = at >= last ? geo.stops[last] : geo.stops[at] + (geo.stops[at + 1] - geo.stops[at]) * (value - at);
        for (const p of places) {
          const n = p.header ? geo.header : geo.nodes[p.index];
          p.move(p.header ? geo.c.x : p.target ? n.x + n.w / 2 - PAD - 27 * SWITCH : n.x,
            geo.c.top + n.top + (p.target ? Math.max(39, m.TARGET_MIN / 2) : n.h / 2) - shift, busy);
          if (p.action && blocked(n.index)) disableTarget(menu, p.it, true);
          // Native crop/temporary input gating must not grey informational copy.
          p.it.fade = p.it.disabled ? 1 / .45 : 1;
        }
      }, motions, panel, { axis: 'y', viewports: [viewport], stops: geo.stops, owner: panel, depth: 1.72 });
      if (geo.scroll) {
        const pitch = m.TARGET_MIN + m.TARGET_GAP, y = viewport.y + viewport.h + m.TARGET_GAP + m.TARGET_MIN / 2;
        motion.arrows = ['up', 'down'].map((direction, i) => homeV2Chevron(ctx, `u13-child-list-${direction}`, geo.c.x + (i ? 1 : -1) * pitch / 2, y, direction, false,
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
        const disabled = bindings.map(b => b.it.disabled); snapshot = next; geo = nextGeo;
        for (const motion of motions) motion.paint();
        for (const p of places) if (!p.header) p.it.managed = snapshot.rows[geo.nodes[p.index].index].managed;
        bindings.forEach((b, i) => { const value = b.read(); if (!same(value, b.previous) || disabled[i] !== b.it.disabled) { b.previous = value; b.it.redraw(); } });
      }, reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model);
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { const geo = geometry(next); if (current.matches(geo)) current.update(next, geo); else install(next, geo); } },
    remove() { if (!removed) { removed = true; current.remove(); } } };
}
