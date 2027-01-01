// @ts-check
// Supplied status BODY only. Bottom-nav Check/Send/Continue remain host-owned.
import { onboardingPanel, T, textFont, rr, wrapLines, palette, disableTarget,
  movingPart, scrollMotion, attachScrollTicker, homeV2Chevron } from '../../menu-kit/index.js';

const intents = ['resend', 'changeEmail', 'playGuest', 'askAgain'];
const names = { resend: 'u13-resend', changeEmail: 'u13-change', playGuest: 'u13-guest', askAgain: 'u13-ask-again' };

/**
 * @param {{kit:object,menu?:object}} context Existing native kit/runtime.
 * @param {{model:import('./parent-consent-status-contracts.js').ParentConsentStatusModel,actions:import('./parent-consent-status-contracts.js').ParentConsentStatusActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createParentConsentStatusScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions, offset = 0;
  const measure = document.createElement('canvas').getContext('2d');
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
  function geometry(s) {
    const m = kit.metrics, c = kit.layout.centre, inner = c.w - 48, nodes = [];
    function heading(key, value, baseline, size, weight, pitch, tone, role = undefined) {
      const copy = wrap(value, c.w - 80, size, weight, role), first = size * .95 + 8;
      const top = baseline - first, h = first + Math.max(0, copy.length - 1) * pitch + size * .3 + 8;
      nodes.push({ kind: 'heading', key, x: c.x, w: c.w - 80, top, h,
        lines: copy.map((text, i) => ({ text, y: first + i * pitch, size, weight, tone, role })) });
      return baseline + Math.max(0, copy.length - 1) * pitch;
    }
    // Conservative live ascent fits inside the clipped 24px inset, never .8.
    const titleLast = heading('u13-pending-title', s.title, Math.max(62, 24 + m.H3 * .95), m.H3, 700, m.H3 * 1.25, 'text');
    const subtitleLast = heading('u13-pending-subtitle', s.subtitle, 100 + titleLast - Math.max(62, 24 + m.H3 * .95),
      m.TEXT_MIN, 400, Math.max(32, m.TEXT_MIN * 1.3), 'muted', 'subtitle');
    let at = 18; const statusLines = [];
    for (const paragraph of s.paragraphs) {
      const size = paragraph.role === 'message' ? m.BODY : m.TEXT_MIN, weight = paragraph.role === 'message' ? 700 : 400;
      for (const text of wrap(paragraph.text, inner - 48, size, weight)) {
        statusLines.push({ text, y: at + size * .95, size, weight, tone: paragraph.tone }); at += size * 1.32;
      }
    }
    const statusTop = Math.max(160, subtitleLast + m.TEXT_MIN * .3 + 24), statusH = at + 18;
    nodes.push({ kind: 'status', key: 'u13-pending-status', x: c.x, w: inner, top: statusTop, h: statusH, lines: statusLines });
    let end = statusTop + statusH;
    s.controls.forEach((row, rowIndex) => {
      const w = (inner - (row.length - 1) * m.TARGET_GAP) / row.length;
      const buttons = row.map((control, col) => {
        const copy = wrap(control.label, w - 24, m.BODY, 700);
        return { kind: 'control', key: names[control.intent], intent: control.intent, row: rowIndex, col,
          x: c.x - inner / 2 + w / 2 + col * (w + m.TARGET_GAP), w, copy,
          h: Math.max(m.TARGET_MIN, copy.length * m.BODY * 1.3 + 24) };
      });
      const h = Math.max(...buttons.map(button => button.h)), top = end + m.TARGET_GAP;
      for (const button of buttons) nodes.push({ ...button, top, h });
      end = top + h;
    });
    const scroll = end > c.h - 24, start = 24;
    const viewH = Math.max(m.TARGET_MIN, c.h - 48 - (scroll ? m.TARGET_MIN + m.TARGET_GAP : 0));
    const limit = Math.max(0, end - start - viewH), stops = [0];
    const step = Math.max(m.TARGET_MIN, viewH - Math.max(m.TARGET_GAP, m.H3 * 1.25, m.BODY * 1.32));
    for (const n of nodes) {
      for (let pos = Math.max(0, n.top - start); pos < n.top + n.h - start; pos += step) stops.push(Math.min(limit, pos));
      // Include exact full-control positions; tall copy gets a separate native target.
      if (n.kind === 'control') {
        stops.push(Math.max(0, Math.min(limit, n.top + n.h / 2 - start - viewH / 2)));
        stops.push(Math.max(0, Math.min(limit, n.top + n.h - start - viewH)));
      }
    }
    stops.push(limit);
    const ordered = [...new Set(stops)].sort((a, b) => a - b);
    const shape = JSON.stringify([Object.values(m), c, scroll, viewH,
      nodes.map(n => [n.kind, n.key, n.intent, n.row, n.col, n.x, n.w, n.top, n.h])]);
    return { m, c, nodes, start, viewH, scroll, stops: ordered, shape };
  }
  function install(next, geo = geometry(next)) {
    const saved = offset; let candidate;
    try { candidate = buildBody(next, geo); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offset = saved; throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial, initialGeometry) {
    let snapshot = initial, geo = initialGeometry, dead = false, stopTick, motion;
    const before = new Set(kit.items), owned = [], bindings = [], places = [], motions = new Set(), movers = new Set(), m = geo.m;
    const control = n => snapshot.controls[n.row]?.[n.col];
    const blocked = n => snapshot.busy !== false || snapshot.disabled !== false || control(n)?.enabled !== true
      || control(n)?.disabled !== false || !intents.includes(n.intent) || typeof actions?.[n.intent] !== 'function';
    const live = it => !dead && !removed && it.alive && !it.removing && !it.hidden && !it.disabled;
    function remove() {
      if (dead) return; dead = true; stopTick?.();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      motions.clear(); movers.clear(); bindings.length = 0; places.length = 0;
    }
    try {
      const panel = onboardingPanel(kit, 'ob-panel', null, {});
      const viewport = { x: geo.c.left + 24, y: geo.c.top + geo.start, w: geo.c.w - 48, h: geo.viewH };
      geo.nodes.forEach((node, index) => {
        const get = () => geo.nodes[index], button = node.kind === 'control', split = button && node.h > geo.viewH;
        const select = (it, input) => { const n = get(); if (live(it) && !blocked(n)) actions[n.intent]?.(it, input); };
        const signature = () => JSON.stringify(button ? [get(), blocked(get())] : [get()]);
        const it = kit.add({ kind: 'plate', noMat: true, panel, name: `${node.key}${split ? '-copy' : ''}`,
          label: button ? control(node)?.label ?? '' : undefined,
          x: node.x, y: geo.c.top + node.top + node.h / 2, w: node.w, h: node.h, depth: 1.72,
          onSelect: button && !split ? select : undefined,
          draw: (g, W, H) => {
            const n = get();
            if (n.kind !== 'heading') { rr(g, 0, 0, W, H, n.kind === 'status' ? 16 : Math.min(20, H / 2)); g.fillStyle = palette.rowFill; g.fill(); }
            if (n.kind === 'control') {
              const first = (H - Math.max(0, n.copy.length - 1) * m.BODY * 1.3) / 2 + m.BODY * .36;
              n.copy.forEach((text, i) => T(g, text, W / 2, first + i * m.BODY * 1.3,
                { size: m.BODY, weight: 700, align: 'center', color: blocked(n) ? palette.disabled : palette.text }));
            } else n.lines.forEach(line => T(g, line.text, n.kind === 'status' ? 24 : 0, line.y,
              { size: line.size, weight: line.weight, role: line.role, color: line.tone === 'muted' ? palette.mutedText : line.tone === 'highlight' ? palette.highlightText : palette.text }));
          } });
        it.scrollViewports = [viewport];
        bindings.push({ it, read: signature, previous: signature(), index, button });
        places.push({ it, index, gated: button && !split, move: movingPart({ kit, menu }, it, viewport, movers) });
        if (split) {
          // Full label stays on its native filled row. Only the hit region is
          // separated when that row cannot ever fit wholly in the viewport.
          const target = kit.add({ kind: 'plate', noMat: true, panel, name: node.key, label: control(node)?.label ?? '',
            x: node.x, y: it.y, w: node.w, h: m.TARGET_MIN, depth: 1.71, draw: () => {}, onSelect: select });
          target.scrollViewports = [viewport];
          places.push({ it: target, index, gated: true, move: movingPart({ kit, menu }, target, viewport, movers) });
        }
      });
      const apply = (value, busy) => {
        const at = Math.floor(value), last = geo.stops.length - 1;
        const position = at >= last ? geo.stops[last] : geo.stops[at] + (geo.stops[at + 1] - geo.stops[at]) * (value - at);
        for (const p of places) {
          const n = geo.nodes[p.index]; p.move(n.x, geo.c.top + n.top + n.h / 2 - position, busy);
          if (p.gated) { p.it.label = control(n)?.label ?? ''; if (blocked(n)) disableTarget(menu, p.it, true); }
          p.it.fade = p.it.disabled ? 1 / .45 : 1;
        }
      };
      motion = scrollMotion(menu, offset, geo.stops.length - 1, value => { offset = value; }, apply, motions, panel, { axis: 'y', viewports: [viewport], stops: geo.stops, owner: panel, depth: 1.72 });
      if (geo.scroll) {
        const stride = m.TARGET_MIN + m.TARGET_GAP, y = viewport.y + geo.viewH + m.TARGET_GAP + m.TARGET_MIN / 2;
        motion.arrows = ['up', 'down'].map((direction, i) => homeV2Chevron({ kit, menu }, `u13-status-${direction}`,
          geo.c.x + (i ? 1 : -1) * stride / 2, y, direction, false, () => { if (!dead && !removed) motion.move(i ? 1 : -1); }));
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
        for (const b of bindings) { const value = b.read(); if (value !== b.previous) { b.previous = value; b.it.redraw(); } }
      }, reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model);
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { const geo = geometry(next); if (current.matches(geo)) current.update(next, geo); else install(next, geo); } },
    remove() { if (!removed) { removed = true; current.remove(); } } };
}
