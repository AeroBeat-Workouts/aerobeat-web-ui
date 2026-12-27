// @ts-check
// The pre-shell's 3D AeroBeat logo: two static opaque meshes (icon, wordmark) sharing one
// material. No input target, no textures; per frame it only checks whether the menu has turned
// and moves the animation on: one scale for the whole logo and one small uniform per mesh.
import { PANEL_FRAME_OUTSET } from './metrics.js';
import { CAP, WORD_WIDTH, PLATE, PULSE, WORD } from './title-logo-shapes.js';

// Tips toward the viewer only: any sideways turn makes the name slope against the panel's top edge.
const DEPTH = 30, GAP = 34, ICON = 128, TILT = 9, MARGIN = 14, MAX_LIFT = 40;
// Colour slots, passed in uv.x: white, bright stroke, brand blue, side wall.
const WHITE = 0, STROKE = 1, BLUE = 2, WALL = 3;
const VS = `attribute vec3 aPosition; attribute vec3 aNormal; attribute vec2 aUv0;
uniform mat4 matrix_model; uniform mat4 matrix_viewProjection;
varying vec3 vNormal; varying vec2 vData; varying vec3 vPos;
void main(){ vNormal=aNormal; vData=aUv0; vPos=aPosition; gl_Position=matrix_viewProjection*matrix_model*vec4(aPosition,1.0); }`;
// uFever: the hue at the mesh's middle, and what to colour. 0 nothing (the still logo), 1 the icon, 2 the name.
const FS = `#define ROW ${(ICON + GAP + WORD_WIDTH).toFixed(1)}
varying vec3 vNormal; varying vec2 vData; varying vec3 vPos; uniform vec2 uFever;
void main(){
  vec3 c = vData.x < 0.5 ? mix(vec3(0.80,0.93,1.0), vec3(1.0), vData.y)
    : vData.x < 1.5 ? vec3(0.16,0.90,1.0)
    : vData.x < 2.5 ? mix(vec3(0.031,0.21,0.33), vec3(0.07,0.38,0.55), vData.y)
    : mix(vec3(0.015,0.10,0.20), vec3(0.05,0.37,0.58), vData.y) * (0.75 + 0.45*max(0.0, dot(vNormal, vec3(-0.45,0.85,0.28))));
  if (uFever.y > 0.5) {
    // Gameplay's Fever rainbow, once across the row. Icon: the plate; name: the letters. White lines stay white.
    vec3 wheel = fract(vPos.x / ROW + uFever.x + vec3(0.0, 0.66667, 0.33333));
    vec3 rainbow = 0.16 + 0.84 * clamp(abs(wheel * 6.0 - 3.0) - 1.0, 0.0, 1.0);
    bool name = uFever.y > 1.5;
    if (vData.x < 0.5) c = name ? rainbow * mix(0.86, 1.0, vData.y) : c;
    else if (vData.x < 1.5) c = vec3(1.0);
    else if (vData.x < 2.5) c = rainbow * mix(0.42, 0.62, vData.y);
    else c = rainbow * mix(0.10, 0.34, vData.y);
  }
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

/** Icon and name in one row as wide as the panel's face, sitting just above it. Design px; `y` is the row's centre. */
export function logoPlacement(layout) {
  const { x, y, w, h } = layout.homeCentre, rowW = ICON + GAP + WORD_WIDTH;
  const bottom = y - h / 2 - PANEL_FRAME_OUTSET, band = bottom - layout.top;
  const scale = Math.min(w / rowW, (band - 2 * MARGIN) / ICON), size = ICON * scale;
  return { x, y: bottom - Math.min((band - size) / 2, MAX_LIFT) - size / 2, scale, icon: ICON / 2 - rowW / 2, word: rowW / 2 - WORD_WIDTH / 2 };
}

/** The start screen has no header or footer, so logo and panel are centred together: how far both move down, design px.
 * Screens centre them in the menu frame. VR has no frame, and its menus aim a little below eye level, so there they centre on eye level. */
const groupShift = (layout, ctx) => {
  const at = logoPlacement(layout), { y, h } = layout.homeCentre;
  const top = at.y - ICON * at.scale / 2, bottom = y + h / 2 + PANEL_FRAME_OUTSET;
  const by = (layout.top + layout.bottom - top - bottom) / 2;
  if (layout.profile !== 'vr' || !ctx?.worldAt) return by;
  const slope = (at) => { const p = ctx.worldAt(800, at, 1), eye = ctx.cameraPosition; return (p.y - eye.y) / Math.hypot(p.x - eye.x, p.z - eye.z); };
  // As far above eye level as below it. Newton steps: the menu plane is tilted, so equal design px are not quite equal angles.
  const off = (shift) => slope(top + shift) + slope(bottom + shift);
  let shift = by;
  for (let i = 0; i < 3; i++) shift -= off(shift) / (off(shift + 1) - off(shift));
  return shift;
};

/** The kit for a panel that carries the logo: the same kit, with its centre panel moved to its place in the group.
 * fitPanel(h) makes that panel only as tall as its content, or full height with null; titleLayout is the layout before the move. */
export function titledKit(kit) {
  let height = null;
  const fitted = () => {
    const layout = kit.layout;
    if (height === null) return layout;
    const fit = (c) => ({ ...c, y: c.top + height / 2, h: height, bottom: c.top + height });
    return { ...layout, centre: fit(layout.centre), homeCentre: fit(layout.homeCentre) };
  };
  return Object.create(kit, { fitPanel: { value: (h) => { height = h; } }, titleLayout: { get: fitted }, layout: { get() {
    const layout = fitted(), by = groupShift(layout, kit.ctx);
    const move = (c) => ({ ...c, y: c.y + by, top: c.top + by, bottom: c.bottom + by });
    return { ...layout, centre: move(layout.centre), homeCentre: move(layout.homeCentre) };
  } } });
}

const ENTRANCE = .6, BEAT = .05; // Seconds to grow in, then how much the logo grows on each beat. 5% stays inside a phone's screen.

/** Beats since the start for a steady tempo. Menu music can later pass its own clock instead. */
export const steadyBeat = (bpm) => (seconds) => seconds * bpm / 60;

/** The whole logo's size and the Fever rainbow's travel, by seconds since the logo appeared. `beats` is the only clock both follow. */
export function logoMotion(seconds, beats) {
  const e = Math.min(1, Math.max(0, seconds / ENTRANCE)) - 1;
  // The Aqua shapes' beat: full on the beat, easing back as (1 - phase) squared. One rainbow crosses the logo every four beats.
  return { grow: (1 + e ** 3) * (1 + BEAT * (1 - (beats - Math.floor(beats))) ** 2), fever: beats / 4 };
}

let elapsed = 0; // A rebuilt start screen carries on, so the entrance plays once per visit.

/** Add the logo above the centre panel. Call update() after a layout change.
 * @param {object} kit the titledKit() of its panel @param {{beat?: (seconds: number) => number}} [options]
 * It stays hidden until play(). `beat` turns seconds since the start into beats. With reduced motion the logo is still. */
export function titleLogo(kit, { beat = steadyBeat(100) } = {}) {
  const { pc, menu, ctx } = kit;
  const material = new pc.ShaderMaterial({ uniqueName: 'ml-title-logo', vertexGLSL: VS, fragmentGLSL: FS,
    attributes: { aPosition: pc.SEMANTIC_POSITION, aNormal: pc.SEMANTIC_NORMAL, aUv0: pc.SEMANTIC_TEXCOORD0 } });
  material.cull = pc.CULLFACE_NONE; material.setParameter('uFever', [0, 0]); material.update();
  const root = new pc.Entity('title-logo'); menu.app.root.addChild(root);
  const [icon, word] = [logoIcon(), logoWord()].map((data, i) => {
    const entity = new pc.Entity(i ? 'title-logo-name' : 'title-logo-icon'); root.addChild(entity);
    ctx.addRender(entity, ctx.mesh(data.positions, data.normals, data.uvs, data.indices), material, 0, kit.uiLayer);
    return entity;
  });
  const turn = new pc.Quat();
  const moving = !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const uniforms = [new Float32Array(2), new Float32Array(2)];
  let placed = '', removed = false, size = 1, grow = moving ? 0 : 1, seconds = -1;
  function update() {
    if (removed) return;
    const layout = kit.titleLayout, to = logoPlacement(layout), y = to.y + groupShift(layout, ctx), key = `${to.x}|${y}|${to.scale}`;
    if (key === placed && turn.equals(ctx.cameraRotation)) return;
    placed = key; turn.copy(ctx.cameraRotation);
    const depth = 1.8, px = ctx.pxAt(depth) * to.scale; // The panel's own depth, so both move together as the head moves.
    root.setPosition(ctx.worldAt(to.x, y, depth));
    root.setRotation(ctx.cameraRotation); root.rotateLocal(TILT, 0, 0);
    size = px; root.setLocalScale(px * grow, px * grow, px * grow);
    icon.setLocalPosition(to.icon, 0, 0);
    word.setLocalPosition(to.word, -CAP / 2, 0);
  }
  // The panel follows menu turns every frame (VR recentre, leaving VR); so must the logo.
  const follow = (dt) => { if (!turn.equals(ctx.cameraRotation)) update(); if (seconds >= 0) animate(dt); };
  function animate(dt) {
    seconds += Math.min(dt, .05); // A slow frame while loading must not skip the entrance.
    elapsed = seconds;
    const at = logoMotion(seconds, beat(seconds)), rowW = ICON + GAP + WORD_WIDTH;
    if (at.grow !== grow) { grow = at.grow; root.setLocalScale(size * grow, size * grow, size * grow); }
    [icon, word].forEach((entity, i) => {
      const hue = (i ? rowW / 2 - WORD_WIDTH / 2 : ICON / 2 - rowW / 2) / rowW - at.fever;
      uniforms[i][0] = hue - Math.floor(hue); uniforms[i][1] = i + 1;
      for (const mesh of entity.render.meshInstances) mesh.setParameter('uFever', uniforms[i]);
    });
  }
  function remove() {
    if (removed) return;
    removed = true; off(); menu.app.off('update', follow);
    root.destroy(); material.destroy(); // Destroying the entities frees their meshes.
  }
  const off = kit.onDispose(remove);
  menu.app.on('update', follow);
  root.enabled = !moving;
  update();
  return { update, remove,
    /** Start the entrance and idle animation, once. */
    play() { if (moving && seconds < 0) { seconds = elapsed; root.enabled = true; animate(0); } } };
}
