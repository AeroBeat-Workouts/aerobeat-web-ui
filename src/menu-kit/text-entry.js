// @ts-check

import { questKeyboard } from './quest-keyboard.js';
import { textFont } from './kit.js';
import { palette } from './palette.js';

// Only one native input is focused at a time: its selection (start === end is the
// caret), the field that last painted it (redrawn when the selection changes), that
// field's painted text, and a click or tap still waiting to place the caret.
let selection = null, field = null, layout = null, press = null, focused = null;
const PRESS_FRESH_MS = 500;
// Fields are canvas art and the host's click carries no position, so note it here,
// before the host handles the click that opens or reopens a field.
globalThis.window?.addEventListener('click', event => {
  press = { clientX: event.clientX, clientY: event.clientY, at: performance.now() };
  focused?.place(false);
}, true);

function setSelection(next) {
  if (selection?.start === next?.start && selection?.end === next?.end && selection?.value === next?.value) return;
  selection = next;
  if (field && field.alive !== false && !field.hidden) field.redraw?.();
}

/** The painted lines of a field with each one's first index in value; a clipped line drops its ellipsis. */
function textLines({ value, shown = value, x, y, lines }) {
  let start = 0;
  return (lines ?? [{ text: shown === value ? shown : shown.replace(/…$/, ''), x, y }]).map(line => {
    const own = { ...line, start: Math.max(0, value.indexOf(line.text, start)) };
    start = own.start + line.text.length;
    return own;
  });
}
const lineAt = (lines, index) => lines.findLast(line => line.start <= index) ?? lines[0];

/** A canvas point of the painted field under a client point, or null outside it. */
function fieldPoint(menu, item, { clientX, clientY }) {
  const camera = menu?.context?.camera?.camera, canvas = menu?.app?.graphicsDevice?.canvas;
  const mesh = item?.plate?.render?.meshInstances?.[0];
  if (!camera || !canvas || !mesh || item.alive === false || item.hidden) return null;
  const min = mesh.mesh.aabb.getMin(), max = mesh.mesh.aabb.getMax(), world = mesh.node.getWorldTransform();
  const corner = mesh.node.getPosition().clone(), screen = corner.clone();
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
  for (let i = 0; i < 8; i++) {
    corner.set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z);
    camera.worldToScreen(world.transformPoint(corner, corner), screen);
    left = Math.min(left, screen.x); right = Math.max(right, screen.x);
    top = Math.min(top, screen.y); bottom = Math.max(bottom, screen.y);
  }
  const box = canvas.getBoundingClientRect(), [w, h] = item.plateSize;
  const u = (clientX - box.left - left) / (right - left), v = (clientY - box.top - top) / (bottom - top);
  return u >= 0 && u <= 1 && v >= 0 && v <= 1 ? { x: u * w, y: v * h } : null;
}

/** The character boundary of the painted text nearest a canvas point. */
function indexAt({ g, value, shown = value, lines, font }, point) {
  const line = lines.reduce((a, b) => Math.abs(b.y - point.y) < Math.abs(a.y - point.y) ? b : a);
  g.save(); g.font = font;
  const offset = point.x - line.x, wide = i => g.measureText(line.text.slice(0, i)).width;
  let index = 0, near = Math.abs(offset), at = 0;
  for (const char of line.text) {
    at += char.length;
    const distance = Math.abs(wide(at) - offset);
    if (distance < near) { near = distance; index = at; }
  }
  // Past the end of the painted text, including a clipped tail, is the end of the value.
  const last = line === lines.at(-1) && offset > wide(line.text.length) + (shown === value ? 0 : 1);
  g.restore();
  return last ? value.length : line.start + index;
}

/** Whether a native text input is open, for fields whose host marks only XR entry as typing. */
export function textEntryOpen() { return Boolean(focused); }

/**
 * Paint the focused field's selection behind its text, before drawing the text.
 * value is the typed text, shown the painted copy (maybe clipped), x/width its
 * drawn span; wrapped fields pass lines ({text, x, y}) instead of x/y; presses left
 * of from (another button over the field) are left alone. Returns true
 * while text is selected, so the caller omits its caret. Also records where the
 * text is, so a click or tap on it places the caret.
 */
export function drawTextSelection(g, item, options) {
  const { value, shown = value, height = 36, size, weight = 700, width = Infinity, from = 0 } = options;
  const font = textFont({ size, weight }), lines = textLines(options);
  field = item; layout = { g, value, shown, lines, font, from };
  focused?.place(true);
  if (!selection || selection.value !== value || selection.end <= selection.start) return false;
  g.save();
  g.font = font;
  for (const line of lines) {
    const end = line.start + line.text.length, last = line === lines.at(-1);
    const at = i => Math.min(width, g.measureText(i >= value.length ? (lines.length > 1 ? line.text : shown) : line.text.slice(0, Math.max(0, i - line.start))).width);
    if (selection.end <= line.start || !last && selection.start >= end) continue;
    const left = at(selection.start), right = at(selection.end);
    g.globalAlpha = 0.3; g.fillStyle = palette.highlight;
    g.fillRect(line.x + left, line.y - height / 2, Math.max(0, right - left), height);
  }
  g.restore();
  return true;
}

