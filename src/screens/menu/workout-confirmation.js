// @ts-check
// V2 workout confirmation BODY. Host closures own the operation and outcomes.
import { part, T, FONT, rr, wrapLines, palette, disableTarget,
  movingPart, scrollMotion, attachScrollTicker, homeV2Chevron } from '../../menu-kit/index.js';

const PAD = 25;
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

/**
 * @param {{kit:object,menu?:object}} context Existing native kit/runtime only.
 * @param {{model:import('./workout-confirmation-contracts.js').WorkoutConfirmationModel,actions:import('./workout-confirmation-contracts.js').WorkoutConfirmationActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createWorkoutConfirmationScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions, offset = 0;
  const measure = document.createElement('canvas').getContext('2d');
  function lines(value, width, size, weight) {
    if (value == null || value === '') return [];
    const out = [];
    for (const line of wrapLines(measure, value, width, { size, weight })) {
      measure.font = `${weight} ${size}px ${FONT}`;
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
    const m = kit.metrics, L = kit.layout, c = L.centre;
    const w = m.id === 'mobile' ? Math.min(800, c.w) : Math.min(800, L.width - 2 * L.inset, m.id === 'vr' ? c.w : 800);
    const cellW = (w - PAD * 3) / 2;
    const footer = ['cancel', 'confirm'].map((key, i) => {
      const copy = lines(s[key]?.label, cellW - 24, m.BODY, 700);
      return { key, name: i ? 'confirm-yes' : 'confirm-no', x: c.x + (i ? 1 : -1) * (cellW + PAD) / 2,
        w: cellW, copy, h: Math.max(m.TARGET_MIN, copy.length * m.BODY * 1.3 + 24) };
    });
    const footerH = Math.max(...footer.map(control => control.h));
    const h = Math.min(c.h, Math.max(350, PAD * 2 + footerH + m.TARGET_MIN * 2 + m.TARGET_GAP * 2));
    const y = Math.max(c.top + h / 2, Math.min(523, c.bottom - h / 2)), footerTop = h - PAD - footerH;
    footer.forEach(control => { control.top = footerTop; control.h = footerH; });
    const title = lines(s.title, w - 90, m.H2, 700);
    const titleH = Math.max(80, 57 + Math.max(0, title.length - 1) * m.H2 * 1.3 + m.H2 * .3 + 8);
    const body = lines(s.body, w - 90, m.BODY, 400), bodyTop = 25 + titleH + 5;
    const bodyH = Math.max(36, 36 + Math.max(0, body.length - 1) * (m.BODY + 10) + m.BODY * .3 + 12);
    const nodes = [{ key: 'confirm-title', top: 25, h: titleH, copy: title, size: m.H2, weight: 700, baseline: 57, pitch: m.H2 * 1.3, tone: 'text' },
      { key: 'confirm-body', top: bodyTop, h: bodyH, copy: body, size: m.BODY, weight: 400, baseline: 36, pitch: m.BODY + 10, tone: 'muted' }];
    const start = 25, contentEnd = bodyTop + bodyH, room = footerTop - m.TARGET_GAP - start;
    const scroll = contentEnd - start > room;
    const viewH = Math.max(m.TARGET_MIN, Math.min(contentEnd - start, room - (scroll ? m.TARGET_MIN + m.TARGET_GAP : 0)));
    const limit = Math.max(0, contentEnd - start - viewH), stops = [0];
    for (const node of nodes) for (let at = node.top - start; at < node.top + node.h - start; at += Math.max(m.TARGET_MIN, viewH - m.TARGET_GAP)) {
      const next = Math.min(limit, at); if (next > stops[stops.length - 1]) stops.push(next);
    }
    if (limit > stops[stops.length - 1]) stops.push(limit);
    const shape = JSON.stringify([Object.values(m), c, w, h, y, scroll, viewH,
      nodes.map(node => [node.key, node.top, node.h]), footer.map(control => [control.key, control.x, control.top, control.w, control.h])]);
    return { m, x: c.x, y, top: y - h / 2, w, h, nodes, footer, start, viewH, scroll, stops, shape };
  }
  function install(next, geo = geometry(next)) {
    const saved = offset; let candidate;
    try { candidate = buildBody(next, geo); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offset = saved; throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial, initialGeo) {
    let snapshot = initial, geo = initialGeo, dead = false, stopTick, motion;
    const before = new Set(kit.items), owned = [], bindings = [], motions = new Set(), moving = new Set(), m = geo.m;
    const viewport = { x: geo.x - geo.w / 2 + PAD, y: geo.top + geo.start, w: geo.w - PAD * 2, h: geo.viewH };
    const blocked = key => snapshot.busy !== false || snapshot.disabled !== false || snapshot[key]?.enabled !== true
      || snapshot[key]?.disabled !== false || !actions[key];
    function remove() {
      if (dead) return; dead = true; stopTick?.();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      motions.clear(); moving.clear(); bindings.length = 0;
    }
    try {
      const panel = part(kit, 'confirm-card', geo.x, geo.y, geo.w, geo.h, undefined, undefined, { v2Centre: true });
      geo.nodes.forEach((node, index) => {
        const read = () => geo.nodes[index], signature = () => [JSON.stringify(read())];
        const it = kit.add({ kind: 'plate', noMat: true, panel, name: node.key, x: geo.x,
          y: geo.top + node.top + node.h / 2, w: geo.w - PAD * 2, h: node.h, depth: 1.7,
          draw: (g, W) => {
            const n = read(); n.copy.forEach((line, i) => T(g, line, W / 2, n.baseline + i * n.pitch,
              { size: n.size, weight: n.weight, align: 'center', color: n.tone === 'muted' ? palette.mutedText : palette.text }));
          } });
        it.scrollViewports = [viewport];
        bindings.push({ it, read: signature, previous: signature(), node: index, move: movingPart({ kit, menu }, it, viewport, moving) });
      });
      geo.footer.forEach((control, index) => {
        const read = () => geo.footer[index], signature = () => [JSON.stringify(read()), blocked(read().key)];
        const it = kit.add({ kind: 'plate', noMat: true, panel, name: control.name, label: snapshot[control.key]?.label ?? '',
          x: control.x, y: geo.top + control.top + control.h / 2, w: control.w, h: control.h, depth: 1.69,
          disabled: blocked(control.key), onSelect: (actual, input) => {
            const key = read().key;
            if (!dead && !removed && !actual.disabled && !blocked(key)) actions[key]?.(actual, input);
          }, draw: (g, W, H, item) => {
            const value = read(), primary = value.key === 'confirm';
            if (primary) item.fade = item.disabled ? 1 / .45 : 1;
            rr(g, 0, 0, W, H, Math.min(20, H / 2)); g.fillStyle = primary && !item.disabled ? palette.cta : palette.rowFill; g.fill();
            const color = item.disabled ? palette.disabled : primary ? palette.ctaText : palette.text;
            const first = (H - value.copy.length * m.BODY * 1.3) / 2 + m.BODY;
            value.copy.forEach((line, i) => T(g, line, W / 2, first + i * m.BODY * 1.3, { size: m.BODY, align: 'center', color }));
          } });
        disableTarget(menu, it, blocked(control.key));
        bindings.push({ it, read: signature, previous: signature(), control: index });
      });
      const apply = (value, busy) => {
        const at = Math.floor(value), last = geo.stops.length - 1;
        const position = at >= last ? geo.stops[last] : geo.stops[at] + (geo.stops[at + 1] - geo.stops[at]) * (value - at);
        for (const b of bindings) if (b.move) { const node = geo.nodes[b.node]; b.move(geo.x, geo.top + node.top + node.h / 2 - position, busy); }
      };
      motion = scrollMotion(menu, offset, geo.stops.length - 1, value => { offset = value; }, apply, motions, panel, { axis: 'y', viewports: [viewport], stops: geo.stops, owner: panel, depth: bindings.find(b => b.move)?.it.depth });
      if (geo.scroll) {
        const y = viewport.y + viewport.h + m.TARGET_GAP + m.TARGET_MIN / 2, stride = m.TARGET_MIN + m.TARGET_GAP;
        motion.arrows = [homeV2Chevron({ kit, menu }, 'confirm-body-up', geo.x - stride / 2, y, 'up', false, () => { if (!dead && !removed) motion.move(-1); }),
          homeV2Chevron({ kit, menu }, 'confirm-body-down', geo.x + stride / 2, y, 'down', false, () => { if (!dead && !removed) motion.move(1); })];
        motion.arrows.forEach(it => { it.panel = panel; moving.add(it); });
      }
      motion.reset(offset);
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      stopTick = attachScrollTicker(menu, motions, moving);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned, matches(nextGeo) { return geo.shape === nextGeo.shape; },
      update(next, nextGeo) {
        const disabled = bindings.map(b => b.it.disabled); snapshot = next; geo = nextGeo; motion.paint();
        bindings.forEach((b, i) => {
          if (b.control != null) { const key = geo.footer[b.control].key; disableTarget(menu, b.it, blocked(key)); b.it.label = snapshot[key]?.label ?? ''; }
          const signature = b.read();
          if (!same(signature, b.previous) || disabled[i] !== b.it.disabled) { b.previous = signature; b.it.redraw(); }
        });
      }, reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model);
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { const geo = geometry(next); if (current.matches(geo)) current.update(next, geo); else install(next, geo); } },
    remove() { if (!removed) { removed = true; current.remove(); } } };
}
