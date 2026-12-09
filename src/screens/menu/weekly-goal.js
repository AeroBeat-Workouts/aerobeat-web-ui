// @ts-check
// Canonical Weekly Goal body; the host owns unsaved draft, persistence and routing.
import { part, T, FONT, rr, palette, glyph, strokeWidth, wrapLines, disableTarget } from '../../menu-kit/index.js';

const validDays = value => Number.isInteger(value) && value >= 1 && value <= 7;
const SUBTITLE = 'Choose how many days to work out each week. You can change it in Settings.';

/**
 * @param {{kit:object,menu?:object}} context Existing host kit/runtime.
 * @param {{model:import('./weekly-goal-contracts.js').WeeklyGoalModel,actions:import('./weekly-goal-contracts.js').WeeklyGoalActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createWeeklyGoalScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions;
  const PAD = 24, measure = document.createElement('canvas').getContext('2d');
  function textWidth(value, size) { measure.font = `700 ${size}px ${FONT}`; return measure.measureText(value).width; }
  function geometry(s) {
    const m = kit.metrics, L = kit.layout, c = L.centre;
    const w = m.id === 'desktop' ? Math.min(760, L.width - 2 * L.inset) : c.w, inner = w - PAD * 2;
    const lines = wrapLines(measure, SUBTITLE, inner, { size: m.TEXT_MIN, weight: 400 }).slice(0, 2);
    const top = c.top + (lines.length ? 130 + (lines.length - 1) * 32 : 96);
    const target = Math.max(75, m.TARGET_MIN), perRow = m.id === 'mobile' ? 4 : 7;
    const labelSize = Math.round((m.BODY + m.TEXT_MIN) / 2);
    const cw = Math.max(target, (inner - m.TARGET_GAP * (perRow - 1)) / perRow), ch = Math.max(target, m.id === 'mobile' ? 90 : 110, m.H2 + labelSize + 24);
    return { m, L, c, w, inner, lines, top, target, perRow, cw, ch, labelSize,
      shape: [m.id, ...Object.values(m), c.x, c.y, c.top, c.h, w, top, c.bottom, Boolean(s.showBack)] };
  }
  function install(next) {
    let candidate;
    try { candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial) {
    let snapshot = initial, dead = false, summary, save, back;
    const geo = geometry(snapshot), { m, L, c, w, inner, lines, top, target, perRow, cw, ch, labelSize } = geo;
    const before = new Set(kit.items), owned = [], choices = [];
    const chosen = () => validDays(snapshot.selectedDays) ? snapshot.selectedDays : null;
    const summaryText = () => `${chosen() ?? '—'} of 7 days`;
    const chooseBlocked = () => Boolean(snapshot.disabled || !actions.chooseDays);
    const saveBlocked = () => Boolean(snapshot.disabled || snapshot.saveDisabled || !actions.save || !validDays(snapshot.selectedDays));
    const backBlocked = () => Boolean(snapshot.disabled || snapshot.backDisabled || !actions.back);
    function gate(it, disabled) { if (disableTarget(menu, it, disabled)) it.redraw(); }
    function remove() {
      if (dead) return; dead = true;
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
    }
    function pageButton(name, x, width, primary, blocked, action) {
      const it = kit.add({ kind: 'plate', noMat: true, name, x, y: c.bottom - PAD - target / 2, w: Math.max(target, width), h: target, depth: 1.69,
        label: primary ? snapshot.saveLabel : 'Back', disabled: blocked(),
        draw: (g, W, H, item) => {
          const label = primary ? snapshot.saveLabel : 'Back', filled = primary && !item.disabled;
          item.fade = item.disabled ? 1 / 0.45 : 1;
          rr(g, 0, 0, W, H, 18); g.fillStyle = filled ? palette.cta : palette.rowFill; g.fill();
          let size = m.BODY; while (size > m.TEXT_MIN && textWidth(label, size) > W - 40) size--;
          T(g, label, W / 2, H / 2 + size * 0.36, { size, align: 'center', color: filled ? palette.ctaText : item.disabled ? palette.mutedText : palette.text, max: W - 24 });
        }, onSelect: (nativePart, input) => { if (!dead && !removed && !nativePart.disabled && !blocked()) action(nativePart, input); } });
      disableTarget(menu, it, blocked()); return it;
    }
    try {
      const panel = part(kit, 'weekly-goal-panel', c.x, c.y, w, c.h, (g, W) => {
        const size = textWidth('Weekly goal', m.H2) <= inner ? m.H2 : m.H3;
        T(g, 'Weekly goal', PAD, 66, { size, color: palette.text, max: inner });
        lines.forEach((line, i) => T(g, line, PAD, 106 + i * 32, { size: m.TEXT_MIN, weight: 400, color: palette.mutedText, max: W - PAD * 2 }));
      }, undefined, { v2Centre: true });
      summary = kit.add({ kind: 'plate', noMat: true, name: 'weekly-goal-summary', x: c.x, y: top + 54, w: inner, h: 60, depth: 1.72,
        draw: (g, W, H) => {
          let size = m.H3; while (size > m.TEXT_MIN && textWidth(summaryText(), size) > W - 24) size--;
          T(g, summaryText(), W / 2, H / 2 + size * 0.36, { size, align: 'center', color: palette.highlight, max: W - 24 });
        } });
      summary.panel = panel;
      const rowTop = top + 24 + 60 + m.TARGET_GAP;
      for (let days = 1; days <= 7; days++) {
        const i = days - 1, row = Math.floor(i / perRow), col = i % perRow, inRow = Math.min(perRow, 7 - row * perRow);
        const choice = kit.add({ kind: 'plate', noMat: true, name: `weekly-goal-${days}`,
          x: c.x + (col - (inRow - 1) / 2) * (cw + m.TARGET_GAP), y: rowTop + ch / 2 + row * (ch + m.TARGET_GAP),
          w: cw, h: ch, depth: 1.7, accent: chosen() === days, disabled: chooseBlocked(),
          onSelect: (nativePart, input) => {
            if (!dead && !removed && !nativePart.disabled && !chooseBlocked()) actions.chooseDays?.(days, nativePart, input);
          }, draw: (g, W, H) => {
            const on = chosen() === days;
            rr(g, 0, 0, W, H, 16); g.fillStyle = on ? palette.selectedFill : palette.rowFill; g.fill();
            if (on) { rr(g, 1.5, 1.5, W - 3, H - 3, 15); g.strokeStyle = palette.highlight; g.lineWidth = strokeWidth(3, m); g.stroke(); }
            let numberSize = m.H2;
            while (numberSize > m.TEXT_MIN && textWidth(String(days), numberSize) > W - 12) numberSize--;
            T(g, String(days), W / 2, H / 2 + (on ? -2 : 6), { size: numberSize, align: 'center', color: on ? palette.highlight : palette.text, max: W - 12 });
            if (on) glyph(g, 'check', W / 2, H - 18, 8, palette.highlight);
            else T(g, days === 1 ? 'day' : 'days', W / 2, H - 14, { size: labelSize, weight: 400, align: 'center', color: palette.mutedText, max: W - 8 });
          } });
        choice.panel = panel; disableTarget(menu, choice, chooseBlocked()); choices.push(choice);
      }
      const buttonW = snapshot.showBack ? Math.min(400, (inner - m.TARGET_GAP) / 2) : Math.min(inner, 400);
      const left = c.x - inner / 2;
      if (snapshot.showBack) back = pageButton('weekly-goal-back', left + buttonW / 2, buttonW, false, backBlocked, (p, input) => actions.back?.(p, input));
      save = pageButton('weekly-goal-save', snapshot.showBack ? left + inner - buttonW / 2 : c.x, buttonW, true, saveBlocked, (p, input) => actions.save?.(snapshot.selectedDays, p, input));
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned,
      matches(next) { const shape = geometry(next).shape; return shape.length === geo.shape.length && shape.every((v, i) => v === geo.shape[i]); },
      update(next) {
        const priorDays = chosen(), prior = snapshot; snapshot = next;
        if (priorDays !== chosen()) {
          summary.redraw();
          choices.forEach((it, i) => { if (i + 1 === priorDays || i + 1 === chosen()) { it.accent = i + 1 === chosen(); it.redraw(); } });
        }
        choices.forEach(it => gate(it, chooseBlocked()));
        const saveGateChanged = disableTarget(menu, save, saveBlocked());
        save.label = snapshot.saveLabel;
        if (saveGateChanged || prior.saveLabel !== snapshot.saveLabel) save.redraw();
        if (back) gate(back, backBlocked());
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