/**
 * Where the focused field's caret goes when it is inside the text: its offset from the
 * line's x (clamped to the painted span) and, for wrapped fields, the line index. Null
 * means the caret is at the end (XR keyboards, a fresh field): paint it after the text.
 */
export function textCaret(g, options) {
  const { value, size, weight = 700, width = Infinity } = options;
  if (!selection || selection.value !== value || selection.start >= value.length) return null;
  const lines = textLines(options), line = lineAt(lines, selection.start);
  g.save(); g.font = textFont({ size, weight });
  const x = Math.min(width, g.measureText(line.text.slice(0, selection.start - line.start)).width);
  g.restore();
  return { x, line: lines.indexOf(line) };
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
    // select covers Ctrl+A; the others also report a caret move or a collapse.
    const selectionEvents = ['select', 'selectionchange', 'input', 'keyup'];
    let owner = null;
    let composition;
    const queryEvents = { search: enter, change, beforeinput: softEnter,
      compositionstart: startComposition, compositionupdate: previewComposition, compositionend: change };

    function cleanup() {
      if (ended) return;
      ended = true;
      if (active === cleanup) active = null;
      if (input) {
        // Release before the last repaint, so a field painting by textEntryOpen() drops its caret.
        if (focused === owner) focused = null;
        setSelection(null); field = layout = null;
        globalThis.window?.removeEventListener('mousedown', keepFocus, true);
        globalThis.document.removeEventListener?.('selectionchange', select);
        input.removeEventListener('keydown', moved);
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
    function select() {
      if (ended || !input) return;
      const { selectionStart: start, selectionEnd: end, value } = input;
      setSelection(Number.isInteger(start) ? { start, end, value } : null);
    }
    // A held arrow key repeats keydown only, and the caret moves after it.
    function moved() { press = null; setTimeout(select, 0); }
    // The text a press would land on: a press on the focused field must not blur (submit) it.
    function pressed(at) {
      if (!layout || !input || layout.value !== input.value) return null;
      const point = fieldPoint(menu, field, at);
      return point && point.x >= layout.from ? point : null;
    }
    function keepFocus(event) { if (pressed(event)) event.preventDefault(); }
    // Move the caret to a fresh click or tap on the text; used once a field has painted it.
    function place(painting) {
      if (ended || !press || performance.now() - press.at > PRESS_FRESH_MS) return;
      const point = pressed(press);
      if (!point) return;
      const index = indexAt(layout, point);
      input.setSelectionRange?.(index, index);
      if (painting) selection = { start: index, end: index, value: input.value };
      else select();
    }
    // The floating webcam keyboard types where the native caret is.
    function type(key) {
      const value = input.value;
      let start = input.selectionStart ?? value.length;
      const end = input.selectionEnd ?? start;
      if (key === 'back' && start === end) start -= Array.from(value.slice(0, start)).at(-1)?.length ?? 0;
      const insert = key === 'back' || value.length - (end - start) + key.length > maxLength ? '' : key;
      input.value = value.slice(0, start) + insert + value.slice(end);
      const caret = start + insert.length;
      input.setSelectionRange?.(caret, caret);
      select();
      set(bound());
    }
    // Bound the native value, keeping its caret. The email field is a text input (email
    // inputs expose no caret), so it also trims as email inputs do.
    function bound() {
      const value = input.value, lead = isEmail ? value.length - value.trimStart().length : 0;
      const next = (isEmail ? value.trim() : value).slice(0, maxLength);
      if (next === value) return value;
      const caret = Math.max(0, Math.min(next.length, (input.selectionStart ?? next.length) - lead));
      input.value = next;
      input.setSelectionRange?.(caret, caret);
      select();
      return next;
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
      press = null;
      const value = bound();
      if (value !== current) set(value);
    }
    // entered: the athlete pressed Enter or Search, rather than leaving the field.
    function enter() { submit({ entered: true }); }
    function submit({ entered = false } = {}) {
      if (ended) return;
      // A system keyboard can commit its final value without an intermediate input event.
      if (input) current = bound();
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
            press = null;
            if (input) type(key);
            else set(key === 'back' ? current.slice(0, -1) : current + key);
            return current;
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
      Object.assign(input, { type: isName || isEmail ? 'text' : 'search', id: isName ? 'name-entry-input' : isEmail ? 'email-entry-input' : 'search-v2-input', autocomplete: 'off', spellcheck: false, maxLength, value: current });
      input.enterKeyHint = isName || isEmail ? 'done' : 'search';
      if (mode === 'query') {
        for (const [type, handler] of Object.entries(queryEvents)) input.addEventListener(type, handler);
      }
      if (isEmail) { input.inputMode = 'email'; input.autocapitalize = 'none'; input.setAttribute('autocorrect', 'off'); }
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
      input.addEventListener('keydown', moved);
      globalThis.document.addEventListener?.('selectionchange', select);
      globalThis.window?.addEventListener('mousedown', keepFocus, true);
      input.focus({ preventScroll: true });
      input.setSelectionRange?.(input.value.length, input.value.length);
      focused = owner = { place };
      select();
      // The host may have painted the field as typing before this input existed.
      place(false);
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
