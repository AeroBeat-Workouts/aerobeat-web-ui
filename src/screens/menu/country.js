// @ts-check
// Country BODY only. Host owns filtered records, input, onboarding and policy.
import { onboardingPanel, T, FONT, glyph, rr, wrapLines, scrollFadeMask, palette,
  homeV2Chevron, disableTarget, strokeWidth, movingPart, scrollMotion, attachScrollTicker,
  drawTextSelection, textCaret, clipped } from '../../menu-kit/index.js';

/**
 * @param {{kit:object,menu?:object}} context Existing host kit/runtime.
 * @param {{model:import('./country-contracts.js').CountryModel,actions:import('./country-contracts.js').CountryActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createCountryScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions, offset = 0, inputCleanup = null, inputEpoch = 0;
  const ctx = { kit, menu }, measure = document.createElement('canvas').getContext('2d');
  function stopInput() { inputEpoch++; const cleanup = inputCleanup; inputCleanup = null; cleanup?.(); }
  function geometry(s) {
    const m = kit.metrics, c = kit.layout.centre, rowH = m.TARGET_MIN, pitch = rowH + m.TARGET_GAP;
    const fieldY = c.top + 90 + rowH / 2, rowTop = fieldY + rowH / 2 + m.TARGET_GAP;
    const rowsIn = room => Math.max(1, Math.min(4, Math.floor((room + m.TARGET_GAP) / pitch)));
    const room = c.bottom - 24 - rowTop, fitAll = rowsIn(room), fitArrows = rowsIn(room - pitch);
    const keys = Boolean(menu.xr.active && s.typing);
    return { m, c, rowH, pitch, fieldY, rowTop, fitAll, fitArrows, keys, inner: c.w - 48,
      shape: [m.id, ...Object.values(m), c.x, c.y, c.top, c.bottom, c.w, c.h, keys] };
  }
  function rowLines(label, room, m) {
    for (const size of [m.BODY, Math.max(m.TEXT_MIN, Math.round(m.BODY * 0.8))]) {
      measure.font = `700 ${size}px ${FONT}`;
      if (measure.measureText(label).width <= room) return { size, lines: [label] };
    }
    return { size: m.TEXT_MIN, lines: wrapLines(measure, label, room, { size: m.TEXT_MIN, weight: 700 }).slice(0, 2) };
  }
  function install(next) {
    const saved = offset; let candidate;
    if (current && current.snapshot().query !== next.query) offset = 0;
    try { candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offset = saved; throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial) {
    let snapshot = initial, dead = false, field, empty, motion, stopTick, paintedOffset = offset;
    const geo = geometry(snapshot), { m, c, rowH, pitch, fieldY, rowTop, fitAll, fitArrows, keys, inner } = geo;
    const before = new Set(kit.items), owned = [], rows = [], arrows = [], previousRows = [], places = [], motions = new Set(), movers = new Set();
    const viewport = { x: c.x - inner / 2, y: rowTop, w: inner, h: 0 };
    let previousMessage;
    const visible = () => snapshot.countries.length <= fitAll ? fitAll : fitArrows;
    const limit = () => Math.max(0, snapshot.countries.length - visible());
    const available = row => snapshot.status === 'ready' && !snapshot.disabled && row && !row.disabled && Boolean(actions.chooseCountry);
    const fieldBlocked = () => Boolean(snapshot.disabled || snapshot.queryDisabled || !actions.requestQuery || (menu.xr.active && snapshot.typing));
    const shown = index => snapshot.countries[Math.floor(paintedOffset) + index];
    function gate(it, disabled) { return disableTarget(menu, it, Boolean(disabled)); }
    function paintRows(value = paintedOffset, busy = false) {
      paintedOffset = Math.max(0, Math.min(limit(), value));
      viewport.h = visible() * pitch - m.TARGET_GAP;
      const fraction = paintedOffset - Math.floor(paintedOffset);
      rows.forEach((row, index) => {
        const entry = shown(index), above = index === 0 && paintedOffset > 0, below = index === visible() - 1 && paintedOffset < limit();
        const signature = [entry?.id, entry?.label, entry?.selected, entry?.disabled, above, below];
        const prior = previousRows[index], wasDisabled = row.disabled;
        row.countryId = entry?.id ?? null;
        places[index](c.x, rowTop + rowH / 2 + (index - fraction) * pitch, busy, !entry);
        if (!available(entry)) gate(row, true);
        if (entry && (wasDisabled !== row.disabled || !prior || signature.some((v, i) => v !== prior[i]))) row.redraw();
        previousRows[index] = signature;
      });
      if (empty) {
        const message = snapshot.countries.length ? null : snapshot.message;
        empty.hidden = !message;
        if (message !== previousMessage) { if (message) empty.redraw(); previousMessage = message; }
      }
    }
    function paintArrows() {
      arrows.forEach((arrow, index) => {
        const hidden = limit() <= 0, was = arrow.hidden; arrow.hidden = hidden;
        const changed = gate(arrow, hidden || motion.busy || snapshot.disabled || snapshot.status !== 'ready' || (index === 0 ? offset <= 0 : offset >= limit()));
        if (changed || (was && !hidden)) arrow.redraw();
      });
    }
    function scroll(delta) { if (!dead && !removed && !snapshot.disabled && snapshot.status === 'ready') motion?.move(delta); }
    function startInput(nativePart, input) {
      if (dead || removed || nativePart.disabled || fieldBlocked()) return;
      // A press on the open field only moves its caret.
      if (inputCleanup && snapshot.typing) return;
      stopInput(); const epoch = inputEpoch;
      const cleanup = actions.requestQuery?.(snapshot.query, nativePart, input);
      // A synchronous host publication may replace this body; that is not exit.
      if (typeof cleanup === 'function') { if (removed || epoch !== inputEpoch) cleanup(); else inputCleanup = cleanup; }
    }
    function remove() {
      if (dead) return; dead = true; stopTick?.();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      motions.clear(); movers.clear();
    }
    const plate = (name, x, y, w, h, draw, onSelect, extra = {}) => kit.add({ kind: 'plate', noMat: true, name, x, y, w, h, depth: 1.7, draw, onSelect, ...extra });
    try {
      const panel = onboardingPanel(kit, 'ob-panel', null, { title: 'Where do you live?' });
      field = plate('country-field', c.x, fieldY, inner, rowH, (g, W, H, it) => {
        const focused = snapshot.typing, q = snapshot.query, size = q ? m.BODY : Math.max(m.TEXT_MIN, Math.round(m.BODY * 0.8));
        rr(g, 1, 1, W - 2, H - 2, 16); g.fillStyle = palette.rowFill; g.fill();
        g.strokeStyle = focused ? palette.highlight : palette.mutedText; g.lineWidth = strokeWidth(2, m); g.stroke();
        glyph(g, 'search', 34, H / 2, 11, palette.mutedText);
        const shown = q ? clipped(g, q, W - 86, size) : q;
        const painted = { value: q, shown, x: 62, y: H / 2, size, width: W - 86 };
        const selected = focused && drawTextSelection(g, it, painted);
        const width = T(g, shown || 'Search countries', 62, H / 2 + size * 0.36, { size, weight: q ? 700 : 400, color: q ? palette.text : palette.mutedText, max: W - 86 });
        if (focused && !selected) { g.fillStyle = palette.highlight; g.fillRect(62 + (q ? textCaret(g, painted)?.x ?? width : 0) + 3, H / 2 - 16, 3, 32); }
      }, startInput, { depth: 1.69 });
      field.panel = panel; gate(field, fieldBlocked());
      if (!keys) {
        // Recycle the visible rows plus one entering row, never the full country list.
        paintedOffset = Math.max(0, Math.min(limit(), offset));
        for (let index = 0; index < Math.max(fitAll, fitArrows + 1); index++) {
          const row = plate(`country-row-${index}`, c.x, rowTop + rowH / 2 + index * pitch, inner, rowH, (g, W, H) => {
            const value = shown(index); if (!value) return;
            const on = value.selected;
            if (on) { rr(g, 1, 1, W - 2, H - 2, 16); g.fillStyle = palette.selectedFill; g.fill(); }
            rr(g, 1, 1, W - 2, H - 2, 16); g.strokeStyle = on ? palette.highlight : palette.disabled; g.lineWidth = strokeWidth(2, m); g.stroke();
            g.beginPath(); g.arc(36, H / 2, 12, 0, Math.PI * 2); g.strokeStyle = on ? palette.highlight : palette.text; g.stroke();
            if (on) { g.beginPath(); g.arc(36, H / 2, 6, 0, Math.PI * 2); g.fillStyle = palette.highlight; g.fill(); }
            const { size, lines } = rowLines(value.label, W - 86, m), y0 = H / 2 + size * 0.36 - (lines.length - 1) * (size + 3) / 2;
            lines.forEach((line, i) => T(g, line, 66, y0 + i * (size + 3), { size, color: palette.text, max: W - 82 }));
            const above = index === 0 && paintedOffset > 0, below = index === visible() - 1 && paintedOffset < limit();
            if (above || below) scrollFadeMask(g, W, H, { x: 0, y: 0, w: W, h: H }, { axis: 'y', start: above, end: below, edge: 18 });
          }, (nativePart, input) => {
            const value = shown(index);
            if (!dead && !removed && !motion?.busy && !nativePart.hidden && !nativePart.disabled && available(value)) actions.chooseCountry?.(value.id, nativePart, input);
          });
          row.panel = panel; row.scrollViewports = [viewport]; rows.push(row);
          places.push(movingPart(ctx, row, viewport, movers));
        }
        empty = plate('country-empty', c.x, rowTop + 60, inner, 60, (g, W) => {
          if (snapshot.message) T(g, snapshot.message, W / 2, 40, { size: Math.max(m.TEXT_MIN, Math.round(m.BODY * 0.8)), color: palette.mutedText, align: 'center', max: W });
        });
        empty.panel = panel;
        const y = rowTop + fitArrows * pitch - m.TARGET_GAP + m.TARGET_GAP + rowH / 2;
        const dx = Math.max(55, (rowH + m.TARGET_GAP) / 2), step = Math.max(1, fitArrows - 1);
        arrows.push(homeV2Chevron(ctx, 'country-up', c.x - dx, y, 'up', false, () => scroll(-step)),
          homeV2Chevron(ctx, 'country-down', c.x + dx, y, 'down', false, () => scroll(step)));
        arrows.forEach(it => { it.panel = panel; });
        motion = scrollMotion(menu, offset, limit, value => { offset = value; }, paintRows, motions, panel,
          { axis: 'y', viewports: () => snapshot.disabled || snapshot.status !== 'ready' ? [] : [viewport], pixelsPerUnit: pitch, owner: panel, depth: rows[0].depth });
        motion.arrows = arrows;
        const paint = motion.paint;
        motion.paint = () => { paint(); paintArrows(); };
        motion.reset(offset);
        stopTick = attachScrollTicker(menu, motions, movers);
      }
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned, snapshot: () => snapshot,
      matches(next) { const shape = geometry(next).shape; return shape.length === geo.shape.length && shape.every((v, i) => v === geo.shape[i]); },
      update(next) {
        const prior = snapshot, priorLimit = limit(); snapshot = next;
        if (prior.query !== next.query) offset = 0;
        const changed = gate(field, fieldBlocked());
        if (changed || prior.query !== next.query || prior.typing !== next.typing) field.redraw();
        if (motion) {
          if (prior.query !== next.query || priorLimit !== limit()) motion.reset(offset);
          else motion.paint();
        }
      },
      reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  const initialAt = model.countries.findIndex(row => row.selected);
  offset = Math.max(0, initialAt - 2);
  install(model);
  return {
    get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { if (current.matches(next)) current.update(next); else install(next); } },
    remove() { if (!removed) { removed = true; try { stopInput(); } finally { current.remove(); } } },
  };
}
