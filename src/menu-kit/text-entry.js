// @ts-check

import { questKeyboard } from './quest-keyboard.js';
import { textFont } from './kit.js';
import { palette } from './palette.js';

// Only one native input is focused at a time: its non-collapsed selection, and
// the field that last painted it (redrawn when the selection changes).
let selection = null, field = null;
function setSelection(next) {
  if (selection?.start === next?.start && selection?.end === next?.end && selection?.value === next?.value) return;
  selection = next;
  if (field && field.alive !== false && !field.hidden) field.redraw?.();
}

/**
 * Paint the focused field's selection behind its text, before drawing the text.
 * value is the typed text, shown the painted copy (maybe clipped), x/width its
 * drawn span. Returns true while text is selected, so the caller omits its caret.
 */
export function drawTextSelection(g, item, { value, shown = value, x, y, height = 36, size, weight = 700, width = Infinity }) {
  field = item;
  if (!selection || selection.value !== value) return false;
  g.save();
  g.font = textFont({ size, weight });
  const at = i => Math.min(width, g.measureText(shown.slice(0, i)).width);
  const left = at(selection.start), right = selection.end >= value.length ? at(shown.length) : at(selection.end);
  g.globalAlpha = 0.3; g.fillStyle = palette.highlight;
  g.fillRect(x + left, y - height / 2, Math.max(0, right - left), height);
  g.restore();
  return true;
}

/**
 * Flat requests focus a native input synchronously within the caller's trusted action.
 * Every XR request (Search, name, email) uses the Quest-style keyboard floating in world
 * space below the head, where the Quest system keyboard appears: that keyboard opens but
 * delivers no text to the page, so XR never focuses a DOM input. Like the system keyboard,
 * Enter submits; the hide key, or a trigger press on any other target than its keys and
 * the opening field, closes it through onCancel with the current value.
 * With tracked webcam wrists (camera menu controls other than mouse-only), a flat request
 * also shows the keyboard along the bottom of the frame beside the focused native input.
 * The caller owns state and route/XR transitions; replacing a request or disposing is silent.
 */
