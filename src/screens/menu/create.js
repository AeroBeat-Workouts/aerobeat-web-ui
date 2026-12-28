// @ts-check
// Capability-backed current/new playlist BODY. Hosts own searches, songs and saves.
import { part, T, FONT, textFont, rr, glyph, palette, strokeWidth, PANEL_FRAME_OUTSET,
  panelSwitcher, disableTarget, movingPart, scrollMotion, attachScrollTicker, homeV2Chevron } from '../../menu-kit/index.js';

const PAD = 24;
const TABS = [{ key: 'catalog', label: 'Catalog' }, { key: 'songs', label: 'Songs' }, { key: 'playlist', label: 'Playlist' }];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const idKnown = id => typeof id === 'string' && id !== '';

/**
 * @param {{kit:object,menu?:object}} context Existing native host kit only.
 * @param {{model:import('./create-contracts.js').CreateModel,actions:import('./create-contracts.js').CreateActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createCreateScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions, tab = 'songs';
  let inputCleanup = null, inputEpoch = 0, inputKind = null;
  const offsets = { catalog: 0, songs: 0, playlist: 0 }, measure = document.createElement('canvas').getContext('2d');
  const narrow = () => (kit.profile ?? kit.metrics.id) === 'mobile';
  const base = () => { const L = kit.layout, c = L.centre; return [Object.values(kit.metrics), kit.profile, L.width, L.height, L.inset, L.columnGutter, [c.x, c.y, c.w, c.h, c.top, c.bottom], tab]; };
  const inactive = s => s.capable !== true || s.enabled !== true;
  function stopInput() { inputEpoch++; const cleanup = inputCleanup; inputCleanup = null; inputKind = null; cleanup?.(); }
  function startInput(kind, s, nativePart, input) {
    // A press on the open field only moves its caret.
    if (inputCleanup && inputKind === kind && s.typing) return;
    const epoch = inputEpoch + 1;
    stopInput(); if (removed || inputEpoch !== epoch) return;
    inputKind = kind;
    const cleanup = kind === 'query' ? actions.requestQuery?.(s.query, nativePart, input) : actions.requestName?.(s.playlist.name, nativePart, input);
    if (typeof cleanup === 'function') { if (removed || epoch !== inputEpoch) cleanup(); else inputCleanup = cleanup; }
  }
  function blocked(s, n) {
    if (inactive(s) || (menu.xr?.active && s.typing === true)) return true;
    if (n.action === 'query') return s.queryControl.enabled !== true || typeof actions.requestQuery !== 'function';
    if (n.action === 'provider') { const p = s.providers[n.index]; return !idKnown(p.id) || p.enabled !== true || typeof actions.selectProvider !== 'function'; }
    if (n.action === 'catalog') { const song = s.results[n.index]; return !idKnown(song.providerId) || !idKnown(song.id) || song.action.enabled !== true || typeof actions.selectCatalogSong !== 'function'; }
    if (n.action === 'rename' || n.action === 'save') return s.playlist[n.action]?.enabled !== true || typeof actions[n.action === 'rename' ? 'requestName' : 'savePlaylist'] !== 'function';
    const song = s.playlist.songs[n.index];
    if (!idKnown(song.providerId) || !idKnown(song.id)) return true;
    return n.action === 'remove' ? song.removeEnabled !== true || typeof actions.removeSong !== 'function'
      : song[n.action === 'up' ? 'upEnabled' : 'downEnabled'] !== true || typeof actions.moveSong !== 'function';
  }
  function selected(s, n) {
    if (n.action === 'provider') return s.providerId != null && s.providerId === s.providers[n.index].id;
    if (n.action === 'catalog') return s.results[n.index].selected === true;
    if (n.action === 'query') return s.typing === true && inputKind !== 'name';
    return n.action === 'rename' && inputKind === 'name' && s.typing === true;
  }
  function wrap(value, width, size, weight, role = undefined) {
    if (value == null || value === '') return [];
    measure.font = textFont({ size, weight, role });
    const out = []; let line = '';
    for (const word of String(value).split(/\s+/)) {
      if (line && measure.measureText(`${line} ${word}`).width <= width) { line += ` ${word}`; continue; }
      if (line) out.push(line); line = '';
      for (const char of Array.from(word)) {
        if (line && measure.measureText(line + char).width > width) { out.push(line); line = ''; }
        line += char;
      }
    }
    if (line) out.push(line); return out;
  }
  function geometry(s, switcherBottom) {
    const m = kit.metrics, L = kit.layout, gap = m.TARGET_GAP, target = Math.max(m.TARGET_MIN, m.TARGET_HAND);
    const slots = narrow() ? [{ ...L.centre, top: switcherBottom + gap + 2 * PANEL_FRAME_OUTSET,
      h: L.centre.bottom - switcherBottom - gap - 2 * PANEL_FRAME_OUTSET }] : L.columns([360, 760, 360]);
    function textNode(key, width, items, fill = false, action, index, icon) {
      const lines = [], left = icon ? PAD + 40 : fill ? PAD : 0, right = fill ? PAD : 0;
      let y = fill ? PAD : 0;
      for (const item of items) {
        const words = wrap(item.text, width - left - right, item.size, item.weight ?? 400, item.role);
        if (words.length && lines.length) y += 10;
        for (const text of words) {
          const bounds = measure.measureText(text), size = item.size;
          const ascent = Number.isFinite(bounds.actualBoundingBoxAscent) && bounds.actualBoundingBoxAscent > 0 ? bounds.actualBoundingBoxAscent : size * .95;
          const descent = Number.isFinite(bounds.actualBoundingBoxDescent) && bounds.actualBoundingBoxDescent >= 0 ? bounds.actualBoundingBoxDescent : size * .3;
          const baseline = y + ascent;
          lines.push({ text, x: left, y: baseline, size, weight: item.weight ?? 400, role: item.role, color: item.color ?? palette.text });
          y = baseline + descent + Math.max(4, size * 1.32 - ascent - descent);
        }
      }
      return { key, w: width, h: Math.max(action ? target : 1, y + (fill ? PAD : 0)), lines, fill, action, index, icon };
    }
    const body = text => ({ text, size: m.BODY, weight: 700 });
    const note = text => ({ text, size: m.TEXT_MIN, color: palette.mutedText });
    const keys = narrow() ? [tab] : ['catalog', 'songs', 'playlist'];
    const panels = keys.map((key, column) => {
      const slot = slots[column], width = slot.w - PAD * 2, nodes = [];
      const title = key === 'catalog' ? s.title : key === 'songs' ? s.resultsTitle : s.playlist.name;
      const detail = key === 'catalog' ? s.subtitle : key === 'songs' ? s.resultsMessage : s.playlist.summary;
      const head = textNode(`create-${key}-heading`, width, [{ text: title, size: narrow() ? m.H3 : m.H2, weight: 700 }, { ...note(detail), role: key === 'catalog' ? 'subtitle' : undefined }]);
      head.top = PAD;
      let top = Math.max(96, head.top + head.h + gap);
      function push(n) { n.top = top; nodes.push(n); top += n.h + gap; return n; }
      if (key === 'catalog') {
        push(textNode('create-catalog-search', width, [body(s.query != null && s.query !== '' ? s.query : s.queryControl.label)], true, 'query', undefined, 'search'));
        if (s.providerTitle != null && s.providerTitle !== '') push(textNode('create-provider-title', width, [body(s.providerTitle)]));
        s.providers.forEach((p, index) => push(textNode(`create-provider-${p.id}`, width, [body(p.label)], true, 'provider', index)));
      } else if (key === 'songs') {
        s.results.forEach((song, index) => {
          measure.font = `700 ${m.BODY}px ${FONT}`;
          const requested = Math.max(180, target, Math.ceil(measure.measureText(song.action.label ?? '').width) + PAD * 2);
          const side = requested + gap + target <= width, buttonW = side ? requested : width, textW = side ? width - requested - gap : width;
          const name = JSON.stringify([song.providerId, song.id, index]);
          const text = textNode(`create-result-${name}`, textW, [body(song.title), note(song.subtitle), note(song.providerLabel)], true);
          const button = textNode(`create-add-${name}`, buttonW, [body(song.action.label)], true, 'catalog', index);
          if (side) {
            const y = top; text.top = y; text.dx = -(buttonW + gap) / 2; button.top = y; button.dx = (textW + gap) / 2;
            nodes.push(text, button); top += Math.max(text.h, button.h) + gap;
          } else { push(text); push(button); }
        });
      } else {
        if (s.playlist.message != null && s.playlist.message !== '') push(textNode('create-playlist-message', width, [note(s.playlist.message)]));
        s.playlist.songs.forEach((song, index) => {
          const name = JSON.stringify([song.providerId, song.id, index]);
          push(textNode(`create-song-${name}`, width, [body(song.title), note(song.subtitle), note(song.providerLabel)], true));
          const cell = (width - gap * 2) / 3;
          for (const [i, action] of ['up', 'down', 'remove'].entries()) {
            const n = { key: `create-song-${action}-${name}`, w: cell >= target ? cell : width, h: target, lines: [], fill: true, action, index, icon: action, top };
            if (cell >= target) { n.dx = (i - 1) * (cell + gap); nodes.push(n); }
            else push(n);
          }
          if (cell >= target) top += target + gap;
        });
        const footer = [];
        for (const action of ['rename', 'save']) if (s.playlist[action] != null) footer.push(textNode(`create-playlist-${action}`, width, [body(s.playlist[action].label)], true, action));
        const footerH = footer.reduce((sum, n) => sum + n.h + gap, 0) - (footer.length ? gap : 0);
        const sticky = footerH > 0 && footerH + head.top + head.h + gap * 3 + target * 2 <= slot.h - PAD;
        if (sticky) {
          let y = slot.h - PAD - footerH;
          footer.forEach(n => { n.top = y; n.fixed = true; nodes.push(n); y += n.h + gap; });
        } else footer.forEach(push);
      }
      const fixed = nodes.filter(n => n.fixed), bottom = fixed.length ? Math.min(...fixed.map(n => n.top)) - gap : slot.h - PAD;
      const combined = head.top + head.h + gap + target * 2 > bottom;
      let scrolling = nodes.filter(n => !n.fixed), start = Math.max(96, head.top + head.h + gap);
      if (combined) {
        start = PAD;
        const shift = Math.max(0, head.top + head.h + gap - (scrolling[0]?.top ?? top));
        scrolling = [head, ...scrolling.map(n => ({ ...n, top: n.top + shift }))];
      }
      const end = Math.max(start, ...scrolling.map(n => n.top + n.h));
      const scroll = end > bottom + .01, viewH = Math.max(target, bottom - start - (scroll ? target + gap : 0));
      const limit = Math.max(0, end - start - viewH), stops = [0];
      const step = Math.max(target, viewH - Math.max(gap, m.H2 * 1.32, m.H3 * 1.32, m.BODY * 1.32));
      for (const n of scrolling) for (let at = Math.max(0, n.top - start); at < n.top + n.h - start; at += step) {
        const value = Math.min(limit, at); if (!stops.includes(value)) stops.push(value);
      }
      if (!stops.includes(limit)) stops.push(limit); stops.sort((a, b) => a - b);
      const all = [...(!combined ? [{ ...head, fixed: true }] : []), ...scrolling, ...fixed];
      return { key, slot, target, all, start, viewH, scroll, stops, shape: [key, [slot.x, slot.top, slot.w, slot.h], start, viewH, stops,
        all.map(n => [n.key, n.w, n.h, n.top, n.dx, n.fixed, n.action])] };
    });
    return { panels, shape: panels.map(p => p.shape) };
  }
  function install(next) {
    const saved = { ...offsets }; let candidate;
    try { candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); Object.assign(offsets, saved); throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function switchPanel(key) {
    if (removed || key === tab) return;
    const prior = tab; tab = key;
    try { install(current.snapshot()); } catch (error) { tab = prior; throw error; }
    stopInput();
  }
  function buildBody(initial) {
    let snapshot = initial, geo, dead = false, stopTick, switcherBottom = null;
    const before = new Set(kit.items), owned = [], bindings = [], motions = new Set(), movers = new Set(), ctx = { kit, menu }, m = kit.metrics, baseShape = base();
    const fullyLive = (it, viewport) => revealed && !dead && !removed && current?.parts.includes(it) && it.alive && !it.removing && !it.hidden && !it.disabled
      && it.show >= .99 && it.want === 1 && it.target && !it.target.disabled
      && it.x - it.w / 2 >= viewport.x - .01 && it.x + it.w / 2 <= viewport.x + viewport.w + .01
      && it.y - it.h / 2 >= viewport.y - .01 && it.y + it.h / 2 <= viewport.y + viewport.h + .01;
    const signature = n => [n.lines, n.action ? blocked(snapshot, n) : null, selected(snapshot, n)];
    function bind(it, read) { bindings.push({ it, read, previous: signature(read()) }); return it; }
    function remove() {
      if (dead) return; dead = true; stopTick?.();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      bindings.length = 0; motions.clear(); movers.clear();
    }
    function invoke(n, nativePart, input) {
      if (n.action === 'query' || n.action === 'rename') return startInput(n.action === 'query' ? 'query' : 'name', snapshot, nativePart, input);
      if (n.action === 'provider') return actions.selectProvider?.(snapshot.providers[n.index].id, nativePart, input);
      if (n.action === 'catalog') { const song = snapshot.results[n.index]; return actions.selectCatalogSong?.(song.providerId, song.id, nativePart, input); }
      if (n.action === 'save') return actions.savePlaylist?.(nativePart, input);
      const song = snapshot.playlist.songs[n.index];
      if (n.action === 'remove') return actions.removeSong?.(song.providerId, song.id, n.index, nativePart, input);
      return actions.moveSong?.(song.providerId, song.id, n.index, n.action === 'up' ? -1 : 1, nativePart, input);
    }
    try {
      const switcher = panelSwitcher(ctx, { id: 'create', tabs: TABS, selected: tab, onSelect: key => {
        const it = switcher.find(p => p.switcherTab === key), c = kit.layout.centre;
        if (it && !inactive(snapshot) && ![...motions].some(motion => motion.busy)
          && fullyLive(it, { x: c.x - c.w / 2, y: c.top, w: c.w, h: c.h })) switchPanel(key);
      } });
      switcherBottom = switcher.length ? Math.max(...switcher.map(it => it.y + it.h / 2)) : null;
      geo = geometry(snapshot, switcherBottom);
      for (const p of geo.panels) {
        const slot = p.slot, panel = part(kit, `create-${p.key}-panel`, slot.x, slot.top + slot.h / 2, slot.w, slot.h, undefined, undefined, { v2Centre: true });
        const viewport = { x: slot.x - (slot.w - PAD * 2) / 2, y: slot.top + p.start, w: slot.w - PAD * 2, h: p.viewH };
        const fixedViewport = { x: viewport.x, y: slot.top + PAD, w: viewport.w, h: slot.h - PAD * 2 }, places = [];
        let motion;
        p.all.forEach((node, index) => {
          const get = () => geo.panels.find(value => value.key === p.key).all[index], split = node.action && node.h > p.viewH;
          let target;
          const view = node.fixed ? fixedViewport : viewport;
          const select = (nativePart, input) => {
            const n = get(); if (nativePart !== target || motion?.busy || !fullyLive(nativePart, view) || blocked(snapshot, n)) return;
            invoke(n, nativePart, input);
          };
          const it = bind(kit.add({ kind: 'plate', noMat: true, panel, name: `${node.key}${split ? '-copy' : ''}`, x: slot.x + (node.dx ?? 0),
            y: slot.top + node.top + node.h / 2, w: node.w, h: node.h, depth: node.action ? 1.7 : 1.72,
            draw: (g, W, H) => {
              const n = get(), off = n.action ? blocked(snapshot, n) : false, on = selected(snapshot, n), primary = n.action === 'save' && !off;
              if (n.fill) {
                rr(g, 0, 0, W, H, 16); g.fillStyle = primary ? palette.cta : on ? palette.selectedFill : palette.rowFill; g.fill();
                if (on) { rr(g, 1, 1, W - 2, H - 2, 16); g.strokeStyle = palette.highlight; g.lineWidth = strokeWidth(2, m); g.stroke(); }
              }
              if (n.icon === 'search') glyph(g, 'search', PAD + 12, H / 2, 12, off ? palette.mutedText : palette.text);
              if (n.icon === 'up' || n.icon === 'down' || n.icon === 'remove') {
                g.save(); g.translate(W / 2, H / 2); g.strokeStyle = off ? palette.mutedText : palette.text; g.lineWidth = strokeWidth(3, m); g.lineCap = 'round';
                g.beginPath();
                if (n.icon === 'remove') { g.moveTo(-9, -9); g.lineTo(9, 9); g.moveTo(9, -9); g.lineTo(-9, 9); }
                else { const sign = n.icon === 'up' ? -1 : 1; g.moveTo(-12, -sign * 6); g.lineTo(0, sign * 6); g.lineTo(12, -sign * 6); }
                g.stroke(); g.restore();
              }
              for (const line of n.lines) T(g, line.text, line.x, line.y, { size: line.size, weight: line.weight, role: line.role,
                color: primary ? palette.ctaText : n.action && off ? palette.mutedText : line.color });
            }, onSelect: node.action && !split ? select : undefined }), get);
          if (node.action && !split) target = it;
          if (!(node.fixed && !node.action)) { it.scrollViewports = [view]; places.push({ it, index, copy: !!split, move: movingPart(ctx, it, view, movers) }); }
          if (split) {
            target = bind(kit.add({ kind: 'plate', noMat: true, panel, name: node.key, x: slot.x + (node.dx ?? 0),
              y: slot.top + node.top + p.target / 2, w: node.w, h: p.target, depth: 1.69, draw: () => {}, onSelect: select }),
            () => ({ ...get(), lines: [] }));
            target.scrollViewports = [view]; places.push({ it: target, index, target: true, move: movingPart(ctx, target, view, movers) });
          }
        });
        motion = scrollMotion(menu, offsets[p.key], p.stops.length - 1, value => { offsets[p.key] = value; }, (value, busy) => {
          const at = Math.floor(value), last = p.stops.length - 1;
          const shift = at >= last ? p.stops[last] : p.stops[at] + (p.stops[at + 1] - p.stops[at]) * (value - at);
          for (const place of places) {
            const n = geo.panels.find(value => value.key === p.key).all[place.index];
            place.move(slot.x + (n.dx ?? 0), slot.top + n.top + (place.target ? p.target / 2 : n.h / 2) - (n.fixed ? 0 : shift), busy);
            if (n.action && !place.copy && blocked(snapshot, n)) disableTarget(menu, place.it, true);
            place.it.fade = place.it.disabled ? 1 / .45 : 1;
          }
        }, motions, panel, { axis: 'y', viewports: [viewport], stops: p.stops, owner: panel, depth: places[0]?.it.depth });
        if (p.scroll) {
          const pitch = p.target + m.TARGET_GAP, y = viewport.y + viewport.h + m.TARGET_GAP + p.target / 2;
          motion.arrows = ['up', 'down'].map((direction, i) => homeV2Chevron(ctx, `create-${p.key}-${direction}`, slot.x + (i ? 1 : -1) * pitch / 2, y, direction, false,
            () => {
              const it = motion.arrows[i];
              if (it && !motion.busy && fullyLive(it, fixedViewport)) motion.move(i ? 1 : -1);
            }));
          motion.arrows.forEach(it => { it.panel = panel; movers.add(it); });
        }
        motion.reset(offsets[p.key]);
      }
      for (const it of switcher) if (it.switcherTab) disableTarget(menu, it, inactive(snapshot));
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      if (geo.panels.some(p => p.scroll)) stopTick = attachScrollTicker(menu, motions, movers);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned, snapshot: () => snapshot,
      prepare(next) { if (!same(baseShape, base())) return null; const candidate = geometry(next, switcherBottom); return same(geo.shape, candidate.shape) ? candidate : null; },
      update(next, nextGeo) {
        const disabled = bindings.map(b => b.it.disabled); snapshot = next; geo = nextGeo;
        for (const it of owned) if (it.switcherTab) disableTarget(menu, it, inactive(snapshot));
        for (const motion of motions) motion.paint();
        bindings.forEach((b, i) => { const value = signature(b.read());
          if (!same(value, b.previous) || disabled[i] !== b.it.disabled) { b.previous = value; b.it.redraw(); }
        });
      }, reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model);
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { const geo = current.prepare(next); if (geo) current.update(next, geo); else install(next); } },
    remove() { if (!removed) { removed = true; try { stopInput(); } finally { current.remove(); } } } };
}
