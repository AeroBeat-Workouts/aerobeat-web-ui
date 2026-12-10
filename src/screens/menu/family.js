// @ts-check
// Existing Family list / parent confirmation BODY; all policy stays host-owned.
import { part, T, FONT, textFont, rr, palette, strokeWidth, disableTarget,
  movingPart, scrollMotion, attachScrollTicker, homeV2Chevron } from '../../menu-kit/index.js';

const PAD = 24;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const ink = tone => tone === 'muted' ? palette.mutedText : tone === 'highlight' ? palette.highlight : palette.text;

/**
 * @param {{kit:object,menu?:object}} context Existing native host kit only.
 * @param {{model:import('./family-contracts.js').FamilyModel,actions:import('./family-contracts.js').FamilyActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createFamilyScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions, offset = 0;
  const measure = document.createElement('canvas').getContext('2d');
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
  function blocked(s, node) {
    if (s.busy !== false || s.disabled !== false) return true;
    if (s.view === 'list') {
      const row = s.rows[node.index];
      return typeof row.id !== 'string' || row.id === '' || row.available !== true || row.disabled !== false || typeof actions.selectChild !== 'function';
    }
    const c = s[node.control];
    return typeof s.childId !== 'string' || s.childId === '' || !c || c.available !== true || c.disabled !== false || typeof actions[node.control] !== 'function';
  }
  function geometry(s) {
    const m = kit.metrics, L = kit.layout, c = L.centre, gap = m.TARGET_GAP;
    const w = Math.min(m.id === 'desktop' ? 760 : c.w, L.width - L.inset * 2), inner = w - PAD * 2;
    function lines(dest, text, width, size, weight, first, tone, x = 0, align = 'left', role = undefined) {
      const copy = wrap(text, width, size, weight, role);
      copy.forEach((text, i) => dest.push({ text, size, weight, role, y: first + i * size * 1.32, tone, x, align }));
      return copy.length ? first + (copy.length - 1) * size * 1.32 : 0;
    }
    measure.font = `700 ${m.H2}px ${FONT}`;
    const titleSize = s.title != null && measure.measureText(s.title).width > inner ? m.H3 : m.H2, headerLines = [];
    let last = lines(headerLines, s.title, inner, titleSize, 700, Math.max(66, PAD + titleSize * .95), 'text');
    let end = last ? last + titleSize * .3 : 0;
    last = lines(headerLines, s.subtitle, inner, m.TEXT_MIN, 400, Math.max(106, end + 12 + m.TEXT_MIN * .95), 'muted', 0, 'left', 'subtitle');
    if (last) end = last + m.TEXT_MIN * .3;
    const header = { key: 'family-heading', w: inner, h: Math.max(1, end + 1), top: 0, lines: headerLines };
    const contentTop = Math.max(last ? 130 : 96, header.h + gap), nodes = [], footer = [];
    let top = contentTop + 12;
    if (s.view === 'list') {
      s.rows.forEach((row, index) => {
        const copy = [], tx = PAD + 88 + PAD, room = inner - tx - 70;
        const nameLast = lines(copy, row.name, room, m.H3, 700, Math.max(59, PAD + m.H3 * .95), 'text', tx);
        const metaLast = lines(copy, row.meta, room, m.TEXT_MIN, 400,
          Math.max(97, nameLast + m.H3 * .3 + 12 + m.TEXT_MIN * .95), row.metaTone, tx);
        const h = Math.max(130, nameLast + m.H3 * .3 + PAD, metaLast + m.TEXT_MIN * .3 + PAD);
        nodes.push({ key: `u13-family-child-${row.id}`, kind: 'child', index, top, w: inner, h, lines: copy,
          image: row.avatar, action: typeof actions.selectChild === 'function' });
        top += h + gap;
      });
      const copy = [], noteLast = lines(copy, s.note, inner, m.TEXT_MIN, 400, m.TEXT_MIN * .95, 'muted');
      nodes.push({ key: 'u13-family-note', top, w: inner, h: Math.max(1, noteLast + m.TEXT_MIN * .3 + 1), lines: copy });
    } else {
      const copy = []; let y = PAD;
      for (const p of s.paragraphs) {
        const size = p.role === 'body' ? m.BODY : m.TEXT_MIN;
        const last = lines(copy, p.text, inner - PAD * 2, size, 400, y + size * .95, p.tone, PAD);
        if (last) y = last + size * .37;
      }
      const body = { key: 'u13-confirm-body', top, w: inner, h: Math.max(1, y + PAD), lines: copy, fill: true };
      nodes.push(body); top += body.h + gap;
      const keys = ['cancel', 'confirm'].filter(key => s[key]?.label != null && s[key].label !== '');
      const paired = keys.length === 2 && (inner - gap) / 2 >= m.TARGET_MIN, buttonW = paired ? (inner - gap) / 2 : inner;
      const buttons = keys.map(key => {
        const text = wrap(s[key].label, buttonW - PAD * 2, m.BODY, 700), h = Math.max(m.TARGET_MIN, text.length * m.BODY * 1.32 + 24);
        return { key: key === 'cancel' ? 'u13-confirm-cancel' : 'u13-confirm-yes', control: key, w: buttonW, h,
          action: typeof actions[key] === 'function', labels: text, lines: [], fill: true };
      });
      if (paired) { const h = Math.max(...buttons.map(n => n.h)); buttons.forEach((n, i) => { n.h = h; n.dx = (i ? 1 : -1) * (buttonW + gap) / 2; }); }
      const footerH = paired ? (buttons[0]?.h ?? 0) : buttons.reduce((sum, n) => sum + n.h + gap, 0) - (buttons.length ? gap : 0);
      const sticky = footerH > 0 && footerH + m.TARGET_MIN * 2 + gap * 2 <= c.h - PAD - contentTop;
      let buttonTop = sticky ? c.h - PAD - footerH : top;
      for (const n of buttons) {
        n.lines = n.labels.map((text, i) => ({ text, size: m.BODY, weight: 700,
          y: n.h / 2 + m.BODY * .36 + (i - (n.labels.length - 1) / 2) * m.BODY * 1.32, tone: 'text', x: n.w / 2, align: 'center' }));
        delete n.labels; n.top = buttonTop;
        if (sticky) { n.fixed = true; footer.push(n); } else nodes.push(n);
        if (!paired) buttonTop += n.h + gap;
      }
    }
    const bottom = footer.length ? Math.min(...footer.map(n => n.top)) - gap : c.h - PAD;
    const combined = header.h + gap + 2 * m.TARGET_MIN > bottom;
    const start = combined ? PAD : contentTop + 12;
    let bodyNodes = nodes;
    if (combined) {
      header.top = PAD;
      const shift = Math.max(0, header.top + header.h + gap - (nodes[0]?.top ?? header.h));
      bodyNodes = [header, ...nodes.map(n => ({ ...n, top: n.top + shift }))];
    }
    const contentEnd = Math.max(start, ...bodyNodes.map(n => n.top + n.h)), scroll = contentEnd > bottom + .01;
    const viewH = Math.max(m.TARGET_MIN, bottom - start - (scroll ? m.TARGET_MIN + gap : 0));
    const limit = Math.max(0, contentEnd - start - viewH), stops = [0];
    const step = Math.max(m.TARGET_MIN, viewH - Math.max(gap, m.H2 * 1.32, m.H3 * 1.32, m.BODY * 1.32));
    for (const n of bodyNodes) for (let at = Math.max(0, n.top - start); at < n.top + n.h - start; at += step) {
      const next = Math.min(limit, at); if (!stops.includes(next)) stops.push(next);
    }
    if (!stops.includes(limit)) stops.push(limit); stops.sort((a, b) => a - b);
    const all = [...(!combined ? [{ ...header, fixed: true }] : []), ...bodyNodes, ...footer];
    const shape = [Object.values(m), c, L.width, L.inset, s.view, w, start, viewH, stops,
      all.map(n => [n.key, n.kind, n.w, n.h, n.top, n.dx, n.fixed, n.action])];
    return { c, w, inner, start, viewH, scroll, stops, all, shape };
  }
  function install(next, geo = geometry(next)) {
    const saved = offset; let candidate;
    try { candidate = buildBody(next, geo); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offset = saved; throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial, initialGeo) {
    let snapshot = initial, geo = initialGeo, dead = false, stopTick;
    const before = new Set(kit.items), owned = [], bindings = [], places = [], motions = new Set(), movers = new Set(), ctx = { kit, menu }, m = kit.metrics;
    const live = it => !dead && !removed && it.alive && !it.removing && !it.hidden && !it.disabled;
    const signature = n => { const { image, ...visual } = n; return [visual, n.kind === 'child' || n.control ? blocked(snapshot, n) : null]; };
    function bind(it, read) { const n = read(); bindings.push({ it, read, previous: signature(n), image: n.image }); return it; }
    function remove() {
      if (dead) return; dead = true; stopTick?.();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      bindings.length = 0; movers.clear(); motions.clear();
    }
    try {
      const panel = part(kit, snapshot.view === 'list' ? 'u13-family-panel' : 'u13-confirm-panel', geo.c.x, geo.c.y, geo.w, geo.c.h, undefined, undefined, { v2Centre: true });
      const viewport = { x: geo.c.x - geo.inner / 2, y: geo.c.top + geo.start, w: geo.inner, h: geo.viewH };
      const fullViewport = { x: geo.c.x - geo.inner / 2, y: geo.c.top + PAD, w: geo.inner, h: geo.c.h - PAD * 2 };
      geo.all.forEach((node, index) => {
        const get = () => geo.all[index], split = node.action && node.h > geo.viewH;
        const select = (it, input) => {
          const n = get(); if (!live(it) || blocked(snapshot, n)) return;
          if (snapshot.view === 'list') actions.selectChild?.(snapshot.rows[n.index].id, it, input);
          else actions[n.control]?.(snapshot.childId, it, input);
        };
        const it = bind(kit.add({ kind: 'plate', noMat: true, panel, name: `${node.key}${split ? '-copy' : ''}`, x: geo.c.x + (node.dx ?? 0),
          y: geo.c.top + node.top + node.h / 2, w: node.w, h: node.h, depth: node.kind === 'child' ? 1.7 : node.control ? 1.69 : 1.72,
          draw: (g, W, H) => {
            const n = get(), disabled = (n.kind === 'child' || n.control) && blocked(snapshot, n), primary = n.control === 'confirm' && !disabled;
            if (n.kind === 'child' || n.fill) { rr(g, 0, 0, W, H, n.kind === 'child' || n.control ? 18 : 16); g.fillStyle = primary ? palette.cta : palette.rowFill; g.fill(); }
            if (n.kind === 'child') {
              if (n.image !== null) {
                g.beginPath(); g.arc(PAD + 44, H / 2, 44, 0, Math.PI * 2); g.fillStyle = palette.cardFill; g.fill();
                g.save(); g.beginPath(); g.arc(PAD + 44, H / 2, 44, 0, Math.PI * 2); g.clip(); g.drawImage(n.image, PAD, H / 2 - 44, 88, 88); g.restore();
              }
              g.save(); g.translate(W - PAD - 18, H / 2); g.strokeStyle = disabled ? palette.mutedText : palette.text;
              g.lineWidth = strokeWidth(3, m); g.lineCap = 'round'; g.beginPath(); g.moveTo(-6, -12); g.lineTo(6, 0); g.lineTo(-6, 12); g.stroke(); g.restore();
            }
            for (const line of n.lines) T(g, line.text, line.x, line.y, { size: line.size, weight: line.weight, role: line.role, align: line.align,
              color: n.control ? primary ? palette.ctaText : disabled ? palette.mutedText : palette.text : ink(line.tone) });
          }, onSelect: node.action && !split ? select : undefined }), get);
        const view = node.fixed ? fullViewport : viewport;
        if (!(node.fixed && node.top === 0 && !node.control)) {
          it.scrollViewports = [view]; places.push({ it, index, copy: !!split, move: movingPart(ctx, it, view, movers) });
        }
        if (split) {
          const target = bind(kit.add({ kind: 'plate', noMat: true, panel, name: node.key, x: geo.c.x + (node.dx ?? 0),
            y: geo.c.top + node.top + m.TARGET_MIN / 2, w: node.w, h: m.TARGET_MIN, depth: 1.68, draw: () => {}, onSelect: select }),
          () => ({ key: get().key, kind: get().kind, index: get().index, control: get().control, lines: [] }));
          target.scrollViewports = [view]; places.push({ it: target, index, target: true, move: movingPart(ctx, target, view, movers) });
        }
      });
      const motion = scrollMotion(menu, offset, geo.stops.length - 1, value => { offset = value; }, (value, busy) => {
        const at = Math.floor(value), last = geo.stops.length - 1;
        const shift = at >= last ? geo.stops[last] : geo.stops[at] + (geo.stops[at + 1] - geo.stops[at]) * (value - at);
        for (const p of places) {
          const n = geo.all[p.index];
          p.move(geo.c.x + (n.dx ?? 0), geo.c.top + n.top + (p.target ? m.TARGET_MIN / 2 : n.h / 2) - (n.fixed ? 0 : shift), busy);
          if ((n.kind === 'child' || n.control) && !p.copy && blocked(snapshot, n)) disableTarget(menu, p.it, true);
          p.it.fade = p.it.disabled ? 1 / .45 : 1;
        }
      }, motions, panel, { axis: 'y', viewports: [viewport], stops: geo.stops, owner: panel, depth: places[0]?.it.depth });
      if (geo.scroll) {
        const pitch = m.TARGET_MIN + m.TARGET_GAP, y = viewport.y + viewport.h + m.TARGET_GAP + m.TARGET_MIN / 2;
        motion.arrows = ['up', 'down'].map((direction, i) => homeV2Chevron(ctx, `family-${direction}`, geo.c.x + (i ? 1 : -1) * pitch / 2, y, direction, false,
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
        bindings.forEach((b, i) => { const n = b.read(), value = signature(n);
          if (!same(value, b.previous) || n.image !== b.image || disabled[i] !== b.it.disabled) { b.previous = value; b.image = n.image; b.it.redraw(); }
        });
      }, reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model);
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { const geo = geometry(next); if (current.matches(geo)) current.update(next, geo); else install(next, geo); } },
    remove() { if (!removed) { removed = true; current.remove(); } } };
}
