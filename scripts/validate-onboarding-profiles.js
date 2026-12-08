// @ts-check
// Source contracts only: real browser/art/Quest review belongs to the integrator.
import assert from 'node:assert/strict';
import { bindMenuTheme } from '../src/menu-kit/theme-bindings.js';
import { SIZE_PROFILES, menuLayout, strokeWidth, DRAW_CONTEXT, PANEL_FRAME_OUTSET } from '../src/menu-kit/metrics.js';
import { onboardingGeometry, buildOnboarding, calibrationPanel, onboardingChoice, readyPanel } from '../src/menu-kit/onboarding-shell.js';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { CALIBRATION_PATHS, CALIBRATION_SVG, drawCalibrationArt, CALIBRATION_ICON_PATHS, CALIBRATION_ICON_SVG, drawCalibrationIcon } from '../src/menu-kit/calibration-art.js';
import { calibrateIcon } from '../src/menu-kit/bars.js';
import { glyph } from '../src/menu-kit/kit.js';

for (const [name, source, sha] of [
  ['tpose-icon.svg', CALIBRATION_SVG, '70de36573fdea77d0905fc1638489860d8e8f9d1ca51b15b3fc92c3c59606758'],
  ['calibration-icon.svg', CALIBRATION_ICON_SVG, 'a41d359d6e0e129645621d51530293c6e81d59efc34d92d75db18d947e65f73b'],
]) {
  const raw = readFileSync(new URL(`../src/menu-kit/assets/${name}`, import.meta.url));
  assert.equal(createHash('sha256').update(raw).digest('hex'), sha, 'Supplied raw SVG bytes stay unchanged');
  assert.equal(source, raw.toString('utf8'), 'Public SVG source is byte-identical to the supplied asset');
}

bindMenuTheme({ C: { ink: '#0B4566', cloud: '#F6F9FC', lagoon: '#29A8B5', sun: '#FFD978' }, FONT: 'Test',
  VS: 'vertex', FS_TEX: 'texture', FS_GLASS_TINT: 'glass', sphereMesh() {}, torusMesh() {}, roundedBox() {} });
