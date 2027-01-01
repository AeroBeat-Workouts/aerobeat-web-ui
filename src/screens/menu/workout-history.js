// @ts-check
// Workout history (bfbg.50): one row per playlist run in the Playlist Complete look (grade/Fever
// ring, points, title, date, time, calories) with its songs grouped under it, plus older
// single-song rows. Search field, four filter menus, cursor-paged infinite scroll, Open (Preview)
// and a red trash can with a confirmation. The host owns reads, filters, routing and DELETE.
import { part, text, fitText, rr, palette, glyph, FONT, disableTarget, movingPart, scrollMotion,
  attachScrollTicker, chevron, modalPopup, hoverTip, coverRect } from '../../menu-kit/index.js';
import { paintTextField } from '../../menu-kit/text-field.js';
import { drawPlaylistAward, turn } from './results-playlist.js';
import { createPlaylistHover } from './playlist-hover.js';

export const HISTORY_DELETE_TEXT = "Remove this workout? It comes out of your rating, points and level, streak, calories, achievements, Daily completion and leaderboards. This can't be undone.";
const FILTERS = /** @type {const} */ (['date', 'mode', 'input', 'grade']);
// A cover may be a menu image or a borrowed GPU cover (as Playlist Complete rows): compare what it shows.
const artwork = row => row?.cover?.coverTexture ?? row?.cover ?? null;
const NOTICE = { loading: ['Loading your workouts…', ''], empty: ['No workouts yet', 'Finished workouts show up here.'],
  unavailable: ['Workout history is not available yet', 'Your workouts are still saved. This page opens once the service is ready.'],
  error: ['Could not load your workouts', 'Check your connection and try again.'] };

/** Red trash can: lid, handle and a ribbed bin, centred on cx/cy. */
function trashGlyph(g, cx, cy, u, ink) {
  g.save(); g.strokeStyle = ink; g.lineWidth = Math.max(2, u * .16); g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(cx - u * .9, cy - u * .62); g.lineTo(cx + u * .9, cy - u * .62); g.stroke();
  g.beginPath(); g.moveTo(cx - u * .3, cy - u * .62); g.lineTo(cx - u * .3, cy - u * .9); g.lineTo(cx + u * .3, cy - u * .9); g.lineTo(cx + u * .3, cy - u * .62); g.stroke();
  g.beginPath(); g.moveTo(cx - u * .68, cy - u * .4); g.lineTo(cx - u * .52, cy + u * .95); g.lineTo(cx + u * .52, cy + u * .95); g.lineTo(cx + u * .68, cy - u * .4); g.closePath(); g.stroke();
  for (const dx of [-.22, .22]) { g.beginPath(); g.moveTo(cx + dx * u, cy - u * .12); g.lineTo(cx + dx * u, cy + u * .66); g.stroke(); }
  g.restore();
}

