// @ts-check
// Package API regression tests only; not an engine, screenshot or calibration proof.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import * as api from '@aerobeat/web-ui/menu-kit';

const expected = ['bindMenuTheme', 'createKit', 'T', 'rr', 'toggle', 'glyph', 'wrapLines',
  'makeCanvas', 'mat', 'sunPill', 'coverDisc', 'coverRect', 'crown', 'crownBadge',
  'setPalette', 'fillPanel', 'hoverTip', 'scrollFadeMask', 'part', 'button', 'rowBackground',
  'chevron', 'header', 'bottom', 'buildHomeV2Bars', 'avatar', 'check', 'clipped', 'movingPart', 'scrollMotion',
  'attachScrollTicker', 'isNarrow', 'panelSwitcher', 'attachMenuFraming',
  'buildOnboarding', 'onboardingPanel',
  'onboardingChoice', 'onboardingButton', 'calibrationPanel', 'celebrationBurst', 'readyPanel'];
for (const name of expected) assert.equal(typeof api[name], 'function', `Missing callable export ${name}`);
assert.equal(api.homeV2Chevron, api.chevron);
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
assert.equal(pkg.exports['.'], './src/index.js');
assert.equal(pkg.exports['./menu-kit'], './src/menu-kit/index.js');

assert.throws(() => api.createKit({}, {}), /not bound/);
assert.throws(() => api.bindMenuTheme({}), /requires/);

// Synthetic service values isolate live-binding behavior without copying a theme renderer.
const C = { ink: '#0B4566', cloud: '#F6F9FC', lagoon: '#29A8B5', sun: '#FFD978' };
api.bindMenuTheme({ C, FONT: 'Unit Test Font', VS: 'vertex', FS_TEX: 'texture', FS_GLASS_TINT: 'glass',
  sphereMesh() {}, torusMesh() {}, roundedBox() {} });
assert.equal(api.FONT, 'Unit Test Font');
assert.equal(api.C.ink, C.ink);
assert.equal(api.setPalette('light'), true);
assert.equal(api.palette.panelFill, C.cloud);
assert.equal(api.palette.text, C.ink);
assert.equal(api.palette.cover, api.COVER_SCRIM);
assert.equal(api.setPalette('dark'), true);
assert.equal(api.palette.panelFill, C.ink);
assert.equal(api.palette.mutedText, '#B4C5CF');
assert.equal(api.setPalette('missing'), false);
assert.equal(api.palette.name, 'dark');
assert.equal(api.COVER_SCRIM.alpha, 0.75);
assert.deepEqual(api.NARROW, { breakpoint: 1.05, width: 600, inner: 24, x: 800,
  headerY: -53, headerH: 102, sectionY: 98, sectionH: 104, panelY: 523, panelH: 650,
  top: 198, bottom: 848, footerY: 958, footerH: 124 });
assert.equal(Object.isFrozen(api.NARROW), true);
assert.equal(api.narrowFramedScreens instanceof Set, true);
assert.equal(Object.isFrozen(api.COVER_SCRIM), true);

// Exercise the extracted canvas algorithms with deterministic text metrics.
const painted = [];
const canvas = { save() {}, restore() {},
  measureText(value) { return { width: value.length * 10, actualBoundingBoxLeft: 0,
    actualBoundingBoxRight: value.length * 10, actualBoundingBoxAscent: 12, actualBoundingBoxDescent: 3 }; },
  fillText(...args) { painted.push(args); } };
assert.equal(api.T(canvas, 'abcdef', 0, 20, { max: 40 }), 40);
assert.equal(painted.at(-1)[0], 'abc…');
assert.deepEqual(api.wrapLines(canvas, 'one two three', 70), ['one two', 'three']);
assert.equal(canvas.font.includes('Unit Test Font'), true);
assert.equal(api.clipped(canvas, 'abcdef', 40, 18), 'abc…');

