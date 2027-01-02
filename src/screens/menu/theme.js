// @ts-check
// Canonical Theme list/preview body. Catalog, policy and actual theme changes are host-owned.
import { part, button, disableTarget, movingPart, scrollMotion, attachScrollTicker,
  panelSwitcher, NARROW, homeV2Chevron, T, FONT, palette, rr, clipped,
  coverRect, wrapLines, strokeWidth, crownBadge, lockBadge, lockBadgeLayout, hoverTip, modalPopup } from '../../menu-kit/index.js';
import { hasHostStatus, hostStatus } from './host-status.js';

/**
 * @param {{kit:object,menu?:object}} context Existing host kit/runtime.
 * @param {{model:import('./theme-contracts.js').ThemeModel,actions:import('./theme-contracts.js').ThemeActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createThemeScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, latest = model, removed = false, revealed = false, revealOptions, tab = 'list', offset = 0;
  const PAD = 24, ctx = { kit, menu };
  /** Unlock notice copy: achievement name, how to earn it, optional progress and sign-in hint. */
  const noticeCopy = lock => [lock.howTo, lock.progress, lock.signIn === true ? 'Sign in to earn' : null]
    .filter(line => typeof line === 'string' && line.trim())
    // Keep the seasonal range together instead of orphaning its last day in VR.
    .flatMap(line => kit.metrics.id === 'vr' ? line.split(/\s+(?=[A-Za-z]+ \d{1,2} [–-] [A-Za-z]+ \d{1,2}$)/) : [line]);
  function geometry(s) {
    const m = kit.metrics, L = kit.layout, c = L.centre, narrow = m.id === 'mobile';
    const barGap = c.top - (L.headerY + L.headerH / 2);
    const top = narrow && !m.phonePortrait ? c.top + NARROW.sectionH + barGap : c.top;
    const bottom = m.phonePortrait && !s.showBack ? L.bottom - L.inset : c.bottom;
    const gap = Math.max(32, m.TARGET_GAP);
    const list = { x: narrow ? c.x : c.x - 280 - gap / 2, w: narrow ? c.w : 760 };
    const preview = { x: narrow ? c.x : c.x + 380 + gap / 2, w: narrow ? c.w : 560 };
    const status = hasHostStatus(s);
    const catalogBottom = bottom - PAD - (status ? m.TARGET_MIN + m.TARGET_GAP : 0);
    const rowTop = top + PAD + m.TARGET_MIN + m.TARGET_GAP, room = catalogBottom - rowTop;
    const count = s.themes.length;
    // A nearly complete card paints a lock but movingPart rejects clipped hits. Fit whole cards
    // above the arrows, allowing a small reduction in artwork height rather than clipping the title.
    const preferred = Math.max(142, m.TARGET_MIN), available = room - m.TARGET_MIN;
    const slots = Math.max(1, Math.floor(available / (Math.max(132, m.TARGET_MIN) + m.TARGET_GAP)));
    const paged = !m.phonePortrait && count * (preferred + m.TARGET_GAP) - m.TARGET_GAP > room + 0.5;
    const rowH = paged ? Math.min(preferred, Math.max(m.TARGET_MIN, Math.floor(available / slots) - m.TARGET_GAP)) : preferred;
    const pitch = rowH + m.TARGET_GAP;
    const visible = count * pitch - m.TARGET_GAP <= room + 0.5 ? count
      : m.phonePortrait ? (room + m.TARGET_GAP) / pitch
      : Math.max(1, Math.floor((room - m.TARGET_MIN + 0.5) / pitch));
    return { m, L, c, narrow, top, bottom, list, preview, status, catalogBottom, rowH, pitch, rowTop, visible, limit: Math.max(0, count - visible),
      shape: [m.id, ...Object.values(m), L.left, L.footerY, c.x, c.w, top, bottom, narrow ? tab : '', Boolean(s.showBack), s.message || '', s.error || '', ...s.themes.map(t => `${t.id}${unlockable(t) ? ':lock' : ''}`)] };
  }
  function install(next) {
    const saved = offset; let candidate;
    try { candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offset = saved; throw error; }
    const prior = current; current = candidate; latest = next; prior?.remove();
  }
  // An achievement lock names what unlocks the row; the current theme is never shown locked.
  function unlockable(entry) { return Boolean(entry.lock && !entry.current); }
  function changeTab(next) {
    if (removed || next === tab) return;
    const prior = tab; tab = next;
    try { install(latest); } catch (error) { tab = prior; throw error; }
  }
  function buildBody(initial) {
    let snapshot = initial, dead = false, stopTick, motion, previewPanel, switchPart, back, notice;
    const geo = geometry(snapshot), { m, L, c, narrow, top, bottom, list, preview, status, catalogBottom, rowH, pitch, rowTop, visible, limit } = geo;
    const before = new Set(kit.items), owned = [], bindings = [], motions = new Set(), moving = new Set();
    const chosen = () => snapshot.themes.find(t => t.selected);
    // Portrait Pro rows use the kit's Premium guard; achievement locks open the unlock notice instead.
    const rowLocked = entry => Boolean(m.phonePortrait && !entry.current && !unlockable(entry) && !snapshot.switchRestriction
      && (snapshot.switchLocked === true || entry.proLocked === true));
    const crowned = entry => Boolean(!entry.current && (entry.proLocked === true
      || (m.phonePortrait && !snapshot.switchRestriction && snapshot.switchLocked === true)));
    const shaded = entry => Boolean(!rowLocked(entry) && (unlockable(entry) || crowned(entry)));
    const browseBlocked = entry => unlockable(entry) ? Boolean(snapshot.disabled || entry.disabled)
      : Boolean(snapshot.disabled || entry.disabled || !actions.selectTheme
      || (m.phonePortrait && (snapshot.switchRestriction || !actions.switchTheme)));
    // A per-row Pro lock guards Switch exactly like the host-wide switchLocked flag.
    const switchPro = entry => Boolean(entry && !entry.current && !unlockable(entry) && !snapshot.switchRestriction
      && (snapshot.switchLocked === true || entry.proLocked === true));
    const switchBlocked = () => {
      const entry = chosen();
      return !entry || entry.current || entry.disabled || unlockable(entry) || snapshot.disabled || snapshot.switchDisabled !== false
        || typeof snapshot.switchLocked !== 'boolean' || Boolean(snapshot.switchRestriction) || !actions.switchTheme;
    };
    function art(g, entry, x, y, w, h, focusY = 0.5) {
      const img = entry?.decodedCover, usable = img && img.complete !== false && img.width > 0 && img.height > 0;
      if (usable && focusY !== 0.5) {
        const k = Math.max(w / img.width, h / img.height), dh = img.height * k;
        g.save(); rr(g, x, y, w, h, 16); g.clip();
        g.drawImage(img, x + (w - img.width * k) / 2, y - (dh - h) * focusY, img.width * k, dh); g.restore();
      } else if (usable) coverRect(g, img, x, y, w, h, 16);
      else if (entry?.fallbackColors) {
        g.save(); rr(g, x, y, w, h, 16); g.clip();
        const gradient = g.createLinearGradient(0, y, 0, y + h);
        gradient.addColorStop(0, entry.fallbackColors[0]); gradient.addColorStop(1, entry.fallbackColors[1]);
        g.fillStyle = gradient; g.fillRect(x, y, w, h); g.restore();
      } else coverRect(g, null, x, y, w, h, 16);
    }
    function panel(name, slot, draw) { return part(kit, name, slot.x, (top + bottom) / 2, slot.w, bottom - top, draw, undefined, { v2Centre: true, frontFacing: m.id === 'vr' && slot === preview }); }
    // The last step only travels the remaining distance, so the last card
    // stops above the arrows rather than leaving a whole blank row below it.
    const paged = limit > 0 && !m.phonePortrait;
    const listHeight = paged ? catalogBottom - m.TARGET_MIN - m.TARGET_GAP - rowTop : visible * pitch - m.TARGET_GAP;
    const lastStepSlack = Math.max(0, listHeight - (visible * pitch - m.TARGET_GAP));
    const rowY = (index, value) => rowTop + rowH / 2 + (index - value) * pitch
      + lastStepSlack * Math.max(0, value - limit + 1);
    function paintRows(value, busy = false) {
      bindings.forEach(({ it, place, index }) => {
        place(list.x, rowY(index, value), busy);
        if (browseBlocked(snapshot.themes[index])) disableTarget(menu, it, true);
      });
    }
    function refresh() {
      motion?.paint();
      if (switchPart) {
        const entry = chosen(), currentTheme = Boolean(entry?.current);
        switchPart.locked = switchPro(entry);
        disableTarget(menu, switchPart, Boolean(switchBlocked()));
        switchPart.fade = currentTheme ? 1 / 0.45 : 1;
      }
      if (back && disableTarget(menu, back, Boolean(!actions.back || snapshot.backDisabled))) back.redraw();
    }
    // Phone: a sheet at the bottom of the central panel. Desktop and VR: a popover on the list panel itself.
    function openNotice(id) {
      const entry = snapshot.themes.find(t => t.id === id);
      if (dead || removed || !entry || !unlockable(entry) || notice?.isOpen()) return;
      const lock = entry.lock, inner = list.w - PAD * 2;
      const rows = [...(actions.viewAchievement ? [{ key: 'view', label: 'View achievement', primary: true }] : []), { key: 'close', label: 'Close' }];
      notice = modalPopup(ctx, { name: `theme-notice-${entry.id}`, x: list.x, w: m.phonePortrait ? inner : Math.min(inner, 600),
        ...(m.phonePortrait ? { bottom: bottom - PAD } : { y: (top + bottom) / 2 }),
        title: lock.name, message: noticeCopy(lock), labelSize: m.BODY, rows,
        onSelect: key => { if (key === 'view' && !dead && !removed) actions.viewAchievement?.(lock.achievementId); },
        onClose: () => { notice = null; } });
    }
    function remove() {
      if (dead) return; dead = true; stopTick?.(); notice?.close();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      motions.clear(); moving.clear(); bindings.length = 0;
    }
    try {
      if (!m.phonePortrait) panelSwitcher(ctx, { id: 'theme', selected: tab, tabs: [{ key: 'list', label: 'Themes' }, { key: 'preview', label: 'Preview' }],
        onSelect: key => { if (!dead && !removed) changeTab(key); } });
      if (m.phonePortrait || !narrow || tab === 'list') {
        const inner = list.w - PAD * 2;
        const owner = panel('theme-list', list, (g) => {
          T(g, 'Theme', PAD, PAD + m.TARGET_MIN / 2 + m.H2 * 0.36, { size: m.H2, color: palette.text, max: inner });
        });
        // Page by whole rows, but let the next row fade right up to the chevron gap.
        const viewport = { x: list.x - inner / 2, y: rowTop, w: inner,
          h: Math.max(0, listHeight) };
        // Enlarge both discs in VR, preserving the right inset and the gap between them.
        const base = lockBadgeLayout(inner, rowH, m), grow = m.id === 'vr' ? 8 : 0;
        const badge = { cx: base.cx - grow, left: base.left - 2 * grow, r: base.r + grow };
        const pitchX = 2 * badge.r + 12;
        offset = Math.max(0, Math.min(limit, offset));
        snapshot.themes.forEach((entry, index) => {
          // The badge's own target registers before its row, so pointer, ray and wrist hits on the badge reach it first.
          let badgeHit = null, badgePlace = null;
          if (unlockable(entry)) {
            const dx = badge.cx - pitchX - inner / 2, dy = rowH / 2 - m.TARGET_MIN / 2;
            badgeHit = part(kit, `theme-lock-${entry.id}`, list.x + dx, rowY(index, offset) + dy, m.TARGET_MIN, m.TARGET_MIN, undefined, (nativePart) => {
              const live = snapshot.themes[index];
              if (!dead && !removed && !nativePart.disabled && !browseBlocked(live)) openNotice(live.id);
            }, { kind: 'plate', noMat: true, depth: 1.69 });
            badgeHit.panel = owner; badgeHit.scrollViewports = [viewport];
            const move = movingPart(ctx, badgeHit, viewport, moving);
            badgePlace = (x, y, busy) => move(x + dx, y + dy, busy);
          }
          const it = part(kit, `theme-row-${entry.id}`, list.x, rowY(index, offset), inner, rowH, (g, W, H, item) => {
            const live = snapshot.themes[index];
            const focus = Number.isFinite(live.focusY) ? Math.max(0, Math.min(1, live.focusY)) : 0.5;
            art(g, live, 0, 0, W, H, focus);
            const sc = palette.cover;
            const crown = crowned(live), padlock = unlockable(live);
            const badges = padlock ? 2 : crown ? 1 : 0, tagW = live.current ? 190 : badges ? W - badge.left + (badges - 1) * pitchX - PAD + 12 : 0, max = W - PAD * 2 - tagW;
            let size = m.BODY;
            g.save(); while (size > m.TEXT_MIN) { g.font = `700 ${size}px ${FONT}`; if (g.measureText(live.label).width <= max) break; size--; } g.restore();
            const lines = wrapLines(g, live.label, max, { size, weight: 700 }).slice(0, 2), lineH = size * 1.2, strip = Math.max(60, lines.length * lineH + 18);
            g.save(); rr(g, 0, 0, W, H, 16); g.clip(); g.globalAlpha = sc.alpha; g.fillStyle = sc.strip; g.fillRect(0, H - strip, W, strip); g.restore();
            lines.forEach((line, i) => T(g, clipped(g, line, max, size), PAD, H - strip / 2 + size * 0.36 + (i - (lines.length - 1) / 2) * lineH, { size, color: sc.text, max }));
            if (live.current) T(g, 'Current theme', W - PAD, H - strip / 2 + m.TEXT_MIN * 0.36, { size: m.TEXT_MIN, weight: 400, color: sc.mutedText, align: 'right', max: tagW - 8 });
            // Crown keeps the right slot; the padlock always sits to its left, centred on the title.
            if (crown || padlock) item.lockBadgeY = H - strip / 2;
            if (crown) crownBadge(g, badge.cx, item.lockBadgeY, badge.r);
            if (padlock) lockBadge(g, badge.cx - pitchX, item.lockBadgeY, badge.r);
            if (m.phonePortrait ? live.current : live.selected) { rr(g, 1.5, 1.5, W - 3, H - 3, 15); g.strokeStyle = palette.highlight; g.lineWidth = strokeWidth(3, m); g.stroke(); }
          }, (nativePart, input) => {
            const live = snapshot.themes[index];
            if (dead || removed || nativePart.disabled || browseBlocked(live) || rowLocked(live)) return;
            if (unlockable(live)) { openNotice(live.id); return; }
            actions.selectTheme?.(live.id, nativePart, input);
            if (m.phonePortrait) {
              // Selection synchronously refreshes the host's switch policy for this row.
              if (!dead && !removed && chosen()?.id === live.id && !switchBlocked() && !switchPro(chosen()) && snapshot.switchLocked === false)
                actions.switchTheme?.(live.id, nativePart, input);
            } else if (narrow && !removed) changeTab('preview');
          }, { kind: 'plate', noMat: true, depth: 1.7, locked: rowLocked(entry), shaded: shaded(entry), lockPaint: false });
          it.themeId = entry.id; it.panel = owner; it.scrollViewports = [viewport];
          if (badgeHit) {
            // Hover stays on the lock; centre the hint over the list on the roomier side of the row.
            hoverTip(kit, badgeHit, () => {
              const lock = snapshot.themes[index]?.lock;
              return lock ? [lock.name, ...noticeCopy(lock)].join('\n') : '';
            }, { anchor: it, get side() { return it.y < viewport.y + viewport.h / 2 ? 'below' : 'above'; } });
            badgeHit.themeId = entry.id; bindings.push({ it: badgeHit, index, badge: true, place: badgePlace });
          }
          bindings.push({ it, index, place: movingPart(ctx, it, viewport, moving) });
        });
        motion = scrollMotion(menu, offset, limit, value => { offset = value; }, paintRows, motions, owner, { axis: 'y', viewports: [viewport], pixelsPerUnit: pitch, owner, depth: 1.7 });
        if (paged) {
          const arrowY = catalogBottom - m.TARGET_MIN / 2;
          const dx = Math.max(55, (m.TARGET_MIN + m.TARGET_GAP) / 2);
          motion.arrows = ['up', 'down'].map((direction, i) => {
            const it = homeV2Chevron(ctx, `theme-${direction}`, list.x + (i ? dx : -dx), arrowY, direction, false, () => { if (!dead && !removed) motion.move(i ? 1 : -1); });
            it.panel = owner; moving.add(it); return it;
          });
        }
        if (status) hostStatus(ctx, { id: 'theme-list-status', model: snapshot, x: list.x, top: catalogBottom + m.TARGET_GAP,
          w: inner, h: m.TARGET_MIN, panel: owner, motions, moving, alive: () => !dead && !removed });
      }
      if (!m.phonePortrait && (!narrow || tab === 'preview')) {
        const inner = preview.w - PAD * 2;
        const artTop = PAD + m.TARGET_MIN + 12, descSize = Math.max(m.TEXT_MIN, 30), ctaTop = bottom - PAD - m.TARGET_MIN;
        const statusTop = ctaTop - m.TARGET_GAP - m.TARGET_MIN;
        const copyBottom = status ? statusTop : ctaTop;
        const originalArtH = Math.min(300, Math.round(inner * 9 / 16));
        const artH = Math.max(1, Math.min(originalArtH, copyBottom - top - m.TARGET_GAP - artTop - 16 - descSize * 2.6));
        previewPanel = panel('theme-preview', preview, (g) => {
          const entry = chosen();
          T(g, clipped(g, entry?.label ?? '—', inner, m.H2), PAD, PAD + 50, { size: m.H2, color: palette.text, max: inner });
          art(g, entry, PAD, artTop, inner, artH);
          const room = Math.max(1, Math.floor((copyBottom - top - m.TARGET_GAP - (artTop + artH + 16)) / (descSize * 1.3)));
          const copy = [entry?.description, snapshot.switchRestriction].filter(Boolean).join(' ');
          const lines = wrapLines(g, copy, inner, { size: descSize, weight: 400 });
          const shown = lines.length > room ? [...lines.slice(0, room - 1), clipped(g, lines.slice(room - 1).join(' ') + '…', inner, descSize, 400)] : lines;
          shown.forEach((line, i) => T(g, line, PAD, artTop + artH + 16 + descSize * 1.3 * (i + 0.8), { size: descSize, weight: 400, color: palette.mutedText, max: inner }));
        });
        switchPart = part(kit, 'theme-switch', preview.x, ctaTop + m.TARGET_MIN / 2, inner, m.TARGET_MIN, (g, W, H, item) => {
          const isCurrent = Boolean(chosen()?.current);
          rr(g, 0, 0, W, H, H / 2); g.fillStyle = isCurrent ? palette.rowFill : palette.cta; g.fill();
          const room = item.locked ? W - 120 : W - 40;
          T(g, isCurrent ? 'Current theme' : 'Switch theme', item.locked ? 40 + room / 2 : W / 2, H / 2 + m.BODY * 0.36,
            { size: m.BODY, color: isCurrent ? palette.mutedText : palette.ctaText, align: 'center', max: room });
        }, (nativePart, input) => {
          const entry = chosen();
          if (!dead && !removed && !nativePart.disabled && !switchBlocked() && !switchPro(entry) && snapshot.switchLocked === false && entry) actions.switchTheme?.(entry.id, nativePart, input);
        }, { kind: 'plate', noMat: true, depth: 1.69, locked: switchPro(chosen()) });
        switchPart.panel = previewPanel;
        if (status) hostStatus(ctx, { id: 'theme-preview-status', model: snapshot, x: preview.x, top: statusTop,
          w: inner, h: m.TARGET_MIN, panel: previewPanel, motions, moving, alive: () => !dead && !removed });
      }
      if (snapshot.showBack) back = button(kit, 'back', L.left + 220, L.footerY, 240, m.TARGET_MIN, 'Back', (nativePart, input) => {
        if (!dead && !removed && !nativePart.disabled && !snapshot.backDisabled) actions.back?.(nativePart, input);
      }, false, false, { labelSize: m.BODY });
      refresh();
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      if (motions.size) stopTick = attachScrollTicker(menu, motions, moving);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned,
      matches(next) { const shape = geometry(next).shape; return shape.length === geo.shape.length && shape.every((v, i) => v === geo.shape[i]); },
      update(next) {
        const prior = snapshot; snapshot = next; latest = next;
        bindings.forEach(({ it, index, badge }) => {
          if (badge) return;
          const a = prior.themes[index], b = next.themes[index];
          const lockChanged = it.locked !== rowLocked(b) || it.shaded !== shaded(b);
          it.locked = rowLocked(b); it.shaded = shaded(b);
          if (lockChanged || a.proLocked !== b.proLocked || prior.switchLocked !== next.switchLocked || a.label !== b.label || a.decodedCover !== b.decodedCover || a.focusY !== b.focusY || a.fallbackColors !== b.fallbackColors || a.selected !== b.selected || a.current !== b.current || a.disabled !== b.disabled || prior.disabled !== next.disabled) it.redraw();
        });
        const old = prior.themes.find(t => t.selected), nextSelected = chosen();
        const previewChanged = old?.id !== nextSelected?.id || old?.label !== nextSelected?.label || old?.decodedCover !== nextSelected?.decodedCover || old?.fallbackColors !== nextSelected?.fallbackColors || old?.description !== nextSelected?.description || prior.switchRestriction !== next.switchRestriction;
        const switchChanged = old?.id !== nextSelected?.id || old?.current !== nextSelected?.current || old?.proLocked !== nextSelected?.proLocked || old?.disabled !== nextSelected?.disabled || prior.disabled !== next.disabled || prior.switchDisabled !== next.switchDisabled || prior.switchLocked !== next.switchLocked || prior.switchRestriction !== next.switchRestriction;
        refresh(); if (previewChanged) previewPanel?.redraw(); if (switchChanged) switchPart?.redraw();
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
