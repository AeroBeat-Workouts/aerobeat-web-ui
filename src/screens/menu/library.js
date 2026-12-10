// @ts-check
// Canonical Library workout-row BODY. Chrome, domain data and routing stay outside.
import { rr, coverRect, palette, INNER, text, clipped, part, button,
  chevron as kitChevron, disableTarget, movingPart, scrollMotion,
  scrollViewport, FONT, wrapLines, strokeWidth } from '../../menu-kit/index.js';

/**
 * @param {{kit:object,menu?:object}} context Existing host kit/runtime.
 * @param {{model:import('./library-contracts.js').LibraryModel,actions:import('./library-contracts.js').LibraryActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createLibraryScreen({ kit, menu = kit.menu }, { model, actions }) {
  let removed = false, revealed = false, revealOptions, current;
  const ui = { rowOffsets: [], firstRow: 0 };
  function install(next) {
    const saved = { rowOffsets: [...ui.rowOffsets], firstRow: ui.firstRow };
    let candidate;
    try { candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); Object.assign(ui, saved); throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial) {
    let snapshot = initial, dead = false, playlistCard = null, vertical = null;
    const before = new Set(kit.items), owned = [], motions = new Set(), scrollParts = new Set(), hoverCards = new Set(), bindings = [];
    const m = kit.metrics, L = kit.layout;
    const { TEXT_MIN, BODY, H2, H3, TARGET_MIN, TARGET_GAP } = m;
    // Library has no Home panel switcher. Preserve its authored 760-wide body
    // (including VR), fitting MOBILE to the live centre, not a fixed phone frame.
    const width = Math.min(m.id === 'mobile' ? L.centre.w : 760, L.centre.w);
    const BAND_TOP = L.centre.top, BAND_H = L.centre.h, dy = BAND_TOP - 198;
    const mid = BAND_TOP + BAND_H / 2, CARD_GAP = TARGET_GAP, LABEL_SM = Math.round((BODY + TEXT_MIN) / 2);
    const ctx = { kit, menu }, stroke = n => strokeWidth(n, m);
    let measureCanvas = null;
    const labelWidth = (label, size) => {
      measureCanvas ??= document.createElement('canvas').getContext('2d');
      measureCanvas.font = `700 ${size}px ${FONT}`; return measureCanvas.measureText(label).width;
    };
    const fitSize = (label, max, preferred = BODY) => {
      for (let size = preferred; size > TEXT_MIN; size--) if (labelWidth(label, size) <= max) return size;
      return TEXT_MIN;
    };
    const status = s => s.feed.status === 'ready' && !s.rows.some(r => r.cards.length) ? 'empty' : s.feed.status;
    function invoke(fn, ...args) { if (!dead && !removed) fn?.(...args); }
    function bind(it, values) { bindings.push({ it, values, previous: values() }); return it; }
    function chevron(...args) { const it = kitChevron(ctx, ...args); scrollParts.add(it); return it; }
    function motion(initial, limit, commit, apply, regionConfig) {
      const it = scrollMotion(menu, initial, limit, commit, apply, motions, regionConfig.owner, regionConfig), paint = it.paint;
      it.paint = () => {
        paint();
        // The base tween paints its boundary state after apply(). Do not let it
        // re-enable vertical paging while a horizontal row is still travelling.
        const otherBusy = [...motions].some(other => other !== it && other.busy);
        for (const arrow of it.arrows) {
          arrow.hidden = it.limit() <= 0;
          if (arrow.hidden || otherBusy) { if (disableTarget(menu, arrow, true)) arrow.redraw(); }
        }
      };
      return it;
    }
    function peekMover(it, inputs, peek, scroll, unavailable) {
      const raw = it.draw, peeks = inputs.map(v => ({ ...v, x: v.x - peek, w: v.w + 2 * peek }));
      const place = movingPart(ctx, it, peeks, scrollParts), clipDraw = it.draw;
      it.scrollViewports = peeks; it.inputViewports = inputs; it.peek = peek;
      it.draw = (g, W, H, item) => {
        const left = item.x - W / 2, top = item.y - H / 2;
        const v = inputs.find(v => top >= v.y - 0.01 && top + H <= v.y + v.h + 0.01);
        if (!v) return clipDraw(g, W, H, item);
        const { offset, contentSize } = scroll();
        scrollViewport(g, W, H, { x: v.x - left, y: v.y - top, w: v.w, h: v.h }, { axis: 'x', offset, contentSize, peek },
          gc => { gc.translate(left - v.x + offset, top - v.y); raw(gc, W, H, item); });
      };
      return (x, y, busy) => {
        place(x, y, busy);
        const left = x - it.w / 2, top = y - it.h / 2;
        const full = inputs.some(v => left >= v.x - 0.01 && left + it.w <= v.x + v.w + 0.01 && top >= v.y - 0.01 && top + it.h <= v.y + v.h + 0.01);
        if (!full || unavailable()) { disableTarget(menu, it, true); it.fade = (1 / 0.45) * (it.baseFade ?? 1); }
        if (!it.hidden && (!full || it.peekPartial)) it.redraw();
        it.peeking = it.peekPartial = !full && !it.hidden;
      };
    }
    function drawTile(g, W, H, p) {
      g.save(); rr(g, 0, 0, W, H, 15); g.clip();
      if (p.artwork) coverRect(g, p.artwork, 0, 0, W, H);
      const sc = palette.cover, strip = Math.max(44, TEXT_MIN * 2 + 8), size = fitSize(p.name, W - 24);
      g.fillStyle = sc.strip; g.fillRect(0, H - strip, W, strip);
      text(g, clipped(g, p.name, W - 24, size), 12, H - strip / 2 + size * 0.36, { size, color: sc.text });
      const cx = W - 22, cy = 22;
      g.beginPath(); g.arc(cx, cy, 15, 0, Math.PI * 2); g.fillStyle = sc.fill; g.globalAlpha = sc.alpha; g.fill(); g.globalAlpha = 1;
      g.beginPath(); g.arc(cx, cy, 11, 0, Math.PI * 2); g.strokeStyle = p.completed ? sc.check : sc.checkOff; g.lineWidth = stroke(2.4); g.stroke();
      if (p.completed) { g.beginPath(); g.moveTo(cx - 6, cy); g.lineTo(cx - 1.5, cy + 5); g.lineTo(cx + 7, cy - 6); g.stroke(); }
      g.restore();
    }
    function feedState() {
      bind(part(kit, 'v2-feed-state', 800, mid - 60, width, 300, (g, W) => {
        const f = snapshot.feed, state = status(snapshot);
        const title = f.title || { loading: 'Finding your next workout…', empty: 'Your next workout starts here', error: 'Workouts could not load', unavailable: 'Library unavailable' }[state];
        const detail = f.detail ?? (state === 'empty' ? 'Explore Search or build your Library.' : state === 'loading' ? 'This will only take a moment.' : state === 'error' ? 'Please try again.' : '');
        const lines = wrapLines(g, title, W - 80, { size: H2, weight: 700 });
        lines.forEach((line, i) => text(g, line, W / 2, 110 + i * H2 * 1.25, { size: H2, align: 'center', max: W - 80 }));
        wrapLines(g, detail, W - 80, { size: BODY, weight: 400 }).forEach((line, i) => text(g, line, W / 2,
          110 + H2 * 1.25 * Math.min(2, lines.length) + BODY * 0.6 + i * BODY * 1.25,
          { size: BODY, weight: 400, align: 'center', max: W - 80, color: palette.text }));
      }, undefined, { kind: 'plate', noMat: true, depth: 1.75 }), () => [snapshot.feed.title, snapshot.feed.detail]);
      if (status(snapshot) === 'error') {
        const retry = button(kit, 'v2-retry', 800, mid + 90 + TARGET_MIN / 2, 320, TARGET_MIN, 'Try again',
          (part, input) => { if (!part.disabled) invoke(actions.retry, part, input); }, false, false, { labelSize: fitSize('Try again', 272) });
        disableTarget(menu, retry, !actions.retry);
      }
    }
    function workouts() {
      const panel = part(kit, 'v2-workouts', 800, mid, width, BAND_H);
      if (status(snapshot) !== 'ready') { feedState(); return; }
      const rows = snapshot.rows, two = snapshot.view === 'two-rows';
      const arrowX = [800 - width / 2 + 48, 800 + width / 2 - 48], peek = CARD_GAP + 16;
      const firstLeft = arrowX[0] + TARGET_MIN / 2 + TARGET_GAP + 1 + CARD_GAP;
      const right = arrowX[1] - TARGET_MIN / 2 - TARGET_GAP - 1 - CARD_GAP;
      const cardH = two ? 170 : 120, authoredStep = two ? 290 : 210, viewW = right - firstLeft;
      const minW = Math.max(cardH * 1.3, TEXT_MIN * 9), count = Math.max(1, Math.floor((viewW + CARD_GAP) / (minW + CARD_GAP)));
      const cardW = (viewW - (count - 1) * CARD_GAP) / count, step = cardW + CARD_GAP;
      panel.columns = count;
      const floor = BAND_TOP + BAND_H - INNER, compact = !two && 270 + dy + 2 * authoredStep + cardH > floor;
      const rowStep = compact ? 190 : authoredStep, cardBottom = s => 270 + dy + s * rowStep + cardH, vScroll = two || compact;
      const rowCount = vScroll ? Math.min(3, rows.length) : Math.min(rows.length, rows.filter((_, s) => cardBottom(s) <= floor).length);
      const shown = Math.min(rowCount, !vScroll ? rowCount : cardBottom(2) <= floor ? 3 : Math.max(1, [0, 1, 2].filter(s => cardBottom(s) + TARGET_GAP + TARGET_MIN + 3 <= floor).length));
      const viewports = Array.from({ length: shown }, (_, s) => ({ x: firstLeft, y: 270 + dy + s * rowStep, w: viewW, h: cardH }));
      const slots = [], rowParts = rows.map(() => []), rowMotions = [];
      ui.firstRow = Math.max(0, Math.min(ui.firstRow, rowCount - shown));
      const updateSlots = () => {
        slots.forEach(({ title, arrows }, slot) => {
          const r = (vScroll ? ui.firstRow : 0) + slot, motion = rowMotions[r];
          if (!vertical?.busy && title.rowIndex !== r) { title.redraw(); title.rowIndex = r; }
          arrows.forEach((it, i) => {
            const disabled = Boolean(vertical?.busy || motion.busy || (i === 0 ? motion.target <= 0 : motion.target >= motion.limit()));
            if (disableTarget(menu, it, disabled)) it.redraw();
            it.hidden = motion.limit() <= 0;
          });
        });
        vertical?.arrows.forEach((it, i) => {
          const disabled = vertical.busy || rowMotions.some(m => m.busy) || (i === 0 ? vertical.target <= 0 : vertical.target >= vertical.limit());
          if (disableTarget(menu, it, disabled)) it.redraw();
        });
      };
      const renderRow = r => {
        const motion = rowMotions[r], y = 270 + dy + (r - (vScroll ? vertical?.value ?? ui.firstRow : 0)) * rowStep + cardH / 2;
        rowParts[r].forEach(({ place, absolute }) => place(firstLeft + cardW / 2 + (absolute - motion.value) * step, y, Boolean(motion.busy || vertical?.busy)));
      };
      for (let r = 0; r < rowCount; r++) {
        const total = rows[r].cards.length, limit = Math.max(0, total - count);
        const offset = Math.max(0, Math.min(limit, ui.rowOffsets[r] ?? 0)); ui.rowOffsets[r] = offset;
        rowMotions[r] = motion(offset, limit, n => { ui.rowOffsets[r] = n; }, () => { renderRow(r); updateSlots(); },
          { axis: 'x', viewports: () => {
            const top = 270 + dy + (r - (vScroll ? vertical?.value ?? ui.firstRow : 0)) * rowStep;
            return viewports.filter(v => top >= v.y - .01 && top + cardH <= v.y + v.h + .01)
              .map(v => ({ x: v.x, y: top, w: v.w, h: cardH }));
          }, pixelsPerUnit: step, owner: panel, depth: 1.7 });
        for (let absolute = 0; absolute < total; absolute++) {
          const read = () => snapshot.rows[r].cards[absolute];
          const it = kit.add({ kind: 'plate', noMat: true, name: `v2-card-${r}-${absolute}`, x: 800, y: 330 + dy, w: cardW, h: cardH, depth: 1.7,
            draw: (g, W, H) => drawTile(g, W, H, read()),
            onSelect: (part, input) => { const p = read(); if (!part.disabled && !p.disabled) invoke(actions.selectLibraryItem, p.id, part, input); } });
          it.scrollList = 0; it.playlist = read(); it.readPlaylist = read; hoverCards.add(it);
          bind(it, () => { const p = read(); return [p.name, p.artwork, p.completed, p.disabled]; });
          const place = peekMover(it, viewports, peek, () => ({ offset: rowMotions[r].value * step, contentSize: total * step - CARD_GAP }), () => !actions.selectLibraryItem || read().disabled);
          rowParts[r].push({ absolute, place });
        }
      }
      viewports.forEach((v, slot) => {
        const title = bind(part(kit, `v2-row-${slot}`, 800, 218 + dy + slot * rowStep + (rowStep - 20) / 2, width, rowStep - 20, g => {
          text(g, snapshot.rows[(vScroll ? ui.firstRow : 0) + slot].label, firstLeft - (800 - width / 2), 36, { size: 34 });
        }, undefined, { kind: 'plate', noMat: true, depth: 1.75 }), () => [snapshot.rows[(vScroll ? ui.firstRow : 0) + slot]?.label]);
        const move = delta => { if (!vertical?.busy) rowMotions[(vScroll ? ui.firstRow : 0) + slot].move(delta); };
        const arrows = [chevron(`v2-row-prev-${slot}`, arrowX[0], v.y + cardH / 2, 'left', false, () => move(-1)),
          chevron(`v2-row-next-${slot}`, arrowX[1], v.y + cardH / 2, 'right', false, () => move(1))];
        slots.push({ title, arrows });
      });
      if (vScroll && rowCount) {
        vertical = motion(ui.firstRow, rowCount - shown, n => { ui.firstRow = n; }, () => { for (let r = 0; r < rowCount; r++) renderRow(r); updateSlots(); },
          { axis: 'y', viewports: [{ x: 800 - width / 2, y: 270 + dy, w: width, h: (shown - 1) * rowStep + cardH }], pixelsPerUnit: rowStep, owner: panel, depth: 1.7 });
        const y = 270 + dy + (shown - 1) * rowStep + cardH + TARGET_GAP + TARGET_MIN / 2 + 3;
        const move = delta => { if (!rowMotions.some(m => m.busy)) vertical.move(delta); };
        vertical.arrows = [chevron('v2-rows-up', 750, y, 'up', false, () => move(-1)), chevron('v2-rows-down', 850, y, 'down', false, () => move(1))];
        vertical.paint();
      } else { for (let r = 0; r < rowCount; r++) renderRow(r); updateSlots(); }
    }
    const cardMetrics = () => ({ pad: INNER, nameH: Math.round(H3 * 1.3), subH: Math.round(LABEL_SM * 1.4) + 8, rowH: Math.round(LABEL_SM * 1.5) });
    function hoverLines(p, maxRows) {
      const songs = p.hover?.songs ?? [], fits = songs.length <= maxRows, shown = fits ? songs : songs.slice(0, Math.max(1, maxRows - 1));
      return { name: p.name, length: p.hover?.summary ?? '—', rows: shown.map(s => [s.title, s.length ?? '—']), more: fits ? 0 : songs.length - shown.length };
    }
    function drawPlaylistCard(g, W, H) {
      const lines = playlistCard?.lines; if (!lines) return;
      rr(g, 0, 0, W, H, 16); g.fillStyle = palette.tooltipFill; g.fill();
      const sw = stroke(2), m = cardMetrics(), inner = W - 2 * m.pad, ink = palette.tooltipText;
      rr(g, sw / 2, sw / 2, W - sw, H - sw, 15); g.strokeStyle = palette.tooltipOutline; g.lineWidth = sw; g.stroke();
      text(g, clipped(g, lines.name, inner, H3), m.pad, m.pad + H3, { size: H3, color: ink });
      text(g, lines.length, m.pad, m.pad + m.nameH + LABEL_SM, { size: LABEL_SM, weight: 400, color: ink, max: inner });
      const rowY = k => m.pad + m.nameH + m.subH + k * m.rowH + LABEL_SM * 1.05;
      lines.rows.forEach(([title, length], k) => {
        const lw = labelWidth(length, LABEL_SM);
        text(g, clipped(g, title, inner - lw - 16, LABEL_SM), m.pad, rowY(k), { size: LABEL_SM, color: ink });
        text(g, length, W - m.pad, rowY(k), { size: LABEL_SM, align: 'right', color: ink });
      });
      if (lines.more) text(g, `${lines.more} more songs`, m.pad, rowY(lines.rows.length), { size: LABEL_SM, weight: 400, color: ink });
    }
    function updatePlaylistCard(now) {
      const card = playlistCard, it = card?.part; if (!it?.alive || it.removing) return;
      const dt = card.at === null ? 0 : Math.min(0.1, (now - card.at) / 1000); card.at = now;
      let src = null;
      for (const c of hoverCards) if (c.alive && !c.removing && !c.hidden && !c.disabled && c.show >= 0.99 && c.want === 1 && c.target?.hover && c.target?.live) { src = c; break; }
      if (src) {
        const live = kit.layout;
        let vx = Infinity, vy = Infinity;
        if (!menu.xr.active) { vy = Math.tan(menu.context.camera.camera.fov * Math.PI / 360) / menu.context.pxAt(1); vx = vy * innerWidth / Math.max(1, innerHeight); }
        const left = Math.max(live.left, 800 - vx) + INNER, right = Math.min(live.right, 800 + vx) - INNER;
        const top = Math.max(live.top, 500 - vy) + INNER, bottom = Math.min(live.bottom, 500 + vy) - INNER;
        const m = cardMetrics(), fixed = m.pad * 2 + m.nameH + m.subH, maxRows = Math.max(2, Math.min(6, Math.floor((bottom - top - fixed) / m.rowH))), p = src.readPlaylist();
        if (card.source !== src || card.maxRows !== maxRows || card.data !== p) {
          card.source = src; card.maxRows = maxRows; card.data = p; card.lines = hoverLines(p, maxRows);
          const w = Math.min(right - left, Math.max(360, BODY * 16)), h = fixed + (card.lines.rows.length + (card.lines.more ? 1 : 0)) * m.rowH;
          it.w = w; it.h = h; it.plateSize = [w, h]; it.plate.setLocalScale(w, h, 1); it.redraw();
        }
        const w = it.w, h = it.h, gap = TARGET_GAP;
        let x = src.x + src.w / 2 + gap + w / 2, y = src.y;
        if (x + w / 2 > right) x = src.x - src.w / 2 - gap - w / 2;
        if (x - w / 2 < left) { x = src.x; y = src.y + src.h / 2 + gap + h / 2; if (y + h / 2 > bottom) y = src.y - src.h / 2 - gap - h / 2; }
        x = Math.max(left + w / 2, Math.min(right - w / 2, x)); y = Math.max(top + h / 2, Math.min(bottom - h / 2, y));
        it.x = x; it.y = y; it.base.copy(menu.context.worldAt(x, y, it.depth));
      }
      card.alpha = src ? Math.min(1, card.alpha + dt / 0.08) : Math.max(0, card.alpha - dt / 0.08);
      if (src && !dt) card.alpha = Math.max(card.alpha, 0.01);
      it.fade = card.alpha; it.hidden = card.alpha <= 0.001; it.root.enabled = !it.hidden && it.show > 0.001; it.root.setPosition(it.base);
      for (const material of it.mats) material.setParameter('uAlpha', card.alpha * Math.min(1, it.show * 1.4));
    }
    const structure = s => [s.view, status(s), ...s.rows.flatMap(r => [r.id, r.cards.length, ...r.cards.map(p => p.id)])];
    const shape = structure(snapshot);
    const tick = () => {
      if (dead) return;
      const now = performance.now(); for (const motion of motions) motion.tick(now);
      for (const it of scrollParts) if (it.alive && it.show >= 0.99) it.root.setPosition(it.base);
      updatePlaylistCard(now);
    };
    function remove() {
      if (dead) return; dead = true;
      menu.app.off('update', tick);
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      motions.clear(); scrollParts.clear(); hoverCards.clear(); bindings.length = 0;
    }
    try {
      workouts();
      if (hoverCards.size) playlistCard = { part: kit.add({ kind: 'plate', name: 'v2-playlist-card', x: 800, y: 500, w: 400, h: 200, depth: 1.55, order: 500,
        noMat: true, hidden: true, panel: false, overlay: true, draw: drawPlaylistCard }), alpha: 0, source: null, at: null };
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      menu.app.on('update', tick);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned,
      matches(next) {
        const live = kit.layout, nextShape = structure(next);
        return kit.metrics.id === m.id && live.width === L.width && live.height === L.height && live.centre.top === L.centre.top && live.centre.bottom === L.centre.bottom && live.centre.w === L.centre.w
          && shape.length === nextShape.length && shape.every((v, i) => v === nextShape[i]);
      },
      update(next) {
        snapshot = next;
        for (const b of bindings) { const values = b.values(); if (values.length !== b.previous.length || values.some((v, i) => v !== b.previous[i])) { b.previous = values; b.it.redraw(); } }
        for (const it of hoverCards) it.playlist = it.readPlaylist();
        for (const motion of motions) motion.paint();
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
