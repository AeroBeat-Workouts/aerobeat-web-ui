// @ts-check
// Saved/Playback BODY only. The host supplies all facts, frames and outcomes.
import { fitScore } from '../../menu-kit/score-format.js';
import { part, T, FONT, rr, palette, strokeWidth, disableTarget, movingPart,
  scrollMotion, attachScrollTicker, homeV2Chevron, PANEL_FRAME_OUTSET } from '../../menu-kit/index.js';
const PAD = 24, same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/**
 * @param {{kit:object,menu?:object}} context Existing native host kit.
 * @param {{model:import('./recordings-contracts.js').RecordingsModel,actions:import('./recordings-contracts.js').RecordingsActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createRecordingsScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions, live = model;
  const measure = document.createElement('canvas').getContext('2d'), offsets = new Map();
  const panes = { library: model.initialLibraryPanel ?? 'summary', playback: model.initialPlaybackPanel ?? 'watch' };
  const groups = { library: [['slots', 'Slots'], ['summary', 'Summary'], ['manage', 'Manage']], playback: [['info', 'Info'], ['watch', 'Watch'], ['moments', 'Moments']] };
  const globallyBlocked = s => s.capability !== 'available' || s.disabled || s.status !== 'ready';
  function scoreLabel(value, width, size) {
    if (value == null) return value;
    measure.font = `400 ${size}px ${FONT}`;
    return fitScore(measure, value, width);
  }
  function wrap(value, width, size, weight) {
    if (value == null || value === '') return [];
    measure.font = `${weight} ${size}px ${FONT}`;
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
  function copy(value, width, size, weight = 400, color = palette.text, x = 0, y = 0) {
    const lines = [];
    for (const text of wrap(value, width, size, weight)) {
      const bounds = measure.measureText(text), ascent = bounds.actualBoundingBoxAscent > 0 ? bounds.actualBoundingBoxAscent : size * .95;
      const descent = bounds.actualBoundingBoxDescent >= 0 ? bounds.actualBoundingBoxDescent : size * .3;
      lines.push({ text, x, y: y + ascent, size, weight, color }); y += Math.max(size * 1.32, ascent + descent + 4);
    }
    return { lines, h: y };
  }
  function geometry(s) {
    const m = kit.metrics, L = kit.layout, c = L.centre, narrow = m.id === 'mobile', gap = m.TARGET_GAP, hit = Math.max(m.TARGET_MIN, m.TARGET_HAND);
    const frameGap = gap + 2 * PANEL_FRAME_OUTSET;
    const stripY = c.top + (narrow ? 104 + frameGap : 0), top = stripY + hit + PAD + frameGap, height = (m.phonePortrait ? L.bottom - L.inset : c.bottom) - top;
    const columns = (narrow ? [c] : L.columns([360, 760, 360])).map((col, i) => ({ x: col.x, w: col.w, key: narrow ? panes[s.tab] : groups[s.tab][i][0] }));
    const read = (key, args, label, off = false, primary = false) => ({ key, args, label, off, primary });
    const selected = s.selected, id = selected?.id;
    const detailAction = (key, label, off = false, args = [], primary = false) => read(key, [id, ...args], label, !id || off, primary);
    const specs = columns.map(col => {
      const inner = col.w - PAD * 2, nodes = []; let y = PAD;
      function text(key, value, size = m.TEXT_MIN, weight = 400, color = palette.text) {
        const laid = copy(value, inner, size, weight, color); if (!laid.lines.length) return;
        nodes.push({ key, kind: 'text', top: y, h: laid.h, lines: laid.lines }); y += laid.h + gap;
      }
      function buttons(key, entries, bottom = false) {
        const width = (inner - gap * (entries.length - 1)) / entries.length;
        if (width < hit) throw new RangeError('Recordings controls cannot retain native target floors');
        const labels = entries.map(e => copy(e.label, width - PAD, m.TEXT_MIN, 700));
        const h = Math.max(hit, ...labels.map(l => l.h + 24));
        if (bottom) y = Math.max(y, height - PAD - h);
        nodes.push({ key, kind: 'buttons', top: y, h, entries, labels, width }); y += h + gap;
      }
      function row(key, title, detail, entry, selectedRow = false) {
        const a = copy(title, inner - 40, m.BODY, 700, palette.text, 20, 8);
        const b = copy(detail, inner - 40, m.TEXT_MIN, 400, palette.mutedText, 20, a.h + 4);
        const h = Math.max(hit, b.h + 8);
        nodes.push({ key, kind: entry ? 'row' : 'text', top: y, h, lines: [...a.lines, ...b.lines], entry, selected: selectedRow }); y += h + gap;
      }
      if (col.key === 'slots') {
        text('heading', 'Recordings', m.H2, 700);
        s.slots.forEach(slot => row(`slot-${slot.id}`, slot.title, slot.detail, read('selectSlot', [slot.id], slot.title, slot.disabled === true), slot.selected));
        text('used', s.slotsLabel, m.TEXT_MIN, 400, palette.mutedText);
      } else if (col.key === 'summary') {
        text('heading', selected?.title ?? s.emptyTitle, m.H2, 700);
        text('detail', selected?.detail ?? s.emptyDetail, m.TEXT_MIN, 400, palette.mutedText);
        if (selected) {
          const stage = !narrow && inner >= 650, left = stage ? 288 : 0, room = inner - left;
          const lines = [], start = y; let end = 0;
          const append = (v, size, color = palette.text) => { const laid = copy(v, room, size, 400, color, left, end); lines.push(...laid.lines); end = laid.h + 16; };
          append(scoreLabel(selected.scoreLabel, room, m.BODY), m.BODY, palette.highlightText);
          selected.feedback.forEach(f => { append(f.label, m.BODY); append(f.ratingLabel, m.TEXT_MIN, palette.mutedText); });
          nodes.push({ key: 'feedback', kind: 'text', top: start, h: Math.max(1, end, stage ? 240 : 0), lines, frame: stage, frameW: 260, frameH: 240 }); y += Math.max(end, stage ? 240 : 0) + gap;
          buttons('watch', [detailAction('openPlayback', 'Watch recording', selected.watchDisabled, [], true)], true);
        }
      } else if (col.key === 'manage') {
        text('heading', s.deleteConfirmation?.title ?? s.manageTitle, m.H2, 700);
        text('detail', s.deleteConfirmation?.detail ?? s.manageDetail, m.TEXT_MIN, 400, palette.mutedText);
        if (s.deleteConfirmation) {
          y = Math.max(y, height - PAD - hit * 2 - gap);
          buttons('keep', [detailAction('cancelDelete', 'Keep it')]);
          buttons('delete-confirm', [detailAction('confirmDelete', s.deleteConfirmation.confirmLabel, selected?.deleteDisabled, [], true)]);
        } else if (selected) buttons('delete', [detailAction('requestDelete', 'Delete', selected.deleteDisabled)], true);
      } else if (col.key === 'info') {
        text('heading', 'Details', m.H2, 700);
        text('title', selected?.title ?? s.emptyTitle, m.BODY, 700);
        text('detail', selected?.detail ?? s.emptyDetail, m.TEXT_MIN, 400, palette.mutedText);
        text('views', selected?.viewsLabel, m.TEXT_MIN, 400, palette.mutedText);
        text('score', scoreLabel(selected?.scoreLabel, inner, m.BODY), m.BODY, 400, palette.highlightText);
        buttons('saved', [read('changeTab', ['library'], 'All saved')], true);
      } else if (col.key === 'watch') {
        text('heading', selected?.title ?? 'Nothing to play', m.H2, 700);
        if (!selected) text('detail', s.emptyDetail ?? 'Choose a recording in Saved', m.TEXT_MIN, 400, palette.mutedText);
        else {
          const frameH = Math.max(120, height - y - hit - gap * 3 - m.TEXT_MIN * 1.32 - PAD);
          nodes.push({ key: 'frame', kind: 'frame', top: y, h: frameH, lines: [], frame: true, frameW: inner, frameH }); y += frameH + gap;
          const a = copy(selected.positionLabel, inner / 3, m.TEXT_MIN), b = copy(selected.durationLabel, inner / 3, m.TEXT_MIN, 400, palette.mutedText, inner * 2 / 3);
          nodes.push({ key: 'time', kind: 'progress', top: y, h: Math.max(a.h, b.h, m.TEXT_MIN * 1.32) + 24, lines: [...a.lines, ...b.lines], progress: selected.progress }); y += Math.max(a.h, b.h, m.TEXT_MIN * 1.32) + 24 + gap;
          buttons('transport', [detailAction('seekBy', '−10 s', selected.seekDisabled, [-10]), detailAction('togglePlayback', selected.playing === true ? 'Pause' : 'Play', selected.playDisabled || selected.playing == null, [], true), detailAction('seekBy', '+10 s', selected.seekDisabled, [10])]);
        }
      } else {
        text('heading', 'Moments', m.H2, 700);
        selected?.moments.forEach(moment => row(`moment-${moment.id}`, moment.timeLabel, moment.detail, detailAction('selectMoment', moment.detail, moment.disabled === true || selected.seekDisabled, [moment.id])));
        if (selected?.moments.length) text('hint', 'Tap a moment to jump there', m.TEXT_MIN, 400, palette.mutedText);
      }
      const end = Math.max(PAD, ...nodes.map(n => n.top + n.h)), scroll = end > height - PAD + .01;
      const viewH = height - PAD * 2 - (scroll ? hit + gap : 0), limit = Math.max(0, end - PAD - viewH), stops = [0];
      const step = Math.max(hit, viewH - Math.max(gap, m.BODY * 1.32));
      for (const n of nodes) for (let at = Math.max(0, n.top - PAD); at < n.top + n.h - PAD; at += step) { const stop = Math.min(limit, at); if (!stops.includes(stop)) stops.push(stop); }
      if (!stops.includes(limit)) stops.push(limit); stops.sort((a, b) => a - b);
      return { ...col, inner, nodes, scroll, viewH, stops };
    });
    const shape = [Object.values(m), [L.width, L.height, L.inset, c.x, c.y, c.w, c.h, c.top, c.bottom], s.tab, narrow ? panes[s.tab] : null, specs.map(p => [p.key, p.x, p.w, p.viewH, p.stops, p.nodes.map(n => [n.key, n.kind, n.top, n.h, n.entries?.map(e => e.key), n.frameW, n.frameH])])];
    return { m, L, c, narrow, gap, hit, stripY, top, height, specs, shape };
  }
  function install(next, geo) {
    const saved = new Map(offsets); let candidate;
    try { candidate = buildBody(next, geo); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offsets.clear(); for (const [k, v] of saved) offsets.set(k, v); throw error; }
    const prior = current; current = candidate; live = next; prior?.remove();
  }
  function buildBody(initial, initialGeo) {
    let snapshot = initial, geo = initialGeo, dead = false, stopTick;
    const before = new Set(kit.items), owned = [], bindings = [], gates = [], motions = new Set(), movers = new Set(), ctx = { kit, menu };
    const { m, c, gap, hit } = geo;
    function guard(it, viewport, motion) {
      if (dead || removed || !revealed || !current?.parts.includes(it) || !it.alive || it.removing || it.hidden || it.disabled || !(it.show >= .99) || it.want !== 1 || !it.target || it.target.disabled || motion?.busy) return false;
      if (!viewport) return true;
      const x = it.x - it.w / 2, y = it.y - it.h / 2;
      return x >= viewport.x - .01 && x + it.w <= viewport.x + viewport.w + .01 && y >= viewport.y - .01 && y + it.h <= viewport.y + viewport.h + .01;
    }
    function invoke(entry, it, input) { if (!globallyBlocked(snapshot) && !entry.off) actions[entry.key]?.(...entry.args, it, input); }
    function remember(it, get) { bindings.push({ it, get, previous: JSON.stringify(get()), frame: snapshot.selected?.frame }); return it; }
    function drawLines(g, lines) { for (const l of lines) T(g, l.text, l.x, l.y, { size: l.size, weight: l.weight, color: l.color }); }
    function button(name, x, y, w, h, get, viewport, motion, local) {
      let target;
      target = kit.add({ kind: 'plate', noMat: true, name, x, y, w, h, depth: 1.69,
        draw: (g, W, H, item) => {
          const e = get(); item.fade = item.disabled ? 1 / .45 : 1;
          rr(g, 0, 0, W, H, 18); g.fillStyle = e.primary && !item.disabled ? palette.cta : palette.rowFill; g.fill();
          const laid = copy(e.label, W - PAD, m.TEXT_MIN, 700, item.disabled ? palette.mutedText : e.primary ? palette.ctaText : palette.text);
          laid.lines.forEach(l => T(g, l.text, W / 2, (H - laid.h) / 2 + l.y, { size: l.size, align: 'center', color: l.color }));
        }, onSelect: (nativePart, input) => {
          if (nativePart !== target || !guard(target, viewport, motion?.())) return;
          const e = get(); if (local) local(e, nativePart, input); else invoke(e, nativePart, input);
        } });
      remember(target, get); gates.push({ it: target, get, viewport, motion, local: Boolean(local) }); return target;
    }
    function sync() {
      for (const gate of gates) {
        const { it, get, viewport, motion, local } = gate, e = get();
        const crop = viewport && (it.x - it.w / 2 < viewport.x - .01 || it.x + it.w / 2 > viewport.x + viewport.w + .01 || it.y - it.h / 2 < viewport.y - .01 || it.y + it.h / 2 > viewport.y + viewport.h + .01);
        const off = e.off || (!local && (globallyBlocked(snapshot) || typeof actions[e.key] !== 'function')) || crop || motion?.()?.busy || it.hidden;
        disableTarget(menu, it, Boolean(off)); it.fade = it.disabled ? 1 / .45 : 1;
      }
    }
    function remove() { if (dead) return; dead = true; stopTick?.(); for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); } bindings.length = 0; gates.length = 0; motions.clear(); movers.clear(); }
    try {
      part(kit, 'rec-strip', c.x, geo.stripY + (hit + PAD) / 2, geo.narrow ? c.w : geo.L.width - geo.L.inset * 2, hit + PAD, undefined, undefined, { v2Centre: true });
      if (geo.narrow) part(kit, 'rec-tabs-bg', c.x, c.top + 52, c.w, 104, undefined, undefined, { v2Centre: true });
      const tabW = Math.min(280, (c.w - PAD * 2 - gap) / 2);
      ['library', 'playback'].forEach((key, i) => button(`rec-tab-${key}`, c.x + (i ? 1 : -1) * (tabW + gap) / 2, geo.stripY + hit / 2 + 12, tabW, hit,
        () => ({ key: 'changeTab', args: [key], label: key === 'library' ? 'Saved' : 'Playback', primary: snapshot.tab === key, off: false })));
      if (geo.narrow) {
        const w = (c.w - PAD * 2 - gap * 2) / 3;
        groups[snapshot.tab].forEach(([key, label], i) => button(`rec-pane-${key}`, c.x + (i - 1) * (w + gap), c.top + 52, w, hit,
          () => ({ key, label, primary: panes[snapshot.tab] === key, off: false }), undefined, undefined, e => {
            if (panes[snapshot.tab] === e.key) return;
            const old = panes[snapshot.tab]; panes[snapshot.tab] = e.key;
            try { install(snapshot, geometry(snapshot)); } catch (error) { panes[snapshot.tab] = old; throw error; }
          }));
      }
      geo.specs.forEach((spec, paneIndex) => {
        let motion;
        const panel = part(kit, `rec-${spec.key}`, spec.x, geo.top + geo.height / 2, spec.w, geo.height, undefined, undefined, { v2Centre: true });
        const viewport = { x: spec.x - spec.inner / 2, y: geo.top + PAD, w: spec.inner, h: spec.viewH }, places = [];
        const getPane = () => geo.specs[paneIndex];
        spec.nodes.forEach((node, index) => {
          const get = () => getPane().nodes[index], y = geo.top + node.top, split = node.h > spec.viewH;
          const attach = (it, target = false) => { it.panel = panel; it.scrollViewports = [viewport]; places.push({ it, index, target, move: movingPart(ctx, it, viewport, movers) }); return it; };
          if (node.kind === 'buttons') {
            node.entries.forEach((e, i) => attach(button(`rec-${node.key}-${i}`, spec.x - spec.inner / 2 + node.width / 2 + i * (node.width + gap), y + node.h / 2, node.width, node.h, () => get().entries[i], viewport, () => motion)));
          } else {
            let target;
            const it = remember(kit.add({ kind: 'plate', noMat: true, name: `rec-${node.key}${split ? '-copy' : ''}`, x: spec.x, y: y + node.h / 2, w: spec.inner, h: node.h, depth: 1.7,
              draw: (g, W, H, item) => {
                const n = get();
                if (n.kind === 'row') { rr(g, 0, 0, W, H, 16); g.fillStyle = n.selected ? palette.selectedFill : palette.rowFill; g.fill(); if (n.selected) { g.lineWidth = strokeWidth(2, m); g.strokeStyle = palette.highlight; g.stroke(); } }
                if (n.frame) { rr(g, 0, 0, n.frameW, n.frameH, 16); g.fillStyle = palette.rowFill; g.fill(); const frame = snapshot.selected?.frame; if (frame) { g.save(); g.beginPath(); rr(g, 0, 0, n.frameW, n.frameH, 16); g.clip(); g.drawImage(frame, 0, 0, n.frameW, n.frameH); g.restore(); } }
                if (n.kind === 'progress') { const width = W, at = H - 12; rr(g, 0, at, width, 12, 6); g.fillStyle = palette.progressTrack; g.fill(); if (Number.isFinite(n.progress) && n.progress >= 0 && n.progress <= 1 && n.progress > 0) { rr(g, 0, at, width * n.progress, 12, 6); g.fillStyle = palette.highlight; g.fill(); } }
                drawLines(g, n.lines); item.fade = item.disabled ? 1 / .45 : 1;
              }, onSelect: node.entry && !split ? (nativePart, input) => { if (nativePart === target && guard(target, viewport, motion)) invoke(get().entry, nativePart, input); } : undefined }), get);
            attach(it);
            if (node.entry) {
              target = it;
              if (split) target = attach(kit.add({ kind: 'plate', noMat: true, name: `rec-${node.key}`, x: spec.x, y: y + hit / 2, w: spec.inner, h: hit, depth: 1.69, draw: () => {}, onSelect: (nativePart, input) => { if (nativePart === target && guard(target, viewport, motion)) invoke(get().entry, nativePart, input); } }), true);
              gates.push({ it: target, get: () => get().entry, viewport, motion: () => motion });
            }
          }
        });
        motion = scrollMotion(menu, offsets.get(spec.key) ?? 0, spec.stops.length - 1, value => offsets.set(spec.key, value), (value, busy) => {
          const at = Math.floor(value), stops = getPane().stops, last = stops.length - 1;
          const shift = at >= last ? stops[last] : stops[at] + (stops[at + 1] - stops[at]) * (value - at);
          for (const p of places) { const n = getPane().nodes[p.index]; p.move(p.it.x, geo.top + n.top + (p.target ? hit : n.h) / 2 - shift, busy); }
          sync();
        }, motions, panel, { axis: 'y', viewports: [viewport], stops: spec.stops, owner: panel, depth: places[0]?.it.depth });
        if (spec.scroll) {
          motion.arrows = ['up', 'down'].map((direction, i) => {
            let target;
            target = homeV2Chevron(ctx, `rec-${spec.key}-${direction}`, spec.x + (i ? 1 : -1) * (hit + gap) / 2, viewport.y + viewport.h + gap + hit / 2, direction, false,
              (nativePart) => { if (nativePart === target && guard(target, undefined, motion)) motion.move(i ? 1 : -1); });
            target.panel = panel; movers.add(target); return target;
          });
        }
        motion.reset(offsets.get(spec.key) ?? 0);
      });
      sync();
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      stopTick = attachScrollTicker(menu, motions, movers);
    } catch (error) { for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it); remove(); throw error; }
    return { parts: owned, matches(nextGeo) { return same(geo.shape, nextGeo.shape); },
      update(next, nextGeo) {
        const disabled = bindings.map(b => b.it.disabled); snapshot = next; geo = nextGeo;
        for (const motion of motions) motion.paint(); sync();
        bindings.forEach((b, i) => { const value = JSON.stringify(b.get()), frame = snapshot.selected?.frame;
          if (value !== b.previous || disabled[i] !== b.it.disabled || (b.get().frame && frame !== b.frame)) b.it.redraw(); b.previous = value; b.frame = frame;
        });
      }, reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model, geometry(model));
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { const geo = geometry(next); if (current.matches(geo)) { current.update(next, geo); live = next; } else install(next, geo); } },
    remove() { if (!removed) { removed = true; current.remove(); } } };
}
