import { part, text, rr, palette, panelSwitcher, NARROW, disableTarget } from '../../menu-kit/index.js';
import { createAvatarControls } from './avatar-controls.js';

export function createAvatarScreen({ kit, menu = kit.menu }, { model, actions }) {
  const m = kit.metrics, L = kit.layout, c = L.centre, mobile = m.id === 'mobile';
  const gap = m.TARGET_GAP, hit = m.TARGET_MIN, bottom = m.phonePortrait ? L.bottom - L.inset : c.bottom;
  const top = mobile ? c.top + NARROW.sectionH + c.top - L.headerY - L.headerH / 2 : c.top;
  const [left, right] = mobile ? [c, c] : L.columns([560, 960]);
  const ctx = { kit, menu }, canvas = menu.app.graphicsDevice.canvas;
  let tab = 'edit', controls, figure, actor, image, owned = [], shown = false, dead = false;
  const editable = !model.disabled && typeof actions?.change === 'function';
  let value = model.value, mode = model.mode, drag;
  const listeners = new AbortController(), options = { capture: true, signal: listeners.signal };
  function press(o, d, source) {
    if (!shown || dead || !actor || drag?.source || figure.target.disabled) return;
    const p = menu.rayToDesign(o, d, figure.depth);
    if (p && Math.abs(p.x - figure.x) <= figure.w / 2 && Math.abs(p.y - figure.y) <= figure.h / 2) {
      drag = { source, x: p.x };
    }
  }
  function tick() {
    if (drag?.source) {
      const ray = menu.xr.ray(drag.source);
      const p = ray?.selecting && !figure.target.disabled && menu.rayToDesign(ray.o, ray.d, figure.depth);
      if (!p) drag = null;
      else {
        actor.rotate((p.x - drag.x) * .012);
        drag.x = p.x;
      }
    }
    actor?.tick(performance.now());
  }
  function change(next) {
    value = next; actions.change(value, mode); actor?.update(value, mode);
  }
  function preview() {
    const { x, w } = right, y = bottom - 24 - hit / 2, h = bottom - top - hit - gap - 104;
    owned.push(part(kit, 'avatar-preview', x, (top + bottom) / 2, w, bottom - top, (g, W) => {
      text(g, 'Your Avatar', W / 2, 24 + m.H2, { size: m.H2, align: 'center', color: palette.text, max: W - 48 });
    }, undefined, { v2Centre: true, frontFacing: m.id === 'vr' }));
    const plate = { kind: 'plate', noMat: true, depth: 1.69 };
    figure = part(kit, 'avatar-figure', x, top + 80 + h / 2, w - 48, h, (g, W, H) => {
      if (!image) return;
      const s = Math.min(W / image.width, H / image.height);
      g.drawImage(image, (W - image.width*s)/2, (H - image.height*s)/2, image.width*s, image.height*s);
    // Native target for XR aim; the press listener follows the held source, not a click.
    }, typeof actions?.createPreview === 'function' ? () => {} : undefined, { ...plate, live: true });
    owned.push(figure);
    const width = Math.min((w - 48 - gap) / 2, 320);
    const buttons = ['flow', 'boxing'].map((key, i) => part(kit, `avatar-${key}`, x + (i ? 1 : -1)*(width + gap)/2, y, width, hit, (g,W,H) => {
      rr(g, 0, 0, W, H, 16); g.fillStyle = mode === key ? palette.selectedFill : palette.rowFill; g.fill();
      text(g, i ? 'Boxing' : 'Flow', W/2, H/2 + m.BODY*.36, { size: m.BODY, align: 'center', color: mode === key ? palette.highlightText : palette.text, max: W - 16 });
    }, () => {
      if (!editable || dead || mode === key) return;
      mode = key; change(value); buttons.forEach(b => b.redraw());
    }, plate));
    owned.push(...buttons);
    if (!editable) buttons.forEach(b => disableTarget(menu, b, true));
    if (typeof actions?.createPreview !== 'function') return;
    actor = actions.createPreview(frame => { image = frame; figure?.redraw(); });
    actor.update(value, mode); menu.app.on('update', tick);
  }
  function release(page) {
    if (page.actor) { menu.app.off('update', tick); page.actor.destroy(); }
    page.controls?.remove();
    for (const item of page.owned) kit.remove(item);
  }
  function build(next) {
    const previous = { tab, controls, figure, actor, image, owned, drag };
    const before = new Set(kit.items);
    tab = next; owned = []; controls = figure = actor = image = drag = null;
    try {
      if (mobile) panelSwitcher(ctx, { id: 'avatar', selected: tab, tabs: [{key:'edit',label:'Edit'}, {key:'preview',label:'Preview'}], onSelect(key) {
        if (!dead && tab === next && key !== tab) build(key);
      } });
      owned = [...kit.items].filter(it => !before.has(it));
      if (!mobile || tab === 'edit') controls = createAvatarControls(ctx, { slot: {...left, top, bottom}, value, onChange: editable ? change : null });
      if (!mobile || tab === 'preview') preview();
      if (shown) reveal();
    } catch (error) {
      const staged = [...kit.items].filter(it => !before.has(it) && !it.removing && !controls?.parts.includes(it));
      release({ actor, controls, owned: staged });
      ({ tab, controls, figure, actor, image, owned, drag } = previous);
      throw error;
    }
    release(previous);
  }
  function reveal(opts) { if (!dead) { shown = true; kit.reveal(owned, opts); controls?.reveal(opts); } }
  function point(e) {
    const rect = canvas.getBoundingClientRect();
    return menu.screenToDesign(e.clientX - rect.left, e.clientY - rect.top);
  }
  canvas.addEventListener('pointerdown', e => {
    if (menu.xr.active || !shown || !e.isPrimary || e.button !== 0) return;
    const p = point(e); if (!p) return;
    const wheel = controls?.pickColor?.(p);
    if (!wheel && (!actor || !figure || Math.abs(p.x-figure.x)>figure.w/2 || Math.abs(p.y-figure.y)>figure.h/2)) return;
    drag = { id: e.pointerId, x: p.x, wheel }; canvas.setPointerCapture(e.pointerId);
    e.preventDefault(); e.stopImmediatePropagation();
  }, options);
  canvas.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    const p = point(e); if (!p) return;
    if (drag.wheel) controls.pickColor(p); else actor.rotate((p.x - drag.x)*.012);
    drag.x = p.x; e.preventDefault(); e.stopImmediatePropagation();
  }, options);
  canvas.addEventListener('lostpointercapture', e => { if (drag?.id === e.pointerId) drag = null; }, options);
  if (typeof actions?.createPreview === 'function') {
    listeners.signal.addEventListener('abort', menu.xr.onPress(press), { once: true });
  }
  try { build(tab); } catch (error) { listeners.abort(); throw error; }
  return { get parts() { return owned.concat(controls?.parts ?? []); }, reveal,
    remove() { if (!dead) { dead = true; listeners.abort(); release({ actor, controls, owned }); } } };
}
