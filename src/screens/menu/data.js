// @ts-check
// More, account rights and policy BODY. Host facts/actions own every outcome.
import { part, T, FONT, rr, fitText, wrapLines, palette, disableTarget,
  movingPart, scrollMotion, attachScrollTicker, homeV2Chevron } from '../../menu-kit/index.js';

const ENTRY_ACTION = { legal: 'openLegal', policy: 'openPolicy', sharing: 'openSharing', download: 'openDownload', deletion: 'openDeletion' };
const PAD = 24;

/**
 * @param {{kit:object,menu?:object}} context Existing host kit/runtime only.
 * @param {{model:import('./data-contracts.js').DataModel,actions:import('./data-contracts.js').DataActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createDataScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions;
  const offsets = new Map(), measure = document.createElement('canvas').getContext('2d');
  const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function geometry(s) {
    const m = kit.metrics, L = kit.layout, centre = L.homeCentre, mobile = m.id === 'mobile';
    const phone = m.phonePortrait && s.view !== 'more' && s.view !== 'policy';
    const bottomEdge = L.bottom - L.inset;
    const c = phone ? { ...centre, bottom: bottomEdge, h: bottomEdge - centre.top, y: (centre.top + bottomEdge) / 2 } : centre;
    const w = c.w;
    const inner = w - PAD * 2, left = c.x - inner / 2;
    measure.font = `700 ${m.H2}px ${FONT}`;
    const titleSize = measure.measureText(s.title).width <= inner ? m.H2 : m.H3;
    const subtitle = s.subtitle ? wrapLines(measure, s.subtitle, inner, { size: m.TEXT_MIN, weight: 400, role: 'subtitle' }) : [];
    const top = c.top + (subtitle.length ? 130 + (subtitle.length - 1) * 32 : 96);
    const bottom = c.bottom - PAD, actionY = bottom - m.TARGET_MIN / 2;
    const prose = mobile ? Math.max(m.BODY, 30) : m.BODY;
    const lists = [], fixed = [], headings = [];
    const control = (value, action, primary = false) => ({ key: value.id, kind: 'control', control: value, action, primary, h: m.TARGET_MIN });
    function copy(key, paragraphs, width, { fill = false, size = prose, align = 'left' } = {}) {
      const inset = fill ? PAD : 0, lines = []; let y = fill ? 18 : 0;
      for (const p of paragraphs) {
        const weight = p.emphasis ? 700 : 400;
        for (const line of wrapLines(measure, p.text, width - inset * 2, { size, weight })) {
          lines.push({ text: line, size, weight, tone: p.tone ?? 'text', y: y + size * .95 }); y += size * 1.32;
        }
      }
      return { key, kind: 'copy', lines, fill, inset, align, paragraphIds: paragraphs.map(p => p.id), h: Math.max(1, y + (fill ? 18 : 0)) };
    }
    function list(key, x, y, width, room, nodes) {
      let total = 0;
      const tops = nodes.map((n, i) => { if (i) total += n.gap ?? m.TARGET_GAP; const at = total; total += n.h; return at; });
      const scroll = !phone && total > room + .5;
      const h = phone ? room : Math.max(1, Math.min(total || 1, room - (scroll ? m.TARGET_MIN + m.TARGET_GAP : 0)));
      const limit = Math.max(0, total - h);
      // Item boundaries retain ordinary one-row paging. Extra stops let a long
      // supplied paragraph be read fully without adding another input control.
      const stops = [0];
      for (let i = 0; i < nodes.length; i++) {
        // Overlap by a full line so a page break never hides part of a sentence.
        const step = Math.max(m.TARGET_MIN, h - prose * 1.32);
        for (let at = tops[i]; at < tops[i] + nodes[i].h; at += step) {
          const next = Math.min(limit, at); if (next > stops[stops.length - 1]) stops.push(next);
        }
      }
      if (limit > stops[stops.length - 1]) stops.push(limit);
      lists.push({ key, x, top: y, w: width, h, nodes, tops, scroll, stops, limit: stops.length - 1 });
    }
    if (s.view === 'more') {
      // Sort each visible list, not the host's immutable snapshot. Phone has one list.
      const entries = items => [...items].sort((a, b) => a.label.localeCompare(b.label, 'en'))
        .map(e => control(e, ENTRY_ACTION[e.kind]));
      if (mobile) {
        const nodes = entries([...s.legal, ...s.personal]);
        if (s.note) nodes.push(copy('data-review-note', [{ id: 'note', text: s.note, tone: 'muted' }], inner, { size: m.TEXT_MIN }));
        list('data-list', c.x, top, inner, bottom - top, nodes);
      } else {
        const legal = entries(s.legal), personal = entries(s.personal);
        const colW = (inner - m.TARGET_GAP) / 2, rowTop = top + 64;
        headings.push({ text: s.legalTitle, x: PAD }, { text: s.personalTitle, x: PAD + colW + m.TARGET_GAP });
        const note = s.note ? copy('data-review-note', [{ id: 'note', text: s.note, tone: 'muted' }], inner, { size: m.TEXT_MIN }) : null;
        const room = bottom - rowTop - (note ? note.h + 32 : 0);
        const count = Math.max(legal.length, personal.length), total = count * m.TARGET_MIN + Math.max(0, count - 1) * m.TARGET_GAP;
        list('data-legal-list', left + colW / 2, rowTop, colW, room, legal);
        list('data-personal-list', left + colW * 1.5 + m.TARGET_GAP, rowTop, colW, room, personal);
        if (note) fixed.push({ node: note, x: c.x, y: rowTop + Math.min(total, room) + 32 + note.h / 2, w: inner });
      }
    } else if (s.view === 'policy') {
      list('privacy-policy-list', c.x, top, inner, actionY - m.TARGET_MIN / 2 - m.TARGET_GAP - top,
        s.paragraphs.map(p => copy(p.id, [p], inner)));
      const controls = [s.fullPolicy && control(s.fullPolicy, 'openPolicy'), s.done && control(s.done, 'done', true)].filter(Boolean);
      const bw = Math.min(520, (inner - m.TARGET_GAP * Math.max(0, controls.length - 1)) / Math.max(1, controls.length));
      const x0 = left + inner - controls.length * bw - Math.max(0, controls.length - 1) * m.TARGET_GAP;
      controls.forEach((node, i) => fixed.push({ node, x: controls.length === 1 ? c.x : x0 + bw / 2 + i * (bw + m.TARGET_GAP), y: actionY, w: bw }));
    } else if (phone) {
      const nodes = [];
      if (s.explanation.length) nodes.push(copy('account-rights-explanation', s.explanation, inner, { fill: true }));
      if (s.status) nodes.push(copy(s.status.id, [s.status], inner, { align: 'center' }));
      let edge = bottom;
      function pin(value, action, primary = false) {
        if (!value) return;
        fixed.push({ node: control(value, action, primary), x: c.x, y: edge - m.TARGET_MIN / 2, w: inner });
        edge -= m.TARGET_MIN + m.TARGET_GAP;
      }
      pin(s.done, 'done', true);
      if (s.view === 'download') pin(s.downloadAgain, 'openDownload');
      if (s.view === 'delete-review') pin(s.review, 'reviewDeletion');
      if (s.view === 'delete-confirm') pin(s.confirm, 'confirmDeletion');
      list('account-rights-list', c.x, top, inner, edge - top, nodes);
    } else {
      const nodes = [];
      if (s.explanation.length) nodes.push(copy('account-rights-explanation', s.explanation, inner, { fill: true }));
      if (s.view === 'download' && s.downloadAgain) nodes.push(control(s.downloadAgain, 'openDownload'));
      if (s.view === 'delete-review' && s.review) nodes.push(control(s.review, 'reviewDeletion'));
      if (s.view === 'delete-confirm' && s.confirm) nodes.push(control(s.confirm, 'confirmDeletion'));
      if (s.status) { const note = copy(s.status.id, [s.status], inner, { size: m.TEXT_MIN, align: 'center' }); note.gap = 16; nodes.push(note); }
      // The explanation uses full inner width; the rights control retains480px.
      nodes.forEach(n => { if (n.kind === 'control') n.width = Math.min(inner, 480); });
      list('account-rights-list', c.x, top + 12, inner, actionY - m.TARGET_MIN / 2 - m.TARGET_GAP - top - 12, nodes);
      if (s.done) fixed.push({ node: control(s.done, 'done', true), x: c.x, y: actionY, w: Math.min(inner, 480) });
    }
    const nodeShape = n => [n.key, n.kind, n.action, n.h, n.width, n.paragraphIds];
    const shape = [s.view, ...Object.values(m), L.width, L.height, c.x, c.y, c.w, c.h, c.top, c.bottom, w, top, titleSize,
      lists.map(l => [l.key, l.x, l.top, l.w, l.h, l.scroll, l.stops, l.nodes.map(nodeShape)]),
      fixed.map(f => [f.x, f.y, f.w, nodeShape(f.node)])];
    return { m, c, w, inner, titleSize, subtitle, top, headings, lists, fixed, shape };
  }
  function install(next) {
    const saved = new Map(offsets); let candidate;
    try { candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offsets.clear(); for (const [key, value] of saved) offsets.set(key, value); throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial) {
    let snapshot = initial, geo = geometry(initial), dead = false, stopTick, panel;
    const before = new Set(kit.items), owned = [], bindings = [], motions = new Set(), scrollParts = new Set();
    const ctx = { kit, menu }, { m, c, w, inner } = geo;
    const blocked = node => node.kind === 'control' && (snapshot.disabled || node.control.disabled || node.control.available !== true || !actions[node.action]);
    function gate(it, node) {
      const changed = disableTarget(menu, it, Boolean(blocked(node)));
      // Like the source pageButton, disabled ink stays legible, not double-dimmed.
      it.fade = (it.disabled ? 1 / .45 : 1) * (it.baseFade ?? 1);
      return changed;
    }
    function makeNode(read, x, y, width, moving = false) {
      const node = read(), select = node.kind === 'control' ? (p, input) => {
        const live = read();
        if (!dead && !removed && !p.disabled && !blocked(live)) actions[live.action]?.(live.control.id, p, input);
      } : undefined;
      const it = kit.add({ kind: 'plate', noMat: true, name: node.key, x, y, w: width, h: node.h, depth: 1.72,
        label: node.kind === 'control' ? node.control.label : undefined,
        draw: (g, W, H) => {
          const live = read();
          if (live.kind === 'control') {
            const unavailable = blocked(live), filled = live.primary && !unavailable;
            if (!unavailable) {
              rr(g, 0, 0, W, H, 18); g.fillStyle = filled ? palette.cta : palette.rowFill; g.fill();
            }
            const label = live.control.label;
            measure.font = `700 ${m.BODY}px ${FONT}`;
            let size = m.BODY;
            while (size > m.TEXT_MIN && measure.measureText(label).width > W - 40) { size--; measure.font = `700 ${size}px ${FONT}`; }
            fitText(g, label, W / 2, H / 2 + size * .36, { size, align: 'center', max: W - 24, color: filled ? palette.ctaText : unavailable ? palette.mutedText : palette.text });
          } else {
            if (live.fill) { rr(g, 0, 0, W, H, 16); g.fillStyle = palette.rowFill; g.fill(); }
            for (const line of live.lines) {
              const color = line.tone === 'error' ? (palette.name === 'light' ? '#B3261E' : '#FF8A80') : line.tone === 'muted' ? palette.mutedText : palette.text;
              T(g, line.text, live.align === 'center' ? W / 2 : live.inset, line.y,
                { size: line.size, weight: line.weight, align: live.align, color, max: W - live.inset * 2 });
            }
          }
        }, onSelect: select });
      it.panel = panel; if (node.kind === 'control') { it.controlId = node.control.id; gate(it, node); }
      bindings.push({ it, read, moving, previous: JSON.stringify(node) }); return it;
    }
    function remove() {
      if (dead) return; dead = true; stopTick?.();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      motions.clear(); scrollParts.clear(); bindings.length = 0;
    }
    try {
      panel = part(kit, 'multiplayer-panel', c.x, c.y, w, c.h, (g) => {
        T(g, snapshot.title, PAD, 66, { size: geo.titleSize, color: palette.text, max: inner });
        geo.subtitle.forEach((line, i) => T(g, line, PAD, 106 + i * 32, { size: m.TEXT_MIN, weight: 400, role: 'subtitle', color: palette.mutedText, max: inner }));
        geo.headings.forEach(heading => T(g, heading.text, heading.x, geo.top - c.top + m.H3 * .95, { size: m.H3, color: palette.text, max: (inner - m.TARGET_GAP) / 2 }));
      }, undefined, { v2Centre: true });
      geo.lists.forEach((l, index) => {
        const viewport = { x: l.x - l.w / 2, y: l.top, w: l.w, h: l.h };
        const rows = l.nodes.map((n, i) => {
          const read = () => geo.lists[index].nodes[i];
          const it = makeNode(read, l.x, l.top + l.tops[i] + n.h / 2, n.width ?? l.w, true);
          it.scrollViewports = [viewport];
          return { it, read, move: movingPart(ctx, it, viewport, scrollParts) };
        });
        const key = `${snapshot.view}:${l.key}`;
        const motion = scrollMotion(menu, offsets.get(key) ?? 0, l.limit, value => offsets.set(key, value), (value, busy) => {
          const at = Math.floor(value), position = value >= l.limit ? l.stops[l.limit] : l.stops[at] + (l.stops[at + 1] - l.stops[at]) * (value - at);
          rows.forEach(({ it, read, move }, i) => {
            move(l.x, l.top + l.tops[i] + l.nodes[i].h / 2 - position, busy);
            if (blocked(read())) disableTarget(menu, it, true);
            it.fade = (it.disabled ? 1 / .45 : 1) * (it.baseFade ?? 1);
          });
        }, motions, panel, { axis: 'y', viewports: [viewport], stops: l.stops, owner: panel, depth: 1.72 });
        if (l.scroll) {
          const y = l.top + l.h + m.TARGET_GAP + m.TARGET_MIN / 2, stride = Math.max(100, m.TARGET_MIN + m.TARGET_GAP);
          motion.arrows = [homeV2Chevron(ctx, `${l.key}-up`, l.x - stride / 2, y, 'up', false, () => { if (!dead && !removed) motion.move(-1); }),
            homeV2Chevron(ctx, `${l.key}-down`, l.x + stride / 2, y, 'down', false, () => { if (!dead && !removed) motion.move(1); })];
          motion.arrows.forEach(it => { it.panel = panel; scrollParts.add(it); });
        }
        motion.reset(offsets.get(key) ?? 0);
      });
      geo.fixed.forEach((f, i) => makeNode(() => geo.fixed[i].node, f.x, f.y, f.w));
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      stopTick = attachScrollTicker(menu, motions, scrollParts);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned,
      matches(next) { return equal(geo.shape, geometry(next).shape); },
      update(next) {
        const prior = snapshot, previousHeader = [prior.title, geo.subtitle, geo.headings];
        const previousDisabled = bindings.map(b => b.it.disabled);
        snapshot = next; geo = geometry(next);
        if (!equal(previousHeader, [next.title, geo.subtitle, geo.headings])) panel.redraw();
        // Apply clipping and host guards together before comparing retained paint.
        // Otherwise every identical update briefly re-enables off-list targets.
        for (const motion of motions) motion.paint();
        bindings.forEach((b, index) => {
          const node = b.read(), signature = JSON.stringify(node);
          if (!b.moving) gate(b.it, node);
          if (node.kind === 'control') b.it.label = node.control.label;
          if (b.it.disabled !== previousDisabled[index] || signature !== b.previous) { b.previous = signature; b.it.redraw(); }
        });
      },
      reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model);
  const phoneWindow = menu.xr?.active ? null : globalThis.window; // g3w1d: rotation can cross portrait/desktop.
  function resize() {
    if (removed || current.matches(model)) return;
    // A resize does not pass through the host's update/alias hook.
    const names = new Map(current.parts.filter(p => p.controlId).map(p => [p.controlId, p.name]));
    install(model);
    for (const p of current.parts) if (names.has(p.controlId)) p.name = names.get(p.controlId);
  }
  phoneWindow?.addEventListener('resize', resize);
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { if (current.matches(next)) current.update(next); else install(next); model = next; } },
    remove() { if (!removed) { removed = true; phoneWindow?.removeEventListener('resize', resize); current.remove(); offsets.clear(); } } };
}
