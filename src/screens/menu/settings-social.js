import { movingPart, scrollMotion, attachScrollTicker, profileIcon, athleteCard, part, text, rr, palette, panelSwitcher, NARROW, INNER, homeV2Chevron, disableTarget } from '../../menu-kit/index.js';

// Lists and actions are supplied by the host. Selection never writes to a service here.
export function createSocialSettingsScreen({ kit, menu = kit.menu }, { model, actions }) {
  const ctx = { kit, menu };
  let m, L, c, mobile, gap, hit, left, wide, top, start, bottom;
  // Rotation can switch between the portrait phone and desktop layouts (g3w1d).
  function frame() {
    m = kit.metrics; L = kit.layout;
    // Reserve the opposite wing in VR so content sits on the straight center panel.
    c = L.centre;
    mobile = m.id === 'mobile'; gap = m.TARGET_GAP; hit = m.TARGET_MIN;
    [left, wide] = mobile ? [c, c] : L.columns(m.id === 'vr' ? [400, 760, 400] : [400, 1120]);
    top = mobile ? c.top + NARROW.sectionH + c.top - L.headerY - L.headerH / 2 : c.top;
    start = top + INNER + hit + gap; bottom = c.bottom - INNER;
  }
  frame();
  let tab = 'list', offset = 0, parts = [], shown = false, removed = false, revealOptions;
  let stopTick;
  function clear() {
    stopTick?.(); stopTick = undefined;
    for (const it of parts) { disableTarget(menu, it, true); kit.remove(it); }
    parts = [];
  }
  function panel({ x, w }, key, title) {
    return part(kit, key, x, (top + c.bottom) / 2, w, c.bottom - top, g => {
      text(g, title, INNER, INNER + hit / 2 + m.H2 * .36, { size: m.H2, color: palette.text, max: w - 2 * INNER });
    }, undefined, { v2Centre: true });
  }
  function tile(parent, id, x, y, w, h, label, onSelect, selected = false) {
    const row = part(kit, id, x, y, w, h, (g, W, H) => {
      rr(g, 0, 0, W, H, 16); g.fillStyle = selected ? palette.selectedFill : palette.rowFill; g.fill();
      const pending = id.startsWith('social-requested-');
      const center = pending || (!!onSelect && parent.key !== 'social-options');
      const compact = mobile && parent.key !== 'social-options';
      const size = compact ? m.TEXT_MIN : m.BODY, inset = compact ? 10 : INNER;
      text(g, label, center ? W / 2 : inset, H / 2 + size * .36, { size, align: center ? 'center' : 'left', max: W - 2 * inset, color: pending ? palette.mutedText : selected ? palette.highlightText : palette.text });
    }, onSelect, { kind: 'plate', noMat: true, depth: 1.72 });
    row.panel = parent;
    return row;
  }
  function renderPhone() {
    const frame = kit.layout, { x, w, top } = frame.centre, bottom = frame.bottom - frame.inset;
    const popup = model.popup, inner = w - 2 * INNER, pitch = hit + gap;
    const title = popup ? (model.removing ? `Remove ${popup.label}?` : popup.label) : model.title;
    const p = part(kit, popup ? 'social-popup' : 'social-list', x, (top + bottom) / 2, w, bottom - top, g => {
      text(g, title, INNER, INNER + hit / 2 + m.H2 * .36, { size: m.H2, color: palette.text, max: inner });
    }, undefined, { v2Centre: true });
    let y = top + INNER + pitch, end = bottom - INNER;
    if (!popup) {
      const width = (inner - gap) / 2;
      model.options.forEach(({ id, label }, i) => tile(p, `social-${id}`, x + (i - .5) * (width + gap), y + hit / 2, width, hit, label, () => actions.choose(id), id === model.selected));
      y += pitch;
    } else if (!model.removing) {
      tile(p, 'social-close', x, end - hit / 2, inner, hit, 'Close', () => actions.act('close'));
      end -= pitch;
    }
    const rows = [];
    const add = (key, label, action, active) => rows.push(tile(p, key, x, y + rows.length * pitch + hit / 2, inner, hit, label, action, active));
    if (popup) {
      for (const b of popup.buttons) add(`social-${b.id}-${popup.id}`, b.label, () => actions.act(b.id, popup.id), b.active);
    } else {
      if (!model.rows.length) add('social-empty', model.empty);
      else if (model.heading !== model.options.find(o => o.id === model.selected)?.label) add('social-notice', model.heading);
      for (const athlete of model.rows) {
        const card = part(kit, `social-card-${athlete.id}`, x, y + rows.length * pitch + hit / 2, inner, hit, (g, W, H) => {
          rr(g, 0, 0, W, H, 16); g.fillStyle = palette.rowFill; g.fill();
          profileIcon(athlete.profileIconId, true).draw(g, H / 2, H / 2, H * .34);
          text(g, athlete.label, H, H / 2 + m.BODY * .36, { size: m.BODY, color: palette.text, max: W - H - INNER });
        }, () => actions.act('open', athlete.id), { kind: 'plate', noMat: true, depth: 1.72 });
        card.panel = p; rows.push(card);
      }
    }
    const viewport = { x: x - inner / 2, y, w: inner, h: end - y };
    const max = rows.length * pitch - gap - viewport.h;
    if (max <= 0) return;
    const moving = new Set(), motions = new Set(), stops = [0];
    while (stops.at(-1) < max) stops.push(Math.min(max, stops.at(-1) + pitch));
    const places = rows.map(it => { it.scrollViewports = [viewport]; return movingPart(ctx, it, viewport, moving); });
    const motion = scrollMotion(menu, popup ? 0 : Math.min(offset, stops.length - 1), stops.length - 1, v => { if (!popup) offset = v; }, (v, busy) => {
      const i = Math.floor(v), pos = stops[i] + (v - i) * ((stops[i + 1] ?? max) - stops[i]);
      places.forEach((place, j) => place(x, y + j * pitch + hit / 2 - pos, busy));
    }, motions, p, { axis: 'y', viewports: [viewport], stops, owner: p, depth: rows[0].depth });
    motion.paint(); stopTick = attachScrollTicker(menu, motions, moving);
  }
  function render(next = model) {
    if (removed) return;
    if (next.selected !== model.selected) offset = 0;
    model = next; clear();
    const profile = m?.id; frame();
    // Phone scroll and desktop paging measure offset differently.
    if (profile && profile !== m.id) offset = 0;
    const before = new Set(kit.items);
    if (m.phonePortrait && ['friends', 'requests'].includes(model.selected)) renderPhone();
    else if (model.popup) {
      const row = model.popup, pitch = hit + gap, x = c.x, w = Math.min(c.w, m.id === 'vr' ? 760 : 570);
      const h = 2 * INNER + (row.buttons.length + (model.removing ? 1 : 2)) * pitch - gap, y = (c.top + c.bottom - h) / 2;
      const p = part(kit, 'social-popup', x, y + h / 2, w, h, g => {
        text(g, model.removing ? `Remove ${row.label}?` : row.label, w / 2, INNER + hit / 2 + m.H2 * .36,
          { size: m.H2, align: 'center', color: palette.text, max: w - 2 * INNER });
      }, undefined, { v2Centre: true });
      const at = i => y + INNER + hit / 2 + (i + 1) * pitch;
      row.buttons.forEach(({id,label,active}, i) => tile(p, `social-${id}-${row.id}`, x, at(i), w - 2 * INNER, hit, label,
        id === 'requested' ? undefined : () => actions.act(id, row.id), active));
      if (!model.removing) tile(p, 'social-close', x, at(row.buttons.length), w - 2 * INNER, hit, 'Close', () => actions.act('close'));
    } else renderGrid();
    parts = [...kit.items].filter(it => !before.has(it));
    if (shown) kit.reveal(parts, revealOptions);
  }
  function renderGrid() {
    if (mobile) panelSwitcher(ctx, { id: 'social', selected: tab, tabs: [{ key: 'options', label: 'Options' }, { key: 'list', label: 'List' }],
      onSelect(key) { if (tab !== key) { tab = key; render(); } } });
    if (!mobile || tab === 'options') {
      const p = panel(left, 'social-options', model.title);
      model.options.forEach(({ id, label }, i) => tile(p, `social-${id}`, left.x, start + hit / 2 + i * (hit + gap), left.w - 2 * INNER, hit, label,
        () => { tab = 'list'; actions.choose(id); }, id === model.selected));
    }
    if (!mobile || tab === 'list') {
      const p = panel(wide, 'social-list', model.heading), inner = wide.w - 2 * INNER;
      const pitch = hit + gap, scan = model.selected === 'scan';
      const listTop = start + (scan ? pitch : 0), room = bottom - listTop + gap;
      if (model.code) {
        const h = bottom - start, size = Math.min(inner - 2 * INNER, h - pitch, 400);
        const card = part(kit, 'social-qr', wide.x, start + h / 2, inner, h, (g, W, H) => {
          const y = (H - size - pitch) / 2;
          g.drawImage(model.code.qr, (W - size) / 2, y, size, size);
          text(g, model.code.value, W / 2, y + size + gap + hit * .78, { size: m.H1, align: 'center', color: palette.text });
        }, undefined, { kind: 'plate', noMat: true });
        card.panel = p;
      }
      if (scan) {
        tile(p, 'social-entry', wide.x, start + hit / 2, inner, hit, model.query || 'Enter friend code or handle', actions.enter);
        if (model.camera && !model.query) {
          const size = Math.min(inner, bottom - listTop - pitch, 360);
          const frame = part(kit, 'social-camera', wide.x, listTop + size / 2, size, size, (g, W, H) => {
            rr(g, 0, 0, W, H, 24); g.fillStyle = palette.rowFill; g.fill();
            g.strokeStyle = palette.highlight; g.lineWidth = 5;
            for (const x of [1, -1]) for (const y of [1, -1]) {
              g.save(); g.translate(W / 2, H / 2); g.scale(x, y); g.beginPath();
              g.moveTo(W * .22, H * .4); g.lineTo(W * .4, H * .4); g.lineTo(W * .4, H * .22); g.stroke(); g.restore();
            }
          }, undefined, { kind: 'plate', noMat: true });
          frame.panel = p;
          tile(p, 'social-capture', wide.x, listTop + size + gap + hit / 2, size, hit, 'Scan QR', actions.scan, true);
        }
      }
      if (model.selected === 'defaults') {
        const bw = mobile ? 174 : 235;
        model.rows.forEach((row, i) => {
          const y = listTop + hit / 2 + i * pitch, b = row.buttons[0];
          tile(p, `default-${row.id}`, wide.x - (bw + gap) / 2, y, inner - bw - gap, hit, row.label);
          tile(p, `social-${b.id}-${row.id}`, wide.x + (inner - bw) / 2, y, bw, hit, b.label, () => actions.act(b.id, row.id), b.active);
        });
        return;
      }
      const min = mobile ? 280 : m.id === 'vr' ? 300 : 245;
      const lines = model.rows.length > 2 && room - (model.rows.length > 4 ? pitch : 0) >= 2 * (min + gap) ? 2 : 1;
      const count = lines * 2, paged = model.rows.length > count;
      const w = (inner - gap) / 2, h = Math.min(w * 1.3, (room - (paged ? pitch : 0)) / lines - gap);
      offset = Math.min(offset, Math.max(0, Math.ceil((model.rows.length - count) / 2) * 2));
      if (!model.rows.length && !model.code && (!scan || model.query)) tile(p, 'social-empty', wide.x, listTop + hit / 2, inner, hit, model.empty);
      model.rows.slice(offset, offset + count).forEach((athlete, i) => {
        const x = wide.x + (i % 2 - .5) * (w + gap), y = listTop + h / 2 + Math.floor(i / 2) * (h + gap);
        const card = athleteCard(ctx, { id: `social-card-${athlete.id}`, x, y, w, h, athlete, onSelect: () => actions.act('open', athlete.id) });
        card.panel = p;
      });
      if (paged) for (const dir of [-1, 1]) {
        const name = dir < 0 ? 'up' : 'down', disabled = dir < 0 ? !offset : offset + count >= model.rows.length;
        const arrow = homeV2Chevron(ctx, 'social-' + name, wide.x + dir * pitch / 2, bottom - hit / 2, name, disabled, () => { if (!disabled) { offset += 2 * dir; render(); } });
        arrow.panel = p;
      }
    }
  }
  render();
  const phoneWindow = menu.xr?.active ? null : globalThis.window; // g3w1d: rotation can cross portrait/desktop.
  const resize = () => render();
  phoneWindow?.addEventListener('resize', resize);
  return { get parts() { return parts; }, update: render,
    reveal(opts) { shown = true; revealOptions = opts; kit.reveal(parts, opts); },
    remove() { removed = true; phoneWindow?.removeEventListener('resize', resize); clear(); } };
}
