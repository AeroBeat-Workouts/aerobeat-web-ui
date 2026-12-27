// @ts-check
// Real kit and Search screen over a synthetic engine: counts canvases, parts and textures. No pixels.
import { pathToFileURL, fileURLToPath } from 'node:url';

let engine;
export async function createHarness(root = fileURLToPath(new URL('..', import.meta.url))) {
  const load = path => import(pathToFileURL(`${root}/${path}`).href);
  if (!engine) {
    const saved = globalThis.pc;
    await import(new URL('../../aerobeat-web-renderer/node_modules/playcanvas/build/playcanvas.js', import.meta.url).href);
    engine = globalThis.pc;
    if (saved === undefined) delete globalThis.pc; else globalThis.pc = saved;
  }
  const { Vec3, Mat4, Quat, GraphNode } = engine;
  const { bindMenuTheme } = await load('src/menu-kit/theme-bindings.js');
  const { createKit } = await load('src/menu-kit/kit.js');
  const { createSearchScreen } = await load('src/screens/menu/search.js');
  const counts = { canvases: 0, parts: 0, textures: 0, paints: 0, liveRepaints: 0 };
  const made = [], live = new Set();
  const context = new Proxy({ canvas: null, measureText: v => ({ width: String(v).length * 8 }),
    createLinearGradient: () => ({ addColorStop() {} }) },
  { get: (t, k) => k in t ? t[k] : () => {}, set: (t, k, v) => (t[k] = v, true) });
  globalThis.document = /** @type {any} */ ({ createElement() {
    counts.canvases++;
    const c = { width: 0, height: 0, getContext: () => ((counts.liveRepaints += [...live].some(t => t.source === c)), { ...context, scale() { counts.paints++; }, reset() {},
      measureText: context.measureText, createLinearGradient: context.createLinearGradient, drawImage() {},
      ...Object.fromEntries(['save', 'restore', 'beginPath', 'roundRect', 'fill', 'stroke', 'arc', 'moveTo', 'lineTo', 'closePath', 'rect', 'clip',
        'translate', 'rotate', 'transform', 'ellipse', 'quadraticCurveTo', 'bezierCurveTo', 'setLineDash', 'fillRect', 'clearRect', 'strokeRect', 'fillText'].map(n => [n, () => {}])) }) };
    made.push(new WeakRef(c)); return c;
  } });
  class Entity {
    constructor() { this.node = new GraphNode(); }
    addChild(c) { this.node.addChild(c.node); }
    setPosition(...v) { this.node.setPosition(...v); }
    getPosition() { return this.node.getPosition(); }
    setRotation(r) { this.node.setRotation(r); }
    rotateLocal(...v) { this.node.rotateLocal(...v); }
    setLocalEulerAngles(...v) { this.node.setLocalEulerAngles(...v); }
    setLocalPosition(...v) { this.node.setLocalPosition(...v); }
    setLocalScale(...v) { this.node.setLocalScale(...v); }
    getWorldTransform() { return this.node.getWorldTransform(); }
    destroy() {}
  }
  const mesh = () => ({ refCount: 0, incRefCount() {}, decRefCount() {}, destroy() {} });
  class ShaderMaterial { setParameter() {} getParameter() {} update() {} destroy() {} }
  let layerId = 1;
  class Layer { constructor(o) { Object.assign(this, o); this.id = layerId++; } }
  const pc = { Entity, Vec3, Mat4, ShaderMaterial, Layer, Color: class { fromString() { return this; } },
    SORTMODE_MANUAL: 1, CULLFACE_NONE: 0, CULLFACE_BACK: 1, BLEND_PREMULTIPLIED: 2 };
  bindMenuTheme({ C: { ink: '#000000', cloud: '#ffffff', lagoon: '#000000', sun: '#000000' }, FONT: 'Test',
    VS: 'v', FS_TEX: 'f', FS_GLASS_TINT: 'g', sphereMesh: mesh, torusMesh: mesh, roundedBox: () => ({ mesh: mesh() }) });
  const listeners = new Set(), worldLayer = new Layer({ name: 'World' });
  const scene = new Entity(); scene.findByName = () => ({ render: { meshInstances: [{ material: { getParameter: () => ({ data: null }) } }] } });
  const camera = new Entity(); camera.camera = { layers: [worldLayer.id], fov: 40, worldToScreen: v => v };
  const k = .001;
  const menu = { xr: { active: false }, hands: { tracking: false, targets: [] }, context: {
    quad: mesh(), mesh, camera, worldLayer, cameraRotation: new Quat(), pxAt: d => d * k,
    worldAt: (x, y, d) => new Vec3((x - 800) * d * k, (500 - y) * d * k, -d),
    addRender(e, m, material, drawOrder) { e.render = { meshInstances: [{ mesh: m, material, drawOrder }] }; },
    texture(source, { mips = true } = {}) {
      counts.textures++;
      // Like PlayCanvas, destroy() drops the texture's hold on its source canvas.
      const t = { source, bytes: source.width * source.height * 4 * (mips ? 4 / 3 : 1), destroyed: false,
        destroy() { t.destroyed = true; t.source = null; live.delete(t); } };
      live.add(t); return t;
    },
  }, app: { root: scene, scene: { layers: { layerList: [worldLayer], insert(l, i) { this.layerList.splice(i, 0, l); }, remove() {} } },
    on(type, fn) { if (type === 'update') listeners.add(fn); }, off(type, fn) { if (type === 'update') listeners.delete(fn); } },
    addTarget(name, entity, handlers) { const t = { name, entity, ...handlers, live: true }; this.hands.targets.push(t); return t; },
    removeTarget(name) { const i = this.hands.targets.findIndex(t => t.name === name); if (i >= 0) this.hands.targets.splice(i, 1); } };
  const kit = createKit(/** @type {any} */ (menu), pc);
  const add = kit.add;
  kit.add = o => { counts.parts++; return add(o); };
  const tick = (n = 8) => { for (let i = 0; i < n; i++) for (const fn of [...listeners]) fn(.1); };
  const facet = (key, n) => ({ options: Array.from({ length: n }, (_, i) => ({ id: `${key}-${i}`, label: `${key} ${i}`, selected: i === 0 })) });
  const model = (set, { tags = 4, rows = 12, status = 'ready' } = {}) => ({ query: set, typing: false, initialPanel: 'results', initialFilter: 'tag',
    filters: Object.fromEntries(['genre', 'artist', 'creator', 'tag', 'time', 'source'].map(key => [key, facet(key, key === 'tag' ? tags : 3)])),
    results: Array.from({ length: rows }, (_, i) => ({ id: `${set}-${i}`, name: `${set} song ${i}`, duration: '3:00' })),
    feed: { status }, paging: { id: set, canNext: false, canPrevious: false } });
  const actions = { openResult() {}, requestQuery() {}, selectFilter() {}, loadMore() {} };
  // Canvases still holding pixels that no live texture was made from: spares (or garbage, after gc()).
  const spares = () => { const used = new Set([...live].map(t => t.source));
    return made.map(ref => ref.deref()).filter(c => c && c.width && !used.has(c)); };
  return { kit, menu, counts, spares, live, tick, model,
    screen: (first, budget = { ms: 1000, parts: 4, pixels: 1.5e6 }) => {
      kit.paintBudget = budget; const s = createSearchScreen({ kit }, { model: first, actions });
      s.reveal(); tick(40); return s;
    },
    snapshot: () => ({ ...counts }),
    since: before => Object.fromEntries(Object.entries(counts).map(([key, v]) => [key, v - before[key]])) };
}