const previousPath = globalThis.Path2D;
globalThis.Path2D = class { constructor(d) { this.d = d; } };
try {
  // Record the synchronous production canvas calls, including exact source transforms.
  const calls = [], stack = [];
  const ink = { fillStyle: '#123456', strokeStyle: '#654321', lineWidth: 17, lineCap: 'butt', lineJoin: 'bevel' };
  const paint = {
    ...ink,
    save() { stack.push(Object.fromEntries(Object.keys(ink).map(key => [key, this[key]]))); calls.push(['save']); },
    restore() { Object.assign(this, stack.pop()); calls.push(['restore']); },
    translate(...args) { calls.push(['translate', ...args]); },
    scale(...args) { calls.push(['scale', ...args]); },
    beginPath() { calls.push(['beginPath']); },
    arc(...args) { calls.push(['arc', ...args]); },
    fill(path) { calls.push(['fill', path?.d, this.fillStyle]); },
    stroke(path) { calls.push(['stroke', path.d, this.strokeStyle, this.lineWidth, this.lineCap, this.lineJoin]); },
  };
  drawCalibrationArt(paint, 10, 20, 902, '#abcdef');
  assert.deepEqual(calls, [
    ['save'], ['translate', 71, 20], ['scale', 1, 1], ['translate', -20, -15],
    ['beginPath'], ['arc', 410, 128, 113, 0, Math.PI * 2],
    ['fill', undefined, '#abcdef'], ['fill', CALIBRATION_PATHS[0], '#abcdef'], ['restore'],
  ], 'First paint retains the exact T-pose circle/path/group transform and aspect-preserving viewBox fit');
  assert.deepEqual(Object.fromEntries(Object.keys(ink).map(key => [key, paint[key]])), ink);
  calls.length = 0;
  drawCalibrationIcon(paint, 10, 20, 256);
  const expectedIcon = [
    ['save'], ['translate', 10, 20], ['scale', 1, 1],
    ['stroke', CALIBRATION_ICON_PATHS[0], ink.fillStyle, 9, 'round', 'round'],
    ['translate', 47, 34], ['scale', .1975, .1975],
    ['beginPath'], ['arc', 410, 128, 113, 0, Math.PI * 2],
    ['fill', undefined, ink.fillStyle], ['fill', CALIBRATION_ICON_PATHS[1], ink.fillStyle], ['restore'],
  ];
  assert.deepEqual(calls, expectedIcon, 'Bracket stroke, distinct figure path and nested transforms match the supplied SVG on first paint');
  assert.deepEqual(Object.fromEntries(Object.keys(ink).map(key => [key, paint[key]])), ink);
  assert.equal(stack.length, 0, 'Both painters balance caller canvas state');
  calls.length = 0;
  calibrateIcon(paint, 138, 148, ink.fillStyle, 256);
  assert.deepEqual(calls, expectedIcon, 'Bar icon routes to the bracketed SVG at its existing centred placement');
  calls.length = 0;
  glyph(paint, 'calibrate', 138, 148, 128, ink.fillStyle);
  assert.deepEqual(calls.slice(1, -1), expectedIcon, 'Calibrate glyph routes to the bracketed SVG at its existing centred placement');
  const previousDrawContext = DRAW_CONTEXT.current;
  try {
    for (const metrics of Object.values(SIZE_PROFILES)) {
      DRAW_CONTEXT.current = { metrics };
      for (const size of [20, 32, 48, 256]) {
        calls.length = 0;
        drawCalibrationIcon(paint, 0, 0, size);
        const bracket = calls.find(call => call[0] === 'stroke');
        const effectiveWidth = bracket[3] * size / 256;
        assert.ok(Math.abs(effectiveWidth - Math.max(9 * size / 256, metrics.STROKE_MIN)) < 1e-10,
          `Small calibration icon ${size}px respects the ${metrics.STROKE_MIN}px profile floor without thinning larger authored strokes`);
        assert.deepEqual(Object.fromEntries(Object.keys(ink).map(key => [key, paint[key]])), ink);
      }
    }
  } finally { DRAW_CONTEXT.current = previousDrawContext; }
  for (const profile of ['mobile', 'desktop', 'vr']) {
    globalThis.innerWidth = profile === 'mobile' ? 390 : 1440;
    globalThis.innerHeight = profile === 'mobile' ? 844 : 900;
    const menu = { xr: { active: profile === 'vr' }, hands: { targets: [] } };
    const metrics = SIZE_PROFILES[profile.toUpperCase()];
    const layout = menuLayout(menu, { profile });
    const geo = onboardingGeometry(menu, { profile });
    assert.deepEqual(geo.centre, layout.centre);
    assert.equal(geo.trackerY - geo.headerH / 2 - geo.top, 24);
    assert.equal(geo.bottom - (geo.navY + geo.footerH / 2), 24);
    assert.equal(geo.panelH, geo.centre.bottom - geo.centre.top);
    assert.equal(geo.panelY, geo.centre.y);
    assert.equal(geo.trackerY + geo.headerH / 2 + geo.gap + 2 * PANEL_FRAME_OUTSET, geo.centre.top);
    const fonts = [], strokes = [], paths = [], parts = [];
    const context = new Proxy({
      measureText(value) { return { width: value.length * 8 }; },
      fillText(value) { fonts.push({ value, font: this.font }); },
      stroke() { if (String(this.partName).startsWith('ob-step-') || this.partName === 'ob-tracker') strokes.push(this.lineWidth); },
      fill(path) { if (path) paths.push(path.d); },
    }, { get(target, key) { return key in target ? target[key] : () => {}; } });
    const kit = { menu, metrics, profile, layout,
      add(options) {
        const it = { ...options, id: options.name, alive: true, glassMats: [], redraw() { context.partName = options.name; options.draw?.(context, options.w, options.h, it); } };
        parts.push(it); it.redraw(); return it;
      } };
    const shell = buildOnboarding({ kit, menu }, { step: 'calibrate', canNext: true, onBack() {} });
    assert.equal(shell.back.y, layout.footerY);
    assert.equal(shell.next.y, layout.footerY);
    assert.equal(shell.back.x - shell.back.w / 2, layout.centre.left + 24, 'Back stays in the left footer slot');
    assert.equal(shell.next.x + shell.next.w / 2, layout.centre.right - 24, 'Next stays in the right footer slot');
    assert.ok(shell.next.x - shell.next.w / 2 - (shell.back.x + shell.back.w / 2) >= metrics.TARGET_GAP);
    assert.equal(shell.back.h, metrics.TARGET_MIN);
    assert.equal(shell.parts.filter(p => p.name?.startsWith('ob-step-')).length, 5);
    assert.ok(shell.parts.filter(p => p.name?.startsWith('ob-step-')).every(p => p.canvasScale === 3 && !p.onSelect));
    assert.ok(strokes.every(s => s >= strokeWidth(0, metrics)));
    assert.ok(fonts.some(f => f.value === 'Next' && f.font.includes(`${metrics.BODY}px`)));
    const single = buildOnboarding({ kit, menu }, { hideBack: true });
    assert.equal(single.back, null); assert.equal(single.next.x + single.next.w / 2, layout.centre.right - 24);
    const savedTimeout = globalThis.setTimeout;
    globalThis.setTimeout = () => 0; // Do not start the unrelated delayed celebration in this geometry check.
    try {
      let continues = 0;
      const ready = readyPanel({ kit }, { onContinue() { continues++; } });
      assert.equal(ready.continue.y, layout.footerY, 'Ready Continue belongs in the footer, not the selection panel');
      assert.equal(ready.continue.x + ready.continue.w / 2, layout.centre.right - 24);
      ready.continue.onSelect(); assert.equal(continues, 1);
    } finally { globalThis.setTimeout = savedTimeout; }
    onboardingChoice(kit, 'choice', 800, 500, 200, 200, { label: 'Choice', sub: 'Detail', selected: true });
    assert.ok(fonts.some(f => f.value === 'Choice' && f.font.includes(`${metrics.H3}px`)));
    assert.ok(fonts.some(f => f.value === 'Detail' && f.font.includes(`${metrics.TEXT_MIN}px`)));
    const originalInterval = globalThis.setInterval, originalClear = globalThis.clearInterval, originalPerformance = globalThis.performance;
    let now = 0, lockCount = 0, completed = 0, redraws = 0;
    const animations = new Map(); let id = 0;
    globalThis.performance = { now: () => now };
    globalThis.setInterval = fn => { animations.set(++id, fn); return id; };
    globalThis.clearInterval = key => animations.delete(key);
    try {
      const calibration = calibrationPanel({ kit, state: { input: profile === 'vr' ? 'vr' : 'webcam' } }, {
        onLock() { lockCount++; }, onCelebrated() { completed++; },
      });
      assert.equal(calibration.ring.name, 'tpose-ring');
      assert.deepEqual([calibration.ring.w, calibration.ring.h], [340, 340]);
      assert.equal(calibration.ring.y, layout.centre.y + 25);
      assert.ok(!calibration.ring.onSelect, 'Calibration must not add an input target');
      assert.deepEqual(paths.slice(-CALIBRATION_PATHS.length), [...CALIBRATION_PATHS], 'First draw uses canonical filled SVG contours synchronously');
      assert.ok(fonts.some(f => f.value === 'Hold a T-pose'), 'Default caption remains visible');
      const drawRing = calibration.ring.redraw;
      calibration.ring.redraw = () => { redraws++; drawRing(); };
      calibration.setProgress(2); calibration.setProgress(1);
      assert.equal(redraws, 1); assert.equal(calibration.ring.progress, 1);
      assert.equal(lockCount, 0); assert.equal(animations.size, 0);
      calibration.setLocked(true); calibration.setLocked(true);
      assert.equal(lockCount, 1); assert.equal(animations.size, 1);
      assert.ok(fonts.some(f => f.value === 'Calibrated'), 'Default locked caption remains visible');
      now = 800; for (const fn of [...animations.values()]) fn();
      assert.equal(completed, 1); assert.equal(calibration.burst.hidden, true);
      calibration.setLocked(false); calibration.setLocked(true); calibration.setLocked(false);
      now += 800; for (const fn of [...animations.values()]) fn();
      assert.equal(completed, 1, 'Unlock suppresses stale completion');
      calibration.ring.removing = true; calibration.setLocked(true);
      assert.equal(lockCount, 2, 'Removal suppresses lock transitions');
      const captionStart = fonts.length, artStart = paths.length;
      let silentLocks = 0;
      const silent = calibrationPanel({ kit, state: { input: profile === 'vr' ? 'vr' : 'webcam' } }, {
        caption: false, onLock() { silentLocks++; },
      });
      silent.setProgress(0.5); silent.setLocked(true); silent.setLocked(true);
      assert.equal(silent.ring.progress, 0.5); assert.equal(silent.ring.done, true);
      assert.equal(silentLocks, 1, 'Caption suppression does not change lock transitions');
      assert.deepEqual([silent.ring.w, silent.ring.h, silent.ring.y], [340, 340, layout.centre.y + 25]);
      assert.ok(!silent.ring.onSelect, 'Caption suppression does not create a target');
      assert.deepEqual(paths.slice(artStart, artStart + CALIBRATION_PATHS.length), [...CALIBRATION_PATHS], 'Caption suppression preserves supplied artwork');
      assert.ok(fonts.slice(captionStart).every(f => f.value !== 'Hold a T-pose' && f.value !== 'Calibrated'), 'caption:false omits both idle and locked in-ring text');
      silent.setLocked(false);
      now += 800; for (const fn of [...animations.values()]) fn();
    } finally {
      globalThis.setInterval = originalInterval; globalThis.clearInterval = originalClear; globalThis.performance = originalPerformance;
    }
    // Minimal structural hosts without kit.metrics/layout use the same public fallback.
    const fallback = { ...kit, metrics: undefined, layout: undefined };
    assert.equal(buildOnboarding({ kit: fallback, menu }).geometry.panelH, geo.panelH);
    for (const d of CALIBRATION_PATHS) assert.ok(CALIBRATION_SVG.includes(`d="${d}"`));
    const before = paths.length; drawCalibrationArt(context, 0, 0, 32, '#fff');
    assert.deepEqual(paths.slice(before), [...CALIBRATION_PATHS]);
  }
} finally { if (previousPath === undefined) delete globalThis.Path2D; else globalThis.Path2D = previousPath; }
console.log('Onboarding profile geometry, strokes, synchronous canonical artwork and calibration lifecycle source checks passed (3 profiles).');
