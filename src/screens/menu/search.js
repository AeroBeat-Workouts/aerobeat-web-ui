// @ts-check
// Shared native Search BODY. Query, providers, account policy and routes are host-owned.
import { FONT, T, rr, glyph, coverRect, wrapLines, palette, fillPanel, hoverTip,
  panelSwitcher, NARROW, text, part, homeV2Chevron, disableTarget,
  movingPart, scrollMotion, attachScrollTicker, strokeWidth } from '../../menu-kit/index.js';

const FILTERS = [['genre', 'Genre', 'genre'], ['artist', 'Artist', 'artist'],
  ['creator', 'Creator', 'creator'], ['tag', 'Tag', 'tag'], ['time', 'Time', 'time'], ['source', 'Provider', 'cloud']];
const PANELS = [{ key: 'filters', label: 'Filters' }, { key: 'results', label: 'Results' }, { key: 'detail', label: 'Playlist' }];
const twoLines = (h, title, detail = title) => {
  const top = (h - title * 1.05 - detail * 1.25) / 2;
  return [top + title * 0.85, top + title * 1.05 + detail * 0.95];
};
function clampLines(g, value, width, size, count) {
  const lines = wrapLines(g, value, width, { size, weight: 400 });
  if (lines.length <= count) return lines;
  const out = lines.slice(0, count), last = out[count - 1].split(' ');
  g.save(); g.font = `400 ${size}px ${FONT}`;
  while (last.length > 1 && g.measureText(last.join(' ') + '…').width > width) last.pop();
  out[count - 1] = last.join(' ').replace(/[\s,.;:·–-]+$/, '') + '…'; g.restore(); return out;
}

