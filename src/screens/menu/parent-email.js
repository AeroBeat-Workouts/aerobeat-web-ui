// @ts-check
// Parent Email BODY only: the host owns entry, validation, Send, policy and shell.
import { onboardingPanel, T, FONT, textFont, rr, rowBackground, palette, strokeWidth, disableTarget, drawTextSelection, textCaret,
  movingPart, scrollMotion, attachScrollTicker, homeV2Chevron } from '../../menu-kit/index.js';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * @param {{kit:object,menu?:object}} context Existing host native runtime only.
 * @param {{model:import('./parent-email-contracts.js').ParentEmailModel,actions:import('./parent-email-contracts.js').ParentEmailActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createParentEmailScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions, offset = 0, inputCleanup = null, inputEpoch = 0;
  const measure = document.createElement('canvas').getContext('2d');
  function stopInput() { inputEpoch++; const cleanup = inputCleanup; inputCleanup = null; cleanup?.(); }
  function wrap(value, width, size, weight = 400, role = undefined) {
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
    const m = kit.metrics, c = kit.layout.centre, inner = c.w - 48, half = (inner - m.TARGET_GAP) / 2;
    const keys = Boolean(menu.xr?.active && s.typing), nodes = [];
    const header = [], titleFirst = Math.max(62, 24 + m.H3 * .95);
    const addLines = (dest, value, width, size, weight, first, muted = false, error = false, role = undefined) => {
      const lines = wrap(value, width, size, weight, role);
      lines.forEach((text, i) => dest.push({ text, size, weight, role, y: first + i * size * 1.32, muted, error }));
      return lines.length ? first + (lines.length - 1) * size * 1.32 + size * .3 : 0;
    };
    let headerEnd = addLines(header, s.title, c.w - 80, m.H3, 700, titleFirst);
    if (!keys) headerEnd = Math.max(headerEnd, addLines(header, s.subtitle, c.w - 80, m.TEXT_MIN, 400,
      Math.max(100, headerEnd + 12 + m.TEXT_MIN * .95), true, false, 'subtitle'));
    nodes.push({ key: 'parent-email-header', kind: 'copy', x: c.x, w: c.w - 80, top: 0, h: Math.max(1, headerEnd + 8), lines: header });
    const fieldLines = [], hasEmail = s.email != null && s.email !== '';
    const fieldEnd = addLines(fieldLines, hasEmail ? s.email : s.placeholder, inner - 48, m.BODY, hasEmail ? 700 : 400, m.BODY * .95 + 8, !hasEmail);
    const fieldH = Math.max(m.TARGET_MIN + 5, fieldEnd + 8), fieldTop = Math.max((keys ? 125 : 200) - fieldH / 2, headerEnd + 16);
    nodes.push({ key: 'u13-email-field', kind: 'field', x: c.x, w: inner, top: fieldTop, h: fieldH, lines: fieldLines });
    let end = fieldTop + fieldH, footer = false, buttonH = m.TARGET_MIN;
    if (!keys) {
      const status = [], statusH = Math.max(40, m.TEXT_MIN * 1.25 + 12);
      addLines(status, s.status, inner - 24, m.TEXT_MIN, 400, m.TEXT_MIN * .95 + 6, false, true);
      const actualStatusH = Math.max(statusH, status.length ? status.at(-1).y + m.TEXT_MIN * .3 + 6 : 0);
      const statusTop = Math.max(262 - actualStatusH / 2, end + 8);
      nodes.push({ key: 'u13-email-status', kind: 'status', x: c.x, w: inner, top: statusTop, h: actualStatusH, lines: status });
      const info = []; let at = m.BODY * .95 + 4;
      for (const paragraph of s.info) {
        const last = addLines(info, paragraph, inner, m.BODY, 400, at);
        if (last) at = last + m.BODY * 1.02;
      }
      const last = addLines(info, s.note, inner, m.TEXT_MIN, 400, info.length ? at - m.BODY * .95 + m.TEXT_MIN * .95 : m.TEXT_MIN * .95 + 4, true);
      const infoH = Math.max(1, last || (info.length ? info.at(-1).y + info.at(-1).size * .3 + 4 : 0));
      const infoTop = Math.max(292, statusTop + actualStatusH + 10);
      nodes.push({ key: 'u13-parent-info', kind: 'copy', x: c.x, w: inner, top: infoTop, h: infoH, lines: info }); end = infoTop + infoH;
      const controls = ['privacy', 'guest'].map((key, i) => {
        const lines = [], last = addLines(lines, s[key].label, half - 32, m.BODY, 700, m.BODY * .95 + 8);
        return { key: `u13-${key}`, kind: key, x: c.x + (i ? 1 : -1) * (half + m.TARGET_GAP) / 2, w: half, h: Math.max(m.TARGET_MIN, last + 8), lines };
      });
      buttonH = Math.max(...controls.map(n => n.h)); footer = buttonH < c.h / 3;
      controls.forEach(n => { n.h = buttonH; n.top = footer ? c.h - 24 - buttonH : end + m.TARGET_GAP; nodes.push(n); });
      if (!footer) end += m.TARGET_GAP + buttonH;
    }
    const room = (footer ? c.h - 24 - buttonH - m.TARGET_GAP : c.h - 24) - 24;
    const scroll = end > 24 + room + .5, viewH = Math.max(m.TARGET_MIN, room - (scroll ? m.TARGET_MIN + m.TARGET_GAP : 0));
    const limit = Math.max(0, end - 24 - viewH), stops = [0];
    for (const n of nodes) if (!(footer && ['privacy', 'guest'].includes(n.kind))) {
      for (let at = Math.max(0, n.top - 24); at < n.top + n.h - 24; at += Math.max(m.TARGET_MIN, viewH - Math.max(m.TARGET_GAP, m.BODY * 1.32))) {
        const next = Math.min(limit, at); if (!stops.includes(next)) stops.push(next);
      }
    }
    if (!stops.includes(limit)) stops.push(limit); stops.sort((a, b) => a - b);
    const shape = [Object.values(m), c, keys, footer, viewH, stops, nodes.map(n => [n.key, n.x, n.w, n.top, n.h])];
    return { m, c, inner, keys, footer, nodes, viewH, scroll, stops, shape };
  }
  function install(next, geo = geometry(next)) {
    const saved = offset; let candidate;
    try { candidate = buildBody(next, geo); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offset = saved; throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial, initialGeo) {
    let snapshot = initial, geo = initialGeo, dead = false, stopTick;
    const before = new Set(kit.items), owned = [], bindings = [], places = [], motions = new Set(), movers = new Set(), m = geo.m, ctx = { kit, menu };
    const blocked = kind => {
      const cap = kind === 'field' ? snapshot.emailEntry : snapshot[kind];
      return snapshot.busy !== false || snapshot.disabled !== false || cap?.available !== true || cap.disabled !== false
        || (kind === 'field' ? typeof actions.requestEmail !== 'function' : typeof actions[kind] !== 'function' || typeof cap.label !== 'string' || !cap.label);
    };
    const live = it => !dead && !removed && it.alive && !it.removing && !it.hidden && !it.disabled;
    function invoke(kind, it, input) {
      if (!live(it) || blocked(kind)) return;
      if (kind === 'field') {
        // A press on the open field only moves its caret.
        if (inputCleanup && snapshot.typing) return;
        // Cleanup may synchronously publish a model, replace this body or open
        // another request. Ownership is screen-scoped, not tied to this body.
        const epoch = ++inputEpoch, prior = inputCleanup; inputCleanup = null; prior?.();
        if (removed || epoch !== inputEpoch) return;
        const cleanup = actions.requestEmail?.(snapshot.email, it, input);
        if (typeof cleanup === 'function') { if (removed || epoch !== inputEpoch) cleanup(); else inputCleanup = cleanup; }
      } else { stopInput(); if (!removed) actions[kind]?.(it, input); }
    }
    function remove() {
      if (dead) return; dead = true; stopTick?.();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      motions.clear(); movers.clear(); bindings.length = 0;
    }
    const bind = (it, read) => { bindings.push({ it, read, previous: read() }); return it; };
    try {
      const panel = onboardingPanel(kit, 'ob-panel', null, { title: '', subtitle: '' });
      const viewport = { x: geo.c.x - geo.inner / 2, y: geo.c.top + 24, w: geo.inner, h: geo.viewH };
      geo.nodes.forEach((node, index) => {
        const get = () => geo.nodes[index], actionable = ['field', 'privacy', 'guest'].includes(node.kind);
        const fixed = geo.footer && ['privacy', 'guest'].includes(node.kind), split = actionable && !fixed && node.h > geo.viewH;
        const read = () => [get(), node.kind === 'field' && snapshot.typing, node.kind === 'field' && snapshot.email, actionable && !split && blocked(node.kind)];
        const it = bind(kit.add({ kind: 'plate', noMat: true, panel, name: `${node.key}${split ? '-copy' : ''}`,
          x: node.x, y: geo.c.top + node.top + node.h / 2, w: node.w, h: node.h, depth: 1.7,
          draw: (g, W, H, part) => {
            const n = get();
            if (n.kind === 'field') {
              rr(g, 1, 1, W - 2, H - 2, 16); g.fillStyle = palette.rowFill; g.fill();
              g.strokeStyle = snapshot.typing ? palette.highlight : palette.mutedText; g.lineWidth = strokeWidth(2, m); g.stroke();
            } else if (actionable) rowBackground(g, W, H);
            // Wrapped email text: the same lines place the selection, caret and taps.
            const painted = n.kind === 'field' && snapshot.typing && n.lines.length ? { value: snapshot.email || '', size: m.BODY,
              weight: snapshot.email ? 700 : 400, height: Math.round(m.BODY * 1.2), lines: n.lines.map(line => ({ text: snapshot.email ? line.text : '', x: 24, y: line.y - m.BODY * .3 })) } : null;
            const selected = painted && drawTextSelection(g, part, painted);
            for (const line of n.lines) T(g, line.text, n.kind === 'status' || actionable && n.kind !== 'field' ? W / 2 : n.kind === 'field' ? 24 : 0, line.y,
              { size: line.size, weight: line.weight, role: line.role, align: n.kind === 'status' || actionable && n.kind !== 'field' ? 'center' : 'left', color: line.error ? palette.error : line.muted ? palette.mutedText : palette.text });
            if (n.kind === 'field' && snapshot.typing && !selected) {
              const caret = painted && textCaret(g, painted), line = caret && n.lines[caret.line];
              const last = n.lines.at(-1), hasEmail = snapshot.email != null && snapshot.email !== '';
              measure.font = `${hasEmail ? 700 : 400} ${m.BODY}px ${FONT}`;
              const x = hasEmail && last ? measure.measureText(last.text).width : 0;
              g.fillStyle = palette.highlight; g.fillRect(24 + (caret?.x ?? x) + 3, (line?.y ?? last?.y ?? m.BODY) - m.BODY * .8, 3, m.BODY);
            }
          }, onSelect: actionable && !split ? (part, input) => invoke(node.kind, part, input) : undefined }), read);
        if (fixed) disableTarget(menu, it, Boolean(blocked(node.kind)));
        else {
          it.scrollViewports = [viewport]; places.push({ it, index, move: movingPart(ctx, it, viewport, movers), action: actionable && !split ? node.kind : null });
          if (split) {
            // All copy remains scrollable; this full edit/action hit region at
            // its top remains reachable even when its copy exceeds the viewport.
            const target = bind(kit.add({ kind: 'plate', noMat: true, panel, name: node.key,
              x: node.x, y: geo.c.top + node.top + m.TARGET_MIN / 2, w: node.w, h: m.TARGET_MIN, depth: 1.69,
              onSelect: (part, input) => invoke(node.kind, part, input) }), () => [blocked(node.kind)]);
            target.scrollViewports = [viewport]; places.push({ it: target, index, target: true, action: node.kind, move: movingPart(ctx, target, viewport, movers) });
          }
        }
      });
      const motion = scrollMotion(menu, offset, geo.stops.length - 1, value => { offset = value; }, (value, busy) => {
        const at = Math.floor(value), last = geo.stops.length - 1;
        const shift = at >= last ? geo.stops[last] : geo.stops[at] + (geo.stops[at + 1] - geo.stops[at]) * (value - at);
        for (const p of places) {
          const n = geo.nodes[p.index]; p.move(n.x, geo.c.top + n.top + (p.target ? m.TARGET_MIN : n.h) / 2 - shift, busy);
          if (p.action && blocked(p.action)) disableTarget(menu, p.it, true);
          p.it.fade = p.it.disabled ? 1 / .45 : 1;
        }
      }, motions, panel, { axis: 'y', viewports: [viewport], stops: geo.stops, owner: panel, depth: 1.7 });
      if (geo.scroll) {
        const pitch = m.TARGET_MIN + m.TARGET_GAP, y = viewport.y + viewport.h + m.TARGET_GAP + m.TARGET_MIN / 2;
        motion.arrows = ['up', 'down'].map((direction, i) => homeV2Chevron(ctx, `parent-email-${direction}`, geo.c.x + (i ? 1 : -1) * pitch / 2, y, direction, false,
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
        if (geo.footer) for (const b of bindings) if (b.it.name === 'u13-privacy' || b.it.name === 'u13-guest') disableTarget(menu, b.it, Boolean(blocked(b.it.name === 'u13-privacy' ? 'privacy' : 'guest')));
        bindings.forEach((b, i) => { const value = b.read(); if (!same(value, b.previous) || disabled[i] !== b.it.disabled) { b.previous = value; b.it.redraw(); } });
      }, reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model);
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { const geo = geometry(next); if (current.matches(geo)) current.update(next, geo); else install(next, geo); } },
    remove() { if (!removed) { removed = true; try { stopInput(); } finally { current.remove(); } } } };
}
