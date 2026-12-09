// @ts-check
// Native Audio body only. The host owns audio values, normalization and outcomes.
import { part, button, homeV2Chevron, disableTarget, T, FONT, rr, palette, wrapLines } from '../../menu-kit/index.js';

/**
 * @param {{kit:object,menu?:object}} context Existing host kit/runtime.
 * @param {{model:import('./audio-contracts.js').AudioModel,actions:import('./audio-contracts.js').AudioActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createAudioScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions;
  const PAD = 24, ROW_H = 125, ctx = { kit, menu };
  const rows = [['music', 'Music'], ['sfx', 'Sound Effects']];
  const subtitle = 'Set your music and sound effects volume.';
  const measure = document.createElement('canvas').getContext('2d');
  function textWidth(value, size) { measure.font = `700 ${size}px ${FONT}`; return measure.measureText(value).width; }
  function geometry(s) {
    const m = kit.metrics, L = kit.layout, c = L.centre;
    const w = m.id === 'desktop' ? Math.min(760, L.width - 2 * L.inset) : c.w;
    const lines = wrapLines(measure, subtitle, w - PAD * 2, { size: m.TEXT_MIN, weight: 400 }).slice(0, 2);
    const top = c.top + 130 + (lines.length - 1) * 32;
    return { m, L, c, w, lines, top, shape: [m.id, ...Object.values(m), c.x, c.y, c.top, c.h, w, top, L.left, L.footerY, Boolean(s.showBack)] };
  }
  function install(next) {
    let candidate;
    try { candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial) {
    let snapshot = initial, dead = false;
    const geo = geometry(snapshot), { m, L, c, w, lines, top } = geo;
    const before = new Set(kit.items), owned = [], bindings = [];
    let back;
    const blocked = (key, delta) => {
      const channel = snapshot[key];
      return snapshot.disabled || !actions.adjustVolume || channel.ready !== true || channel.value == null
        || !Number.isFinite(channel.value) || (delta < 0 ? channel.previousDisabled : channel.nextDisabled);
    };
    const valueLabel = channel => channel.value == null || !Number.isFinite(channel.value) ? '—' : channel.valueLabel ?? String(channel.value);
    function gate(it, disabled) { if (disableTarget(menu, it, Boolean(disabled))) it.redraw(); }
    function remove() {
      if (dead) return; dead = true;
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
    }
    try {
      const panel = part(kit, 'v2-audio-panel', c.x, c.y, w, c.h, (g, W) => {
        T(g, 'Audio', PAD, 66, { size: m.H2, color: palette.text, max: W - PAD * 2 });
        lines.forEach((line, i) => T(g, line, PAD, 106 + i * 32, { size: m.TEXT_MIN, weight: 400, color: palette.mutedText, max: W - PAD * 2 }));
        rows.forEach(([, label], i) => {
          const y = top - c.top + 16 + i * (ROW_H + m.TARGET_GAP);
          rr(g, PAD, y, W - PAD * 2, ROW_H, 16); g.fillStyle = palette.rowFill; g.fill();
          const max = W - PAD * 5 - 300;
          let size = m.H3; while (size > m.TEXT_MIN && textWidth(label, size) > max) size--;
          T(g, label, PAD * 2, y + ROW_H / 2 + size * 0.36, { size, color: palette.text, max });
        });
      }, undefined, { v2Centre: true });
      const right = c.x + w / 2 - PAD * 2;
      rows.forEach(([key], i) => {
        const y = top + 16 + i * (ROW_H + m.TARGET_GAP) + ROW_H / 2;
        const nextX = right - m.TARGET_MIN / 2, valueX = nextX - m.TARGET_MIN / 2 - m.TARGET_GAP - 50;
        const prevX = valueX - 50 - m.TARGET_GAP - m.TARGET_MIN / 2;
        const number = kit.add({ kind: 'plate', noMat: true, name: `v2-audio-${key}-value`, x: valueX, y, w: 100, h: m.TARGET_MIN, depth: 1.7,
          draw: (g, W, H) => T(g, valueLabel(snapshot[key]), W / 2, H / 2 + m.H2 * 0.36, { size: m.H2, color: palette.text, align: 'center', max: W - 12 }) });
        number.panel = panel;
        const arrows = [-2, 2].map(delta => {
          const it = homeV2Chevron(ctx, `v2-audio-${key}-${delta < 0 ? 'prev' : 'next'}`, delta < 0 ? prevX : nextX, y, delta < 0 ? 'left' : 'right', Boolean(blocked(key, delta)), (nativePart, input) => {
            if (!dead && !removed && !nativePart.disabled && !blocked(key, delta)) actions.adjustVolume?.(key, delta, nativePart, input);
          });
          it.panel = panel; return it;
        });
        bindings.push({ key, number, arrows });
      });
      if (snapshot.showBack) {
        back = button(kit, 'back', L.left + 220, L.footerY, 240, m.TARGET_MIN, 'Back', (nativePart, input) => {
          if (!dead && !removed && !nativePart.disabled && !snapshot.backDisabled) actions.back?.(nativePart, input);
        }, false, false, { labelSize: m.BODY });
        gate(back, !actions.back || snapshot.backDisabled);
      }
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned,
      matches(next) { const shape = geometry(next).shape; return shape.length === geo.shape.length && shape.every((v, i) => v === geo.shape[i]); },
      update(next) {
        const prior = snapshot; snapshot = next;
        bindings.forEach(({ key, number, arrows }) => {
          if (valueLabel(prior[key]) !== valueLabel(next[key])) number.redraw();
          arrows.forEach((it, i) => gate(it, blocked(key, i ? 2 : -2)));
        });
        if (back) gate(back, !actions.back || snapshot.backDisabled);
      },
      reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model);
  return {
    get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { if (current.matches(next)) current.update(next); else install(next); } },
    remove() { if (!removed) { removed = true; current.remove(); } },
  };
}
