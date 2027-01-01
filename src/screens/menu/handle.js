// @ts-check
// Handle BODY only. Host supplies names, rules, services and all outcomes.
import { onboardingPanel, T, fitText, FONT, rr, glyph, wrapLines, palette, disableTarget, strokeWidth,
  drawTextSelection, textCaret, textEntryOpen } from '../../menu-kit/index.js';

/**
 * @param {{kit:object,menu?:object}} context Existing host kit/runtime.
 * @param {{model:import('./handle-contracts.js').HandleModel,actions:import('./handle-contracts.js').HandleActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createHandleScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions, inputCleanup = null, inputEpoch = 0;
  function stopInput() { inputEpoch++; const cleanup = inputCleanup; inputCleanup = null; cleanup?.(); }
  function geometry(s) {
    const m = kit.metrics, c = kit.layout.centre, inner = c.w - 48, half = (inner - m.TARGET_GAP) / 2;
    const vr = Boolean(menu.xr?.active || s.demoVR);
    const phoneEntry = m.phonePortrait && s.capabilities?.textEntry && !s.capabilities.speech && s.suggestions.length <= 3;
    // The step tracker already names Handle. Drop the repeated heading and helper
    // when the keyboard leaves too little space for four full rows.
    const compact = phoneEntry && c.h < 216 + 4 * m.TARGET_MIN + 3 * m.TARGET_GAP;
    const pad = compact ? Math.min(16, Math.floor(c.h / 24)) : 24;
    const fieldTop = compact ? pad : m.phonePortrait ? 192 : 180;
    const rowH = phoneEntry ? Math.min(120, Math.floor((c.h - fieldTop - pad - 3 * m.TARGET_GAP) / 4)) : m.TARGET_MIN;
    const FH = phoneEntry ? rowH : m.TARGET_MIN + 5, pitch = rowH + m.TARGET_GAP;
    const bottomY = c.bottom - 24 - m.TARGET_MIN / 2;
    const roomy = c.top + 547 <= bottomY && c.top + 347 + pitch + m.TARGET_MIN / 2 + m.TARGET_GAP <= c.top + 547 - m.TARGET_MIN / 2;
    // Signup pairs three full-width suggestions with one editable field, not dictation.
    const signup = Boolean(s.capabilities?.textEntry && !s.capabilities.speech && s.suggestions.length <= 3);
    const fieldY = signup ? c.top + fieldTop + FH / 2 : roomy ? c.top + 205 : c.top + 130 + FH / 2;
    const statusY = roomy ? c.top + 272 : fieldY + FH / 2 + 24;
    const sugY = signup ? fieldY + FH / 2 + m.TARGET_GAP + rowH / 2
      : roomy ? c.top + 347 : statusY + 20 + m.TARGET_GAP + m.TARGET_MIN / 2;
    const actionsY = roomy ? c.top + 547 : Math.min(bottomY, sugY + pitch + m.TARGET_MIN + m.TARGET_GAP);
    const choicesOnly = !s.capabilities?.textEntry && !s.capabilities?.keyboard && !s.capabilities?.speech && !s.name && !s.placeholder;
    return { m, c, compact, inner, half, vr, FH, pitch, fieldY, statusY, sugY, actionsY, choicesOnly, signup,
      shape: [m.id, ...Object.values(m), c.x, c.y, c.w, c.h, c.top, c.bottom, vr, choicesOnly, signup] };
  }
  function install(next) {
    let candidate;
    try { candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial) {
    let snapshot = initial, dead = false;
    const geo = geometry(snapshot), { m, c, inner, half, vr, FH, pitch, fieldY, statusY, sugY, actionsY } = geo;
    const { choicesOnly, signup } = geo, stacked = choicesOnly || signup;
    const before = new Set(kit.items), owned = [], suggestions = [], requests = [];
    const blocked = method => Boolean(snapshot.disabled || !actions.requestEntry || (method === 'text'
      ? (!signup && vr) || snapshot.fieldDisabled || !snapshot.capabilities?.textEntry
      : method === 'keyboard' ? !vr || snapshot.keyboardDisabled || !snapshot.capabilities?.keyboard
        : snapshot.speechDisabled || !snapshot.capabilities?.speech));
    const suggestionBlocked = value => Boolean(snapshot.disabled || !value || value.disabled || !actions.chooseSuggestion);
    function startInput(method, nativePart, input) {
      if (dead || removed || nativePart.disabled || blocked(method)) return;
      // A press on the open field only moves its caret.
      if (method === 'text' && inputCleanup && textEntryOpen()) return;
      // Reserve this request before closing the old one: its cleanup may itself
      // publish/remove/open another request synchronously.
      const epoch = ++inputEpoch, previous = inputCleanup; inputCleanup = null; previous?.();
      if (removed || epoch !== inputEpoch) return;
      const cleanup = actions.requestEntry?.(snapshot.name, method, nativePart, input);
      // A synchronous publication can replace this BODY without ending input.
      if (typeof cleanup === 'function') { if (removed || epoch !== inputEpoch) cleanup(); else inputCleanup = cleanup; }
      // Flat hosts do not republish on open: paint the field's caret now.
      if (method === 'text' && textEntryOpen()) nativePart.redraw?.();
    }
    function gate(it, disabled) { return disableTarget(menu, it, Boolean(disabled)); }
    function remove() { if (dead) return; dead = true; for (const it of owned) { gate(it, true); kit.remove(it); } }
    const plate = (name, x, y, w, h, draw, onSelect, depth = 1.7) => kit.add({ kind: 'plate', noMat: true, name, x, y, w, h, depth, draw, onSelect });
    function button(name, x, y, label, icon, onSelect) {
      // Exact secondary onboarding artwork, with actual native input forwarding.
      return plate(name, x, y, stacked ? inner : half, pitch - m.TARGET_GAP, (g, W, H, item) => {
        rr(g, 0, 0, W, H, Math.min(H / 2, 20)); g.fillStyle = palette.rowFill; g.fill();
        const ink = item.disabled ? palette.disabled : palette.text, text = label();
        let size = m.BODY, showIcon = icon;
        const fit = room => { size = stacked ? m.H2 : m.BODY; g.font = `700 ${size}px ${FONT}`; while (size > m.TEXT_MIN && g.measureText(text).width > room) { size--; g.font = `700 ${size}px ${FONT}`; } };
        fit(W - (showIcon ? 96 : 24));
        if (showIcon && g.measureText(text).width > W - 96) { showIcon = null; fit(W - 24); }
        if (showIcon) glyph(g, showIcon, 34, H / 2, 10, ink);
        T(g, text, W / 2 + (showIcon ? 14 : 0), H / 2 + size * 0.36, { size, align: 'center', color: ink, max: W - (showIcon ? 96 : 24) });
      }, onSelect, 1.69);
    }
    let panel, field, status;
    try {
      panel = onboardingPanel(kit, 'ob-panel', (g, W) => {
        if (geo.compact) return;
        const size = stacked ? m.BODY : m.TEXT_MIN;
        if (stacked) T(g, 'Pick a handle', W / 2, 66, { size: m.H1, align: 'center', color: palette.text, max: W - 48 });
        const helper = stacked ? { size, weight: 700, color: palette.text } : { size, weight: 400, role: 'subtitle', color: palette.mutedText };
        if (snapshot.subtitle) wrapLines(g, snapshot.subtitle, W - 80, helper).slice(0, 2)
          .forEach((line, i) => T(g, line, stacked ? W / 2 : 40, stacked ? 80 + size + i * size * 1.2 : 100 + i * 32, { ...helper, align: stacked ? 'center' : 'left', max: W - 80 }));
      }, { title: stacked ? undefined : 'Pick a handle' });
      if (!choicesOnly) field = plate('handle-field', c.x, fieldY, inner, FH, (g, W, H, it) => {
        rr(g, 1, 1, W - 2, H - 2, 16); g.fillStyle = palette.rowFill; g.fill();
        g.strokeStyle = snapshot.typing ? palette.highlight : palette.mutedText; g.lineWidth = strokeWidth(2, m); g.stroke();
        const tw = T(g, snapshot.suffix, W - 24, H / 2 + 11, { size: Math.round((m.BODY + m.TEXT_MIN) / 2), weight: 400, align: 'right', color: palette.mutedText, max: 100 });
        const label = snapshot.name || snapshot.placeholder;
        const painted = (size, width) => ({ value: snapshot.name, x: 24, y: H / 2, height: Math.max(36, Math.round(size * 1.2)), size, width });
        const paintLabel = () => signup
          ? fitText(g, label, 24, H / 2 + m.H2 * 0.35, { size: m.H2, minSize: m.BODY, color: palette.text, max: W - (tw ? 72 + tw : 48) })
          : { size: snapshot.name ? m.BODY : m.TEXT_MIN, width: T(g, label, 24, H / 2 + 13, { size: snapshot.name ? m.BODY : m.TEXT_MIN, weight: snapshot.name ? 700 : 400, color: snapshot.name ? palette.text : palette.mutedText, max: W - 72 - tw }) };
        // Signup fits its size while painting: paint, mark the selection, repaint over it.
        const fitted = signup ? paintLabel() : { size: snapshot.name ? m.BODY : m.TEXT_MIN };
        const drawn = painted(fitted.size, signup ? fitted.width : W - 72 - tw);
        const editing = snapshot.typing || textEntryOpen();
        const selected = editing && drawTextSelection(g, it, drawn);
        const nw = signup && !selected ? fitted.width : paintLabel().width;
        if (editing && !selected) { g.fillStyle = palette.highlight; g.fillRect(24 + (snapshot.name ? textCaret(g, drawn)?.x ?? nw : 0) + 3, H / 2 - 16, 3, 32); }
      }, (nativePart, input) => startInput('text', nativePart, input));
      if (field) { field.panel = panel; gate(field, blocked('text')); }
      if (!signup) {
        status = plate('handle-status', c.x, choicesOnly ? c.bottom - 30 : statusY, inner, 40, (g, W, H) => T(g, snapshot.status?.label || '', W / 2, H / 2 + 9,
          { size: m.TEXT_MIN, weight: snapshot.status?.tone === 'error' ? 700 : 400, align: 'center', color: snapshot.status?.tone === 'error' ? palette.error : palette.text, max: W - 24 }));
        status.panel = panel; status.hidden = !snapshot.status?.label;
      }
      for (let i = 0; i < 4; i++) {
        const x = stacked ? c.x : c.x + (i % 2 ? 1 : -1) * (half + m.TARGET_GAP) / 2;
        const y = choicesOnly ? c.top + 180 + m.TARGET_MIN / 2 + i * pitch : sugY + (signup ? i : Math.floor(i / 2)) * pitch;
        const it = button(`suggest-${i}`, x, y,
          () => snapshot.suggestions[i]?.label || '', null, (nativePart, input) => {
            const value = snapshot.suggestions[i];
            if (!dead && !removed && !nativePart.disabled && !suggestionBlocked(value)) actions.chooseSuggestion?.(value.id, nativePart, input);
          });
        it.panel = panel; it.hidden = !snapshot.suggestions[i]; it.suggestionId = snapshot.suggestions[i]?.id ?? null;
        if (gate(it, suggestionBlocked(snapshot.suggestions[i]))) it.redraw(); suggestions.push(it);
      }
      if (!stacked && vr) {
        const keyboard = button('handle-system-keyboard', c.x - inner / 2 + half / 2, actionsY, () => 'Keyboard', null, (nativePart, input) => startInput('keyboard', nativePart, input));
        keyboard.panel = panel; if (gate(keyboard, blocked('keyboard'))) keyboard.redraw(); requests.push({ it: keyboard, method: 'keyboard' });
      }
      if (!stacked) {
        const mic = button('handle-mic', vr ? c.x + inner / 2 - half / 2 : c.x, actionsY, () => 'Speak', 'mic', (nativePart, input) => startInput('speech', nativePart, input));
        mic.panel = panel; if (gate(mic, blocked('speech'))) mic.redraw(); requests.push({ it: mic, method: 'speech' });
      }
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
    } catch (error) { for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it); remove(); throw error; }
    return { parts: owned,
      matches(next) { const shape = geometry(next).shape; return shape.length === geo.shape.length && shape.every((v, i) => v === geo.shape[i]); },
      update(next) {
        const prior = snapshot; snapshot = next;
        if (prior.subtitle !== next.subtitle) panel.redraw();
        if (field && (gate(field, blocked('text')) || prior.name !== next.name || prior.suffix !== next.suffix || prior.placeholder !== next.placeholder || prior.typing !== next.typing)) field.redraw();
        if (status) {
          status.hidden = !next.status?.label;
          if (prior.status?.label !== next.status?.label || prior.status?.tone !== next.status?.tone) status.redraw();
        }
        suggestions.forEach((it, i) => {
          const value = next.suggestions[i], old = prior.suggestions[i]; it.hidden = !value; it.suggestionId = value?.id ?? null;
          const changed = gate(it, suggestionBlocked(value));
          if (changed || value?.label !== old?.label || Boolean(value) !== Boolean(old)) it.redraw();
        });
        for (const { it, method } of requests) if (gate(it, blocked(method))) it.redraw();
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
    remove() { if (!removed) { removed = true; phoneWindow?.removeEventListener('resize', resize); try { stopInput(); } finally { current.remove(); } } } };
}
