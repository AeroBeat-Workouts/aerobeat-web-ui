// @ts-check
// Native birthday picker: formatted values and every date outcome stay host-owned.
import { part, fitText, homeV2Chevron, disableTarget, T, FONT, rr, palette, attachScrollTicker } from '../../menu-kit/index.js';
import { hasHostStatus, hostStatus } from './host-status.js';

/**
 * @param {{kit:object,menu?:object}} context Existing host kit/runtime.
 * @param {{model:import('./birthday-contracts.js').BirthdayModel,actions:import('./birthday-contracts.js').BirthdayActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createBirthdayScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions;
  const TITLE = "When's your birthday?", PAD = 24, VALUE_W = 260, measure = document.createElement('canvas').getContext('2d');
  function fit(label, room, sizes) { return sizes.find(size => { measure.font = `700 ${size}px ${FONT}`; return measure.measureText(label).width <= room; }) ?? sizes.at(-1); }
  function geometry(s) {
    const m = kit.metrics, L = kit.layout, edit = s.mode === 'edit', narrow = m.id === 'mobile';
    // Account edit has no tracker or host footer. Signup shares both with the other steps.
    const c = m.phonePortrait && edit ? { ...L.homeCentre, top: L.top + L.inset, bottom: L.top + L.height - L.inset,
      y: L.top + L.height / 2, h: L.height - 2 * L.inset } : L.homeCentre;
    const inner = c.w - 2 * PAD;
    const base = edit ? Math.max(c.top, c.top + 96 - 94) : c.top, limit = c.bottom - PAD - m.TARGET_MIN / 2;
    const statusPitch = hasHostStatus(s) && narrow && edit
      ? (Math.min(base + 588, limit) - base - 120 - 2 * m.TARGET_MIN - 2 * m.TARGET_GAP) / 3 : Infinity;
    const pitch = Math.max(m.TARGET_MIN + m.TARGET_GAP, Math.min(100, (limit - base - 120) / 4.68, statusPitch));
    const rows = narrow ? { month: base + 120, year: base + 120 + pitch, ten: base + 120 + pitch * 2, day: base + 120 + pitch * (edit ? 3 : 2), actions: Math.min(base + 588, limit) }
      : { month: base + 132, year: base + 232, ten: base + 232, day: base + 332, actions: Math.min(base + 547, limit) };
    if (m.phonePortrait) {
      const stride = Math.min(132, (c.h - 240) / (edit ? 5 : 3));
      rows.month = base + 156; rows.year = rows.month + stride;
      rows.ten = rows.year + stride; rows.day = rows.ten + (edit ? stride : 0);
      rows.actions = limit - (s.showBack ? m.TARGET_MIN + m.TARGET_GAP : 0);
    }
    const valueW = m.phonePortrait ? inner - 2 * (m.TARGET_MIN + m.TARGET_GAP) : VALUE_W;
    const chev = valueW / 2 + m.TARGET_GAP + m.TARGET_MIN / 2;
    const tenW = narrow ? 150 : inner / 2 - chev - m.TARGET_MIN / 2 - m.TARGET_GAP - 4;
    const ten = narrow ? inner / 2 - tenW / 2 : chev + m.TARGET_MIN / 2 + m.TARGET_GAP + tenW / 2;
    const status = hasHostStatus(s), statusTop = rows.day + m.TARGET_MIN / 2 + m.TARGET_GAP;
    if (status && statusTop + m.TARGET_MIN > (edit ? rows.actions - m.TARGET_MIN / 2 - m.TARGET_GAP : c.bottom - PAD)) {
      throw new RangeError('Birthday host status cannot fit without overlapping native controls');
    }
    return { m, L, c, inner, valueW, edit, rows, chev, tenW, ten, status, statusTop,
      shape: [m.id, ...Object.values(m), c.x, c.y, c.top, c.bottom, c.w, c.h, L.left, L.footerY, edit, edit && Boolean(s.showBack), s.message || '', s.error || ''] };
  }
  function install(next) {
    let candidate;
    try { candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial) {
    let snapshot = initial, dead = false, stopTick;
    const geo = geometry(snapshot), { m, L, c, inner, edit, rows, chev, tenW, ten, status, statusTop } = geo;
    const before = new Set(kit.items), owned = [], values = [], gates = [], motions = new Set(), moving = new Set();
    const known = value => value.label != null && value.label !== '' && value.ready === true;
    const displayValue = value => known(value) ? value.label : '—';
    const actionFor = key => key === 'month' ? actions.adjustMonth : key === 'year' ? actions.adjustYear : actions.adjustDay;
    const blocked = (key, delta) => {
      const value = snapshot[key];
      const flag = delta === -10 ? value.decreaseTenDisabled : delta === 10 ? value.increaseTenDisabled : delta < 0 ? value.previousDisabled : value.nextDisabled;
      return Boolean(snapshot.disabled || !known(value) || !actionFor(key) || flag);
    };
    const saveBlocked = () => Boolean(snapshot.disabled || snapshot.saveDisabled || !actions.editSave || !['month', 'year', 'day'].every(key => known(snapshot[key])));
    function gate(it, test) { gates.push({ it, test }); if (disableTarget(menu, it, test())) it.redraw(); return it; }
    function invoke(key, delta, nativePart, input) { if (!dead && !removed && !nativePart.disabled && !blocked(key, delta)) actionFor(key)?.(delta, nativePart, input); }
    const flatSignup = !edit && m.id !== 'vr' && Boolean(actions.selectValue);
    const pickerBlocked = key => {
      const value = snapshot[key];
      return snapshot.disabled || menu.xr?.active || !known(value) || !value.options?.length ||
        !Number.isInteger(value.selectedIndex) || value.selectedIndex < 0 || value.selectedIndex >= value.options.length;
    };
    let picker;
    function openPicker(key, nativePart, input) {
      if (dead || removed || nativePart.disabled || pickerBlocked(key)) return;
      picker?.close();
      const { options, selectedIndex } = snapshot[key];
      const select = document.createElement('select');
      select.setAttribute('aria-label', `Birth ${key}`);
      // Keep a rendered anchor for showPicker without painting over the canvas.
      select.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);opacity:0;pointer-events:none;font-size:16px';
      for (const label of options) {
        const option = document.createElement('option');
        option.textContent = label;
        select.appendChild(option);
      }
      select.selectedIndex = selectedIndex;
      function close() {
        if (picker?.close !== close) return;
        picker = undefined;
        unregister();
        select.onchange = select.onblur = select.oncancel = null;
        select.remove();
      }
      picker = { key, options, selectedIndex, close };
      const unregister = kit.onDispose(close);
      select.onblur = select.oncancel = close;
      select.onchange = () => {
        const index = select.selectedIndex;
        close();
        if (!dead && !removed && !nativePart.disabled && !pickerBlocked(key) && index >= 0 && index < options.length) {
          actions.selectValue?.(key, index, nativePart, input);
        }
      };
      (document.fullscreenElement || document.body).appendChild(select);
      select.focus({ preventScroll: true });
      // Stay in the original trusted gesture; older mobile browsers open on focus/click.
      try { if (select.showPicker) select.showPicker(); else select.click(); }
      catch { close(); } // Activation unavailable: the arrow controls remain usable.
    }
    function remove() { if (dead) return; dead = true; picker?.close(); stopTick?.(); for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); } motions.clear(); moving.clear(); }
    const plate = (name, x, y, w, draw, onSelect, depth = 1.7) => kit.add({ kind: 'plate', noMat: true, name, x, y, w, h: m.TARGET_MIN, depth, draw, onSelect });
    try {
      const panel = part(kit, edit ? 'heading' : 'ob-panel', c.x, c.y, c.w, c.h, (g, W) => {
        fitText(g, TITLE, edit ? PAD : W / 2, 66, { size: edit ? m.H2 : m.H1, align: edit ? 'left' : 'center', color: palette.text, max: inner });
      }, undefined, { v2Centre: true });
      for (const key of ['month', 'year', 'day']) {
        const value = plate(key, c.x, rows[key], geo.valueW, (g, W, H) => {
          rr(g, 0, 0, W, H, 16); g.fillStyle = palette.rowFill; g.fill();
          fitText(g, displayValue(snapshot[key]), W / 2, H / 2 + 13, { size: m.BODY, align: 'center', color: palette.text, max: W - 24 });
        }, flatSignup ? (nativePart, input) => openPicker(key, nativePart, input) : undefined);
        value.panel = panel; values.push({ key, it: value });
        if (flatSignup) gate(value, () => pickerBlocked(key));
        for (const delta of [-1, 1]) {
          const it = homeV2Chevron({ kit, menu }, `${key}-${delta < 0 ? 'prev' : 'next'}`, c.x + delta * chev, rows[key], delta < 0 ? 'left' : 'right', blocked(key, delta), (nativePart, input) => invoke(key, delta, nativePart, input));
          it.panel = panel; gate(it, () => blocked(key, delta));
        }
      }
      if (edit || m.id !== 'mobile') for (const delta of [-10, 10]) {
        const label = delta < 0 ? '−10' : '+10', size = fit(label, tenW - 16, [m.BODY, m.TEXT_MIN]);
        const it = plate(delta < 0 ? 'year-dec' : 'year-inc', c.x + Math.sign(delta) * ten, rows.ten, tenW, (g, W, H, item) => {
          rr(g, 0, 0, W, H, 16); g.fillStyle = palette.rowFill; g.fill();
          T(g, label, W / 2, H / 2 + size * 0.36, { size, align: 'center', color: item.disabled ? palette.disabled : palette.text, max: W - 16 });
        }, (nativePart, input) => invoke('year', delta, nativePart, input), 1.69);
        it.panel = panel; gate(it, () => blocked('year', delta));
      }
      if (edit) {
        // Match the native onboarding primary artwork but keep the kit's actual
        // input argument (onboardingButton intentionally exposes only its part).
        const rgb = color => { const value = color.trim(); if (value.startsWith('#')) { const hex = value.length === 4 ? value.slice(1).split('').map(x => x + x).join('') : value.slice(1, 7); return [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16)); } return (value.match(/[\d.]+/g) ?? ['0', '0', '0']).slice(0, 3).map(Number); };
        const lum = color => rgb(color).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
        const contrast = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
        const save = plate('age-save', c.x, rows.actions, m.phonePortrait ? inner : (inner - m.TARGET_GAP) / 2, (g, W, H, item) => {
          item.fade = item.disabled ? 1 / 0.45 : 1;
          const cta = rgb(palette.cta), panel = rgb(palette.panelFill), fill = item.disabled ? `rgb(${cta.map((v, i) => Math.round((v + panel[i]) / 2)).join(',')})` : palette.cta;
          rr(g, 0, 0, W, H, Math.min(H / 2, 20)); g.fillStyle = fill; g.fill();
          const ink = item.disabled && contrast(palette.text, fill) > contrast(palette.ctaText, fill) ? palette.text : palette.ctaText;
          const label = snapshot.saveLabel ?? 'Save';
          let size = m.BODY;
          measure.font = `700 ${size}px ${FONT}`; while (size > m.TEXT_MIN && measure.measureText(label).width > W - 24) { size--; measure.font = `700 ${size}px ${FONT}`; }
          T(g, label, W / 2, H / 2 + size * 0.36, { size, align: 'center', color: ink, max: W - 24 });
        }, (nativePart, input) => { if (!dead && !removed && !nativePart.disabled && !saveBlocked()) actions.editSave?.(nativePart, input); }, 1.69);
        save.panel = panel; gate(save, saveBlocked);
        if (snapshot.showBack) {
          const back = plate('back', m.phonePortrait ? c.x : L.left + 220, m.phonePortrait ? rows.actions + m.TARGET_MIN + m.TARGET_GAP : L.footerY, m.phonePortrait ? inner : 240, (g, W, H, item) => {
            item.fade = item.disabled ? 1 / 0.45 : 1; rr(g, 0, 0, W, H, 18); g.fillStyle = palette.rowFill; g.fill();
            const size = fit('Back', W - 40, [m.BODY, m.TEXT_MIN]); T(g, 'Back', W / 2, H / 2 + size * 0.36, { size, align: 'center', color: item.disabled ? palette.mutedText : palette.text, max: W - 24 });
          }, (nativePart, input) => { if (!dead && !removed && !nativePart.disabled && !snapshot.disabled && !snapshot.backDisabled) actions.back?.(nativePart, input); }, 1.69);
          gate(back, () => Boolean(snapshot.disabled || snapshot.backDisabled || !actions.back));
        }
      }
      if (status) hostStatus({ kit, menu }, { id: 'birthday-status', model: snapshot, x: c.x, top: statusTop, w: inner, h: m.TARGET_MIN, panel,
        motions, moving, alive: () => !dead && !removed });
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      if (status) stopTick = attachScrollTicker(menu, motions, moving);
    } catch (error) { for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it); remove(); throw error; }
    return { parts: owned,
      matches(next) { const shape = geometry(next).shape; return shape.length === geo.shape.length && shape.every((v, i) => v === geo.shape[i]); },
      update(next) {
        const prior = snapshot; snapshot = next;
        if (picker) {
          const { key, options, selectedIndex } = picker, value = next[key];
          if (pickerBlocked(key) || value.selectedIndex !== selectedIndex || value.options.length !== options.length ||
            options.some((label, i) => label !== value.options[i])) picker.close();
        }
        for (const { key, it } of values) if (displayValue(prior[key]) !== displayValue(next[key])) it.redraw();
        for (const { it, test } of gates) if (disableTarget(menu, it, test())) it.redraw();
      },
      reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model);
  const phoneWindow = menu.xr?.active ? null : globalThis.window; // g3w1d: rotation can cross portrait/desktop.
  function resize() { if (!removed && !current.matches(model)) install(model); }
  phoneWindow?.addEventListener('resize', resize);
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { if (current.matches(next)) current.update(next); else install(next); model = next; } },
    remove() { if (!removed) { removed = true; phoneWindow?.removeEventListener('resize', resize); current.remove(); } } };
}
