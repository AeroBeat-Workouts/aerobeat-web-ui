// @ts-check
// Package API regression tests only; not an engine, screenshot or calibration proof.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import * as api from '@aerobeat/web-ui/menu-kit';
import { theme, themeTokens, onThemeChange } from '../src/menu-kit/themes.js';
import { FRAME, FACE, frameMode } from '../src/menu-kit/theme-materials.js';

const expected = ['bindMenuTheme', 'setTheme', 'themeList', 'createKit', 'keyboard', 'createTextEntry', 'T', 'rr', 'toggle', 'glyph', 'wrapLines',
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
assert.deepEqual(Object.fromEntries(['TEXT_MIN', 'BODY', 'H3', 'H2', 'H1', 'TARGET_MIN', 'TARGET_HAND', 'TARGET_GAP']
  .map(name => [name, api[name]])), {
  TEXT_MIN: 25, BODY: 38, H3: 40, H2: 45, H1: 55, TARGET_MIN: 75, TARGET_HAND: 94, TARGET_GAP: 25,
}, 'Public design-space scale is shared by producer defaults and consumer lint');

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
assert.deepEqual(api.NARROW, { breakpoint: 0.6, width: 600, inner: 24, x: 800,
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
assert.equal(canvas.font, `400 ${api.BODY}px Unit Test Font`, 'Default wrapping uses the exported body scale');
api.T(canvas, 'Default body', 0, 50);
assert.equal(canvas.font, `700 ${api.BODY}px Unit Test Font`, 'Default drawing uses the same body scale');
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
    assert.equal(controls[1].noMat, true); assert.equal(controls[1].w, 184 - api.TARGET_GAP);
    assert.ok(controls.slice(1).every(part => part.w >= api.TARGET_MIN && part.h >= api.TARGET_MIN), 'Default native tabs meet the approved target minimum');
    assert.equal(controls[2].switcherTab, keys[1]);
    controls[3].onSelect(); assert.equal(chosen, keys[2]);
    assert.equal(api.panelSwitcher({ kit, menu }, { id, tabs: tabs.slice(0, 1), selected: keys[0] }).length, 0);
  }
  for (const [width, height, narrow] of [[390, 844, true], [560, 1000, true], [599, 1000, true],
    [600, 1000, false], [768, 1024, false], [900, 900, false], [1049, 1000, false], [1050, 1000, false], [1600, 900, false]]) {
    globalThis.innerWidth = width; globalThis.innerHeight = height;
    assert.equal(api.isNarrow(menu), narrow, `Composition for ${width}x${height}`);
    assert.equal(api.panelSwitcher({ kit, menu }, { id: 'breakpoint', tabs: [{ key: 'one', label: 'One' }, { key: 'two', label: 'Two' }] }).length,
      narrow ? 3 : 0, 'Switcher follows the shared breakpoint');
    const geometry = api.onboardingGeometry(menu);
    assert.deepEqual([geometry.narrow, geometry.w], [narrow, narrow ? 600 : 760], 'Onboarding follows the shared breakpoint');
    const sharedBars = api.buildHomeV2Bars({ kit, menu });
    assert.equal(sharedBars.find(part => part.name === 'v2-nav-bg').w, narrow ? 600 : 760, 'Bars follow the shared breakpoint');
  }
  globalThis.innerWidth = 600; globalThis.innerHeight = 1000;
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
  for (const narrow of [false, true]) {
    const items = Array.from({ length: 5 }, (_, i) => ({ key: `gap-${i}`, label: `Tab ${i}` }));
    let selected;
    const footer = api.bottom({ kit }, narrow, { items, onSelect(key) { selected = key; } });
    const [background, ...targets] = footer;
    assert.deepEqual([background.x, background.w, background.h, background.y], [800, narrow ? 600 : 760, 124, narrow ? 958 : 915]);
    for (const [i, target] of targets.entries()) {
      assert.deepEqual([target.w, target.h], [narrow ? 100 : 128, 76], 'Keep existing nav target size');
      assert.ok(target.x - target.w / 2 >= background.x - background.w / 2);
      assert.ok(target.x + target.w / 2 <= background.x + background.w / 2);
      if (i) assert.equal(target.x - target.w / 2 - (targets[i - 1].x + targets[i - 1].w / 2), api.TARGET_GAP,
        `${narrow ? 'Narrow' : 'Wide'} footer uses the exported target gap`);
    }
    targets[3].onSelect(); assert.equal(selected, items[3].key, 'Spacing retains the host action');
  }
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
  const originalInterval = globalThis.setInterval, originalClearInterval = globalThis.clearInterval, originalPerformance = globalThis.performance;
  let intervals = 0, locks = 0, celebrated = 0, now = 0;
  const animations = new Map(), advance = ms => { now += ms; for (const animate of [...animations.values()]) animate(); };
  globalThis.performance = { now: () => now };
  globalThis.setInterval = animate => { animations.set(++intervals, animate); return intervals; };
  globalThis.clearInterval = id => animations.delete(id);
  try {
    const calibration = api.calibrationPanel({ kit, state: { input: 'webcam' } }, { onLock() { locks++; }, onCelebrated() { celebrated++; } });
    const progress = [];
    calibration.ring.glassMats.push({ setParameter(name, value) { progress.push([name, value]); } });
    calibration.setProgress(1.5);
    assert.deepEqual(progress.at(-1), ['uProg', 1]);
    assert.equal(intervals, 0, 'Progress must not schedule simulated calibration');
    assert.equal(locks, 0, 'Full progress alone must not claim a real lock');
    calibration.setLocked(true); calibration.setLocked(true);
    assert.equal(locks, 1); assert.equal(intervals, 1, 'Only the visual celebration schedules animation');
    assert.equal(celebrated, 0, 'Lock callback does not pretend the animation has finished');
    advance(799); assert.equal(celebrated, 0);
    advance(1); assert.equal(celebrated, 1); assert.equal(calibration.burst.hidden, true);
    advance(1000); assert.equal(celebrated, 1, 'Original burst completes exactly once without replay');
    calibration.setLocked(false); calibration.setLocked(true); assert.equal(locks, 2);
    calibration.setLocked(false); advance(800); assert.equal(celebrated, 1, 'Unlock suppresses stale completion');
    calibration.setLocked(true); assert.equal(locks, 3);
    calibration.ring.removing = true; advance(800); assert.equal(celebrated, 1, 'Removed ring cannot finish host flow');
    calibration.setLocked(false); calibration.setLocked(true); assert.equal(locks, 3);
    assert.equal(animations.size, 0);
  } finally { globalThis.setInterval = originalInterval; globalThis.clearInterval = originalClearInterval; globalThis.performance = originalPerformance; }
  const arrow = api.chevron({ kit, menu }, 'test-arrow', 100, 100, 'right', true, () => {});
  assert.equal(arrow.w, api.TARGET_MIN); assert.equal(arrow.h, api.TARGET_MIN); assert.equal(arrow.disabled, true);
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
const originalMotionClock = globalThis.performance;
let motionNow = 1000;
globalThis.performance = { now: () => motionNow };
try {
  const trackedMotions = new Set();
  const motion = api.scrollMotion(menu, 0, 1, next => { committed = next; }, () => {}, trackedMotions);
  assert.equal(trackedMotions.has(motion), true);
  motion.move(1); assert.equal(committed, 1); assert.equal(motion.busy, true);
  const start = motionNow;
  for (motionNow = start + 16; motionNow < start + 300; motionNow += 16) {
    motion.tick(motionNow);
    const p = (motionNow - start) / 300;
    assert.equal(motion.value, p * p * (3 - 2 * p), 'Normal16ms frames retain the original ease');
  }
  motionNow = start + 300; motion.tick(motionNow);
  assert.equal(motion.value, 1); assert.equal(motion.busy, false);
  motion.move(1); assert.equal(motion.busy, false, 'The limit must not start another tween');
  let stallCommits = 0;
  const stalled = api.scrollMotion(menu, 0, 1, () => { stallCommits++; }, () => {});
  stalled.move(1);
  const tickAfter = ms => { motionNow += ms; stalled.tick(motionNow); };
  const eased = elapsed => { const p = elapsed / 300; return p * p * (3 - 2 * p); };
  tickAfter(350);
  assert.equal(stalled.busy, true, 'A350ms stalled frame must not consume the visible tween');
  assert.equal(stalled.value, eased(50), 'First stalled frame advances only50ms');
  stalled.move(-1); assert.equal(stallCommits, 1, 'Busy input does not recommit');
  tickAfter(100); assert.equal(stalled.value, eased(100), 'A second stall also advances at most50ms');
  tickAfter(16); assert.equal(stalled.value, eased(116), 'Normal progress resumes after the stall');
  for (let i = 0; i < 4; i++) tickAfter(50);
  assert.equal(stalled.value, 1); assert.equal(stalled.busy, false); assert.equal(stallCommits, 1);
  motionNow += 5000; // Idle/paused time belongs to neither the old nor the next tween.
  stalled.reset(0.5); stalled.move(0.5); tickAfter(16);
  assert.equal(stalled.value, 0.5 + 0.5 * eased(16), 'A fresh move starts a fresh frame clock');
} finally { globalThis.performance = originalMotionClock; }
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

// Theme catalogue and palette contracts: appearance metadata is not host authorization.
const baseIds = ['frutiger-aqua', 'winter-holidays', 'new-years', 'frutiger-aero'];
const variantIds = {
  'winter-holidays': ['christmas-lights', 'peppermint'],
  'new-years': ['gold-sparkle', 'confetti'],
  'frutiger-aero': ['aero-bevel', 'aero-aurora', 'aero-droplets', 'white-lacquer', 'chrome-cobalt'],
};
const rows = api.themeList();
assert.deepEqual(rows.filter(row => !row.adminOnly).map(row => row.id), baseIds);
assert.equal(rows.length, 13); assert.equal(new Set(rows.map(row => row.id)).size, 13);
assert.equal(new Set(rows.map(row => row.label)).size, 13);
for (const [baseId, borders] of Object.entries(variantIds)) for (const border of borders) {
  assert.deepEqual(rows.find(row => row.id === `${baseId}--${border}`), {
    id: `${baseId}--${border}`, baseId, border, adminOnly: true,
    label: rows.find(row => row.id === `${baseId}--${border}`).label, previewImage: null,
  });
}
assert.ok(rows.every(row => row.previewImage === null));
const hostRows = api.themeList([{ id: 'winter-holidays', previewImage: '/assets/host-winter.webp' },
  { id: 'winter-holidays--peppermint', previewImage: '/assets/host-candy.webp' }]);
assert.equal(hostRows.find(row => row.id === 'winter-holidays--christmas-lights').previewImage, '/assets/host-winter.webp');
assert.equal(hostRows.find(row => row.id === 'winter-holidays--peppermint').previewImage, '/assets/host-candy.webp');
assert.equal(hostRows.find(row => row.id === 'new-years').previewImage, null);
assert.ok(!JSON.stringify(rows).includes('/review/'));
rows[0].label = 'caller mutation'; assert.notEqual(api.themeList()[0].label, 'caller mutation');
let notifications = 0;
const unsubscribe = onThemeChange(() => notifications++);
for (const row of api.themeList()) {
  assert.equal(api.setTheme(row.id), true);
  assert.equal(theme.id, row.id); assert.equal(theme.border, row.border);
}
assert.equal(notifications, 13);
const selected = { ...theme }, paletteBeforeInvalid = { ...api.palette };
for (const [id, options] of [['unknown', {}], ['frutiger-aqua', { border: 'confetti' }],
  ['winter-holidays', { border: 'aero-bevel' }]]) {
  assert.equal(api.setTheme(id, options), false);
  assert.deepEqual(theme, selected); assert.deepEqual(api.palette, paletteBeforeInvalid);
}
assert.equal(notifications, 13, 'Invalid selections must not redraw subscribers');
unsubscribe();
const tokenCases = [
  ['winter-holidays', 'dark', ['#123E8C', '#FFFFFF', '#BFE3FF', '#F2B642', '#EEF4FF', '#0A1E4A']],
  ['new-years', 'dark', ['#F7EED9', '#0E1B3D', '#344565', '#E9B949', '#E9B949', '#F7EED9']],
  ['frutiger-aero', 'dark', ['#0B4566', '#F6F9FC', '#B4C5CF', '#FFD978', '#F6F9FC', '#0B4566']],
  ['frutiger-aero', 'light', ['#F6F9FC', '#0B4566', '#41657B', '#00687F', '#F6F9FC', '#F6F9FC']],
];
const cover = { ...api.COVER_SCRIM };
assert.deepEqual(cover, { fill: '#0B4566', alpha: 0.75, strip: '#0B4566', text: '#F6F9FC',
  mutedText: '#B4C5CF', check: '#FFD978', checkOff: '#A6BAC6' });
for (const [id, mode, values] of tokenCases) {
  api.setTheme(id); api.setPalette(mode);
  const [surface, text, muted, accent, border, backing] = values;
  assert.deepEqual(themeTokens(mode), { surface, text, muted, accent, border, backing });
  assert.deepEqual([api.palette.panelFill, api.palette.text, api.palette.mutedText, api.palette.highlight,
    api.palette.tooltipOutline, api.palette.tooltipFill], [surface, text, muted, accent, border, backing]);
  const controlSet = api.TOKEN_SETS[id === 'new-years' || (id === 'frutiger-aero' && mode === 'light') ? 'light' : 'dark'];
  assert.deepEqual([api.palette.cta, api.palette.ctaText], [controlSet.cta, controlSet.ctaText], 'Preserve the native paired CTA colours; Aero light accent is not a CTA background');
  assert.equal(api.SOFT, muted); assert.deepEqual(api.palette.cover, cover);
}
for (const id of ['winter-holidays', 'new-years']) {
  api.setTheme(id); api.setPalette('dark');
  const darkTokens = { ...themeTokens('dark') };
  api.setPalette('light'); assert.deepEqual(themeTokens('light'), darkTokens);
  assert.equal(api.palette.panelFill, darkTokens.surface); assert.equal(api.palette.text, darkTokens.text);
}
assert.equal(api.setTheme('winter-holidays', { border: 'peppermint' }), true);
assert.equal(theme.id, 'winter-holidays--peppermint', 'Internal convenience resolves the same stable variant');
assert.equal(api.setTheme('winter-holidays--peppermint', { border: null }), true);
assert.equal(theme.id, 'winter-holidays');
api.setTheme('frutiger-aqua');
for (const mode of ['light', 'dark']) {
  api.setPalette(mode); assert.equal(themeTokens(mode), null);
  for (const [key, value] of Object.entries(api.TOKEN_SETS[mode])) assert.equal(api.palette[key], value);
  assert.equal(api.palette.cover, api.COVER_SCRIM);
}

assert.equal(notifications, 13, 'Unsubscribed theme listeners are not called again');

// GLSL source contracts only: these assertions do not compile shaders or prove pixels.
for (const shader of [FRAME, FACE]) {
  assert.doesNotMatch(shader, /\b(?:760|650)\b/);
  assert.match(shader, /uFrameSize/);
  assert.match(shader, /\(uFloor-vWorld\.y\)\/uSink/);
  assert.match(shader, /gl_FragColor=vec4\(c\*a,a\)/);
}
assert.match(FACE, /vec2\(vUv\.x,1\.-vUv\.y\)/);
assert.match(FACE, /sd\(p,uFrameSize\*\.5-10\.,8\.\)>0\.\)discard/);
assert.match(FRAME, /sd\(vLocal\.xy,halfSize-10\.,8\.\)<0\.\)discard/);
assert.match(FRAME, /1\.-p\.y\/uFrameSize\.y/);
assert.match(FRAME, /bool sourceRim=sd\(vLocal\.xy,halfSize,18\.\)<=0\./);
assert.match(FRAME, /if\(sourceRim\)\{/);
assert.equal((FRAME.match(/discard/g) ?? []).length, 2, 'Only inner opening and alpha discard; never crop the padded outer slab');
assert.deepEqual(['christmas-lights', 'gold-sparkle', 'aero-bevel', 'aero-aurora', 'aero-droplets',
  'peppermint', 'confetti', 'white-lacquer', 'chrome-cobalt'].map(frameMode), [1, 2, 3, 4, 5, 0, 0, 0, 0]);

// Small recorders run the actual kit lifecycle. No rasterization, GPU, engine or golden proof.
const savedDocument = globalThis.document;
const materials = [], textures = [], meshes = [], renders = [], listeners = new Map();
let contentDraws = 0, paused = false, reduced = false, environment = { id: 'sky-one' };
const mesh = () => {
  const value = { refCount: 0, destroyed: 0, incRefCount() { this.refCount++; },
    decRefCount() { this.refCount--; }, destroy() { this.destroyed++; } };
  meshes.push(value); return value;
};
class UnitVec3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  copy(v) { Object.assign(this, v); return this; }
}
class UnitEntity {
  constructor(name) { this.name = name; this.children = []; this.destroyed = 0; }
  addChild(child) { this.children.push(child); }
  setPosition(x, y, z) { this.position = typeof x === 'object' ? [x.x, x.y, x.z] : [x, y, z]; }
  setRotation() {}
  setLocalEulerAngles() {}
  setLocalPosition(...xyz) { this.localPosition = xyz; }
  setLocalScale(...xyz) { this.scale = xyz; }
  destroy() { this.destroyed++; }
}
class UnitMaterial {
  constructor(options) { this.options = options; this.params = new Map(); this.destroyed = 0; materials.push(this); }
  setParameter(key, value) { this.params.set(key, value); }
  update() {}
  destroy() { this.destroyed++; }
}
const pc = { Entity: UnitEntity, Vec3: UnitVec3, ShaderMaterial: UnitMaterial,
  Color: class { fromString(hex) {
    [this.r, this.g, this.b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255); return this;
  } }, BLEND_PREMULTIPLIED: 'premultiplied' };
