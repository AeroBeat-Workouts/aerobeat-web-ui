// @ts-check
// Approved Avatar body only. Catalogue, policy, selection, identity and outcomes belong to the host.
import { part, T, rr, glyph, fitText, wrapLines, palette, strokeWidth, disableTarget,
  panelSwitcher, NARROW, movingPart, scrollMotion, attachScrollTicker, homeV2Chevron,
  crown, lockBadgeLayout } from '../../menu-kit/index.js';
import { paintAvatarIcon } from './avatar-art.js';

/**
 * @param {{kit:object,menu?:object}} context Existing host kit/runtime.
 * @param {{model:import('./avatar-contracts.js').AvatarModel,actions:import('./avatar-contracts.js').AvatarActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createAvatarScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, latest = model, removed = false, revealed = false, revealOptions, tab = 'avatar', narrowTab = 'edit', offset = 0;
  const ctx = { kit, menu }, PAD = 24, sig = value => JSON.stringify(value);
  function geometry(s) {
    const m = kit.metrics, L = kit.layout, c = L.centre, narrow = m.id === 'mobile';
    const gap = c.top - (L.headerY + L.headerH / 2), top = narrow ? c.top + NARROW.sectionH + gap : c.top;
    const slots = narrow ? [{ x: c.x, w: c.w }, { x: c.x, w: c.w }, { x: c.x, w: c.w }]
      : m.id === 'vr' ? [{ x: 285, w: 530 }, { x: 800, w: 460 }, { x: 1315, w: 530 }] : L.columns([530, 460, 530]);
    return { m, c, narrow, top, bottom: c.bottom, slots,
      shape: sig([m, c.x, c.w, top, c.bottom, slots, narrow ? narrowTab : '', tab, s.figure?.style,
        s.models.map(x => x.id), s.colours.map(x => [x.id, x.options.map(v => v.id)]), s.sections.map(x => [x.id, x.kind, x.icons.map(v => v.id)])]) };
  }
  function install(next) {
    const saved = offset; let candidate;
    try { candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offset = saved; throw error; }
    const prior = current; current = candidate; latest = next; prior?.remove();
  }
  function selectTab(key, narrow = false) {
    if (removed || key === (narrow ? narrowTab : tab)) return;
    const previous = narrow ? narrowTab : tab, saved = offset;
    if (narrow) narrowTab = key; else { tab = key; offset = 0; }
    try { install(latest); } catch (error) { if (narrow) narrowTab = previous; else tab = previous; offset = saved; throw error; }
  }
  function buildBody(initial) {
    let snapshot = initial, dead = false, stopTick, motion, figure;
    const geo = geometry(initial), { m, narrow, top, bottom, slots } = geo, H = bottom - top, hit = m.TARGET_MIN, pitch = hit + m.TARGET_GAP;
    const before = new Set(kit.items), owned = [], bindings = [], gates = [], moving = new Set(), motions = new Set();
    const plate = (name, x, y, w, h, draw, onSelect, extra = {}) => part(kit, name, x, y, w, h, draw, onSelect, { kind: 'plate', noMat: true, depth: 1.69, ...extra });
    const fit = (g, label, x, y, size, max, options = {}) => fitText(g, label ?? '', x, y, { size, minSize: m.TEXT_MIN, max: Math.max(0, max), color: palette.text, ...options });
    const ring = (g, W, h) => { rr(g, 1.5, 1.5, W - 3, h - 3, 15); g.strokeStyle = palette.highlight; g.lineWidth = strokeWidth(3, m); g.stroke(); };
    const rowFill = (g, W, h, on) => { rr(g, 0, 0, W, h, 16); g.fillStyle = on ? palette.selectedFill : palette.rowFill; g.fill(); if (on) ring(g, W, h); };
    function bind(it, read) { bindings.push({ it, read, value: sig(read(snapshot)) }); return it; }
    function panel(name, slot, draw, read) { return bind(part(kit, name, slot.x, (top + bottom) / 2, slot.w, H, draw, undefined, { v2Centre: true }), read); }
    function guard(it, blocked, locked = () => false) { gates.push({ it, blocked, locked }); return it; }
    function sync() {
      for (const { it, blocked, locked } of gates) {
        const lock = locked(), change = it.locked !== lock; it.locked = lock;
        const clipped = it.hidden || Boolean(it.scrollViewports && (motion?.busy || !it.scrollViewports.some(v => it.x - it.w / 2 >= v.x - 0.01 && it.x + it.w / 2 <= v.x + v.w + 0.01 && it.y - it.h / 2 >= v.y - 0.01 && it.y + it.h / 2 <= v.y + v.h + 0.01)));
        const changed = disableTarget(menu, it, Boolean(blocked() || clipped));
        if (change || changed) it.redraw();
      }
    }
    function remove() { if (dead) return; dead = true; stopTick?.(); for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); } moving.clear(); motions.clear(); }
    const iconBlocked = (entry, achievement) => Boolean(snapshot.disabled || entry.disabled || !actions.chooseIcon || (achievement && entry.earned !== true));
    function iconAction(read, achievement, nativePart, input) {
      const entry = read(snapshot);
      if (!dead && !removed && !nativePart.disabled && !entry.locked && !iconBlocked(entry, achievement)) actions.chooseIcon?.(entry.id, nativePart, input);
    }
    function list(owner, slot, rowTop, specs) {
      const inner = slot.w - PAD * 2, full = bottom - PAD - rowTop;
      let total = 0; const tops = specs.map(sp => { const y = total; total += sp.h + (sp.after ?? m.TARGET_GAP); return y; });
      if (specs.length) total -= specs.at(-1).after ?? m.TARGET_GAP;
      const overflow = total > full + 0.5, height = full - (overflow ? hit + m.TARGET_GAP : 0);
      if (height < hit && specs.length) throw new RangeError(`Avatar list needs ${hit}px row plus arrows; only ${height}px remains`);
      let limit = 0; while (limit < specs.length - 1 && total - tops[limit] > height + 0.5) limit++;
      const pos = v => { const i = Math.floor(v); return i >= limit ? tops[limit] ?? 0 : tops[i] + (tops[i + 1] - tops[i]) * (v - i); };
      const viewport = { x: slot.x - inner / 2, y: rowTop, w: inner, h: height };
      const entries = specs.flatMap((sp, i) => sp.make(slot.x, rowTop + tops[i] + sp.h / 2, inner).map(({ it, dx = 0 }) => {
        it.panel = owner; it.scrollViewports = [viewport]; return { it, dx, i, h: sp.h, place: movingPart(ctx, it, viewport, moving) };
      }));
      motion = scrollMotion(menu, offset, limit, value => { offset = value; }, (v, busy) => {
        entries.forEach(e => { e.place(slot.x + e.dx, rowTop + tops[e.i] + e.h / 2 - pos(v), busy); });
        // movingPart owns clipping; reapply independent host guards without changing its artwork fade.
        for (const { it, blocked } of gates) if (entries.some(e => e.it === it) && blocked()) disableTarget(menu, it, true);
      }, motions, owner, { axis: 'y', viewports: [viewport], stops: tops.length ? tops.slice(0, limit + 1) : [0], owner, depth: entries[0]?.it.depth });
      if (overflow) {
        const dx = Math.max(55, pitch / 2), y = rowTop + height + m.TARGET_GAP + hit / 2;
        motion.arrows = ['up', 'down'].map((dir, i) => { const it = homeV2Chevron(ctx, `avatar-icons-${dir}`, slot.x + (i ? dx : -dx), y, dir, false,
          () => { if (!dead && !removed) motion.move(i ? 1 : -1); }); it.panel = owner; moving.add(it); return it; });
      }
      motion.reset(offset);
    }
    function editPanel(slot) {
      const inner = slot.w - PAD * 2, rowTop = top + PAD + pitch;
      const owner = panel('avatar-edit', slot, () => {}, () => null);
      ['avatar', 'icon'].forEach((key, i) => {
        const w = (inner - m.TARGET_GAP) / 2;
        const it = plate(`avatar-tab-${key}`, slot.x + (i ? 1 : -1) * (w + m.TARGET_GAP) / 2, top + PAD + hit / 2, w, hit, (g, W, h) => {
          rr(g, 1, 1, W - 2, h - 2, 16); g.fillStyle = tab === key ? palette.selectedFill : 'transparent'; g.fill();
          if (tab !== key) { g.strokeStyle = palette.divider; g.lineWidth = strokeWidth(2, m); g.stroke(); }
          fit(g, key === 'avatar' ? 'Avatar' : 'Icon', W / 2, h / 2 + m.H3 * 0.36, m.H3, W - 16, { align: 'center', color: tab === key ? palette.highlight : palette.text });
        }, () => { if (!dead && !removed) selectTab(key); }); it.panel = owner;
      });
      const specs = [];
      if (tab === 'avatar') {
        // Preserve authored stacked models, compact to a row only if all supplied rows then fit.
        const n = snapshot.models.length, compact = rowTop + (n + snapshot.colours.length) * pitch - m.TARGET_GAP > bottom - PAD;
        const cols = compact ? Math.max(1, Math.min(n, Math.floor((inner + m.TARGET_GAP) / (hit + m.TARGET_GAP)))) : 1;
        for (let start = 0; start < n; start += cols) {
          const indices = Array.from({ length: Math.min(cols, n - start) }, (_, i) => start + i);
          specs.push({ h: hit, make: (x, y, w) => indices.map((index, k) => {
            const read = s => s.models[index], width = (w - (cols - 1) * m.TARGET_GAP) / cols, dx = -w / 2 + width / 2 + k * (width + m.TARGET_GAP);
            const blocked = () => Boolean(snapshot.disabled || read(snapshot).disabled || !actions.chooseModel);
            const it = bind(plate(`avatar-model-${read(snapshot).id}`, x + dx, y, width, hit, (g, W, h) => {
              const entry = read(snapshot), ink = entry.selected ? palette.highlight : palette.text; rowFill(g, W, h, entry.selected);
              modelGlyph(g, 40, h / 2, entry.style === 'female', ink, m);
              fit(g, entry.label, 76, h / 2 + m.BODY * 0.36, m.BODY, W - 76 - 48, { color: ink });
              if (entry.selected) glyph(g, 'check', W - 30, h / 2, 11, palette.highlight);
            }, (nativePart, input) => { if (!dead && !removed && !nativePart.disabled && !blocked()) actions.chooseModel?.(read(snapshot).id, nativePart, input); }), read);
            it.modelId = read(snapshot).id; guard(it, blocked); return { it, dx };
          }) });
        }
        snapshot.colours.forEach((group, groupIndex) => {
          const maxCols = Math.max(1, Math.floor((inner * 0.7 + m.TARGET_GAP) / pitch));
          for (let start = 0; start < group.options.length; start += maxCols) {
            const indices = Array.from({ length: Math.min(maxCols, group.options.length - start) }, (_, i) => start + i);
            specs.push({ h: hit, make: (x, y, w) => {
              const room = w - indices.length * pitch;
              const label = bind(plate(`avatar-colour-label-${group.id}-${start}`, x - w / 2 + room / 2, y, Math.max(1, room), hit, (g, W, h) => {
                const live = snapshot.colours[groupIndex]; fit(g, live.label, 0, h / 2 - 3, m.BODY, W);
                fit(g, live.options.find(v => v.selected)?.label, 0, h / 2 + m.TEXT_MIN * 1.2, m.TEXT_MIN, W, { weight: 400, color: palette.mutedText });
              }), s => s.colours[groupIndex]);
              return [{ it: label, dx: -w / 2 + room / 2 }, ...indices.map((index, k) => {
                const read = s => s.colours[groupIndex].options[index], dx = w / 2 - hit / 2 - (indices.length - 1 - k) * pitch;
                const blocked = () => Boolean(snapshot.disabled || read(snapshot).disabled || !actions.chooseColour);
                const it = bind(plate(`avatar-colour-${groupIndex}-${index}`, x + dx, y, hit, hit, (g, W, h) => {
                  const entry = read(snapshot); rowFill(g, W, h, entry.selected);
                  g.beginPath(); g.arc(W / 2, h / 2, Math.min(25, hit / 2 - strokeWidth(2, m)), 0, 7); g.fillStyle = entry.color; g.fill(); g.strokeStyle = 'rgba(11,69,102,0.45)'; g.lineWidth = strokeWidth(2, m); g.stroke();
                  if (entry.selected) glyph(g, 'check', W / 2, h / 2, 9, '#0B4566');
                }, (nativePart, input) => { if (!dead && !removed && !nativePart.disabled && !blocked()) actions.chooseColour?.(group.id, read(snapshot).id, nativePart, input); }), read);
                it.colourGroupId = group.id; it.colourId = read(snapshot).id; guard(it, blocked); return { it, dx };
              })];
            } });
          }
        });
      } else snapshot.sections.forEach((section, sectionIndex) => {
        specs.push({ h: 50, after: 12, make: (x, y, w) => [{ it: bind(plate(`avatar-sec-${section.id}`, x, y, w, 50, (g, W, h) => {
          const live = snapshot.sections[sectionIndex];
          const tw = T(g, live.label, 0, h / 2 + m.H3 * 0.36, { size: m.H3, color: palette.text, max: W - (live.note ? 100 : 0) });
          if (live.kind === 'paid' && live.icons.some(v => v.locked)) crown(g, tw + 28, h / 2, 14);
          if (live.note) fit(g, live.note, W, h / 2 + m.TEXT_MIN * 0.36, m.TEXT_MIN, W - tw - 60, { align: 'right', weight: 400, color: palette.mutedText });
        }), s => s.sections[sectionIndex]) }] });
        const achievement = section.kind === 'achievements', cols = Math.max(1, Math.min(4, Math.floor((inner + m.TARGET_GAP) / pitch)));
        for (let start = 0; start < section.icons.length; start += achievement ? 1 : cols) {
          const indices = Array.from({ length: Math.min(achievement ? 1 : cols, section.icons.length - start) }, (_, i) => start + i);
          specs.push({ h: hit, make: (x, y, w) => indices.map((index, k) => {
            const read = s => s.sections[sectionIndex].icons[index], width = achievement ? w : hit, dx = achievement ? 0 : (k - (cols - 1) / 2) * pitch;
            const it = bind(plate(`avatar-${achievement ? 'ach' : 'icon'}-${read(snapshot).id}`, x + dx, y, width, hit, (g, W, h) => {
              const entry = read(snapshot); rowFill(g, W, h, entry.selected);
              if (achievement) {
                paintAvatarIcon(g, entry, 42, h / 2, 25, m);
                const block = m.BODY * 1.05 + m.TEXT_MIN * 1.25, y0 = (h - block) / 2;
                fit(g, entry.label, 84, y0 + m.BODY * 0.85, m.BODY, W - 140, { color: entry.earned === true ? palette.text : palette.mutedText });
                fit(g, entry.detail, 84, y0 + m.BODY * 1.05 + m.TEXT_MIN * 0.95, m.TEXT_MIN, W - 140, { weight: 400, color: entry.earned === true ? palette.mutedText : palette.text });
                glyph(g, entry.earned === true ? 'check' : 'lock', W - 30, h / 2, 11, entry.earned === true ? palette.highlight : palette.mutedText);
              } else {
                const b = entry.locked ? lockBadgeLayout(W, h, m) : null;
                // Maximise the existing artwork inside the lower-left corner, outside
                // the actual badge disc (including stroke). Art's own stroke is reserved too.
                let radius = 25, x = W / 2, y = h / 2 + 1;
                if (b) {
                  const stroke = strokeWidth(0, m) / 2, badgeExtent = Math.max(b.cx - b.left, b.right - b.cx, b.cy - b.top, b.bottom - b.cy);
                  let low = 0, high = Math.min(25, W / 2 - stroke, h / 2 - stroke);
                  for (let i = 0; i < 16; i++) {
                    const r = (low + high) / 2, extent = r + stroke;
                    if (Math.hypot(b.cx - extent, b.cy - (h - extent)) >= badgeExtent + extent) low = r; else high = r;
                  }
                  radius = low; x = radius + stroke; y = h - radius - stroke;
                }
                if (radius <= 0) throw new RangeError('Avatar icon has no drawable space outside actual locked badge bounds');
                paintAvatarIcon(g, entry, x, y, radius, m);
              }
            }, (nativePart, input) => iconAction(read, achievement, nativePart, input), { locked: Boolean(read(snapshot).locked) }), read);
            it.iconId = read(snapshot).id;
            guard(it, () => iconBlocked(read(snapshot), achievement), () => Boolean(read(snapshot).locked)); return { it, dx };
          }) });
        }
      });
      list(owner, slot, rowTop, specs);
    }
    function ghostPanel(slot) {
      panel('avatar-ghost', slot, (g, W) => {
        fit(g, snapshot.ghostTitle, PAD, PAD + 45, m.H2, W - PAD * 2);
        wrapLines(g, snapshot.ghostCaption ?? '', W - PAD * 2, { size: m.TEXT_MIN, weight: 400 }).slice(0, 2).forEach((line, i) => fit(g, line, PAD, 104 + i * 32, m.TEXT_MIN, W - PAD * 2, { weight: 400, color: palette.mutedText }));
        if (!snapshot.figure) return;
        const glow = snapshot.figure.glow, k = Math.max(0, Math.min(1, (H - PAD - 145) / 481)), local = y => 145 + (y - 145) * k;
        const rg = g.createRadialGradient(W / 2, local(330), 10 * k, W / 2, local(330), 230 * k);
        g.save(); g.fillStyle = glow; g.globalAlpha = 0.53; rg.addColorStop(0, glow); rg.addColorStop(1, 'transparent'); g.fillStyle = rg; g.fillRect(0, local(150), W, local(610) - local(150)); g.restore();
        g.beginPath(); g.ellipse(W / 2, local(600), 150 * k, 26 * k, 0, 0, 7); g.save(); g.globalAlpha = 0.33; g.fillStyle = glow; g.fill(); g.restore(); g.lineWidth = strokeWidth(3, m); g.strokeStyle = glow; g.stroke();
      }, s => [s.ghostTitle, s.ghostCaption, s.figure?.glow, Boolean(s.figure)]);
      figure = buildFigure(kit, menu, slot.x, top, H, () => snapshot.figure, () => snapshot.previewTime);
    }
    function profilePanel(slot) {
      panel('avatar-profile', slot, (g, W) => {
        const p = snapshot.profile, inner = W - PAD * 2;
        fit(g, p.title, PAD, PAD + 45, m.H2, inner);
        const cardTop = 100; rr(g, PAD, cardTop, inner, H - cardTop - PAD, 18); g.fillStyle = palette.cardFill; g.fill();
        const ix = PAD + 80, iy = cardTop + 80;
        g.beginPath(); g.arc(ix, iy, 56, 0, 7); g.fillStyle = palette.rowFill; g.fill();
        if (p.glow) { g.lineWidth = strokeWidth(4, m); g.strokeStyle = p.glow; g.stroke(); }
        paintAvatarIcon(g, p.icon, ix, iy, 40, m);
        const tx = ix + 80, room = PAD + inner - 24 - tx;
        fit(g, p.name, tx, iy - 6, m.H3, room); fit(g, p.tier, tx, iy + 30, m.TEXT_MIN, room, { weight: 400, color: palette.mutedText });
        const sy = cardTop + 160;
        rr(g, PAD + 24, sy, inner - 48, 64, 14); g.fillStyle = palette.rowFill; g.fill();
        const statW = (inner - 88) / Math.max(1, p.stats.length);
        p.stats.forEach((value, i) => fit(g, value.label, PAD + 44 + i * statW, sy + 45, i ? m.TEXT_MIN : m.BODY, statW - 12, { color: i ? palette.mutedText : palette.highlight }));
        const ay = sy + 114; fit(g, p.activityTitle, PAD + 24, ay, m.H3, inner - 48);
        const rowH = Math.max(66, m.TEXT_MIN * 2.5), max = Math.max(0, Math.floor((H - PAD - ay - 20) / rowH));
        p.activity.slice(0, max).forEach((value, i) => { const y = ay + 46 + i * rowH; fit(g, value.title, PAD + 24, y, m.TEXT_MIN + 5, inner - 48); fit(g, value.detail, PAD + 24, y + 28, m.TEXT_MIN, inner - 48, { weight: 400, color: palette.mutedText }); });
        if (p.status) fit(g, p.status, PAD + 24, ay + 46, m.TEXT_MIN, inner - 48, { weight: 400, color: palette.mutedText });
      }, s => s.profile);
    }
    try {
      panelSwitcher(ctx, { id: 'avatar', tabs: [{ key: 'edit', label: 'Customise' }, { key: 'ghost', label: 'Ghost' }, { key: 'profile', label: 'Profile' }], selected: narrowTab,
        onSelect: key => { if (!dead && !removed) selectTab(key, true); } });
      if (!narrow || narrowTab === 'edit') editPanel(slots[0]);
      if (!narrow || narrowTab === 'ghost') ghostPanel(slots[1]);
      if (!narrow || narrowTab === 'profile') profilePanel(slots[2]);
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      sync(); if (motions.size) stopTick = attachScrollTicker(menu, motions, moving);
    } catch (error) { for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it); remove(); throw error; }
    return { parts: owned, matches(next) { return geometry(next).shape === geo.shape; },
      update(next) {
        const prior = snapshot; snapshot = next; latest = next;
        for (const binding of bindings) { const value = sig(binding.read(next)); if (value !== binding.value) { binding.value = value; binding.it.redraw(); } }
        if (sig(prior.figure) !== sig(next.figure)) figure?.redraw();
        if (prior.previewTime !== next.previewTime || sig(prior.figure) !== sig(next.figure)) figure?.place();
        sync();
      }, reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model);
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { if (current.matches(next)) current.update(next); else install(next); } },
    remove() { if (!removed) { removed = true; current.remove(); } } };
}

function modelGlyph(g, cx, cy, female, ink, m) {
  g.save(); g.fillStyle = ink; g.strokeStyle = ink; g.lineCap = 'round'; g.lineWidth = strokeWidth(6, m);
  g.beginPath(); g.arc(cx, cy - 16, 8, 0, 7); g.fill();
  if (female) { g.beginPath(); g.arc(cx + 9, cy - 19, 4, 0, 7); g.fill(); }
  g.beginPath(); g.moveTo(cx - (female ? 9 : 12), cy - 3); g.lineTo(cx + (female ? 9 : 12), cy - 3); g.moveTo(cx, cy - 3); g.lineTo(cx, cy + 10); g.moveTo(cx, cy + 10); g.lineTo(cx - 7, cy + 22); g.moveTo(cx, cy + 10); g.lineTo(cx + 7, cy + 22); g.stroke(); g.restore();
}
const BONES = { upper: [70, 28], fore: [64, 24], thigh: [110, 38], shin: [104, 32] };
function previewPose(female, t, cx) {
  const shoulder = female ? 44 : 54, hipWidth = female ? 27 : 22, sway = Math.sin(t * 1.6) * 6, bob = Math.sin(t * 3.2) * 3;
  const out = { head: [cx + sway, 382 + bob], hair: [cx + sway + 30, 374 + bob], torso: [cx + sway * 0.7, 498 + bob, sway * 0.5] };
  const dir = (side, deg) => { const a = deg * Math.PI / 180; return [side * Math.sin(a), Math.cos(a)]; };
  const add = (p, d, length) => [p[0] + d[0] * length, p[1] + d[1] * length];
  for (const side of [-1, 1]) {
    const key = side < 0 ? 'l' : 'r', ph = side < 0 ? 0 : Math.PI, sh = [cx + sway * 0.7 + side * shoulder, 438 + bob];
    const up = 20 + 55 * (0.5 - 0.5 * Math.cos(t * 1.8 + ph)), fore = up + 10 + 25 * (0.5 - 0.5 * Math.cos(t * 1.8 + ph + 0.7));
    const elbow = add(sh, dir(side, up), 70), wrist = add(elbow, dir(side, fore), 64);
    out[`upper-${key}`] = [sh, elbow]; out[`fore-${key}`] = [elbow, wrist]; out[`hand-${key}`] = wrist;
    const hip = [cx + sway * 0.5 + side * hipWidth, 568 + bob], foot = [cx + side * (hipWidth + 8), 772];
    const dx = foot[0] - hip[0], dy = foot[1] - hip[1], length = Math.hypot(dx, dy), d = Math.min(213.5, length), ux = dx / length, uy = dy / length;
    const ca = Math.max(-1, Math.min(1, (110 ** 2 + d * d - 104 ** 2) / (220 * d))), sa = Math.sqrt(1 - ca * ca);
    let px = -uy, py = ux; if (px * side < 0) { px = -px; py = -py; }
    const knee = [hip[0] + 110 * (ux * ca + px * sa), hip[1] + 110 * (uy * ca + py * sa)];
    out[`thigh-${key}`] = [hip, knee]; out[`shin-${key}`] = [knee, foot]; out[`foot-${key}`] = [foot[0] + side * 10, 786];
  }
  return out;
}
function paintPill(g, W, H, fill, stripe) {
  const r = Math.min(W, H) / 2; rr(g, 0, 0, W, H, r); g.fillStyle = fill; g.fill();
  if (stripe) { g.save(); rr(g, 0, 0, W, H, r); g.clip(); g.fillStyle = stripe; g.fillRect(0, H * 0.3, W, H * 0.09); g.fillRect(W * 0.44, H * 0.3, W * 0.12, H * 0.55); g.restore(); }
  g.save(); rr(g, 0, 0, W, H, r); g.clip(); g.fillStyle = 'rgba(255,255,255,0.22)'; if (W >= H) g.fillRect(0, 0, W, H * 0.32); else g.fillRect(0, 0, W * 0.3, H); g.restore();
}
function buildFigure(kit, menu, cx, top, H, read, time) {
  const style = read()?.style, female = style === 'female', parts = {}, k = Math.max(0, Math.min(1, (H - 24 - 145) / 481)), depth = 1.7;
  if (!style || k <= 0) return { place() {}, redraw() {} };
  const pill = (key, w, h, paint, z = depth) => { parts[key] = kit.add({ kind: 'plate', noMat: true, name: `avatar-fig-${key}`, x: cx, y: top + H / 2, w: w * k, h: h * k, depth: z, draw: paint }); };
  const suit = (g, W, h) => paintPill(g, W, h, read().suit);
  for (const side of ['l', 'r']) {
    for (const bone of Object.keys(BONES)) pill(`${bone}-${side}`, BONES[bone][0] + BONES[bone][1] * 0.6, BONES[bone][1], suit, depth - (bone === 'upper' || bone === 'fore' ? 0.02 : 0));
    pill(`hand-${side}`, 38, 38, (g, W) => { g.beginPath(); g.arc(W / 2, W / 2, W / 2 - 2, 0, 7); g.fillStyle = read().accent; g.fill(); }, depth - 0.03);
    pill(`foot-${side}`, 58, 28, (g, W, h) => paintPill(g, W, h, read().accent), depth - 0.01);
  }
  pill('torso', female ? 72 : 86, 168, (g, W, h) => paintPill(g, W, h, read().suit, read().accent), depth + 0.01);
  if (female) pill('hair', 38, 38, (g, W) => { g.beginPath(); g.arc(W / 2, W / 2, W / 2 - 2, 0, 7); g.fillStyle = read().accent; g.fill(); }, depth + 0.02);
  pill('head', 78, 78, (g, W) => { g.beginPath(); g.arc(W / 2, W / 2, W / 2 - 2, 0, 7); g.fillStyle = read().suit; g.fill(); rr(g, W * 0.2, W * 0.36, W * 0.6, W * 0.2, W * 0.1); g.fillStyle = read().glow; g.fill(); }, depth - 0.01);
  function place() {
    const t = time(), visible = Number.isFinite(t) && t !== null;
    for (const it of Object.values(parts)) { it.hidden = !visible; if (it.root) it.root.enabled = visible && it.show > 0.001; }
    if (!visible) return;
    const p = previewPose(female, t, cx), world = menu.context;
    const put = (it, x, y, deg = 0) => { if (!it?.alive || it.removing) return; it.x = cx + (x - cx) * k; it.y = top + 145 + (y - 343) * k; it.base.copy(world.worldAt(it.x, it.y, it.depth)); it.inner.setLocalEulerAngles(0, 0, deg); if (it.show >= 0.99) it.root.setPosition(it.base); };
    put(parts.head, ...p.head); if (parts.hair) put(parts.hair, ...p.hair); put(parts.torso, ...p.torso);
    for (const side of ['l', 'r']) { for (const bone of Object.keys(BONES)) { const [a, b] = p[`${bone}-${side}`]; put(parts[`${bone}-${side}`], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0]) * 180 / Math.PI); } put(parts[`hand-${side}`], ...p[`hand-${side}`]); put(parts[`foot-${side}`], ...p[`foot-${side}`]); }
  }
  place(); return { place, redraw() { for (const it of Object.values(parts)) it.redraw(); } };
}
