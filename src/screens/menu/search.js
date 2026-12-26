// @ts-check
// Search owns presentation. Hosts own queries, provider paging and Preview routes.
import { rr, glyph, palette, hoverTip, panelSwitcher, NARROW, text, T, part, homeV2Chevron,
  disableTarget, movingPart, scrollMotion, attachScrollTicker, strokeWidth, clipped, lockBadgeLayout } from '../../menu-kit/index.js';
import { createSearchGrid } from './search-grid.js';
import { paintSearchFailed } from '../../menu-kit/search-failed-art.js';
import { rouletteArrowY } from './roulette-layout.js';

const FILTERS = [['genre', 'Genre', 'genre'], ['artist', 'Artist', 'artist'],
  ['creator', 'Creator', 'creator'], ['tag', 'Tag', 'tag'], ['time', 'Time', 'time'], ['source', 'Provider', 'cloud']];
const PANELS = [{ key: 'filters', label: 'Filters' }, { key: 'results', label: 'Results' }];

/**
 * @param {{kit:object,menu?:object}} context
 * @param {{model:import('./search-contracts.js').SearchModel,actions:import('./search-contracts.js').SearchActions}} options
 */
export function createSearchScreen(context, options) {
  return createDualPanelScreen(context, options);
}

// Library shares Search's phone page. Create still uses the panel switcher.
export function createDualPanelScreen({ kit, menu = kit.menu }, { model, actions }, workspace = null) {
  let stale = false, snapshot = model, panel = model.initialPanel ?? 'results', filter = model.initialFilter ?? 'genre';
  let row = model.initialRow ?? 0, offset = 0, cleanup, epoch = 0, removed = false, revealed = false, revealOptions;
  const sections = new Map(), ctx = { kit, menu, ctx: menu.context };
  const parts = () => [...sections.values()].flatMap(section => section.parts);
  const isPhone = () => Boolean(kit.metrics.phonePortrait && !workspace);
  // Library has no facet tabs: its feed choices stay visible above the grid.
  let phone, folded = filter !== 'library', pageOffset, requestedRow = -1;
  function stopInput() { epoch++; const end = cleanup; cleanup = null; end?.(); }
  function startInput(p, input) {
    if (snapshot.queryDisabled || (menu.xr.active && snapshot.typing)) return;
    stopInput(); const start = epoch;
    const end = actions.requestQuery?.(snapshot.query, p, input);
    if (typeof end === 'function') { if (removed || epoch !== start) end(); else cleanup = end; }
  }
  function build(area) {
    const before = new Set(kit.items), bindings = [], m = kit.metrics, L = kit.layout, narrow = m.id === 'mobile';
    const { TEXT_MIN, BODY, H3, TARGET_MIN: hit, TARGET_GAP: gap, ICON } = m;
    const pad = 24, top = L.centre.top + (narrow && !phone ? NARROW.sectionH + pad : 0);
    const phoneWorkspace = workspace && m.phonePortrait;
    const bottom = phone || phoneWorkspace ? L.bottom - L.inset : L.centre.bottom;
    const window = { x: L.centre.left, y: top + pad, w: L.centre.w, h: bottom - top - 2 * pad };
    const moving = new Set();
    let ownerPanel, grid, prefix;
    const page = () => sections.get('page').ownerPanel;
    const arrowY = rouletteArrowY(bottom, m), pitch = hit + gap, first = top + pad + hit / 2;
    const columns = L.columns([500, 1020]);
    const { x, w } = narrow ? { x: 800, w: L.centre.w } : columns[area === 'filters' ? 0 : 1];
    const width = w - 2 * pad, stroke = n => strokeWidth(n, m);
    let dead = false, paint, dispose, rebuildOptions, owned, born;
    const collect = () => [...kit.items].filter(it => !before.has(it) && !it.keep);
    function plate(name, cx, y, W, draw, select, disabled, values, extra = {}) {
      const it = part(kit, name, cx, y, W, hit, draw, select && ((p, input) => {
        if (!dead && !removed && !p.disabled && !snapshot.disabled && !disabled()) select(p, input);
      }), { kind: 'plate', noMat: true, depth: 1.69, pooled: true, ...extra });
      const scrollable = phone || (phoneWorkspace && area === 'results');
      if (scrollable) {
        it.scrollViewports = [window]; it.scrollList = area;
      }
      bindings.push({ it, values, disabled, last: values(), y, place: scrollable && movingPart(ctx, it, window, moving) }); return it;
    }
    function placeBindings(dy, busy) {
      for (const b of bindings) {
        b.place(b.it.x, b.y + dy, busy);
        if (snapshot.disabled || b.disabled()) disableTarget(menu, b.it, true);
      }
    }
    function refresh() {
      for (const b of bindings) {
        const values = b.values(), changed = disableTarget(menu, b.it, Boolean(snapshot.disabled || b.disabled()));
        // An out-of-view or not yet placed row paints when it scrolls into view.
        if (changed || values.some((v, i) => v !== b.last[i])) { b.last = values; b.lock?.(); if (!b.it.hidden && !(b.it.paintOnShow && !b.it.tex)) b.it.redraw(); }
      }
      paint?.();
    }
    function filters() {
      const library = filter === 'library';
      const listTop = top + pad + (library ? 1 : 2) * pitch;
      const owner = phone ? page() : part(kit, 'search-filters', x, (top + bottom) / 2, w, bottom - top, (g, W) => {
        g.fillStyle = palette.divider; g.fillRect(pad, listTop - top - gap / 2 - 0.75, W - pad * 2, 1.5);
      });
      if (workspace) {
        part(kit, 'create-heading', x, first, width, hit, (g, W, H) => {
          text(g, 'Create', 0, H / 2 + H3 * .35, { size: H3, weight: 700, max: W });
        }, undefined, { kind: 'plate', noMat: true, depth: 1.69 });
      } else {
      const disabled = () => snapshot.queryDisabled || !actions.requestQuery;
      // Paint once across both adjacent targets, preserving the existing field.
      const submit = actions.submitQuery;
      const face = plate(submit ? 'search-face' : 'search-field', x, first, width, (g, W, H) => {
        const focused = snapshot.typing, q = snapshot.query, size = Math.max(32, TEXT_MIN);
        rr(g, 1, 1, W - 2, H - 2, 18); g.fillStyle = palette.rowFill; g.fill();
        g.strokeStyle = focused ? palette.highlight : palette.mutedText; g.lineWidth = stroke(2); g.stroke();
        glyph(g, 'search', 32, H / 2, 11, palette.mutedText);
        const shown = q ? clipped(g, q, W - 84, size) : 'Playlists or songs';
        const tw = text(g, shown, 60, H / 2 + size * .36, { size, weight: q ? 700 : 400, color: q ? palette.text : palette.mutedText, max: W - 80 });
        if (focused) { g.fillStyle = palette.highlight; g.fillRect(62 + (q ? tw : 0), H / 2 - 16, 2, 32); }
      }, submit ? undefined : startInput, disabled, () => [snapshot.query, snapshot.typing]);
      const field = submit ? plate('search-field', x + 32, first, width - 64, () => {}, startInput, disabled, () => []) : face;
      if (submit) plate('search-submit', x - width / 2 + 32, first, 64, () => {}, () => {
        stopInput(); submit();
      }, disabled, () => []);
      hoverTip(kit, field, 'Search playlists and songs', { width: 360, height: hit });
      const step = (width - hit) / (FILTERS.length - 1);
      if (!library) FILTERS.forEach(([key, label, icon], i) => {
        const tx = x + (i - (FILTERS.length - 1) / 2) * step;
        const tab = plate(`search-tab-${key}`, tx, first + pitch, Math.min(hit, step - 2), (g, W, H) => {
          const on = filter === key && (!phone || !folded); rr(g, 1, 1, W - 2, H - 2, 16);
          if (on) { g.fillStyle = palette.selectedFill; g.fill(); } else { g.strokeStyle = palette.divider; g.lineWidth = stroke(2); g.stroke(); }
          glyph(g, icon, W / 2, H / 2, ICON / 2, on ? palette.highlight : palette.text);
        }, () => {
          if (!phone && key === filter) return;
          if (phone) folded = key === filter && !folded;
          stopInput(); filter = key; offset = 0; replace('filters');
          if (phone) sections.get('results').grid.reflow();
        }, () => snapshot.filters[key].disabled, () => [snapshot.filters[key].disabled, filter === key], { filterTab: key, iconOnly: true });
        hoverTip(kit, tab, label, { width: 220, height: hit });
      });
      }
      // 806ya: the parts above stay; only these option rows are built again.
      const head = { parts: collect().length, bindings: bindings.length };
      function options() {
      const facet = () => snapshot.filters[filter], count = phone && folded ? 0 : facet().options.length;
      const room = bottom - pad - listTop, fits = count * pitch - gap <= room + .5;
      const visible = Math.max(1, fits ? count : Math.floor((room - hit + .5) / pitch));
      const viewport = { x: x - width / 2, y: listTop, w: width, h: visible * pitch - gap };
      const motions = new Set(), movers = new Set(), rows = [], limit = Math.max(0, count - visible);
      const motion = !phone && scrollMotion(menu, Math.min(offset, limit), limit, n => { offset = n; }, (value, busy) => {
        rows.forEach(({ it, place, disabled }, i) => {
          place(x, listTop + hit / 2 + (i - value) * pitch, busy);
          if (snapshot.disabled || disabled()) disableTarget(menu, it, true);
        });
      }, motions, owner, { axis: 'y', viewports: [viewport], pixelsPerUnit: pitch, owner, depth: 1.7 });
      for (let i = 0; i < count; i++) {
        const read = () => facet().options[i], disabled = () => facet().disabled || read().disabled || !actions.selectFilter;
        const it = plate(`search-radio-${i}`, x, listTop + hit / 2 + i * pitch, width, (g, W, H) => {
          const item = read(), size = Math.max(TEXT_MIN, 30);
          rr(g, 1, 1, W - 2, H - 2, 18); g.strokeStyle = item.selected ? palette.text : palette.disabled; g.lineWidth = stroke(2); g.stroke();
          g.beginPath(); g.arc(36, H / 2, 11, 0, Math.PI * 2); g.stroke();
          if (item.selected) { g.beginPath(); g.arc(36, H / 2, 5.5, 0, Math.PI * 2); g.fillStyle = palette.text; g.fill(); }
          const room = item.locked ? lockBadgeLayout(W, H, m).left - 72 : W - 80;
          text(g, clipped(g, item.label, room, size), 64, H / 2 + 11, { size, max: room });
        }, (p, input) => {
          actions.selectFilter?.(filter, read().id, p, input);
          if (workspace && narrow && !removed) { panel = 'results'; install(); }
        }, disabled, () => [read().label, read().selected, read().disabled, read().locked],
        // movingPart paints a row when it is first in view.
        { depth: 1.7, paintOnShow: true, pooled: true, locked: Boolean(read().locked) });
        bindings.at(-1).lock = () => { it.locked = Boolean(read().locked); };
        hoverTip(kit, it, () => read().tip ?? read().label, { width: 360, height: hit });
        if (phone) continue;
        it.scrollViewports = [viewport]; it.scrollList = 'filters';
        rows.push({ it, place: movingPart(ctx, it, viewport, movers), disabled });
      }
      if (phone) {
        prefix = listTop - window.y + count * pitch;
        dispose = attachScrollTicker(menu, motions, moving);
        return;
      }
      if (limit) motion.arrows = [-1, 1].map(delta => {
        const dir = delta < 0 ? 'up' : 'down';
        return homeV2Chevron(ctx, `search-filter-${dir}`, x + delta * pitch / 2, arrowY, dir, false, () => { if (!dead && !snapshot.disabled) motion.move(delta); }, { pooled: true });
      });
      paint = () => { motion.paint(); if (snapshot.disabled) for (const a of motion.arrows) disableTarget(menu, a, true); };
      const stop = attachScrollTicker(menu, motions, movers);
      dispose = () => { stop(); motion.cancelDrag(true); motions.clear(); };
      }
      options();
      rebuildOptions = () => {
        const at = offset; // Cancelling a scroll in flight must not replace the requested offset.
        dispose?.(); dispose = paint = undefined; offset = at;
        const rows = owned.splice(head.parts);
        bindings.length = head.bindings;
        const added = reusing(rows.map(it => [it, it.renderSequence]), () => {
          const kept = new Set(kit.items);
          options();
          return [...kit.items].filter(it => !kept.has(it) && !it.keep);
        });
        owned.push(...added);
        for (const it of added) born.set(it, it.renderSequence);
        refresh();
        return added;
      };
    }
    function results() {
      const owner = phone ? page() : part(kit, 'search-results', x, (top + bottom) / 2, w, bottom - top, undefined, undefined, { frontFacing: m.id === 'vr', pooled: true });
      if (workspace) {
        workspace.render({ kit, x, width, first, pitch, hit, gap, bottom: bottom - pad, plate, snapshot });
        if (!phoneWorkspace) return;
        const motions = new Set();
        const end = bindings.at(-1).y + hit / 2;
        const limit = Math.max(0, (end - window.y - window.h) / pitch);
        const motion = scrollMotion(menu, Math.min(pageOffset ?? 0, limit), limit, n => { pageOffset = n; },
          (value, busy) => placeBindings(-value * pitch, busy), motions, owner,
          { axis: 'y', viewports: [window], pixelsPerUnit: pitch, owner, depth: 1.69 });
        paint = () => motion.paint();
        const stop = attachScrollTicker(menu, motions, moving);
        dispose = () => { stop(); motion.cancelDrag(true); };
        return;
      }
      let notice;
      if (snapshot.proRequired) {
        const label = snapshot.libraryFilter === 'radio-stations' ? 'Radio Stations with Pro' : 'Daily For You with Pro';
        // On phones the locked notice scrolls below the feed choices like an empty result.
        notice = kit.add({ kind: 'pill', name: 'library-for-you-pro', panel: owner, x, y: (top + bottom) / 2,
          w: Math.min(width, 660), h: 2 * hit, depth: 1.7, locked: true,
          label, onSelect() {} });
        if (!phone) return;
        // movingPart wraps custom paint, bypassing the kit's default pill label.
        notice.draw = (g, W, H, item) => T(g, item.label, W / 2, H / 2 + BODY * .36,
          { size: BODY, align: 'center', max: W - 112 });
        notice.scrollViewports = [window]; notice.scrollList = area;
      }
      // The VR keyboard floats below the panels, so results stay visible while typing.
      const hidden = () => false;
      const busy = () => Boolean(snapshot.disabled || hidden() || snapshot.feed.status === 'loading');
      const heading = H3 + 8, detail = Math.max(BODY, TEXT_MIN + 4), art = 2 * hit;
      const empty = notice ?? part(kit, 'search-results-empty', x, (top + arrowY) / 2, width, art + heading + detail + 64, (g, W) => {
        const f = snapshot.feed, noMatches = f.status === 'ready' || f.status === 'empty';
        const title = noMatches ? 'No workouts found' : f.title ?? (f.status === 'loading' ? 'Searching…' : 'Search unavailable');
        if (noMatches) paintSearchFailed(g, W / 2, art / 2, art, palette.text, palette.highlight);
        const y = (noMatches ? art : art / 2) + heading + 20;
        text(g, title, W / 2, y, { size: heading, align: 'center', max: W });
        text(g, f.detail ?? (noMatches ? 'Try a different filter or search.' : ''), W / 2, y + detail + 20, { size: detail, weight: 400, color: palette.mutedText, align: 'center', max: W });
      }, undefined, { kind: 'plate', noMat: true, depth: 1.7, paintOnShow: true, pooled: true });
      const canContinue = () => !dead && !removed && !busy() && snapshot.paging?.canNext && !snapshot.paging.loading && snapshot.feed.status !== 'error';
      function requestMore() {
        if (!canContinue()) return;
        requestedRow = phone ? snapshot.results.length : Math.max(row, requestedRow);
        actions.loadMore(snapshot.paging.id, owner, undefined);
      }
      const placeEmpty = phone && movingPart(ctx, empty, window, moving);
      const back = phone && homeV2Chevron(ctx, 'search-back-top', x + (width - hit) / 2,
        bottom - pad - hit / 2, 'up', true, () => {
          if (!dead && !removed && !back.disabled && !snapshot.disabled) grid.showTop();
        }, { size: hit * .45, filled: true });
      // Register before the tiles for touch priority, but paint above their covers.
      if (back) back.order = 170;
      const scrollPage = phone ? {
        get prefix() { return sections.get('filters').prefix; },
        get offset() { return pageOffset; },
        set offset(value) { pageOffset = value; },
        viewport: window, emptyHeight: empty.h, footer: snapshot.paging && !actions.loadMore ? pitch : 0,
        place(position, muted, height) {
          back.hidden = position < window.h;
          if (disableTarget(menu, back, back.hidden || muted || Boolean(snapshot.disabled))) back.redraw();
          sections.get('filters').placeBindings(-position, muted);
          const y = window.y + this.prefix - position;
          placeEmpty(x, y + empty.h / 2, muted, snapshot.results.length > 0);
          placeBindings(y + height + gap + hit / 2 - arrowY, muted);
        },
      } : null;
      grid = createSearchGrid({ kit, menu, owner, x, width, top: top + pad, bottom: phone ? bottom - pad : arrowY - hit / 2 - gap, arrowY, page: scrollPage,
        // Library: the fade sits just above the drawn arrows, so the next row of covers peeks out.
        peek: snapshot.libraryFilter && !phone ? gap + hit / 10 : 0,
        canContinue, onContinue: snapshot.paging && actions.loadMore ? requestMore : undefined,
        records: () => snapshot.results, busy, hidden, endTile: !snapshot.paging || Boolean(actions.loadMore),
        // An empty loading grid has no settled row to save over the returning athlete's position.
        initialRow: snapshot.feed.status === 'loading' && !snapshot.results.length ? 0 : row,
        onRowChange: n => { row = n; },
        disabled: item => busy() || item.disabled || !actions.openResult,
        onSelect(item, p, input) { if (dead || removed) return; actions.rememberPosition?.(filter, row); actions.openResult?.(item.id, p, input); } });
      dispose = grid.remove;
      paint = () => {
        if (phone) grid.refresh();
        else empty.hidden = snapshot.results.length > 0 || hidden();
        if (!empty.hidden) empty.redraw();
        if (!phone) grid.refresh();
      };
      if (!snapshot.paging || actions.loadMore) {
        const checkEnd = () => {
          const page = snapshot.paging, count = snapshot.results.length;
          if (dead || removed) return;
          const atEnd = !page?.canNext && (phone ? grid.nearEnd() : row >= grid.limit) && snapshot.feed.status === 'ready';
          grid.setEnd(hidden() || !count ? null : page?.loading ? 'loading' : atEnd ? 'end' : null);
          // Sparse matches can rebuild the grid without moving the athlete.
          if (page && (phone ? grid.nearEnd(1) && count > requestedRow : row >= grid.limit - 1 && row > requestedRow)) requestMore();
        };
        menu.app.on('update', checkEnd);
        dispose = () => { menu.app.off('update', checkEnd); grid.remove(); };
      } else if (snapshot.paging) for (const delta of [-1, 1]) {
        const prev = delta < 0, action = prev ? actions.previousPage : actions.nextPage;
        const label = () => prev ? snapshot.paging.previousLabel ?? 'Previous' : snapshot.paging.nextLabel ?? 'Next';
        const pageW = Math.min(120, width / 2 - pitch - gap);
        plate(`search-page-${prev ? 'prev' : 'next'}`, x + delta * (width - pageW) / 2, arrowY, pageW, (g, W, H) => {
          text(g, label(), W / 2, H / 2 + TEXT_MIN * .36, { size: TEXT_MIN, align: 'center', max: W - 12 });
        }, (p, input) => action?.(snapshot.paging.id, p, input), () => busy() || !action || !(prev ? snapshot.paging.canPrevious : snapshot.paging.canNext), () => [label()]);
      }
    }
    try {
      if (area === 'page') ownerPanel = part(kit, 'search-results', x, (top + bottom) / 2, w, bottom - top);
      else if (area === 'tabs') panelSwitcher(ctx, { id: 'search', selected: panel, tabs: workspace?.tabs ?? PANELS, labelSize: BODY, onSelect: next => {
        if (dead || removed || panel === next) return;
        stopInput(); panel = next; install();
      } });
      else if (area === 'filters') filters(); else results();
      refresh();
    } catch (error) { dispose?.(); for (const it of collect()) kit.remove(it); throw error; }
    owned = collect();
    born = new Map(owned.map(it => [it, it.renderSequence]));
    function stop() { dead = true; dispose?.(); dispose = undefined; }
    return { parts: owned, refresh, ownerPanel, prefix, grid, placeBindings, rebuildOptions, stop, remove() {
      stop();
      for (const it of owned) {
        // A later section may have taken this part over.
        if (born.has(it) && born.get(it) !== it.renderSequence) continue;
        disableTarget(menu, it, true); kit.remove(it);
      }
    } };
  }
  // Offer `rows` ([part, renderSequence]) to build(); remove whichever it did not take over.
  function reusing(rows, build) {
    const result = kit.reuse ? kit.reuse(rows.map(([it]) => it), build) : build();
    for (const [it, born] of rows) if (it.renderSequence === born) { disableTarget(menu, it, true); kit.remove(it); }
    return result;
  }
  // Only desktop and VR Search update in place; phone, Library and Create rebuild as before.
  const inPlace = () => !phone && !workspace && !snapshot.libraryFilter && filter !== 'library';
  // What the field and tabs are built from. Option rows always come from the live model.
  const columnKey = area => area === 'filters' && inPlace() ? JSON.stringify([kit.metrics.id, kit.layout]) : null;
  function replace(area, reveal = revealOptions) {
    const key = columnKey(area), old = sections.get(area);
    // Only the new rows reveal: the kept field and tabs stay on screen.
    if (key && old?.key === key) {
      const added = kit.batch(() => old.rebuildOptions());
      if (revealed) kit.reveal(added, reveal);
      return;
    }
    // Before building: parts that paint during the build can already take these.
    kit.recycle?.(old?.parts);
    const reuses = inPlace();
    let next;
    if (old && reuses && old.reuses) {
      // End the old input first, without letting it overwrite the positions to restore.
      const at = [row, offset, pageOffset];
      old.stop(); [row, offset, pageOffset] = at;
      next = kit.batch(() => reusing(old.parts.map(it => [it, it.renderSequence]), () => build(area)));
    } else next = kit.batch(() => build(area));
    next.key = key; next.reuses = reuses;
    sections.set(area, next); old?.remove();
    if (revealed) kit.reveal(next.parts, reveal);
  }
  let layout, profile;
  function install() {
    layout = kit.layout; profile = kit.metrics.id;
    phone = isPhone();
    const areas = phone ? ['page', 'filters', 'results'] : profile === 'mobile' ? ['tabs', panel] : ['filters', 'results'];
    for (const [key, section] of sections) if (!areas.includes(key)) { section.remove(); sections.delete(key); }
    for (const area of areas) replace(area);
  }
  function remove() {
    if (removed) return; removed = true;
    try { stopInput(); } finally { const all = parts(); for (const section of sections.values()) section.remove(); sections.clear(); kit.releaseCanvases?.(all); }
  }
  try { install(); } catch (error) { remove(); throw error; }
  return { get parts() { return parts(); },
    reveal(options) { if (!removed) { revealed = true; revealOptions = options; kit.reveal(parts(), options); } },
    update(next) {
      if (removed) return;
      const holding = Boolean(!phone && !workspace && !next.libraryFilter && next.feed.status === 'loading' && !next.results.length && snapshot.results.length);
      if (holding) {
        const keep = Object.entries(snapshot.filters).map(([key, facet]) => [key, { ...facet, options: facet.options.map(option => ({ ...option,
          selected: next.filters[key].options.some(o => o.id === option.id && o.selected) })) }]);
        next = { ...next, results: snapshot.results, filters: Object.fromEntries(keep),
          paging: next.paging && { ...next.paging, loading: false, canNext: false, canPrevious: false } };
      }
      const arrived = !holding && stale; stale = holding;
      // Rows that arrive after a wait start at the top, unless they are the rows already shown.
      const changed = arrived && (next.results.length !== snapshot.results.length || next.results.some((item, i) => item.id !== snapshot.results[i].id));
      const prior = snapshot, reset = changed || (!holding && next.libraryFilter !== prior.libraryFilter) || next.proRequired !== prior.proRequired || (!next.libraryFilter && next.query !== prior.query) || next.paging?.id !== prior.paging?.id;
      if (workspace && ['task', 'page', 'query', 'provider'].some(key => next.draft[key] !== prior.draft[key])) pageOffset = 0;
      snapshot = next; if (reset) { row = 0; requestedRow = -1; }
      const live = kit.layout;
      // Phones show one panel at a time: a submitted search opens its results.
      const submitted = !workspace && next.submitted !== prior.submitted;
      const found = !phone && submitted && profile === 'mobile' && panel !== 'results';
      if (found) panel = 'results';
      // A phone keyboard shrinks the page while typing; lay out again once it closes.
      if (found || !next.typing && (phone !== isPhone() || profile !== kit.metrics.id || live.width !== layout.width || live.height !== layout.height || live.centre.top !== layout.centre.top || live.centre.bottom !== layout.centre.bottom || live.centre.w !== layout.centre.w)) {
        install();
        if (phone && submitted) sections.get('results').grid.showResults();
        return;
      }
      const resized = sections.has('filters') && next.filters[filter].options.length !== prior.filters[filter].options.length;
      if (sections.has('filters')) {
        if (resized) replace('filters');
        else sections.get('filters').refresh();
      }
      if (sections.has('results')) {
        if (holding) sections.get('results').refresh();
        else if (workspace || (!phone && reset && Boolean(next.libraryFilter)) || (phone && reset && filter === 'library') || Boolean(next.paging) !== Boolean(prior.paging) || next.results.length !== prior.results.length || next.results.some((item, i) => item.id !== prior.results[i].id)) {
          // Search shows new results at once; Library and Create keep their reveal.
          replace('results', !workspace && !next.libraryFilter ? { ...revealOptions, delay: 0, stagger: 0 } : revealOptions);
        }
        else sections.get('results').refresh();
        // Same rows are refreshed, not rebuilt, so a reset must also scroll the view back.
        if (!phone && reset && !next.libraryFilter && !workspace) sections.get('results').grid?.showTop();
        if (phone && submitted) sections.get('results').grid.showResults();
        else if (phone && resized) sections.get('results').grid.reflow();
      }
    }, remove };
}