const parts = [];
const menu = { xr: { active: false }, hands: { targets: [] } };
const kit = { menu, add(options) {
  const part = { ...options, key: options.name, id: options.name, alive: true, glassMats: [], redraw() {} };
  parts.push(part); return part;
} };
const oldWidth = globalThis.innerWidth, oldHeight = globalThis.innerHeight;
try {
  globalThis.innerWidth = 390; globalThis.innerHeight = 844;
  const tabSets = [
    ['v2', ['stats', 'workouts', 'community']],
    ['search', ['filters', 'results', 'detail']],
    ['preview', ['modifiers', 'workout', 'playlist']],
  ];
  for (const [id, keys] of tabSets) {
    let chosen = null;
    const tabs = keys.map(key => ({ key, label: key }));
    const controls = api.panelSwitcher({ kit, menu }, { id, tabs, selected: keys[1], onSelect(key) { chosen = key; } });
    assert.equal(controls.length, 4);
    assert.deepEqual([controls[0].name, controls[0].x, controls[0].y, controls[0].w, controls[0].h], [`${id}-tabs-bg`, 800, 98, 600, 104]);
    assert.deepEqual(controls.slice(1).map(p => p.x), [616, 800, 984]);
    assert.equal(controls[1].noMat, true); assert.equal(controls[1].w, 174);
    assert.equal(controls[2].switcherTab, keys[1]);
    controls[3].onSelect(); assert.equal(chosen, keys[2]);
    assert.equal(api.panelSwitcher({ kit, menu }, { id, tabs: tabs.slice(0, 1), selected: keys[0] }).length, 0);
  }
  globalThis.innerWidth = 1050; globalThis.innerHeight = 1000;
  assert.equal(api.isNarrow(menu), false, 'Breakpoint is strict');
  assert.equal(api.panelSwitcher({ kit, menu }, { id: 'wide', tabs: tabSets[0][1].map(key => ({ key, label: key })) }).length, 0);
  globalThis.innerWidth = 390; globalThis.innerHeight = 844;
  menu.xr.active = true;
  assert.equal(api.panelSwitcher({ kit, menu }, { id: 'xr', tabs: tabSets[0][1].map(key => ({ key, label: key })) }).length, 0);
  menu.xr.active = false;
  assert.deepEqual(api.onboardingGeometry(menu), { narrow: true, w: 600, trackerY: -53, panelY: 523, panelH: 650, navY: 958 });
  let navigation = null;
  const bars = api.buildHomeV2Bars({ kit, menu }, { account: { label: 'Athlete' },
    items: [{ key: 'one', label: 'One', icon: 'home' }, { key: 'two', label: 'Two', icon: 'search' }],
    selected: 'one', onSelect(key) { navigation = key; } });
  assert.equal(bars.find(p => p.name === 'v2-header-bg').w, 600);
  assert.equal(bars.find(p => p.name === 'v2-nav-bg').y, 958);
  bars.find(p => p.name === 'v2-nav-two').onSelect();
  assert.equal(navigation, 'two');
  menu.xr.active = true;
  assert.equal(api.onboardingGeometry(menu).narrow, false);
  const backOnly = api.buildOnboarding({ kit, menu }, { step: 'camera', nextLabel: null });
  assert.equal(backOnly.next, null);
  assert.equal(backOnly.back.disabled, true);
  const custom = api.buildOnboarding({ kit, menu }, { step: 'real-calibration',
    steps: [{ id: 'real-input', label: 'Input' }, { id: 'real-calibration', label: 'Calibration' }] });
  assert.equal(custom.parts.find(p => p.name === 'ob-step-real-input').stepState, 'done');
  assert.equal(custom.parts.find(p => p.name === 'ob-step-real-calibration').stepState, 'current');
  assert.equal(custom.parts.filter(p => p.name.startsWith('ob-step-')).length, 2);
  const shell = api.buildOnboarding({ kit, menu }, { step: 'country' });
  assert.equal(shell.next.disabled, true);
  shell.setCanNext(true);
  assert.equal(shell.next.disabled, false);
  const originalInterval = globalThis.setInterval, originalClearInterval = globalThis.clearInterval;
  let intervals = 0, locks = 0;
  globalThis.setInterval = () => { intervals++; return intervals; };
  globalThis.clearInterval = () => {};
  try {
    const calibration = api.calibrationPanel({ kit, state: { input: 'webcam' } }, { onLock() { locks++; } });
    const progress = [];
    calibration.ring.glassMats.push({ setParameter(name, value) { progress.push([name, value]); } });
    calibration.setProgress(1.5);
    assert.deepEqual(progress.at(-1), ['uProg', 1]);
    assert.equal(intervals, 0, 'Progress must not schedule simulated calibration');
    assert.equal(locks, 0, 'Full progress alone must not claim a real lock');
    calibration.setLocked(true); calibration.setLocked(true);
    assert.equal(locks, 1); assert.equal(intervals, 1, 'Only the visual celebration schedules animation');
    calibration.setLocked(false); calibration.setLocked(true);
    assert.equal(locks, 2);
    calibration.ring.removing = true; calibration.setLocked(false); calibration.setLocked(true);
    assert.equal(locks, 2);
  } finally { globalThis.setInterval = originalInterval; globalThis.clearInterval = originalClearInterval; }
  const arrow = api.chevron({ kit, menu }, 'test-arrow', 100, 100, 'right', true, () => {});
  assert.equal(arrow.w, 44); assert.equal(arrow.h, 44); assert.equal(arrow.disabled, true);
} finally {
  if (oldWidth === undefined) delete globalThis.innerWidth; else globalThis.innerWidth = oldWidth;
  if (oldHeight === undefined) delete globalThis.innerHeight; else globalThis.innerHeight = oldHeight;
}
function vector(x, y, z = 0) {
  return { x, y, z, clone() { return vector(this.x, this.y, this.z); },
    set(a, b, c) { this.x = a; this.y = b; this.z = c; return this; },
    sub(other) { this.x -= other.x; this.y -= other.y; this.z -= other.z; return this; } };
}
let redraws = 0;
const target = { name: 'moving', hover: true, arm: 1 };
const movingMenu = { hands: { targets: [target] }, context: { worldAt: vector } };
const moving = { id: 'moving', x: 50, y: 50, w: 40, h: 40, depth: 1.7,
  base: vector(50, 50, 1.7), target, show: 1, root: { enabled: true, setPosition() {} }, redraw() { redraws++; } };