export function createTextEntry(kit, menu) {
  let disposed = false;
  let active = null;
  let unregister = () => {};

  function dispose() {
    if (disposed) return;
    disposed = true;
    active?.();
    unregister();
  }

  /** Start one request and return its idempotent, silent cleanup callback. */
  function requestQuery({ value = '', part, onChange, onSubmit, onCancel, mode = 'query', label = mode === 'name' ? 'Name' : mode === 'email' ? 'Email' : 'Search', maxLength = 32 }) {
    if (disposed) throw new Error('Text entry is disposed');
    const isName = mode === 'name', isEmail = mode === 'email';
    active?.();
    let current = value.slice(0, maxLength);
    let ended = false;
    let input = null;
    let keys = [];
    let unwatch = null;
    const keyboardEvents = ['keydown', 'keyup', 'keypress'];
    // select covers Ctrl+A; the others also report a collapse.
    const selectionEvents = ['select', 'selectionchange', 'input', 'keyup'];
    let composition;
    const queryEvents = { search: enter, change, beforeinput: softEnter,
      compositionstart: startComposition, compositionupdate: previewComposition, compositionend: change };

    function cleanup() {
      if (ended) return;
      ended = true;
      if (active === cleanup) active = null;
      if (input) {
        setSelection(null); field = null;
        for (const type of selectionEvents) input.removeEventListener(type, select);
        input.removeEventListener('input', change);
        input.removeEventListener('blur', submit);
        for (const [type, handler] of Object.entries(queryEvents)) input.removeEventListener(type, handler);
        for (const type of keyboardEvents) input.removeEventListener(type, keyEvent);
        input.remove();
        input = null;
      }
      unwatch?.(); unwatch = null;
      for (const key of keys) kit.remove(key);
      keys = [];
    }
    function hide() {
      if (ended) return;
      cleanup();
      onCancel?.(current);
    }
    // Email inputs expose no selection (selectionStart is null), so none is painted.
    function select() {
      if (ended || !input) return;
      const { selectionStart: start, selectionEnd: end, value } = input;
      setSelection(end > start ? { start, end, value } : null);
    }
    function set(value) {
      current = value.slice(0, maxLength);
      onChange?.(current);
    }
    function startComposition() {
      // The keyboard may report pre-edit text before updating the DOM value.
      composition = { prefix: input.value.slice(0, input.selectionStart ?? input.value.length),
        suffix: input.value.slice(input.selectionEnd ?? input.value.length) };
    }
    function previewComposition(event) {
      if (composition) set(composition.prefix + event.data + composition.suffix);
    }
    function change() {
      if (ended) return;
      const value = input.value.slice(0, maxLength);
      if (input.value !== value) input.value = value;
      if (value !== current) set(value);
    }
    // entered: the athlete pressed Enter or Search, rather than leaving the field.
    function enter() { submit({ entered: true }); }
    function submit({ entered = false } = {}) {
      if (ended) return;
      // A system keyboard can commit its final value without an intermediate input event.
      if (input) current = input.value.slice(0, maxLength);
      cleanup();
      onSubmit?.(current, { entered });
    }
    function softEnter(event) {
      if (event.isComposing || !['insertLineBreak', 'insertParagraph'].includes(event.inputType)) return;
      event.preventDefault();
      enter();
    }
    function keyEvent(event) {
      event.stopPropagation();
      if (event.type !== 'keydown' || ended || event.isComposing) return;
      if (event.key === 'Enter') {
        event.preventDefault();
        enter();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        cleanup();
        onCancel?.(current);
      }
    }

    active = cleanup;
    const xr = menu.xr.active, webcam = !xr && menu.hands?.tracking === true;
    function showKeyboard(options) {
      try {
        keys = questKeyboard(kit, { mode, value: current, maxLength, doneName: 'keyboard-hide', ...options,
          onKey: key => {
            if (ended) return;
            set(key === 'back' ? current.slice(0, -1) : current + key);
            if (input) { input.value = current; select(); }
          },
          onDone: enter, onHide: hide });
      } catch (error) {
        cleanup();
        throw error;
      }
      kit.reveal(keys, { delay: 0 });
    }
    if (xr) {
      showKeyboard({ world: true });
      // Focus leaves the field on a fresh trigger press on any other target. The
      // opening press is still consumed on the first frame, so it is the baseline.
      // The field may be rebuilt while typing, so match it by part name.
      const own = new Set([...keys.map(key => key.id), part?.id].filter(Boolean));
      const isOwn = id => own.has(id) || Boolean(part?.name && [...kit.items].some(it => it.id === id && it.name === part.name));
      let seeded = false, last = null;
      unwatch = menu.hands?.onState?.(state => {
        const hit = state.consumed?.name ?? null;
        if (!seeded) { seeded = true; last = hit; return; }
        if (hit === last) return;
        last = hit;
        if (hit && !isOwn(hit)) hide();
      }) ?? null;
    } else {
      input = document.createElement('input');
      Object.assign(input, { type: isName ? 'text' : isEmail ? 'email' : 'search', id: isName ? 'name-entry-input' : isEmail ? 'email-entry-input' : 'search-v2-input', autocomplete: 'off', spellcheck: false, maxLength, value: current });
      input.enterKeyHint = isName || isEmail ? 'done' : 'search';
      if (mode === 'query') {
        for (const [type, handler] of Object.entries(queryEvents)) input.addEventListener(type, handler);
      }
      if (isEmail) input.inputMode = 'email';
      input.setAttribute('aria-label', label);
      // Chromium resets the caret to zero on each IME commit in a 1px-wide
      // search input. Keep a real editing width even though the canvas paints it.
      input.style.cssText = 'position:fixed;left:0;top:0;width:min(320px,100vw);height:1px;opacity:0;border:0;padding:0;pointer-events:none;';
      // Before change, so the host's repaint already sees the new selection.
      for (const type of selectionEvents) input.addEventListener(type, select);
      input.addEventListener('input', change);
      input.addEventListener('blur', submit);
      for (const type of keyboardEvents) input.addEventListener(type, keyEvent);
      document.body.appendChild(input);
      input.focus({ preventScroll: true });
      if (webcam) {
        // Bottom of the design frame, clear of the field at the top of the panels.
        const L = kit.layout, k = kit.metrics.TARGET_MIN, gap = kit.metrics.TARGET_GAP;
        const slabH = 2 * gap + Math.round(k * 0.9) + gap + 4 * k + 3 * gap;
        showKeyboard({ float: true, bounds: { x: 800, y: L.centre.bottom - slabH / 2, w: 1600, h: slabH, inner: 0, depth: 1.1 } });
      }
    }
    return cleanup;
  }

  unregister = kit.onDispose(dispose);
  return { requestQuery, requestName: (options = {}) => requestQuery({ ...options, mode: 'name' }), dispose };
}
