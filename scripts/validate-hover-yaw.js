// gtj6w.3: hover text over controls on the angled VR side panels inherits the panel yaw
// and stays where the camera-plane fit put it on screen. Source-only, real PlayCanvas math.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { alignToSourcePanel } from '../src/menu-kit/tooltip-placement.js';

const previous = globalThis.pc;
const rendererRequire = createRequire(new URL('../../aerobeat-web-renderer/package.json', import.meta.url));
await import(pathToFileURL(rendererRequire.resolve('playcanvas')).href);
const pc = globalThis.pc;
if (previous === undefined) delete globalThis.pc; else globalThis.pc = previous;

const TAN = Math.tan(20 * Math.PI / 180), eye = new pc.Vec3(0, 1.6, 0);
const cameraRotation = new pc.Quat().setFromEulerAngles(-4, 0, 0);
const worldAt = (x, y, d) => cameraRotation.transformVector(new pc.Vec3((x / 1600 * 2 - 1) * TAN * 1.6, (1 - y / 1000 * 2) * TAN, -1), new pc.Vec3()).mulScalar(d).add(eye);
const ctx = { cameraPosition: eye, cameraRotation, worldAt, pxAt: d => 2 * d * TAN / 1000 };
const node = () => new pc.GraphNode();
const kit = { ctx, pc, metrics: { id: 'vr' } };

for (const [panelX, sign] of [[300, 1], [1300, -1]]) {
  const yaw = sign * 16, panel = { kind: 'panel', x: panelX, y: 500, w: 400, h: 600 };
  // A source on the side panel, posed as placeOnPanel does: camera rotation, then the panel yaw.
  const root = node(); root.setRotation(new pc.Quat().mul2(cameraRotation, new pc.Quat().setFromEulerAngles(0, yaw, 0)));
  const source = { x: panelX, y: 450, depth: 1.75, px: ctx.pxAt(1.75), base: worldAt(panelX, 450, 1.75), root, containingPanel: panel };
  const tip = { depth: 1.1, base: worldAt(panelX + 40, 380, 1.1), root: node() }, placed = tip.base.clone();
  assert.equal(alignToSourcePanel(kit, tip, source), true, 'side-panel hover text is aligned');
  const tipRotation = tip.root.getRotation();
  assert.ok(Math.abs(Math.abs(tipRotation.dot(root.getRotation())) - 1) < 1e-9, `inherits the ${yaw}° panel rotation`);
  const normal = tipRotation.transformVector(new pc.Vec3(0, 0, 1), new pc.Vec3());
  const camNormal = cameraRotation.transformVector(new pc.Vec3(0, 0, 1), new pc.Vec3());
  assert.ok(Math.abs(Math.acos(normal.dot(camNormal)) * 180 / Math.PI - 16) < 1e-6, 'turned 16° from the camera plane');
  // Turning toward the athlete: the face normal points nearer the eye than the camera-plane normal.
  const toEye = eye.clone().sub(placed).normalize();
  assert.ok(normal.dot(toEye) > camNormal.dot(toEye), 'faces the athlete more directly than the camera plane');
  assert.ok(tip.base.equals(placed), 'keeps its fitted centre');
}
// Centre-panel and flat hover text keep facing the camera.
for (const [panel, metrics] of [[{ kind: 'panel', x: 800, y: 500, w: 700, h: 600 }, 'vr'], [{ kind: 'panel', x: 300, y: 500, w: 400, h: 600 }, 'desktop'], [{ kind: 'panel', x: 300, frontFacing: true }, 'vr']]) {
  const tip = { depth: 1.1, base: new pc.Vec3(), root: node() };
  const source = { x: panel.x, y: 450, base: worldAt(panel.x, 450, 1.75), root: node(), containingPanel: panel };
  assert.equal(alignToSourcePanel({ ...kit, metrics: { id: metrics } }, tip, source), false);
  assert.ok(Math.abs(Math.abs(tip.root.getRotation().dot(cameraRotation)) - 1) < 1e-9, 'faces the camera');
}
console.log('PASS hover yaw: side-panel tooltips/cards inherit ±16° panel yaw at their fitted centre; centre/flat face the camera');