/**
 * @param {{kit:object,menu?:object}} context
 * @param {{model:import('./workout-history-contracts.js').HistoryModel,actions:import('./workout-history-contracts.js').HistoryActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createWorkoutHistoryScreen({ kit, menu = kit.menu }, { model, actions }) {
  let snapshot = model, current, removed = false, revealed = false, revealOptions;
  let offset = 0, requestedAt = -1, stopInput = null, epoch = 0;
  const expanded = new Set(), ctx = { kit, menu };
  let measureCanvas;
  const measure = () => measureCanvas ??= document.createElement('canvas').getContext('2d');
  const width = (value, size, weight = 700) => { const g = measure(); g.font = `${weight} ${size}px ${FONT}`; return g.measureText(String(value)).width; };
  function endInput() { epoch++; const end = stopInput; stopInput = null; end?.(); }
  function startInput(p, input) {
    if (removed || snapshot.queryDisabled || snapshot.disabled || !actions.requestQuery) return;
    if (stopInput && snapshot.typing) return; // A press on the open field only moves its caret.
    endInput(); const start = epoch;
    const end = actions.requestQuery(snapshot.query, p, input);
    if (typeof end === 'function') { if (removed || epoch !== start) end(); else stopInput = end; }
  }

  function build(s) {
    const before = new Set(kit.items), m = kit.metrics, L = kit.layout, vr = m.id === 'vr', mobile = m.id === 'mobile';
    const phone = Boolean(m.phonePortrait), { BODY, TEXT_MIN, H2, H3, TARGET_MIN, TARGET_GAP: gap } = m;
    const PAD = 24, fold = mobile || vr; // Phone and VR fold each run's songs behind a tap.
    const frame = mobile ? { ...L.centre, bottom: phone ? L.bottom - L.inset : L.centre.bottom } : L.columns([1520])[0];
    const inner = frame.w - PAD * 2, left = frame.x - inner / 2, top = frame.top, bottom = frame.bottom;
    const motions = new Set(), moving = new Set(), hoverCards = new Set(), gates = [], bindings = [];
    let dead = false, popup = null, motion = null, lastHoverAt = null;
    const busy = () => Boolean(s.disabled);
    /** dim: a button the gate turns off (busy, or its own off()) draws dimmed; a row stays bright (vp4w). */
    const gate = (it, off, dim = false) => { gates.push({ it, off, dim }); return it; };
    const bind = (it, values) => { bindings.push({ it, values, last: values() }); return it; };
    function applyGates() {
      for (const { it, off, dim } of gates) {
        const unavailable = busy() || off();
        if (unavailable) disableTarget(menu, it, true); else if (!it.scrollViewports) disableTarget(menu, it, false);
        // m7t8: a scrolled part's disabled hit region must not dim it (as movingPart does); without this the
        // rows a gate disables after placement (song rows, older runs) drew at 45% while edge rows stayed bright.
        // vp4w: a button that is really unavailable (Open or the trash during a delete) keeps the kit's dimming.
        if (it.scrollViewports) it.fade = (it.disabled && !(dim && unavailable) ? 1 / 0.45 : 1) * (it.baseFade ?? 1);
      }
    }
    const guard = (fn, off = () => false) => (p, input) => { if (!dead && !removed && !p.disabled && !busy() && !off()) fn(p, input); };
    const panel = part(kit, 'history-panel', frame.x, (top + bottom) / 2, frame.w, bottom - top, g => {
      text(g, 'Workout history', PAD, PAD + TARGET_MIN / 2 + H2 * .36, { size: width('Workout history', H2) <= inner - 200 ? H2 : H3, max: inner - (actions.back ? 160 : 0) });
    }, undefined, { v2Centre: true, frontFacing: vr });
    function button(name, label, x, y, w, select, off, { danger = false, icon = null, order } = {}) {
      const it = kit.add({ kind: 'plate', noMat: true, name, label, x, y, w: Math.max(TARGET_MIN, w), h: TARGET_MIN, depth: 1.68, paintOnShow: true, ...(order === undefined ? {} : { order }),
        onSelect: guard(select, off), draw: (g, W, H) => {
          rr(g, 0, 0, W, H, 16); g.fillStyle = danger ? palette.error : palette.rowFill; g.fill();
          if (icon) icon(g, W / 2, H / 2, TEXT_MIN * .72, palette.panelFill);
          else text(g, label, W / 2, H / 2 + TEXT_MIN * .36, { size: TEXT_MIN, align: 'center', max: W - 16 });
        } });
      it.panel = panel; return gate(it, off, true);
    }
    // ---- Title row, search field and filter menus ----
    let y = top + PAD + TARGET_MIN / 2;
    if (actions.back) button('history-back', 'Back', left + inner - 70, y, 140, (p, input) => actions.back(p, input), () => false).redraw();
    y += TARGET_MIN + gap;
    // Desktop/VR keep search and filters fixed above the list; mobile scrolls them with it.
    const header = [], headTop = y;
    const field = kit.add({ kind: 'plate', noMat: true, name: 'history-search', x: frame.x, y, w: inner, h: TARGET_MIN, depth: 1.69,
      onSelect: guard(startInput, () => s.queryDisabled || !actions.requestQuery),
      draw: (g, W, H, it) => paintTextField(g, W, H, it, { value: s.query, placeholder: 'Playlist or song', focused: Boolean(s.typing), icon: 'search', size: Math.max(TEXT_MIN, Math.min(32, BODY)), metrics: m }) });
    field.panel = panel; gate(field, () => s.queryDisabled || !actions.requestQuery);
    bind(field, () => [s.query, s.typing]);
    hoverTip(kit, field, 'Search your workouts', { width: 360, height: TARGET_MIN });
    header.push({ h: TARGET_MIN, parts: [{ it: field, dx: 0, dy: TARGET_MIN / 2 }] });
    y += TARGET_MIN / 2 + gap;
    const perRow = mobile ? 2 : 4, cellW = (inner - gap * (perRow - 1)) / perRow;
    FILTERS.forEach((key, i) => {
      const cx = left + (i % perRow) * (cellW + gap) + cellW / 2, cy = y + TARGET_MIN / 2 + Math.floor(i / perRow) * (TARGET_MIN + gap);
      const read = () => s.filters[key], off = () => read().disabled || !actions.selectFilter;
      const it = kit.add({ kind: 'plate', noMat: true, name: `history-filter-${key}`, x: cx, y: cy, w: cellW, h: TARGET_MIN, depth: 1.69,
        onSelect: guard((p, input) => {
          if (popup?.isOpen()) { popup.close(); return; }
          const options = read().options, h = PAD * 2 + options.length * TARGET_MIN + (options.length - 1) * gap;
          const py = Math.max(top + h / 2, Math.min(p.y + TARGET_MIN / 2 + gap + h / 2, L.bottom - L.inset - h / 2));
          popup = modalPopup(ctx, { name: `history-filter-${key}-menu`, x: frame.x, y: py, w: Math.min(inner, 520), frontFacing: vr,
            rows: options.map(o => ({ key: o.id, label: o.label, disabled: o.disabled })), selected: options.find(o => o.selected)?.id,
            labelSize: BODY, keepTargets: [p.id], onSelect: (id, row, how) => actions.selectFilter?.(key, id, row, how), onClose: () => { popup = null; } });
        }, off),
        draw: (g, W, H) => {
          const f = read(), lineH = TEXT_MIN * 1.15, y0 = (H - lineH * 2) / 2;
          rr(g, 1, 1, W - 2, H - 2, 16); g.fillStyle = palette.rowFill; g.fill();
          text(g, f.label, 16, y0 + TEXT_MIN * .95, { size: TEXT_MIN, weight: 400, color: palette.mutedText, max: W - 48 });
          fitText(g, f.value, 16, y0 + lineH + TEXT_MIN * .95, { size: TEXT_MIN, max: W - 48, color: palette.text });
          const u = TEXT_MIN * .4; g.save(); g.translate(W - 22, H / 2); g.rotate(Math.PI / 2); glyph(g, 'next', 0, 0, u, palette.text); g.restore();
        } });
      it.panel = panel; gate(it, off); bind(it, () => [read().label, read().value, read().disabled]);
      if (i % perRow === 0) header.push({ h: TARGET_MIN, parts: [] });
      header.at(-1).parts.push({ it, dx: cx - frame.x, dy: TARGET_MIN / 2 });
    });
    y += Math.ceil(FILTERS.length / perRow) * (TARGET_MIN + gap);
    if (mobile) y = headTop;
    // ---- List ----
    const view = { x: left, y, w: inner, h: Math.max(TARGET_MIN, bottom - PAD - y) };
    const notice = !s.rows.length;
    const ring = Math.round(Math.max(TARGET_MIN * 1.45, BODY * 3.4)), P = gap, lineH = Math.round(TEXT_MIN * 1.8);
    const openW = Math.max(TARGET_MIN, width('Open', TEXT_MIN) + 40), actionsW = openW + gap + TARGET_MIN;
    const strip = mobile; // Phone: Open and the trash can sit on a strip below the row's facts.
    const items = mobile ? header : [];
    if (notice) {
      const [title, detail] = NOTICE[s.status === 'ready' ? 'empty' : s.status] ?? NOTICE.error;
      const retry = s.status === 'error' && actions.retry;
      const noticeH = 220;
      const it = kit.add({ kind: 'plate', noMat: true, name: 'history-notice', x: frame.x, y: view.y + noticeH / 2, w: inner, h: noticeH, depth: 1.7,
        draw: (g, W, H) => {
          text(g, s.title ?? title, W / 2, H * .36, { size: H3, align: 'center', max: W - 32 });
          text(g, s.detail ?? detail, W / 2, H * .36 + H3 + 8, { size: TEXT_MIN, weight: 400, align: 'center', color: palette.mutedText, max: W - 32 });
        } });
      it.panel = panel;
      const parts = [{ it, dx: 0, dy: noticeH / 2 }];
      if (retry) parts.push({ it: button('history-retry', 'Retry', 0, 0, 200, (p, input) => actions.retry(p, input), () => !actions.retry), dx: 0, dy: noticeH + gap + TARGET_MIN / 2 });
      items.push({ h: noticeH + (retry ? gap + TARGET_MIN : 0), parts });
    }
    s.rows.forEach((row, index) => {
      const playlist = row.kind === 'playlist', open = fold && expanded.has(row.id);
      const songs = playlist && (!fold || open) ? row.songs : [];
      // Phone: mode and input take their own line, so the cover and ring leave the facts their width.
      const how = [row.modeLabel, row.inputLabel].filter(Boolean).join(' · ');
      const facts = [row.dateLabel, row.timeLabel, row.caloriesLabel, ...(strip ? [] : [how])].filter(Boolean).join(' · ');
      const more = playlist && fold && row.songs.length ? `${open ? 'Hide' : 'Show'} ${row.songs.length} ${row.songs.length === 1 ? 'song' : 'songs'}` : null;
      const lines = 1 + (facts ? 1 : 0) + (strip && how ? 1 : 0) + (more && !strip ? 1 : 0) + (strip ? 1 : 0), blockH = BODY * 1.2 + (lines - 1) * TEXT_MIN * 1.35;
      const headH = playlist ? Math.max(ring, blockH) + P * 2 : Math.max(TARGET_MIN, BODY * 1.3 + TEXT_MIN * 1.4, blockH) + P * 2;
      const stripH = strip ? TARGET_MIN + P : 0, songsH = songs.length ? songs.length * lineH + P : 0;
      const h = headH + stripH + songsH;
      // The cover (Playlist Complete's row thumbnail) sits left of the award ring or grade badge.
      // Phone keeps it small (it is not a target) so the title keeps most of the narrow row.
      const cs = Math.round(Math.min(headH - P * 2, strip ? TARGET_MIN * .8 : ring)), lead = P + cs + P;
      const badge = playlist ? ring : Math.round(TARGET_MIN * .8), textX = lead + badge + P;
      const right = strip ? P : actionsW + P * 2;
      // Phone: points join the text block (no right column), so the facts keep their width.
      const pointsW = strip ? 0 : Math.max(BODY * 4.5, width(row.pointsLabel ?? '—', BODY) + 8);
      // Pointer and ray hit testing take the first registered target that contains the point, and the
      // row (fold / hover card) covers its own buttons: register Open and the trash can first, draw them over the row.
      // Open (Preview) left of the red trash can; desktop/VR at the right of the facts, phone on the strip.
      const ay = strip ? headH + TARGET_MIN / 2 : headH / 2, trashX = inner / 2 - P - TARGET_MIN / 2, openX = trashX - TARGET_MIN / 2 - gap - openW / 2;
      const buttons = [];
      if (row.openable && actions.openPlaylist) buttons.push({ dx: openX, dy: ay, it: button(`history-open-${index}`, 'Open', 0, 0, openW,
        (p, input) => actions.openPlaylist?.(row.id, p, input), () => !actions.openPlaylist, { order: 152 }) });
      const trash = button(`history-delete-${index}`, 'Remove workout', 0, 0, TARGET_MIN, p => {
        if (popup?.isOpen()) popup.close();
        popup = modalPopup(ctx, { name: 'history-confirm', x: frame.x, y: (top + bottom) / 2, w: Math.min(inner, phone ? inner : 640), frontFacing: vr,
          message: HISTORY_DELETE_TEXT, labelSize: BODY, keepTargets: [], columns: 2,
          rows: [{ key: 'cancel', label: 'Cancel' }, { key: 'remove', label: 'Remove', danger: true }],
          onSelect: key => { if (key === 'remove' && !dead && !removed) actions.deleteRun?.(row.id); }, onClose: () => { popup = null; } });
      }, () => Boolean(row.deleteDisabled) || !actions.deleteRun, { danger: true, icon: trashGlyph, order: 152 });
      hoverTip(kit, trash, 'Remove workout', { width: 260, height: TARGET_MIN });
      buttons.push({ dx: trashX, dy: ay, it: trash });
      const it = kit.add({ kind: 'plate', noMat: true, name: `history-row-${index}`, x: frame.x, y: view.y + h / 2, w: inner, h, depth: 1.72, paintOnShow: true,
        onSelect: guard(() => { if (playlist && fold && row.songs.length) { expanded.has(row.id) ? expanded.delete(row.id) : expanded.add(row.id); install(snapshot); } }),
        draw: (g, W) => {
          rr(g, 0, 0, W, h, 16); g.fillStyle = palette.rowFill; g.fill();
          if (row.feverKept && playlist) { g.save(); g.lineWidth = 3; g.strokeStyle = palette.highlight; rr(g, 1.5, 1.5, W - 3, h - 3, 15); g.stroke(); g.restore(); }
          const grade = row.grade ?? '—';
          coverRect(g, (s.rows[index] ?? row).cover ?? null, P, (headH - cs) / 2, cs, cs, 12);
          if (playlist) {
            g.save(); g.translate(lead, (headH - ring) / 2);
            drawPlaylistAward(g, ring, ring, Number.isFinite(row.accuracy) ? turn(row.accuracy) : null, row.feverKept === true, 0, grade);
            g.restore();
          } else {
            g.beginPath(); g.arc(lead + badge / 2, headH / 2, badge / 2 - 3, 0, Math.PI * 2); g.lineWidth = 3; g.strokeStyle = palette.progressTrack; g.stroke();
            text(g, grade, lead + badge / 2, headH / 2 + TEXT_MIN * .4, { size: TEXT_MIN * 1.1, align: 'center', color: palette.highlightText, max: badge - 8 });
          }
          const room = W - textX - right - pointsW - (strip ? 0 : P);
          let ty = (headH - blockH) / 2 + BODY * .95;
          fitText(g, row.title, textX, ty, { size: BODY, max: room, color: palette.text });
          ty += BODY * .25 + TEXT_MIN * 1.1;
          if (facts) { text(g, facts, textX, ty, { size: TEXT_MIN, weight: 400, color: palette.mutedText, max: room }); ty += TEXT_MIN * 1.35; }
          if (strip && how) { text(g, how, textX, ty, { size: TEXT_MIN, weight: 400, color: palette.mutedText, max: room }); ty += TEXT_MIN * 1.35; }
          if (more && !strip) text(g, more, textX, ty, { size: TEXT_MIN, color: palette.highlightText ?? palette.highlight, max: room });
          if (strip) text(g, `${row.pointsLabel ?? '—'} points`, textX, ty, { size: TEXT_MIN, max: room, score: true });
          else {
            const px = W - right - P;
            text(g, row.pointsLabel ?? '—', px, headH / 2, { size: BODY, align: 'right', max: pointsW, score: true });
            text(g, 'points', px, headH / 2 + TEXT_MIN * 1.2, { size: TEXT_MIN, weight: 400, align: 'right', color: palette.mutedText, max: pointsW });
          }
          if (strip && more) text(g, more, P, headH + TARGET_MIN / 2 + TEXT_MIN * .36, { size: TEXT_MIN, color: palette.highlightText ?? palette.highlight, max: W - actionsW - P * 3 });
          if (!songs.length) return;
          const sy = headH + stripH;
          g.fillStyle = palette.divider; g.fillRect(P, sy, W - P * 2, 1.5);
          const sx = fold ? P : textX, gradeW = TEXT_MIN * 2.2, songPoints = Math.max(TEXT_MIN * 5, BODY * 3.5);
          songs.forEach((song, i) => {
            const ly = sy + P / 2 + i * lineH + lineH / 2 + TEXT_MIN * .36, max = W - sx - P - gradeW - songPoints - gap;
            const name = `${i + 1}. ${song.title}`, by = song.artist ? ` · ${song.artist}` : '';
            const nameW = Math.min(width(name, TEXT_MIN), max);
            text(g, name, sx, ly, { size: TEXT_MIN, max });
            if (by && nameW < max - TEXT_MIN * 2) text(g, by, sx + nameW, ly, { size: TEXT_MIN, weight: 400, color: palette.mutedText, max: max - nameW });
            // jc61: grades share one fixed column, centred, so S and A+ line up down the list.
            text(g, song.grade ?? '—', W - P - songPoints - gap - gradeW / 2, ly, { size: TEXT_MIN, align: 'center', color: palette.highlightText, max: gradeW });
            text(g, song.pointsLabel ?? '—', W - P, ly, { size: TEXT_MIN, align: 'right', weight: 400, max: songPoints, score: true });
          });
        } });
      // A row is a target to fold its songs (phone/VR) or to show its playlist hover card.
      // A late cover repaints only its row (the shape leaves covers out).
      bind(it, () => [artwork(s.rows[index])]);
      it.panel = panel; it.historyRowId = row.id; gate(it, () => !((playlist && fold && row.songs.length) || (playlist && row.hover)));
      if (playlist && row.hover) { it.readPlaylist = () => ({ name: row.title, hover: row.hover }); it.hoverPanel = panel; hoverCards.add(it); }
      buttons.unshift({ it, dx: 0, dy: h / 2 });
      items.push({ h, parts: buttons });
    });
    // A failed next page keeps its cursor: one full-width Retry asks for it again.
    if (s.rows.length && s.paging?.failed && !s.paging.loading) {
      const it = button('history-more-retry', "Couldn't load more · Retry", 0, 0, inner, () => actions.loadMore?.(), () => !actions.loadMore);
      items.push({ h: TARGET_MIN, parts: [{ it, dx: 0, dy: TARGET_MIN / 2 }] });
    }
    if (s.rows.length && s.paging?.loading) {
      const it = kit.add({ kind: 'plate', noMat: true, name: 'history-more', x: frame.x, y: view.y, w: inner, h: lineH * 2, depth: 1.72, paintOnShow: true,
        draw: (g, W, H) => text(g, 'Loading more…', W / 2, H / 2 + TEXT_MIN * .36, { size: TEXT_MIN, weight: 400, align: 'center', color: palette.mutedText, max: W }) });
      items.push({ h: lineH * 2, parts: [{ it, dx: 0, dy: lineH }] });
    }
    const tops = []; let total = 0;
    for (const item of items) { if (tops.length) total += gap; tops.push(total); total += item.h; }
    const scroll = total > view.h + .5;
    if (scroll && !phone) view.h -= TARGET_MIN + gap;
    const limit = Math.max(0, total - view.h);
    const places = items.map(({ parts }) => parts.map(b => { b.it.scrollViewports = [view]; return movingPart(ctx, b.it, view, moving); }));
    let position = 0;
    function place(value, moved) {
      position = value;
      items.forEach((item, i) => {
        const y0 = view.y + tops[i] - value;
        item.parts.forEach((b, k) => places[i][k](frame.x + b.dx, y0 + b.dy, moved));
      });
      applyGates();
    }
    if (items.length) {
      motion = scrollMotion(menu, Math.min(offset, limit), limit, n => { offset = n; }, place, motions, panel,
        { axis: 'y', viewports: [view], pixelsPerUnit: 1, owner: panel, depth: 1.72 });
      if (scroll && !phone) {
        const ay = view.y + view.h + gap + TARGET_MIN / 2, step = Math.max(lineH, view.h - lineH * 2);
        motion.arrows = [chevron(ctx, 'history-up', frame.x - 55, ay, 'up', false, () => motion.move(-step)),
          chevron(ctx, 'history-down', frame.x + 55, ay, 'down', false, () => motion.move(step))];
        for (const arrow of motion.arrows) { arrow.panel = panel; moving.add(arrow); }
      }
      motion.reset(Math.min(offset, limit));
    }
    const hover = hoverCards.size ? createPlaylistHover({ kit, menu, hoverCards }) : null;
    // Infinite scroll: ask for the next cursor page once per page, near the end or when it all fits.
    const tick = () => {
      if (dead) return;
      const now = performance.now();
      hover?.tick(lastHoverAt === null ? 0 : (now - lastHoverAt) / 1000); lastHoverAt = now;
      const page = s.paging;
      if (!removed && !busy() && page?.canNext && !page.loading && !page.failed && actions.loadMore && s.rows.length > requestedAt && position >= limit - view.h * .75) {
        requestedAt = s.rows.length; actions.loadMore();
      }
    };
    menu.app.on('update', tick);
    const stopTick = attachScrollTicker(menu, motions, moving);
    applyGates();
    const owned = [...kit.items].filter(it => !before.has(it) && !it.keep);
    return { parts: owned,
      update(next) {
        s = next;
        for (const b of bindings) { const values = b.values(); if (values.some((v, i) => v !== b.last[i])) { b.last = values; b.it.redraw(); } }
        applyGates();
        if (motion) motion.paint();
      },
      reveal(options) { if (!dead) kit.reveal(owned, options); },
      remove() {
        if (dead) return; dead = true; popup?.close(); menu.app.off('update', tick); stopTick(); hover?.remove();
        for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
        motions.clear(); moving.clear(); hoverCards.clear();
      } };
  }
  // Typing and filter labels repaint in place; any change to rows, status or frame rebuilds.
  const shape = v => JSON.stringify([kit.metrics.id, kit.layout.width, kit.layout.height, v.status, v.title, v.detail, Boolean(v.paging?.loading && v.rows.length), Boolean(v.paging?.failed),
    FILTERS.map(key => v.filters[key].options.map(o => [o.id, o.label, o.selected, o.disabled])),
    v.rows.map(({ hover, cover, ...row }) => row), [...expanded]]);
  let built;
  function install(next) {
    const candidate = build(next), prior = current;
    current = candidate; built = shape(next); snapshot = next;
    prior?.remove();
    if (revealed) candidate.reveal({ ...revealOptions, delay: 0, stagger: 0 });
  }
  install(model);
  return {
    get parts() { return current.parts; },
    reveal(options) { if (!removed) { revealed = true; revealOptions = options; current.reveal(options); } },
    update(next) {
      if (removed) return;
      // A new search or filter passes through a non-ready state and starts at the top. A removed row
      // keeps the scroll position; the next page may be asked for again once the list is shorter.
      if (next.status !== 'ready') { offset = 0; requestedAt = -1; }
      else if (next.rows.length < snapshot.rows.length) requestedAt = Math.min(requestedAt, next.rows.length - 1);
      for (const id of [...expanded]) if (!next.rows.some(row => row.id === id)) expanded.delete(id);
      if (shape(next) !== built) install(next);
      else { snapshot = next; current.update(next); }
    },
    remove() { if (!removed) { removed = true; endInput(); current.remove(); } },
  };
}
