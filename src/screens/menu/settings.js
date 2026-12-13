// @ts-check
// Canonical Home Settings list body; routing, policy and chrome stay with hosts.
import { part, text, rowBackground, chevron, disableTarget, movingPart,
  scrollMotion, attachScrollTicker, INNER, FONT, palette, wrapLines } from '../../menu-kit/index.js';

/**
 * @param {{kit:object,menu?:object}} context One existing host kit/runtime.
 * @param {{model:import('./settings-contracts.js').SettingsModel,actions:import('./settings-contracts.js').SettingsActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createSettingsScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions, offset = 0;
  function install(next) {
    const saved = offset;
    let candidate;
    try { candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offset = saved; throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial) {
    let snapshot = initial, dead = false, stopTick;
    const before = new Set(kit.items), owned = [], motions = new Set(), scrollParts = new Set(), rows = [];
    const m = kit.metrics, L = kit.layout, { BODY, TEXT_MIN, H2, TARGET_MIN, TARGET_GAP } = m;
    const ctx = { kit, menu }, centre = L.homeCentre;
    const width = centre.w, inner = width - INNER * 2;
    const cols = m.id === 'mobile' ? 1 : Math.max(2, Math.floor((inner + TARGET_GAP) / (360 + TARGET_GAP)));
    const cell = (inner - TARGET_GAP * (cols - 1)) / cols, pitch = TARGET_MIN + TARGET_GAP;
    const headY = centre.top + INNER + TARGET_MIN / 2, top = headY + TARGET_MIN / 2 + TARGET_GAP;
    // Only real host message/version copy needs a footer; the approved mock list
    // with neither field retains its exact original band and row geometry.
    const footerHeight = (snapshot.message ? BODY * 2.5 + TARGET_GAP : 0) + (snapshot.versionText ? BODY * 1.25 + TARGET_GAP : 0);
    const bottom = centre.bottom - INNER - footerHeight, rowsN = Math.ceil(snapshot.entries.length / cols);
    const room = bottom - top + TARGET_GAP, all = Math.floor(room / pitch) >= rowsN;
    const visible = all ? rowsN : Math.max(1, Math.floor((room - pitch) / pitch));
    const limit = Math.max(0, rowsN - visible);
    offset = Math.max(0, Math.min(limit, offset));
    const viewport = [{ x: centre.x - inner / 2, y: top, w: inner, h: Math.max(0, visible * pitch - TARGET_GAP) }];
    let measureCanvas, labelSize, motion, panel;
    function fitSize(label) {
      measureCanvas ??= document.createElement('canvas').getContext('2d');
      for (let size = BODY; size > TEXT_MIN; size--) {
        measureCanvas.font = `700 ${size}px ${FONT}`;
        if (measureCanvas.measureText(label).width <= cell - 36) return size;
      }
      return TEXT_MIN;
    }
    const sizeFor = () => Math.min(BODY, ...snapshot.entries.map(entry => fitSize(entry.label)));
    const structure = s => [Boolean(s.message), Boolean(s.versionText), ...s.entries.map(entry => entry.id)];
    const shape = structure(snapshot);
    function placeRows(value, busy) {
      rows.forEach(({ it, place, x, row, index }) => {
        place(x, top + TARGET_MIN / 2 + (row - value) * pitch, busy);
        const entry = snapshot.entries[index];
        if (entry.disabled || !actions.selectSetting) {
          disableTarget(menu, it, true);
          it.fade = it.baseFade ?? 1;
        }
      });
    }
    function refresh() {
      const nextSize = sizeFor(), resized = nextSize !== labelSize; labelSize = nextSize;
      rows.forEach(record => {
        const entry = snapshot.entries[record.index], values = [entry.label, entry.disabled, entry.locked];
        record.it.locked = Boolean(entry.locked);
        if (resized || values.some((value, i) => value !== record.previous[i])) record.it.redraw();
        record.previous = values;
      });
      motion.paint();
    }
    function remove() {
      if (dead) return; dead = true; stopTick?.();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      motions.clear(); scrollParts.clear(); rows.length = 0;
    }
    try {
      labelSize = sizeFor();
      panel = part(kit, 'v2-settings', centre.x, centre.y, width, centre.h, (g, W) => {
        text(g, snapshot.title ?? 'Settings', INNER, headY - centre.top + 16, { size: H2, max: W - INNER * 2 });
        let y = bottom - centre.top + TARGET_GAP;
        if (snapshot.message) {
          wrapLines(g, snapshot.message, W - INNER * 2, { size: BODY, weight: 400 }).slice(0, 2).forEach((line, i) =>
            text(g, line, INNER, y + BODY + i * BODY * 1.25, { size: BODY, weight: 400, color: palette.mutedText, max: W - INNER * 2 }));
          y += BODY * 2.5 + TARGET_GAP;
        }
        if (snapshot.versionText) text(g, snapshot.versionText, W / 2, y + BODY, { size: BODY, weight: 400, color: palette.mutedText, align: 'center', max: W - INNER * 2 });
      });
      motion = scrollMotion(menu, offset, limit, value => { offset = value; }, placeRows, motions, panel, { axis: 'y', viewports: viewport, pixelsPerUnit: pitch, owner: panel, depth: 1.8 });
      snapshot.entries.forEach((entry, index) => {
        const row = Math.floor(index / cols), x = centre.x - inner / 2 + cell / 2 + (index % cols) * (cell + TARGET_GAP);
        const it = part(kit, `v2-settings-${entry.id}`, x, top + TARGET_MIN / 2 + (row - offset) * pitch, cell, TARGET_MIN,
          (g, W, H) => {
            rowBackground(g, W, H);
            text(g, snapshot.entries[index].label, W / 2, H / 2 + labelSize * 0.36, { size: labelSize, align: 'center', max: W - 18 });
          }, (nativePart, input) => {
            const live = snapshot.entries[index];
            if (!dead && !removed && !nativePart.disabled && !live.disabled && !live.locked) actions.selectSetting?.(live.id, nativePart, input);
          }, { kind: 'plate', noMat: true, depth: 1.8, locked: Boolean(entry.locked) });
        it.settingId = entry.id;
        it.scrollViewports = viewport;
        rows.push({ it, index, row, x, place: movingPart(ctx, it, viewport, scrollParts), previous: [entry.label, entry.disabled, entry.locked] });
      });
      const arrowsY = top + visible * pitch + TARGET_MIN / 2;
      motion.arrows = [chevron(ctx, 'v2-settings-up', centre.x - 50, arrowsY, 'up', false, () => motion.move(-1)),
        chevron(ctx, 'v2-settings-down', centre.x + 50, arrowsY, 'down', false, () => motion.move(1))];
      motion.arrows.forEach(it => scrollParts.add(it));
      const paint = motion.paint;
      motion.paint = () => {
        paint();
        for (const arrow of motion.arrows) {
          arrow.hidden = limit <= 0;
          if (arrow.hidden) disableTarget(menu, arrow, true);
        }
      };
      refresh();
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      stopTick = attachScrollTicker(menu, motions, scrollParts);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned,
      matches(next) {
        const live = kit.layout, nextShape = structure(next);
        const nextCentre = live.homeCentre;
        return kit.metrics.id === m.id && live.width === L.width && live.height === L.height
          && nextCentre.x === centre.x && nextCentre.top === centre.top && nextCentre.h === centre.h && nextCentre.w === centre.w
          && shape.length === nextShape.length && shape.every((value, i) => value === nextShape[i]);
      },
      update(next) {
        const repaint = snapshot.title !== next.title || snapshot.message !== next.message || snapshot.versionText !== next.versionText;
        snapshot = next; if (repaint) panel.redraw(); refresh();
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
