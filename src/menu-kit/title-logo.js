// @ts-check
// The pre-shell's 3D AeroBeat logo: two static opaque meshes (icon, wordmark) sharing one
// material. No input target, no per-frame work, no textures.
import { PANEL_FRAME_OUTSET } from './metrics.js';
import { CAP, WORD_WIDTH, PLATE, PULSE, WORD } from './title-logo-shapes.js';

const DEPTH = 30, GAP = 34, STACK_GAP = 12, ICON = 128, TILT = 9, TURN = -5;
// Colour slots, passed in uv.x: white, bright stroke, brand blue, side wall.
const WHITE = 0, STROKE = 1, BLUE = 2, WALL = 3;
const VS = `attribute vec3 aPosition; attribute vec3 aNormal; attribute vec2 aUv0;
uniform mat4 matrix_model; uniform mat4 matrix_viewProjection;
varying vec3 vNormal; varying vec2 vData;
void main(){ vNormal=aNormal; vData=aUv0; gl_Position=matrix_viewProjection*matrix_model*vec4(aPosition,1.0); }`;
const FS = `varying vec3 vNormal; varying vec2 vData;
void main(){
  vec3 c = vData.x < 0.5 ? mix(vec3(0.80,0.93,1.0), vec3(1.0), vData.y)
    : vData.x < 1.5 ? vec3(0.16,0.90,1.0)
    : vData.x < 2.5 ? mix(vec3(0.031,0.21,0.33), vec3(0.07,0.38,0.55), vData.y)
    : mix(vec3(0.015,0.10,0.20), vec3(0.05,0.37,0.58), vData.y) * (0.75 + 0.45*max(0.0, dot(vNormal, vec3(-0.45,0.85,0.28))));
  gl_FragColor = vec4(c, 1.0);
}`;

/** Extrude solids from z=back to z=front. uv.y is a top-light gradient on faces, nearness on walls. */
export function extrude(groups) {
  const p = [], n = [], uv = [], idx = [];
  const vertex = (x, y, z, nx, ny, nz, slot, shade) => { p.push(x, y, z); n.push(nx, ny, nz); uv.push(slot, shade); return p.length / 3 - 1; };
  for (const { solids, face, stroke, back, front, low, high } of groups) {
    const lit = (y) => Math.min(1, Math.max(0, (y - low) / (high - low)));
    for (const { inner, outer, tris } of solids) {
      const base = p.length / 3;
      for (const ring of inner) for (let i = 0; i < ring.length; i += 2) vertex(ring[i], ring[i + 1], front, 0, 0, 1, face, lit(ring[i + 1]));
      for (const t of tris) idx.push(base + t);
      outer.forEach((ring, r) => {
        const rim = inner[r];
        for (let i = 0; i < ring.length; i += 2) {
          const j = (i + 2) % ring.length;
          const x = ring[i], y = ring[i + 1], u = ring[j], v = ring[j + 1], l = Math.hypot(u - x, v - y) || 1, nx = (v - y) / l, ny = (x - u) / l;
          const a = vertex(rim[i], rim[i + 1], front, 0, 0, 1, stroke, 1), b = vertex(rim[j], rim[j + 1], front, 0, 0, 1, stroke, 1);
          const c = vertex(u, v, front, 0, 0, 1, stroke, 1), d = vertex(x, y, front, 0, 0, 1, stroke, 1);
          idx.push(a, d, c, a, c, b);
          const e = vertex(x, y, front, nx, ny, 0, WALL, 1), f = vertex(u, v, front, nx, ny, 0, WALL, 1);
          const g = vertex(u, v, back, nx, ny, 0, WALL, 0), h = vertex(x, y, back, nx, ny, 0, WALL, 0);
          idx.push(e, h, g, e, g, f);
        }
      });
    }
  }
  return { positions: p, normals: n, uvs: uv, indices: idx };
}

export const logoIcon = () => extrude([
  { solids: [PLATE], face: BLUE, stroke: WHITE, back: -DEPTH, front: 0, low: -64, high: 64 },
  { solids: [PULSE], face: WHITE, stroke: WHITE, back: 0, front: 11, low: -64, high: 64 },
]);
export const logoWord = () => extrude([{ solids: WORD, face: WHITE, stroke: STROKE, back: -DEPTH, front: 0, low: 0, high: CAP }]);

/** Icon and name for a box: one row, or icon over name when that is clearly bigger. */
export function logoArrangement(w, h) {
  const rowW = ICON + GAP + WORD_WIDTH, row = Math.min(w / rowW, h / ICON);
  const stackH = ICON + STACK_GAP + CAP, stack = Math.min(w / WORD_WIDTH, h / stackH);
  return row * 1.15 >= stack
    ? { scale: row, icon: [-rowW / 2 + ICON / 2, 0], word: [rowW / 2 - WORD_WIDTH / 2, -CAP / 2] }
    : { scale: stack, icon: [0, stackH / 2 - ICON / 2], word: [0, -stackH / 2] };
}

/** The free band above the centre panel, in design px. A headset has no screen edge, so VR may rise higher. */
export function logoBox(layout) {
  const vr = layout.profile === 'vr', top = vr ? layout.top - 90 : layout.top + 24, bottom = layout.homeCentre.y - layout.homeCentre.h / 2 - PANEL_FRAME_OUTSET - 14;
  return { y: (top + bottom) / 2, w: Math.min(vr ? 1600 : 1180, layout.width - 76), h: bottom - top };
}

/** Add the logo above the centre panel. Call update() after a layout change. */
export function titleLogo(kit) {
  const { pc, menu, ctx } = kit;
  const material = new pc.ShaderMaterial({ uniqueName: 'ml-title-logo', vertexGLSL: VS, fragmentGLSL: FS,
    attributes: { aPosition: pc.SEMANTIC_POSITION, aNormal: pc.SEMANTIC_NORMAL, aUv0: pc.SEMANTIC_TEXCOORD0 } });
  material.cull = pc.CULLFACE_NONE; material.update();
  const root = new pc.Entity('title-logo'); menu.app.root.addChild(root);
  const [icon, word] = [logoIcon(), logoWord()].map((data, i) => {
    const entity = new pc.Entity(i ? 'title-logo-name' : 'title-logo-icon'); root.addChild(entity);
    ctx.addRender(entity, ctx.mesh(data.positions, data.normals, data.uvs, data.indices), material, 0, kit.uiLayer);
    return entity;
  });
  let placed = '', removed = false;
  function update() {
    if (removed) return;
    const box = logoBox(kit.layout), key = `${box.y}|${box.w}|${box.h}`;
    if (key === placed) return;
    placed = key;
    const depth = 1.75, to = logoArrangement(box.w, box.h), px = ctx.pxAt(depth) * to.scale;
    root.setPosition(ctx.worldAt(800, box.y, depth));
    root.setRotation(ctx.cameraRotation); root.rotateLocal(TILT, TURN, 0);
    root.setLocalScale(px, px, px);
    icon.setLocalPosition(to.icon[0], to.icon[1], 0);
    word.setLocalPosition(to.word[0], to.word[1], 0);
  }
  function remove() {
    if (removed) return;
    removed = true; off();
    root.destroy(); material.destroy(); // Destroying the entities frees their meshes.
  }
  const off = kit.onDispose(remove);
  update();
  return { update, remove };
}
