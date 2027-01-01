// @ts-check
// Informational native milestones; the host supplies every achievement and event.
import { part, button, homeV2Chevron, disableTarget, movingPart, scrollMotion, attachScrollTicker,
  T, C, palette, rr, wrapLines, strokeWidth } from '../../menu-kit/index.js';

/**
 * @param {{kit:object,menu?:object}} context Existing host kit/runtime.
 * @param {{model:import('./achievements-contracts.js').AchievementsModel,actions:import('./achievements-contracts.js').AchievementsActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createAchievementsScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, lastModel, removed = false, revealed = false, revealOptions, offset = 0;
  const PAD = 24, CARD_H = 150, ctx = { kit, menu };
  const subtitle = 'Milestones to celebrate along the way.';
  const measure = document.createElement('canvas').getContext('2d');
  const event = row => Boolean(row?.selected && row?.animate);
  function shouldFlash(row, prior) { return event(row) && !event(prior?.achievements.find(it => it.id === row.id)); }
  function geometry(s) {
    const m = kit.metrics, L = kit.layout, c = L.centre;
    const w = m.id === 'desktop' ? Math.min(760, L.width - 2 * L.inset) : c.w, inner = w - PAD * 2;
    const lines = wrapLines(measure, subtitle, inner, { size: m.TEXT_MIN, weight: 400 }).slice(0, 2);
    const top = c.top + 130 + (lines.length - 1) * 32 + 24, pitch = CARD_H + m.TARGET_GAP;
    const total = Math.max(0, s.achievements.length * pitch - m.TARGET_GAP);
    const available = c.bottom - PAD - top, scroll = total > available + 0.5;
    let h = available;
    if (scroll) {
      h -= m.TARGET_MIN + m.TARGET_GAP;
      const count = Math.floor((h + m.TARGET_GAP) / pitch);
      if (count > 0) h = count * pitch - m.TARGET_GAP;
    }
    const limit = scroll ? Math.max(0, (total - h) / pitch) : 0;
    return { m, L, c, w, inner, lines, top, pitch, h, scroll, limit,
      shape: [m.id, ...Object.values(m), c.x, c.y, c.top, c.h, w, top, h, L.left, L.footerY, Boolean(s.showBack), ...s.achievements.map(it => it.id)] };
  }
  function install(next) {
    const saved = offset; let candidate;
    try { candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offset = saved; throw error; }
    const prior = current; current = candidate; lastModel = next; prior?.remove();
  }
  function buildBody(initial) {
    let snapshot = initial, dead = false, stopTick, stopPulse, back, motion;
    const geo = geometry(snapshot), { m, L, c, w, inner, lines, top, pitch, h, scroll, limit } = geo;
    const before = new Set(kit.items), owned = [], cards = [], motions = new Set(), scrollParts = new Set();
    const viewport = { x: c.x - inner / 2, y: top, w: inner, h };
    const pulsePhase = (row, card) => row.selected ? Math.ceil(Math.max(0, Math.min(1, card.flash || 0)) * 12) : 0;
    function gateBack() { if (back && disableTarget(menu, back, Boolean(snapshot.backDisabled || !actions.back))) back.redraw(); }
    function remove() {
      if (dead) return; dead = true; stopTick?.(); stopPulse?.();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      motions.clear(); scrollParts.clear();
    }
    try {
      const panel = part(kit, 'v2-achievements-panel', c.x, c.y, w, c.h, (g, W) => {
        T(g, 'Achievements', PAD, 66, { size: m.H2, color: palette.text, max: inner });
        lines.forEach((line, i) => T(g, line, PAD, 106 + i * 32, { size: m.TEXT_MIN, weight: 400, color: palette.mutedText, max: inner }));
      }, undefined, { v2Centre: true });
      snapshot.achievements.forEach((achievement, index) => {
        let paintedPhase = 0;
        const card = part(kit, `v2-achievement-${achievement.id}`, c.x, top + CARD_H / 2 + index * pitch, inner, CARD_H, (g, W, H, nativePart) => {
          const live = snapshot.achievements[index], selected = live.selected;
          paintedPhase = pulsePhase(live, nativePart);
          rr(g, 0, 0, W, H, 18); g.fillStyle = palette.cardFill; g.fill();
          if (paintedPhase) {
            // Brighten only the existing rounded background, never the badge/text.
            g.fillStyle = `rgba(255,255,255,${paintedPhase / 12 * 0.35})`; g.fill();
          }
          g.beginPath(); g.arc(PAD + 34, H / 2, 34, 0, Math.PI * 2); g.fillStyle = selected ? C.sun : palette.badgeOff; g.fill();
          if (live.earned === true) {
            g.strokeStyle = C.ink; g.lineWidth = strokeWidth(4.5, m); g.lineCap = 'round'; g.lineJoin = 'round';
            g.beginPath(); g.moveTo(PAD + 18, H / 2); g.lineTo(PAD + 30, H / 2 + 13); g.lineTo(PAD + 52, H / 2 - 14); g.stroke();
          }
          const x = PAD + 68 + PAD, max = W - x - PAD;
          T(g, live.title, x, 64, { size: m.H3, color: selected ? palette.highlightText : palette.text, max });
          T(g, live.detail, x, 116, { size: m.id === 'mobile' ? Math.max(30, m.TEXT_MIN) : m.BODY, weight: 400, color: palette.text, max });
        }, undefined, { kind: 'plate', noMat: true, depth: 1.72 });
        card.achievementId = achievement.id; card.panel = panel;
        if (shouldFlash(achievement, lastModel)) { card.flash = 1; card.redraw(); }
        const place = scroll ? movingPart(ctx, card, viewport, scrollParts) : null;
        if (scroll) card.scrollViewports = [viewport];
        cards.push({ card, place, paintedPhase: () => paintedPhase });
      });
      if (scroll) {
        motion = scrollMotion(menu, Math.min(offset, limit), limit, value => { offset = value; }, (value, busy) => {
          cards.forEach(({ place }, i) => place(c.x, top + CARD_H / 2 + i * pitch - value * pitch, busy));
        }, motions, panel, { axis: 'y', viewports: [viewport], pixelsPerUnit: pitch, owner: panel, depth: 1.72 });
        const stride = Math.max(100, m.TARGET_MIN + m.TARGET_GAP), y = top + h + m.TARGET_GAP + m.TARGET_MIN / 2;
        motion.arrows = [homeV2Chevron(ctx, 'v2-achievements-up', c.x - stride / 2, y, 'up', false, () => { if (!dead && !removed) motion.move(-1); }),
          homeV2Chevron(ctx, 'v2-achievements-down', c.x + stride / 2, y, 'down', false, () => { if (!dead && !removed) motion.move(1); })];
        motion.arrows.forEach(it => { it.panel = panel; scrollParts.add(it); });
        motion.reset(offset); stopTick = attachScrollTicker(menu, motions, scrollParts);
      }
      if (snapshot.showBack) {
        back = button(kit, 'back', L.left + 220, L.footerY, 240, m.TARGET_MIN, 'Back', (nativePart, input) => {
          if (!dead && !removed && !nativePart.disabled && !snapshot.backDisabled) actions.back?.(nativePart, input);
        }, false, false, { labelSize: m.BODY });
        gateBack();
      }
      // The kit already advanced native flash; observe it without another clock.
      const repaintPulse = () => {
        if (dead || removed) return;
        cards.forEach(({ card, paintedPhase }, i) => {
          if (card.alive && !card.removing && !card.hidden && card.show > 0.001
            && pulsePhase(snapshot.achievements[i], card) !== paintedPhase()) card.redraw();
        });
      };
      stopPulse = () => menu.app.off('update', repaintPulse);
      menu.app.on('update', repaintPulse);
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned,
      matches(next) { const shape = geometry(next).shape; return shape.length === geo.shape.length && shape.every((v, i) => v === geo.shape[i]); },
      update(next) {
        const prior = snapshot; snapshot = next;
        cards.forEach(({ card, paintedPhase }, i) => {
          const a = prior.achievements[i], b = next.achievements[i];
          if (shouldFlash(b, prior)) card.flash = 1;
          if (a.title !== b.title || a.detail !== b.detail || a.selected !== b.selected || (a.earned === true) !== (b.earned === true)
            || pulsePhase(b, card) !== paintedPhase()) card.redraw();
        });
        gateBack(); lastModel = next;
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
