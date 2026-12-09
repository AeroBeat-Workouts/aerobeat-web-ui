// @ts-check
// Greeting body only: the host supplies its date and owns admission and navigation.
import { onboardingPanel, T, FONT, rr, palette, strokeWidth } from '../../menu-kit/index.js';

// Source cake remains local canvas artwork, not a new kit glyph or theme asset.
function drawCake(g, cx, cy, s, metrics) {
  const plate = (x, y, w, h, r, fill) => { rr(g, cx + x * s, cy + y * s, w * s, h * s, r * s); g.fillStyle = fill; g.fill(); };
  plate(-1, 0.05, 2, 0.95, 0.14, palette.cta);
  plate(-0.72, -0.5, 1.44, 0.6, 0.12, palette.panelFill);
  g.strokeStyle = palette.ctaText; g.lineWidth = strokeWidth(0.08 * s, metrics); g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath();
  for (let i = 0; i <= 8; i++) { const x = -1 + i * 0.25, y = 0.38 + (i % 2 ? 0.12 : 0); if (i) g.lineTo(cx + x * s, cy + y * s); else g.moveTo(cx + x * s, cy + y * s); }
  g.stroke();
  for (const x of [-0.4, 0, 0.4]) {
    plate(x - 0.06, -0.9, 0.12, 0.42, 0.04, palette.text);
    g.beginPath(); g.ellipse(cx + x * s, cy - 1.04 * s, 0.08 * s, 0.14 * s, 0, 0, Math.PI * 2); g.fillStyle = palette.highlight; g.fill();
  }
}

/**
 * @param {{kit:object,menu?:object}} context Existing host kit/runtime.
 * @param {{model:import('./birthday-hello-contracts.js').BirthdayHelloModel,actions:import('./birthday-hello-contracts.js').BirthdayHelloActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createBirthdayHelloScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions;
  const measure = document.createElement('canvas').getContext('2d');
  function geometry() {
    const m = kit.metrics, c = kit.layout.centre, inner = c.w - 48;
    const sizes = [Math.round(m.H1 * 1.3), Math.round(m.H1 * 1.15), m.H1];
    const size = sizes.find(s => { measure.font = `700 ${s}px ${FONT}`; return measure.measureText('Happy Birthday!').width <= inner - 24; }) ?? m.H1;
    const badgeW = Math.min(Math.round(m.H1 * 5.8), c.h * 0.48), textH = size + m.BODY + 60;
    const gap = Math.max(16, (c.h - 48 - badgeW - textH) / 3), badgeY = c.top + 24 + gap + badgeW / 2;
    return { m, c, inner, size, badgeW, textH, gap, badgeY, shape: [m.id, ...Object.values(m), c.x, c.y, c.top, c.w, c.h, size] };
  }
  function install(next) {
    let candidate;
    try { candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial) {
    let snapshot = initial, dead = false, words;
    const geo = geometry(), { m, c, inner, size, badgeW, textH, gap, badgeY } = geo;
    const before = new Set(kit.items), owned = [];
    function remove() { if (dead) return; dead = true; for (const it of owned) kit.remove(it); }
    try {
      const panel = onboardingPanel(kit, 'ob-panel', null, {});
      const badge = kit.add({ kind: 'plate', noMat: true, name: 'birthday-cake', x: c.x, y: badgeY, w: badgeW, h: badgeW, depth: 1.72,
        draw: (g, W, H) => {
          const line = strokeWidth(W * 0.019, m);
          g.beginPath(); g.arc(W / 2, H / 2, W / 2 - line, 0, Math.PI * 2); g.fillStyle = palette.selectedFill; g.fill();
          g.lineWidth = line; g.strokeStyle = palette.highlight; g.stroke(); drawCake(g, W / 2, H / 2 + W * 0.07, W * 0.29, m);
        } });
      badge.panel = panel;
      words = kit.add({ kind: 'plate', noMat: true, name: 'birthday-hello-text', x: c.x, y: badgeY + badgeW / 2 + gap + textH / 2, w: inner, h: textH, depth: 1.72,
        draw: (g, W) => {
          T(g, 'Happy Birthday!', W / 2, 18 + size * 0.86, { size, align: 'center', color: palette.text, max: W - 24 });
          if (snapshot.dateLabel) T(g, snapshot.dateLabel, W / 2, 18 + size + 18 + m.BODY * 0.86, { size: m.BODY, weight: 400, align: 'center', color: palette.mutedText, max: W - 24 });
        } });
      words.panel = panel;
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
    } catch (error) { for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it); remove(); throw error; }
    return { parts: owned,
      matches() { const shape = geometry().shape; return shape.length === geo.shape.length && shape.every((v, i) => v === geo.shape[i]); },
      update(next) { const prior = snapshot; snapshot = next; if (prior.dateLabel !== next.dateLabel) words.redraw(); },
      reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model);
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { if (current.matches()) current.update(next); else install(next); } },
    remove() { if (!removed) { removed = true; current.remove(); } } };
}
