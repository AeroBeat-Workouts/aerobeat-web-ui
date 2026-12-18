// @ts-check
// Host-owned camera, same world: narrow menu panels use the original tabs framing.
import { isNarrow, narrowFramedScreens } from './v2-common.js';
import { menuLayout } from './metrics.js';
import { CONFIRM_CLEARANCE } from './wrist-confirm.js';

/**
 * Attach flat-menu framing to an existing runtime. The host must supply visibility
 * truth; navigation alone must never let menu framing override a gameplay camera.
 * The returned cleanup callback also exposes tick/reset for explicit host checks.
 */
export function attachMenuFraming(menu, nav, { isMenuVisible, framedScreens = narrowFramedScreens } = {}) {
  if (typeof isMenuVisible !== 'function') {
    throw new TypeError('attachMenuFraming requires an explicit isMenuVisible callback');
  }
  const camera = menu.context.camera.camera;
  const tanBase = Math.tan(camera.fov * Math.PI / 360) * Math.min(1, innerWidth / innerHeight / 1.6);
  let narrowed = false;
  let disposed = false;

  const visibleFlatMenu = () => !menu.xr?.active && isMenuVisible();
  function reset() {
    if (!narrowed) return;
    narrowed = false;
    // Hidden gameplay and XR own their camera. Relinquish without restoring it.
    if (!visibleFlatMenu()) return;
    const aspect = innerWidth / innerHeight;
    camera.fov = 2 * Math.atan(tanBase * Math.max(1, 1.6 / aspect)) * 180 / Math.PI;
  }
  function tick() {
    if (disposed) return;
    if (!visibleFlatMenu()) { narrowed = false; return; }
    if (!isNarrow(menu) || !framedScreens.has(nav.current)) { reset(); return; }
    narrowed = true;
    const layout = menuLayout(menu);
    const confirm = menu.hands?.tracking && menu.hands.webcamControlMode?.startsWith('wrist-confirm-');
    const fitHeight = Math.max(layout.height + (confirm ? 2 * CONFIRM_CLEARANCE : 0), layout.width / (innerWidth / innerHeight));
    camera.fov = 2 * Math.atan(tanBase * fitHeight / 1000) * 180 / Math.PI;
  }
  function onResize() {
    if (disposed) return;
    tick();
    // Rebuild both narrow and wide layouts, but only on a visible, framed flat menu.
    if (visibleFlatMenu() && framedScreens.has(nav.current)) nav.refresh();
  }
  menu.app.on('update', tick);
  window.addEventListener('resize', onResize);
  function cleanup() {
    if (disposed) return;
    menu.app.off('update', tick);
    window.removeEventListener('resize', onResize);
    reset();
    disposed = true;
  }
  return Object.assign(cleanup, { tick, reset });
}
