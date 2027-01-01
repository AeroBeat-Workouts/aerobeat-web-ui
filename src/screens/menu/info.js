// @ts-check
// Native read-only notice body; legal data and link actions remain consumer-owned.
import { settingsCentre } from './settings-centre.js';
import { part, T, textFont, rr, palette, disableTarget, movingPart,
  scrollMotion, attachScrollTicker, homeV2Chevron } from '../../menu-kit/index.js';

/**
 * @param {{kit:object,menu?:object}} context Existing host kit/runtime.
 * @param {{model:import('./info-contracts.js').InfoModel,actions:import('./info-contracts.js').InfoActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createInfoScreen({ kit, menu = kit.menu }, { model, actions = {} }) {
  let current, removed = false, revealed = false, revealOptions, offset = 0;
  const PAD = 24, ctx = { kit, menu }, measure = document.createElement('canvas').getContext('2d');
  // Preserve explicit lines/blank lines and every character. Unlike ordinary
  // word wrapping, long unbroken URLs/identifiers must also fit without ellipses.
  function wrap(value, width, size, weight) {
    measure.font = textFont({ size, weight });
    const result = [];
    for (const paragraph of value.split(/\r\n|\r|\n/)) {
      let rest = Array.from(paragraph);
      if (!rest.length) result.push('');
      while (rest.length) {
        let end = 0, space = 0;
        while (end < rest.length && measure.measureText(rest.slice(0, end + 1).join('')).width <= width) {
          if (/\s/u.test(rest[end])) space = end + 1;
          end++;
        }
        if (!end) throw new RangeError('Info text cannot fit at the native font floor');
        if (end < rest.length && space) end = space;
        result.push(rest.slice(0, end).join('')); rest = rest.slice(end);
      }
    }
    return result;
  }
  function geometry(next) {
    const m = kit.metrics, c = settingsCentre(kit), width = c.w, inner = width - PAD * 2;
    const lineH = m.BODY * 1.32, hit = m.TARGET_MIN, gap = m.TARGET_GAP;
    const top = c.top + PAD;
    const footerTop = c.bottom - PAD - (actions.back ? hit + gap : 0);
    // Always reserve paging space, so text size/content changes never move Back.
    const h = footerTop - top - hit - gap;
    if (inner < hit || h < lineH + 8) throw new RangeError('Info requires room for native text and paging controls');
    const nodes = [], linesPerPart = Math.max(1, Math.min(8, Math.floor((h - 8) / lineH)));
    function copy(key, value, weight = 400) {
      const lines = wrap(value, inner, m.BODY, weight);
      for (let i = 0; i < lines.length; i += linesPerPart) {
        const chunk = lines.slice(i, i + linesPerPart);
        nodes.push({ key: `${key}-${i}`, lines: chunk, weight, h: chunk.length * lineH + 8 });
      }
    }
    copy('info-title', next.title ?? 'Info', 700);
    next.notices.forEach((notice, index) => {
      copy(`info-${index}-name`, notice.name, 700);
      copy(`info-${index}-license`, notice.license, 700);
      if (notice.copyright != null) copy(`info-${index}-copyright`, notice.copyright);
      copy(`info-${index}-body`, notice.body);
      if (notice.sourceUrl != null) {
        copy(`info-${index}-url`, notice.sourceUrl);
        if (actions.openSource && notice.sourceUrl) nodes.push({ key: `info-${index}-source`, notice, h: hit });
      }
    });
    let total = 0;
    const tops = nodes.map(node => { const at = total; total += node.h + gap; return at; });
    total = Math.max(0, total - gap);
    const max = Math.max(0, total - h), positions = new Set([0, max]), step = Math.max(lineH, h - lineH);
    // Every chunk/control can settle wholly inside the window; page-overlap
    // stops alone could leave an Open source button straddling two pages.
    for (const at of tops) positions.add(Math.min(max, at));
    for (let at = step; at < max; at += step) positions.add(at);
    const stops = [...positions].sort((a, b) => a - b);
    return { m, c, width, inner, lineH, top, h, nodes, tops, stops, limit: stops.length - 1,
      signature: JSON.stringify([m, c, next]) };
  }
  function install(next) {
    const saved = offset; let candidate;
    try { candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offset = saved; throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(snapshot) {
    const geo = geometry(snapshot), { m, c, width, inner, top, h, lineH, nodes, tops, stops, limit } = geo;
    const before = new Set(kit.items), owned = [], rows = [], motions = new Set(), moving = new Set();
    const viewport = { x: c.x - inner / 2, y: top, w: inner, h };
    let dead = false, stopTick, motion, panel;
    function remove() {
      if (dead) return; dead = true; stopTick?.();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      motions.clear(); moving.clear(); rows.length = 0;
    }
    function button(name, label, x, y, w, invoke) {
      return kit.add({ kind: 'plate', noMat: true, name, label, x, y, w, h: m.TARGET_MIN, depth: 1.72,
        draw(g, W, H) {
          rr(g, 0, 0, W, H, 18); g.fillStyle = palette.rowFill; g.fill();
          T(g, label, W / 2, H / 2 + m.BODY * .36, { size: m.BODY, align: 'center', color: palette.text, max: W - PAD * 2 });
        }, onSelect(nativePart, input) {
          if (!dead && !removed && !nativePart.disabled && !nativePart.hidden) invoke(nativePart, input);
        } });
    }
    try {
      panel = part(kit, 'info-panel', c.x, c.y, width, c.h, () => {}, undefined, { v2Centre: true });
      // One fixed viewport texture, independent of the number of license lines.
      // Nodes/chunks remain lightweight measured metadata and paging stops only.
      let position = 0;
      const copyPart = kit.add({ kind: 'plate', noMat: true, name: 'info-copy',
        x: c.x, y: top + h / 2, w: inner, h, depth: 1.72,
        draw(g) {
          g.save(); g.beginPath(); g.rect(0, 0, inner, h); g.clip();
          nodes.forEach((node, index) => {
            const y = tops[index] - position;
            if (node.notice || y >= h || y + node.h <= 0) return;
            node.lines.forEach((line, i) => {
              const baseline = y + 4 + m.BODY * .95 + i * lineH;
              // Show complete lines at the viewport edges, not chopped glyphs.
              // Every chunk top is a stop, so no line becomes unreachable.
              if (baseline - m.BODY * .95 < 0 || baseline + m.BODY * .32 > h) return;
              T(g, line, 0, baseline,
                { size: m.BODY, weight: node.weight, color: palette.text, max: inner });
            });
          });
          g.restore();
        } });
      copyPart.panel = panel; copyPart.scrollViewports = [viewport];
      nodes.forEach((node, index) => {
        if (!node.notice) return;
        const it = button(node.key, 'Open source', c.x, top + tops[index] + node.h / 2, inner, (p, input) => {
          if (!motion?.busy) actions.openSource?.(node.notice.id, node.notice.sourceUrl, p, input);
        });
        it.noticeId = node.notice.id;
        it.panel = panel; it.scrollViewports = [viewport];
        rows.push({ it, index, place: movingPart(ctx, it, viewport, moving) });
      });
      motion = scrollMotion(menu, offset, limit, value => { offset = value; }, (value, busy) => {
        const at = Math.floor(value), nextPosition = at >= limit ? stops[limit] : stops[at] + (stops[at + 1] - stops[at]) * (value - at);
        if (nextPosition !== position) { position = nextPosition; copyPart.redraw(); }
        rows.forEach(({ it, index, place }) => place(c.x, top + tops[index] + nodes[index].h / 2 - position, busy));
      }, motions, panel, { axis: 'y', viewports: [viewport], stops, owner: panel, depth: 1.72 });
      if (limit > 0) {
        const dx = Math.max(55, (m.TARGET_MIN + m.TARGET_GAP) / 2), y = top + h + m.TARGET_GAP + m.TARGET_MIN / 2;
        motion.arrows = ['up', 'down'].map((direction, i) => {
          const it = homeV2Chevron(ctx, `info-${direction}`, c.x + (i ? dx : -dx), y, direction, false,
            () => { if (!dead && !removed) motion.move(i ? 1 : -1); });
          it.panel = panel; moving.add(it); return it;
        });
      }
      if (actions.back) {
        const it = button('info-back', 'Back', c.x, c.bottom - PAD - m.TARGET_MIN / 2, Math.min(inner, 400), (p, input) => actions.back?.(p, input));
        it.panel = panel;
      }
      motion.reset(offset);
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      stopTick = attachScrollTicker(menu, motions, moving);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned, matches(next) { return geometry(next).signature === geo.signature; },
      reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model);
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed && !current.matches(next)) install(next); },
    remove() { if (!removed) { removed = true; current.remove(); } } };
}
