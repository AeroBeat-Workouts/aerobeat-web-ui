// @ts-check

import { BODY, TARGET_MIN, TARGET_GAP } from './metrics.js';

// The approved world-space keyboard: big keys for wrists and rays.
// onKey(ch) gets a character or 'back'; the digits toggle is handled here.
const KEY_ROWS = ['qwertyuiop', 'asdfghjkl_', 'zxcvbnm'];
const DIGITS = '1234567890';
const DONE_WIDTH = 220;
export function keyboard(kit, { x = 800, y = 440, mode = 'query', onKey }) {
  let digits = false;
  const keys = [];
  const pitch = TARGET_MIN + TARGET_GAP;
  const side = 3 * pitch + TARGET_MIN / 2 + TARGET_GAP + 60;
  KEY_ROWS.forEach((r, ri) => [...r].forEach((ch, ci) => {
    const shown = () => (digits && ri === 0 ? DIGITS[ci] : ch);
    const k = kit.add({ kind: 'pill', x: x - (r.length - 1) * pitch / 2 + ci * pitch, y: y + ri * pitch, w: TARGET_MIN, h: TARGET_MIN, label: ch, size: BODY, name: 'key-' + ch, depth: 1.7,
      onSelect: () => onKey(shown()) });
    k.shown = shown; keys.push(k);
  }));
  keys.push(kit.add({ kind: 'pill', x: x + side, y: y + 2 * pitch, w: 120, h: TARGET_MIN, label: '⌫', size: BODY, name: 'key-back', depth: 1.7, onSelect: () => onKey('back') }));
  const dig = kit.add({ kind: 'pill', x: x - side, y: y + 2 * pitch, w: 120, h: TARGET_MIN, label: '123', size: BODY, name: 'key-digits', depth: 1.7, onSelect: () => {
    digits = !digits;
    for (const k of keys) if (k.shown) k.set({ label: k.shown() });
    dig.set({ label: digits ? 'abc' : '123' });
  } });
  keys.push(dig);
  if (mode === 'email') {
    // Flank the existing Done control; keep the letter rows and utility keys intact.
    const offset = DONE_WIDTH / 2 + TARGET_GAP + TARGET_MIN / 2;
    ['@', '.'].forEach((ch, i) => keys.push(kit.add({ kind: 'pill',
      x: x + (i === 0 ? -offset : offset), y: y + 3 * pitch,
      w: TARGET_MIN, h: TARGET_MIN, label: ch, size: BODY, name: 'key-' + ch,
      depth: 1.7, onSelect: () => onKey(ch) })));
  }
  return keys;
}

/**
 * Text entry in the existing menu kit. Query mode maps the VR underscore key to
 * a space; name/email modes preserve it. Email adds @ and . world keys.
 * The caller owns state and route/XR
 * transitions; replacing a request or disposing is silent.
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
  function requestQuery({ value = '', onChange, onSubmit, onCancel, mode = 'query', label = mode === 'name' ? 'Name' : mode === 'email' ? 'Email' : 'Search', maxLength = 32 }) {
    if (disposed) throw new Error('Text entry is disposed');
    const isName = mode === 'name', isEmail = mode === 'email';
    active?.();
    let current = value.slice(0, maxLength);
    let ended = false;
    let input = null;
    let keys = [];
    const keyboardEvents = ['keydown', 'keyup', 'keypress'];

    function cleanup() {
      if (ended) return;
      ended = true;
      if (active === cleanup) active = null;
      if (input) {
        input.removeEventListener('input', change);
        input.removeEventListener('blur', submit);
        for (const type of keyboardEvents) input.removeEventListener(type, keyEvent);
        input.remove();
        input = null;
      }
      for (const key of keys) kit.remove(key);
      keys = [];
    }
    function set(value) {
      current = value.slice(0, maxLength);
      onChange?.(current);
    }
    function change() {
      if (ended) return;
      const value = input.value.slice(0, maxLength);
      input.value = value;
      set(value);
    }
    function submit() {
      if (ended) return;
      cleanup();
      onSubmit?.(current);
    }
    function keyEvent(event) {
      event.stopPropagation();
      if (event.type !== 'keydown' || ended || event.isComposing) return;
      if (event.key === 'Enter') {
        event.preventDefault();
        submit();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        cleanup();
        onCancel?.(current);
      }
    }

    active = cleanup;
    if (menu.xr.active) {
      keys = keyboard(kit, { x: 800, y: 420, mode, onKey: key => {
        if (ended) return;
        set(key === 'back' ? current.slice(0, -1) : current + (key === '_' && !isName && !isEmail ? ' ' : key));
      } });
      keys.push(kit.add({ kind: 'pill', name: isName ? 'name-keyboard-done' : isEmail ? 'email-keyboard-done' : 'search-keyboard-done', x: 800, y: 420 + 3 * (TARGET_MIN + TARGET_GAP), w: DONE_WIDTH, h: TARGET_MIN, label: 'Done', size: BODY, depth: 1.7, onSelect: submit }));
      kit.reveal(keys, { delay: 0 });
    } else {
      input = document.createElement('input');
      Object.assign(input, { type: isName ? 'text' : isEmail ? 'email' : 'search', id: isName ? 'name-entry-input' : isEmail ? 'email-entry-input' : 'search-v2-input', autocomplete: 'off', spellcheck: false, maxLength, value: current });
      if (isName || isEmail) input.enterKeyHint = 'done';
      if (isEmail) input.inputMode = 'email';
      input.setAttribute('aria-label', label);
      input.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;border:0;padding:0;pointer-events:none;';
      input.addEventListener('input', change);
      input.addEventListener('blur', submit);
      for (const type of keyboardEvents) input.addEventListener(type, keyEvent);
      document.body.appendChild(input);
      input.focus({ preventScroll: true });
    }
    return cleanup;
  }

  unregister = kit.onDispose(dispose);
  return { requestQuery, requestName: (options = {}) => requestQuery({ ...options, mode: 'name' }), dispose };
}
