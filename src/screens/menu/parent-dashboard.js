// @ts-check
// Supplied Parent Dashboard BODY only; no account/consent/service ownership.
import { part, T, FONT, textFont, rr, glyph, palette, strokeWidth, PANEL_FRAME_OUTSET,
  panelSwitcher, disableTarget, movingPart, scrollMotion, attachScrollTicker, homeV2Chevron } from '../../menu-kit/index.js';

const PAD = 24;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const method = { portal: 'openParentPortal', download: 'downloadData', deleteAccount: 'deleteAccount', withdrawConsent: 'withdrawConsent' };
const control = (s, key) => key === 'portal' ? s.features.portal : s.data[key];
const ink = tone => tone === 'muted' ? palette.mutedText : tone === 'highlight' ? palette.highlightText : palette.text;

/**
 * @param {{kit:object,menu?:object}} context Existing native host kit only.
 * @param {{model:import('./parent-dashboard-contracts.js').ParentDashboardModel,actions:import('./parent-dashboard-contracts.js').ParentDashboardActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createParentDashboardScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions, tab = 'child';
  const offsets = { child: 0, perms: 0, data: 0 }, measure = document.createElement('canvas').getContext('2d');
  const narrow = () => (kit.profile ?? kit.metrics.id) === 'mobile';
  const base = () => [Object.values(kit.metrics), kit.profile, kit.layout.width, kit.layout.height, kit.layout.inset, kit.layout.columnGutter, kit.layout.centre, tab];
  function canAct(s, key) {
    const c = control(s, key);
    return typeof s.childId === 'string' && s.childId !== '' && c != null && c.label != null && c.label !== ''
      && c.available === true && c.disabled === false && typeof actions[method[key]] === 'function';
  }
  const blocked = (s, key) => s.busy !== false || s.disabled !== false || !canAct(s, key);
  function wrap(value, width, size, weight = 400, role = undefined) {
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
    const m = kit.metrics, L = kit.layout, small = Math.round((m.BODY + m.TEXT_MIN) / 2), gap = m.TARGET_GAP;
    const slots = narrow() ? [{ ...L.centre, top: switcherBottom + gap + 2 * PANEL_FRAME_OUTSET,
      h: L.centre.bottom - switcherBottom - gap - 2 * PANEL_FRAME_OUTSET }] : L.columns([450, 600, 450]);
    function addLines(dest, value, width, size, weight, first, tone, x = 0, align = 'left', pitch = size * 1.32, role = undefined) {
      const words = wrap(value, width, size, weight, role);
      words.forEach((text, i) => dest.push({ text, size, weight, role, y: first + i * pitch, tone, x, align }));
      return words.length ? first + (words.length - 1) * pitch : 0;
    }
    function textNode(key, width, items, fill = false) {
      const lines = [], pad = fill ? PAD : 0; let y = pad;
      for (const item of items) {
        const size = item.size ?? m.TEXT_MIN, last = addLines(lines, item.text, width - pad * 2, size, item.weight ?? 400, y + size * .95, item.tone ?? 'text', pad);
        if (last) y = last + size * .37;
      }
      return { key, w: width, h: Math.max(1, y + pad), lines, fill };
    }
    function heading(key, title, subtitle, width, first = 69) {
      measure.font = `700 ${m.H2}px ${FONT}`;
      const size = title != null && measure.measureText(title).width > width ? m.H3 : m.H2, lines = [];
      let last = addLines(lines, title, width, size, 700, Math.max(first, PAD + size * .95), 'text');
      let end = last ? last + size * .3 : 0;
      last = addLines(lines, subtitle, width, m.TEXT_MIN, 400, Math.max(106, end + 12 + m.TEXT_MIN * .95), 'muted', 0, 'left', Math.max(32, m.TEXT_MIN * 1.32), 'subtitle');
      if (last) end = last + m.TEXT_MIN * .3;
      return { key, w: width, h: Math.max(1, Math.ceil(end + 1)), lines, top: 0 };
    }
    function factNode(key, width, fact, note = null, valueSize = small, valueGap = 34) {
      const lines = []; let last = addLines(lines, fact.label, width, m.TEXT_MIN, 400, m.TEXT_MIN * .95, 'muted');
      let y = last ? last + Math.max(valueGap, m.TEXT_MIN * .3 + 6 + valueSize * .95) : valueSize * .95;
      const valueLast = addLines(lines, fact.value, width, valueSize, 700, y, fact.tone);
      if (valueLast) last = valueLast;
      if (note != null && note !== '') {
        y = last ? last + valueSize * .3 + 12 + m.TEXT_MIN * .95 : m.TEXT_MIN * .95;
        last = addLines(lines, note, width, m.TEXT_MIN, 400, y, 'text');
      }
      const finalSize = lines.at(-1)?.size ?? m.TEXT_MIN;
      return { key, w: width, h: Math.max(1, last + finalSize * .3 + 1), lines };
    }
    const firstY = n => n.lines[0]?.y ?? 0, lastY = n => n.lines.at(-1)?.y ?? 0;
    function childNodes(slot) {
      const width = slot.w - PAD * 2, c = s.child, head = heading('child-title', c.title, null, width);
      const lines = [], tx = 136, room = width - tx - 20;
      let last = addLines(lines, c.name, room, m.H3, 700, Math.max(50, PAD + m.H3 * .95), 'text', tx);
      last = addLines(lines, c.accountLabel, room, m.TEXT_MIN, 400,
        Math.max(82, last + m.H3 * .3 + 6 + m.TEXT_MIN * .95), 'muted', tx) || last;
      last = addLines(lines, c.country, room, m.TEXT_MIN, 400,
        Math.max(112, last + m.TEXT_MIN * .3 + 6 + m.TEXT_MIN * .95), 'muted', tx) || last;
      const profile = { key: 'child-profile', kind: 'profile', w: width, h: Math.max(130, last + m.TEXT_MIN * .3 + 12),
        top: Math.max(96, head.h + gap), lines, image: c.avatar };
      const consent = w => factNode('child-consent', w, c.consent, c.consentNote, m.BODY, 40);
      function friends(w) {
        const out = [], label = addLines(out, c.friendsLabel, w, m.TEXT_MIN, 400, m.TEXT_MIN * .95, 'muted');
        let y = label ? label + Math.max(36, m.TEXT_MIN * .3 + 6 + small * .95) : small * .95, last = label;
        for (const name of c.friendsNames) { const n = addLines(out, name, w, small, 700, y, 'text', 0, 'left', Math.max(34, small * 1.36)); if (n) { last = n; y = n + Math.max(34, small * 1.36); } }
        return { key: 'child-friends', w, h: Math.max(1, last + small * .3 + 1), lines: out };
      }
      const note = textNode('child-friends-note', width, [{ text: c.friendsNote }]);
      function stacked(gaps) {
        const a = consent(width), b = friends(width), n = { ...note };
        a.top = profile.top + profile.h + gaps[0] - firstY(a);
        b.top = a.top + lastY(a) + gaps[1] - firstY(b);
        n.top = b.top + lastY(b) + gaps[2] + 36 - firstY(n);
        return [head, profile, a, b, n];
      }
      const end = nodes => Math.max(...nodes.map(n => n.top + n.h));
      let nodes = stacked([42, 52, 50]);
      if (end(nodes) > slot.h - PAD) nodes = stacked([20, 20, 20]);
      if (end(nodes) > slot.h - PAD && width >= 480) {
        const colW = (width - PAD) / 2, a = consent(colW), b = friends(colW), n = { ...note };
        a.top = b.top = profile.top + profile.h + 20; a.dx = -(colW + PAD) / 2; b.dx = (colW + PAD) / 2;
        n.top = Math.max(a.top + a.h, b.top + b.h) + 20;
        const side = [head, profile, a, b, n]; if (end(side) <= slot.h - PAD + .5) nodes = side;
      }
      return { head, nodes: nodes.filter(n => n !== head), footer: [] };
    }
    function permissionNode(row, width) {
      const label = row.valueLabel !== null ? row.valueLabel : row.value === true ? 'On' : row.value === false ? 'Off' : '—';
      const tone = row.tone ?? (row.value === true ? 'highlight' : 'muted');
      measure.font = `700 ${m.BODY}px ${FONT}`;
      const valueWidth = Math.min(width - PAD * 2, Math.max(measure.measureText('Off').width, measure.measureText(label).width));
      const side = valueWidth <= (width - PAD * 3) / 2, lines = [];
      const y = PAD + m.BODY * .95, names = addLines(lines, row.title, side ? width - PAD * 3 - valueWidth : width - PAD * 2,
        m.BODY, 700, y, row.value === false ? 'muted' : 'text', PAD, 'left', Math.max(Math.round(m.BODY * 1.2), m.BODY * 1.25));
      let last = names || y;
      const val = addLines(lines, label, side ? valueWidth : width - PAD * 2, m.BODY, 700, side ? y : last + m.BODY * 1.32,
        tone, width - PAD, 'right');
      last = Math.max(last, val);
      const detail = addLines(lines, row.detail, width - PAD * 2, m.TEXT_MIN, 400,
        last + Math.max(Math.round(m.BODY * .3 + m.TEXT_MIN * 1.05), m.BODY * .3 + 6 + m.TEXT_MIN * .95), 'muted', PAD);
      if (detail) last = detail;
      return { key: `u13-perm-${row.id}`, w: width, h: Math.ceil(last + (detail ? m.TEXT_MIN : m.BODY) * .3 + PAD), lines, fill: true };
    }
    function controlGroup(key, width) {
      const c = control(s, key); if (!c) return { nodes: [], h: 0 };
      const nodes = []; let h = 0;
      if (c.label !== null && c.label !== '') {
        let size = key === 'portal' ? small : m.BODY;
        if (key === 'portal') { measure.font = `700 ${size}px ${FONT}`; if (measure.measureText(c.label).width > width - 120) size = m.TEXT_MIN; }
        const copy = wrap(c.label, width - (key === 'portal' ? 120 : PAD * 2), size, 700);
        h = Math.max(m.TARGET_MIN, copy.length * size * 1.32 + 24);
        const lines = copy.map((text, i) => ({ text, size, weight: 700, y: h / 2 + size * .36 + (i - (copy.length - 1) / 2) * size * 1.32,
          tone: 'text', x: key === 'portal' ? PAD : width / 2, align: key === 'portal' ? 'left' : 'center' }));
        nodes.push({ key: key === 'portal' ? 'u13-kai-link' : key === 'download' ? 'u13-download' : key === 'deleteAccount' ? 'u13-delete' : 'u13-withdraw',
          // Callback presence is topology; blocked() gates current business facts.
          w: width, h, top: 0, lines, control: key, action: typeof actions[method[key]] === 'function', fill: true });
      }
      if (c.status) {
        const n = textNode(`${key}-status`, width, [c.status]); n.top = h + (h ? 8 : 0); nodes.push(n); h = n.top + n.h;
      }
      return { nodes, h };
    }
    function panelsFor(slot, key) {
      if (key === 'child') return childNodes(slot);
      const width = slot.w - PAD * 2, f = s.features, d = s.data;
      const head = heading(`${key}-title`, key === 'perms' ? f.title : d.title, key === 'perms' ? f.subtitle : null, width, key === 'perms' ? 66 : 69);
      const nodes = []; let top = Math.max(key === 'perms' ? 130 : 96, head.h + gap);
      if (key === 'perms') {
        if (f.status) { const n = textNode('u13-perms-status', width, [f.status], true); n.top = top; nodes.push(n); top += n.h + gap; }
        for (const p of f.permissions) { const n = permissionNode(p, width); n.top = top; nodes.push(n); top += n.h + gap; }
      } else {
        for (const fact of d.rows) { const n = factNode(`data-${fact.id}`, width, fact); n.top = Math.max(top, nodes.length ? top : 120 - firstY(n)); nodes.push(n); top = n.top + Math.max(80, n.h + gap); }
      }
      const bodyEnd = Math.max(head.h, ...nodes.map(n => n.top + n.h));
      const keys = key === 'perms' ? ['portal'] : ['download', 'deleteAccount', 'withdrawConsent'];
      const groups = keys.map(k => controlGroup(k, width));
      function stacked() {
        const out = []; let y = 0;
        groups.forEach(g => { g.nodes.forEach(n => out.push({ ...n, top: n.top + y })); if (g.h) y += g.h + gap; });
        return { nodes: out, h: Math.max(0, y - (y ? gap : 0)) };
      }
      let footer = stacked();
      if (key === 'data' && bodyEnd + gap + footer.h > slot.h - PAD && groups.every(g => g.nodes.some(n => n.control))) {
        const half = (width - gap) / 2;
        if (half >= m.TARGET_MIN) {
          const a = controlGroup('deleteAccount', half), b = controlGroup('withdrawConsent', half), download = groups[0];
          const candidate = { nodes: [...download.nodes, ...a.nodes.map(n => ({ ...n, top: download.h + gap + n.top, dx: -(half + gap) / 2 })),
            ...b.nodes.map(n => ({ ...n, top: download.h + gap + n.top, dx: (half + gap) / 2 }))], h: download.h + gap + Math.max(a.h, b.h) };
          if (bodyEnd + gap + candidate.h <= slot.h - PAD + .5) footer = candidate;
        }
      }
      const sticky = footer.h > 0 && footer.h <= slot.h - PAD - head.h - gap * 2 - m.TARGET_MIN * 2;
      if (sticky) footer.nodes.forEach(n => { n.top += slot.h - PAD - footer.h; n.fixed = true; });
      else { let y = bodyEnd + gap; footer.nodes.forEach(n => nodes.push({ ...n, top: n.top + y })); footer = { nodes: [], h: 0 }; }
      return { head, nodes, footer: footer.nodes, footerH: footer.h };
    }
    const keys = narrow() ? [tab] : ['child', 'perms', 'data'];
    const panels = keys.map((key, i) => {
      const slot = slots[i], content = panelsFor(slot, key), { head, footer } = content;
      const footerTop = footer.length ? Math.min(...footer.map(n => n.top)) - gap : slot.h - PAD;
      const combined = head.h + gap + m.TARGET_MIN * 2 > footerTop;
      if (combined) head.top = PAD;
      const start = combined ? PAD : Math.max(key === 'child' ? 96 : key === 'perms' ? 130 : 96, head.h + gap);
      let nodes = combined ? [head, ...content.nodes] : content.nodes;
      if (combined) { const shift = Math.max(0, head.top + head.h + gap - (content.nodes[0]?.top ?? head.h)); nodes = [head, ...content.nodes.map(n => ({ ...n, top: n.top + shift }))]; }
      const end = Math.max(start, ...nodes.map(n => n.top + n.h)), room = footerTop - start;
      const scroll = end > footerTop + .01, viewH = Math.max(m.TARGET_MIN, room - (scroll ? m.TARGET_MIN + gap : 0));
      const limit = Math.max(0, end - start - viewH), stops = [0];
      const step = Math.max(m.TARGET_MIN, viewH - Math.max(gap, m.H2 * 1.32, m.BODY * 1.32));
      for (const n of nodes) for (let at = Math.max(0, n.top - start); at < n.top + n.h - start; at += step) {
        const value = Math.min(limit, at); if (!stops.includes(value)) stops.push(value);
      }
      if (!stops.includes(limit)) stops.push(limit); stops.sort((a, b) => a - b);
      const all = [...(!combined ? [{ ...head, fixed: true }] : []), ...nodes, ...footer];
      return { key, slot, all, start, viewH, scroll, stops, shape: [key, slot, combined, start, viewH, stops,
        all.map(n => [n.key, n.kind, n.w, n.h, n.top, n.dx, n.fixed, n.action])] };
    });
    return { panels, shape: panels.map(p => p.shape) };
  }
  function install(next) {
    const saved = { ...offsets }; let candidate;
    try { candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); Object.assign(offsets, saved); throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial) {
    let snapshot = initial, geo, dead = false, stopTick;
    const before = new Set(kit.items), owned = [], bindings = [], motions = new Set(), movers = new Set(), ctx = { kit, menu }, baseShape = base();
    let switcher = [], switcherBottom = null;
    function remove() {
      if (dead) return; dead = true; stopTick?.();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      bindings.length = 0; motions.clear(); movers.clear();
    }
    const live = it => !dead && !removed && it.alive && !it.removing && !it.hidden && !it.disabled;
    const signature = n => { const { image, ...visual } = n; return [visual, n.control ? blocked(snapshot, n.control) : null]; };
    function bind(it, read) { const n = read(); bindings.push({ it, read, previous: signature(n), image: n.image }); return it; }
    function syncTabs() {
      for (const it of switcher) if (it.switcherTab) disableTarget(menu, it, snapshot.busy !== false || snapshot.disabled !== false);
    }
    try {
      switcher = panelSwitcher(ctx, { id: 'u13-dash', tabs: [{ key: 'child', label: 'Child' }, { key: 'perms', label: 'Features' }, { key: 'data', label: 'Data' }], selected: tab,
        onSelect: key => {
          const it = switcher.find(p => p.switcherTab === key);
          if (!it || !live(it) || snapshot.busy !== false || snapshot.disabled !== false || key === tab) return;
          const oldTab = tab; tab = key;
          try { install(snapshot); } catch (error) { tab = oldTab; throw error; }
        } });
      if (switcher.length) switcherBottom = Math.max(...switcher.map(it => it.y + it.h / 2));
      geo = geometry(snapshot, switcherBottom);
      geo.panels.forEach((p, panelIndex) => {
        const slot = p.slot, panel = part(kit, `u13-dash-${p.key}`, slot.x, slot.top + slot.h / 2, slot.w, slot.h, undefined, undefined, { v2Centre: true });
        const viewport = { x: slot.x - slot.w / 2 + PAD, y: slot.top + p.start, w: slot.w - PAD * 2, h: p.viewH };
        const fullViewport = { x: slot.x - slot.w / 2 + PAD, y: slot.top + PAD, w: slot.w - PAD * 2, h: slot.h - PAD * 2 }, places = [];
        p.all.forEach((n, index) => {
          const get = () => geo.panels[panelIndex].all[index], split = n.control && n.action && n.h > p.viewH;
          const select = (it, input) => { const node = get(); if (live(it) && node.control && !blocked(snapshot, node.control)) actions[method[node.control]]?.(snapshot.childId, it, input); };
          const it = bind(kit.add({ kind: 'plate', noMat: true, panel, name: `${n.key}${split ? '-copy' : ''}`, x: slot.x + (n.dx ?? 0),
            y: slot.top + n.top + n.h / 2, w: n.w, h: n.h, depth: n.control ? 1.69 : 1.72,
            draw: (g, W, H) => {
              const node = get();
              if (node.kind === 'profile') {
                rr(g, 0, 0, W, H, 18); g.fillStyle = palette.cardFill; g.fill();
                if (node.image !== null) {
                  g.beginPath(); g.arc(68, 65, 44, 0, Math.PI * 2); g.fillStyle = palette.rowFill; g.fill();
                  g.save(); g.beginPath(); g.arc(68, 65, 44, 0, Math.PI * 2); g.clip(); g.drawImage(node.image, 24, 21, 88, 88); g.restore();
                }
              } else if (node.fill) { rr(g, 0, 0, W, H, node.control ? 18 : 16); g.fillStyle = palette.rowFill; g.fill(); }
              if (node.control === 'portal') {
                rr(g, 1, 1, W - 2, H - 2, 17); g.strokeStyle = palette.highlight; g.lineWidth = strokeWidth(2, kit.metrics); g.stroke();
                glyph(g, 'browser', W - PAD - 18, H / 2, 13, palette.highlight);
              }
              for (const line of node.lines) T(g, line.text, line.x, line.y, { size: line.size, weight: line.weight, role: line.role, align: line.align,
                color: node.control && blocked(snapshot, node.control) ? palette.mutedText : ink(line.tone) });
            }, onSelect: n.action && !split ? select : undefined }), get);
          const view = n.fixed ? fullViewport : viewport;
          if (!(n.fixed && !n.control && n.top === 0)) {
            it.scrollViewports = [view]; places.push({ it, index, fixed: n.fixed, copy: !!split, move: movingPart(ctx, it, view, movers) });
          }
          if (split) {
            const target = bind(kit.add({ kind: 'plate', noMat: true, panel, name: n.key, x: slot.x + (n.dx ?? 0),
              y: slot.top + n.top + kit.metrics.TARGET_MIN / 2, w: n.w, h: kit.metrics.TARGET_MIN, depth: 1.68,
              draw: () => {}, onSelect: select }), () => ({ key: get().key, control: get().control, lines: [] }));
            target.scrollViewports = [view]; places.push({ it: target, index, fixed: n.fixed, target: true, move: movingPart(ctx, target, view, movers) });
          }
        });
        const motion = scrollMotion(menu, offsets[p.key], p.stops.length - 1, value => { offsets[p.key] = value; }, (value, busy) => {
          const pg = geo.panels[panelIndex], at = Math.floor(value), last = pg.stops.length - 1;
          const shift = at >= last ? pg.stops[last] : pg.stops[at] + (pg.stops[at + 1] - pg.stops[at]) * (value - at);
          for (const place of places) {
            const node = pg.all[place.index];
            place.move(slot.x + (node.dx ?? 0), slot.top + node.top + (place.target ? kit.metrics.TARGET_MIN / 2 : node.h / 2) - (place.fixed ? 0 : shift), busy);
            if (node.control && !place.copy && blocked(snapshot, node.control)) disableTarget(menu, place.it, true);
            // Readonly rows and clipped informational copy retain source opacity.
            place.it.fade = place.it.disabled ? 1 / .45 : 1;
          }
        }, motions, panel, { axis: 'y', viewports: [viewport], stops: p.stops, owner: panel, depth: places[0]?.it.depth });
        if (p.scroll) {
          const m = kit.metrics, pitch = m.TARGET_MIN + m.TARGET_GAP, y = viewport.y + viewport.h + m.TARGET_GAP + m.TARGET_MIN / 2;
          motion.arrows = ['up', 'down'].map((direction, i) => homeV2Chevron(ctx, `u13-${p.key}-${direction}`, slot.x + (i ? 1 : -1) * pitch / 2, y, direction, false,
            () => { if (!dead && !removed) motion.move(i ? 1 : -1); }));
          motion.arrows.forEach(it => { it.panel = panel; movers.add(it); });
        }
        motion.reset(offsets[p.key]);
      });
      syncTabs();
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      if (geo.panels.some(p => p.scroll)) stopTick = attachScrollTicker(menu, motions, movers);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned,
      prepare(next) { if (!same(baseShape, base())) return null; const nextGeo = geometry(next, switcherBottom); return same(geo.shape, nextGeo.shape) ? nextGeo : null; },
      update(next, nextGeo) {
        const disabled = bindings.map(b => b.it.disabled); snapshot = next; geo = nextGeo; syncTabs();
        for (const motion of motions) motion.paint();
        bindings.forEach((b, i) => { const node = b.read(), value = signature(node);
          if (!same(value, b.previous) || node.image !== b.image || disabled[i] !== b.it.disabled) { b.previous = value; b.image = node.image; b.it.redraw(); }
        });
      }, reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model);
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { const geo = current.prepare(next); if (geo) current.update(next, geo); else install(next); } },
    remove() { if (!removed) { removed = true; current.remove(); } } };
}
