// @ts-check
// Device capture/region Privacy body. Hosts own values, policy, saves and chrome.
import { part, T, FONT, rowBackground, toggle, palette, disableTarget,
  movingPart, scrollMotion, attachScrollTicker, homeV2Chevron } from '../../menu-kit/index.js';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * @param {{kit:object,menu?:object}} context Existing native kit only.
 * @param {{model:import('./device-privacy-contracts.js').DevicePrivacyModel,actions:import('./device-privacy-contracts.js').DevicePrivacyActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createDevicePrivacyScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions, offset = 0;
  const measure = document.createElement('canvas').getContext('2d');
  function wrap(value, width, size, weight = 400) {
    if (value == null || value === '') return [];
    measure.font = `${weight} ${size}px ${FONT}`;
    const lines = []; let line = '';
    for (const word of String(value).split(/\s+/)) {
      if (line && measure.measureText(`${line} ${word}`).width <= width) { line += ` ${word}`; continue; }
      if (line) lines.push(line); line = '';
      for (const char of Array.from(word)) {
        if (line && measure.measureText(line + char).width > width) { lines.push(line); line = ''; }
        line += char;
      }
    }
    if (line) lines.push(line); return lines;
  }
  function geometry(s) {
    const m = kit.metrics, L = kit.layout, c = L.homeCentre;
    const phone = m.phonePortrait, w = c.w, h = phone ? L.bottom - L.inset - c.top : Math.min(650, c.h);
    const y = phone ? c.top + h / 2 : Math.max(c.top + h / 2, Math.min(523, c.bottom - h / 2)), top = y - h / 2;
    const inner = w - 48, titleSize = Math.max(25, m.H3), labelSize = Math.max(21, m.BODY), subSize = m.TEXT_MIN;
    // Reserve conservative full title ascent inside the native 24px clipped inset.
    const title = wrap(s.title, inner, titleSize, 700), titleFirst = Math.max(48, 24 + titleSize * .95);
    const titleH = title.length ? titleFirst + (title.length - 1) * titleSize * 1.25 + titleSize * .3 : 1;
    const nodes = [{ kind: 'title', h: titleH, lines: title, first: titleFirst }], tops = [0];
    let end = Math.max(114.5, titleH + m.TARGET_GAP);
    s.preferences.forEach((preference, index) => {
      const lines = []; let first = Math.max(34, 20 + labelSize * .8), bottom = 0;
      const append = (value, size, weight, muted) => {
        const wrapped = wrap(value, inner - 152, size, weight);
        for (const text of wrapped) { lines.push({ text, size, weight, muted, y: first }); bottom = first + size * .3; first += size * 1.25; }
        if (wrapped.length) first = bottom + 12 + subSize * .8;
      };
      append(preference.label, labelSize, 700, false); append(preference.sub, subSize, 400, true);
      append(preference.value, subSize, 400, true); append(preference.restriction, subSize, 400, true);
      const rowH = Math.max(110 - m.TARGET_GAP, m.TARGET_MIN, bottom + 20);
      tops.push(end); nodes.push({ kind: 'preference', index, h: rowH, lines }); end += rowH + m.TARGET_GAP;
    });
    const message = wrap(s.message, inner, subSize);
    if (message.length) {
      const at = phone ? end : Math.max(553 - subSize, end), nodeH = message.length * subSize * 1.3 + 12;
      tops.push(at); nodes.push({ kind: 'message', h: nodeH, lines: message }); end = at + nodeH;
    } else end = Math.max(titleH, s.preferences.length ? end - m.TARGET_GAP : 0);
    const back = s.showBack === true && s.back != null, backW = phone ? inner : Math.min(240, inner);
    const backLines = wrap(back ? s.back.label : null, backW - 32, m.BODY, 700);
    const backH = Math.max(m.TARGET_MIN, backLines.length * m.BODY * 1.25 + 24), bottomY = h - 24 - backH / 2;
    const backY = phone ? bottomY : Math.min(799 - top, bottomY);
    const room = (back ? backY - backH / 2 - m.TARGET_GAP : h - 24) - 24;
    const scroll = end > room + 24 + .5, viewH = Math.max(1, room - (scroll && !phone ? m.TARGET_MIN + m.TARGET_GAP : 0));
    const limit = Math.max(0, end - 24 - viewH), stops = [0];
    nodes.forEach((node, i) => {
      for (let at = Math.max(0, tops[i] - 24); at < tops[i] + node.h - 24; at += Math.max(m.TARGET_MIN, viewH - m.TARGET_GAP)) {
        const next = Math.min(limit, at); if (next > stops[stops.length - 1]) stops.push(next);
      }
    });
    if (limit > stops[stops.length - 1]) stops.push(limit);
    // Long copy uses a separate full toggle target. Include its exact centre so
    // paging cannot skip the only position where that native target fully fits.
    nodes.forEach((node, i) => {
      if (node.kind === 'preference' && node.h > viewH) {
        const at = Math.max(0, Math.min(limit, tops[i] + node.h / 2 - 24 - viewH / 2));
        if (!stops.includes(at)) stops.push(at);
      }
    });
    stops.sort((a, b) => a - b);
    const shape = [s.preferences.map(p => p.id), ...Object.values(m), L.width, L.height, c.x, c.y, c.w, c.h, c.top, c.bottom,
      w, h, y, back, backH, tops, nodes.map(n => [n.kind, n.h]), viewH, stops];
    return { m, x: c.x, w, h, y, top, inner, titleSize, labelSize, subSize, nodes, tops, back, backW, backH, backY, backLines, scroll, viewH, stops, shape };
  }
  function install(next, geo = geometry(next)) {
    const saved = offset; let candidate;
    try { candidate = buildBody(next, geo); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offset = saved; throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial, initialGeo) {
    let snapshot = initial, geo = initialGeo, dead = false, stopTick, panel, backPart;
    const before = new Set(kit.items), owned = [], bindings = [], motions = new Set(), movers = new Set(), places = [];
    const ctx = { kit, menu }, m = geo.m;
    const busy = () => snapshot.busy !== false || snapshot.disabled !== false;
    const blocked = index => {
      const p = snapshot.preferences[index];
      return busy() || typeof p?.id !== 'string' || !p.id || typeof p.on !== 'boolean' || p.restricted !== false
        || p.available !== true || p.disabled !== false || typeof actions.selectPreference !== 'function';
    };
    const backBlocked = () => busy() || snapshot.showBack !== true || snapshot.back?.available !== true || snapshot.back?.disabled !== false || typeof actions.back !== 'function';
    const live = it => !dead && !removed && it.alive && !it.removing && !it.hidden && !it.disabled;
    const bind = (it, read) => { bindings.push({ it, read, previous: read() }); return it; };
    function remove() {
      if (dead) return; dead = true; stopTick?.();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      motions.clear(); movers.clear(); bindings.length = 0;
    }
    try {
      panel = part(kit, 'device-privacy-panel', geo.x, geo.y, geo.w, geo.h, undefined, undefined, { v2Centre: true });
      const viewport = { x: geo.x - geo.inner / 2, y: geo.top + 24, w: geo.inner, h: geo.viewH };
      geo.nodes.forEach((node, index) => {
        const preference = node.kind === 'preference', split = preference && node.h > geo.viewH;
        const get = () => geo.nodes[index], getPreference = () => snapshot.preferences[get().index];
        const select = (it, input) => { if (live(it) && !blocked(get().index)) actions.selectPreference?.(getPreference().id, it, input); };
        function drawToggle(g, W, H, p, separate = false) {
          if (typeof p.on === 'boolean') toggle(g, separate ? (W - 54) / 2 : W - 110, H / 2 - 15, p.on);
          else T(g, '—', separate ? W / 2 : W - 65, H / 2 + geo.subSize * .36, { size: Math.max(22, geo.subSize), align: 'center', color: palette.mutedText });
        }
        const it = bind(kit.add({ kind: 'plate', noMat: true,
          name: preference ? `device-privacy-${getPreference().id}${split ? '-copy' : ''}` : `device-privacy-${node.kind}`,
          x: geo.x, y: geo.top + geo.tops[index] + node.h / 2, w: geo.inner, h: node.h, depth: 1.7,
          draw: (g, W, H) => {
            const n = get();
            if (n.kind === 'preference') {
              rowBackground(g, W, H);
              n.lines.forEach(line => T(g, line.text, 20, line.y, { size: line.size, weight: line.weight, color: line.muted ? palette.mutedText : palette.text }));
              if (!split) drawToggle(g, W, H, getPreference());
            } else n.lines.forEach((line, i) => T(g, line, 0, n.kind === 'title' ? n.first + i * geo.titleSize * 1.25 : geo.subSize + i * geo.subSize * 1.3,
              { size: n.kind === 'title' ? geo.titleSize : geo.subSize, weight: n.kind === 'title' ? 700 : 400, color: n.kind === 'title' ? palette.text : palette.mutedText }));
          }, onSelect: preference && !split ? select : undefined }), () => preference && !split ? [get(), getPreference().on, blocked(get().index)] : [get()]);
        it.panel = panel; it.scrollViewports = [viewport]; if (preference) it.preferenceId = getPreference().id;
        places.push({ it, index, move: movingPart(ctx, it, viewport, movers), gated: preference && !split, indexOfPreference: node.index });
        if (split) {
          // An over-height copy row cannot be a fully visible native hit region.
          // Keep its full text scrollable and the actual toggle as a full target.
          const controlW = m.phonePortrait ? geo.inner : Math.max(110, m.TARGET_MIN);
          const x = m.phonePortrait ? geo.x : geo.x + geo.inner / 2 - 65;
          const control = bind(kit.add({ kind: 'plate', noMat: true, name: `device-privacy-${getPreference().id}`,
            x, y: it.y, w: controlW, h: m.TARGET_MIN, depth: 1.69,
            draw: (g, W, H) => drawToggle(g, W, H, getPreference(), !m.phonePortrait), onSelect: select }), () => [getPreference().on, blocked(get().index)]);
          control.panel = panel; control.preferenceId = getPreference().id; control.scrollViewports = [viewport];
          places.push({ it: control, index, x, move: movingPart(ctx, control, viewport, movers), gated: true, indexOfPreference: node.index });
        }
      });
      const motion = scrollMotion(menu, offset, geo.stops.length - 1, value => { offset = value; }, (value, scrolling) => {
        const at = Math.floor(value), last = geo.stops.length - 1;
        const position = value >= last ? geo.stops[last] : geo.stops[at] + (geo.stops[at + 1] - geo.stops[at]) * (value - at);
        for (const p of places) {
          p.move(p.x ?? geo.x, geo.top + geo.tops[p.index] + geo.nodes[p.index].h / 2 - position, scrolling);
          if (p.gated && blocked(p.indexOfPreference)) disableTarget(menu, p.it, true);
          p.it.fade = p.it.disabled ? 1 / .45 : 1;
        }
      }, motions, panel, { axis: 'y', viewports: [viewport], stops: geo.stops, owner: panel, depth: 1.7 });
      if (geo.scroll && !m.phonePortrait) {
        const pitch = m.TARGET_MIN + m.TARGET_GAP, y = viewport.y + geo.viewH + m.TARGET_GAP + m.TARGET_MIN / 2;
        motion.arrows = ['up', 'down'].map((direction, i) => homeV2Chevron(ctx, `device-privacy-${direction}`, geo.x + (i ? 1 : -1) * pitch / 2, y, direction, false,
          () => { if (!dead && !removed) motion.move(i ? 1 : -1); }));
        motion.arrows.forEach(it => { it.panel = panel; movers.add(it); });
      }
      if (geo.back) {
        backPart = bind(kit.add({ kind: 'plate', noMat: true, name: 'device-privacy-back', label: snapshot.back.label,
          x: geo.x, y: geo.top + geo.backY, w: geo.backW, h: geo.backH, depth: 1.7,
          draw: (g, W, H) => {
            rowBackground(g, W, H);
            const first = (H - geo.backLines.length * m.BODY * 1.25) / 2 + m.BODY;
            geo.backLines.forEach((line, i) => T(g, line, W / 2, first + i * m.BODY * 1.25, { size: m.BODY, align: 'center', color: palette.text }));
          }, onSelect: (it, input) => { if (live(it) && !backBlocked()) actions.back?.(it, input); } }), () => [snapshot.back.label, backBlocked()]);
        backPart.panel = panel; disableTarget(menu, backPart, Boolean(backBlocked()));
      }
      motion.reset(offset);
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      if (geo.scroll) stopTick = attachScrollTicker(menu, motions, movers);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned, matches(nextGeo) { return same(geo.shape, nextGeo.shape); },
      update(next, nextGeo) {
        const disabled = bindings.map(b => b.it.disabled); snapshot = next; geo = nextGeo;
        for (const motion of motions) motion.paint();
        if (backPart) { disableTarget(menu, backPart, Boolean(backBlocked())); backPart.label = snapshot.back.label; }
        bindings.forEach((b, i) => { const value = b.read(); if (!same(value, b.previous) || disabled[i] !== b.it.disabled) { b.previous = value; b.it.redraw(); } });
      }, reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model);
  const phoneWindow = menu.xr?.active ? null : globalThis.window; // g3w1d: rotation can cross portrait/desktop.
  function resize() {
    const geo = geometry(model);
    if (removed || current.matches(geo)) return;
    const names = new Map(current.parts.filter(p => p.preferenceId).map(p => [p.preferenceId, p.name]));
    install(model, geo);
    for (const p of current.parts) if (names.has(p.preferenceId)) p.name = names.get(p.preferenceId);
  }
  phoneWindow?.addEventListener('resize', resize);
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { const geo = geometry(next); if (current.matches(geo)) current.update(next, geo); else install(next, geo); model = next; } },
    remove() { if (!removed) { removed = true; phoneWindow?.removeEventListener('resize', resize); current.remove(); } } };
}
