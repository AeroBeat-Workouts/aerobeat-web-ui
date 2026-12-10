// @ts-check
// Native theme swap note only; the host owns the actual transition.
import { part, disableTarget, T, FONT, palette, wrapLines } from '../../menu-kit/index.js';

/**
 * @param {{kit:object,menu?:object}} context Existing host kit/runtime.
 * @param {{model:import('./theme-swap-contracts.js').ThemeSwapModel,actions:import('./theme-swap-contracts.js').ThemeSwapActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createThemeSwapScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions;
  const PAD = 24, measure = document.createElement('canvas').getContext('2d');
  function geometry() {
    const m = kit.metrics, L = kit.layout, c = L.centre;
    const w = m.id === 'desktop' ? Math.min(760, L.width - 2 * L.inset) : c.w;
    return { m, c, w, shape: [m.id, ...Object.values(m), c.x, c.y, c.h, w] };
  }
  function install(next) {
    let candidate;
    try { candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial) {
    let snapshot = initial, dead = false, panel;
    const geo = geometry(), { m, c, w } = geo, before = new Set(kit.items), owned = [];
    function remove() {
      if (dead) return; dead = true;
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
    }
    try {
      panel = part(kit, 'theme-swap-note', c.x, c.y, w, c.h, (g, W) => {
        measure.font = `700 ${m.H2}px ${FONT}`;
        const size = measure.measureText(snapshot.title).width <= W - PAD * 2 ? m.H2 : m.H3;
        T(g, snapshot.title, PAD, 66, { size, color: palette.text, max: W - PAD * 2 });
        const lines = snapshot.subtitle ? wrapLines(g, snapshot.subtitle, W - PAD * 2, { size: m.TEXT_MIN, weight: 400, role: 'subtitle' }).slice(0, 2) : [];
        lines.forEach((line, i) => T(g, line, PAD, 106 + i * 32, { size: m.TEXT_MIN, weight: 400, role: 'subtitle', color: palette.mutedText, max: W - PAD * 2 }));
      }, undefined, { v2Centre: true });
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned,
      matches() { const shape = geometry().shape; return shape.length === geo.shape.length && shape.every((v, i) => v === geo.shape[i]); },
      update(next) { const prior = snapshot; snapshot = next; if (prior.title !== next.title || prior.subtitle !== next.subtitle) panel.redraw(); },
      reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model);
  return {
    get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { if (current.matches()) current.update(next); else install(next); } },
    remove() { if (!removed) { removed = true; current.remove(); } },
  };
}
