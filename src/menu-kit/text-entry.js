// @ts-check

import { menuMetrics, menuLayout } from './metrics.js';

// The approved world-space keyboard: big keys for wrists and rays.
// onKey(ch) gets a character or 'back'; the digits toggle is handled here.
const KEY_ROWS = ['qwertyuiop', 'asdfghjkl_', 'zxcvbnm'];
const DIGITS = '1234567890';
const DONE_WIDTH = 220;
/**
 * Bounds use centre coordinates: {x,y,w,h,depth?,inner?}. inner is an inset
 * on every edge (default 24). Omitted bounds use the owning kit's centre panel.
 * x/y optionally override that panel's centre, not the first key position.
 * All geometry is measured at the profile minimum before adding any targets.
 */
export function keyboard(kit, { x, y, bounds, mode = 'query', onKey, onDone, doneName = 'keyboard-done', doneLabel = 'Done' }) {
  const metrics = kit.metrics ?? menuMetrics({}, kit.profile ?? 'vr');
  const panel = bounds ?? kit.layout?.centre ?? menuLayout({}, { profile: metrics.id }).centre;
  const cx = x ?? panel.x, cy = y ?? panel.y;
  const { w, h, inner = 24, depth = kit.layout?.centre?.depth ?? 1.8 } = panel;
  const { TARGET_MIN: target, TARGET_GAP: gap, BODY: size } = metrics;
  const pitch = target + gap, utility = Math.max(target, size * 3.2);
  const doneWidth = Math.max(target, DONE_WIDTH * target / 75);
  const bottomWidths = [utility, ...(mode === 'email' ? [target] : []), doneWidth,
    ...(mode === 'email' ? [target] : []), utility];
  const bottomWidth = bottomWidths.reduce((sum, width) => sum + width, 0) + (bottomWidths.length - 1) * gap;
  const requiredWidth = Math.max(10 * target + 9 * gap, bottomWidth) + 2 * inner;
  const requiredHeight = 4 * target + 3 * gap + 2 * inner;
  if (![cx, cy, w, h, inner, depth].every(Number.isFinite) || inner < 0 || depth <= 0) {
    throw new RangeError('Keyboard bounds require finite x/y/w/h, nonnegative inner and positive depth');
  }
  if (w < requiredWidth || h < requiredHeight) {
    throw new RangeError(`Keyboard bounds insufficient: requires at least ${requiredWidth}×${requiredHeight} design pixels including ${inner}px inner inset; received ${w}×${h} (${metrics.id})`);
  }
  let digits = false;
  const keys = [];
  const firstY = cy - 1.5 * pitch;
  const add = (name, label, px, py, width, onSelect) => {
    const key = kit.add({ kind: 'pill', name, label, x: px, y: py, w: width, h: target, size, depth, onSelect });
    keys.push(key);
    return key;
  };
  KEY_ROWS.forEach((row, ri) => [...row].forEach((ch, ci) => {
    const shown = () => (digits && ri === 0 ? DIGITS[ci] : ch);
    const key = add('key-' + ch, ch, cx - (row.length - 1) * pitch / 2 + ci * pitch,
      firstY + ri * pitch, target, () => onKey(shown()));
    key.shown = shown;
  }));
  // Utilities and Done share one measured row; email punctuation flanks Done.
  let left = cx - bottomWidth / 2;
  let index = 0;
  const bottom = (name, label, onSelect) => {
    const width = bottomWidths[index++];
    const key = add(name, label, left + width / 2, firstY + 3 * pitch, width, onSelect);
    left += width + gap;
    return key;
  };
  const dig = bottom('key-digits', '123', () => {
    digits = !digits;
    for (const key of keys) if (key.shown) key.set({ label: key.shown() });
    dig.set({ label: digits ? 'abc' : '123' });
  });
  if (mode === 'email') bottom('key-@', '@', () => onKey('@'));
  // Reserve the same slot for direct callers that do not need a Done action.
  if (onDone) bottom(doneName, doneLabel, onDone);
  else { left += bottomWidths[index++] + gap; }
  if (mode === 'email') bottom('key-.', '.', () => onKey('.'));
  bottom('key-back', '⌫', () => onKey('back'));
  return keys;
}

/**
 * Flat requests focus a native input synchronously within the caller's trusted action.
 * Every XR request (Search, name, email) uses the world key panel: the Quest system
 * keyboard opens but delivers no text to the page, so XR never focuses a DOM input.
 * Query mode maps the panel's _ key to a space. The caller owns state and
 * route/XR transitions; replacing a request or disposing is silent.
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
  function requestQuery({ value = '', onChange, onSubmit, onCancel, mode = 'query', label = mode === 'name' ? 'Name' : mode === 'email' ? 'Email' : 'Search', maxLength = 32, bounds }) {
    if (disposed) throw new Error('Text entry is disposed');
    const isName = mode === 'name', isEmail = mode === 'email';
    active?.();
    let current = value.slice(0, maxLength);
    let ended = false;
    let input = null;
    let keys = [];
    const keyboardEvents = ['keydown', 'keyup', 'keypress'];
    let composition;
    const queryEvents = { search: submit, change: submit, beforeinput: softEnter,
      compositionstart: startComposition, compositionupdate: previewComposition, compositionend: change };

    function cleanup() {
      if (ended) return;
      ended = true;
      if (active === cleanup) active = null;
      if (input) {
        input.removeEventListener('input', change);
        input.removeEventListener('blur', submit);
        for (const [type, handler] of Object.entries(queryEvents)) input.removeEventListener(type, handler);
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
    function submit() {
      if (ended) return;
      // A system keyboard can commit its final value without an intermediate input event.
      if (input) current = input.value.slice(0, maxLength);
      cleanup();
      onSubmit?.(current);
    }
    function softEnter(event) {
      if (event.isComposing || !['insertLineBreak', 'insertParagraph'].includes(event.inputType)) return;
      event.preventDefault();
      submit();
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
      try {
        keys = keyboard(kit, { bounds, mode, onDone: submit,
          doneName: isName ? 'name-keyboard-done' : isEmail ? 'email-keyboard-done' : 'search-keyboard-done',
          doneLabel: isName || isEmail ? 'Done' : 'Search',
          onKey: key => {
            if (ended) return;
            set(key === 'back' ? current.slice(0, -1) : current + (key === '_' && mode === 'query' ? ' ' : key));
          } });
      } catch (error) {
        cleanup();
        throw error;
      }
      kit.reveal(keys, { delay: 0 });
    } else {
      input = document.createElement('input');
      Object.assign(input, { type: isName ? 'text' : isEmail ? 'email' : 'search', id: isName ? 'name-entry-input' : isEmail ? 'email-entry-input' : 'search-v2-input', autocomplete: 'off', spellcheck: false, maxLength, value: current });
      input.enterKeyHint = isName || isEmail ? 'done' : 'search';
      if (mode === 'query') {
        for (const [type, handler] of Object.entries(queryEvents)) input.addEventListener(type, handler);
      }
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
