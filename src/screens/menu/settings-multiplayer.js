import { FONT, T, rr, wrapLines, palette, part, disableTarget } from '../../menu-kit/index.js';
import { createMultiplayerScreen } from './multiplayer.js';

const PAD = 24;
let measure;
function textWidth(text, size) {
  measure.font = `700 ${size}px ${FONT}`;
  return measure.measureText(text).width;
}

// Settings only. Signup has its own first-run eligibility and ceremony navigation.
export function createSettingsMultiplayerScreen({ kit, menu = kit.menu }, { model, actions = {} }) {
  const options = createMultiplayerScreen({ kit, menu }, { model, actions });
  let gate = [], shown = false, removed = false, revealOptions;
  function clearGate() {
    for (const item of gate) { disableTarget(menu, item, true); kit.remove(item); }
    gate = [];
  }
  function buildGate(v) {
    if (options.parts.length) return;
    const child = v.ageBand === 'under13';
    const title = 'Multiplayer Options';
    const subtitle = child ? 'AeroBeat accounts are for ages 13 and over.' : 'Complete your birthday before choosing multiplayer options.';
    const label = child ? 'Keep playing as a guest' : 'Continue to birthday';
    const select = child ? actions.keepGuest : actions.birthday;
    const disabled = !!v.busy || !select;
    const { H2, H3, BODY, TEXT_MIN, TARGET_MIN } = kit.metrics;
    const L = kit.layout, phone = kit.metrics.phonePortrait;
    const { x, top, bottom, w: width } = phone ? { ...L.centre, bottom: L.bottom - L.inset } : L.homeCentre;
    const max = width - PAD * 2;
    measure ??= document.createElement('canvas').getContext('2d');
    const size = textWidth(title, H2) <= max ? H2 : H3;
    const lines = wrapLines(measure, subtitle, max, { size: TEXT_MIN, weight: 400 });
    const panel = part(kit, 'multiplayer-panel', x, (top + bottom) / 2, width, bottom - top, g => {
      T(g, title, PAD, 66, { size, color: palette.text, max });
      lines.forEach((line, i) => T(g, line, PAD, 106 + i * 32, { size: TEXT_MIN, weight: 400, color: palette.mutedText, max }));
    }, undefined, { v2Centre: true });
    panel.page = { left: x - width / 2 + PAD, inner: max, contentTop: top + (lines.length ? 130 + (lines.length - 1) * 32 : 96), contentBottom: bottom - PAD };
    const button = kit.add({ kind: 'plate', noMat: true, name: 'multiplayer-age', label, disabled, depth: 1.69,
      panel, x, y: panel.page.contentTop + 24 + TARGET_MIN / 2, w: phone ? max : Math.max(TARGET_MIN, Math.min(max, 520)), h: TARGET_MIN,
      draw(g, W, H, item) {
        const text = item.label ?? label;
        item.fade = item.disabled ? 1 / 0.45 : 1;
        rr(g, 0, 0, W, H, 18); g.fillStyle = item.disabled ? palette.rowFill : palette.cta; g.fill();
        let s = BODY; while (s > TEXT_MIN && textWidth(text, s) > W - 40) s--;
        T(g, text, W / 2, H / 2 + s * 0.36, { size: s, align: 'center', color: item.disabled ? palette.mutedText : palette.ctaText, max: W - 24 });
      }, onSelect: () => { if (!button.disabled && gate.includes(button)) select?.(); } });
    disableTarget(menu, button, disabled);
    gate = [panel, button];
    if (shown) kit.reveal(gate, revealOptions);
  }
  const phoneWindow = menu.xr?.active ? null : globalThis.window; // g3w1d: rotation can cross portrait/desktop.
  const resize = () => { if (gate.length) { clearGate(); buildGate(model); } };
  buildGate(model);
  phoneWindow?.addEventListener('resize', resize);
  return {
    get parts() { return gate.length ? gate : options.parts; },
    update(next) { if (!removed) { model = next; clearGate(); options.update(next); buildGate(next); } },
    reveal(opts) { shown = true; revealOptions = opts; options.reveal(opts); if (gate.length) kit.reveal(gate, opts); },
    remove() { removed = true; phoneWindow?.removeEventListener('resize', resize); clearGate(); options.remove(); },
  };
}
