// @ts-check
// One approved order. Hosts own eligibility and supply only working destinations.
const settings = [
  ['achievements', 'Achievements'], ['audio', 'Audio'], ['avatar', 'Avatar'],
  ['camera-menu-controls', 'Camera Menu Controls'], ['family', 'Family'], ['friends', 'Friends'],
  ['weekly', 'Goal'], ['icon', 'Icon'], ['data', 'More'], ['multiplayer', 'Multiplayer'],
  ['privacy', 'Privacy'], ['theme', 'Theme'],
];
import { part, text, rowBackground, chevron, disableTarget, movingPart,
  scrollMotion, attachScrollTicker, INNER, FONT, palette, wrapLines } from '../../menu-kit/index.js';

/**
 * @param {{kit:object,menu?:object}} context One existing host kit/runtime.
 * @param {{model:import('./settings-contracts.js').SettingsModel,actions:import('./settings-contracts.js').SettingsActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createSettingsScreen(context, { model, actions }) {
  const entries = settings.filter(([id]) => typeof actions[id] === 'function').map(([id, label]) => ({ id, label }));
  return choiceGrid(context, model, 'Settings', () => entries, (id, part, input) => actions[id](part, input));
}

/**
 * @param {{kit:object,menu?:object}} context
 * @param {{model:import('./settings-contracts.js').OptionsModel,actions:{selectOption:(id:string,part:object,input:unknown)=>void}}} options
 */
export function createOptionsScreen(context, { model, actions }) {
  return choiceGrid(context, model, 'Options', snapshot => snapshot.entries, actions.selectOption);
}

function choiceGrid({ kit, menu = kit.menu }, model, title, getEntries, select) {
  let current, removed = false, revealed = false, revealOptions, offset = 0;
  function install(next) {
    const saved = offset;
    let candidate;
    try { candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offset = saved; throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial) {
    let entries = getEntries(initial);
    let snapshot = initial, dead = false, stopTick;
    const before = new Set(kit.items), owned = [], motions = new Set(), scrollParts = new Set(), rows = [];
    const m = kit.metrics, L = kit.layout, { BODY, TEXT_MIN, H2, TARGET_MIN, TARGET_GAP } = m;
    const ctx = { kit, menu }, centre = L.homeCentre;
    const width = centre.w, inner = width - INNER * 2;
    const cols = m.id === 'mobile' ? 1 : Math.max(2, Math.floor((inner + TARGET_GAP) / (360 + TARGET_GAP)));
    const cell = (inner - TARGET_GAP * (cols - 1)) / cols, pitch = TARGET_MIN + TARGET_GAP;
    const headY = centre.top + INNER + TARGET_MIN / 2, top = headY + TARGET_MIN / 2 + TARGET_GAP;
    const footerHeight = snapshot.message ? BODY * 2.5 + TARGET_GAP : 0;
    const phone = m.phonePortrait && title === 'Settings';
    const pageBottom = phone ? L.bottom - L.inset : centre.bottom;
    const bottom = pageBottom - INNER - footerHeight, rowsN = Math.ceil(entries.length / cols);
    const room = bottom - top + TARGET_GAP, all = Math.floor(room / pitch) >= rowsN;
    // Fractional rows let a phone swipe through the full available height.
    const visible = all ? rowsN : phone ? room / pitch : Math.max(1, Math.floor((room - pitch) / pitch));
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
    function placeRows(value, busy) {
      rows.forEach(({ it, place, x, row }, index) => {
        place(x, top + TARGET_MIN / 2 + (row - value) * pitch, busy);
        if (snapshot.disabled || entries[index].disabled) disableTarget(menu, it, true);
      });
    }
    function remove() {
      if (dead) return; dead = true; stopTick?.();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      motions.clear(); scrollParts.clear(); rows.length = 0;
    }
    try {
      labelSize = Math.min(BODY, ...entries.map(({ label }) => fitSize(label)));
      panel = part(kit, 'v2-settings', centre.x, (centre.top + pageBottom) / 2, width, pageBottom - centre.top, (g, W) => {
        text(g, title, INNER, headY - centre.top + 16, { size: H2, max: W - INNER * 2 });
        const y = bottom - centre.top + TARGET_GAP;
        if (snapshot.message) {
          wrapLines(g, snapshot.message, W - INNER * 2, { size: BODY, weight: 400 }).slice(0, 2).forEach((line, i) =>
            text(g, line, INNER, y + BODY + i * BODY * 1.25, { size: BODY, weight: 400, color: palette.mutedText, max: W - INNER * 2 }));
        }
      });
      motion = scrollMotion(menu, offset, limit, value => { offset = value; }, placeRows, motions, panel, { axis: 'y', viewports: viewport, pixelsPerUnit: pitch, owner: panel, depth: 1.8 });
      entries.forEach(({ id, locked }, index) => {
        const row = Math.floor(index / cols), x = centre.x - inner / 2 + cell / 2 + (index % cols) * (cell + TARGET_GAP);
        const it = part(kit, `v2-settings-${id}`, x, top + TARGET_MIN / 2 + (row - offset) * pitch, cell, TARGET_MIN,
          (g, W, H) => {
            rowBackground(g, W, H);
            text(g, entries[index].label, W / 2, H / 2 + labelSize * 0.36, { size: labelSize, align: 'center', max: W - 18 });
          }, (nativePart, input) => {
            const live = entries[index];
            if (!dead && !removed && !live.disabled && !live.locked && !nativePart.disabled && !snapshot.disabled) select(id, nativePart, input);
          }, { kind: 'plate', noMat: true, depth: 1.8, locked: Boolean(locked) });
        it.settingId = id;
        it.scrollViewports = viewport;
        rows.push({ it, row, x, place: movingPart(ctx, it, viewport, scrollParts) });
      });
      if (!phone) {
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
      }
      motion.paint();
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      stopTick = attachScrollTicker(menu, motions, scrollParts);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned,
      matches(next) {
        const live = kit.layout, nextCentre = live.homeCentre;
        const nextEntries = getEntries(next);
        return nextEntries.length === entries.length && entries.every(({ id }, i) => id === nextEntries[i].id)
          && kit.metrics.id === m.id && live.width === L.width && live.height === L.height
          && nextCentre.x === centre.x && nextCentre.top === centre.top && nextCentre.h === centre.h && nextCentre.w === centre.w
          && Boolean(snapshot.message) === Boolean(next.message);
      },
      update(next) {
        const repaint = snapshot.message !== next.message;
        const previous = entries, oldSize = labelSize;
        snapshot = next; entries = getEntries(next);
        if (repaint) panel.redraw();
        if (previous !== entries) {
          labelSize = Math.min(BODY, ...entries.map(({ label }) => fitSize(label)));
          rows.forEach(({ it }, i) => {
            const { label, locked } = entries[i];
            it.locked = Boolean(locked);
            if (oldSize !== labelSize || previous[i].label !== label || previous[i].locked !== locked) it.redraw();
          });
        }
        motion.paint();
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
