// @ts-check
// Canonical Theme list/preview body. Catalog, policy and actual theme changes are host-owned.
import { part, button, disableTarget, movingPart, scrollMotion, attachScrollTicker,
  panelSwitcher, NARROW, homeV2Chevron, T, FONT, palette, rr, clipped,
  coverRect, wrapLines, strokeWidth, rowBackground, toggle } from '../../menu-kit/index.js';
import { hasHostStatus, hostStatus } from './host-status.js';

/**
 * @param {{kit:object,menu?:object}} context Existing host kit/runtime.
 * @param {{model:import('./theme-contracts.js').ThemeModel,actions:import('./theme-contracts.js').ThemeActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createThemeScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, latest = model, removed = false, revealed = false, revealOptions, tab = 'list', offset = 0;
  const PAD = 24, ctx = { kit, menu };
  function geometry(s) {
    const m = kit.metrics, L = kit.layout, c = L.centre, narrow = m.id === 'mobile';
    const barGap = c.top - (L.headerY + L.headerH / 2);
    const top = narrow ? c.top + NARROW.sectionH + barGap : c.top, bottom = c.bottom;
    const gap = Math.max(32, m.TARGET_GAP);
    const list = { x: narrow ? c.x : c.x - 280 - gap / 2, w: narrow ? c.w : 760 };
    const preview = { x: narrow ? c.x : c.x + 380 + gap / 2, w: narrow ? c.w : 560 };
    const reactive = s.reactive != null, status = hasHostStatus(s);
    const catalogBottom = bottom - PAD - (status ? m.TARGET_MIN + m.TARGET_GAP : 0);
    const rowH = Math.max(142, m.TARGET_MIN), pitch = rowH + m.TARGET_GAP;
    const rowTop = top + PAD + m.TARGET_MIN + m.TARGET_GAP, room = catalogBottom - rowTop;
    const count = s.themes.length;
    const visible = count * pitch - m.TARGET_GAP <= room + 0.5 ? count
      : Math.max(1, Math.floor((room - m.TARGET_MIN + 0.5) / pitch));
    return { m, L, c, narrow, top, bottom, list, preview, reactive, status, catalogBottom, rowH, pitch, rowTop, visible, limit: Math.max(0, count - visible),
      shape: [m.id, ...Object.values(m), L.left, L.footerY, c.x, c.w, top, bottom, narrow ? tab : '', reactive, Boolean(s.showBack), s.message || '', s.error || '', ...s.themes.map(t => t.id)] };
  }
  function install(next) {
    const saved = offset; let candidate;
    try { candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offset = saved; throw error; }
    const prior = current; current = candidate; latest = next; prior?.remove();
  }
  function changeTab(next) {
    if (removed || next === tab) return;
    const prior = tab; tab = next;
    try { install(latest); } catch (error) { tab = prior; throw error; }
  }
  function buildBody(initial) {
    let snapshot = initial, dead = false, stopTick, motion, previewPanel, switchPart, reactivePart, back;
    const geo = geometry(snapshot), { m, L, c, narrow, top, bottom, list, preview, reactive, status, catalogBottom, rowH, pitch, rowTop, visible, limit } = geo;
    const before = new Set(kit.items), owned = [], bindings = [], motions = new Set(), moving = new Set();
    const chosen = () => snapshot.themes.find(t => t.selected);
    const browseBlocked = entry => Boolean(snapshot.disabled || entry.disabled || !actions.selectTheme);
    const reactiveBlocked = () => snapshot.disabled || typeof snapshot.reactive?.value !== 'boolean'
      || snapshot.reactive.enabled !== true || typeof actions.setReactive !== 'function';
    const switchBlocked = () => {
      const entry = chosen();
      return !entry || entry.current || entry.disabled || snapshot.disabled || snapshot.switchDisabled !== false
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
    const listHeight = limit ? catalogBottom - m.TARGET_MIN - m.TARGET_GAP - rowTop : visible * pitch - m.TARGET_GAP;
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
      if (reactivePart) disableTarget(menu, reactivePart, Boolean(reactiveBlocked()));
      if (switchPart) {
        const entry = chosen(), currentTheme = Boolean(entry?.current);
        switchPart.locked = Boolean(entry && !currentTheme && !snapshot.switchRestriction && snapshot.switchLocked === true);
        disableTarget(menu, switchPart, Boolean(switchBlocked()));
        switchPart.fade = currentTheme ? 1 / 0.45 : 1;
      }
      if (back && disableTarget(menu, back, Boolean(!actions.back || snapshot.backDisabled))) back.redraw();
    }
    function remove() {
      if (dead) return; dead = true; stopTick?.();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      motions.clear(); moving.clear(); bindings.length = 0;
    }
    try {
      panelSwitcher(ctx, { id: 'theme', selected: tab, tabs: [{ key: 'list', label: 'Themes' }, { key: 'preview', label: 'Preview' }],
        onSelect: key => { if (!dead && !removed) changeTab(key); } });
      if (!narrow || tab === 'list') {
        const inner = list.w - PAD * 2;
        const owner = panel('theme-list', list, (g) => {
          T(g, 'Theme', PAD, PAD + m.TARGET_MIN / 2 + m.H2 * 0.36, { size: m.H2, color: palette.text, max: inner });
        });
        // Page by whole rows, but let the next row fade right up to the chevron gap.
        const viewport = { x: list.x - inner / 2, y: rowTop, w: inner,
          h: Math.max(0, listHeight) };
        offset = Math.max(0, Math.min(limit, offset));
        snapshot.themes.forEach((entry, index) => {
          const it = part(kit, `theme-row-${entry.id}`, list.x, rowY(index, offset), inner, rowH, (g, W, H) => {
            const live = snapshot.themes[index];
            const focus = Number.isFinite(live.focusY) ? Math.max(0, Math.min(1, live.focusY)) : 0.5;
            art(g, live, 0, 0, W, H, focus);
            const sc = palette.cover, tagW = live.current ? 190 : 0, max = W - PAD * 2 - tagW;
            let size = m.BODY;
            g.save(); while (size > m.TEXT_MIN) { g.font = `700 ${size}px ${FONT}`; if (g.measureText(live.label).width <= max) break; size--; } g.restore();
            const lines = wrapLines(g, live.label, max, { size, weight: 700 }).slice(0, 2), lineH = size * 1.2, strip = Math.max(60, lines.length * lineH + 18);
            g.save(); rr(g, 0, 0, W, H, 16); g.clip(); g.globalAlpha = sc.alpha; g.fillStyle = sc.strip; g.fillRect(0, H - strip, W, strip); g.restore();
            lines.forEach((line, i) => T(g, clipped(g, line, max, size), PAD, H - strip / 2 + size * 0.36 + (i - (lines.length - 1) / 2) * lineH, { size, color: sc.text, max }));
            if (live.current) T(g, 'Current theme', W - PAD, H - strip / 2 + m.TEXT_MIN * 0.36, { size: m.TEXT_MIN, weight: 400, color: sc.mutedText, align: 'right', max: tagW - 8 });
            if (live.selected) { rr(g, 1.5, 1.5, W - 3, H - 3, 15); g.strokeStyle = palette.highlight; g.lineWidth = strokeWidth(3, m); g.stroke(); }
          }, (nativePart, input) => {
            const live = snapshot.themes[index];
            if (!dead && !removed && !nativePart.disabled && !browseBlocked(live)) {
              actions.selectTheme?.(live.id, nativePart, input);
              if (narrow && !removed) changeTab('preview');
            }
          }, { kind: 'plate', noMat: true, depth: 1.7 });
          it.themeId = entry.id; it.panel = owner; it.scrollViewports = [viewport];
          bindings.push({ it, index, place: movingPart(ctx, it, viewport, moving) });
        });
        motion = scrollMotion(menu, offset, limit, value => { offset = value; }, paintRows, motions, owner, { axis: 'y', viewports: [viewport], pixelsPerUnit: pitch, owner, depth: 1.7 });
        if (limit > 0) {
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
      if (!narrow || tab === 'preview') {
        const inner = preview.w - PAD * 2;
        const artTop = PAD + m.TARGET_MIN + 12, descSize = Math.max(m.TEXT_MIN, 30), ctaTop = bottom - PAD - m.TARGET_MIN;
        const statusTop = ctaTop - m.TARGET_GAP - m.TARGET_MIN;
        const reactiveH = Math.max(m.TARGET_MIN, m.BODY + m.TEXT_MIN + 24);
        const controlsTop = status ? statusTop : ctaTop;
        const copyBottom = reactive ? controlsTop - m.TARGET_GAP - reactiveH : controlsTop;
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
          if (!dead && !removed && !nativePart.disabled && !switchBlocked() && snapshot.switchLocked === false && entry) actions.switchTheme?.(entry.id, nativePart, input);
        }, { kind: 'plate', noMat: true, depth: 1.69, locked: Boolean(chosen() && !chosen().current && !snapshot.switchRestriction && snapshot.switchLocked) });
        switchPart.panel = previewPanel;
        if (reactive) {
          reactivePart = part(kit, 'theme-reactive', preview.x, copyBottom + reactiveH / 2, inner, reactiveH, (g, W, H) => {
            rowBackground(g, W, H);
            const scale = 1.4, switchW = 54 * scale, max = W - PAD * 2 - switchW - m.TARGET_GAP;
            const { value, description } = snapshot.reactive;
            const mid = H / 2 - (description ? (m.TEXT_MIN + 6) / 2 : 0);
            T(g, 'Reactive', PAD, mid + m.BODY * 0.36, { size: m.BODY, color: palette.text, max });
            if (description) T(g, description, PAD, H / 2 + (m.BODY + 6) / 2 + m.TEXT_MIN * 0.36, { size: m.TEXT_MIN, weight: 400, color: palette.mutedText, max });
            if (typeof value === 'boolean') toggle(g, W - PAD - switchW, H / 2 - 15 * scale, value, { scale });
            else T(g, '—', W - PAD - switchW / 2, H / 2 + m.TEXT_MIN * 0.36, { size: m.TEXT_MIN, align: 'center', color: palette.mutedText });
          }, (nativePart, input) => {
            if (!dead && !removed && nativePart.alive && !nativePart.removing && !nativePart.hidden && !nativePart.disabled && !reactiveBlocked()) {
              actions.setReactive?.(!snapshot.reactive.value, nativePart, input);
            }
          }, { kind: 'plate', noMat: true, depth: 1.7 });
          reactivePart.panel = previewPanel;
        }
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
        bindings.forEach(({ it, index }) => {
          const a = prior.themes[index], b = next.themes[index];
          if (a.label !== b.label || a.decodedCover !== b.decodedCover || a.focusY !== b.focusY || a.fallbackColors !== b.fallbackColors || a.selected !== b.selected || a.current !== b.current || a.disabled !== b.disabled || prior.disabled !== next.disabled) it.redraw();
        });
        const old = prior.themes.find(t => t.selected), nextSelected = chosen();
        const previewChanged = old?.id !== nextSelected?.id || old?.label !== nextSelected?.label || old?.decodedCover !== nextSelected?.decodedCover || old?.fallbackColors !== nextSelected?.fallbackColors || old?.description !== nextSelected?.description || prior.switchRestriction !== next.switchRestriction;
        const switchChanged = old?.id !== nextSelected?.id || old?.current !== nextSelected?.current || old?.disabled !== nextSelected?.disabled || prior.disabled !== next.disabled || prior.switchDisabled !== next.switchDisabled || prior.switchLocked !== next.switchLocked || prior.switchRestriction !== next.switchRestriction;
        const reactiveChanged = prior.reactive?.value !== next.reactive?.value || prior.reactive?.enabled !== next.reactive?.enabled || prior.reactive?.description !== next.reactive?.description || prior.disabled !== next.disabled;
        refresh(); if (previewChanged) previewPanel?.redraw(); if (switchChanged) switchPart?.redraw(); if (reactiveChanged) reactivePart?.redraw();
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