const trackedParts = new Set();
const move = api.movingPart({ menu: movingMenu }, moving, [{ x: 0, y: 0, w: 100, h: 100 }], trackedParts);
assert.equal(trackedParts.has(moving), true);
move(50, 50); assert.equal(moving.disabled, false);
const fullRedraws = redraws;
move(55, 50); assert.equal(redraws, fullRedraws, 'Full visibility reuses the canvas');
move(90, 50);
assert.equal(moving.hidden, false); assert.equal(moving.disabled, true); assert.equal(target.disabled, true);
assert.equal(target.hover, false); assert.equal(target.arm, 0);
assert.equal(moving.fade, 1 / 0.45, 'Disabled hit regions must not dim the artwork');
move(200, 50); assert.equal(moving.hidden, true); assert.equal(moving.root.enabled, false);
move(50, 50, true); assert.equal(moving.disabled, true, 'Moving targets stay disabled during a tween');
move(50, 50); assert.equal(moving.disabled, false);
let committed = null;
const trackedMotions = new Set();
const motion = api.scrollMotion(menu, 0, 1, next => { committed = next; }, () => {}, trackedMotions);
assert.equal(trackedMotions.has(motion), true);
motion.move(1); assert.equal(committed, 1); assert.equal(motion.busy, true);
motion.tick(motion.start + 150); assert.equal(motion.value, 0.5);
motion.tick(motion.start + 300); assert.equal(motion.value, 1); assert.equal(motion.busy, false);
motion.move(1); assert.equal(motion.busy, false, 'The limit must not start another tween');
// Preview's intentionally grey rows stay grey through disabled partial crops.
moving.baseFade = 0.35;
move(90, 50); assert.ok(Math.abs(moving.fade * 0.45 - 0.35) < 1e-12);
move(50, 50); assert.equal(moving.fade, 0.35);
move(50, 50, false, true); assert.equal(moving.hidden, true);
const liveViewport = { x: 0, y: 0, w: 100, h: 100 };
const liveMove = api.movingPart({ menu: movingMenu }, moving, liveViewport);
liveViewport.x = 300; liveMove(50, 50); assert.equal(moving.hidden, true);
liveViewport.x = 0; liveMove(50, 50); assert.equal(moving.hidden, false);
let dynamicLimit = 5;
const resetMotion = api.scrollMotion(menu, 0, () => dynamicLimit, next => { committed = next; }, () => {});
resetMotion.reset(4); assert.equal(resetMotion.value, 4);
dynamicLimit = 2; resetMotion.reset(4); assert.equal(resetMotion.value, 2); assert.equal(committed, 2);