/**
 * @param {{kit:object,menu?:object}} context The host's existing kit/runtime.
 * @param {{model:import('./search-contracts.js').SearchModel,actions:import('./search-contracts.js').SearchActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createSearchScreen({ kit, menu = kit.menu }, { model, actions }) {
  let removed = false, revealed = false, revealOptions, current, inputCleanup = null, inputEpoch = 0;
  // Text entry belongs to this screen, not a transient results/detail body.
  function stopInput() { inputEpoch++; const cleanup = inputCleanup; inputCleanup = null; cleanup?.(); }
  const ui = { panel: model.initialPanel ?? 'results', filter: model.initialFilter ?? 'genre', offsets: { filters: 0, results: 0, songs: 0 } };
  function install(next) {
    const saved = { ...ui, offsets: { ...ui.offsets } }; let candidate;
    const priorSnapshot = current?.snapshot();
    if (priorSnapshot && (next.query !== priorSnapshot.query || next.paging?.id !== priorSnapshot.paging?.id)) ui.offsets.results = 0;
    if (priorSnapshot && next.detail?.id !== priorSnapshot.detail?.id) ui.offsets.songs = 0;
    try { candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); Object.assign(ui, saved); throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function switchPanel(panel) {
    if (removed || ui.panel === panel) return;
    const prior = ui.panel; ui.panel = panel;
    try { install(current.snapshot()); } catch (error) { ui.panel = prior; throw error; }
    if (prior === 'filters') stopInput();
  }
  function buildBody(initial) {
    let snapshot = initial, dead = false, stopTicker = null, popup = null;
    const before = new Set(kit.items), owned = [], motions = new Set(), movers = new Set(), bindings = [], lists = [];
    const m = kit.metrics, L = kit.layout, narrow = m.id === 'mobile';
    const { TEXT_MIN, BODY, H2, H3, TARGET_MIN: HIT, TARGET_GAP: GAP, ICON } = m;
    const PAD = 24, PITCH = HIT + GAP, TOP = L.centre.top + (narrow ? NARROW.sectionH + PAD : 0);
    const BOTTOM = L.centre.bottom, ROW0 = TOP + PAD, ctx = { kit, menu, ctx: menu.context }, mid = top => top + HIT / 2;
    const stroke = n => strokeWidth(n, m), titleSize = Math.max(TEXT_MIN, 30);
    const fit = (g, value, max, size, weight = 700) => {
      g.save(); g.font = `${weight} ${size}px ${FONT}`; let s = String(value);
      if (g.measureText(s).width > max) {
        while (s.length > 1 && g.measureText(s + '…').width > max) s = s.slice(0, -1);
        s = s.trimEnd() + '…';
      }
      g.restore(); return s;
    };
    const selected = () => snapshot.detail;
    const inactive = () => Boolean(snapshot.disabled);
    function invoke(fn, ...args) { if (!dead && !removed) return fn?.(...args); }
    function capture() { for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it); }
    function bind(it, values, disabled) {
      const b = { it, values, disabled, previous: values() }; bindings.push(b);
      if (disabled) disableTarget(menu, it, Boolean(disabled())); return it;
    }
    const panel = (name, x, w, draw) => part(kit, name, x, (TOP + BOTTOM) / 2, w, BOTTOM - TOP, draw);
    const plate = (name, x, y, w, h, draw, onSelect, extra = {}) => part(kit, name, x, y, w, h, draw,
      onSelect ? (p, input) => { if (!dead && !removed && !p.disabled) onSelect(p, input); } : undefined,
      { kind: 'plate', noMat: true, depth: 1.7, ...extra });
    function startInput(p, input) {
      if (!actions.requestQuery || inactive() || snapshot.queryDisabled || (menu.xr.active && snapshot.typing)) return;
      stopInput(); const epoch = inputEpoch;
      const cleanup = invoke(actions.requestQuery, snapshot.query, p, input);
      // requestQuery may synchronously publish a new results/detail topology.
      // A replaced body is not a cancelled request; only screen/request exit is.
      if (typeof cleanup === 'function') { if (removed || epoch !== inputEpoch) cleanup(); else inputCleanup = cleanup; }
    }
    // All lists share the existing kit crop/fade/tween and own their registrations.
    function list(name, owner, x, width, top, rowH, records, paintRow, onSelect, disabled, values, extraBusy = () => false) {
      const pitch = rowH + GAP, room = BOTTOM - PAD - top, count = records().length;
      const fits = count * pitch - GAP + (name === 'results' && snapshot.paging ? PITCH : 0) <= room + 0.5;
      const visible = Math.max(1, fits ? count : Math.floor((room - GAP - HIT + GAP + 0.5) / pitch));
      const viewport = { x: x - width / 2, y: top, w: width, h: visible * pitch - GAP };
      const places = [], rows = [];
      const motion = scrollMotion(menu, Math.min(ui.offsets[name], Math.max(0, count - visible)), Math.max(0, count - visible), n => { ui.offsets[name] = n; },
        (value, busy) => places.forEach((place, i) => {
          const row = rows[i], item = records()[i];
          place(x, top + rowH / 2 + (i - value) * pitch, busy || extraBusy(), !item || (name === 'results' && menu.xr.active && snapshot.typing));
          if (inactive() || disabled(item)) disableTarget(menu, row, true);
          if (popup) disableTarget(menu, row, true);
        }), motions, owner, { axis: 'y', viewports: () => popup || (name === 'results' && menu.xr.active && snapshot.typing) ? [] : [viewport], pixelsPerUnit: pitch, owner, depth: 1.7 });
      const rawPaint = motion.paint;
      motion.paint = () => {
        rawPaint();
        for (const a of motion.arrows) {
          a.hidden = motion.limit() <= 0 || (name === 'results' && menu.xr.active && snapshot.typing);
          if (a.hidden || inactive() || extraBusy() || popup) disableTarget(menu, a, true);
        }
      };
      for (let i = 0; i < count; i++) {
        const row = bind(plate(`search-${name === 'filters' ? 'radio' : name === 'results' ? 'result' : 'song'}-${i}`, x, top + rowH / 2 + i * pitch, width, rowH,
          (g, W, H) => paintRow(g, W, H, records()[i]), onSelect ? (p, input) => { const item = records()[i]; if (item && !disabled(item)) onSelect(item, p, input); } : undefined),
        () => values(records()[i]));
        row.scrollViewports = [viewport]; row.scrollList = name;
        rows.push(row); places.push(movingPart(ctx, row, viewport, movers));
      }
      const y = narrow ? BOTTOM - PAD - HIT / 2 : top + viewport.h + GAP + HIT / 2, dx = Math.max(55, (HIT + GAP) / 2);
      motion.arrows = [homeV2Chevron(ctx, `search-${name === 'filters' ? 'filter' : name}-up`, x - dx, y, 'up', false, () => { if (!dead && !popup && !inactive() && !extraBusy()) motion.move(-1); }),
        homeV2Chevron(ctx, `search-${name === 'filters' ? 'filter' : name}-down`, x + dx, y, 'down', false, () => { if (!dead && !popup && !inactive() && !extraBusy()) motion.move(1); })];
      motion.scrollName = name; lists.push(motion); motion.paint(); return { rows, arrowY: y };
    }
    function filters(x, width) {
      const inner = width - PAD * 2, left = x - inner / 2, n = FILTERS.length;
      const perRow = n * HIT + (n - 1) * GAP <= inner + 0.5 ? n : Math.ceil(n / 2);
      const tabsTop = ROW0 + PITCH, listTop = tabsTop + Math.ceil(n / perRow) * PITCH;
      const owner = panel('search-filters', x, width, (g, W) => { g.fillStyle = palette.divider; g.fillRect(PAD, listTop - TOP - GAP / 2 - 0.75, W - PAD * 2, 1.5); });
      const field = bind(plate('search-field', x, mid(ROW0), inner, HIT, (g, W, H) => {
        const focused = snapshot.typing, q = snapshot.query, size = Math.max(32, TEXT_MIN);
        rr(g, 1, 1, W - 2, H - 2, 18); g.fillStyle = palette.rowFill; g.fill();
        g.strokeStyle = focused ? palette.highlight : palette.mutedText; g.lineWidth = stroke(2); g.stroke();
        glyph(g, 'search', 32, H / 2, 11, palette.mutedText);
        const shown = q ? fit(g, q, W - 84, size) : 'Playlists or songs';
        const w = text(g, shown, 60, H / 2 + size * 0.36, { size, weight: q ? 700 : 400, color: q ? palette.text : palette.mutedText, max: W - 80 });
        if (focused) { g.fillStyle = palette.highlight; g.fillRect(60 + (q ? w : 0) + 2, H / 2 - 16, 2, 32); }
      }, startInput, { depth: 1.69 }), () => [snapshot.query, snapshot.typing], () => inactive() || snapshot.queryDisabled || !actions.requestQuery);
      hoverTip(kit, field, 'Search playlists and songs', { width: 360, height: HIT });
      const step = perRow > 1 ? (inner - HIT) / (perRow - 1) : 0;
      FILTERS.forEach(([key, label, icon], i) => {
        const r = Math.floor(i / perRow), c = i % perRow, inRow = Math.min(perRow, n - r * perRow);
        const tx = inRow === perRow ? left + HIT / 2 + c * step : x + (c - (inRow - 1) / 2) * step;
        const tab = bind(plate(`search-tab-${key}`, tx, mid(tabsTop + r * PITCH), HIT, HIT, (g, W, H) => {
          const on = ui.filter === key; rr(g, 1, 1, W - 2, H - 2, 16);
          if (on) { g.fillStyle = palette.selectedFill; g.fill(); } else { g.strokeStyle = palette.divider; g.lineWidth = stroke(2); g.stroke(); }
          glyph(g, icon, W / 2, H / 2, ICON / 2, on ? palette.highlight : palette.text);
        }, () => {
          if (key === ui.filter) return;
          const prior = ui.filter, offset = ui.offsets.filters; ui.filter = key; ui.offsets.filters = 0;
          try { install(snapshot); } catch (error) { ui.filter = prior; ui.offsets.filters = offset; throw error; }
          stopInput();
        }, { depth: 1.69, filterTab: key, iconOnly: true }), () => [snapshot.filters[key].disabled], () => inactive() || snapshot.filters[key].disabled);
        hoverTip(kit, tab, label, { width: 220, height: HIT });
      });
      const records = () => snapshot.filters[ui.filter].options;
      const rows = list('filters', owner, x, inner, listTop, HIT, records, (g, W, H, item) => {
        const ink = item.selected ? palette.text : palette.disabled;
        rr(g, 1, 1, W - 2, H - 2, 18); g.strokeStyle = ink; g.lineWidth = stroke(2); g.stroke();
        g.beginPath(); g.arc(36, H / 2, 11, 0, Math.PI * 2); g.stroke();
        if (item.selected) { g.beginPath(); g.arc(36, H / 2, 5.5, 0, Math.PI * 2); g.fillStyle = palette.text; g.fill(); }
        text(g, fit(g, item.label, W - 80, titleSize), 64, H / 2 + 11, { size: titleSize, max: W - 80 });
      }, (item, p, input) => invoke(actions.selectFilter, ui.filter, item.id, p, input),
      item => !item || snapshot.filters[ui.filter].disabled || item.disabled || !actions.selectFilter,
      item => [item?.label, item?.selected, item?.disabled]);
      rows.rows.forEach((row, i) => hoverTip(kit, row, () => records()[i]?.tip ?? records()[i]?.label ?? '', { width: 360, height: HIT }));
    }
    function results(x, width) {
      const inner = width - PAD * 2, owner = panel('search-results', x, width);
      bind(plate('search-results-header', x, mid(ROW0), inner, HIT, (g, W, H) => {
        const [y1, y2] = twoLines(H, H2, TEXT_MIN); text(g, 'Results', 0, y1, { size: H2, max: W });
        text(g, snapshot.feed.summary, 0, y2, { size: TEXT_MIN, weight: 400, color: palette.mutedText, max: W });
      }), () => [snapshot.feed.summary]);
      const empty = bind(plate('search-results-empty', x, ROW0 + PITCH + 120, inner, 130, (g, W) => {
        const f = snapshot.feed, title = f.title ?? ({ ready: 'No workouts found', empty: 'No workouts found', loading: 'Searching…', error: 'Search unavailable', unavailable: 'Search unavailable' }[f.status]);
        text(g, title, W / 2, 50, { size: H3, align: 'center', max: W });
        text(g, f.detail ?? (f.status === 'ready' || f.status === 'empty' ? 'Try a different filter or search.' : ''), W / 2, 100, { size: TEXT_MIN, weight: 400, color: palette.mutedText, align: 'center', max: W });
      }), () => [snapshot.feed.status, snapshot.feed.title, snapshot.feed.detail]);
      // Paging uses the game's existing controls only when explicitly supplied.
      const records = () => snapshot.results;
      const rows = list('results', owner, x, inner, ROW0 + PITCH, 100, records, (g, W, H, item) => {
        rr(g, 0, 0, W, H, 16); g.fillStyle = palette.rowFill; g.fill();
        if (item.artwork) coverRect(g, item.artwork, 0, 0, H, H, 16);
        if (item.id === snapshot.selectedId) { rr(g, 1, 1, W - 2, H - 2, 16); g.strokeStyle = palette.text; g.lineWidth = stroke(2); g.stroke(); }
        const tx = H + 24, textW = W - tx - 20;
        text(g, fit(g, item.name, textW, titleSize), tx, 34, { size: titleSize, max: textW });
        text(g, fit(g, item.subtitle, textW, TEXT_MIN, 400), tx, 63, { size: TEXT_MIN, weight: 400, color: palette.mutedText, max: textW });
        const tw = text(g, item.summary, tx, 91, { size: TEXT_MIN, weight: 400, color: palette.mutedText, max: textW - 30 });
        if (item.providerLogo) g.drawImage(item.providerLogo, tx + tw + 8, 72, 22, 22);
      }, (item, p, input) => { invoke(actions.selectResult, item.id, p, input); if (narrow && !removed) switchPanel('detail'); },
      item => !item || item.disabled || !actions.selectResult || snapshot.feed.status === 'loading' || (menu.xr.active && snapshot.typing),
      item => [item?.name, item?.subtitle, item?.summary, item?.artwork, item?.providerLogo, item?.disabled, snapshot.selectedId],
      () => Boolean((menu.xr.active && snapshot.typing) || snapshot.feed.status === 'loading'));
      lists.push({ paint() { empty.hidden = records().length > 0 || Boolean(menu.xr.active && snapshot.typing); } });
      if (snapshot.paging) {
        // Leave scrolling's centred Up/Down pair intact; existing remote page actions
        // occupy its outer slots, as in the real host, without a second result engine.
        const y = rows.arrowY;
        for (const [key, delta] of [['prev', -1], ['next', 1]]) {
          const action = delta < 0 ? actions.previousPage : actions.nextPage;
          bind(plate(`search-page-${key}`, x + delta * (inner / 2 - 60), y, 120, HIT, (g, W, H) => {
            text(g, delta < 0 ? snapshot.paging.previousLabel ?? 'Previous' : snapshot.paging.nextLabel ?? 'Next', W / 2, H / 2 + TEXT_MIN * 0.36, { size: TEXT_MIN, align: 'center', max: W - 12 });
          }, (p, input) => invoke(action, snapshot.paging.id, p, input)),
          () => [snapshot.paging.previousLabel, snapshot.paging.nextLabel], () => inactive() || !action || (menu.xr.active && snapshot.typing) || snapshot.feed.status === 'loading' || !(delta < 0 ? snapshot.paging.canPrevious : snapshot.paging.canNext));
        }
      }
    }
    function detail(x, width) {
      const inner = width - PAD * 2, left = x - inner / 2, COVER = 110, coverTop = ROW0 + HIT + 12;
      const ctaTop = coverTop + COVER + 13, descTop = ctaTop + PITCH, songsTop = descTop + PITCH;
      const owner = bind(panel('search-detail', x, width, (g, W, H) => {
        const p = selected(); if (!p) { text(g, 'Choose a workout', W / 2, H / 2, { size: BODY, color: palette.mutedText, align: 'center', max: W - PAD * 2 }); return; }
        const nameW = W - PAD * 2 - PITCH; text(g, fit(g, p.name, nameW, BODY), PAD, PAD + HIT / 2 + 13, { size: BODY, max: nameW });
        const ct = coverTop - TOP; if (p.artwork) coverRect(g, p.artwork, PAD, ct, COVER, COVER, 16);
        const fx = PAD + COVER + 24, fw = W - fx - PAD;
        text(g, p.summary, fx, ct + 30, { size: TEXT_MIN, max: fw });
        text(g, fit(g, p.creator, fw, TEXT_MIN, 400), fx, ct + 66, { size: TEXT_MIN, weight: 400, color: palette.mutedText, max: fw });
        text(g, p.provider, fx, ct + 102, { size: TEXT_MIN, weight: 400, color: palette.mutedText, max: fw });
      }), () => { const p = selected(); return [p?.id, p?.name, p?.summary, p?.creator, p?.provider, p?.artwork]; });
      const bookmark = bind(plate('search-bookmark', left + inner - HIT / 2, mid(ROW0), HIT, HIT, (g, W, H) => {
        const saved = selected()?.bookmarked, cx = W / 2, cy = H / 2;
        g.beginPath(); g.moveTo(cx - 11, cy - 15); g.lineTo(cx + 11, cy - 15); g.lineTo(cx + 11, cy + 15); g.lineTo(cx, cy + 7); g.lineTo(cx - 11, cy + 15); g.closePath();
        g.lineJoin = 'round'; g.lineWidth = stroke(2.6); g.strokeStyle = saved ? palette.highlight : palette.text; g.stroke();
        if (saved) { g.fillStyle = palette.highlight; g.fill(); }
      }, (p, input) => invoke(actions.toggleBookmark, selected().id, p, input), { depth: 1.69 }),
      () => [selected()?.bookmarked], () => inactive() || !selected() || selected().bookmarkDisabled || !actions.toggleBookmark);
      hoverTip(kit, bookmark, () => selected()?.bookmarked ? 'Remove bookmark' : 'Bookmark', { width: 300, height: HIT });
      const workout = bind(plate('search-workout', x, mid(ctaTop), inner, HIT, (g, W, H) => {
        rr(g, 0, 0, W, H, H / 2); g.fillStyle = palette.cta; g.fill();
        T(g, 'Select', W / 2, H / 2 + BODY * 0.36, { size: BODY, color: palette.ctaText, align: 'center', max: W - 40 });
      }, (p, input) => invoke(actions.openResult, selected().id, p, input), { depth: 1.69 }),
      () => [selected()?.id], () => inactive() || !selected() || selected().selectDisabled || !actions.openResult);
      const desc = bind(plate('search-desc-more', x, mid(descTop), inner, HIT, (g, W) => {
        const p = selected(); if (!p) return;
        const lines = clampLines(g, p.description, W, TEXT_MIN, 2), [y1, y2] = twoLines(HIT, TEXT_MIN);
        text(g, lines[0] ?? '', 0, y1, { size: TEXT_MIN, weight: 400, max: W });
        if (lines[1]) text(g, lines[1], 0, y2, { size: TEXT_MIN, weight: 400, color: palette.mutedText, max: W });
      }, () => openPopup(), { depth: 1.69 }), () => [selected()?.description], () => inactive() || !selected());
      hoverTip(kit, desc, 'Read more', { width: 240, height: HIT });
      const records = () => selected()?.items ?? [];
      const rows = list('songs', owner, x, inner, songsTop, HIT, records, (g, W, H, s) => {
        const lenW = 64, max = narrow ? W : W - lenW - 12, size = Math.max(TEXT_MIN, Math.min(28, BODY)), [y1, y2] = twoLines(HIT, size, TEXT_MIN);
        text(g, fit(g, s.title, max, size), 0, y1, { size, max, color: s.selected ? palette.highlight : palette.text });
        const suffix = narrow && s.length ? ` · ${s.length}` : '';
        g.font = `400 ${TEXT_MIN}px ${FONT}`;
        const artist = fit(g, s.artist, max - g.measureText(suffix).width, TEXT_MIN, 400);
        text(g, artist + suffix, 0, y2, { size: TEXT_MIN, weight: 400, color: palette.mutedText, max });
        if (!narrow) text(g, s.length, W, y1, { size: TEXT_MIN, weight: 400, align: 'right', max: lenW });
      }, actions.selectDetailItem ? (item, p, input) => invoke(actions.selectDetailItem, selected().id, item.id, p, input) : undefined,
      item => !item || item.disabled, item => [item?.title, item?.artist, item?.length, item?.selected, item?.disabled]);
      rows.rows.forEach((row, i) => hoverTip(kit, row, () => { const s = records()[i]; return s ? `${s.title} · ${s.artist}` : ''; }, { width: 420 }));
      lists.push({ paint() { for (const p of [bookmark, workout, desc]) p.hidden = !selected(); } });
    }
    function closePopup() {
      if (!popup) return;
      const old = popup; popup = null;
      for (const t of old.muted) if (menu.hands.targets.includes(t)) t.disabled = false;
      for (const p of old.parts) { disableTarget(menu, p, true); kit.remove(p); }
      if (!dead) refresh();
    }
    function openPopup() {
      const p = selected(); if (!p || popup) return;
      stopInput(); const beforePopup = new Set(kit.items), muted = [];
      try {
        const W0 = Math.min(600, L.centre.w), H0 = BOTTOM - TOP, Y = (TOP + BOTTOM) / 2, M = 32;
        const pop = kit.add({ kind: 'panel', name: 'search-popup', x: 800, y: Y, w: W0, h: H0, depth: 1.35, overlay: true,
          draw(g, W, H) {
            fillPanel(g, W, H); text(g, fit(g, selected().name, W - M * 2, H2), M, M + 46, { size: H2, max: W - M * 2 });
            let size = BODY, lines = wrapLines(g, selected().description, W - M * 2, { size, weight: 400 });
            if (lines.length > 7) { size = Math.max(TEXT_MIN, 34); lines = wrapLines(g, selected().description, W - M * 2, { size, weight: 400 }); }
            const pitch = Math.round(size * 1.28);
            lines.slice(0, Math.floor((H - M * 2 - 46 - 24 - HIT - GAP) / pitch)).forEach((line, i) => text(g, line, M, M + 46 + 24 + pitch * (i + 0.8), { size, weight: 400, max: W - M * 2 }));
          } });
        const close = plate('search-popup-close', 800, Y + H0 / 2 - M - HIT / 2, 240, HIT,
          (g, W, H) => text(g, 'Close', W / 2, H / 2 + BODY * 0.36, { size: BODY, color: palette.highlight, align: 'center', max: W - 24 }), closePopup, { depth: 1.3, panel: pop, overlay: true });
        muted.push(...menu.hands.targets.filter(t => !t.disabled && t !== close.target && t !== pop.target && t.name !== close.id && t.name !== pop.id));
        for (const t of muted) t.disabled = true;
        popup = { parts: [pop, close], muted, id: p.id }; capture(); kit.reveal(popup.parts, { delay: 0, stagger: 0 });
      } catch (error) {
        for (const t of muted) if (menu.hands.targets.includes(t)) t.disabled = false;
        popup = null; for (const it of kit.items) if (!beforePopup.has(it) && !it.keep) { disableTarget(menu, it, true); kit.remove(it); }
        throw error;
      }
    }
    const structure = s => [ui.panel, ui.filter, Boolean(s.paging), s.detail?.id, ...FILTERS.flatMap(([key]) => [key, s.filters[key].options.length, ...s.filters[key].options.map(o => o.id)]), s.results.length, ...s.results.map(r => r.id), s.detail?.items.length, ...(s.detail?.items.map(i => i.id) ?? [])];
    const shape = structure(snapshot);
    function refresh() {
      for (const b of bindings) {
        const values = b.values(), changed = values.length !== b.previous.length || values.some((v, i) => v !== b.previous[i]);
        const disabledChanged = b.disabled ? disableTarget(menu, b.it, popup ? true : Boolean(b.disabled())) : false;
        if (changed || disabledChanged) { b.previous = values; b.it.redraw(); }
      }
      for (const list of lists) list.paint();
      if (popup) { for (const p of popup.parts) p.redraw(); for (const t of menu.hands.targets) if (owned.some(p => p.target === t) && !popup.parts.some(p => p.target === t)) t.disabled = true; }
    }
    function remove() {
      if (dead) return; dead = true; stopTicker?.();
      closePopup();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      motions.clear(); movers.clear(); bindings.length = 0; lists.length = 0;
    }
    try {
      if (narrow) {
        panelSwitcher(ctx, { id: 'search', selected: ui.panel, tabs: PANELS, labelSize: BODY, onSelect: switchPanel });
        if (ui.panel === 'filters') filters(800, L.centre.w);
        else if (ui.panel === 'detail') detail(800, L.centre.w); else results(800, L.centre.w);
      } else {
        const columns = L.columns([470, 580, 470]);
        filters(columns[0].x, columns[0].w); results(columns[1].x, columns[1].w); detail(columns[2].x, columns[2].w);
      }
      capture(); refresh(); stopTicker = attachScrollTicker(menu, motions, movers);
    } catch (error) { capture(); remove(); throw error; }
    return { parts: owned, snapshot: () => snapshot,
      matches(next) {
        const live = kit.layout, nextShape = structure(next);
        return kit.metrics.id === m.id && live.width === L.width && live.height === L.height && live.centre.top === L.centre.top && live.centre.bottom === L.centre.bottom && live.centre.w === L.centre.w
          && shape.length === nextShape.length && shape.every((v, i) => v === nextShape[i]);
      },
      update(next) {
        const reset = next.query !== snapshot.query || next.paging?.id !== snapshot.paging?.id;
        snapshot = next;
        if (reset) lists.find(list => list.scrollName === 'results')?.reset(0);
        refresh();
      },
      reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model);
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { if (current.matches(next)) current.update(next); else install(next); } },
    remove() { if (!removed) { removed = true; try { stopInput(); } finally { current.remove(); } } } };
}
