// @ts-check
// The pre-shell's 3D AeroBeat logo: two static opaque meshes (icon, wordmark) sharing one
// material. No input target, no textures; per frame it only checks whether the menu has turned
// and, when an animation is chosen, sets a scale and one small uniform per mesh.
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
// uAnim: glow, dim, position, kind. Kind 0 off; 1 icon and 2 name: a light at `position` in the mesh's own x;
// 3 icon and 4 name: Fever colours, `position` is the hue at the mesh's middle.
const FS = `#define ROW ${(ICON + GAP + WORD_WIDTH).toFixed(1)}
varying vec3 vNormal; varying vec2 vData; varying vec3 vPos; uniform vec4 uAnim;
void main(){
  vec3 c = vData.x < 0.5 ? mix(vec3(0.80,0.93,1.0), vec3(1.0), vData.y)
    : vData.x < 1.5 ? vec3(0.16,0.90,1.0)
    : vData.x < 2.5 ? mix(vec3(0.031,0.21,0.33), vec3(0.07,0.38,0.55), vData.y)
    : mix(vec3(0.015,0.10,0.20), vec3(0.05,0.37,0.58), vData.y) * (0.75 + 0.45*max(0.0, dot(vNormal, vec3(-0.45,0.85,0.28))));
  c = c * (1.0 - uAnim.y) + uAnim.x * (vData.x < 0.5 ? vec3(0.0) : vData.x < 1.5 ? vec3(0.45,0.10,0.0)
    : vData.x < 2.5 ? vec3(0.06,0.42,0.50) : vec3(0.03,0.28,0.34));
  if (uAnim.w > 2.5) {
    // Gameplay's Fever rainbow, once across the row. Icon: the plate; name: the letters. White lines stay white.
    vec3 wheel = fract(vPos.x / ROW + uAnim.z + vec3(0.0, 0.66667, 0.33333));
    vec3 rainbow = 0.16 + 0.84 * clamp(abs(wheel * 6.0 - 3.0) - 1.0, 0.0, 1.0);
    bool name = uAnim.w > 3.5;
    if (vData.x < 0.5) c = name ? rainbow * mix(0.86, 1.0, vData.y) : c;
    else if (vData.x < 1.5) c = vec3(1.0);
    else if (vData.x < 2.5) c = rainbow * mix(0.42, 0.62, vData.y);
    else c = rainbow * mix(0.10, 0.34, vData.y);
  } else if (uAnim.w > 0.5) {
    float ahead = vPos.x - uAnim.z, reach = uAnim.w > 1.5 ? 150.0 : 60.0;
    float line = uAnim.w > 1.5 ? 1.0 : step(0.5, vPos.z);
    // Like a heart monitor: a bright head, and the line behind it fading back in.
    float trail = ahead < 0.0 ? max(0.0, 1.0 + ahead / reach) : 0.0;
    float head = max(0.0, 1.0 - abs(ahead) / (reach * 0.2));
    if (vData.x < 0.5) c = mix(c, vec3(0.05,0.62,0.85), line * trail * (1.0 - head));
    else if (vData.x < 1.5) c = mix(c, vec3(1.0), trail);
    else if (line < 0.5) c += head * vec3(0.05,0.40,0.48);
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

/** The start screen has no header or footer, so logo and panel are centred together: how far both move down, design px. */
const groupShift = (layout) => {
  const at = logoPlacement(layout), { y, h } = layout.homeCentre;
  return (layout.top + layout.bottom - (at.y - ICON * at.scale / 2) - (y + h / 2 + PANEL_FRAME_OUTSET)) / 2;
};

/** The kit for a panel that carries the logo: the same kit, with its centre panel moved to its place in the group. */
export function titledKit(kit) {
  return Object.create(kit, { layout: { get() {
    const layout = kit.layout, by = groupShift(layout);
    const move = (c) => ({ ...c, y: c.y + by, top: c.top + by, bottom: c.bottom + by });
    return { ...layout, centre: move(layout.centre), homeCentre: move(layout.homeCentre) };
  } } });
}

const ENTRANCE = .6, clamp = (v) => Math.min(1, Math.max(0, v));
const bump = (t, at, length) => t > at && t < at + length ? Math.sin(Math.PI * (t - at) / length) ** 2 : 0;

/** Beats since the start for a steady tempo. Menu music can later pass its own clock instead. */
export const steadyBeat = (bpm) => (seconds) => seconds * bpm / 60;

/** The animations on trial, by seconds since the logo appeared. `sweep` is the light's place along the row (0 left, 1 right), or null.
 * a: heartbeat. b: a pulse of light along the pulse line and on through the name. c: slow breathing glow.
 * d: Fever colours move left to right while the whole logo beats; `beats` is the only clock it follows. */
export function logoMotion(kind, seconds, beats = 0) {
  const e = clamp(seconds / ENTRANCE) - 1, t = Math.max(0, seconds - ENTRANCE);
  const at = { grow: 1 + 2.7 * e ** 3 + 1.7 * e ** 2, icon: 1, iconGlow: 0, wordGlow: 0, dim: 0, sweep: null, fever: null };
  if (kind === 'a') {
    const beat = t % 2.4, lub = bump(beat, 0, .3) + .65 * bump(beat, .32, .34);
    at.icon = 1 + .08 * lub; at.iconGlow = lub;
  } else if (kind === 'b') {
    const run = t % 3.8, edge = ICON / (ICON + GAP + WORD_WIDTH); // Slow along the icon's pulse line, then through the name.
    if (t > 0 && run < 2) at.sweep = run < .9 ? edge * run / .9 : edge + (run - .9) / 1.1 * (1.2 - edge);
  } else if (kind === 'c') {
    const breath = (1 - Math.cos(Math.PI * 2 * t / 4)) / 2;
    at.iconGlow = at.wordGlow = breath; at.dim = .22 * (1 - breath) * clamp(t);
  } else if (kind === 'd') {
    // The Aqua shapes' beat: full on the beat, easing back as (1 - phase) squared. 5% stays inside a phone's screen.
    at.grow = (1 + e ** 3) * (1 + .05 * (1 - (beats - Math.floor(beats))) ** 2);
    at.fever = beats / 4; // One rainbow crosses the logo every four beats.
  }
  return at;
}

let elapsed = 0; // d only: a rebuilt start screen carries on, so the entrance plays once per visit.

/** Add the logo above the centre panel. Call update() after a layout change.
 * @param {object} kit @param {{animation?: 'a'|'b'|'c'|'d'|null, beat?: (seconds: number) => number}} [options]
 * An animated logo stays hidden until play(). `beat` turns seconds since the start into beats. */
export function titleLogo(kit, { animation = null, beat = steadyBeat(100) } = {}) {
  const { pc, menu, ctx } = kit;
  const material = new pc.ShaderMaterial({ uniqueName: 'ml-title-logo', vertexGLSL: VS, fragmentGLSL: FS,
    attributes: { aPosition: pc.SEMANTIC_POSITION, aNormal: pc.SEMANTIC_NORMAL, aUv0: pc.SEMANTIC_TEXCOORD0 } });
  material.cull = pc.CULLFACE_NONE; material.setParameter('uAnim', [0, 0, 0, 0]); material.update();
  const root = new pc.Entity('title-logo'); menu.app.root.addChild(root);
  const [icon, word] = [logoIcon(), logoWord()].map((data, i) => {
    const entity = new pc.Entity(i ? 'title-logo-name' : 'title-logo-icon'); root.addChild(entity);
    ctx.addRender(entity, ctx.mesh(data.positions, data.normals, data.uvs, data.indices), material, 0, kit.uiLayer);
    return entity;
  });
  const turn = new pc.Quat();
  const moving = ['a', 'b', 'c', 'd'].includes(animation) && !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const uniforms = [new Float32Array(4), new Float32Array(4)];
  let placed = '', removed = false, size = 1, grow = moving ? 0 : 1, seconds = -1;
  const resume = animation === 'd' ? elapsed : 0;
  function update() {
    if (removed) return;
    const to = logoPlacement(kit.layout), y = to.y + groupShift(kit.layout), key = `${to.x}|${y}|${to.scale}`;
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
    if (animation === 'd') elapsed = seconds;
    const at = logoMotion(animation, seconds, beat(seconds)), rowW = ICON + GAP + WORD_WIDTH, head = at.sweep === null ? 0 : (at.sweep - .5) * rowW;
    if (at.grow !== grow) { grow = at.grow; root.setLocalScale(size * grow, size * grow, size * grow); }
    icon.setLocalScale(at.icon, at.icon, at.icon);
    [icon, word].forEach((entity, i) => {
      const u = uniforms[i], centre = i ? rowW / 2 - WORD_WIDTH / 2 : ICON / 2 - rowW / 2;
      u[0] = i ? at.wordGlow : at.iconGlow; u[1] = at.dim; u[2] = head - centre; u[3] = at.sweep === null ? 0 : i + 1;
      if (at.fever !== null) { const hue = centre / rowW - at.fever; u[2] = hue - Math.floor(hue); u[3] = i + 3; }
      for (const mesh of entity.render.meshInstances) mesh.setParameter('uAnim', u);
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
    play() { if (moving && seconds < 0) { seconds = resume; root.enabled = true; animate(0); } } };
}