const textDraws = [], shapeDraws = [], fontWrites = [];
const g = { scale() {}, save() {}, restore() {}, beginPath() {}, roundRect() {}, clip() {}, rect() {},
  stroke() {}, fillRect() {}, translate() {}, rotate() {}, ellipse() {}, fill() {},
  arc(...args) { shapeDraws.push(['arc', ...args]); }, moveTo(...args) { shapeDraws.push(['moveTo', ...args]); }, lineTo(...args) { shapeDraws.push(['lineTo', ...args]); },
  strokeRect(...args) { shapeDraws.push(['strokeRect', ...args]); }, setLineDash() {}, quadraticCurveTo() {},
  closePath() {}, fillText(text) { textDraws.push([text, this.fillStyle]); }, measureText(text) { return { width: String(text).length * 8 }; },
  createLinearGradient() { return { addColorStop() {} }; } };
let recordedFont;
Object.defineProperty(g, 'font', { get() { return recordedFont; }, set(value) { recordedFont = value; fontWrites.push(value); } });
let liveKit;
try {
  globalThis.document = { createElement(name) { assert.equal(name, 'canvas'); return { getContext() { return g; } }; } };
  api.bindMenuTheme({ C, FONT: 'Unit Test Font', VS: 'vertex', FS_TEX: 'texture', FS_GLASS_TINT: 'glass',
    sphereMesh: mesh, torusMesh: mesh, roundedBox(_builder, ...dimensions) { return { mesh: Object.assign(mesh(), { dimensions }) }; } });
  const root = new UnitEntity('root');
  root.findByName = () => ({ render: { meshInstances: [{ material: { getParameter() { return { data: environment }; } } }] } });
  const runtime = { hands: { targets: [] }, context: { quad: mesh(), mesh: {}, pxAt: () => .001,
    worldAt: (x, y, z) => new UnitVec3(x, y, z),
    addRender(entity, geometry, material, order) {
      entity.render = { meshInstances: [{ mesh: geometry, material }] }; renders.push({ entity, geometry, order });
    }, texture(canvas) { const tex = { width: canvas.width, height: canvas.height, destroyed: 0, destroy() { this.destroyed++; } }; textures.push(tex); return tex; } },
    app: { root, on(type, fn) { listeners.set(type, fn); }, off(type, fn) { assert.equal(listeners.get(type), fn); listeners.delete(type); } },
    addTarget(name, entity, options) { const target = { name, entity, ...options, arm: 0 }; this.hands.targets.push(target); return target; } };
  liveKit = api.createKit(runtime, pc, { isMotionPaused: () => paused, isReducedMotion: () => reduced,
    getEnvironmentTexture: () => environment });
  const selections = [];
  const dimensions = [[760, 650], [360, 650], [760, 102], [760, 124], [600, 650]];
  const current = dimensions.map(([w, h], i) => liveKit.add({ kind: 'panel', name: `unit-${i}`, x: 800, y: 500,
    w, h, keep: i === 2 || i === 3, noMat: true, onSelect(part, input) { selections.push([part, input]); }, draw() { contentDraws++; } }));
  const snapshot = current.map(it => ({ root: it.root, plate: it.plate, frame: it.frameEntity, target: it.target,
    base: [it.base.x, it.base.y, it.base.z], scale: [...it.plate.scale] }));
  const nativeGeometry = renders.map(row => row.geometry);
  current.forEach((it, i) => assert.deepEqual(it.frameEntity.render.meshInstances[0].mesh.dimensions,
    [dimensions[i][0] / 2 + 12, dimensions[i][1] / 2 + 12, 12, 12]));
  for (const row of api.themeList()) {
    const beforeDraws = contentDraws, beforeUploads = textures.length;
    api.setTheme(row.id);
    assert.equal(contentDraws - beforeDraws, current.length, 'Current and keep parts redraw once');
    assert.equal(textures.length - beforeUploads, current.length, 'One content texture per part, no separate frame upload');
    assert.deepEqual(renders.map(entry => entry.geometry), nativeGeometry, 'Reskin adds no mesh or render instance');
    current.forEach((it, i) => {
      assert.equal(it.root, snapshot[i].root); assert.equal(it.plate, snapshot[i].plate);
      assert.equal(it.frameEntity, snapshot[i].frame); assert.equal(it.target, snapshot[i].target);
      assert.deepEqual([it.base.x, it.base.y, it.base.z], snapshot[i].base); assert.deepEqual(it.plate.scale, snapshot[i].scale);
      assert.equal(it.framed, !!row.border);
      assert.equal(it.plateMat.options.fragmentGLSL, row.border ? FACE : 'texture');
      assert.equal(it.frameEntity.render.meshInstances[0].material, row.border ? it.frameMat : it.nativeFrameMat);
      if (row.border) {
        assert.deepEqual(it.frameMat.params.get('uFrameSize'), dimensions[i]);
        assert.deepEqual(it.framedPlateMat.params.get('uFrameSize'), dimensions[i]);
        assert.equal(it.frameMat.params.get('uFace'), it.tex); assert.equal(it.plateMat.params.get('uTex'), it.tex);
        assert.equal(it.frameMat.blendType, 'premultiplied');
      }
    });
  }
  api.setTheme('winter-holidays--christmas-lights');
  const late = liveKit.add({ kind: 'panel', x: 100, y: 100, w: 600, h: 124, noMat: true, draw() { contentDraws++; } });
  assert.equal(late.framed, true); assert.deepEqual(late.frameMat.params.get('uFrameSize'), [600, 124]);
  const tick = listeners.get('update'), uploads = textures.length, draws = contentDraws;
  tick(.05); assert.equal(late.frameMat.params.get('uTime'), .05);
  paused = true; tick(.05); assert.equal(late.frameMat.params.get('uTime'), .05, 'Real host Pause callback freezes time');
  paused = false; reduced = true; tick(.05); assert.equal(late.frameMat.params.get('uTime'), .05, 'Reduced motion callback freezes time');
  environment = { id: 'sky-two' }; tick(.05); assert.equal(late.frameMat.params.get('uEnv'), environment);
  reduced = false; tick(.05); assert.equal(late.frameMat.params.get('uTime'), .1);
  assert.equal(textures.length, uploads); assert.equal(contentDraws, draws, 'Ticks never redraw or upload content');
  api.setTheme('frutiger-aqua');
  assert.ok([...liveKit.items].every(it => it.plateMat === it.nativePlateMat && !it.framed));

  // Actual shared wrapper, using Root's native origins: dwell, click (mouse/touch), ray (pressed controller).
  const control = current[0]; control.show = 1; control.want = 1;
  for (const input of ['dwell', 'click', 'ray']) control.target.onSelect(input);
  assert.ok(selections.every(([part]) => part === control), 'Preserve the existing first part argument');
  assert.deepEqual(selections.map(([, input]) => input), ['dwell', 'click', 'ray'], 'Forward native origin; unlocked dwell still works');
  control.locked = true;
  const beforePrompt = liveKit.items.size;
  for (const input of ['dwell', undefined]) {
    control.target.onSelect(input);
    assert.equal(liveKit.items.size, beforePrompt, 'Passive or unknown origin must not open Premium');
  }
  const upgrades = []; liveKit.onUpgrade = part => upgrades.push(part);
  for (const [device, input] of [['mouse', 'click'], ['touch', 'click'], ['controller', 'ray']]) {
    control.target.onSelect(input);
    const modal = [...liveKit.items].filter(it => it.name?.startsWith('premium-'));
    assert.equal(modal.length, 4, `${device} opens the existing Premium prompt`);
    assert.equal(current[1].target.disabled, true, 'Only an explicit prompt mutes other targets');
    const upgrade = modal.find(it => it.name === 'premium-upgrade');
    upgrade.show = 1; upgrade.target.onSelect(input);
    assert.equal(upgrades.at(-1), control, 'Existing Upgrade callback receives the original locked part');
    assert.equal(current[1].target.disabled, false, 'Closing Premium restores other targets');
    tick(1); // Retire the existing modal through the kit's normal removal lifecycle.
    assert.equal(liveKit.items.size, beforePrompt);
  }
  assert.equal(upgrades.length, 3);
  assert.equal(selections.length, 3, 'Locked selections never invoke their protected action');
  // Persistent bars retain actual shared-kit parts/targets while drawing current host copy.
  runtime.xr = { active: true };
  let accountLabel = 'Before', modeAction = null;
  const utility = Object.freeze({ id: 'mode', icon: 'fullscreen', onSelect: (part, input) => { modeAction = [part, input]; } });
  const liveBars = api.buildHomeV2Bars({ kit: liveKit, menu: runtime }, {
    account: { get label() { return accountLabel; } }, utilities: [utility, { id: 'display', icon: 'volume' }],
    items: [{ key: 'one', label: 'One', icon: 'home' }, { key: 'two', label: 'Two', icon: 'search' }], selected: 'one' });
  assert.ok(Array.isArray(liveBars));
  const one = liveBars.find(part => part.key === 'v2-nav-one'), two = liveBars.find(part => part.key === 'v2-nav-two');
  const mode = liveBars.find(part => part.key === 'v2-utility-mode'), display = liveBars.find(part => part.key === 'v2-utility-display');
  const identity = liveBars.map(part => [part, part.root, part.target, part.x, part.y, part.w, part.h]);
  const targetCount = runtime.hands.targets.length, partCount = liveKit.items.size;
  textDraws.length = 0; one.redraw(); assert.deepEqual(textDraws.at(-1), ['One', api.palette.highlight]);
  shapeDraws.length = 0; mode.redraw(); const originalIcon = [...shapeDraws];
  accountLabel = 'After'; textDraws.length = 0;
  liveBars.update({ selected: 'two', utilities: [{ id: 'mode', icon: 'headset' }, { id: 'display', onSelect() { throw new Error('Display-only gained a target'); } }] });
  assert.ok(textDraws.some(([text]) => text === 'After'), 'Account getters stay live');
  textDraws.length = 0; one.redraw(); assert.deepEqual(textDraws.at(-1), ['One', api.palette.text]);
  two.redraw(); assert.deepEqual(textDraws.at(-1), ['Two', api.palette.highlight]);
  shapeDraws.length = 0; mode.redraw(); assert.notDeepEqual(shapeDraws, originalIcon, 'Updated icon reaches real draw path');
  for (const part of liveBars) part.show = part.want = 1;
  mode.target.onSelect('ray'); assert.deepEqual(modeAction, [mode, 'ray'], 'Icon-only patch preserves action and input origin');
  liveBars.update({ utilities: [{ id: 'mode', onSelect: (part, input) => { modeAction = ['updated', part, input]; } }] });
  mode.target.onSelect('click'); assert.deepEqual(modeAction, ['updated', mode, 'click']);
  assert.equal(display.target, undefined); assert.equal(utility.icon, 'fullscreen');
  assert.equal(runtime.hands.targets.length, targetCount); assert.equal(liveKit.items.size, partCount);
  assert.deepEqual(liveBars.map(part => [part, part.root, part.target, part.x, part.y, part.w, part.h]), identity);
  const beforeSubtitle = textDraws.length;
  api.calibrationPanel({ kit: liveKit, state: { input: 'vr' } });
  const subtitle = textDraws.slice(beforeSubtitle).map(([text]) => text).join(' ');
  assert.ok(subtitle.includes('Arms out to the sides. You only need to do this once.'));
  assert.ok(!subtitle.includes('once per session'));

  // Minimum-sized controls must keep short copy readable, not reserve absent icon space.
  const smallNative = liveKit.add({ kind: 'pill', name: 'minimum-native', x: 800, y: 500, w: 32, h: 32, label: 'Go', sub: 'Now', onSelect() {} });
  const smallBar = api.button(liveKit, 'minimum-bar', 800, 500, 32, 32, 'Go', () => {});
  const smallOnboarding = api.onboardingButton(liveKit, 'minimum-onboarding', 800, 500, 32, 32, 'Go', () => {});
  for (const part of [smallNative, smallBar, smallOnboarding]) {
    assert.deepEqual([part.w, part.h], [api.TARGET_MIN, api.TARGET_MIN]);
    assert.ok(part.target, 'The original native target is retained at compliant geometry');
  }
  assert.equal(textDraws.at(-1)[0], 'Go', 'A no-icon minimum button must not ellipsize its short label');

  // Construction must paint each button once with its final initial enabled ink.
  // Allocation counts exercise the actual kit, not a simulated paint scheduler.
  for (const labelSize of [undefined, api.BODY]) for (const enabled of [true, false]) {
    const before = textures.length, beforeText = textDraws.length;
    const expectedSize = labelSize ?? api.TEXT_MIN;
    let chosen = 0;
    const initial = api.onboardingButton(liveKit, `initial-${enabled}-${expectedSize}`, 800, 500, 220, 64,
      'Initial', () => chosen++, { primary: true, enabled, labelSize });
    assert.equal(Number(fontWrites.at(-1).match(/([\d.]+)px/)?.[1]), expectedSize, 'Public button label size reaches its first paint');
    assert.equal(textures.length - before, 1, 'An onboarding button must paint only once during construction');
    assert.equal(initial.disabled, !enabled); assert.equal(initial.target.disabled, !enabled);
    assert.deepEqual(textDraws.slice(beforeText), [['Initial', enabled ? api.palette.ctaText : api.palette.disabled]]);
    initial.show = initial.want = 1;
    initial.target.onSelect('ray'); assert.equal(chosen, enabled ? 1 : 0);
    const target = initial.target, firstTexture = initial.tex;
    assert.deepEqual([firstTexture.width, firstTexture.height], [440, api.TARGET_MIN * 2], 'Keep 2x canvas quality at the approved larger target height');
    target.hover = true; target.arm = 0.7;
    api.setOnboardingEnabled(liveKit, initial, !enabled);
    assert.equal(initial.target, target); assert.equal(target.disabled, enabled);
    if (enabled) { assert.equal(target.hover, false); assert.equal(target.arm, 0); }
    assert.equal(firstTexture.destroyed, 1, 'Later enable changes retain normal repaint/disposal');
    assert.equal(Number(fontWrites.at(-1).match(/([\d.]+)px/)?.[1]), expectedSize, 'Enable repaint retains the requested font size');
    initial.target.onSelect('ray'); assert.equal(chosen, 1);
    const beforeCopy = textures.length;
    initial.obLabel = 'Updated'; initial.redraw();
    assert.equal(textures.length - beforeCopy, 1, 'Copy update retains normal single repaint');
    assert.equal(initial.target, target);
    assert.equal(textDraws.at(-1)[0], 'Updated');
    assert.equal(Number(fontWrites.at(-1).match(/([\d.]+)px/)?.[1]), expectedSize, 'Copy redraw retains the requested font size');
  }

  // Public entry uses the actual kit and native DOM events; this recorder is not browser proof.
  const canvasDocument = globalThis.document, inputs = new Set();
  class UnitInput extends EventTarget {
    constructor() { super(); this.style = {}; this.value = ''; this.attributes = {}; }
    setAttribute(name, value) { this.attributes[name] = value; }
    focus() { globalThis.document.activeElement = this; }
    remove() { inputs.delete(this); if (globalThis.document.activeElement === this) globalThis.document.activeElement = null; }
  }
  globalThis.document = { activeElement: null,
    createElement(name) { return name === 'input' ? new UnitInput() : canvasDocument.createElement(name); },
    body: { appendChild(input) { inputs.add(input); } } };
  runtime.xr = { active: false };
  const entry = api.createTextEntry(liveKit, runtime), changed = [], submitted = [], canceled = [];
  const request = value => entry.requestQuery({ value, onChange: value => changed.push(value),
    onSubmit: value => submitted.push(value), onCancel: value => canceled.push(value) });
  const keyEvent = (input, key, isComposing = false) => input.dispatchEvent(Object.assign(new Event('keydown', { cancelable: true }), { key, isComposing }));
  const stopFirst = request('seed'), input = [...inputs][0];
  assert.equal(input.type, 'search'); assert.equal(input.attributes['aria-label'], 'Search');
  assert.equal(globalThis.document.activeElement, input);
  input.value = 'x'.repeat(40); input.dispatchEvent(new Event('input'));
  assert.equal(input.value, 'x'.repeat(32)); assert.equal(changed.at(-1), input.value);
  keyEvent(input, 'Enter', true); assert.equal(inputs.size, 1, 'Composing Enter does not submit');
  keyEvent(input, 'Enter'); stopFirst(); stopFirst();
  assert.deepEqual(submitted, ['x'.repeat(32)]); assert.equal(inputs.size, 0);
  request('cancel'); keyEvent([...inputs][0], 'Escape');
  assert.deepEqual(canceled, ['cancel']); assert.equal(inputs.size, 0);
  request('blur'); [...inputs][0].dispatchEvent(new Event('blur'));
  assert.equal(submitted.at(-1), 'blur'); assert.equal(inputs.size, 0);
  const oldCleanup = request('old'), newCleanup = request('new'); oldCleanup();
  assert.equal(inputs.size, 1, 'An old cleanup cannot close a newer request');
  newCleanup(); newCleanup(); assert.equal(inputs.size, 0);
  assert.equal(submitted.length, 2); assert.equal(canceled.length, 1, 'Route cleanup is silent');

  const customCleanup = entry.requestQuery({ value: '12345', label: 'Country', maxLength: 3 });
  const customInput = [...inputs][0];
  assert.equal(customInput.attributes['aria-label'], 'Country'); assert.equal(customInput.value, '123');
  customCleanup();
  runtime.xr.active = true;
  const beforeKeyboard = liveKit.items.size, stopKeyboard = request('');
  for (let frame = 0; frame < 4; frame++) tick(.1);
  const keyboardParts = [...liveKit.items].filter(it => it.name?.startsWith('key-') || it.name === 'search-keyboard-done');
  assert.equal(keyboardParts.length, 30); assert.equal(inputs.size, 0, 'XR uses world parts, not a DOM input');
  const worldKey = name => keyboardParts.find(it => it.name === name);
  const q = worldKey('key-q'), done = worldKey('search-keyboard-done');
  assert.deepEqual([q.x, q.y, q.w, q.h, q.size, q.depth], [350, 420, api.TARGET_MIN, api.TARGET_MIN, api.BODY, 1.7], 'Revised key geometry uses the public target/type scale');
  assert.deepEqual([done.x, done.y, done.w, done.h, done.size, done.depth], [800, 720, 220, api.TARGET_MIN, api.BODY, 1.7], 'Done clears the enlarged keyboard');
  for (const [i, part] of keyboardParts.entries()) {
    assert.ok(part.w >= api.TARGET_MIN && part.h >= api.TARGET_MIN);
    for (const other of keyboardParts.slice(i + 1)) assert.ok(
      Math.abs(part.x - other.x) >= (part.w + other.w) / 2 + api.TARGET_GAP
      || Math.abs(part.y - other.y) >= (part.h + other.h) / 2 + api.TARGET_GAP,
      `${part.name} and ${other.name} retain the approved target gap`);
  }
  q.target.onSelect('ray'); worldKey('key-_').target.onSelect('dwell'); worldKey('key-back').target.onSelect('ray');
  worldKey('key-digits').target.onSelect('ray'); assert.equal(q.label, '1');
  q.target.onSelect('ray'); assert.equal(changed.at(-1), 'q1');
  done.target.onSelect('ray'); stopKeyboard();
  for (let frame = 0; frame < 4; frame++) tick(.1);
  assert.equal(submitted.at(-1), 'q1'); assert.equal(liveKit.items.size, beforeKeyboard);
  assert.ok(fontWrites.length > 20, 'Exercise default text through actual shared draw functions');
  for (const font of fontWrites) assert.ok(Number(font.match(/([\d.]+)px/)?.[1]) >= api.TEXT_MIN,
    `Default canvas font must meet TEXT_MIN: ${font}`);
  runtime.xr.active = false; request('dispose');
  liveKit.dispose(); liveKit.dispose();
  const disposedTextures = textures.length;
  liveBars.update({ selected: 'one' });
  assert.equal(textures.length, disposedTextures, 'Dead bars do not redraw disposed parts');
  assert.equal(inputs.size, 0, 'Kit disposal removes active native input');
  assert.equal(submitted.length, 3); assert.equal(canceled.length, 1, 'Disposal is silent');
  assert.throws(() => request('late'), /disposed/);
  globalThis.document = canvasDocument;
  assert.equal(listeners.size, 0); assert.equal(runtime.hands.targets.length, 0); assert.equal(liveKit.items.size, 0);
  assert.ok(textures.every(tex => tex.destroyed === 1), 'Old and live content textures destroyed exactly once');
  assert.ok(materials.every(material => material.destroyed === 1));
  assert.ok(current.every(it => it.root.destroyed === 1));
  assert.equal(runtime.context.quad.refCount, 0); assert.equal(runtime.context.quad.destroyed, 0, 'Borrowed quad survives');
  assert.ok(meshes.filter(value => value !== runtime.context.quad).every(value => value.refCount === 0 && value.destroyed === 1));
  const disposedDraws = contentDraws;
  api.setTheme('new-years--gold-sparkle'); assert.equal(contentDraws, disposedDraws, 'Disposed kit unsubscribes theme changes');
  assert.throws(() => liveKit.add({ kind: 'panel', x: 0, y: 0, w: 10 }), /disposed/);
} finally {
  liveKit?.dispose(); api.setTheme('frutiger-aqua');
  if (savedDocument === undefined) delete globalThis.document; else globalThis.document = savedDocument;
}

// Resolve the owning package's NORMAL public subpath, without adding a theme dependency.
const themeRequire = createRequire(new URL('../../aerobeat-theme-frutiger-aqua/package.json', import.meta.url));
const normalTheme = await import(pathToFileURL(themeRequire.resolve('@aerobeat/theme-frutiger-aqua/primitives')).href);
assert.deepEqual(Object.keys(normalTheme).sort(), ['C', 'FONT', 'FS_GLASS_TINT', 'FS_TEX', 'VS', 'roundedBox', 'sphereMesh', 'torusMesh'].sort());
api.bindMenuTheme(normalTheme);
assert.equal(api.C, normalTheme.C); assert.equal(api.FONT, normalTheme.FONT);
api.setPalette('light'); assert.equal(api.palette.panelFill, normalTheme.C.cloud);
api.setPalette('dark'); assert.equal(api.palette.panelFill, normalTheme.C.ink);
console.log('Menu kit API, narrow/framing/scrolling, 4 themes + 9 variants, tokens, GLSL source contracts, synthetic live-reskin/motion/disposal and normal Aqua bindings passed (source-only; no engine/pixel/golden proof).');
