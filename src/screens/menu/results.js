// @ts-check
// Shared Results BODY. All score/account/completion facts and retry work stay with the host.
import { part, T, FONT, rr, glyph, wrapLines, palette, disableTarget,
  movingPart, scrollMotion, attachScrollTicker, homeV2Chevron } from '../../menu-kit/index.js';

import { createPlaylistCompleteScreen } from './results-playlist.js';

const PAD = 25;
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * @param {{kit:object,menu?:object}} context Existing host kit/runtime.
 * @param {{model:import('./results-contracts.js').ResultsModel,actions:import('./results-contracts.js').ResultsActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createResultsScreen(context, { model, actions }) {
  // A completed playlist gets the two-panel Playlist Complete screen; single songs
  // and stopped runs keep the plain summary. Switch bodies when the kind changes.
  const create = next => (next?.workout ? createPlaylistCompleteScreen : createSummaryScreen)(context, { model: next, actions });
  let screen = create(model), kind = Boolean(model?.workout), shown = false, options, removed = false;
  return { get parts() { return screen.parts; },
    reveal(opts) { if (!removed) { shown = true; options = opts; screen.reveal(opts); } },
    update(next) {
      if (removed) return;
      if (Boolean(next?.workout) === kind) { screen.update(next); return; }
      const prior = screen; screen = create(next); kind = Boolean(next?.workout); prior.remove();
      if (shown) screen.reveal(options);
    },
    remove() { if (!removed) { removed = true; screen.remove(); } } };
}

function createSummaryScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions, offset = 0;
  const measure = document.createElement('canvas').getContext('2d');
  function geometry(s) {
    const m = kit.metrics, L = kit.layout;
    const c = m.phonePortrait ? { ...L.centre, top: L.top + L.inset, bottom: L.bottom - L.inset,
      y: L.top + L.height / 2, h: L.height - 2 * L.inset } : L.centre;
    const cap = 900;
    const w = m.id === 'mobile' ? c.w : Math.min(cap, L.width - 2 * L.inset, m.id === 'vr' ? c.w : cap);
    const inner = w - 2 * PAD, nodes = [], controls = [];
    function lines(value, width, size, weight = 400) {
      if (value == null || value === '') return [];
      const wrapped = wrapLines(measure, value, width, { size, weight }), out = [];
      measure.save(); measure.font = `${weight} ${size}px ${FONT}`;
      for (const line of wrapped) {
        let chunk = '';
        for (const char of Array.from(line)) {
          if (chunk && measure.measureText(chunk + char).width > width) { out.push(chunk); chunk = ''; }
          chunk += char;
        }
        if (chunk) out.push(chunk);
      }
      measure.restore(); return out;
    }
    function copy(key, value, size, weight, tone, minimum = 0, baseline = size * .95) {
      const ink = lines(value, inner, size, weight);
      if (!ink.length) return;
      const h = Math.max(minimum, baseline + (ink.length - 1) * size * 1.3 + size * .3);
      nodes.push({ key, x: c.x, w: inner, h, gap: 0, lines: ink.map((text, i) => ({ text, size, weight, tone, x: 0, y: baseline + i * size * 1.3 })) });
    }
    copy('results-title', s.title, m.H2, 700, 'text', 54, 37 + Math.max(0, m.H2 - 32));
    copy('results-status', s.status, m.TEXT_MIN, 400, 'muted', 71, 29 + Math.max(0, m.TEXT_MIN - 18));
    const cols = m.id === 'mobile' ? (inner >= 2 * (6 * m.BODY + 40) + PAD ? 2 : 1) : 3;
    const cellW = (inner - (cols - 1) * PAD) / cols;
    const stats = s.stats;
    for (let start = 0; start < stats.length; start += cols) {
      const row = stats.slice(start, start + cols).map(stat => {
        const label = lines(stat.label, cellW - 40, m.TEXT_MIN), value = lines(stat.value, cellW - 40, m.BODY, 700);
        const labelBottom = 38 + (label.length - 1) * m.TEXT_MIN * 1.25;
        const valueTop = Math.max(88, labelBottom + m.TEXT_MIN * .3 + m.BODY);
        return { stat, label, value, valueTop, h: Math.max(110, value.length ? valueTop + (value.length - 1) * m.BODY * 1.25 + m.BODY * .3 + 12 : labelBottom + m.TEXT_MIN * .3 + 20) };
      });
      const h = Math.max(...row.map(cell => cell.h));
      const rowKey = `results-stats-${start / cols}`;
      nodes.push({ key: rowKey, h, gap: PAD, cells: row.map((cell, col) => ({
        key: cell.stat.id, x: c.x - inner / 2 + col * (cellW + PAD) + cellW / 2, w: cellW, h,
        lines: [...cell.label.map((text, i) => ({ text, x: 20, y: 38 + i * m.TEXT_MIN * 1.25, size: m.TEXT_MIN, weight: 400, tone: 'muted' })),
          ...cell.value.map((text, i) => ({ text, x: 20, y: cell.valueTop + i * m.BODY * 1.25, size: m.BODY, weight: 700, tone: cell.stat.emphasis === true ? 'highlight' : 'text' }))]
      })) });
    }
    const accountStart = nodes.length;
    copy('results-account', s.accountLine, Math.max(30, m.BODY), 700, 'highlight', 54, 42);
    copy('results-friend', s.friendLine, m.TEXT_MIN, 400, 'text');
    if (nodes.length > accountStart) nodes[accountStart].gap = 12;
    const buttonW = m.phonePortrait ? inner : (inner - PAD) / 2;
    for (const key of s.home ? ['home', 'playAgain'] : ['playAgain']) {
      const capability = s[key], label = capability.label ?? (key === 'home' ? 'Home' : 'Play again');
      const ink = lines(label, buttonW - 80, m.BODY, 700);
      controls.push({ key, label, lines: ink, w: buttonW, h: Math.max(m.TARGET_MIN, ink.length * m.BODY * 1.25 + 24) });
    }
    const footerH = m.phonePortrait ? controls.reduce((h, b) => h + b.h, 0) + (controls.length - 1) * m.TARGET_GAP
      : Math.max(...controls.map(control => control.h));
    let y = c.bottom - PAD - footerH;
    controls.forEach((control, i) => {
      if (!m.phonePortrait) control.h = footerH;
      control.x = m.phonePortrait || controls.length === 1 ? c.x : c.x + (i ? 1 : -1) * (buttonW + PAD) / 2;
      control.y = y + control.h / 2;
      if (m.phonePortrait) y += control.h + m.TARGET_GAP;
    });
    const top = c.top + PAD, bottom = c.bottom - PAD - footerH - m.TARGET_GAP;
    let total = 0;
    const tops = nodes.map((node, i) => {
      if (i) total += nodes[i - 1].gap ?? 0;
      const at = total; total += node.h; return at;
    });
    const room = bottom - top, scroll = !m.phonePortrait && total > room + .5;
    const h = Math.max(1, Math.min(total || 1, room - (scroll ? m.TARGET_MIN + m.TARGET_GAP : 0)));
    const limit = Math.max(0, total - h), stops = [0];
    // Intermediate stops keep even a single unusually long supplied cell fully readable.
    for (let at = Math.max(m.TARGET_MIN, h - m.TARGET_GAP); at < limit; at += Math.max(m.TARGET_MIN, h - m.TARGET_GAP)) stops.push(at);
    if (limit > 0) stops.push(limit);
    const shape = [m.id, m.TEXT_MIN, m.BODY, m.H2, m.TARGET_MIN, m.TARGET_GAP, c.x, c.y, c.h, w, top, h,
      nodes.map((n, i) => [n.key, n.h, tops[i], n.cells?.map(cell => [cell.key, cell.x, cell.w])]), controls.map(b => [b.key, b.x, b.y, b.w, b.h])];
    return { m, c, w, inner, nodes, tops, controls, top, h, scroll, stops, shape };
  }
  function install(next) {
    const saved = offset; let candidate;
    try { candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offset = saved; throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial) {
    let snapshot = initial, geo = geometry(initial), dead = false, stopTick, motion, panel;
    const before = new Set(kit.items), owned = [], bindings = [], moving = new Set(), motions = new Set();
    const { m, c, w } = geo, ctx = { kit, menu };
    const blocked = key => snapshot.busy || snapshot.disabled || snapshot[key]?.available !== true || snapshot[key]?.disabled
      || !actions[key] || (key === 'playAgain' && (typeof snapshot.playlistId !== 'string' || !snapshot.playlistId));
    function gate(it, key) { disableTarget(menu, it, Boolean(blocked(key))); }
    function paintLines(g, ink, x = 0) {
      for (const line of ink) T(g, line.text, x + line.x, line.y, { size: line.size, weight: line.weight,
        color: line.tone === 'muted' ? palette.mutedText : line.tone === 'highlight' ? palette.highlightText : palette.text });
    }
    function make(read, x, y, width, height, key, filled = false) {
      const it = kit.add({ kind: 'plate', noMat: true, name: key, x, y, w: width, h: height, depth: 1.72,
        draw: (g, W, H) => {
          const node = read();
          if (filled) { rr(g, 0, 0, W, H, 16); g.fillStyle = palette.rowFill; g.fill(); }
          paintLines(g, node.lines);
        } });
      it.panel = panel; bindings.push({ it, read, previous: JSON.stringify(read()) }); return it;
    }
    function remove() {
      if (dead) return; dead = true; stopTick?.();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      motions.clear(); moving.clear(); bindings.length = 0;
    }
    try {
      panel = part(kit, 'results-panel', c.x, c.y, w, c.h, undefined, undefined, { v2Centre: true });
      const viewport = { x: c.x - geo.inner / 2, y: geo.top, w: geo.inner, h: geo.h }, rows = [];
      geo.nodes.forEach((node, index) => {
        if (node.cells) node.cells.forEach((cell, col) => {
          const read = () => geo.nodes[index].cells[col];
          const it = make(read, cell.x, geo.top + geo.tops[index] + cell.h / 2, cell.w, cell.h, `${node.key}-${col}`, true);
          it.statId = cell.key; it.scrollViewports = [viewport];
          rows.push({ it, index, x: cell.x, move: movingPart(ctx, it, viewport, moving) });
        });
        else {
          const read = () => geo.nodes[index];
          const it = make(read, node.x, geo.top + geo.tops[index] + node.h / 2, node.w, node.h, node.key);
          it.scrollViewports = [viewport]; rows.push({ it, index, x: node.x, move: movingPart(ctx, it, viewport, moving) });
        }
      });
      motion = scrollMotion(menu, offset, geo.stops.length - 1, value => { offset = value; }, (value, busy) => {
        const at = Math.floor(value), position = value >= geo.stops.length - 1 ? geo.stops[geo.stops.length - 1]
          : geo.stops[at] + (geo.stops[at + 1] - geo.stops[at]) * (value - at);
        for (const row of rows) row.move(row.x, geo.top + geo.tops[row.index] + row.it.h / 2 - position, busy);
      }, motions, panel, { axis: 'y', viewports: [viewport], stops: geo.stops, owner: panel, depth: 1.72 });
      if (geo.scroll) {
        const y = geo.top + geo.h + m.TARGET_GAP + m.TARGET_MIN / 2, stride = Math.max(100, m.TARGET_MIN + m.TARGET_GAP);
        motion.arrows = ['up', 'down'].map((direction, i) => homeV2Chevron(ctx, `results-${direction}`, c.x + (i ? 1 : -1) * stride / 2, y, direction, false,
          () => { if (!dead && !removed) motion.move(i ? 1 : -1); }));
        motion.arrows.forEach(it => { it.panel = panel; moving.add(it); });
      }
      geo.controls.forEach((control, index) => {
        const read = () => geo.controls[index], key = control.key;
        const it = kit.add({ kind: 'plate', noMat: true, name: key === 'home' ? 'results-home' : 'play-again',
          x: control.x, y: control.y, w: control.w, h: control.h, depth: 1.7, label: control.label,
          draw: (g, W, H, item) => {
            const live = read(), primary = key === 'playAgain' && !item.disabled;
            rr(g, 0, 0, W, H, 18); g.fillStyle = primary ? palette.cta : palette.rowFill; g.fill();
            const color = primary ? palette.ctaText : item.disabled ? palette.mutedText : palette.text;
            const first = (H - live.lines.length * m.BODY * 1.25) / 2 + m.BODY;
            live.lines.forEach((line, i) => T(g, line, W / 2, first + i * m.BODY * 1.25, { size: m.BODY, align: 'center', color }));
            glyph(g, key === 'home' ? 'back' : 'play', key === 'home' ? 28 : W - 28, H / 2, 12, color);
          }, onSelect: (p, input) => {
            if (dead || removed || !p.alive || p.removing || p.hidden || p.disabled || p.target?.live === false || blocked(key)) return;
            if (key === 'home') actions.home?.(p, input); else actions.playAgain?.(snapshot.playlistId, p, input);
          } });
        it.panel = panel; gate(it, key); bindings.push({ it, read, control: key, previous: JSON.stringify(read()) });
      });
      motion.reset(offset);
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      stopTick = attachScrollTicker(menu, motions, moving);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned, snapshot: () => snapshot,
      matches(next) { return equal(geo.shape, geometry(next).shape); },
      update(next) {
        const priorDisabled = bindings.map(b => b.it.disabled);
        snapshot = next; geo = geometry(next); motion.paint();
        bindings.forEach((b, index) => {
          if (b.control) { gate(b.it, b.control); b.it.label = b.read().label; }
          const signature = JSON.stringify(b.read());
          if (signature !== b.previous || priorDisabled[index] !== b.it.disabled) { b.previous = signature; b.it.redraw(); }
        });
      }, reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model);
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { if (current.matches(next)) current.update(next); else install(next); } },
    remove() { if (!removed) { removed = true; current.remove(); } } };
}
