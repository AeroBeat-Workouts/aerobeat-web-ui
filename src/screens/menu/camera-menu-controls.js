// @ts-check
// Supplied single-choice BODY only. Defaults, camera mechanics and saves stay host-owned.
import { part, T, textFont, rr, palette, strokeWidth, disableTarget,
  movingPart, scrollMotion, attachScrollTicker, homeV2Chevron } from '../../menu-kit/index.js';

const PAD = 24;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const known = id => id === 'mouse-only' || id === 'two-hand-hold' || id === 'point-swipe' || id === 'one-hand-hold'
  || id === 'wrist-confirm-left' || id === 'wrist-confirm-right';

/**
 * @param {{kit:object,menu?:object}} context Existing host kit only.
 * @param {{model:import('./camera-menu-controls-contracts.js').CameraMenuControlsModel,actions:import('./camera-menu-controls-contracts.js').CameraMenuControlsActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createCameraMenuControlsScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions, offset = 0, expanded = false;
  const measure = document.createElement('canvas').getContext('2d');
  const toggle = -1;
  const blocked = (s, index) => s.enabled !== true || typeof actions.setCameraControls !== 'function'
    || (index !== toggle && (s.options[index].enabled !== true || !known(s.options[index].id)));
  function wrap(value, width, size, weight, role = undefined) {
    if (value == null || value === '') return [];
    measure.font = textFont({ size, weight, role });
    const out = []; let line = '';
    for (const word of String(value).split(/\s+/)) {
      if (line && measure.measureText(`${line} ${word}`).width <= width) { line += ` ${word}`; continue; }
      if (line) out.push(line); line = '';
      for (const char of Array.from(word)) {
        if (line && measure.measureText(line + char).width > width) { out.push(line); line = ''; }
        line += char;
      }
    }
    if (line) out.push(line); return out;
  }
  function geometry(s) {
    const m = kit.metrics, L = kit.layout, c = L.homeCentre, w = c.w, inner = w - PAD * 2;
    const gap = m.TARGET_GAP, targetH = Math.max(m.TARGET_MIN, m.TARGET_HAND);
    function append(dest, value, width, size, weight, x, start, color, first = 0, role = undefined) {
      const words = wrap(value, width, size, weight, role); let y = start;
      words.forEach((text, i) => {
        const bounds = measure.measureText(text);
        const ascent = Number.isFinite(bounds.actualBoundingBoxAscent) && bounds.actualBoundingBoxAscent > 0 ? bounds.actualBoundingBoxAscent : size * .95;
        const descent = Number.isFinite(bounds.actualBoundingBoxDescent) && bounds.actualBoundingBoxDescent >= 0 ? bounds.actualBoundingBoxDescent : size * .3;
        const baseline = Math.max(y + ascent, i === 0 ? first : 0);
        dest.push({ text, size, weight, role, x, y: baseline, color });
        y = baseline + descent + Math.max(4, size * 1.32 - ascent - descent);
      });
      return y;
    }
    const copy = [];
    let y = append(copy, s.title, inner, m.H2, 700, 0, PAD, palette.text, 66);
    y = append(copy, s.subtitle, inner, m.TEXT_MIN, 400, 0, y + (copy.length ? 12 : 0), palette.mutedText, 106, 'subtitle');
    const header = { key: 'camera-menu-controls-heading', top: 0, h: Math.max(1, y + PAD), lines: copy };
    const nodes = []; let top = Math.max(96, header.h + gap) + 12;
    const choice = s.options.find(option => option.id === s.value);
    const lines = [], endLabel = append(lines, choice?.label, inner - 132, m.BODY, 700, 66, PAD, palette.text);
    const h = Math.max(targetH, PAD * 2 + m.BODY * 1.5, endLabel + PAD);
    nodes.push({ key: 'camera-menu-controls-dropdown', index: toggle, top, h, lines });
    top += h + gap;
    if (expanded) s.options.forEach((option, index) => {
      const lines = [], room = inner - 66 - PAD;
      let end = append(lines, option.label, room, m.BODY, 700, 66, PAD, palette.text);
      end = append(lines, option.description, room, m.TEXT_MIN, 400, 66, end + (lines.length ? 12 : 0), palette.text);
      const h = Math.max(130, targetH, end + PAD);
      nodes.push({ key: `camera-menu-controls-${option.id}`, index, top, h, lines }); top += h + gap;
    });
    if (s.error != null && s.error !== '') {
      const lines = [], end = append(lines, s.error, inner, m.TEXT_MIN, 400, 0, 0, palette.mutedText);
      nodes.push({ key: 'camera-menu-controls-error', top, h: Math.max(1, end + 1), lines });
    }
    const combined = header.h + gap + targetH * 2 > c.h - PAD;
    const start = combined ? PAD : (nodes[0]?.top ?? top);
    let body = nodes;
    if (combined) {
      header.top = PAD;
      const shift = Math.max(0, header.top + header.h + gap - (nodes[0]?.top ?? top));
      body = [header, ...nodes.map(n => ({ ...n, top: n.top + shift }))];
    }
    const end = Math.max(start, ...body.map(n => n.top + n.h));
    const scroll = end > c.h - PAD + .01;
    const viewH = Math.max(targetH, c.h - PAD - start - (scroll && !m.phonePortrait ? targetH + gap : 0));
    const limit = Math.max(0, end - start - viewH), stops = [0];
    const step = Math.max(targetH, viewH - Math.max(gap, m.H2 * 1.32, m.BODY * 1.32, m.TEXT_MIN * 1.32));
    for (const n of body) for (let at = Math.max(0, n.top - start); at < n.top + n.h - start; at += step) {
      const next = Math.min(limit, at); if (!stops.includes(next)) stops.push(next);
    }
    if (!stops.includes(limit)) stops.push(limit); stops.sort((a, b) => a - b);
    const all = [...(!combined ? [{ ...header, fixed: true }] : []), ...body];
    const shape = [Object.values(m), [c.x, c.y, c.w, c.h, c.top, c.bottom], L.width, L.height, L.inset, start, viewH, stops,
      all.map(n => [n.key, n.index, n.h, n.top, n.fixed])];
    return { c, w, inner, targetH, start, viewH, stops, scroll, all, shape };
  }
  function install(next, geo) {
    const saved = offset; let candidate;
    try { candidate = buildBody(next, geo); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offset = saved; throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial, initialGeo) {
    let snapshot = initial, geo = initialGeo, dead = false, stopTick, motion;
    const before = new Set(kit.items), owned = [], bindings = [], places = [], motions = new Set(), movers = new Set(), ctx = { kit, menu }, m = kit.metrics;
    const selected = n => n.index >= 0 && known(snapshot.value) && snapshot.value === snapshot.options[n.index].id;
    const experimental = n => {
      const id = n.index === toggle ? snapshot.value : snapshot.options[n.index]?.id;
      return known(id) && id !== 'mouse-only';
    };
    const signature = n => [n.lines, selected(n), experimental(n), n.index != null ? blocked(snapshot, n.index) : null];
    function bind(it, read) { bindings.push({ it, read, previous: signature(read()) }); return it; }
    function remove() {
      if (dead) return; dead = true; stopTick?.();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      bindings.length = 0; movers.clear(); motions.clear();
    }
    try {
      const panel = part(kit, 'camera-menu-controls-panel', geo.c.x, geo.c.y, geo.w, geo.c.h, undefined, undefined, { v2Centre: true });
      const viewport = { x: geo.c.x - geo.inner / 2, y: geo.c.top + geo.start, w: geo.inner, h: geo.viewH };
      geo.all.forEach((node, index) => {
        const get = () => geo.all[index], row = node.index != null, split = row && node.h > geo.viewH;
        let target;
        const select = (nativePart, input) => {
          if (dead || removed || !revealed || nativePart !== target || !current?.parts.includes(nativePart) || motion?.busy
            || !nativePart.alive || nativePart.removing || nativePart.hidden || nativePart.disabled
            || !(nativePart.show >= .99) || nativePart.want !== 1 || !nativePart.target || nativePart.target.disabled) return;
          const left = nativePart.x - nativePart.w / 2, top = nativePart.y - nativePart.h / 2;
          if (left < viewport.x - .01 || left + nativePart.w > viewport.x + viewport.w + .01
            || top < viewport.y - .01 || top + nativePart.h > viewport.y + viewport.h + .01) return;
          const n = get(); if (blocked(snapshot, n.index)) return;
          expanded = !expanded;
          offset = 0;
          // A synchronous host update may already have rebuilt the collapsed field.
          if (n.index !== toggle) actions.setCameraControls?.(snapshot.options[n.index].id, nativePart, input);
          if (!removed && !dead) install(snapshot, geometry(snapshot));
        };
        const it = bind(kit.add({ kind: 'plate', noMat: true, panel, name: `${node.key}${split ? '-copy' : ''}`, x: geo.c.x,
          y: geo.c.top + node.top + node.h / 2, w: geo.inner, h: node.h, depth: row ? 1.7 : 1.72,
          draw: (g, W, H) => {
            const n = get();
            if (row) {
              const on = selected(n), off = blocked(snapshot, n.index);
              rr(g, 1, 1, W - 2, H - 2, 16); g.fillStyle = on ? palette.selectedFill : palette.rowFill; g.fill();
              g.strokeStyle = off ? palette.mutedText : on ? palette.highlight : palette.disabled; g.lineWidth = strokeWidth(2, m); g.stroke();
              g.strokeStyle = off ? palette.mutedText : palette.highlight;
              if (experimental(n)) {
                const y = n.lines[0]?.y ?? H / 2;
                g.beginPath(); g.moveTo(19, y - 27); g.lineTo(51, y - 27);
                g.moveTo(23, y - 27); g.lineTo(23, y + 3); g.lineTo(47, y + 3); g.lineTo(47, y - 27);
                g.moveTo(23, y - 10); g.lineTo(47, y - 10); g.moveTo(23, y - 18); g.lineTo(31, y - 18); g.stroke();
              }
              if (n.index === toggle) {
                const dy = expanded ? -6 : 6;
                g.beginPath(); g.moveTo(W - 49, H / 2 - dy); g.lineTo(W - 36, H / 2 + dy); g.lineTo(W - 23, H / 2 - dy); g.stroke();
              }
            }
            for (const line of n.lines) T(g, line.text, line.x, line.y, { size: line.size, weight: line.weight, role: line.role, color: line.color });
          }, onSelect: row && !split ? select : undefined }), get);
        if (row && !split) target = it;
        if (!node.fixed) {
          it.scrollViewports = [viewport]; places.push({ it, index, copy: split, move: movingPart(ctx, it, viewport, movers) });
        }
        if (split) {
          target = bind(kit.add({ kind: 'plate', noMat: true, panel, name: node.key, x: geo.c.x,
            y: geo.c.top + node.top + geo.targetH / 2, w: geo.inner, h: geo.targetH, depth: 1.69, draw: () => {}, onSelect: select }),
          () => ({ index: get().index, lines: [] }));
          target.scrollViewports = [viewport]; places.push({ it: target, index, target: true, move: movingPart(ctx, target, viewport, movers) });
        }
      });
      motion = scrollMotion(menu, offset, geo.stops.length - 1, value => { offset = value; }, (value, busy) => {
        const at = Math.floor(value), last = geo.stops.length - 1;
        const shift = at >= last ? geo.stops[last] : geo.stops[at] + (geo.stops[at + 1] - geo.stops[at]) * (value - at);
        for (const p of places) {
          const n = geo.all[p.index];
          p.move(geo.c.x, geo.c.top + n.top + (p.target ? geo.targetH / 2 : n.h / 2) - shift, busy);
          if (n.index != null && !p.copy && blocked(snapshot, n.index)) disableTarget(menu, p.it, true);
          p.it.fade = p.it.disabled ? 1 / .45 : 1;
        }
      }, motions, panel, { axis: 'y', viewports: [viewport], stops: geo.stops, owner: panel, depth: places[0]?.it.depth });
      if (geo.scroll && !m.phonePortrait) {
        const pitch = geo.targetH + m.TARGET_GAP, y = viewport.y + viewport.h + m.TARGET_GAP + geo.targetH / 2;
        motion.arrows = ['up', 'down'].map((direction, i) => homeV2Chevron(ctx, `camera-menu-controls-${direction}`, geo.c.x + (i ? 1 : -1) * pitch / 2, y, direction, false,
          () => { if (!dead && !removed && current?.parts.includes(panel)) motion.move(i ? 1 : -1); }));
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
        motion.paint();
        bindings.forEach((b, i) => { const value = signature(b.read());
          if (!same(value, b.previous) || disabled[i] !== b.it.disabled) { b.previous = value; b.it.redraw(); }
        });
      }, reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model, geometry(model));
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { const geo = geometry(next); if (current.matches(geo)) current.update(next, geo); else install(next, geo); } },
    remove() { if (!removed) { removed = true; current.remove(); } } };
}