// Property/listener recorders exercise the actual shared framing function, not a browser.
const savedWindow = globalThis.window;
const savedWidth = globalThis.innerWidth, savedHeight = globalThis.innerHeight;
try {
  const appListeners = new Map(), windowListeners = new Map();
  globalThis.window = { addEventListener(type, fn) { windowListeners.set(type, fn); },
    removeEventListener(type, fn) { if (windowListeners.get(type) === fn) windowListeners.delete(type); } };
  globalThis.innerWidth = 390; globalThis.innerHeight = 844;
  let visible = true, fov = 110, writes = 0, refreshes = 0;
  const camera = { get fov() { return fov; }, set fov(value) { fov = value; writes++; } };
  const framedMenu = { xr: { active: false }, context: { camera: { camera } },
    app: { on(type, fn) { appListeners.set(type, fn); }, off(type, fn) { if (appListeners.get(type) === fn) appListeners.delete(type); } } };
  const nav = { current: 'real-home', refresh() { refreshes++; } };
  assert.throws(() => api.attachMenuFraming({}, {}), /isMenuVisible/);
  const cleanup = api.attachMenuFraming(framedMenu, nav, { isMenuVisible: () => visible, framedScreens: new Set(['real-home']) });
  const tanBase = Math.tan(110 * Math.PI / 360) * (390 / 844 / 1.6);
  cleanup.tick();
  assert.equal(fov, 2 * Math.atan(tanBase * 0.64 / (390 / 844)) * 180 / Math.PI);
  const initialWrites = writes;
  visible = false; fov = 75; cleanup.tick(); cleanup.reset();
  assert.equal(writes, initialWrites); assert.equal(fov, 75, 'Hidden gameplay owns its FOV');
  windowListeners.get('resize')(); assert.equal(refreshes, 0);
  visible = true; framedMenu.xr.active = true; cleanup.tick();
  assert.equal(writes, initialWrites, 'XR camera must never be overwritten');
  framedMenu.xr.active = false; cleanup.tick(); assert.equal(writes, initialWrites + 1);
  globalThis.innerWidth = 1600; globalThis.innerHeight = 900; cleanup.tick();
  assert.equal(fov, 2 * Math.atan(tanBase) * 180 / Math.PI);
  const wideWrites = writes; cleanup.tick(); assert.equal(writes, wideWrites, 'Wide reset is once only');
  cleanup(); cleanup();
  assert.equal(appListeners.size, 0); assert.equal(windowListeners.size, 0);
  const deadMotion = { owner: { alive: false }, tick() { throw new Error('Dead owner ticked'); } };
  const tickMotions = new Set([deadMotion]);
  const tickerCleanup = api.attachScrollTicker(framedMenu, tickMotions, new Set());
  appListeners.get('update')(); assert.equal(tickMotions.size, 0);
  tickerCleanup(); assert.equal(appListeners.size, 0);
} finally {
  if (savedWindow === undefined) delete globalThis.window; else globalThis.window = savedWindow;
  if (savedWidth === undefined) delete globalThis.innerWidth; else globalThis.innerWidth = savedWidth;
  if (savedHeight === undefined) delete globalThis.innerHeight; else globalThis.innerHeight = savedHeight;
}

// Resolve the owning package's NORMAL public subpath, without adding a theme dependency.
const themeRequire = createRequire(new URL('../../aerobeat-theme-frutiger-aqua/package.json', import.meta.url));
const normalTheme = await import(pathToFileURL(themeRequire.resolve('@aerobeat/theme-frutiger-aqua/primitives')).href);
assert.deepEqual(Object.keys(normalTheme).sort(), ['C', 'FONT', 'FS_GLASS_TINT', 'FS_TEX', 'VS', 'roundedBox', 'sphereMesh', 'torusMesh'].sort());
api.bindMenuTheme(normalTheme);
assert.equal(api.C, normalTheme.C); assert.equal(api.FONT, normalTheme.FONT);
api.setPalette('light'); assert.equal(api.palette.panelFill, normalTheme.C.cloud);
api.setPalette('dark'); assert.equal(api.palette.panelFill, normalTheme.C.ink);
console.log('Menu kit API, narrow switchers/framing, scrolling baseFade/guards and normal public Aqua bindings 8/8 passed (source-only).');
