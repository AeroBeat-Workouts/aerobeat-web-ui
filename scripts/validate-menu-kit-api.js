// @ts-check
// Package API regression tests only; not an engine, screenshot or calibration proof.
import assert from 'node:assert/strict';
import { compactScore } from '../src/menu-kit/score-format.js';
assert.deepEqual([999, 12500, 2244567, 1200000000].map(compactScore), ['999', '12.5k', '2.24M', '1.2B']);
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import * as api from '@aerobeat/web-ui/menu-kit';
import { createSettingsMultiplayerScreen, createAuthoringScreen, createComingSoonScreen, createHomeScreen, createLibraryScreen, createSearchScreen, createPreviewScreen, createSettingsScreen, createOptionsScreen, createAccountScreen, createAccountPrivacyScreen, createFriendsScreen, createSocialSettingsScreen, createAudioScreen, createAchievementsScreen, createSettingsAchievementsScreen, createThemeScreen, createThemeSwapScreen, createWeeklyGoalScreen, createCountryScreen, createBirthdayScreen, createBirthdayHelloScreen, createHandleScreen, createAvatarScreen, createIconSelectorScreen, createSafetyScreen, createDataScreen, createPauseScreen, createResultsScreen, createPlayingScreen, createBetweenScreen, createCalibrationScreen, createWorkoutConfirmationScreen, createDevicePrivacyScreen, createAgeNoticeScreen, createParentEmailScreen, createParentConsentStatusScreen, createParentApprovedScreen, createChildOptionsScreen, createParentDashboardScreen, createFamilyScreen, createSetupScreen, createMusicRightsScreen, createCameraMenuControlsScreen, createCreateScreen, createRecordingsScreen, STATION_IDS, stationResults, stationPreviewModel } from '@aerobeat/web-ui/screens';
import { radioStations } from '../fixtures/radio-stations.js';
import { theme, themeTokens, onThemeChange } from '../src/menu-kit/themes.js';
import { FRAME, FACE, frameMode } from '../src/menu-kit/theme-materials.js';
import { CALIBRATION_PATHS } from '../src/menu-kit/calibration-art.js';
// Node's canvas recorder models the native Path2D call boundary, not its pixels.
const originalPath2D = globalThis.Path2D;
globalThis.Path2D = class { constructor(data) { this.data = data; } moveTo() {} lineTo() {} arc() {} arcTo() {} ellipse() {} rect() {} roundRect() {} closePath() {} bezierCurveTo() {} quadraticCurveTo() {} addPath() {} };

const expected = ['bindMenuTheme', 'setTheme', 'themeList', 'createKit', 'questKeyboard', 'createTextEntry', 'T', 'textFont', 'loadBrandFonts', 'rr', 'toggle', 'glyph', 'wrapLines',
  'makeCanvas', 'mat', 'sunPill', 'coverDisc', 'coverRect', 'crown', 'crownBadge',
  'setPalette', 'fillPanel', 'hoverTip', 'scrollFadeMask', 'scrollViewport', 'part', 'button', 'rowBackground',
  'chevron', 'header', 'bottom', 'buildHomeV2Bars', 'avatar', 'check', 'clipped', 'movingPart', 'scrollMotion', 'getScrollRegions',
  'attachScrollTicker', 'isNarrow', 'panelSwitcher', 'attachMenuFraming',
  'buildOnboarding', 'onboardingPanel',
  'onboardingChoice', 'onboardingButton', 'calibrationPanel', 'celebrationBurst', 'readyPanel',
  'drawCalibrationArt', 'drawCalibrationIcon', 'calibrateIcon', 'drawFullscreenIcon'];
for (const name of expected) assert.equal(typeof api[name], 'function', `Missing callable export ${name}`);
assert.equal(api.homeV2Chevron, api.chevron);
assert.equal(api.CALIBRATION_SVG, readFileSync(new URL('../src/menu-kit/assets/tpose-icon.svg', import.meta.url), 'utf8'));
assert.equal(api.CALIBRATION_ICON_SVG, readFileSync(new URL('../src/menu-kit/assets/calibration-icon.svg', import.meta.url), 'utf8'));
assert.ok(Object.isFrozen(api.CALIBRATION_PATHS) && Object.isFrozen(api.CALIBRATION_ICON_PATHS));
const fullscreenSVG = readFileSync(new URL('../src/menu-kit/assets/fullscreen-icon.svg', import.meta.url));
assert.equal(fullscreenSVG.length, 347);
assert.equal(createHash('sha256').update(fullscreenSVG).digest('hex'), 'df5bf9d04f3ed0212e54a8faa96652459d2f11629ba4b707227553f38fc2b8b3');
assert.equal(api.FULLSCREEN_ICON_SVG, fullscreenSVG.toString());
assert.deepEqual(api.FULLSCREEN_ICON_PATHS, ['M35 14 H50 V29', 'M14 35 V50 H29']);
assert.ok(Object.isFrozen(api.FULLSCREEN_ICON_PATHS));
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
assert.equal(pkg.exports['.'], './src/index.js');
assert.equal(pkg.exports['./menu-kit'], './src/menu-kit/index.js');
assert.equal(pkg.exports['./screens'], './src/screens/menu/index.js');
assert.equal(typeof createHomeScreen, 'function', 'Native Home is available through the public screens export');
assert.equal(typeof createLibraryScreen, 'function', 'Native Library is available through the same public screens export');
assert.deepEqual(Object.fromEntries(['TEXT_MIN', 'BODY', 'H3', 'H2', 'H1', 'TARGET_MIN', 'TARGET_HAND', 'TARGET_GAP']
  .map(name => [name, api[name]])), {
  TEXT_MIN: 18, BODY: 24, H3: 28, H2: 32, H1: 40, TARGET_MIN: 56, TARGET_HAND: 64, TARGET_GAP: 16,
}, 'Standalone defaults use DESKTOP, not the headset scale');
assert.deepEqual(api.SIZE_PROFILES, {
  MOBILE: { id: 'mobile', TEXT_MIN: 22, BODY: 28, H3: 28, H2: 34, H1: 44, TARGET_MIN: 75, TARGET_HAND: 80, TARGET_GAP: 16, STROKE_MIN: 2, ICON: 40 },
  DESKTOP: { id: 'desktop', TEXT_MIN: 18, BODY: 24, H3: 28, H2: 32, H1: 40, TARGET_MIN: 56, TARGET_HAND: 64, TARGET_GAP: 16, STROKE_MIN: 2, ICON: 36 },
  VR: { id: 'vr', TEXT_MIN: 25, BODY: 38, H3: 40, H2: 45, H1: 55, TARGET_MIN: 75, TARGET_HAND: 94, TARGET_GAP: 25, STROKE_MIN: 4, ICON: 48 },
});
assert.equal(Object.isFrozen(api.SIZE_PROFILES), true);
for (const profile of Object.values(api.SIZE_PROFILES)) {
  assert.equal(Object.isFrozen(profile), true);
  assert.equal(api.menuMetrics({}, profile.id), profile);
  assert.equal(api.strokeWidth(0, profile), profile.STROKE_MIN);
  const layout = api.menuLayout({}, { profile: profile.id });
  const vr = profile.id === 'vr';
  assert.equal(layout.inset, 24);
  assert.deepEqual([layout.headerH, layout.footerH], vr ? [176, 248] : [102, 124]);
  const headerEdge = layout.headerY + layout.headerH / 2;
  const footerEdge = layout.footerY - layout.footerH / 2;
  assert.equal(headerEdge - layout.top, 24 + 102, 'Header grows outward from its inner edge');
  assert.equal(layout.bottom - footerEdge, 24 + 124, 'Footer grows outward from its inner edge');
  assert.deepEqual(layout.homeCentre, vr ? layout.columns([360, 760, 360])[1] : layout.centre);
  assert.equal(layout.gap, profile.TARGET_GAP);
  const outset = api.PANEL_FRAME_OUTSET;
  assert.equal(outset, 12);
  assert.equal(layout.centre.top - outset - (headerEdge + outset), profile.TARGET_GAP,
    `${profile.id} header and centre native frame envelopes retain a visible profile gap`);
  assert.equal(footerEdge - outset - (layout.centre.bottom + outset), profile.TARGET_GAP,
    `${profile.id} centre and footer native frame envelopes retain the same visible gap`);
  assert.equal(layout.centre.h, layout.height - 2 * layout.inset - 102 - 124 - 2 * profile.TARGET_GAP - 4 * outset,
    `${profile.id} centre reserves actual panel rims and one visible gap beside each bar`);
  for (const widths of [[360, 760, 360], [470, 580, 470], [300, 300], [profile.id === 'mobile' ? 600 : 760]]) {
    const slots = layout.columns(widths);
    assert.equal(slots.length, widths.length);
    assert.ok(slots[0].left >= layout.left + layout.inset - 1e-9);
    assert.ok(slots.at(-1).right <= layout.right - layout.inset + 1e-9);
    assert.ok(Math.abs((slots[0].left + slots.at(-1).right) / 2 - 800) < 1e-9);
    for (let i = 0; i < slots.length; i++) {
      assert.equal(slots[i].y, layout.centre.y); assert.equal(slots[i].h, layout.centre.h);
      if (profile.id === 'vr') assert.equal(slots[i].w, widths[i] * 1.5, 'VR uniformly widens each current panel by 50%, without shrinking it back');
      else assert.ok(slots[i].w <= widths[i]);
      if (i) assert.ok(Math.abs(slots[i].left - outset - (slots[i - 1].right + outset) - layout.gap) < 1e-9,
        'Adjacent native frame outlines have the same design-pixel gap as the bars');
    }
  }
  assert.deepEqual(layout.columns(), [layout.centre], 'Default single slot preserves existing centre geometry');
  for (const widths of [[], [0], [-1], [NaN]]) assert.throws(() => layout.columns(widths), /Column/);
}
assert.equal(api.STROKE_MIN, 2);
assert.equal(api.strokeWidth(7, api.SIZE_PROFILES.VR), 7);
assert.throws(() => api.menuMetrics({}, 'unknown'), /Unknown/);
const vrLayout = api.menuLayout({}, { profile: 'vr' });
assert.deepEqual([vrLayout.width, vrLayout.height, vrLayout.centre.w, vrLayout.sideYawDegrees], [3600, 1500, 2340, 16]);
assert.equal(api.menuLayout({}, { profile: 'desktop', vrScale: { width: 2, height: 2 } }).width, 1600);
assert.equal(api.menuLayout({}, { profile: 'vr', vrScale: { width: 1, height: 1 } }).centre.w, 760);

// Analytic perspective of native slab bounding corners, not a GPU renderer.
// Rounded slabs lie inside these boxes; include both 12px rim and depth extents.
function projectedSlabY(y, w, h, yaw, q) {
  const values = [], a = yaw * Math.PI / 180, rim = api.PANEL_FRAME_OUTSET;
  for (const x of [-w / 2 - rim, w / 2 + rim]) {
    for (const dy of [-h / 2 - rim, h / 2 + rim]) {
      for (const z of [-rim, rim]) {
        const depth = 1 - q * (-x * Math.sin(a) + z * Math.cos(a));
        values.push(500 + (y + dy - 500) / depth);
      }
    }
  }
  return { top: Math.min(...values), bottom: Math.max(...values) };
}
for (const vrScale of [{ width: 1.5 }, { width: 1, height: 1, sideYawDegrees: 8 },
  { width: 1.8, height: 1.6, sideYawDegrees: 24 }, { width: 1.5, height: 2, sideYawDegrees: -16 }]) {
  for (const q of [.0005, .001, .0012]) {
    const options = { profile: 'vr', vrScale }, nominal = api.menuLayout({}, options);
    const layout = api.menuLayout({}, { ...options, projection: { pxPerDepth: q } });
    const header = projectedSlabY(layout.headerY, 760, layout.headerH, 0, q);
    const footer = projectedSlabY(layout.footerY, 760, layout.footerH, 0, q);
    // Full centre width is the conservative maximum. Smaller/shorter panels
    // may sit at either centre boundary, and either side may yaw toward the eye.
    for (const w of [300, layout.centre.w / 2, layout.centre.w]) {
      for (const h of [layout.centre.h / 2, layout.centre.h]) {
        for (const y of [layout.centre.top + h / 2, layout.centre.bottom - h / 2]) {
          for (const yaw of [layout.sideYawDegrees, -layout.sideYawDegrees]) {
            const panel = projectedSlabY(y, w, h, yaw, q);
            assert.ok(panel.top - header.bottom >= layout.gap - 1e-9, 'Yawed native frame clears header by the profile gap');
            assert.ok(footer.top - panel.bottom >= layout.gap - 1e-9, 'Yawed native frame clears footer by the profile gap');
          }
        }
      }
    }
    assert.ok(layout.centre.h < nominal.centre.h, 'Reserve comes from centre reflow, not mesh scaling');
    assert.equal(layout.metrics, api.SIZE_PROFILES.VR, 'All profile fonts, targets and gaps remain unchanged');
    for (const key of ['width', 'height', 'headerY', 'headerH', 'footerY', 'footerH', 'inset', 'gap']) assert.equal(layout[key], nominal[key]);
    assert.equal(layout.centre.w, nominal.centre.w);
  }
}
// Wider default: test the actual hinged columns, not a yawed full-width center.
for (const q of [.0005, .001, .0012]) {
  const L = api.menuLayout({}, { profile: 'vr', projection: { pxPerDepth: q } });
  const header = projectedSlabY(L.headerY, L.centre.w, L.headerH, 0, q);
  const footer = projectedSlabY(L.footerY, L.centre.w, L.footerH, 0, q);
  for (const widths of [[420, 620, 420], [470, 580, 470], [530, 460, 530], [360, 760, 360], [450, 600, 450]]) {
    const slots = L.columns(widths);
    assert.deepEqual(slots.map(s => s.w), widths.map(w => w * 1.5));
    const bounds = slots.map(s => {
      const yaw = Math.abs(s.x - 800) <= 1e-9 ? 0 : Math.sign(800 - s.x) * L.sideYawDegrees;
      const a = yaw * Math.PI / 180, hinge = yaw ? Math.sign(800 - s.x) * s.w / 2 : 0;
      const xs = [], ys = [], rim = api.PANEL_FRAME_OUTSET;
      for (const x of [-s.w / 2 - rim, s.w / 2 + rim]) for (const y of [-s.h / 2 - rim, s.h / 2 + rim]) for (const z of [-rim, rim]) {
        const depth = 1 - q * (-(x - hinge) * Math.sin(a) + z * Math.cos(a));
        assert.ok(depth > 0, 'Actual hinged slab stays ahead of the eye plane');
        xs.push(800 + (s.x - 800 + hinge + (x - hinge) * Math.cos(a) + z * Math.sin(a)) / depth);
        ys.push(500 + (s.y - 500 + y) / depth);
      }
      return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
    });
    for (const b of bounds) {
      assert.ok(b.top - header.bottom >= L.gap - 1e-9, 'Actual hinged column retains the25px header gap');
      assert.ok(footer.top - b.bottom >= L.gap - 1e-9, 'Actual hinged column retains the25px footer gap');
    }
    for (let i = 1; i < bounds.length; i++) assert.ok(bounds[i].left - bounds[i - 1].right >= L.gap - 1e-9,
      'Actual hinged native column rims retain the25px horizontal gap');
  }
}
for (const profile of ['mobile', 'desktop', 'vr']) {
  const options = { profile, vrScale: { sideYawDegrees: 0 } };
  const { columns: projectedColumns, ...projected } = api.menuLayout({}, { ...options, projection: { pxPerDepth: .001 } });
  const { columns, ...nominal } = api.menuLayout({}, options);
  assert.deepEqual(projected, nominal, 'Flat and zero-yaw layout data remain equivalent to nominal bounds');
  assert.deepEqual(projectedColumns([470, 580, 470]), columns([470, 580, 470]), 'Zero-yaw column geometry remains equivalent');
}
for (const profile of ['mobile', 'desktop']) {
  const options = { profile, vrScale: { width: 2, height: 2, sideYawDegrees: 24 } };
  const { columns: projectedColumns, ...projected } = api.menuLayout({}, { ...options, projection: { pxPerDepth: .001 } });
  const { columns, ...flat } = api.menuLayout({}, options);
  assert.deepEqual(projected, flat, 'VR yaw/scale and projection never change flat layout data');
  assert.deepEqual(projectedColumns([300, 700, 300]), columns([300, 700, 300]), 'Flat column geometry is projection independent');
}
const nominalSide = projectedSlabY(vrLayout.centre.y, vrLayout.centre.w, vrLayout.centre.h, vrLayout.sideYawDegrees, .001);
const nominalHeader = projectedSlabY(vrLayout.headerY, 760, vrLayout.headerH, 0, .001);
assert.ok(nominalSide.top - nominalHeader.bottom < vrLayout.gap, 'Nominal bounds alone reproduce the yawed-envelope clearance defect');
for (const pxPerDepth of [0, -1, NaN, Infinity]) assert.throws(() => api.menuLayout({}, { profile: 'vr', projection: { pxPerDepth } }), /projection scale/);
assert.throws(() => api.menuLayout({}, { profile: 'vr', projection: { pxPerDepth: .01 } }), /eye plane/);
assert.throws(() => api.menuLayout({}, { profile: 'vr', vrScale: { sideYawDegrees: NaN } }), /yaw/);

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
  headerY: 75, headerH: 102, sectionY: 218, sectionH: 104, panelY: 549, panelH: 526,
  top: 286, bottom: 812, footerY: 914, footerH: 124 });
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

//34: public text audit uses drawn glyph metrics, without hiding real overflow.
{
  const previousBox = api.TEXT_BOX.current, previousOverflow = globalThis.__mlOverflow;
  const probe = (name, { size = 32, x = 0, y = 23, w = 310, h = 42.24, max = 9999,
    metrics = { actualBoundingBoxAscent: 23, actualBoundingBoxDescent: 7 } } = {}, expected = 0, cut = false) => {
    const paint = { ...canvas, measureText(value) { return { ...canvas.measureText(value), ...metrics }; } };
    api.TEXT_BOX.current = { name, w, h };
    globalThis.__mlOverflow = [];
    api.T(paint, 'Catalog', x, y, { size, max });
    assert.equal(globalThis.__mlOverflow.length, expected, `${name}: actual glyph bounds and unchanged audit guards`);
    if (expected) assert.equal(globalThis.__mlOverflow[0].cut, cut);
  };
  try {
    probe('34 desktop measured-ascent aligned');
    probe('34 mobile measured-ascent aligned', { size: 22, y: 15, h: 53.5, metrics: { actualBoundingBoxAscent: 15, actualBoundingBoxDescent: 0 } });
    probe('34 exact top tolerance', { y: 22.5 });
    probe('34 real top overflow', { y: 22.49 }, 1);
    probe('34 exact bottom tolerance', { h: 29.5 });
    probe('34 real bottom overflow', { h: 29.49 }, 1);
    probe('34 missing metrics retain fallback', { metrics: { actualBoundingBoxAscent: undefined, actualBoundingBoxDescent: undefined } }, 1);
    probe('34 nonfinite metrics retain fallback', { metrics: { actualBoundingBoxAscent: Infinity, actualBoundingBoxDescent: NaN } }, 1);
    probe('34 missing ascent retains its fallback', { metrics: { actualBoundingBoxAscent: undefined, actualBoundingBoxDescent: 7 } }, 1);
    probe('34 missing descent retains its fallback', { h: 30, metrics: { actualBoundingBoxAscent: 23, actualBoundingBoxDescent: undefined } }, 1);
    probe('34 horizontal left still fails', { x: -1 }, 1);
    probe('34 horizontal right still fails', { x: 300 }, 1);
    probe('34 cut still fails', { max: 40 }, 1, true);
  } finally {
    api.TEXT_BOX.current = previousBox;
    if (previousOverflow === undefined) delete globalThis.__mlOverflow;
    else globalThis.__mlOverflow = previousOverflow;
  }
}

// Selected brand API and Canvas command contract, not real font/raster proof.
{
  const brand = await import('@aerobeat/web-ui/brand');
  assert.equal(brand.BRAND_TYPOGRAPHY, api.BRAND_TYPOGRAPHY);
  assert.equal(brand.BRAND_PROVIDER_LOGO_URL, api.BRAND_PROVIDER_LOGO_URL);
  assert.match(readFileSync(new URL(brand.BRAND_PROVIDER_LOGO_URL), 'utf8'), /<rect x="0" y="0" width="256" height="256" rx="48" fill="#0B4566"\/>/, 'Shared AeroBeat provider backing retains existing dark ink (C.ink), not an inverted tan');
  assert.ok(Object.isFrozen(brand.BRAND_TYPOGRAPHY));
  for (const role of Object.values(brand.BRAND_TYPOGRAPHY)) assert.ok(Object.isFrozen(role));
  assert.equal(api.textFont({ size: 38, role: 'title' }), '400 38px "AeroBeat Michroma"');
  assert.equal(api.textFont({ size: 38, role: 'mode' }), 'italic 600 38px "AeroBeat Exo 2"');
  assert.equal(api.textFont({ size: 25, role: 'subtitle' }), `400 25px ${api.FONT}`);
  assert.throws(() => api.textFont({ size: 38, role: 'body' }), /Unknown brand/);
  api.T(canvas, 'FLOW', 0, 50, { role: 'mode' });
  assert.equal(canvas.font, api.textFont({ size: api.BODY, role: 'mode' }));
  api.fitText(canvas, 'BOXING', 0, 50, { role: 'mode', size: 38, max: 100 });
  assert.equal(canvas.font, api.textFont({ size: 38, role: 'mode' }));
  api.wrapLines(canvas, 'Subtitle copy', 140, { role: 'subtitle' });
  assert.equal(canvas.font, api.textFont({ size: api.BODY, role: 'subtitle' }));
  const transforms = [], translations = [];
  const titleCanvas = { ...canvas, translate(...values) { translations.push(values); },
    transform(...values) { transforms.push(values); } };
  let bounds;
  api.T(titleCanvas, 'AEROBEAT', 100, 60, { size: 40, role: 'title', onBounds: value => { bounds = value; } });
  assert.deepEqual(translations, [[100, 60]]);
  assert.deepEqual(transforms, [[1, 0, Math.tan(-12 * Math.PI / 180), 1, 0, 0]]);
  assert.deepEqual(painted.at(-1), ['AEROBEAT', 0, 0]);
  assert.ok(bounds.left < 100 && bounds.right > 180, 'Explicit baseline shear is included in reported glyph bounds');
  assert.equal(titleCanvas.font, '400 40px "AeroBeat Michroma"', 'No synthetic italic face');
  api.T(canvas, 'Ordinary UI', 0, 50);
  assert.equal(canvas.font, `700 ${api.BODY}px Unit Test Font`);
  assert.equal(api.FONT, 'Unit Test Font');
  const loaded = [], registered = new Set();
  class FakeFontFace {
    constructor(family, source, descriptors) { Object.assign(this, { family, source, descriptors }); }
    async load() { loaded.push(this); return this; }
  }
  const doc = { fonts: { add(face) { registered.add(face); } }, defaultView: { FontFace: FakeFontFace } };
  const first = brand.loadBrandFonts(doc), concurrent = brand.loadBrandFonts(doc);
  assert.equal(first, concurrent);
  await first;
  assert.equal(brand.loadBrandFonts(doc), first);
  assert.equal(loaded.length, 2); assert.equal(registered.size, 2);
  assert.deepEqual(loaded.map(face => [face.family, face.descriptors.style, face.descriptors.weight]), [
    ['AeroBeat Michroma', 'normal', '400'], ['AeroBeat Exo 2', 'italic', '100 900']]);
  assert.ok(loaded.every(face => face.source.startsWith('url("file:')));
  await assert.rejects(brand.loadBrandFonts({}), /Brand fonts require/);
  assert.equal(new URL(brand.BRAND_LOGO_URL).pathname.endsWith('/src/brand/01-wrist-trace.svg'), true);
}

// Public canvas viewport/fade commands, not rendered-pixel proof.
{
  const viewport = { x: 40, y: 60, w: 100, h: 100 };
  function record(options, draw) {
    const rects = [], moves = [], stops = []; let stack = 0;
    const g = { save() { stack++; }, restore() { stack--; }, beginPath() {}, clip() {}, fillRect() {},
      rect(...args) { rects.push(args); }, translate(...args) { moves.push(args); },
      createLinearGradient() { return { addColorStop(...args) { stops.push(args); } }; } };
    let state;
    try { state = api.scrollViewport(g, 400, 400, viewport, { contentSize: 300, peek: 20, ...options }, draw); }
    finally { assert.equal(stack, 0, 'Viewport restores the canvas even when a painter throws'); }
    assert.deepEqual(state.inputViewport, viewport, 'Decorative peek never expands native input bounds');
    assert.deepEqual(viewport, { x: 40, y: 60, w: 100, h: 100 });
    return { state, rects, moves, stops };
  }
  const first = record({ offset: 0 });
  assert.deepEqual(first.rects[0], [40, 60, 100, 120]); assert.deepEqual(first.moves[0], [40, 60]);
  assert.deepEqual([first.state.limit, first.state.start, first.state.end], [200, false, true]);
  assert.equal(first.stops[0][1], '#000'); assert.equal(first.stops.at(-1)[1], 'rgba(0,0,0,0)');
  const middle = record({ offset: 80 });
  assert.deepEqual(middle.rects[0], [40, 40, 100, 140]); assert.deepEqual(middle.moves[0], [40, -20]);
  assert.ok(middle.state.start && middle.state.end);
  const last = record({ axis: 'x', offset: 999 });
  assert.equal(last.state.offset, 200); assert.deepEqual(last.rects[0], [20, 60, 120, 100]);
  assert.deepEqual(last.moves[0], [-160, 60]); assert.ok(last.state.start && !last.state.end);
  const short = record({ contentSize: 80, offset: -1 });
  assert.deepEqual([short.state.limit, short.state.offset, short.stops.length], [0, 0, 0]);
  assert.deepEqual(short.rects[0], [40, 60, 100, 100]);
  const near = record({ contentSize: 110 }); assert.equal(near.state.viewport.h, 110); assert.equal(near.stops.length, 0);
  const plain = record({ offset: 80, peek: 0, edge: 0 });
  assert.deepEqual(plain.rects[0], [40, 60, 100, 100]); assert.equal(plain.stops.length, 0);
  assert.throws(() => record({}, () => { throw new Error('painter'); }), /painter/);
}
const parts = [];
const menu = { xr: { active: false }, hands: { targets: [] }, app: { on() {}, off() {} },
  addTarget(name, entity, options) { const target = { name, entity, ...options }; this.hands.targets.push(target); return target; } };
const kit = { menu, add(options) {
  const part = { ...options, key: options.name, id: options.name, alive: true, glassMats: [], redraw() {},
    syncTargetDisabled() { if (this.target) this.target.disabled = Boolean(this.disabled || this.hidden || this.removing || !this.alive || this.nativeTargetMutes); } };
  parts.push(part); return part;
} };
const oldWidth = globalThis.innerWidth, oldHeight = globalThis.innerHeight, initialDocument = globalThis.document;
// Bar layout now measures labels through the normal canvas contract.
globalThis.document = { createElement() { return { getContext() { return canvas; } }; } };
kit.onDispose = () => () => {};
try {
  globalThis.innerWidth = 390; globalThis.innerHeight = 844;
  const tabSets = [
    ['v2', ['stats', 'workouts', 'community']],
    ['search', ['filters', 'results', 'detail']],
    ['preview', ['results', 'workout', 'playlist']],
  ];
  for (const [id, keys] of tabSets) {
    let chosen = null;
    const tabs = keys.map(key => ({ key, label: key }));
    const controls = api.panelSwitcher({ kit, menu }, { id, tabs, selected: keys[1], onSelect(key) { chosen = key; } });
    assert.equal(controls.length, 4);
    assert.deepEqual([controls[0].name, controls[0].x, controls[0].y, controls[0].w, controls[0].h], [`${id}-tabs-bg`, 800, api.menuLayout(menu).centre.top + 52, 600, 104]);
    assert.deepEqual(controls.slice(1).map(p => p.x), [616, 800, 984]);
    assert.equal(controls[1].noMat, true); assert.equal(controls[1].w, 184 - api.SIZE_PROFILES.MOBILE.TARGET_GAP);
    assert.ok(controls.slice(1).every(part => part.w >= api.SIZE_PROFILES.MOBILE.TARGET_MIN && part.h >= api.SIZE_PROFILES.MOBILE.TARGET_MIN && part.depth === controls[0].depth), 'Mobile tabs meet their profile target minimum and owning panel depth');
    assert.equal(controls[2].switcherTab, keys[1]);
    controls[3].onSelect(); assert.equal(chosen, keys[2]);
    controls[1].draw(canvas, controls[1].w, controls[1].h);
    assert.equal(canvas.font, `700 ${api.SIZE_PROFILES.MOBILE.TEXT_MIN}px Unit Test Font`, 'Switcher default font uses its mobile profile');
    const bodyTabs = api.panelSwitcher({ kit, menu }, { id, tabs, labelSize: api.BODY });
    bodyTabs[1].draw(canvas, bodyTabs[1].w, bodyTabs[1].h);
    assert.equal(canvas.font, `700 ${api.BODY}px Unit Test Font`, 'Public switcher labelSize reaches its actual paint');
    assert.equal(api.panelSwitcher({ kit, menu }, { id, tabs: tabs.slice(0, 1), selected: keys[0] }).length, 0);
  }
  for (const [width, height, narrow] of [[390, 844, true], [560, 1000, true], [599, 1000, true],
    [600, 1000, true], [601, 1000, true], [768, 1024, true], [800, 900, true], [900, 900, false], [1024, 768, false],
    [412, 810, true], [320, 568, true], [900, 1400, true], [810, 412, false], [850, 390, false], [1600, 1000, false],
    [844, 390, false], [568, 320, false], [899, 900, true], [901, 900, false], [1280, 800, false], [1600, 900, false],
    [1066, 667, false], [1067, 667, false], [1067, 666, false], [1200, 1200, false], [1200, 1201, true],
    [1199, 2000, true], [1200, 2000, true], [1800, 600, false], [1800, 667, false]]) {
    globalThis.innerWidth = width; globalThis.innerHeight = height;
    assert.equal(api.isNarrow(menu), narrow, `Composition for ${width}x${height}`);
    assert.equal(api.menuMetrics(menu).id, narrow ? 'mobile' : 'desktop');
    assert.equal(Boolean(api.menuMetrics(menu).phonePortrait), narrow);
    assert.equal(api.menuMetrics(menu, 'mobile').id, 'mobile', 'Explicit phone profile still wins on tablets');
    if (width === 768 || width === 800) {
      assert.equal(api.menuLayout(menu).width, 648, 'Portrait tablets use the existing mobile frame');
      assert.ok(api.menuLayout(menu).centre.h < 1000, 'Mobile tablet composition removes the mostly empty desktop-height band');
      menu.xr.active = true;
      assert.equal(api.menuMetrics(menu).id, 'vr', 'XR overrides tablet aspect');
      menu.xr.active = false;
    }
    assert.equal(api.panelSwitcher({ kit, menu }, { id: 'breakpoint', tabs: [{ key: 'one', label: 'One' }, { key: 'two', label: 'Two' }] }).length,
      narrow ? 3 : 0, 'Switcher follows the shared breakpoint');
    const geometry = api.onboardingGeometry(menu);
    assert.deepEqual([geometry.narrow, geometry.w], [narrow, narrow ? 600 : 760], 'Onboarding follows the shared breakpoint');
    const sharedBars = api.buildHomeV2Bars({ kit, menu });
    assert.equal(sharedBars.find(part => part.name === 'v2-nav-bg').w, narrow ? 600 : 760, 'Bars follow the shared breakpoint');
  }
  for (const [width, height] of [[768, 1024], [900, 901], [800, 900], [900, 1280]]) {
    globalThis.innerWidth = width; globalThis.innerHeight = height;
    const layout = api.menuLayout(menu), ready = api.readyPanel({ kit });
    assert.equal(layout.height, 1000, `${width}x${height}: mobile retains its minimum frame height`);
    assert.equal(layout.centre.h, 646, 'Existing mobile baseline leaves valid content space');
    for (const item of [ready.badge, ready.burst]) {
      assert.ok(item.x - item.w / 2 >= layout.centre.left && item.x + item.w / 2 <= layout.centre.right);
      assert.ok(item.y - item.h / 2 >= layout.centre.top && item.y + item.h / 2 <= layout.centre.bottom, 'Actual ready content fits the centre');
    }
    assert.ok(ready.continue.y - ready.continue.h / 2 >= layout.footerY - layout.footerH / 2);
    assert.ok(ready.continue.y + ready.continue.h / 2 <= layout.footerY + layout.footerH / 2);
    ready.burst.alive = false; // Do not start the delayed celebration after this fixture ends.
  }
  globalThis.innerWidth = 1200; globalThis.innerHeight = 1200;
  assert.equal(api.isNarrow(menu), false, 'Square viewports use desktop');
  assert.equal(api.menuLayout(menu, { viewport: { width: 768, height: 1024 } }).profile, 'mobile', 'Pure layout selects from its supplied viewport, not browser globals');
  assert.equal(api.menuLayout(menu, { profile: 'desktop', viewport: { width: 768, height: 1024 } }).profile, 'desktop', 'Explicit profiles still override automatic selection');
  assert.equal(api.menuLayout({ xr: { active: true } }, { viewport: { width: 768, height: 1024 } }).profile, 'vr', 'XR retains VR on small viewports');
  assert.equal(api.panelSwitcher({ kit, menu }, { id: 'wide', tabs: tabSets[0][1].map(key => ({ key, label: key })) }).length, 0);
  globalThis.innerWidth = 390; globalThis.innerHeight = 844;
  menu.xr.active = true;
  assert.equal(api.panelSwitcher({ kit, menu }, { id: 'xr', tabs: tabSets[0][1].map(key => ({ key, label: key })) }).length, 0);
  menu.xr.active = false;
  const mobileGeometry = api.onboardingGeometry(menu), mobileLayout = api.menuLayout(menu);
  assert.deepEqual([mobileGeometry.narrow, mobileGeometry.w, mobileGeometry.trackerY, mobileGeometry.panelY, mobileGeometry.panelH, mobileGeometry.navY],
    [true, 600, mobileLayout.headerY, mobileLayout.centre.y, mobileLayout.centre.h, mobileLayout.footerY], 'Onboarding uses the complete common centre without content tabs');
  assert.equal(mobileLayout.width, 648);
  assert.equal(mobileLayout.height, 648 * 844 / 390, 'Portrait layout follows the actual viewport aspect');
  let navigation = null;
  const bars = api.buildHomeV2Bars({ kit, menu }, { account: { label: 'Athlete' },
    items: [{ key: 'one', label: 'One', icon: 'home' }, { key: 'two', label: 'Two', icon: 'search' }],
    selected: 'one', onSelect(key) { navigation = key; } });
  assert.equal(bars.find(p => p.name === 'v2-header-bg').w, 600);
  assert.equal(bars.find(p => p.name === 'v2-nav-bg').y, mobileLayout.footerY);
  bars.find(p => p.name === 'v2-nav-two').onSelect();
  assert.equal(navigation, 'two');
  for (const narrow of [false, true]) {
    const items = Array.from({ length: 5 }, (_, i) => ({ key: `gap-${i}`, label: `Tab ${i}` }));
    let selected;
    globalThis.innerWidth = narrow ? 390 : 1440; globalThis.innerHeight = narrow ? 844 : 900;
    const m = api.menuMetrics(menu);
    const footer = api.bottom({ kit }, narrow, { items, onSelect(key) { selected = key; } });
    const [background, ...targets] = footer;
    assert.deepEqual([background.x, background.w, background.h, background.y], [800, narrow ? 600 : 760, 124, api.menuLayout(menu).footerY]);
    for (const [i, target] of targets.entries()) {
      assert.ok(target.w >= m.TARGET_MIN && target.h >= m.TARGET_MIN, 'Nav targets retain their profile minimum');
      assert.equal(target.y, background.y, 'Nav target is vertically centred');
      assert.ok(target.x - target.w / 2 >= background.x - background.w / 2);
      assert.ok(target.x + target.w / 2 <= background.x + background.w / 2);
      if (i) assert.ok(Math.abs(target.x - target.w / 2 - (targets[i - 1].x + targets[i - 1].w / 2) - m.TARGET_GAP) < 1e-9,
        `${narrow ? 'Narrow' : 'Wide'} footer uses the profile target gap`);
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
    assert.deepEqual([calibration.ring.kind, calibration.ring.noMat, calibration.ring.name,
      calibration.ring.x, calibration.ring.y, calibration.ring.w, calibration.ring.h, calibration.ring.order, calibration.ring.canvasScale],
      ['plate', true, 'tpose-ring', 800, api.onboardingGeometry(menu).panelY + 25, 340, 340, 160, 3], 'Calibration retains its public key/footprint inside the common centre');
    let progressRedraws = 0;
    calibration.ring.redraw = () => progressRedraws++;
    calibration.setProgress(1.5); assert.equal(calibration.ring.progress, 1);
    calibration.setProgress(1); assert.equal(progressRedraws, 1, 'Unchanged progress does not repaint textures');
    calibration.setProgress(-.5); assert.equal(calibration.ring.progress, 0);
    calibration.setProgress(.4); assert.equal(calibration.ring.progress, .4);
    calibration.setProgress(NaN); assert.equal(calibration.ring.progress, 0);
    calibration.setProgress(Infinity); assert.equal(progressRedraws, 4);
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
  assert.equal(arrow.w, api.SIZE_PROFILES.VR.TARGET_MIN); assert.equal(arrow.h, api.SIZE_PROFILES.VR.TARGET_MIN); assert.equal(arrow.disabled, true);
} finally {
  if (oldWidth === undefined) delete globalThis.innerWidth; else globalThis.innerWidth = oldWidth;
  if (oldHeight === undefined) delete globalThis.innerHeight; else globalThis.innerHeight = oldHeight;
  if (initialDocument === undefined) delete globalThis.document; else globalThis.document = initialDocument;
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
  // One producer region/motion serves normalized wheel, either stick and drag.
  // The runtime integration is separately exercised by the actual host.
  const owner = { alive: true, show: 1, want: 1, hidden: false, depth: 1.7 };
  const regionMotions = new Set(), frame = { x: 10, y: 20, w: 200, h: 80 };
  const horizontal = api.scrollMotion(menu, 0, 3, () => {}, () => {}, regionMotions, owner,
    { axis: 'x', viewports: [frame], pixelsPerUnit: 100 });
  assert.ok(api.getScrollRegions(menu).includes(horizontal.region));
  assert.equal(horizontal.region.axis, 'x'); assert.equal(horizontal.region.depth, 1.7);
  assert.equal(horizontal.region.contains(20, 30), true); assert.equal(horizontal.region.contains(0, 30), false);
  assert.equal(horizontal.region.scrollBy(25), true); assert.equal(horizontal.target, .25);
  assert.equal(horizontal.value, 0, 'Input commits a target, never teleports painted content');
  motionNow += 16; horizontal.tick(motionNow);
  assert.ok(horizontal.value > 0 && horizontal.value < .25);
  assert.equal(horizontal.region.scrollBy(25), true); assert.equal(horizontal.target, .5, 'Repeated input retargets while busy');
  const travelling = horizontal.value;
  motionNow += 16; horizontal.tick(motionNow); assert.ok(horizontal.value > travelling && horizontal.value < .5);
  assert.equal(horizontal.region.scrollBy(10000), true); assert.equal(horizontal.target, 3);
  assert.equal(horizontal.region.scrollBy(1), false, 'Boundary false permits nested routing without over-scroll');
  assert.equal(horizontal.region.scrollBy(-10000), true); assert.equal(horizontal.target, 0, 'Reverse drag/stick clamps at start');
  for (let i = 0; i < 80 && horizontal.busy; i++) { motionNow += 16; horizontal.tick(motionNow); }
  assert.equal(horizontal.value, 0); assert.equal(horizontal.busy, false);
  frame.x = 400; assert.equal(horizontal.region.contains(20, 30), false); assert.equal(horizontal.region.contains(410, 30), true, 'Region uses live viewport geometry');
  const vertical = api.scrollMotion(menu, 0, 3, () => {}, () => {}, regionMotions, owner,
    { axis: 'y', viewports: () => [{ x: 0, y: 0, w: 600, h: 500 }], stops: [0, 50, 300, 360] });
  assert.equal(vertical.region.scrollBy(75), true); assert.ok(Math.abs(vertical.target - 1.1) < 1e-9, 'Unequal stops use the existing pixel interpolation');
  assert.equal(vertical.region.scrollBy(225), true); assert.ok(Math.abs(vertical.target - 2) < 1e-9);
  assert.equal(vertical.region.scrollBy(-275), true); assert.ok(Math.abs(vertical.target - .5) < 1e-9);
  assert.equal(api.getScrollRegions(menu)[0], horizontal.region, 'Smaller nested viewport routes first');
  owner.show = 0; assert.equal(api.getScrollRegions(menu).length, 0); assert.equal(horizontal.region.scrollBy(10), false);
  owner.show = 1; assert.equal(api.getScrollRegions(menu).length, 2);
  regionMotions.clear(); assert.equal(api.getScrollRegions(menu).length, 0, 'Existing screen cleanup retires registrations');
  assert.equal(vertical.region.scrollBy(10), false, 'A retained removed-region reference cannot scroll');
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
  assert.equal(fov, 2 * Math.atan(tanBase * 0.648 / (390 / 844)) * 180 / Math.PI);
  for (const [width, height] of [[768, 1024], [900, 901], [800, 900], [900, 1280]]) {
    globalThis.innerWidth = width; globalThis.innerHeight = height; cleanup.tick();
    const layout = api.menuLayout(framedMenu);
    const viewHeight = 1000 * Math.tan(fov * Math.PI / 360) / tanBase;
    assert.ok(viewHeight + 1e-8 >= layout.height, `${width}x${height}: actual framing FOV fits the mobile height`);
    assert.ok(viewHeight * width / height + 1e-8 >= layout.width, `${width}x${height}: actual framing FOV fits the mobile width`);
    assert.ok(layout.metrics.TEXT_MIN * height / viewHeight >= 12, 'Portrait tablets retain readable minimum text');
  }
  for (const [width, height] of [[1067, 667], [1200, 1200], [1100, 720], [1280, 800]]) {
    globalThis.innerWidth = height - 1; globalThis.innerHeight = height; cleanup.tick();
    globalThis.innerWidth = width; cleanup.tick();
    assert.equal(fov, 2 * Math.atan(tanBase * Math.max(1, 1.6 / (width / height))) * 180 / Math.PI, 'Leaving portrait restores desktop framing');
  }
  globalThis.innerWidth = 390; globalThis.innerHeight = 844; cleanup.tick();
  assert.equal(fov, 2 * Math.atan(tanBase * 0.648 / (390 / 844)) * 180 / Math.PI, 'Tall-phone framing is unchanged');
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
  // A phone keyboard resizes the page while its field has focus: keep the screen, then rebuild once after typing.
  {
    const savedDocument = globalThis.document, savedSet = globalThis.setTimeout, savedClear = globalThis.clearTimeout;
    const timers = new Map(); let next = 0, focused = { matches: selector => selector.includes('input') };
    const run = () => { const due = [...timers.values()]; timers.clear(); due.forEach(fn => fn()); };
    try {
      globalThis.setTimeout = fn => (timers.set(++next, fn), next); globalThis.clearTimeout = id => { timers.delete(id); };
      globalThis.document = { get activeElement() { return focused; } };
      const before = refreshes, resize = windowListeners.get('resize');
      resize(); resize(); run(); assert.equal(refreshes, before, 'Typing keeps the screen');
      focused = null; resize(); resize(); assert.equal(refreshes, before, 'The closing keyboard is still moving');
      run(); assert.equal(refreshes, before + 1, 'One rebuild after typing'); assert.equal(timers.size, 0);
      resize(); assert.equal(refreshes, before + 2, 'Ordinary resizes rebuild at once');
    } finally { globalThis.setTimeout = savedSet; globalThis.clearTimeout = savedClear;
      if (savedDocument === undefined) delete globalThis.document; else globalThis.document = savedDocument; }
  }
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
const worlds = api.themeWorlds([{ id: 'winter-holidays', previewImage: '/winter.webp' },
  { id: 'winter-holidays--peppermint', previewImage: '/style.webp' }]);
assert.deepEqual(worlds.map(row => row.id), baseIds, 'Settings lists only worlds, including for admins');
assert.equal(worlds[1].previewImage, '/winter.webp');
assert.equal(worlds[0].focusY, 0.78, 'Aqua thumbnail focuses on the sea');
for (const world of worlds) {
  assert.ok(world.description.trim(), `${world.id} needs a description`);
  assert.equal(world.gradient.length, 2);
}
assert.deepEqual(Object.fromEntries(worlds.map(row => [row.id, row.border])), {
  'frutiger-aqua': null, 'winter-holidays': 'christmas-lights',
  'new-years': 'gold-sparkle', 'frutiger-aero': 'white-lacquer',
}, 'The four selectable worlds use their approved panel frames without selecting a study');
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
  assert.equal(api.palette.highlightText, id === 'new-years' ? '#896100' : accent, 'Only the New Year’s highlight ink differs from decorative gold');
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
assert.match(FACE, /sd\(p,uFrameSize\*\.5-uInset,18\.-uInset\)>0\.\)discard/);
assert.match(FRAME, /sd\(vLocal\.xy,halfSize-10\.,8\.\)<0\.\)discard/);
assert.match(FRAME, /1\.-p\.y\/uFrameSize\.y/);
assert.match(FRAME, /bool sourceRim=sd\(vLocal\.xy,halfSize,18\.\)<=0\./);
assert.match(FRAME, /if\(uMode>\.5&&uMode<2\.5&&!sourceRim\)discard/, 'Seasonal modes replace rather than double the outer glass; source-only assertion, not pixel proof');
assert.match(FRAME, /if\(sourceRim\)\{/);
assert.equal((FRAME.match(/discard/g) ?? []).length, 3, 'Inner opening, seasonal-only outer coverage and alpha; other modes retain the padded slab');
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
// Reuse the renderer's installed engine math; this remains a non-rendering source fixture.
const previousPC = globalThis.pc;
const rendererRequire = createRequire(new URL('../../aerobeat-web-renderer/package.json', import.meta.url));
await import(pathToFileURL(rendererRequire.resolve('playcanvas')).href);
const mathPC = globalThis.pc;
if (previousPC === undefined) delete globalThis.pc; else globalThis.pc = previousPC;
class UnitVec3 extends mathPC.Vec3 {}
class UnitEntity {
  constructor(name) { this.name = name; this.children = []; this.destroyed = 0; this.node = new mathPC.GraphNode(name); }
  addChild(child) { this.children.push(child); child.parent = this; this.node.addChild(child.node); }
  setPosition(x, y, z) { this.position = typeof x === 'object' ? [x.x, x.y, x.z] : [x, y, z]; this.node.setPosition(x, y, z); }
  getPosition() { return this.node.getPosition(); }
  getWorldTransform() { return this.node.getWorldTransform(); }
  setRotation(rotation) { if (rotation) this.node.setRotation(rotation); }
  getRotation() { return this.node.getRotation(); }
  setLocalEulerAngles(...angles) { this.node.setLocalEulerAngles(...angles); }
  rotateLocal(...angles) { this.rotation = angles; this.node.rotateLocal(...angles); }
  setLocalPosition(...xyz) { this.localPosition = xyz; this.node.setLocalPosition(...xyz); }
  setLocalScale(...xyz) { this.scale = typeof xyz[0] === 'object' ? [xyz[0].x, xyz[0].y, xyz[0].z] : xyz; this.node.setLocalScale(...xyz); }
  getLocalScale() { return this.node.getLocalScale(); }
  destroy() {
    this.destroyed++;
    if (this.parent) {
      const index = this.parent.children.indexOf(this);
      if (index !== -1) this.parent.children.splice(index, 1);
      this.parent = null;
    }
    for (const child of this.children.slice()) child.destroy();
    this.node.destroy();
  }
}
class UnitMaterial {
  constructor(options) { this.options = options; this.params = new Map(); this.destroyed = 0; materials.push(this); }
  setParameter(key, value) { this.params.set(key, value); }
  update() {}
  destroy() { this.destroyed++; }
}
let nextUnitLayer = 1;
class UnitLayer {
  constructor(options = {}) { Object.assign(this, options); this.id = nextUnitLayer++; }
}
// Explicit engine-service adapters: production must not silently skip UI layering.
function unitLayerRuntime(runtime) {
  const worldLayer = new UnitLayer({ name: 'World' });
  const layers = { layerList: [worldLayer, worldLayer],
    insert(layer, index) { this.layerList.splice(index, 0, layer, layer); },
    remove(layer) { this.layerList = this.layerList.filter(value => value !== layer); } };
  const ctx = runtime.context, addRender = ctx.addRender;
  const camera = { projectionMatrix: new mathPC.Mat4().setPerspective(75, 1.6, .01, 100), viewMatrix: new mathPC.Mat4(), xrViews: null };
  Object.assign(ctx, { worldLayer, pc: mathPC, pxAt: depth => depth * .001,
    worldAt: (x, y, depth) => new UnitVec3((x - 800) * depth * .001, (500 - y) * depth * .001, -depth),
    camera: { getPosition: () => new UnitVec3(), camera: { layers: [worldLayer.id], camera } },
    addRender(entity, geometry, material, order, layer) {
      addRender.call(ctx, entity, geometry, material, order, layer);
      const half = geometry === ctx.quad ? [.5, .5, 0] : geometry.dimensions?.slice(0, 3) ?? [1, 1, 1];
      const local = new mathPC.BoundingBox(new UnitVec3(), new UnitVec3(...half));
      for (const instance of entity.render.meshInstances) Object.defineProperty(instance, 'aabb', { get() {
        const world = new mathPC.BoundingBox(); world.setFromTransformedAabb(local, entity.getWorldTransform()); return world;
      } });
    } });
  runtime.app.scene = { layers };
  return runtime;
}
const pc = { Entity: UnitEntity, Vec3: UnitVec3, Mat4: mathPC.Mat4, Quat: mathPC.Quat, ShaderMaterial: UnitMaterial, Layer: UnitLayer, SORTMODE_MANUAL: 1,
  Color: class { fromString(hex) {
    [this.r, this.g, this.b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255); return this;
  } }, BLEND_PREMULTIPLIED: 'premultiplied', CULLFACE_BACK: mathPC.CULLFACE_BACK, CULLFACE_NONE: mathPC.CULLFACE_NONE };
// Retain every recorder call; reuse equal primitive payloads within the native suite's heap budget.
const textDraws = [], shapeDraws = [], fontWrites = [], fontpayloadcache = new Map(), shapepayloadcache = new Map();
const g = { scale() {}, save() {}, restore() {}, beginPath() {}, roundRect() {}, clip() {}, rect() {},
  stroke() {}, fillRect() {}, clearRect() {}, translate() {}, rotate() {}, ellipse() {}, fill() {},
  drawImage(source) { assert.ok(!source?.coverTexture, 'GPU handles must never reach Canvas drawImage'); },
  arc(...args) { let payload = ['arc', ...args]; if (args.every(n => Number.isFinite(n) && !Object.is(n, -0))) { const key = JSON.stringify(payload), cached = shapepayloadcache.get(key); if (cached) payload = cached; else shapepayloadcache.set(key, payload); } shapeDraws.push(payload); },
  moveTo(...args) { let payload = ['moveTo', ...args]; if (args.every(n => Number.isFinite(n) && !Object.is(n, -0))) { const key = JSON.stringify(payload), cached = shapepayloadcache.get(key); if (cached) payload = cached; else shapepayloadcache.set(key, payload); } shapeDraws.push(payload); },
  lineTo(...args) { let payload = ['lineTo', ...args]; if (args.every(n => Number.isFinite(n) && !Object.is(n, -0))) { const key = JSON.stringify(payload), cached = shapepayloadcache.get(key); if (cached) payload = cached; else shapepayloadcache.set(key, payload); } shapeDraws.push(payload); },
  strokeRect(...args) { let payload = ['strokeRect', ...args]; if (args.every(n => Number.isFinite(n) && !Object.is(n, -0))) { const key = JSON.stringify(payload), cached = shapepayloadcache.get(key); if (cached) payload = cached; else shapepayloadcache.set(key, payload); } shapeDraws.push(payload); }, setLineDash() {}, quadraticCurveTo() {}, bezierCurveTo() {},
  closePath() {}, fillText(text) { textDraws.push([text, this.fillStyle]); }, measureText(text) { return { width: String(text).length * 8 }; },
  createConicGradient() { return { addColorStop() {} }; },
  createLinearGradient() { return { addColorStop() {} }; } };
let recordedFont;
Object.defineProperty(g, 'font', { get() { return recordedFont; }, set(value) { if (typeof value === 'string') { if (!fontpayloadcache.has(value)) fontpayloadcache.set(value, value); value = fontpayloadcache.get(value); } recordedFont = value; fontWrites.push(value); } });
// The public glyph paints the supplied white paths with existing profile stroke floors.
{
  const previous = api.TEXT_BOX.current;
  try {
    for (const metrics of Object.values(api.SIZE_PROFILES)) {
      api.TEXT_BOX.current = { metrics };
      const strokes = [], rects = [], moves = [], scales = [], stack = [];
      const paint = { ...g, strokeStyle: 'caller', lineWidth: 9, lineCap: 'square', lineJoin: 'bevel',
        save() { stack.push([this.strokeStyle, this.lineWidth, this.lineCap, this.lineJoin]); },
        restore() { [this.strokeStyle, this.lineWidth, this.lineCap, this.lineJoin] = stack.pop(); },
        translate(...values) { moves.push(values); }, scale(...values) { scales.push(values); },
        roundRect(...values) { rects.push(values); },
        stroke(path) { strokes.push([path?.data, this.strokeStyle, this.lineWidth, this.lineCap, this.lineJoin]); } };
      api.glyph(paint, 'fullscreen', 100, 200, metrics.ICON / 2, '#FF0000');
      const scale = metrics.ICON / 64;
      assert.deepEqual(moves, [[100 - metrics.ICON / 2, 200 - metrics.ICON / 2]]);
      assert.deepEqual(scales, [[scale, scale]]); assert.deepEqual(rects, [[3, 3, 58, 58, 4]]);
      assert.deepEqual(strokes, [[undefined, '#FFFFFF', api.strokeWidth(2.5 * scale, metrics) / scale, 'butt', 'miter'],
        ...api.FULLSCREEN_ICON_PATHS.map(path => [path, '#FFFFFF', api.strokeWidth(4 * scale, metrics) / scale, 'round', 'round'])]);
      assert.deepEqual([paint.strokeStyle, paint.lineWidth, paint.lineCap, paint.lineJoin], ['caller', 9, 'square', 'bevel']);
      assert.equal(stack.length, 0);
    }
  } finally { api.TEXT_BOX.current = previous; }
}
// Optional celebration text does not change burst artwork, parts or Continue.
{
  let baseline, geometry, continued = 0;
  for (const [options, expected] of [[{}, 'All set!'], [{ celebrationLabel: 'Ready!' }, 'Ready!'], [{ celebrationLabel: false }, null]]) {
    const ready = api.readyPanel({ kit }, { ...options, onContinue() { continued++; } });
    ready.burst.alive = false; // Prevent this fixture's delayed animation from starting.
    ready.burst.burst = .5;
    const labels = [], artwork = [], pills = [];
    const paint = { ...g, fillText(value) { labels.push(value); }, roundRect(...args) { pills.push(args); },
      arc(...args) { artwork.push(['arc', ...args]); }, moveTo(...args) { artwork.push(['move', ...args]); },
      quadraticCurveTo(...args) { artwork.push(['curve', ...args]); } };
    ready.burst.draw(paint, ready.burst.w, ready.burst.h, ready.burst);
    assert.deepEqual(labels, expected === null ? [] : [expected]);
    assert.equal(pills.length, expected === null ? 0 : 1, 'false omits both label ink and its pill');
    const current = ready.parts.map(({ kind, x, y, w, h, depth, order }) => [kind, x, y, w, h, depth, order]);
    if (baseline) { assert.deepEqual(artwork, baseline, 'Burst art is unchanged'); assert.deepEqual(current, geometry); }
    else { baseline = artwork; geometry = current; }
    ready.continue.onSelect();
  }
  assert.equal(continued, 3, 'Continue callback remains available in every label mode');
}
let liveKit;
try {
  globalThis.document = { createElement(name) { assert.equal(name, 'canvas'); return { getContext() { return g; } }; } };
  api.bindMenuTheme({ C, FONT: 'Unit Test Font', VS: 'vertex', FS_TEX: 'texture', FS_GLASS_TINT: 'glass',
    sphereMesh: mesh, torusMesh: mesh, roundedBox(_builder, ...dimensions) { return { mesh: Object.assign(mesh(), { dimensions }) }; } });
  const root = new UnitEntity('root');
  root.findByName = () => ({ render: { meshInstances: [{ material: { getParameter() { return { data: environment }; } } }] } });
  const runtime = { hands: { targets: [] }, context: { quad: mesh(), mesh: {}, pxAt: () => .001,
    worldAt: (x, y, z) => new UnitVec3(x, y, z),
    addRender(entity, geometry, material, order, layer) {
      assert.ok(layer instanceof UnitLayer);
      entity.render = { layers: [layer.id], meshInstances: [{ mesh: geometry, material, drawOrder: order }] }; renders.push({ entity, geometry, order });
    }, texture(canvas) { const tex = { width: canvas.width, height: canvas.height, destroyed: 0, destroy() { this.destroyed++; } }; textures.push(tex); return tex; } },
    app: { root, on(type, fn) { if (!listeners.has(type)) listeners.set(type, new Set()); listeners.get(type).add(fn); },
      off(type, fn) { const active = listeners.get(type); assert.ok(active?.has(fn)); active.delete(fn); if (!active.size) listeners.delete(type); } },
    addTarget(name, entity, options) { const target = { name, entity, ...options, arm: 0 }; this.hands.targets.push(target); return target; } };
  liveKit = api.createKit(unitLayerRuntime(runtime), pc, { isMotionPaused: () => paused, isReducedMotion: () => reduced,
    getEnvironmentTexture: () => environment });
  const selections = [];
  const dimensions = [[760, 650], [360, 650], [760, 102], [760, 124], [600, 650]];
  const current = dimensions.map(([w, h], i) => liveKit.add({ kind: 'panel', name: `unit-${i}`, x: 800, y: 500,
    w, h, keep: i === 2 || i === 3, noMat: true, onSelect(part, input) { selections.push([part, input]); }, draw() { contentDraws++; } }));
  const snapshot = current.map(it => ({ root: it.root, plate: it.plate, frame: it.frameEntity, target: it.target,
    base: [it.base.x, it.base.y, it.base.z], scale: [...it.plate.scale] }));
  const nativeGeometry = renders.map(row => row.geometry);
  current.forEach((it, i) => assert.deepEqual(it.frameEntity.render.meshInstances[0].mesh.dimensions,
    [dimensions[i][0] / 2 + 12, dimensions[i][1] / 2 + 12, 12, 12, 5, true]));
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
      const seasonal = ['christmas-lights', 'gold-sparkle'].includes(row.border);
      const halfDepth = it.frameEntity.render.meshInstances[0].mesh.dimensions[2];
      assert.equal(it.frameEntity.localPosition[2] + (seasonal ? halfDepth : 0), it.plate.localPosition[2],
        `${row.id}: seasonal cap or native glass center must meet the face`);
      assert.equal(it.plateMat.options.fragmentGLSL, row.border ? FACE : 'texture');
      assert.equal(it.frameEntity.render.meshInstances[0].material, row.border ? it.frameMat : it.nativeFrameMat);
      if (row.border) {
        assert.deepEqual(it.frameMat.params.get('uFrameSize'), dimensions[i]);
        assert.deepEqual(it.framedPlateMat.params.get('uFrameSize'), dimensions[i]);
        assert.equal(it.frameMat.params.get('uFace'), it.tex); assert.equal(it.plateMat.params.get('uTex'), it.tex);
        assert.equal(it.frameMat.blendType, 'premultiplied');
        assert.equal(it.frameEntity.enabled, row.border !== 'white-lacquer');
        assert.equal(it.framedPlateMat.params.get('uInset'), row.border === 'white-lacquer' ? 0 : 10);
        assert.equal(it.frameMat.cull, ['christmas-lights', 'gold-sparkle'].includes(row.border) ? pc.CULLFACE_BACK : pc.CULLFACE_NONE,
          'Seasonal paint renders exterior cap faces once; other frame styles retain their existing culling');
      }
    });
  }
  api.setTheme('winter-holidays--christmas-lights');
  const late = liveKit.add({ kind: 'panel', x: 100, y: 100, w: 600, h: 124, noMat: true, draw() { contentDraws++; } });
  assert.equal(late.framed, true); assert.deepEqual(late.frameMat.params.get('uFrameSize'), [600, 124]);
  const tick = dt => { for (const fn of [...listeners.get('update') ?? []]) fn(dt); };
  const uploads = textures.length, draws = contentDraws;
  tick(.05); assert.equal(late.frameMat.params.get('uTime'), .05);
  paused = true; tick(.05); assert.equal(late.frameMat.params.get('uTime'), .05, 'Real host Pause callback freezes time');
  paused = false; reduced = true; tick(.05); assert.equal(late.frameMat.params.get('uTime'), .05, 'Reduced motion callback freezes time');
  environment = { id: 'sky-two' }; tick(.05); assert.equal(late.frameMat.params.get('uEnv'), environment);
  reduced = false; tick(.05); assert.equal(late.frameMat.params.get('uTime'), .1);
  assert.equal(textures.length, uploads); assert.equal(contentDraws, draws, 'Ticks never redraw or upload content');
  api.setTheme('frutiger-aqua');
  assert.equal(late.frameEntity.localPosition[2], 0, 'Switching back restores native glass depth');
  assert.ok([...liveKit.items].every(it => it.plateMat === it.nativePlateMat && !it.framed));

  // Actual shared wrapper: BOTH native mouse and tracked wrists emit raw dwell.
  const control = current[0]; control.show = 1; control.want = 1; let originPhase = 'mouse-dwell'; const notices = [];
  try {
    runtime.hands.tracking = false; runtime.xr = { active: false }; control.flash = 0; control.inner.setLocalScale(1, 1, 1); control.target.onSelect('dwell');
    assert.equal(selections.length, 1, 'Native passive MOUSE dwell forwards ONCE'); assert.equal(selections[0][0], control); assert.equal(selections[0][1], 'dwell', 'Raw native input is not rewritten to click/pointer'); assert.equal(control.flash, 1, 'Accepted native mouse hold flashes actual part'); assert.deepEqual(control.inner.scale, [1, 1, 1], 'Mouse dwell gets NO webcam-only scale');
    for (const input of ['click', 'ray']) { originPhase = input; control.flash = 0; control.target.onSelect(input); assert.equal(control.flash, 1); assert.deepEqual(control.inner.scale, [1, 1, 1]); }
    assert.ok(selections.every(([part]) => part === control), 'Preserve the existing first part argument');
    assert.deepEqual(selections.map(([, input]) => input), ['dwell', 'click', 'ray'], 'Mouse dwell and explicit clicks/rays retain their actual raw origins');
    originPhase = 'tracked-camera-dwell'; runtime.hands.tracking = true; control.flash = 0; control.target.onSelect('dwell');
    assert.equal(selections.length, 4); assert.equal(selections.at(-1)[0], control); assert.deepEqual(selections.map(([, input]) => input), ['dwell', 'click', 'ray', 'dwell'], 'Non-XR tracked webcam still forwards raw hold activation'); assert.equal(control.flash, 1); assert.deepEqual(control.inner.scale, [1.06, 1.06, 1], 'ONLY accepted tracked-camera dwell uses webcam scale');
    originPhase = 'stale-camera-dwell-in-XR'; runtime.xr.active = true; control.flash = 0; control.inner.setLocalScale(1, 1, 1); control.target.onSelect('dwell'); assert.equal(selections.length, 4, 'XR rejects stale tracked-camera dwell'); assert.equal(control.flash, 0); assert.deepEqual(control.inner.scale, [1, 1, 1]); runtime.xr.active = false;
    for (const tracking of [false, true]) { runtime.hands.tracking = tracking; for (const [field, value] of [['alive', false], ['show', .89], ['want', 0], ['disabled', true], ['hidden', true], ['removing', true]]) { originPhase = `${tracking ? 'camera' : 'mouse'}-dwell-guard-${field}`; const previous = control[field]; control[field] = value; control.flash = 0; control.inner.setLocalScale(1, 1, 1); control.target.onSelect('dwell'); assert.equal(selections.length, 4, `${originPhase}: actual native wrapper remains inert`); assert.equal(control.flash, 0); assert.deepEqual(control.inner.scale, [1, 1, 1]); control[field] = previous; } }
    control.locked = true;
    liveKit.onPremiumNotice = message => notices.push(message);
    const beforePrompt = liveKit.items.size;
    for (const tracking of [false, true]) { runtime.hands.tracking = tracking; for (const input of ['dwell', undefined]) { originPhase = `locked-${tracking ? 'camera' : 'mouse'}-${String(input)}`; control.flash = 0; control.inner.setLocalScale(1, 1, 1); control.target.onSelect(input); assert.equal(liveKit.items.size, beforePrompt, 'Passive or unknown origin must not open Premium'); assert.equal(selections.length, 4, 'Locked mouse/camera dwell or undefined never invokes protected callback'); assert.equal(control.flash, 0); assert.deepEqual(control.inner.scale, [1, 1, 1]); } }
    runtime.hands.tracking = false;
    for (const [device, input] of [['mouse', 'click'], ['touch', 'click'], ['controller', 'ray']]) {
      originPhase = `explicit-locked-${device}-${input}`; runtime.xr.active = device === 'controller'; control.target.onSelect(input);
      assert.equal(notices.at(-1), 'Part of AeroBeat Premium', `${device} notifies the host`);
      assert.equal(current[1].target.disabled, false, 'Premium does not mute other targets');
      tick(1);
      assert.equal(liveKit.items.size, beforePrompt);
    }
    runtime.xr.active = false; assert.equal(notices.length, 3);
    assert.equal(selections.length, 4, 'Locked selections never invoke their protected action');

    // R18b: exclude disabled parts before native hit arbitration, not only in
    // their activation callback. Exercise direct and Root-style bridged handles.
    const addTarget = runtime.addTarget;
    let disabledCases = 0;
    try {
      for (const bridged of [false, true]) for (const initial of [undefined, false, true]) {
        let registration;
        const writes = [];
        runtime.addTarget = function (...args) {
          registration = addTarget.apply(this, args);
          if (!bridged) return registration;
          return Object.defineProperty({ ...registration }, 'disabled', {
            get() { return registration.disabled; },
            set(value) { writes.push(value); registration.disabled = value; },
          });
        };
        let activated = 0;
        const part = liveKit.add({ kind: 'pill', name: `disabled-handle-${disabledCases++}`,
          x: 1380, y: 454, w: 312, h: 75, disabled: initial, onSelect() { activated++; } });
        const handle = part.target;
        assert.equal(registration.disabled, Boolean(initial), 'Registration receives initial disabled state immediately');
        assert.equal(handle.disabled, Boolean(initial));
        assert.equal(handle === registration, !bridged, 'Bridged fixture uses a distinct returned handle');
        if (bridged) assert.deepEqual(writes, [Boolean(initial)]);
        for (const disabled of [true, false]) {
          part.set({ disabled });
          assert.equal(part.target, handle, 'Disabled updates preserve registration/handle identity');
          assert.equal(handle.disabled, disabled);
          assert.equal(registration.disabled, disabled, 'Explicit set reaches the actual native registration');
          if (bridged) assert.equal(writes.at(-1), disabled);
        }
        // A modal may mute a native target independently of its part state.
        registration.disabled = true;
        const before = writes.length;
        part.set({ label: 'Select' }); part.redraw(); tick(.016);
        assert.equal(registration.disabled, true, 'Unrelated set/redraw/frame preserves native modal mute');
        assert.equal(writes.length, before, 'No per-frame or unrelated-patch disabled reset');
        part.set({ disabled: true });
        part.show = 1; part.want = 1; registration.onSelect('ray');
        assert.equal(activated, 0, 'Existing disabled activation guard remains intact');
        liveKit.remove(part); tick(1);
        assert.equal(part.alive, false);
      }
    } finally { runtime.addTarget = addTarget; }
    assert.equal(disabledCases, 6);
    console.log('Native disabled target-handle regression: 6 initial-state/handle cases passed (source-only).');
  } catch (error) { console.error('Native origin24 FIRST failure', JSON.stringify({ phase: originPhase, profile: liveKit.metrics.id, tracking: runtime.hands.tracking, xr: runtime.xr?.active, part: { name: control.name, id: control.id, rect: [control.x - control.w / 2, control.y - control.h / 2, control.w, control.h], alive: control.alive, show: control.show, want: control.want, hidden: control.hidden, disabled: control.disabled, removing: control.removing, locked: control.locked, flash: control.flash, scale: control.inner.scale }, selections: selections.map(([p, input]) => [p.id, String(input)]), parts: liveKit.items.size })); throw error; }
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
  two.redraw(); assert.deepEqual(textDraws.at(-1), ['Two', api.palette.highlight], 'A lone remaining supplied destination is shown and highlighted directly, not hidden behind More');
  shapeDraws.length = 0; mode.redraw(); assert.notDeepEqual(shapeDraws, originalIcon, 'Updated icon reaches real draw path');
  for (const part of liveBars) part.show = part.want = 1;
  mode.target.onSelect('ray'); assert.deepEqual(modeAction, [mode, 'ray'], 'Icon-only patch preserves action and input origin');
  liveBars.update({ utilities: [{ id: 'mode', onSelect: (part, input) => { modeAction = ['updated', part, input]; } }] });
  mode.target.onSelect('click'); assert.deepEqual(modeAction, ['updated', mode, 'click']);
  assert.ok(display.target === undefined, 'Initially display-only utility must keep NO native target after callback publication'); assert.equal(utility.icon, 'fullscreen');
  assert.equal(runtime.hands.targets.length, targetCount); assert.equal(liveKit.items.size, partCount);
  assert.deepEqual(liveBars.map(part => [part, part.root, part.target, part.x, part.y, part.w, part.h]), identity);
  // Approved AR utility: host-owned on/off state and the existing native Pro-lock route.
  const arActions = [], arStrokes = [], savedStroke = g.stroke;
  g.stroke = path => { arStrokes.push([g.strokeStyle, g.lineWidth, path]); savedStroke.call(g, path); };
  const arUtility = Object.freeze({ id: 'surroundings', icon: 'show-surroundings', tip: 'Enter AR', selected: false, locked: false,
    onSelect: (part, input) => arActions.push([part, input]) });
  const arBars = api.buildHomeV2Bars({ kit: liveKit, menu: runtime }, { utilities: [arUtility,
    { id: 'ar-locked', icon: 'show-surroundings', selected: true, locked: true,
      onSelect() { throw new Error('Initial Pro-locked utility invoked its protected action'); } }] });
  const surroundings = arBars.find(part => part.key === 'v2-utility-surroundings');
  const initialLocked = arBars.find(part => part.key === 'v2-utility-ar-locked');
  assert.equal(initialLocked.locked, true, 'Initial Pro entitlement reaches the native part before first paint');
  assert.ok(initialLocked.target, 'Locked utilities retain their native input target');
  for (const part of arBars) part.show = part.want = 1;
  const footerPaints = [];
  for (const part of arBars.filter(p => p.key.startsWith('v2-nav-'))) {
    const redraw = part.redraw.bind(part);
    part.redraw = () => { footerPaints.push(part.key); redraw(); };
  }
  arBars.update({ utilities: [{ id: 'surroundings', selected: false }] });
  assert.deepEqual(footerPaints, [], 'Cover refresh utility sync must not repaint navigation');
  arBars.update({ selected: 'home' });
  assert.ok(footerPaints.includes('v2-nav-home') && !footerPaints.includes('v2-nav-bg'));
  footerPaints.length = 0;
  arBars.update({ selected: 'home' });
  assert.deepEqual(footerPaints, [], 'Unchanged selection leaves footer textures alone');
  const arIdentity = arBars.map(part => [part, part.root, part.target, part.x, part.y, part.w, part.h]);
  const arTargets = runtime.hands.targets.length, arParts = liveKit.items.size;
  const selectedStroke = (part = surroundings) => {
    arStrokes.length = 0; part.redraw();
    return arStrokes.some(([ink]) => ink === api.palette.highlight);
  };
  assert.equal(selectedStroke(initialLocked), false, 'Initial Pro-locked state also suppresses the on-state border');
  assert.equal(selectedStroke(), false, 'OFF does not paint a selected border');
  surroundings.target.onSelect('click');
  assert.deepEqual(arActions, [[surroundings, 'click']], 'Unlocked action preserves native pointer origin');
  assert.equal(selectedStroke(), false, 'Activation does not optimistically toggle host-owned state');
  for (const selected of [true, false, true]) {
    arBars.update({ utilities: [{ id: 'surroundings', selected }] });
    assert.equal(selectedStroke(), selected, 'Persistent utility paints the current on/off border');
  }
  surroundings.target.onSelect('ray');
  assert.deepEqual(arActions.at(-1), [surroundings, 'ray']);
  for (const part of liveKit.items) if (part.target) part.target.hover = part.target.live = false;
  surroundings.target.hover = surroundings.target.live = true;
  textDraws.length = 0; tick(.1);
  assert.ok(textDraws.some(([text]) => text === 'Enter AR'), 'AR hover uses the host entry label');
  arBars.update({ utilities: [{ id: 'surroundings', icon: 'exitvr', tip: 'Exit AR' }] });
  textDraws.length = 0; tick(.1);
  assert.ok(textDraws.some(([text]) => text === 'Exit AR'), 'Live AR hover overrides the shared exit icon’s VR label');
  surroundings.target.hover = surroundings.target.live = false;
  arBars.update({ utilities: [{ id: 'surroundings', locked: true }] });
  assert.equal(surroundings.locked, true);
  assert.equal(selectedStroke(), false, 'Pro-locked state does not imply active renderer state');
  shapeDraws.length = 0; surroundings.redraw();
  assert.ok(shapeDraws.some(([kind, , , radius]) => kind === 'arc' && radius === Math.min(18, surroundings.h * .28)),
    'Locked utility reuses the native crown badge');
  surroundings.target.onSelect('ray');
  assert.equal(arActions.length, 2, 'Locked native activation cannot invoke the protected AR action');
  assert.equal(notices.length, 4);
  assert.equal(notices.at(-1), 'Part of AeroBeat Premium');
  tick(1);
  arBars.update({ utilities: [{ id: 'surroundings', selected: false, locked: false }] });
  assert.equal(surroundings.locked, false); assert.equal(selectedStroke(), false);
  surroundings.target.onSelect('ray'); assert.equal(arActions.length, 3, 'Unlock restores the same protected target');
  assert.equal(runtime.hands.targets.length, arTargets); assert.equal(liveKit.items.size, arParts);
  assert.deepEqual(arBars.map(part => [part, part.root, part.target, part.x, part.y, part.w, part.h]), arIdentity);
  assert.deepEqual([arUtility.selected, arUtility.locked], [false, false], 'Frozen host snapshots are not mutated');
  g.stroke = savedStroke;
  for (const part of arBars) liveKit.remove(part);
  tick(1);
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
    assert.deepEqual([part.w, part.h], [liveKit.metrics.TARGET_MIN, liveKit.metrics.TARGET_MIN]);
    assert.ok(part.target, 'The original native target is retained at compliant geometry');
  }
  assert.equal(textDraws.at(-1)[0], 'Go', 'A no-icon minimum button must not ellipsize its short label');

  // Onboarding must synchronize a setter-backed logical handle, not just its raw native registration.
  {
    const nativeMenu = { ...runtime, xr: { active: true }, hands: { targets: [] },
      addTarget(name, entity, options) {
        const raw = { name, entity, ...options, disabled: false, hover: true, arm: .7 };
        this.hands.targets.push(raw);
        let disabled = false;
        return { name, entity, ...options,
          get disabled() { return disabled; }, set disabled(value) { disabled = Boolean(value); raw.disabled = disabled; },
          get hover() { return raw.hover; }, set hover(value) { raw.hover = value; },
          get arm() { return raw.arm; }, set arm(value) { raw.arm = value; } };
      } };
    const nativeKit = api.createKit(nativeMenu, pc);
    try {
      let nextCalls = 0;
      const shell = api.buildOnboarding({ kit: nativeKit, menu: nativeMenu }, { step: null, hideBack: true, canNext: false, onNext() { nextCalls++; } });
      const next = shell.next, raw = nativeMenu.hands.targets.find(target => target.name === next.id);
      assert.ok(raw && next.target !== raw, 'Logical handle and physical registration are deliberately distinct');
      nativeKit.reveal(shell.parts);
      shell.setCanNext(true);
      const registration = () => [next.root.enabled, next.target.disabled, raw.disabled];
      assert.equal(next.disabled, false, 'Next is logically enabled throughout delayed entry');
      tick(.05);
      assert.deepEqual(registration(), [false, true, true], 'Panel delay keeps both handles muted');
      for (let frame = 0; frame < 12; frame++) tick(.05);
      assert.deepEqual(registration(), [true, false, false], 'Visible Next releases the entry mute');
      shell.setCanNext(false);
      assert.deepEqual([next.disabled, next.target.disabled, raw.disabled], [true, true, true]);
      raw.onSelect('ray'); assert.equal(nextCalls, 0);
      shell.setCanNext(true);
      assert.deepEqual([next.disabled, next.target.disabled, raw.disabled], [false, false, false], 'Enabling Next clears both logical and registered native eligibility');
      raw.onSelect('ray'); assert.equal(nextCalls, 1, 'The actual registered native callback dispatches exactly once');
      shell.setCanNext(false); raw.onSelect('ray'); assert.equal(nextCalls, 1);
      next.hidden = true; shell.setCanNext(true);
      assert.deepEqual([next.disabled, next.target.disabled, raw.disabled], [false, true, true], 'Explicit enable cannot bypass hidden ownership');
      raw.onSelect('ray'); assert.equal(nextCalls, 1);
      next.hidden = false; next.syncTargetDisabled();
      next.target.disabled = true; next.redraw();
      assert.ok(next.target.disabled && raw.disabled, 'Ordinary repaint preserves an independent native mute');
      raw.onSelect('ray'); assert.equal(nextCalls, 1); next.target.disabled = false;
      shell.setCanNext(false);
      const modal = api.modalPopup({ kit: nativeKit, menu: nativeMenu }, { name: 'onboarding-owned-mute' });
      const nested = api.modalPopup({ kit: nativeKit, menu: nativeMenu }, { name: 'onboarding-nested-mute' });
      assert.equal(next.nativeTargetMutes, 2); shell.setCanNext(true);
      assert.deepEqual([next.disabled, next.target.disabled, raw.disabled], [false, true, true], 'Enable under counted modal ownership remains ineligible');
      raw.onSelect('ray'); assert.equal(nextCalls, 1);
      nested.close(); assert.equal(next.nativeTargetMutes, 1); assert.ok(next.target.disabled && raw.disabled);
      raw.onSelect('ray'); assert.equal(nextCalls, 1);
      modal.close(); assert.equal(next.nativeTargetMutes, 0);
      assert.deepEqual([next.disabled, next.target.disabled, raw.disabled], [false, false, false], 'Last modal release restores the now-enabled owner');
      raw.onSelect('ray'); assert.equal(nextCalls, 2);
      nativeKit.remove(next.revealPanel);
      assert.deepEqual(registration(), [true, true, true], 'Exit mutes the panel member before its artwork disappears');
    } finally { nativeKit.dispose(); }
    assert.equal(nativeMenu.hands.targets.length, 0);
  }
  // Onboarding paint/state regressions use native parts; no raster or consumer fidelity claim.
  const obRgb = color => color.startsWith('#') ? [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16)) : color.match(/[\d.]+/g).slice(0, 3).map(Number);
  const obLuminance = color => obRgb(color).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; })
    .reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
  const obContrast = (a, b) => (Math.max(obLuminance(a), obLuminance(b)) + .05) / (Math.min(obLuminance(a), obLuminance(b)) + .05);
  const obDim = () => `rgb(${obRgb(api.palette.cta).map((v, i) => Math.round((v + obRgb(api.palette.panelFill)[i]) / 2)).join(',')})`;
  const obInk = () => obContrast(api.palette.text, obDim()) > obContrast(api.palette.ctaText, obDim()) ? api.palette.text : api.palette.ctaText;
  for (const themeRow of api.themeList()) for (const mode of ['light', 'dark']) {
    api.setTheme(themeRow.id); api.setPalette(mode);
    const next = api.onboardingButton(liveKit, `contrast-${themeRow.id}-${mode}`, 800, 500, 220, 75, 'Next', null, { primary: true, enabled: false });
    const fills = [], strokes = [];
    const paint = Object.create(g);
    paint.fill = function () { fills.push(this.fillStyle); };
    paint.stroke = function () { strokes.push([this.strokeStyle, this.lineWidth]); };
    textDraws.length = 0; next.draw(paint, next.w, next.h, next);
    assert.deepEqual(fills, [obDim()], 'Disabled CTA is 50% CTA composited over its panel');
    assert.deepEqual(textDraws.at(-1), ['Next', obInk()]);
    assert.ok(obContrast(obInk(), obDim()) >= 3, `${themeRow.id}/${mode} disabled Next label >=3:1`);
    assert.equal(next.fade * .45, 1, 'Native disabled fade must not dim the chosen ink again');
    api.setOnboardingEnabled(liveKit, next, true); assert.equal(next.fade, 1);
    assert.equal(textDraws.at(-1)[1], api.palette.ctaText);
    const back = api.onboardingButton(liveKit, `outline-${themeRow.id}-${mode}`, 800, 500, 220, 75, 'Back', null, { outline: true });
    fills.length = 0; back.draw(paint, back.w, back.h, back);
    assert.deepEqual(fills, []); assert.deepEqual(strokes.at(-1), [api.palette.text, liveKit.metrics.STROKE_MIN]);
    assert.deepEqual(textDraws.at(-1), ['Back', api.palette.text]);
  }
  api.setTheme('frutiger-aqua'); api.setPalette('dark');
  const beforeHidden = runtime.hands.targets.length;
  const hiddenBack = api.buildOnboarding({ kit: liveKit, menu: runtime }, { hideBack: true });
  assert.equal(hiddenBack.back, null);
  assert.ok(!hiddenBack.parts.some(part => part.key === 'ob-back'));
  assert.equal(runtime.hands.targets.length - beforeHidden, 1, 'Omitted Back allocates no target; only Next remains');
  const defaultBack = api.buildOnboarding({ kit: liveKit, menu: runtime });
  assert.ok(defaultBack.back.disabled, 'Default retains the prior disabled Back contract');
  const layoutPaint = Object.create(g), copy = [];
  layoutPaint.measureText = text => ({ width: String(text).length * 19 });
  layoutPaint.fillText = function (text, x, y) { copy.push([text, x, y, this.font]); };
  for (const step of ['calibrate', 'multiplayer']) {
    const tracker = api.stepTracker(liveKit, { narrow: true, w: 600, homeCentre: { w: 600 }, headerH: 102, trackerY: -53 }, step);
    copy.length = 0; tracker.forEach(part => part.draw(layoutPaint, part.w, part.h, part));
    const label = `Step ${step === 'calibrate' ? 2 : 5} of 5 · ${step === 'calibrate' ? 'Calibrate' : 'Multiplayer'}`;
    assert.deepEqual(copy.filter(([text]) => text.length > 1).map(([text]) => text), [label], 'Phone names only the current step, without ellipsis');
    assert.deepEqual(copy[0].slice(1, 3), [300, 86]);
    assert.ok(copy.every(row => row[3].includes('25px')), 'Tracker keeps its approved 25px floor');
  }
  const fittedLabel = api.onboardingButton(liveKit, 'onboarding-fit', 800, 500, 200, 75, 'Continue', null, { primary: true, icon: 'next' });
  copy.length = 0; shapeDraws.length = 0; fittedLabel.draw(layoutPaint, 200, 75, fittedLabel);
  assert.equal(copy.at(-1)[0], 'Continue', 'Omit optional icon before clipping full BODY copy');
  assert.ok(copy.at(-1)[3].includes('38px'));
  assert.equal(shapeDraws.length, 0, 'Long label leaves no icon geometry');
  const beforeCalibration = textures.length, beforeCalibrationTargets = runtime.hands.targets.length;
  const caption = api.calibrationPanel({ kit: liveKit, state: { input: 'vr' } });
  assert.equal(textures.length - beforeCalibration, 3, 'Panel, flat ring and burst each paint once at construction');
  assert.equal(runtime.hands.targets.length, beforeCalibrationTargets, 'Presentation adds no input targets');
  assert.equal(caption.ring.glassMats.length, 0, 'Calibration must not instantiate a glass torus');
  assert.deepEqual(caption.ring.plateSize, [340, 340]);
  assert.equal(caption.ring.canvas.width, 1020, 'Flat ring preserves the established 3x texture scale');
  const initialRingTexture = caption.ring.tex;
  caption.setProgress(.375);
  assert.equal(initialRingTexture.destroyed, 1, 'Progress uses normal texture replacement');
  const ringTexture = caption.ring.tex;
  caption.setProgress(.375); assert.equal(caption.ring.tex, ringTexture, 'Repeated host progress is allocation-free');
  const ringStrokes = [], ringFills = [], ringTranslations = [], ringCopy = [];
  const ringPaint = Object.create(g); let ringArc;
  ringPaint.arc = (...args) => { ringArc = args; };
  ringPaint.stroke = function () { ringStrokes.push([this.strokeStyle, this.lineWidth, ringArc]); };
  const posePaths = [];
  ringPaint.fill = function (path) { ringFills.push(this.fillStyle); if (path) posePaths.push(path.data); };
  ringPaint.translate = (...args) => ringTranslations.push(args);
  ringPaint.measureText = text => ({ width: String(text).length * 12.5 });
  ringPaint.fillText = function (text, x, y) { ringCopy.push([text, x, y, this.font, this.fillStyle]); };
  for (const mode of ['dark', 'light']) for (const done of [false, true]) {
    api.setPalette(mode); caption.ring.done = done;
    ringStrokes.length = ringFills.length = ringTranslations.length = ringCopy.length = posePaths.length = 0;
    caption.ring.draw(ringPaint, 340, 340, caption.ring);
    assert.deepEqual(ringStrokes.slice(0, 2).map(([color, width]) => [color, Math.round(width * 100) / 100]),
      [[api.palette.progressTrack, 46.24], [api.palette.highlight, 46.24]], 'Flat track and progress use live kit palette tokens');
    assert.deepEqual(ringStrokes[1][2], [170, 170, 146.88, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * .375]);
    assert.equal(ringFills[0], api.palette.panelFill); assert.equal(ringFills[1], api.palette.text);
    assert.deepEqual(posePaths, CALIBRATION_PATHS, 'Calibration paints the canonical filled T-pose contours');
    assert.deepEqual(ringTranslations[0].map(Math.round), [51, 51]);
    assert.deepEqual([ringCopy.at(-1)[0], ...ringCopy.at(-1).slice(1, 3).map(Math.round)],
      [done ? 'Calibrated' : 'Hold a T-pose', 119, 198], 'Centre caption clears the canonical T-pose within the238px disc');
    assert.ok(ringCopy.at(-1)[3].includes('25px')); assert.equal(ringCopy.at(-1)[4], api.palette.text);
  }
  api.setPalette('dark'); caption.setProgress(0);
  ringStrokes.length = 0; caption.ring.draw(ringPaint, 340, 340, caption.ring);
  assert.equal(ringStrokes.length, 1, 'Zero progress strokes only the track; canonical pose artwork is filled, not a stick figure');

  // caption:false applies to the lock burst too (265): native parts, not consumer acceptance.
  const captionTargets = runtime.hands.targets.length;
  let captionArt, captionGeometry;
  for (const options of [{}, { caption: false }]) {
    let lockedCalls = 0;
    const calibration = api.calibrationPanel({ kit: liveKit, state: { input: 'vr' } },
      { ...options, onLock() { lockedCalls++; } });
    const identity = calibration.parts.map(part => [part, part.root, part.target]);
    const labels = [], pills = [], artwork = [];
    const paint = { ...g, fillText(value) { labels.push(value); }, roundRect(...args) { pills.push(args); },
      arc(...args) { artwork.push(['arc', ...args]); }, moveTo(...args) { artwork.push(['move', ...args]); },
      quadraticCurveTo(...args) { artwork.push(['curve', ...args]); } };
    calibration.ring.draw(paint, 340, 340, calibration.ring);
    assert.deepEqual(labels, options.caption === false ? [] : ['Hold a T-pose']);
    calibration.setProgress(1); calibration.setLocked(true); calibration.setLocked(true);
    assert.equal(lockedCalls, 1, 'Hiding captions preserves the native false-to-true lock action');
    labels.length = 0; calibration.ring.draw(paint, 340, 340, calibration.ring);
    assert.deepEqual(labels, options.caption === false ? [] : ['Calibrated']);
    const phases = [];
    for (const progress of [.15, .5, .9]) {
      calibration.burst.burst = progress; labels.length = pills.length = artwork.length = 0;
      calibration.burst.draw(paint, 400, 400, calibration.burst);
      assert.deepEqual(labels, options.caption === false ? [] : ['Locked!'], 'Hidden captions omit lock-burst copy at every phase');
      assert.equal(pills.length, options.caption === false ? 0 : 1, 'Hidden lock label leaves no empty pill');
      phases.push([...artwork]);
    }
    const geometry = calibration.parts.map(({ kind, x, y, w, h, depth, order, canvasScale }) => [kind, x, y, w, h, depth, order, canvasScale]);
    if (captionArt) { assert.deepEqual(phases, captionArt, 'Ring/sparkle burst artwork is unchanged'); assert.deepEqual(geometry, captionGeometry); }
    else { captionArt = phases; captionGeometry = geometry; }
    assert.deepEqual(calibration.parts.map(part => [part, part.root, part.target]), identity);
    for (const part of calibration.parts) liveKit.remove(part);
    tick(1);
  }
  assert.equal(runtime.hands.targets.length, captionTargets, 'Caption omission adds no hit targets');

  // Integration's constrained slots: actual public draw closures, not a second renderer.
  const originalMeasure = g.measureText, originalFill = g.fillText, fittedInk = [];
  try {
    g.measureText = function (text) {
      const size = Number(this.font.match(/([\d.]+)px/)?.[1]);
      return { width: String(text).length * size * 0.64 };
    };
    g.fillText = function (text, x, y) {
      originalFill.call(this, text);
      fittedInk.push({ text, x, y, font: this.font });
    };
    // fitText is already publicly re-exported by menu-kit/index.js.
    const music = api.fitText(g, 'Music', 0, 50, { max: 106.5, size: api.SIZE_PROFILES.VR.BODY, minSize: api.SIZE_PROFILES.VR.TEXT_MIN });
    assert.deepEqual([music.size, music.overflow], [33, false]);
    assert.ok(music.fullWidth <= 106.5);
    for (const [label, width, icon, expectedSize, keepsIcon] of [
      ['Music', 130.5, null, 33, false],
      ['Back Home', 286.67, 'back', 33, true],
      ['Music', 104, 'back', 25, false],
    ]) {
      const before = textures.length;
      let selected = 0;
      const part = api.onboardingButton(liveKit, `fitted-${width}`, 800, 500, width, 75,
        label, () => selected++, { fit: true, icon, outline: true });
      const ink = fittedInk.at(-1), target = part.target;
      assert.equal(textures.length - before, 1, 'Fitting keeps one eager paint');
      assert.equal(ink.text, label, 'Fit retains full copy at the named constrained slot');
      assert.ok(ink.font.includes(`${expectedSize}px`), 'Preferred38 shrinks only as needed, never below25');
      assert.equal(ink.x, width / 2 + (keepsIcon ? 14 : 0), 'Fit reserves icon space before dropping an unfit optional icon');
      assert.equal(ink.y, 75 / 2 + expectedSize * 0.36, 'Baseline follows fitted font');
      assert.deepEqual([part.w, part.h], [width, 75], 'Fitting does not grow the native target');
      part.show = part.want = 1;
      target.onSelect('ray'); assert.equal(selected, 1);
      api.setOnboardingEnabled(liveKit, part, false);
      assert.equal(part.target, target); assert.equal(target.disabled, true);
      assert.ok(fittedInk.at(-1).font.includes(`${expectedSize}px`));
      target.onSelect('ray'); assert.equal(selected, 1);
      part.obLabel = 'Go'; part.redraw();
      assert.equal(part.target, target);
      assert.equal(fittedInk.at(-1).text, 'Go');
      assert.ok(fittedInk.at(-1).font.includes('38px'), 'Copy redraw restores preferred size when it fits');
    }
    assert.throws(() => api.onboardingButton(liveKit, 'invalid-fit', 800, 500, 200, 75,
      'Go', null, { fit: true, labelSize: Infinity }), /finite/);
  } finally { g.measureText = originalMeasure; g.fillText = originalFill; }

  // Construction must paint each button once with its final initial enabled ink.
  // Allocation counts exercise the actual kit, not a simulated paint scheduler.
  for (const labelSize of [undefined, liveKit.metrics.TEXT_MIN]) for (const enabled of [true, false]) {
    const before = textures.length, beforeText = textDraws.length;
    const expectedSize = labelSize ?? liveKit.metrics.BODY;
    let chosen = 0;
    const initial = api.onboardingButton(liveKit, `initial-${enabled}-${expectedSize}`, 800, 500, 220, 64,
      'Initial', () => chosen++, { primary: true, enabled, labelSize });
    assert.equal(Number(fontWrites.at(-1).match(/([\d.]+)px/)?.[1]), expectedSize, 'Public button label size reaches its first paint');
    assert.equal(textures.length - before, 1, 'An onboarding button must paint only once during construction');
    assert.equal(initial.disabled, !enabled); assert.equal(initial.target.disabled, !enabled);
    assert.deepEqual(textDraws.slice(beforeText), [['Initial', enabled ? api.palette.ctaText : obInk()]]);
    initial.show = initial.want = 1;
    initial.target.onSelect('ray'); assert.equal(chosen, enabled ? 1 : 0);
    const target = initial.target, firstTexture = initial.tex;
    assert.deepEqual([firstTexture.width, firstTexture.height], [440, liveKit.metrics.TARGET_MIN * 2], 'Keep 2x canvas quality at the profile target height');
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
  // gtj6w: the Quest system keyboard opens but never delivers text to the page, so every
  // XR request uses the in-world Quest-style keyboard and never focuses a DOM input.
  runtime.xr.active = true;
  const handListeners = new Set();
  runtime.hands.onState = fn => { handListeners.add(fn); return () => handListeners.delete(fn); };
  const pressOn = name => { for (const fn of [...handListeners]) fn({ consumed: name ? { name } : null }); };
  const qkeys = suffix => [...liveKit.items].filter(it => it.name === 'keyboard-slab' || it.name?.startsWith('key-') || it.name === 'keyboard-hide');
  const checkKeys = (keys, bounds, label, inset = 24) => {
    for (const [i, key] of keys.entries()) {
      assert.ok(key.x - key.w / 2 >= bounds.left + inset - 1e-9 && key.x + key.w / 2 <= bounds.right - inset + 1e-9, `${label}: ${key.name} fits horizontally`);
      assert.ok(key.y - key.h / 2 >= bounds.top + inset - 1e-9 && key.y + key.h / 2 <= bounds.bottom - inset + 1e-9, `${label}: ${key.name} is not clipped vertically`);
      if (key.name === 'keyboard-slab') continue;
      assert.ok(key.w >= liveKit.metrics.TARGET_MIN && key.h >= liveKit.metrics.TARGET_MIN, `${label}: ${key.name} minimum target`);
      for (const other of keys.slice(i + 1)) if (other.name !== 'keyboard-slab') assert.ok(
        Math.abs(key.x - other.x) + 1e-9 >= (key.w + other.w) / 2 + liveKit.metrics.TARGET_GAP
        || Math.abs(key.y - other.y) + 1e-9 >= (key.h + other.h) / 2 + liveKit.metrics.TARGET_GAP, `${label}: ${key.name}/${other.name} gap`);
    }
  };
  const beforeKeyboard = liveKit.items.size, xrDrafts = [], xrSearches = [], xrCanceled = [];
  const field = { id: 'search-field-id', name: 'search-field' };
  const stopSearch = entry.requestQuery({ value: 'daft', part: field,
    onChange: value => xrDrafts.push(value), onSubmit: value => xrSearches.push(value), onCancel: value => xrCanceled.push(value) });
  assert.equal(inputs.size, 0, 'XR Search creates no DOM input');
  assert.equal(globalThis.document.activeElement, null, 'XR Search never focuses a DOM input');
  for (let frame = 0; frame < 4; frame++) tick(.1);
  const searchKeys = qkeys();
  assert.equal(searchKeys.find(it => it.name === 'keyboard-slab').text, 'daft', 'The keyboard readout starts from the existing query');
  // gtj6w.1: the keyboard floats in world space, off every menu panel.
  checkKeys(searchKeys, { left: -Infinity, right: Infinity, top: -Infinity, bottom: Infinity }, 'World keyboard', 0);
  assert.ok(searchKeys.every(it => it.panel === false && !it.containingPanel), 'World keyboard is never projected onto a panel');
  const searchKey = name => searchKeys.find(it => it.name === name);
  pressOn(field.id); pressOn(null);
  for (let i = 0; i < 4; i++) searchKey('key-back').target.onSelect('ray');
  for (const ch of 'linkin park') searchKey(ch === ' ' ? 'key-space' : 'key-' + ch).target.onSelect('ray');
  pressOn(searchKey('key-k').id); pressOn(field.id);
  assert.equal(xrDrafts.at(-1), 'linkin park', 'Key presses build the query live');
  assert.deepEqual(xrSearches, [], 'Typing does not search'); assert.deepEqual(xrCanceled, [], 'Own keys and the field keep focus');
  assert.equal(globalThis.document.activeElement, null); assert.equal(inputs.size, 0);
  searchKey('key-enter').target.onSelect('ray');
  searchKey('key-enter').target.onSelect('ray');
  stopSearch(); stopSearch();
  for (let frame = 0; frame < 4; frame++) tick(.1);
  assert.deepEqual(xrSearches, ['linkin park'], 'Enter submits the final query exactly once');
  assert.deepEqual(xrCanceled, []); assert.equal(liveKit.items.size, beforeKeyboard); assert.equal(handListeners.size, 0);
  // The hide key closes it keeping the value, without searching.
  entry.requestQuery({ value: 'keep', onSubmit: value => xrSearches.push(value), onCancel: value => xrCanceled.push(value) });
  for (let frame = 0; frame < 4; frame++) tick(.1);
  qkeys().find(it => it.name === 'key-x').target.onSelect('ray');
  qkeys().find(it => it.name === 'keyboard-hide').target.onSelect('ray');
  for (let frame = 0; frame < 4; frame++) tick(.1);
  assert.deepEqual(xrCanceled, ['keepx'], 'Hide keeps the typed value'); assert.deepEqual(xrSearches, ['linkin park']);
  assert.equal(liveKit.items.size, beforeKeyboard); assert.equal(handListeners.size, 0);
  // Focus leaves the field: a trigger press on any other target hides it, keeping the value.
  entry.requestQuery({ value: 'away', part: field, onSubmit: value => xrSearches.push(value), onCancel: value => xrCanceled.push(value) });
  pressOn(field.id); pressOn('v2-nav-home');
  for (let frame = 0; frame < 4; frame++) tick(.1);
  assert.deepEqual(xrCanceled, ['keepx', 'away'], 'Pressing another target hides the keyboard'); assert.deepEqual(xrSearches, ['linkin park']);
  assert.equal(liveKit.items.size, beforeKeyboard); assert.equal(handListeners.size, 0);
  // Route/XR cleanup is silent and keeps the host's query.
  const stopClosed = entry.requestQuery({ value: 'keep', onSubmit: value => xrSearches.push(value), onCancel: value => xrCanceled.push(value) });
  for (let frame = 0; frame < 4; frame++) tick(.1);
  stopClosed(); for (let frame = 0; frame < 4; frame++) tick(.1);
  assert.deepEqual(xrSearches, ['linkin park']); assert.deepEqual(xrCanceled, ['keepx', 'away']); assert.equal(liveKit.items.size, beforeKeyboard);
  assert.equal(submitted.length, 2); assert.equal(canceled.length, 1);
  // Flat native search: composition, change and soft-Enter commits.
  runtime.xr.active = false;
  const drafts = [], commits = [];
  entry.requestQuery({ onChange: value => drafts.push(value), onSubmit: value => commits.push(value) });
  const ime = globalThis.document.activeElement;
  ime.dispatchEvent(new Event('compositionstart'));
  ime.dispatchEvent(Object.assign(new Event('compositionupdate'), { data: 'Van' }));
  assert.deepEqual(drafts, ['Van'], 'Show composition text before the native value changes');
  keyEvent(ime, 'Enter', true);
  ime.value = 'Vanda';
  ime.dispatchEvent(new Event('compositionend'));
  ime.dispatchEvent(new Event('input'));
  assert.deepEqual(drafts, ['Van', 'Vanda'], 'Mirror committed text once');
  assert.deepEqual(commits, []);
  ime.value = 'Vandalize';
  ime.dispatchEvent(new Event('change'));
  assert.deepEqual(commits, [], 'A keyboard change alone is not an explicit search');
  assert.equal(drafts.at(-1), 'Vandalize');
  ime.dispatchEvent(new Event('blur'));
  assert.deepEqual(commits, ['Vandalize'], 'Blur after change cannot submit twice');
  const xrCommits = [];
  for (const [event, value] of [['blur', 'dance'], ['Enter', ''], ['Enter', 'abcdef'], ['search', 'queen'], ['insertLineBreak', 'rock'], ['insertParagraph', 'pop']]) {
    entry.requestQuery({ value: 'old', maxLength: 5, onSubmit: text => xrCommits.push(text) });
    const field = [...inputs][0];
    field.value = value;
    assert.equal(field.enterKeyHint, 'search');
    const before = isComposing => field.dispatchEvent(Object.assign(new Event('beforeinput', { cancelable: true }), { inputType: event, isComposing }));
    if (event.startsWith('insert')) {
      assert.equal(before(true), true); assert.equal(inputs.size, 1);
      assert.equal(before(false), false);
    } else if (event === 'Enter') keyEvent(field, event);
    else field.dispatchEvent(new Event(event));
    field.dispatchEvent(new Event('blur'));
    assert.equal(inputs.size, 0);
  }
  assert.deepEqual(xrCommits, ['dance', '', 'abcde', 'queen', 'rock', 'pop'], 'Native search commits the final bounded DOM value once without an input event');
  runtime.xr.active = true;
  // Names keep literal underscores (Quest symbols page) and the supplied length limit.
  const namesChanged = [], namesSubmitted = [], namesCanceled = [];
  const stopName = entry.requestQuery({ mode: 'name', value: 'ab', maxLength: 3,
    onChange: value => namesChanged.push(value), onSubmit: value => namesSubmitted.push(value) });
  for (let frame = 0; frame < 4; frame++) tick(.1);
  const nameParts = qkeys(); assert.equal(inputs.size, 0, 'XR names use world parts, not a DOM input');
  checkKeys(nameParts, { left: -Infinity, right: Infinity, top: -Infinity, bottom: Infinity }, 'Handle', 0);
  assert.ok(nameParts.every(it => it.depth === 0.45 && it.panel === false), 'Handle keyboard floats 0.45 m away, off the panels');
  const nameKey = name => nameParts.find(it => it.name === name);
  nameKey('key-symbols').target.onSelect('ray'); nameKey('key-shift').target.onSelect('ray');
  assert.equal(namesChanged.at(-1), 'ab_', 'Name mode keeps a literal underscore');
  nameKey('key-q').target.onSelect('ray'); assert.equal(namesChanged.at(-1), 'ab_', 'Name mode retains the supplied length limit');
  nameKey('key-back').target.onSelect('ray'); assert.equal(namesChanged.at(-1), 'ab');
  nameKey('key-q').target.onSelect('ray'); assert.equal(namesChanged.at(-1), 'ab1', 'The symbols page types digits');
  nameKey('key-enter').target.onSelect('ray'); stopName(); stopName();
  for (let frame = 0; frame < 4; frame++) tick(.1);
  assert.deepEqual(namesSubmitted, ['ab1']); assert.equal(liveKit.items.size, beforeKeyboard);
  // Email flanks the space bar with @ and . keys.
  const emailsChanged = [], emailsSubmitted = [], emailsCanceled = [];
  const stopEmail = entry.requestQuery({ mode: 'email', value: 'a', maxLength: 8,
    onChange: value => emailsChanged.push(value), onSubmit: value => emailsSubmitted.push(value) });
  for (let frame = 0; frame < 4; frame++) tick(.1);
  const emailParts = qkeys(), emailKey = name => emailParts.find(it => it.name === name);
  assert.equal(inputs.size, 0); assert.ok(emailKey('key-email-at') && emailKey('key-email-dot'));
  checkKeys(emailParts, { left: -Infinity, right: Infinity, top: -Infinity, bottom: Infinity }, 'Email', 0);
  for (const name of ['key-b', 'key-email-at', 'key-q', 'key-email-dot', 'key-c']) emailKey(name).target.onSelect('ray');
  assert.equal(emailsChanged.at(-1), 'ab@q.c', 'Email types @ and .');
  for (const name of ['key-x', 'key-y', 'key-z']) emailKey(name).target.onSelect('ray');
  assert.equal(emailsChanged.at(-1), 'ab@q.cxy', 'Email retains the supplied length bound');
  emailKey('key-back').target.onSelect('ray'); assert.equal(emailsChanged.at(-1), 'ab@q.cx');
  emailKey('key-enter').target.onSelect('ray'); stopEmail(); stopEmail();
  for (let frame = 0; frame < 4; frame++) tick(.1);
  assert.deepEqual(emailsSubmitted, ['ab@q.cx']); assert.equal(liveKit.items.size, beforeKeyboard);
  delete runtime.hands.onState;
  runtime.xr.active = false;
  entry.requestQuery({ mode: 'email', value: 'parent@example.org', label: 'Parent email', maxLength: 128,
    onChange: value => emailsChanged.push(value), onSubmit: value => emailsSubmitted.push(value) });
  const emailInput = [...inputs][0];
  assert.deepEqual([emailInput.type, emailInput.id, emailInput.inputMode, emailInput.enterKeyHint, emailInput.maxLength],
    ['email', 'email-entry-input', 'email', 'done', 128]);
  assert.equal(emailInput.attributes['aria-label'], 'Parent email');
  emailInput.value = 'a_b@q1.c'; emailInput.dispatchEvent(new Event('input'));
  assert.equal(emailsChanged.at(-1), 'a_b@q1.c');
  keyEvent(emailInput, 'Enter'); assert.deepEqual(emailsSubmitted, ['ab@q.cx', 'a_b@q1.c']); assert.equal(inputs.size, 0);
  entry.requestQuery({ mode: 'email', value: 'cancel@example.org', onCancel: value => emailsCanceled.push(value) });
  assert.equal([...inputs][0].attributes['aria-label'], 'Email'); keyEvent([...inputs][0], 'Escape');
  assert.deepEqual(emailsCanceled, ['cancel@example.org']); assert.equal(inputs.size, 0);
  const oldEmailCleanup = entry.requestQuery({ mode: 'email', value: 'old@example.org' });
  entry.requestName({ value: 'user_name', label: 'Handle', maxLength: 12, onChange: value => namesChanged.push(value), onSubmit: value => namesSubmitted.push(value) });
  oldEmailCleanup(); assert.equal(inputs.size, 1, 'Old email cleanup cannot close a replacement Handle request');
  const nameInput = [...inputs][0];
  assert.equal(nameInput.type, 'text'); assert.equal(nameInput.id, 'name-entry-input'); assert.equal(nameInput.enterKeyHint, 'done');
  assert.equal(nameInput.attributes['aria-label'], 'Handle'); assert.equal(nameInput.value, 'user_name'); assert.equal(nameInput.maxLength, 12);
  nameInput.value = 'a_b'; nameInput.dispatchEvent(new Event('input')); assert.equal(namesChanged.at(-1), 'a_b');
  keyEvent(nameInput, 'Enter'); assert.deepEqual(namesSubmitted, ['ab1', 'a_b']); assert.equal(inputs.size, 0);
  entry.requestName({ value: 'exit_name', onCancel: value => namesCanceled.push(value) });
  assert.equal([...inputs][0].attributes['aria-label'], 'Name'); keyEvent([...inputs][0], 'Escape');
  assert.deepEqual(namesCanceled, ['exit_name']); assert.equal(inputs.size, 0);
  const oldNameCleanup = entry.requestName({ value: 'old_name' });
  const nextQueryCleanup = request('still search'); oldNameCleanup();
  assert.equal(inputs.size, 1); assert.equal([...inputs][0].type, 'search', 'Replacement request retains Search semantics');
  assert.equal([...inputs][0].id, 'search-v2-input'); nextQueryCleanup();
  assert.ok(fontWrites.length > 20, 'Exercise default text through actual shared draw functions');
  for (const font of fontWrites) assert.ok(Number(font.match(/([\d.]+)px/)?.[1]) >= api.TEXT_MIN,
    `Default canvas font must meet TEXT_MIN: ${font}`);
  runtime.xr.active = false; request('dispose');
  liveKit.dispose(); liveKit.dispose();
  const disposedTextures = textures.length;
  liveBars.update({ selected: 'one' });
  assert.equal(textures.length, disposedTextures, 'Dead bars do not redraw disposed parts');
  assert.equal(inputs.size, 0, 'Kit disposal removes active native input');
  assert.equal(submitted.length, 2); assert.equal(canceled.length, 1, 'Disposal is silent');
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
// BEGIN primitive-gap regression (lu9): fresh context; real public draws, not source matching.
{
  const oldDocument = globalThis.document, oldTheme = theme.id, oldPalette = api.palette.name;
  const rects = [], arcs = [], ink = [], stack = [], uploads = [], updates = new Map();
  const paths = [], fills = [], strokes = [];
  const paint = { font: '',
    save() { stack.push(this.font); }, restore() { this.font = stack.pop(); },
    scale() {}, beginPath() {}, closePath() {}, fillRect() {},
    clip() {}, rect() {}, translate() {}, rotate() {}, ellipse() {},
    moveTo(...xy) { paths.push(['moveTo', ...xy]); }, lineTo(...xy) { paths.push(['lineTo', ...xy]); },
    fill() { fills.push(this.fillStyle); }, stroke() { strokes.push([this.strokeStyle, this.lineWidth]); },
    roundRect(...args) { rects.push(args); }, arc(...args) { arcs.push(args); },
    measureText(text) { return { width: String(text).length * Number(this.font.match(/([\d.]+)px/)?.[1] ?? 25) * .65 }; },
    fillText(text, x, y) { ink.push({ text, x, y, font: this.font, width: this.measureText(text).width }); } };
  const luminance = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
    .reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
  const contrast = (a, b) => (Math.max(luminance(a), luminance(b)) + .05) / (Math.min(luminance(a), luminance(b)) + .05);
  let primitiveKit;
  try {
    // Phase2/arh: one public text renderer, explicit floor and honest overflow.
    for (const [options, expectedSize, overflow, full] of [
      [{ size: 40, max: 130 }, 40, false, true],
      [{ size: 40, max: 104 }, 32, false, true],
      [{ size: 40, minSize: 25, max: 81.25 }, 25, false, true],
      [{ size: 40, minSize: 30, max: 90 }, 30, true, false],
      [{ size: 40, minSize: 10, max: 70 }, 21, false, true],
      [{ size: 12, max: 130 }, 18, false, true],
    ]) {
      ink.length = 0; const previousFont = paint.font;
      const result = api.fitText(paint, 'Label', 20, 50, { ...options, weight: 500, font: 'Fit Test Font', color: '#123456' });
      assert.equal(result.size, expectedSize); assert.equal(result.overflow, overflow);
      assert.equal(result.fullWidth, 5 * expectedSize * .65);
      assert.equal(ink.length, 1, 'Fitting measures first and draws once');
      assert.equal(ink[0].font, `500 ${expectedSize}px Fit Test Font`);
      assert.equal(result.width, ink[0].width); assert.equal(ink[0].text === 'Label', full);
      assert.equal(ink[0].text.endsWith('…'), overflow); assert.ok(result.width <= options.max);
      assert.equal(paint.font, previousFont);
    }
    ink.length = 0; api.fitText(paint, 'A', 10, 50);
    assert.equal(ink[0].font, `700 ${api.BODY}px ${api.FONT}`);
    assert.throws(() => api.fitText(paint, 'Label', 0, 50, { size: Infinity }), /finite/);
    assert.throws(() => api.fitText(paint, 'Label', 0, 50, { minSize: NaN }), /finite/);
    for (const u of [12, 18, 24]) for (const kind of ['plus', 'create', 'record', 'more', 'warning']) {
      const cx = 80, cy = 90, color = '#345678';
      arcs.length = paths.length = fills.length = strokes.length = ink.length = 0;
      api.glyph(paint, kind, cx, cy, u, color);
      if (kind === 'plus' || kind === 'create') {
        assert.deepEqual(paths, [['moveTo', cx - u / 2, cy], ['lineTo', cx + u / 2, cy],
          ['moveTo', cx, cy - u / 2], ['lineTo', cx, cy + u / 2]]);
        assert.deepEqual(arcs, kind === 'create' ? [[cx, cy, u, 0, Math.PI * 2]] : []);
        assert.ok(strokes.every(([value, width]) => value === color && width === u * 2.6 / 12));
      } else if (kind === 'record') {
        assert.deepEqual(arcs, [[cx, cy, u, 0, Math.PI * 2], [cx, cy, u / 2, 0, Math.PI * 2]]);
        assert.deepEqual(strokes, [[color, u * 2.6 / 12]]); assert.deepEqual(fills, [color]);
      } else if (kind === 'more') {
        assert.deepEqual(arcs, [-10, 0, 10].map(dx => [cx + dx * u / 12, cy, 3.2 * u / 12, 0, Math.PI * 2]));
        assert.deepEqual(fills, [color, color, color]); assert.equal(strokes.length, 0);
      } else {
        assert.deepEqual(arcs, [[cx, cy, u, 0, 7]]); assert.deepEqual(fills, [api.palette.cta]);
        assert.equal(ink[0].text, '!'); assert.equal(ink[0].y, cy + 10 * u / 18);
        assert.equal(ink[0].font, `700 ${Math.max(api.TEXT_MIN, 28 * u / 18)}px ${api.FONT}`);
        assert.equal(paint.fillStyle, color, 'Warning retains requested symbol ink against prototype CTA disc');
      }
    }
    for (const scale of [undefined, 1.4, 2]) for (const on of [false, true]) for (const locked of [false, true]) {
      rects.length = arcs.length = 0; api.toggle(paint, 13, 17, on, { scale, locked });
      const s = scale ?? 1;
      assert.deepEqual(rects[0], [13, 17, 54 * s, 30 * s, 15 * s], 'Toggle outer dimensions need no caller transform');
      assert.deepEqual(arcs, [[13 + (on ? 39 : 15) * s, 17 + 15 * s, 12 * s, 0, 7]]);
      assert.equal(paint.lineWidth, Math.max(api.STROKE_MIN, 1.2 * s));
    }
    api.bindMenuTheme({ C: normalTheme.C, FONT: normalTheme.FONT, VS: 'vertex', FS_TEX: 'texture', FS_GLASS_TINT: 'glass',
      sphereMesh: mesh, torusMesh: mesh, roundedBox() { return { mesh: mesh() }; } });
    globalThis.document = { createElement() { return { getContext() { return paint; } }; } };
    const root = new UnitEntity('primitive-root');
    root.findByName = () => ({ render: { meshInstances: [{ material: { getParameter() { return { data: null }; } } }] } });
    const runtime = { hands: { targets: [] }, context: { quad: mesh(), mesh: {}, pxAt: () => .001,
      worldAt: (x, y, z) => new UnitVec3(x, y, z),
      addRender(entity, geometry, material, order, layer) {
        assert.ok(layer instanceof UnitLayer);
        entity.render = { layers: [layer.id], meshInstances: [{ mesh: geometry, material, drawOrder: order }] };
      },
      texture(canvas) { const value = { width: canvas.width, height: canvas.height, destroyed: 0, destroy() { this.destroyed++; } }; uploads.push(value); return value; } },
      app: { root, on(type, fn) { updates.set(type, fn); }, off(type) { updates.delete(type); } },
      addTarget(name, entity, options) { const value = { name, entity, ...options }; this.hands.targets.push(value); return value; } };
    primitiveKit = api.createKit(unitLayerRuntime(runtime), pc);
    let protectedCalls = 0;
    const locked = primitiveKit.add({ kind: 'plate', x: 800, y: 500, w: 150, h: 100, locked: true, onSelect() { protectedCalls++; } });
    locked.show = locked.want = 1;
    for (const input of ['dwell', undefined]) locked.target.onSelect(input);
    assert.equal(primitiveKit.items.size, 1);
    ink.length = 0; const before = uploads.length; locked.target.onSelect('click');
    assert.equal(uploads.length, before, 'Without a notice handler, locked input stays inert');
    const target = locked.target; api.setTheme('winter-holidays');
    assert.equal(locked.target, target, 'Live reskin preserves native target');
    const messages = [];
    primitiveKit.onPremiumNotice = message => messages.push(message);
    for (const input of ['pointer', 'xr']) target.onSelect(input);
    assert.deepEqual(messages, ['Part of AeroBeat Premium', 'Part of AeroBeat Premium']);
    assert.equal(protectedCalls, 0);
    updates.get('update')(.1); assert.equal(primitiveKit.items.size, 1);
    for (const row of api.themeList()) for (const mode of ['light', 'dark']) {
      api.setTheme(row.id); api.setPalette(mode);
      assert.ok(contrast(api.palette.error, api.palette.panelFill) >= 4.5, `${row.id}/${mode}: error contrasts with actual semantic surface`);
      // g10: actual public paint commands, not a parallel toggle implementation.
      for (const scale of [0.05, 1, 1.6]) for (const [on, locked] of [[false, false], [false, true], [true, true], [true, false]]) {
        rects.length = arcs.length = fills.length = strokes.length = 0;
        api.toggle(paint, 10, 20, on, { locked, scale });
        const outlined = !on || locked, label = `${row.id}/${mode}/${scale}/${on}/${locked}`;
        assert.deepEqual(rects[0], [10, 20, 54 * scale, 30 * scale, 15 * scale], `${label}: unchanged track geometry`);
        assert.deepEqual(arcs[0], [10 + (on ? 39 : 15) * scale, 20 + 15 * scale, 12 * scale, 0, 7], `${label}: unchanged thumb`);
        assert.deepEqual(fills, [locked ? 'rgba(11,69,102,0.12)' : on ? api.C.lagoon : 'rgba(11,69,102,0.18)', '#fff'], `${label}: unchanged fills`);
        assert.equal(rects.length, outlined ? 2 : 1, `${label}: only off/locked tracks acquire an outline`);
        assert.equal(strokes.length, outlined ? 2 : 1, `${label}: unlocked ON paint stays unchanged`);
        assert.deepEqual(strokes.at(-1), ['rgba(11,69,102,0.4)', api.strokeWidth(1.2 * scale)], `${label}: unchanged thumb border`);
        if (outlined) {
          const [color, line] = strokes[0];
          assert.equal(color, api.palette.mutedText, `${label}: existing theme-aware contrast token`);
          assert.ok(line > 0 && line <= 30 * scale, `${label}: inset stays valid even for a tiny custom scale`);
          assert.ok(contrast(color, api.palette.panelFill) >= 3, `${label}: visible track boundary >=3:1`);
          assert.deepEqual(rects[1], [10 + line / 2, 20 + line / 2, 54 * scale - line, 30 * scale - line, 15 * scale - line / 2], `${label}: outline stays inside original bounds`);
        }
      }
    }
    api.setTheme('frutiger-aqua');
    for (const [mode, expected] of [['light', '#B3261E'], ['dark', '#FF9B91']]) {
      api.setPalette(mode); assert.equal(api.TOKEN_SETS[mode].error, expected); assert.equal(api.palette.error, expected);
    }
    primitiveKit.dispose(); primitiveKit.dispose();
    assert.equal(updates.size, 0); assert.equal(runtime.hands.targets.length, 0);
    assert.ok(uploads.every(value => value.destroyed === 1));
  } finally {
    primitiveKit?.dispose(); api.bindMenuTheme(normalTheme); api.setTheme(oldTheme); api.setPalette(oldPalette);
    if (oldDocument === undefined) delete globalThis.document; else globalThis.document = oldDocument;
  }
}
// END primitive-gap regression (lu9).
console.log('Menu kit API, narrow/framing/scrolling, 4 themes + 9 variants, tokens, GLSL source contracts, synthetic live-reskin/motion/disposal and normal Aqua bindings passed (source-only; no engine/pixel/golden proof).');

// BEGIN bar-sizing regression (4vn): fresh mock kit/canvas; public draw callbacks, not source matching.
{
  const ink = [], arcs = [], lines = [], stack = [], parts = [], listeners = new Set(), cleanups = [];
  const g = { font: '', save() { stack.push(this.font); }, restore() { this.font = stack.pop(); },
    beginPath() {}, closePath() {}, roundRect() {}, stroke() {}, fill() {}, translate() {}, scale() {}, rotate() {}, setLineDash() {}, strokeRect() {},
    arc(...args) { arcs.push(args); }, moveTo(...args) { lines.push(args); }, lineTo(...args) { lines.push(args); },
    measureText(value) { return { width: String(value).length * 15 }; },
    fillText(value, x, y) { ink.push({ value, x, y, size: Number(this.font.match(/([\d.]+)px/)?.[1]) }); } };
  const pxAt = depth => depth * .001;
  const worldAt = (x, y, depth) => new UnitVec3((x - 800) * pxAt(depth), (500 - y) * pxAt(depth), -depth);
  const sceneCamera = { projectionMatrix: new mathPC.Mat4().setPerspective(75, 1.6, .01, 100), viewMatrix: new mathPC.Mat4(), xrViews: null };
  const menu = { xr: { active: true }, hands: { targets: [] },
    app: { on(event, fn) { listeners.add(fn); }, off(event, fn) { listeners.delete(fn); } },
    addTarget(name, node, options) { const target = { name, ...options, live: true }; this.hands.targets.push(target); return target; } };
  const m = api.SIZE_PROFILES.VR;
  const kit = { menu, pc, metrics: m, profile: 'vr', layout: api.menuLayout(menu),
    ctx: { pxAt, camera: { getPosition: () => new UnitVec3(), camera: { camera: sceneCamera } }, worldAt },
    onDispose(fn) { cleanups.push(fn); },
    add(options) {
      const depth = options.depth ?? 1.75, base = worldAt(options.x, options.y, depth);
      const root = new UnitEntity(options.name), inner = new UnitEntity(`${options.name}-inner`);
      root.addChild(inner); root.setPosition(base); root.setLocalScale(pxAt(depth), pxAt(depth), pxAt(depth));
      const it = { ...options, depth, id: options.name, alive: true, show: 1, want: 1, px: pxAt(depth), root, inner, base, mats: [],
        plate: { setLocalScale() {} }, redraw() { this.draw?.(g, this.w, this.h, this); } };
      if (it.onSelect) it.target = menu.addTarget(it.id, it.root, { disabled: Boolean(it.disabled), onSelect: input => it.onSelect(it, input) });
      parts.push(it); it.redraw(); return it;
    } };
  const projectedCorners = (part, matrix = new mathPC.Mat4().mul2(sceneCamera.projectionMatrix, sceneCamera.viewMatrix)) => {
    const points = [], m = matrix.data;
    for (const x of [-part.w / 2, part.w / 2]) for (const y of [-part.h / 2, part.h / 2]) {
      const p = part.inner.getWorldTransform().transformPoint(new UnitVec3(x, y, 0));
      const w = m[3] * p.x + m[7] * p.y + m[11] * p.z + m[15];
      points.push({ x: (m[0] * p.x + m[4] * p.y + m[8] * p.z + m[12]) / w,
        y: (m[1] * p.x + m[5] * p.y + m[9] * p.z + m[13]) / w });
    }
    return points;
  };
  const assertInside = (part, matrix) => {
    const points = projectedCorners(part, matrix);
    for (const p of points) assert.ok(Math.abs(p.x) <= 1 + 1e-5 && Math.abs(p.y) <= 1 + 1e-5,
      `Tooltip corner stays in the actual camera viewport: ${JSON.stringify(p)}`);
    return points;
  };
  let chosen;
  for (const labelSize of [undefined, api.BODY]) for (const tab of [false, true]) {
    const action = (part, input) => { chosen = [part, input]; };
    const button = api.button(kit, 'bar-size', 100, 200, 240, 60, 'Go', action, true, tab, { labelSize });
    assert.equal(ink.at(-1).size, labelSize ?? m.TEXT_MIN, 'labelSize reaches initial draw');
    assert.deepEqual([button.x, button.y, button.w, button.h], [100, 200, 240, m.TARGET_MIN]);
    const target = button.target; button.redraw();
    assert.equal(ink.at(-1).size, labelSize ?? m.TEXT_MIN); assert.equal(button.target, target);
    target.onSelect('ray'); assert.deepEqual(chosen, [button, 'ray']); assert.equal(button.onSelect, action);
  }
  for (const [helper, size] of [[api.chevron, undefined], [api.homeV2Chevron, 30], [api.chevron, 48]]) {
    const arrow = helper({ kit, menu }, `sized-arrow-${size}`, 300, 400, 'down', true,
      (part, input) => { chosen = [part, input]; }, { size });
    const radius = size ?? 18, edge = Math.max(m.TARGET_MIN, radius * 2 + m.STROKE_MIN);
    assert.deepEqual([arrow.x, arrow.y, arrow.w, arrow.h], [300, 400, edge, edge]);
    assert.deepEqual(arcs.at(-1).slice(0, 3), [edge / 2, edge / 2, radius], 'size reaches ring draw');
    assert.deepEqual(lines.at(-3), [-4 * (radius / 18), -7 * (radius / 18)], 'Arrow ink scales with ring');
    const target = arrow.target; assert.equal(target.disabled, true); target.hover = true; target.arm = .5;
    api.disableTarget(menu, arrow, true); assert.equal(target.hover, false); assert.equal(target.arm, 0);
    api.disableTarget(menu, arrow, false); arrow.redraw(); assert.equal(arrow.target, target); assert.equal(target.disabled, false);
    assert.equal(arcs.at(-1)[2], radius); target.onSelect('click'); assert.deepEqual(chosen, [arrow, 'click']);
  }
  const oldDocument = globalThis.document;
  globalThis.document = { createElement() { return { getContext: () => g }; } };
  try {
  for (const narrow of [false, true]) {
    let label = 'Athlete';
    const mode = { id: `mode-${narrow}`, icon: 'fullscreen', onSelect() {}, tip: () => mode.icon === 'exitvr' ? 'Leave VR' : 'Enter VR' };
    const bars = api.header({ kit }, narrow, { account: { get label() { return label; }, subLabel: 'Free Athlete' },
      utilities: [{ id: `calibrate-${narrow}`, icon: 'calibrate', tip: 'Recalibrate', onSelect() {} },
        mode, { id: `sound-${narrow}`, icon: 'volume', onSelect() {} }] });
    const profile = bars.find(it => it.name === 'v2-top-bar'); ink.length = 0; profile.redraw();
    const name = ink.find(draw => draw.value === 'Athlete'), status = ink.find(draw => draw.value === 'Free Athlete');
    assert.deepEqual([name.size, status.size], [45, 38], 'VR account uses H2 and body roles');
    assert.ok(Math.abs(name.y - 79.22) < 1e-9 && Math.abs(status.y - 121.58) < 1e-9);
    assert.equal(profile.h, 176);
    for (const utility of bars.slice(2)) assert.deepEqual([utility.w, utility.h], [104, 104]);
    for (const draw of [name, status]) {
      assert.ok(draw.y - draw.size * .72 >= 24 - 1e-9, 'Account top ink inset >=24');
      assert.ok(profile.h - draw.y - draw.size * .2 >= 24 - 1e-9, 'Account bottom ink inset >=24');
    }
    const identity = [profile.root, profile.target, profile.w, profile.h]; label = 'Updated'; profile.redraw();
    assert.ok(ink.some(draw => draw.value === label)); assert.deepEqual([profile.root, profile.target, profile.w, profile.h], identity);
    const hover = (part, expected) => {
      for (const target of menu.hands.targets) target.hover = false;
      part.target.hover = true; ink.length = 0; api.updateV2Common(kit, .1);
      const tip = parts.find(it => it.name === 'v2-tooltip'); tip.redraw();
      assert.ok(ink.some(draw => draw.value === expected), `Native hover paints ${expected}`);
      const corners = assertInside(tip), sourceCorners = projectedCorners(part);
      // The wider VR header can reach both the top and right viewport edges.
      // Existing placement legitimately chooses the left side there, not below.
      const separate = ['x', 'y'].some(axis => Math.max(...corners.map(p => p[axis])) <= Math.min(...sourceCorners.map(p => p[axis])) + 1e-5
        || Math.min(...corners.map(p => p[axis])) >= Math.max(...sourceCorners.map(p => p[axis])) - 1e-5);
      assert.ok(separate, `Top-edge tooltip fits the actual viewport without covering its live source: ${JSON.stringify({ name: part.name, source: sourceCorners, tip: corners })}`);
      assert.ok(tip.w >= expected.length * 15 + 48);
    };
    hover(profile, 'Personal Settings');
    hover(bars.find(it => it.name === `v2-utility-calibrate-${narrow}`), 'Calibrate');
    hover(bars.find(it => it.name === `v2-utility-sound-${narrow}`), 'Volume');
    const modePart = bars.find(it => it.name === `v2-utility-mode-${narrow}`), modeIdentity = [modePart.root, modePart.target];
    hover(modePart, 'Fullscreen'); mode.icon = 'headset'; hover(modePart, 'Enter VR');
    mode.icon = 'exitvr'; hover(modePart, 'Leave VR');
    assert.deepEqual([modePart.root, modePart.target], modeIdentity, 'Live mode copy retains native parts and targets');
  }
    for (const metrics of Object.values(api.SIZE_PROFILES)) {
      const start = cleanups.length, profile = metrics.id;
      const viewport = profile === 'mobile' ? { width: 768, height: 1024 } : { width: 1280, height: 800 };
      const layout = api.menuLayout({}, { profile, viewport }), aspect = viewport.width / viewport.height;
      const viewH = Math.max(layout.height, layout.width / aspect), viewW = viewH * aspect;
      sceneCamera.projectionMatrix.setPerspective(2 * Math.atan(viewH * .0005) * 180 / Math.PI, aspect, .01, 100);
      const scoped = { ...kit, metrics, profile, layout };
      const header = api.header({ kit: scoped }, profile === 'mobile', { account: { label: 'Font probe' } });
      ink.length = 0; header[1].redraw();
      const nameSize = ink.find(row => row.value === 'Font probe').size;
      assert.equal(nameSize, { desktop: 24, mobile: 28, vr: 45 }[profile]);
      assert.deepEqual([header[0].w, header[0].h], [layout.homeCentre.w, layout.headerH]);
      assert.equal(api.navLayout(profile === 'mobile', { profile, width: 2400 }).size, nameSize,
        `${profile} default bottom-nav labels match actual header username paint`);
      assert.equal(api.navLayout(profile === 'mobile', { profile, width: 2400, labelSize: 38 }).size, 38);
      assert.equal(api.navLayout(profile === 'mobile', { profile, width: 2400, labelSize: 1 }).size, metrics.TEXT_MIN);
      const source = scoped.add({ name: `viewport-probe-${profile}`, x: 800, y: 500, w: metrics.TARGET_MIN, h: metrics.TARGET_MIN, depth: 1.8 });
      const opts = { width: 360 };
      api.hoverTip(scoped, source, 'Viewport probe', opts);
      const tip = parts.findLast(part => part.name === 'v2-tooltip');
      for (const [edge, dx, dy] of [['centre', 0, 0], ['top', 0, -1], ['bottom', 0, 1], ['left', -1, 0], ['right', 1, 0],
        ['top-left', -1, -1], ['top-right', 1, -1], ['bottom-left', -1, 1], ['bottom-right', 1, 1]]) {
        for (const target of menu.hands.targets) target.hover = false;
        source.target.hover = true;
        source.root.setPosition(worldAt(800 + dx * (viewW / 2 - 48), 500 + dy * (viewH / 2 - 48), source.depth));
        source.inner.setLocalEulerAngles(0, 25, 0); source.inner.setLocalScale(1.2, .9, 1.1);
        api.updateV2Common(scoped, .1);
        const corners = assertInside(tip), sourceCorners = projectedCorners(source);
        assert.equal(tip.hidden, false);
        if (edge === 'centre') assert.ok(Math.min(...corners.map(p => p.y)) >= Math.max(...sourceCorners.map(p => p.y)) - 1e-5, 'Default is above');
        if (edge === 'top') assert.ok(Math.max(...corners.map(p => p.y)) <= Math.min(...sourceCorners.map(p => p.y)) + 1e-5, 'Top flips below');
        if (edge === 'left' && profile !== 'vr') assert.ok(Math.min(...corners.map(p => p.x)) >= Math.max(...sourceCorners.map(p => p.x)) - 1e-5, 'Left edge flips right');
        if (edge === 'right' && profile !== 'vr') assert.ok(Math.max(...corners.map(p => p.x)) <= Math.min(...sourceCorners.map(p => p.x)) + 1e-5, 'Right edge flips left');
        // gtj6w.3 VR: always above (below only off the top of the view), never beside or over the source.
        if (profile === 'vr' && edge !== 'top' && !edge.startsWith('top-')) assert.ok(Math.max(...corners.map(p => p.y)) >= Math.max(...sourceCorners.map(p => p.y)) - 1e-5
          ? Math.min(...corners.map(p => p.y)) >= Math.max(...sourceCorners.map(p => p.y)) - 1e-5 : false, `VR ${edge}: above the source`);
        if (profile === 'vr') assert.ok(Math.min(...corners.map(p => p.y)) >= Math.max(...sourceCorners.map(p => p.y)) - 1e-5
          || Math.max(...corners.map(p => p.y)) <= Math.min(...sourceCorners.map(p => p.y)) + 1e-5, `VR ${edge}: never overlaps its source`);
      }
      // Same live source and plate, with changing copy dimensions and tracked-eye matrices.
      opts.width = viewW * 1.5; opts.height = viewH * 1.2;
      const eyes = [-.032, .032].map(x => ({ projMat: sceneCamera.projectionMatrix,
        viewOffMat: new mathPC.Mat4().setTranslate(-x, 0, 0) }));
      sceneCamera.xrViews = eyes;
      api.updateV2Common(scoped, .1);
      for (const eye of eyes) assertInside(tip, new mathPC.Mat4().mul2(eye.projMat, eye.viewOffMat));
      sceneCamera.xrViews = null;
      source.target.hover = false; source.root.setPosition(worldAt(800, 500, source.depth));
      api.updateV2Common(scoped, .01); assertInside(tip);
      api.updateV2Common(scoped, .1); assert.equal(tip.hidden, true, 'Exit fade still completes');
      for (const cleanup of cleanups.splice(start)) cleanup();
    }
  } finally { globalThis.document = oldDocument; }
  assert.equal(listeners.size, 1); for (const cleanup of cleanups) cleanup(); assert.equal(listeners.size, 0);
}
console.log('Bar sizing, profile nav/name parity, native tooltip default/edge/stereo fit and lifecycle passed (source-only).');
// Footer/More (gfv): native source recorder, not browser proof.
{
  const oldDocument = globalThis.document, oldTheme = theme.id, oldPalette = api.palette.name;
  const oldWidth = globalThis.innerWidth, oldHeight = globalThis.innerHeight;
  globalThis.innerWidth = 390; globalThis.innerHeight = 844;
  const ink = [], uploads = [], events = new Set(), paint = Object.create(g);
  paint.measureText = function (value) { return { width: Math.round(String(value).length * Number(this.font.match(/([\d.]+)px/)?.[1] ?? 25) * .56 * 1e6) / 1e6 }; };
  paint.fillText = function (text, x, y) { ink.push({ text, x, y, color: this.fillStyle, size: Number(this.font.match(/([\d.]+)px/)?.[1]) }); };
  let native;
  try {
    globalThis.document = { createElement() { return { getContext: () => paint }; } };
    api.bindMenuTheme({ ...normalTheme, VS: 'vertex', FS_TEX: 'texture', FS_GLASS_TINT: 'glass', sphereMesh: mesh, torusMesh: mesh, roundedBox() { return { mesh: mesh() }; } });
    const root = new UnitEntity('footer-root');
    root.findByName = () => ({ render: { meshInstances: [{ material: { getParameter() { return { data: null }; } } }] } });
    const runtime = { xr: { active: true }, hands: { targets: [] },
      context: { quad: mesh(), mesh: {}, pxAt: () => .001, worldAt: (x, y, z) => new UnitVec3(x, y, z),
        addRender(entity, geometry, material, order, layer) {
        assert.ok(layer instanceof UnitLayer);
        entity.render = { layers: [layer.id], meshInstances: [{ mesh: geometry, material, drawOrder: order }] };
      },
        texture(canvas) { const value = { width: canvas.width, height: canvas.height, destroyed: 0, destroy() { this.destroyed++; } }; uploads.push(value); return value; } },
      app: { root, on(type, fn) { events.add(fn); }, off(type, fn) { events.delete(fn); } },
      addTarget(name, entity, options) { const target = { name, entity, ...options, arm: 0 }; this.hands.targets.push(target); return target; } };
    // Keep a deliberately constrained 640px VR footer for the three-row More
    // lifecycle journey. Normal fitting VR shows the complete catalog directly.
    native = api.createKit(unitLayerRuntime(runtime), pc, { vrScale: { width: .925, height: 1 } });
    const tick = () => { for (let i = 0; i < 5; i++) for (const fn of [...events]) fn(.1); };
    // Synthetic dispatcher honors native disabled flags instead of bypassing the input registry.
    const select = part => { if (!part.target.disabled) part.target.onSelect('ray'); };
    const expected = {
      a: { items: [['home', 'Home', 'home'], ['search', 'Search', 'search'], ['library', 'Library', 'library'], ['lobby', 'Lobby', 'friends'], ['more', 'More', 'more']], more: [['create', 'Create', 'create'], ['recordings', 'Recordings', 'record'], ['settings', 'Settings', 'settings']] },
      b: { items: [['home', 'Home', 'home'], ['search', 'Search', 'search'], ['library', 'Library', 'library'], ['lobby', 'Lobby', 'friends'], ['more', 'More', 'more']], more: [['create', 'Create', 'create'], ['recordings', 'Recordings', 'record'], ['settings', 'Settings', 'settings']] },
    };
    for (const navOption of ['a', 'b']) {
      for (const field of ['items', 'more']) assert.deepEqual(api.NAV_OPTIONS[navOption][field].map(({ key, label, icon }) => [key, label, icon]), expected[navOption][field]);
      for (const narrow of [false, true]) {
        const profile = narrow ? 'mobile' : 'vr', m = api.SIZE_PROFILES[profile.toUpperCase()];
        runtime.xr.active = !narrow;
        const layout = api.navLayout(narrow, { navOption, profile, width: narrow ? 600 : 640 });
        assert.equal(layout.W, narrow ? 600 : 640);
        assert.ok(layout.size >= m.TEXT_MIN && layout.size <= m.H3);
        assert.deepEqual(layout.items.map(row => row.key), expected[navOption].items.map(([key]) => key), 'Insufficient space uses the documented five-item fallback');
        ink.length = 0;
        const footer = api.bottom({ kit: native, menu: runtime }, narrow, { navOption });
        assert.deepEqual([footer[0].x, footer[0].y, footer[0].w, footer[0].h], [800, native.layout.footerY, layout.W, narrow ? 124 : 248]);
        const targetH = narrow ? 100 : 224, icon = narrow ? m.ICON : 72;
        for (const part of footer) assert.deepEqual(part.root.rotation, narrow ? undefined : [-45, 0, 0], part.key);
        assert.deepEqual(footer.slice(1).map(part => part.key), expected[navOption].items.map(([key]) => `v2-nav-${key}`));
        for (const [i, part] of footer.slice(1).entries()) {
          assert.ok(part.w >= m.TARGET_MIN); assert.equal(part.h, targetH); assert.equal(part.y, footer[0].y);
          assert.ok(part.x - part.w / 2 >= 800 - layout.W / 2 + 24 - 1e-9);
          assert.ok(part.x + part.w / 2 <= 800 + layout.W / 2 - 24 + 1e-9);
          if (i) { const previous = footer[i]; assert.ok(Math.abs(part.x - part.w / 2 - previous.x - previous.w / 2 - m.TARGET_GAP) < 1e-9); }
        }
        const labels = ink.filter(row => expected[navOption].items.some(([, label]) => label === row.text));
        const baseline = (targetH - (icon + 8 + layout.size)) / 2 + icon + 8 + layout.size * .8;
        assert.equal(labels.length, 5); assert.ok(labels.every(row => row.size === layout.size && row.y === baseline));
        footer.dispose(); for (const part of footer) native.remove(part); tick();
      }
    }
    runtime.xr.active = true;
    const seven = api.NAV_ITEMS.map(row => row.key);
    assert.deepEqual(seven, ['home', 'search', 'library', 'lobby', 'create', 'recordings', 'settings']);
    for (const profile of ['desktop', 'mobile', 'vr']) {
      const expanded = api.navLayout(profile === 'mobile', { profile, width: 1560 });
      assert.deepEqual(expanded.items.map(row => row.key), seven,
        'Every profile shows the full fitting catalog, including direct Settings instead of a one-entry More');
      assert.deepEqual(expanded.more.map(row => row.key), []);
      assert.deepEqual([...expanded.items.filter(row => row.key !== 'more').map(row => row.key), ...expanded.more.map(row => row.key)], seven,
        'No desktop destination is lost or reordered when moved into More');
      assert.ok(expanded.size >= api.SIZE_PROFILES[profile.toUpperCase()].TEXT_MIN);
    }
    for (const width of [640, 760, 900, 1200, 1560]) {
      const layout = api.navLayout(false, { profile: 'vr', width });
      assert.ok(layout.more.length === 0 || layout.more.length >= 2, 'VR never wraps exactly one destination in More');
      assert.equal(layout.items.at(-1).key, layout.more.length ? 'more' : 'settings');
      assert.deepEqual([...layout.items.filter(row => row.key !== 'more').map(row => row.key), ...layout.more.map(row => row.key)], seven);
    }
    const twoOverflow = api.navLayout(false, { profile: 'vr', width: 760 });
    assert.deepEqual(twoOverflow.more.map(row => row.key), ['recordings', 'settings'], 'Two overflowing destinations retain one final More');
    const expandedFooter = api.bottom({ kit: native, menu: runtime }, false, { width: 1560 });
    assert.deepEqual(expandedFooter.slice(1).map(part => part.key), seven.map(key => `v2-nav-${key}`));
    assert.equal(expandedFooter.isMoreOpen(), false);
    expandedFooter.dispose(); for (const part of expandedFooter) native.remove(part); tick();
    const choices = [], bars = api.buildHomeV2Bars({ kit: native, menu: runtime }, {
      navOption: 'a', selected: 'create', onSelect(key) { choices.push([key, bars.isMoreOpen()]); },
    });
    native.reveal(bars); tick();
    const more = bars.find(part => part.key === 'v2-nav-more'), home = bars.find(part => part.key === 'v2-nav-home');
    const headerBg = bars.find(part => part.key === 'v2-header-bg');
    assert.deepEqual([headerBg.w, headerBg.h], [native.layout.homeCentre.w, 176]);
    const footerBg = bars.find(part => part.key === 'v2-nav-bg');
    for (const [panel, child, pitch] of [[headerBg, bars.find(item => item.key === 'v2-top-bar'), 45], [footerBg, home, -45]]) {
      const inward = panel.y + Math.sign(pitch) * panel.h / 2;
      assert.equal(child.containingPanel, panel, child.key);
      for (const part of [panel, child]) {
        assert.deepEqual(part.root.rotation, [pitch, 0, 0], part.key);
        const projectedY = inward + (part.y - inward) * Math.SQRT1_2;
        assert.ok(Math.abs(part.base.y - (500 - projectedY) * panel.px) < 1e-9, `${part.key} hinges at the inward edge`);
        assert.equal(part.base.z, panel.base.z);
      }
    }
    const identity = bars.map(part => [part, part.target, part.root, part.x, part.y, part.w, part.h]);
    const ownerState = part => [part.alive, Boolean(part.disabled), Boolean(part.hidden), Boolean(part.removing), native.items.has(part), runtime.hands.targets.includes(part.target)];
    assert.deepEqual(ownerState(home), [true, false, false, false, true, true], 'Home is an eligible live native owner before modal mute');
    ink.length = 0; more.redraw(); assert.equal(ink.at(-1).color, api.palette.highlight, 'Overflow selection highlights closed More');
    bars.update({ selected: 'home' }); ink.length = 0; more.redraw(); assert.equal(ink.at(-1).color, api.palette.text);
    const before = runtime.hands.targets.length;
    home.target.hover = true; home.target.arm = .8;
    select(more); tick(); assert.equal(bars.isMoreOpen(), true);
    assert.equal(home.target.disabled, true); assert.equal(home.target.hover, false); assert.equal(home.target.arm, 0);
    assert.notEqual(more.target.disabled, true);
    select(home); assert.deepEqual(choices, [], 'Muted navigation cannot click through');
    ink.length = 0; more.redraw(); assert.equal(ink.at(-1).color, api.palette.highlight, 'Open More is highlighted');
    const popup = [...native.items].find(part => part.key === 'v2-more');
    assert.deepEqual([popup.x, popup.y, popup.w, popup.h], [Math.min(more.x, native.layout.centre.right - 190), native.layout.footerY - native.layout.footerH / 2 - native.metrics.TARGET_GAP - 323 / 2, 380, 323], 'More anchors above the common footer with the full profile gap');
    assert.equal(popup.frontFacing, true, 'VR footer popover keeps its footer-facing native plane rather than the side-panel hinge');
    const popupRows = [...native.items].filter(part => part.key.startsWith('v2-more-'));
    assert.deepEqual(popupRows.map(part => part.key), ['v2-more-create', 'v2-more-recordings', 'v2-more-settings']);
    assert.ok(popupRows.every(part => part.w === 332 && part.h === api.SIZE_PROFILES.VR.TARGET_MIN));
    for (const row of popupRows) {
      assert.equal(row.containingPanel, popup, 'XR modal controls attach to their actual owning panel');
      assert.equal(row.base.z, popup.base.z, 'XR modal controls share the actual projected panel plane');
    }
    assert.equal(popupRows[1].y - popupRows[0].y, api.SIZE_PROFILES.VR.TARGET_MIN + api.SIZE_PROFILES.VR.TARGET_GAP);
    assert.equal(runtime.hands.targets.length, before + 3);
    select(more); assert.equal(bars.isMoreOpen(), false); assert.ok(popupRows.every(part => part.target.disabled)); tick();
    assert.equal(runtime.hands.targets.length, before);
    assert.deepEqual(ownerState(home), [true, false, false, false, true, true], 'Home stays eligible across mute/close/fade');
    assert.equal(home.target.disabled, false, 'Current helper restores an eligible live Home target');
    bars.update({ selected: 'create' }); select(more); tick();
    const create = [...native.items].find(part => part.key === 'v2-more-create');
    ink.length = 0; create.redraw(); assert.equal(ink.at(-1).color, api.palette.highlight); assert.equal(ink.at(-1).size, api.SIZE_PROFILES.VR.H3);
    select(create); assert.deepEqual(choices[0], ['create', false], 'Popup closes before navigation');
    assert.equal(home.target.disabled, false); tick();
    select(more); tick(); bars.update({ selected: 'search' }); assert.equal(bars.isMoreOpen(), false); tick();
    assert.deepEqual(bars.map(part => [part, part.target, part.root, part.x, part.y, part.w, part.h]), identity);
    select(more); tick(); const oldTarget = more.target;
    api.setTheme('winter-holidays'); assert.equal(more.target, oldTarget); assert.equal(bars.isMoreOpen(), true);
    bars.closeMore(); bars.closeMore(); tick(); assert.equal(runtime.hands.targets.length, before);
    api.disableTarget(runtime, home, true);
    select(more); tick(); bars.closeMore(); tick();
    assert.equal(home.target.disabled, true, 'An intentionally disabled Home owner is never re-enabled by modal close');
    api.disableTarget(runtime, home, false);
    for (const field of ['disabled', 'hidden']) {
      select(more); tick(); home[field] = true; bars.closeMore();
      assert.equal(home.target.disabled, true, `Home made ${field} while open remains muted`);
      assert.equal(home.alive, true); assert.equal(native.items.has(home), true);
      home[field] = false; api.disableTarget(runtime, home, false); tick();
    }
    const removedOwner = native.add({ kind: 'plate', name: 'gfv-removed-owner', x: 400, y: 500, w: 75, h: 75, onSelect() {} });
    select(more); tick(); native.remove(removedOwner); bars.closeMore();
    assert.equal(removedOwner.removing, true); assert.equal(removedOwner.alive, true);
    assert.equal(native.items.has(removedOwner), true); assert.equal(removedOwner.target.disabled, true, 'A removing owner is not restored');
    tick(); assert.equal(removedOwner.alive, false); assert.equal(native.items.has(removedOwner), false);
    assert.equal(runtime.hands.targets.includes(removedOwner.target), false, 'Native fade removes the stale target instead of restoring it');
    assert.deepEqual(ownerState(home), [true, false, false, false, true, true]);
    select(more); tick(); bars.dispose(); bars.dispose(); assert.equal(bars.isMoreOpen(), false); tick();
    assert.equal(home.target.disabled, false, 'Footer teardown restores eligible targets');
    for (const part of bars) native.remove(part); tick();
    const b = api.bottom({ kit: native, menu: runtime }, false, { navOption: 'b', selected: 'settings', onSelect: key => choices.push([key, b.isMoreOpen()]) });
    native.reveal(b); tick(); const bMore = b.find(part => part.key === 'v2-nav-more');
    ink.length = 0; bMore.redraw(); assert.equal(ink.at(-1).color, api.palette.highlight);
    select(bMore); tick();
    assert.deepEqual([...native.items].filter(part => part.key.startsWith('v2-more-')).map(part => part.key), ['v2-more-create', 'v2-more-recordings', 'v2-more-settings']);
    const settings = [...native.items].find(part => part.key === 'v2-more-settings');
    ink.length = 0; settings.redraw(); assert.equal(ink.at(-1).color, api.palette.highlight);
    select(settings); assert.deepEqual(choices.at(-1), ['settings', false]); tick();
    select(bMore); tick(); assert.equal(b.isMoreOpen(), true);
    native.dispose(); native.dispose(); assert.equal(runtime.hands.targets.length, 0); assert.equal(events.size, 0);
    assert.ok(uploads.every(texture => texture.destroyed === 1), 'Normal native texture disposal');
  } finally {
    native?.dispose(); api.bindMenuTheme(normalTheme); api.setTheme(oldTheme); api.setPalette(oldPalette);
    if (oldDocument === undefined) delete globalThis.document; else globalThis.document = oldDocument;
    if (oldWidth === undefined) delete globalThis.innerWidth; else globalThis.innerWidth = oldWidth;
    if (oldHeight === undefined) delete globalThis.innerHeight; else globalThis.innerHeight = oldHeight;
  }
}
console.log('Measured Nav A/B fonts/geometry and native More mute/restore/selection/update/reskin/disposal passed (source-only).');
// END bar-sizing regression (4vn).

// BEGIN reusable-controls regression (1sc). Actual createKit; synthetic services, not pixels.
{
  const controls = await import('../src/menu-kit/controls.js');
  const originalDocument = globalThis.document, updates = new Set(), ink = [], uploads = [], fills = [], fillpayloadcache = new Map();
  const draw = Object.create(g); let nativeTextAscent = 24;
  draw.transform = (...matrix) => assert.ok(matrix.length === 6 && matrix.every(Number.isFinite));
  draw.measureText = function (value) { return { width: String(value).length * Number(this.font?.match(/([\d.]+)px/)?.[1] ?? 25) * .5, actualBoundingBoxAscent: nativeTextAscent, actualBoundingBoxLeft: 10, actualBoundingBoxRight: 12 }; };
  draw.fillText = function (value, x, y) { ink.push({ value, x, y, font: this.font, color: this.fillStyle }); };
  draw.roundRect = function (...args) { this.lastRect = args; };
  draw.fill = function () {
    const rect = this.lastRect, color = this.fillStyle;
    if (typeof color !== 'string' || !Array.isArray(rect) || !rect.every(n => Number.isFinite(n) && !Object.is(n, -0))) { fills.push({ rect, color }); return; }
    const key = JSON.stringify([rect, color]); let payload = fillpayloadcache.get(key);
    if (!payload) { payload = { rect, color }; fillpayloadcache.set(key, payload); }
    fills.push(payload);
  };
  // Capture native registration independently of the mutable returned target.
  // Only the focused lane regression dispatches through this source fixture map.
  const registeredSelections = new WeakMap();
  const root = new UnitEntity('controls-root');
  root.findByName = () => ({ render: { meshInstances: [{ material: { getParameter() { return { data: null }; } } }] } });
  const menu = { xr: { active: false }, hands: { targets: [] },
    context: { quad: mesh(), mesh: {}, pxAt: () => .001, worldAt: (x, y, z) => new UnitVec3(x, y, z),
      addRender(entity, geometry, material, order, layer) {
        assert.ok(layer instanceof UnitLayer);
        entity.render = { layers: [layer.id], meshInstances: [{ mesh: geometry, material, drawOrder: order }] };
      },
      texture(canvas) { const tex = { width: canvas.width, height: canvas.height, destroyed: 0, destroy() { this.destroyed++; } }; uploads.push(tex); return tex; } },
    app: { root, on(event, fn) { updates.add(fn); }, off(event, fn) { updates.delete(fn); } },
    addTarget(name, entity, options) { const target = { name, entity, ...options, arm: .7, hover: true }; registeredSelections.set(target, options.onSelect); this.hands.targets.push(target); return target; } };
  let kit;
  try {
    globalThis.document = { createElement(name) { assert.equal(name, 'canvas'); return { getContext() { return draw; } }; } };
    api.bindMenuTheme({ C, FONT: 'Unit Test Font', VS: 'vertex', FS_TEX: 'texture', FS_GLASS_TINT: 'glass',
      sphereMesh: mesh, torusMesh: mesh, roundedBox(_builder, ...dimensions) { return { mesh: Object.assign(mesh(), { dimensions }) }; } });
    // This constrained-copy/target journey explicitly exercises the headset profile.
    // DESKTOP/MOBILE defaults remain covered by the profile, switcher and footer cases.
    api.setTheme('frutiger-aqua'); api.setPalette('dark'); kit = api.createKit(unitLayerRuntime(menu), pc, { profile: 'vr' });
    const ctx = { kit, menu }, select = part => { part.show = part.want = 1; part.target.onSelect('ray'); };
    const underneath = name => kit.add({ kind: 'plate', name, x: 200, y: 200, w: 75, h: 75, noMat: true, onSelect() {} });
    const active = underneath('under-active'), disabled = underneath('under-disabled'), hidden = underneath('under-hidden');
    const removed = underneath('under-removed'), gone = underneath('under-gone'), kept = underneath('more-anchor');
    const initiallyOff = underneath('under-off'); initiallyOff.disabled = initiallyOff.target.disabled = true;
    let hostSelections = 0;
    const hostTarget = menu.addTarget('same-world-verb', root, { onSelect() { hostSelections++; } });
    let closed = 0, selected, popup;
    popup = controls.modalPopup(ctx, { name: 'test-modal', x: 800, y: 500, w: 380,
      rows: [{ key: 'create', label: 'Create', icon: 'music' }, { key: 'recordings', label: 'Recordings' }], selected: 'recordings',
      keepTargets: [kept.id], onClose() { closed++; }, onSelect(key) {
        assert.equal(popup.isOpen(), false); assert.equal(active.target.disabled, false, 'Restore before selection callback');
        assert.equal(hostTarget.disabled, false, 'Restore host target before selection callback'); selected = key;
      } });
    assert.equal(popup.isOpen(), true);
    assert.deepEqual(popup.parts.map(part => [part.w, part.h]), [[380, 223], [332, 75], [332, 75]]);
    assert.deepEqual(popup.parts.map(part => [part.depth, part.order]), [[1.3, 480], [1.25, 490], [1.25, 490]], 'Approved More overlay depth/order');
    assert.equal(hostTarget.disabled, true, 'Same-world ownerless native target is muted');
    assert.equal(hostTarget.hover, false); assert.equal(hostTarget.arm, 0);
    assert.equal(popup.parts[2].y - popup.parts[1].y - 75, 25);
    assert.equal(popup.parts[1].y - 37.5 - (500 - 223 / 2), 24);
    assert.ok(ink.filter(row => ['Create', 'Recordings'].includes(row.value)).every(row => row.font.includes('40px')));
    for (const part of [active, disabled, hidden, removed, gone]) {
      assert.equal(part.target.disabled, true); assert.equal(part.target.hover, false); assert.equal(part.target.arm, 0);
      assert.equal(part.disabled, undefined, 'Mute target only, preserve host state');
    }
    assert.equal(Boolean(kept.target.disabled), false);
    assert.ok(popup.parts.flatMap(part => part.mats).every(material => !material.depthTest && !material.depthWrite));
    disabled.disabled = true; hidden.hidden = true; kit.remove(removed);
    const missingTarget = gone.target; menu.hands.targets.splice(menu.hands.targets.indexOf(missingTarget), 1); kit.items.delete(gone);
    const ownTarget = popup.parts[2].target; select(popup.parts[2]);
    assert.equal(selected, 'recordings'); assert.equal(closed, 1); assert.equal(ownTarget.disabled, true);
    assert.equal(hostTarget.disabled, false, 'Originally enabled ownerless target restored');
    hostTarget.onSelect('ray'); assert.equal(hostSelections, 1);
    for (const part of [disabled, hidden, removed, initiallyOff]) assert.equal(part.target.disabled, true);
    assert.equal(missingTarget.disabled, true); popup.close(); assert.equal(closed, 1);
    ownTarget.onSelect('ray'); assert.equal(closed, 1, 'Closed target cannot select again');

    const actions = controls.buttonRow(ctx, { name: 'between-actions', w: 800,
      rows: [{ key: 'retry', label: 'Retry', primary: true }, { key: 'skip', label: 'Skip song' }, { key: 'exit', label: 'Exit workout', disabled: true }],
      onSelect(key) { selected = key; } });
    assert.equal(actions.labelSize, 38); assert.ok(actions.parts[2].w > actions.parts[0].w);
    actions.parts.forEach((part, i) => {
      assert.ok(part.w >= 75 && part.h >= 75);
      if (i) assert.equal(part.x - part.w / 2 - (actions.parts[i - 1].x + actions.parts[i - 1].w / 2), 25);
    });
    const tightActions = controls.buttonRow(ctx, { name: 'tight-actions', w: 600,
      rows: [{ key: 'retry', label: 'Retry' }, { key: 'skip', label: 'Skip song' }, { key: 'exit', label: 'Exit workout' }] });
    assert.ok(tightActions.labelSize >= 25 && tightActions.labelSize < 38);
    assert.ok(tightActions.parts.reduce((sum, part) => sum + part.w, 50) <= 600, 'Common label size fits the supplied row width');
    const identity = actions.parts.map(part => [part.root, part.target, part.x, part.w]);
    select(actions.parts[2]); assert.equal(selected, 'recordings');
    actions.update([{ key: 'exit', disabled: false, label: 'Exit' }]); select(actions.parts[2]); assert.equal(selected, 'exit');
    assert.deepEqual(actions.parts.map(part => [part.root, part.target, part.x, part.w]), identity);
    assert.ok(ink.at(-1).font.includes('38px'));
    let checked;
    const rights = controls.checkbox(ctx, { label: 'I have the rights to upload this music', onChange(value) { checked = value; } });
    assert.deepEqual([rights.part.w, rights.part.h], [712, 75]); select(rights.part); assert.equal(checked, true);
    const rightsTarget = rights.part.target; rights.update({ disabled: true }); rightsTarget.onSelect('ray'); assert.equal(checked, true);
    assert.equal(rightsTarget.disabled, true); assert.equal(rightsTarget.hover, false); assert.equal(rightsTarget.arm, 0);
    rights.update({ checked: false, disabled: false, label: 'Rights confirmed' });
    assert.equal(rights.part.target, rightsTarget); select(rights.part); assert.equal(checked, true); assert.ok(ink.at(-1).font.includes('38px'));
    controls.checkbox(ctx, { name: 'floor-checkbox', label: 'Floor', labelSize: 10 }); assert.ok(ink.at(-1).font.includes('25px'));

    const targetCount = menu.hands.targets.length;
    const progress = controls.progressBar(ctx, { label: 'Loading next song…', value: .62, hint: 'Starts when ready.' });
    assert.equal(menu.hands.targets.length, targetCount); assert.ok(ink.some(row => row.value === '62%'));
    const firstTexture = progress.part.tex; progress.update({ value: 4, error: true, label: 'Could not load' });
    assert.equal(firstTexture.destroyed, 1); assert.ok(ink.some(row => row.value === '100%'));
    assert.equal(ink.findLast(row => row.value === 'Could not load').color, api.palette.error);
    assert.deepEqual([progress.part.tex.width, progress.part.tex.height], [1700, 260]);
    progress.update({ value: NaN }); assert.ok(ink.some(row => row.value === '0%'));
    fills.length = 0; progress.part.redraw();
    assert.ok(!fills.some(fill => fill.rect?.[1] === 64 && fill.color === api.palette.disabled), 'No fill at zero');

    const rows = Array.from({ length: 5 }, (_, i) => ({ key: `song-${i}`, label: `Song ${i}`, disabled: i === 4 }));
    let offset;
    const list = controls.arrowScrollList(ctx, { rows, visibleRows: 3, onMove(value) { offset = value; }, onSelect(key) { selected = key; } });
    assert.equal(list.arrows[0].target.disabled, true); assert.equal(list.arrows[1].target.disabled, false);
    assert.equal(list.arrows[1].x - list.arrows[0].x - 75, 25); assert.equal(list.rows[1].y - list.rows[0].y - 75, 25);
    const listTargets = list.parts.map(part => part.target);
    select(list.arrows[1]); assert.equal(offset, 1); assert.equal(list.getOffset(), 1);
    select(list.rows[0]); assert.equal(selected, 'song-1');
    list.move(20); assert.equal(list.getOffset(), 2); assert.equal(list.arrows[1].target.disabled, true); assert.equal(list.rows[2].target.disabled, true);
    list.update({ rows: rows.slice(0, 1) }); assert.equal(list.getOffset(), 0); assert.equal(list.rows[1].hidden, true); assert.equal(list.rows[1].target.disabled, true);
    list.update({ disabled: true }); assert.ok(list.parts.every(part => part.target.disabled)); assert.deepEqual(list.parts.map(part => part.target), listTargets);

    const lastModal = controls.modalPopup(ctx, { name: 'dispose-modal', rows: [{ key: 'one', label: 'One' }], labelSize: 25, onClose() { closed++; } });
    const all = [...kit.items], beforeReskin = uploads.length, targets = menu.hands.targets.slice();
    api.setTheme('winter-holidays--christmas-lights');
    assert.equal(uploads.length - beforeReskin, all.filter(part => !part.removing).length); assert.deepEqual(menu.hands.targets, targets);
    assert.ok(lastModal.parts.flatMap(part => part.mats).every(material => !material.depthTest && !material.depthWrite), 'New theme-frame materials retain overlay settings');
    assert.ok(ink.some(row => row.value === 'One' && row.font.includes('25px')));
    const tex = rights.part.tex; kit.dispose();
    assert.equal(lastModal.isOpen(), false); assert.equal(closed, 2); assert.equal(tex.destroyed, 1);
    assert.deepEqual(menu.hands.targets, [hostTarget], 'Kit disposal preserves host-owned native target'); assert.equal(updates.size, 0);
    assert.equal(hostTarget.disabled, false, 'Disposal closes modal and restores host-owned input');
    hostTarget.onSelect('ray'); assert.equal(hostSelections, 2);
    kit.dispose(); lastModal.close(); assert.equal(closed, 2);

    // Derrick10:53: the Up/Down pair belongs below the entire allocated list,
    // never on its sides or above it. Observe actual native part geometry.
    const listUploadStart = uploads.length;
    for (const [profile, metrics] of Object.entries(api.SIZE_PROFILES)) {
      const listKit = api.createKit(menu, pc, { profile: profile.toLowerCase() });
      try {
        for (const count of [1, 3, 5]) {
          const x = 377, y = 241;
          const paging = controls.arrowScrollList({ kit: listKit }, {
            name: `bottom-pair-${profile}-${count}`, x, y, w: 312, rows, visibleRows: count,
          });
          const [up, down] = paging.arrows;
          const geometry = () => paging.parts.map(part => [part.root, part.target, part.x, part.y, part.w, part.h]);
          const original = geometry();
          const assertBottomPair = () => {
            const rowBottom = Math.max(...paging.rows.map(part => part.y + part.h / 2));
            assert.equal(up.y, down.y, `${profile}: one horizontal pair`);
            assert.equal((up.x + down.x) / 2, x, `${profile}: pair centred under list`);
            assert.equal(down.x - down.w / 2 - (up.x + up.w / 2), metrics.TARGET_GAP);
            for (const arrow of paging.arrows) {
              assert.equal(arrow.y - arrow.h / 2 - rowBottom, metrics.TARGET_GAP, `${profile}: below final row`);
              assert.ok(arrow.w >= metrics.TARGET_MIN && arrow.h >= metrics.TARGET_MIN);
              assert.ok(Math.abs(arrow.x - x) + arrow.w / 2 <= 312 / 2, `${profile}: not beside list`);
            }
          };
          assertBottomPair();
          paging.move(1); assertBottomPair(); assert.deepEqual(geometry(), original);
          paging.update({ rows: rows.slice(0, 1) });
          assertBottomPair(); assert.deepEqual(geometry(), original, 'Sparse rows do not move native controls');
          assert.ok(paging.arrows.every(part => part.target.disabled));
          paging.update({ disabled: true }); assertBottomPair();
        }
      } finally { listKit.dispose(); }
      assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
    }
    // Shared Home runs through the actual public presenter and supplied native kit.
    // These are model/action/lifetime checks, not rasterized or consumer acceptance.
    const freezeHome = value => {
      if (value && typeof value === 'object') { Object.values(value).forEach(freezeHome); Object.freeze(value); }
      return value;
    };
    const homeCard = freezeHome({ id: 'supplied-playlist', name: 'Host Mix', artwork: null,
      completed: null, disabled: false, hover: { summary: 'Host song summary', songs: [{ id: 'song', title: 'Host song', length: '3:00' }] } });
    const homeModel = freezeHome({
      progress: { goalDays: null, completedDays: null, level: null, points: null, days: [null, null, null, null, null, null, null] },
      rows: [{ id: 'daily', label: 'Host daily', cards: [homeCard] }], feed: { status: 'ready' },
      friends: { status: 'ready', title: 'Friends', detail: '', items: [{ id: 'friend', name: 'Host friend', status: 'In menu', online: true, joinLabel: 'Join', joinEnabled: true }] },
      activity: { status: 'ready', title: 'Activity', detail: '', items: [{ id: 'event', name: 'Host friend', event: 'Finished playlist', playlist: homeCard, achievementId: null,
        reactions: { heart: { count: 4, selected: false, enabled: true }, applause: { count: 2, selected: false, enabled: true }, fire: { count: 1, selected: false, enabled: true } } }] },
      initialPanel: 'workouts', initialCommunity: 'friends',
    });
    for (const profile of ['desktop', 'mobile', 'vr']) {
      const homeKit = api.createKit(menu, pc, { profile });
      try {
        const calls = [];
        const actions = { openPlaylist: (...args) => calls.push(['playlist', ...args]),
          joinFriend: (...args) => calls.push(['join', ...args]), react: (...args) => calls.push(['react', ...args]),
          retry: (...args) => calls.push(['retry', ...args]) };
        const persistent = homeKit.add({ kind: 'plate', name: 'host-persistent-chrome', x: 800, y: 40,
          w: 75, h: 75, noMat: true, keep: true, onSelect() {} });
        api.hoverTip(homeKit, persistent, 'Host chrome tooltip');
        const kitUpdates = updates.size; // Both kit tick and kit-owned shared tooltip survive the body.
        ink.length = 0;
        const lobby = createComingSoonScreen({ kit: homeKit, menu }, { model: { name: 'v2-lobby' } });
        lobby.reveal({ delay: 0 });
        const [panel] = lobby.parts;
        assert.equal(lobby.parts.length, 1);
        assert.equal(panel.name, 'v2-lobby-panel');
        assert.equal(panel.w, profile === 'mobile' ? 600 : homeKit.layout.centre.w);
        assert.equal(panel.h, homeKit.layout.centre.h);
        for (const text of ['Lobby', 'COMING SOON', 'Something new is on the way.']) assert.ok(ink.some(row => row.value === text), `${profile}: ${text}`);
        ink.length = 0;
        lobby.update({ title: 'Events', message: 'Check back soon.' });
        assert.equal(lobby.parts[0], panel);
        for (const text of ['Events', 'Check back soon.']) assert.ok(ink.some(row => row.value === text));
        lobby.remove(); lobby.remove();
        assert.ok(panel.removing);
        for (const tick of updates) tick(.1);
        assert.ok(!homeKit.items.has(panel) && homeKit.items.has(persistent));
        ink.length = 0;
        const goalCalls = [];
        const firstHome = createHomeScreen({ kit: homeKit, menu }, { model: homeModel,
          actions: { ...actions, openProgress: (...args) => goalCalls.push(args) } });
        if (profile !== 'mobile') {
          const stats = firstHome.parts.find(part => part.name === 'v2-stats');
          assert.ok(stats && !stats.target, 'My Goal is display-only even when the host supplies openProgress');
        }
        assert.ok(firstHome.parts.length > 0);
        for (const method of ['reveal', 'update', 'remove']) assert.equal(typeof firstHome[method], 'function');
        assert.ok(!firstHome.parts.some(part => /top-bar|bottom-bar/.test(part.name)), 'Host owns persistent chrome');
        assert.ok(firstHome.parts.every(part => [part.x, part.y, part.w, part.h].every(Number.isFinite)), `${profile}: finite native body geometry`);
        assert.ok(ink.some(row => row.value === homeCard.name), `${profile}: expected ${homeCard.name}; painted ${JSON.stringify(ink.map(t => t.value))}; tiles ${JSON.stringify(firstHome.parts.filter(p => p.readPlaylist).map(p => [p.w,p.h]))}`);
        if (profile !== 'mobile') assert.ok(ink.some(row => row.value === '—'), 'Unknown real statistics are not fixture zeros');
        const sameParts = firstHome.parts.slice();
        firstHome.update(homeModel);
        assert.deepEqual(firstHome.parts, sameParts, 'Unchanged snapshot preserves native parts/hold targets');
        const card = firstHome.parts.find(part => part.name === 'v2-card-0-0');
        assert.ok(card?.target, 'Supplied playlist keeps its native carousel target');
        card.show = card.want = 1; card.target.onSelect('pointer');
        assert.equal(calls.length, 1);
        assert.deepEqual(calls.at(-1), ['playlist', homeCard.id, card, 'pointer'], 'Card stable ID and native part/input reach the host synchronously');
        const beforeUpdateCalls = calls.length;
        for (const status of ['loading', 'empty', 'error']) {
          firstHome.update({ ...homeModel, feed: { status, title: `Host ${status}`, detail: 'Host detail' } });
          assert.ok(ink.some(row => row.value === `Host ${status}`), `${profile}: ${status} is supplied display state`);
          assert.ok(!firstHome.parts.some(part => /^v2-card-/.test(part.name) && !part.removing), 'Non-ready feed has no active playlist target');
          assert.equal(calls.length, beforeUpdateCalls, 'Rendering does not execute service actions');
        }
        const retryPart = firstHome.parts.find(part => part.name === 'v2-retry');
        assert.ok(retryPart?.target); retryPart.show = retryPart.want = 1; retryPart.target.onSelect('pointer');
        assert.deepEqual(calls.at(-1), ['retry', retryPart, 'pointer']);
        assert.ok(!firstHome.parts.some(part => /^v2-card-/.test(part.name) && !part.removing), 'Retry waits for authoritative host update');
        firstHome.update(homeModel);
        const candidate = createHomeScreen({ kit: homeKit, menu }, { model: { ...homeModel, initialPanel: 'community', initialCommunity: 'activity' }, actions });
        candidate.reveal({ delay: 0 });
        const retained = candidate.parts.filter(p => ['v2-stats', 'v2-workouts', 'v2-card-0-0'].includes(p.name) || p.switcherTab);
        assert.ok(retained.length, `${profile}: expected unrelated Home parts`);
        for (const tab of ['friends', 'activity']) {
          const button = candidate.parts.find(p => p.name === `v2-community-${tab}`);
          button.show = button.want = 1; button.target.onSelect('pointer');
          candidate.update(homeModel);
          assert.equal(candidate.parts.some(p => p.name === 'v2-react-0-heart'), tab === 'activity');
          assert.ok(retained.every(p => candidate.parts.includes(p) && !p.removing), `${profile}: ${tab} must preserve other Home parts`);
        }
        const reaction = candidate.parts.find(part => part.name === 'v2-react-0-heart');
        assert.ok(reaction?.target); reaction.show = reaction.want = 1; reaction.target.onSelect('ray');
        assert.deepEqual(calls.at(-1), ['react', 'event', 'heart', reaction, 'ray']);
        assert.deepEqual(homeModel.activity.items[0].reactions.heart, { count: 4, selected: false, enabled: true }, 'Reaction is an intent, never optimistic fixture mutation');
        assert.equal(new Set(menu.hands.targets.map(target => target.name)).size, menu.hands.targets.length,
          'Staged screens use unique native target IDs on ONE host kit');
        firstHome.remove(); firstHome.remove();
        for (const [status, title, expected] of [['unavailable', '', 'Unavailable'], ['empty', '', 'No activity yet'], ['unavailable', 'Private feed', 'Private feed']]) {
          candidate.update({ ...homeModel, activity: { status, title, detail: '', items: [] } });
          const message = candidate.parts.find(p => p.name === 'v2-activity-empty' && !p.removing);
          assert.ok(message); ink.length = 0; message.redraw();
          assert.ok(ink.map(i => i.value).join(' ').includes(expected), `Activity ${status} should show ${expected}`);
        }
        assert.ok(candidate.parts.every(part => part.alive && !part.removing), 'Removing previous screen leaves staged candidate alive');
        const candidateParts = candidate.parts.slice();
        candidate.remove(); candidate.remove();
        assert.ok(candidateParts.every(part => part.removing || !part.alive));
        assert.equal(persistent.alive, true); assert.ok(!persistent.removing, 'Screen removal leaves host chrome alive');
        assert.equal(updates.size, kitUpdates, 'Screen-owned presentation tick is removed, host kit tick remains');
        const removedCalls = calls.length;
        card.target.onSelect('pointer');
        assert.equal(calls.length, removedCalls, 'Removed native target cannot invoke a host service');

        const progressHome = createHomeScreen({ kit: homeKit, menu }, { model: { ...homeModel, initialPanel: 'stats' },
          actions: { ...actions, openProgress: (...args) => goalCalls.push(args) } });
        const [stats, level, points, calories, time] = ['stats', 'level', 'points', 'calories', 'time'].map(name =>
          progressHome.parts.find(p => p.name === `v2-${name}`));
        const totals = (lifetimeEstimatedCalories, lifetimeWorkoutMinutes) => progressHome.update({ ...homeModel,
          progress: { ...homeModel.progress, lifetimeEstimatedCalories, lifetimeWorkoutMinutes } });
        const labels = part => { ink.length = 0; part.redraw(); return ink.map(t => t.value); };
        for (const item of [stats, level, points, calories, time]) assert.ok(!item.target && !item.hidden);
        assert.deepEqual(labels(time), ['TIME', '—']);
        assert.deepEqual(labels(calories), ['CALORIES', '—']);
        progressHome.update({ ...homeModel, progress: { ...homeModel.progress, level: 1, points: 1400000,
          lifetimeEstimatedCalories: 5123.75, lifetimeWorkoutMinutes: 269.2 } });
        assert.deepEqual(labels(level), ['LEVEL', '1']);
        assert.deepEqual(labels(points), ['POINTS', '1.4m']);
        assert.deepEqual(labels(calories), ['CALORIES', '5,124']);
        assert.deepEqual(labels(time), ['TIME', '4h:29m']);
        assert.ok(level.x === time.x && points.x === calories.x && level.x < points.x && level.y < time.y);
        assert.ok(time.y + time.h / 2 <= stats.y + stats.h / 2);
        labels(stats);
        const week = ink.filter(t => ['M', 'MON', 'T', 'TUE', 'W', 'WED', 'THU', 'F', 'FRI', 'S', 'SAT', 'SUN'].includes(t.value));
        assert.equal(week.length, 7);
        assert.ok(week.every(t => t.y > ink.find(v => v.value === 'DAYS').y && stats.y - stats.h / 2 + t.y < level.y - level.h / 2));
        totals(null, 0); assert.deepEqual(labels(calories), ['CALORIES', '—']); assert.deepEqual(labels(time), ['TIME', '0h:00m']);
        totals(0, null); assert.deepEqual(labels(time), ['TIME', '—']); assert.deepEqual(labels(calories), ['CALORIES', '0']);
        totals(42.16, 59.9); assert.equal(labels(calories)[1], '42'); assert.equal(labels(time)[1], '1h:00m');
        totals(1234567890, 65); assert.equal(labels(calories)[1], '1,234,567,890'); assert.equal(labels(time)[1], '1h:05m');
        assert.deepEqual(goalCalls, []);
        progressHome.remove();
      } finally { homeKit.dispose(); }
      assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
    }
    console.log('Shared Home public model/input/update/staged-lifetime checks passed (source-only).');
    // Home0nx: actual public parts/canvas commands, not current-host or pixel proof.
    {
      const saved = { performance: globalThis.performance, width: globalThis.innerWidth, height: globalThis.innerHeight, camera: menu.context.camera, pxAt: menu.context.pxAt, xr: menu.xr.active, drawImage: draw.drawImage };
      let now = 1000; globalThis.performance = { now: () => now }; draw.drawImage = () => {};
      menu.context.camera = { ...saved.camera, camera: { ...saved.camera.camera, fov: 60 } }; menu.context.pxAt = () => .001;
      const cards = Array.from({ length: 7 }, (_, i) => ({ ...homeCard, id: `host:playlist/${i}?copy=opaque`, name: ['Short', 'Long supplied playlist', 'A very long supplied playlist title which must use measured ellipsis', 'Fourth playlist', 'Fifth playlist', 'Sixth playlist', 'Seventh playlist'][i], artwork: { width: 200, height: 120 }, completed: true }));
      const overflowing = freezeHome({ ...homeModel, rows: Array.from({ length: 3 }, (_, i) => ({ id: `overflow-row-${i}`, label: `Host row ${i}`, cards })), friends: { ...homeModel.friends, items: Array.from({ length: 12 }, (_, i) => ({ ...homeModel.friends.items[0], id: `friend-${i}`, name: `Host friend ${i}` })) } });
      const find = (s, name) => { const p = s.parts.find(it => it.name === name); assert.ok(p, name); return p; };
      const select = p => { assert.ok(p.target, `Native target ${p.name}`); p.show = p.want = 1; p.target.onSelect('pointer'); };
      const paint = p => {
        const original = { arc: draw.arc, stroke: draw.stroke, fillRect: draw.fillRect, drawImage: draw.drawImage }, record = { arcs: 0, strips: 0, images: 0, ringColors: [], focused: false }; let radius;
        draw.arc = function (...args) { record.arcs++; radius = args[2]; return original.arc.apply(this, args); };
        draw.stroke = function (...args) { if (radius === 11) record.ringColors.push(this.strokeStyle); else if (this.strokeStyle === api.palette.highlight) record.focused = true; radius = undefined; return original.stroke.apply(this, args); };
        draw.fillRect = function (...args) { if (this.fillStyle === api.palette.cover.strip) record.strips++; return original.fillRect.apply(this, args); };
        draw.drawImage = function (...args) { record.images++; return original.drawImage.apply(this, args); };
        ink.length = 0; try { p.redraw(); return { ...record, ink: ink.slice() }; } finally { Object.assign(draw, original); }
      };
      try {
        const nine = freezeHome({ ...overflowing, today: { ...cards[1], id: 'today', name: 'Harbour Sprint', minutes: 22 }, rows: ['Recommended', 'Popular', 'New to you'].map((label, r) => ({
          id: `category-${r}`, label, cards: cards.slice(0, 3).map((card, i) => ({ ...card, id: `playlist:${r}/${i}`, name: `Host workout ${r}-${i}` })),
        })) });
        for (const profile of ['desktop', 'mobile', 'vr']) for (const feed of [nine, overflowing]) for (const view of [undefined, 'two-rows']) {
          globalThis.innerWidth = profile === 'mobile' ? 390 : 1600; globalThis.innerHeight = profile === 'mobile' ? 844 : 1000; menu.xr.active = profile === 'vr';
          const homeKit = api.createKit(menu, pc, { profile });
          try {
            const persistent = homeKit.add({ kind: 'plate', name: 'overflow-host-chrome', x: 800, y: 40, w: 75, h: 75, noMat: true, keep: true, onSelect() {} }); api.hoverTip(homeKit, persistent, 'Host chrome');
            const baseline = updates.size, before = new Set(updates), calls = [], input = freezeHome({ ...feed, view });
            const model = feed === nine ? freezeHome({ ...input, rows: input.rows.map((row, i) => i ? row : { ...row, cards: [input.today, ...row.cards] }) }) : input;
            const opened = new Set();
            const s = createHomeScreen({ kit: homeKit, menu }, { model: input, actions: { openPlaylist: (...args) => calls.push(args), joinFriend() {} } });
            const tick = () => { now += 50; for (const fn of updates) if (!before.has(fn)) fn(); };
            const settle = () => { for (let i = 0; i < 8; i++) tick(); };
            const expose = () => { for (const p of s.parts) { p.show = p.want = 1; if (p.target) p.target.hover = false; } };
            const bounds = p => { const panel = p.hoverPanel, L = homeKit.layout, vy = menu.xr.active ? Infinity : Math.tan(Math.PI / 6) / menu.context.pxAt(1), vx = vy * innerWidth / innerHeight;
              return { left: Math.max(L.left, 800 - vx, panel.x - panel.w / 2) + api.INNER, right: Math.min(L.right, 800 + vx, panel.x + panel.w / 2) - api.INNER, top: Math.max(L.top, 500 - vy, panel.y - panel.h / 2) + api.INNER, bottom: Math.min(L.bottom, 500 + vy, panel.y + panel.h / 2) - api.INNER }; };
            const hoverAll = () => {
              expose(); const available = s.parts.filter(p => (/^v2-card-\d+-\d+$/.test(p.name) || p.activityTile) && !p.hidden && !p.disabled);
              assert.ok(available.length, `${profile}/${view}: available hover cards`);
              for (const p of available) {
                for (const t of menu.hands.targets) t.hover = false;
                p.target.hover = p.target.live = true; tick(); settle(); const hover = find(s, 'v2-playlist-card'), b = bounds(p);
                assert.ok(!hover.hidden && hover.fade > .001 && hover.root.enabled, `${profile}/${view}/${p.name}: actual no-space/missing hover is NOT accepted; source=${JSON.stringify([p.x, p.y, p.w, p.h])}, bounds=${JSON.stringify(b)}, hover=${JSON.stringify([hover.x, hover.y, hover.w, hover.h, hover.hidden, hover.fade])}`);
                assert.ok(Math.min(hover.x + hover.w / 2, p.x + p.w / 2) - Math.max(hover.x - hover.w / 2, p.x - p.w / 2) <= .001 || Math.min(hover.y + hover.h / 2, p.y + p.h / 2) - Math.max(hover.y - hover.h / 2, p.y - p.h / 2) <= .001, `${profile}/${view}/${p.name}: hover must not intersect its OWN source`);
                assert.ok(hover.x - hover.w / 2 >= b.left - .01 && hover.x + hover.w / 2 <= b.right + .01 && hover.y - hover.h / 2 >= b.top - .01 && hover.y + hover.h / 2 <= b.bottom + .01, `${profile}/${view}/${p.name}: hover ${JSON.stringify([hover.x, hover.y, hover.w, hover.h])} outside panel/camera ${JSON.stringify(b)}`);
                const caption = paint(p), words = paint(hover).ink;
                assert.ok(caption.ink.every(it => Number(it.font.match(/([\d.]+)px/)?.[1]) >= homeKit.metrics.TEXT_MIN), `${profile}: captions respect text floor`);
                if (p.readPlaylist().name === 'Long supplied playlist') assert.ok(words.some(it => it.value === p.readPlaylist().name), `${profile}: hover restores full supplied caption`);
              }
              for (const t of menu.hands.targets) t.hover = false; settle();
            };
            const checkCarousel = () => {
              const panel = find(s, 'v2-workouts'), list = s.parts.filter(p => /^v2-card-\d+-\d+$/.test(p.name));
              assert.deepEqual(list.map(p => p.name), model.rows.flatMap((row, r) => row.cards.map((_, i) => `v2-card-${r}-${i}`)));
              assert.equal(api.getScrollRegions(menu).filter(r => r.owner === panel).length, 1);
              const hero = find(s, 'v2-hero'), focused = list.find(p => paint(p).focused), selected = focused.readPlaylist();
              const strip = focused.inputViewports[0];
              assert.ok(Math.hypot(focused.x - strip.x - strip.w / 2, focused.y - strip.y - strip.h / 2) < .01,
                `${profile}: the selected cover stays centered, including the first and last stops`);
              assert.equal(hero.readPlaylist().id, selected.id);
              assert.equal(hero.playlist.id, selected.id, 'Hover remains bound to displayed hero after scrolling');
              const title = paint(hero).ink;
              assert.equal(title.map(t => t.value).join(' '), selected.minutes == null ? selected.name : `${selected.name} ● ${selected.minutes} min`);
              assert.ok(title.every(t => Number(t.font.match(/([\d.]+)px/)?.[1]) === homeKit.metrics.BODY));
              select(hero); assert.deepEqual(calls.at(-1), [selected.id, hero, 'pointer']);
              assert.equal(list.filter(p => !p.hidden && !p.peeking).length, 3, 'Three whole roulette covers');
              if (profile !== 'mobile') assert.equal(panel.w, homeKit.layout.columns([360, 760, 360])[1].w);
              assert.equal(panel.carouselAxis, 'x');
              if (profile === 'mobile') {
                assert.ok(Math.abs(strip.y + strip.h - (panel.y + panel.h / 2 - api.INNER)) < .01,
                  'Phone roulette ends at the bottom inset');
                assert.ok(hero.y + hero.h / 2 + homeKit.metrics.TARGET_GAP <= strip.y + .01,
                  'Phone hero and its title clear the roulette');
              }
              for (const p of list) {
                if (profile === 'vr') assert.ok(p.panel === panel, `${p.name} stays on the workouts plane even outside the visible strip`);
                assert.ok(Math.min(p.w, p.h) >= homeKit.metrics.TARGET_MIN);
                if (p.hidden) continue;
                const result = paint(p), n = calls.length;
                assert.equal(result.images, 1); assert.equal(result.arcs, 2);
                if (p.peeking) {
                  assert.ok(p.disabled && p.target.disabled, 'Partial covers are decorative');
                  const original = draw.createLinearGradient, stops = [];
                  draw.createLinearGradient = () => ({ addColorStop: (at, color) => stops.push([at, color]) });
                  try { p.redraw(); } finally { draw.createLinearGradient = original; }
                  for (const edge of [0, 1]) assert.ok(stops.some(([at, color]) => at === edge && color === 'rgba(0,0,0,0)'), 'Both roulette edges fade to transparent');
                  select(p); assert.equal(calls.length, n); continue;
                }
                const clip = p.inputViewports[0];
                assert.ok(p.x - p.w / 2 >= clip.x - .01 && p.x + p.w / 2 <= clip.x + clip.w + .01 &&
                  p.y - p.h / 2 >= clip.y - .01 && p.y + p.h / 2 <= clip.y + clip.h + .01, `${p.name}: fully contained before opening`);
                const [r, i] = p.name.split('-').slice(2).map(Number), row = model.rows[r], card = row.cards[i];
                assert.equal(result.ink.length, 0, 'Thumbnail leaves the title to the hover card');
                assert.equal(p.readPlaylist().name, card.name);
                assert.ok(!p.disabled && !p.target.disabled); select(p);
                assert.equal(calls.length, n + 1); assert.deepEqual(calls.at(-1), [card.id, p, 'pointer']); opened.add(p.name);
              }
              const first = list[0], v = first.scrollViewports[0], prev = find(s, 'v2-carousel-prev'), next = find(s, 'v2-carousel-next');
              const m = homeKit.metrics, gap = m.TARGET_GAP, vertical = panel.carouselAxis === 'y';
              if (vertical) {
                assert.ok(prev.y + prev.h / 2 + gap <= v.y + .01 && next.y - next.h / 2 - gap >= v.y + v.h - .01, 'Vertical arrows sit at strip ends with the native gap');
                for (const arrow of [prev, next]) assert.ok(Math.abs(arrow.x - (v.x + v.w / 2)) < .01, 'Vertical arrows align with the strip');
              } else {
                assert.ok(prev.x + prev.w / 2 + gap <= v.x + .01 && next.x - next.w / 2 - gap >= v.x + v.w - .01, 'Horizontal arrows sit at strip ends with the native gap');
                for (const arrow of [prev, next]) assert.ok(Math.abs(arrow.y - (v.y + v.h / 2)) < .01, 'Horizontal arrows align with the strip');
              }
              assert.equal(s.parts.filter(p => /^v2-carousel-(prev|next)$/.test(p.name)).length, 2);
              assert.ok(v.x >= panel.x - panel.w / 2 + api.INNER - .01 && v.x + v.w <= panel.x + panel.w / 2 - api.INNER + .01 && v.y >= panel.y - panel.h / 2 + api.INNER - .01 && v.y + v.h <= panel.y + panel.h / 2 - api.INNER + .01, 'Enlarged strip remains inside the native panel padding');

              for (const p of [prev, next]) assert.ok(p.w >= homeKit.metrics.TARGET_MIN && p.h >= homeKit.metrics.TARGET_MIN);
              hoverAll();
            };
            expose(); checkCarousel();
            // Exercise the shared snap through the registered native gesture region.
            const panel = find(s, 'v2-workouts'), tiles = s.parts.filter(p => /^v2-card-\d+-\d+$/.test(p.name));
            const region = api.getScrollRegions(menu).find(r => r.owner === panel);
            assert.ok(region, `${profile}: actual Workouts panel owns its registered region`);
            assert.equal(region.axis, 'x');
            for (const method of ['beginDrag', 'dragBy', 'endDrag', 'cancelDrag']) assert.equal(typeof region[method], 'function');
            const coordinate = p => region.axis === 'x' ? p.x : p.y, viewport = region.viewports[0];
            const leading = region.axis === 'x' ? viewport.x : viewport.y, center = leading + (region.axis === 'x' ? viewport.w : viewport.h) / 2;
            const stride = coordinate(tiles[1]) - coordinate(tiles[0]), indexAtCenter = () => {
              const nearest = tiles.reduce((a, b) => Math.abs(coordinate(a) - center) < Math.abs(coordinate(b) - center) ? a : b);
              return tiles.indexOf(nearest) + (center - coordinate(nearest)) / stride;
            };
            const finishCarousel = () => {
              for (let frame = 0; frame < 60; frame++) tick();
              const at = indexAtCenter(), p = tiles[Math.round(at)];
              assert.ok(Math.abs(at - Math.round(at)) < .001, 'Finite throw/ease finishes at a real integer center within 60x50ms');
              assert.ok(!p.hidden && !p.disabled && !p.target.disabled, 'Settled center is a whole eligible native card');
              const focused = tiles.filter(t => paint(t).focused);
              assert.equal(focused.length, 1, 'Exactly one card selected');
              const selected = tiles.indexOf(focused[0]);
              assert.equal(Math.round(at), selected, 'Center every selection, including both endpoints');
              assert.equal(tiles.filter(t => !t.hidden && !t.peeking).length, 3, 'Preserve three whole cards at both ends');
              assert.equal(focused[0].readPlaylist().id, find(s, 'v2-hero').readPlaylist().id);
              return focused[0];
            };
            assert.ok(stride > 0 && region.contains(viewport.x + viewport.w / 2, viewport.y + viewport.h / 2));
            const truth = JSON.stringify(model);
            assert.ok(finishCarousel() === tiles[0], 'Start on the newest supplied playlist');
            assert.equal(coordinate(tiles[1]), center + stride, 'Next older playlist follows to the right or below');
            assert.ok(Math.abs(coordinate(tiles.at(-1)) - center + stride) < .01, 'Last playlist fills the opposite slot without a duplicate');
            select(find(s, 'v2-carousel-prev')); assert.equal(finishCarousel(), tiles.at(-1));
            select(find(s, 'v2-carousel-next')); assert.equal(finishCarousel(), tiles[0]);
            for (const direction of [-1, 1]) {
              assert.equal(region.beginDrag(now), true); now += 100;
              assert.equal(region.dragBy(direction * stride, now), true);
              assert.equal(region.endDrag(now), true);
              assert.equal(finishCarousel(), direction < 0 ? tiles.at(-1) : tiles[0]);
            }
            select(find(s, 'v2-carousel-next')); assert.equal(finishCarousel(), tiles[1]);
            if (profile === 'vr') for (const p of tiles) assert.ok(Math.abs(p.inner.node.getLocalEulerAngles().y) < .001, 'Actual VR inner meshes remain coplanar');
            // Build a deliberate HALF-CROPPED native card instead of relying on incidental endpoint peeks.
            const edge = tiles.find(p => !p.hidden && !p.disabled);
            let delta = coordinate(edge) - leading;
            if (Math.abs(delta / stride - Math.round(delta / stride)) < .02) delta += edge.w * .17;
            assert.equal(region.beginDrag(now), true); now += 20; assert.equal(region.dragBy(delta, now), true);
            assert.ok(tiles.filter(p => !p.hidden).every(p => p.disabled && p.target.disabled), 'Direct drag mutes all actual native card selections');
            const cancelledAt = indexAtCenter();
            assert.ok(Math.abs(cancelledAt - Math.round(cancelledAt)) > .01, 'This is a REAL fractional content offset');
            assert.equal(region.cancelDrag(), true);
            assert.ok(!edge.hidden && edge.root.enabled && edge.peeking && edge.disabled && edge.target.disabled, 'Half-cropped native card stays visible but disabled after cancellation');
            for (const p of tiles.filter(p => !p.hidden && !p.peeking)) assert.ok(!p.disabled && !p.target.disabled, 'Cancellation restores only whole cards');
            const cancelledCalls = calls.length; select(edge); for (let frame = 0; frame < 60; frame++) tick();
            assert.equal(calls.length, cancelledCalls); assert.ok(Math.abs(indexAtCenter() - cancelledAt) < .001, 'Partial callback is inert even after busyfalse');
            select(find(s, 'v2-carousel-prev'));
            if (finishCarousel() === tiles[0]) { select(find(s, 'v2-carousel-next')); assert.equal(finishCarousel(), tiles[1]); }
            const throwStart = indexAtCenter(), throwCalls = calls.length;
            assert.equal(region.beginDrag(now), true); now += 20; assert.equal(region.dragBy(stride / 2, now), true); assert.equal(region.endDrag(now), true);
            const releasedAt = indexAtCenter(); assert.ok(releasedAt > throwStart && Math.abs(releasedAt - Math.round(releasedAt)) > .01);
            const promoted = finishCarousel(); assert.ok(indexAtCenter() > releasedAt, 'Recent real release produces actual finite throw travel before snap');
            assert.equal(calls.length, throwCalls, 'Throw/snap never opens a playlist');
            const [focusRow, focusCard] = promoted.name.match(/^v2-card-(\d+)-(\d+)$/).slice(1).map(Number);
            s.update(freezeHome({ ...model, rows: model.rows.map((row, r) => r !== focusRow ? row : {
              ...row, label: 'Updated', cards: row.cards.map((card, i) => i === focusCard ? { ...card, disabled: true } : card),
            }) }));
            assert.ok(promoted.disabled && promoted.target.disabled);
            assert.equal(promoted.readPlaylist().disabled, true);
            select(promoted); assert.equal(calls.length, throwCalls, 'Host-disabled centered card cannot open');
            for (const completed of [false, true, null]) {
              const publication = freezeHome({ ...model, rows: model.rows.map((row, r) => ({ ...row, cards: row.cards.map((card, i) => r === focusRow && i === focusCard ? { ...card, completed } : card) })) });
              s.update(publication); assert.equal(find(s, promoted.name), promoted); assert.equal(promoted.readPlaylist().completed, completed);
              { const r = paint(promoted); assert.equal(r.arcs, completed == null ? 0 : 2, 'Unknown completion never paints a fake ring'); assert.deepEqual(r.ringColors, completed == null ? [] : [completed ? api.palette.cover.check : api.palette.cover.checkOff], 'Known false/true completion uses its own supplied ring state'); }
              assert.equal(calls.length, throwCalls);
            }
            s.update(model); assert.equal(JSON.stringify(model), truth); const idle = uploads.length;
            for (let frame = 0; frame < 10; frame++) tick(); assert.equal(uploads.length, idle, 'Settled native carousel has no idle texture uploads');
            const oldParts = s.parts.slice(), oldTargets = oldParts.map(p => p.target), row = model.rows[0];
            s.update({ ...model, rows: [{ ...row, cards: row.cards.map((c, i) => i === 0 ? { ...c, name: 'Host updated title' } : c) }, ...model.rows.slice(1)] });
            oldParts.forEach((p, i) => { assert.equal(s.parts[i], p); assert.equal(p.target, oldTargets[i]); }); assert.equal(find(s, 'v2-card-0-0').readPlaylist().name, 'Host updated title');
            s.update(model);
            for (const direction of ['next', 'prev']) {
              const arrow = find(s, `v2-carousel-${direction}`); let moves = 0;
              const total = tiles.length, startCard = finishCarousel();
              while (!arrow.disabled && moves++ < total) { select(arrow); tick(); const movingTiles = s.parts.filter(p => /^v2-card-\d+-\d+$/.test(p.name) && !p.hidden); assert.ok(movingTiles.length && movingTiles.every(p => p.disabled && p.target.disabled), 'Moving roulette tiles cannot select'); for (const p of movingTiles) { const r = paint(p), n = calls.length; assert.equal(r.images, 1); assert.equal(r.arcs, 2); select(p); assert.equal(calls.length, n, 'Busy painting never restores input'); } settle(); expose(); checkCarousel(); }
              assert.ok(!arrow.disabled && !arrow.target.disabled, `${profile}: ${direction} stays available after a full lap`);
              assert.equal(finishCarousel(), startCard, `${profile}: ${direction} wraps to the same card`);
            }
            for (const tile of tiles) assert.equal(tile.panel, find(s, 'v2-workouts'), `${profile}: partial cards must render above Workouts, not behind it`);
            assert.equal(opened.size, tiles.length, 'Every supplied card opens directly when fully visible');
            if (profile === 'mobile') { select(find(s, 'v2-tab-community')); expose(); }
            const friends = s.parts.filter(p => /^v2-friend-friend-/.test(p.name)); assert.equal(friends.length, 12);
            const checkFriends = () => {
              const visible = friends.filter(p => !p.hidden); assert.ok(visible.length > 0 && visible.length < friends.length);
              for (const p of visible) {
                const v = p.inputViewports[0]; assert.equal(p.peek, 0); assert.deepEqual(p.scrollViewports, p.inputViewports);
                assert.ok(p.y - p.h / 2 >= v.y - .01 && p.y + p.h / 2 <= v.y + v.h + .01, `${profile}: whole settled Friends card ${p.name}`);
                let fades = 0; const gradient = draw.createLinearGradient; draw.createLinearGradient = (...args) => { fades++; return gradient.apply(draw, args); };
                try { p.redraw(); } finally { draw.createLinearGradient = gradient; } assert.equal(fades, 0, 'Whole settled Friends row does not fade');
              }
              const up = find(s, 'v2-friends-up'), down = find(s, 'v2-friends-down'), bottom = Math.max(...visible.map(p => p.y + p.h / 2));
              assert.equal(up.y, down.y); assert.equal((up.x + down.x) / 2, find(s, 'v2-community').x); assert.ok(up.y - up.h / 2 - bottom >= homeKit.metrics.TARGET_GAP);
            };
            checkFriends();
            for (const direction of ['down', 'up']) { const arrow = find(s, `v2-friends-${direction}`); let moves = 0; while (!arrow.disabled && moves++ < 12) { select(arrow); settle(); expose(); checkFriends(); } assert.ok(arrow.disabled); }
            if (profile === 'mobile') { select(find(s, 'v2-tab-workouts')); expose(); checkCarousel(); }
            const current = s.parts.slice(), retiringOwner = find(s, 'v2-workouts'), retiringRegion = api.getScrollRegions(menu).find(r => r.owner === retiringOwner);
            assert.ok(retiringRegion); assert.equal(retiringRegion.beginDrag(now), true); now += 20; assert.equal(retiringRegion.dragBy(stride / 3, now), true);
            const retiredArrow = find(s, 'v2-carousel-next'), retiredCard = current.find(p => /^v2-card-\d+-\d+$/.test(p.name) && !p.hidden);
            s.remove(); s.remove(); assert.ok(current.every(p => p.removing || !p.alive)); assert.ok(persistent.alive && !persistent.removing); assert.equal(updates.size, baseline);
            assert.ok(!api.getScrollRegions(menu).some(r => current.includes(r.owner)), 'Removal prunes actual screen-owned gesture regions');
            assert.equal(retiringRegion.beginDrag(now), false); assert.equal(retiringRegion.dragBy(stride, now + 20), false); assert.equal(retiringRegion.endDrag(now + 20), false); assert.equal(retiringRegion.scrollBy(stride), false); assert.equal(retiringRegion.cancelDrag(), false);
            const staleCalls = calls.length, staleUploads = uploads.length; select(retiredArrow); select(retiredCard);
            for (let frame = 0; frame < 10; frame++) tick(); assert.equal(calls.length, staleCalls); assert.equal(uploads.length, staleUploads, 'Removed drag/stale callbacks cannot keep painting or opening playlists');
          } finally { homeKit.dispose(); }
          assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
        }
        // 72h: actual viewport-derived capacity, approved subpixel rounding and adjacent detail space.
        for (const [width, height] of [[1280, 800], [1600, 1000], [1920, 1080], [2560, 1080]]) {
          globalThis.innerWidth = width; globalThis.innerHeight = height; menu.xr.active = false; const scoped = api.createKit(menu, pc, { profile: 'desktop' });
          try {
            const chrome = scoped.add({ kind: 'plate', name: 'adjacent-home-host', x: 800, y: 40, w: 75, h: 75, noMat: true, keep: true }); api.hoverTip(scoped, chrome, 'Host'); const before = new Set(updates), m = scoped.metrics, samples = Array.from({ length: 10 }, (_, i) => ({ ...cards[i % cards.length], id: `adjacent:${i}`, name: `Host tile ${i}`, hover: { summary: 'Host eight-song summary', songs: Array.from({ length: 8 }, (_, j) => ({ id: `adjacent:song/${j}`, title: `Host song ${j}`, length: '3:00' })) } })), supplied = freezeHome({ ...overflowing, today: undefined, rows: overflowing.rows.map(row => ({ ...row, cards: samples })) });
            const s = createHomeScreen({ kit: scoped, menu }, { model: supplied, actions: { openPlaylist() {}, joinFriend() {} } }); s.reveal({ delay: 0 }); for (const p of s.parts) { p.show = p.want = 1; if (p.target) p.target.hover = false; } const panel = find(s, 'v2-workouts'), tiles = s.parts.filter(p => /^v2-card-\d+-\d+$/.test(p.name)), first = tiles.find(p => p.name === 'v2-card-0-0'), v = first.inputViewports[0], nominal = Math.max(first.h * 1.3, m.TEXT_MIN * 9);
            assert.ok(panel.columns >= 1 && panel.columns <= 9, 'Single approximate-nine strip preserves native floors');
            assert.equal(tiles.length, supplied.rows.reduce((n, row) => n + row.cards.length, 0));
            assert.equal(s.parts.filter(p => p.name === 'v2-hero').length, 1);
            assert.ok(paint(find(s, 'v2-hero')).ink.some(t => t.value === samples[0].name && Number(t.font.match(/([\d.]+)px/)?.[1]) === m.BODY));
            assert.equal(panel.columns, Math.max(1, Math.floor((v.w + m.TARGET_GAP) / (first.w + m.TARGET_GAP))), 'Capacity derives from actual card geometry');
            for (const p of tiles.filter(p => !p.hidden)) { const crop = p.inputViewports.find(v => p.y - p.h / 2 >= v.y - .01 && p.y + p.h / 2 <= v.y + v.h + .01); if (p.peeking) { assert.ok(p.disabled && p.target.disabled); const actual = paint(p); assert.equal(actual.arcs, 2); assert.equal(actual.images, 1); } else { assert.ok(crop && !p.disabled && !p.target.disabled && p.w >= m.TARGET_MIN && p.h >= m.TARGET_MIN && p.x - p.w / 2 >= crop.x - .01 && p.x + p.w / 2 <= crop.x + crop.w + .01 && p.y - p.h / 2 >= crop.y - .01 && p.y + p.h / 2 <= crop.y + crop.h + .01); assert.equal(paint(p).ink.length, 0, 'Strip uses artwork only'); } }
            let fittedMiddle = false; for (const p of tiles.filter(p => !p.hidden && !p.disabled)) { for (const t of menu.hands.targets) t.hover = false; p.target.hover = p.target.live = true; for (let frame = 0; frame < 4; frame++) { now += 50; for (const fn of updates) if (!before.has(fn)) fn(); } const hover = find(s, 'v2-playlist-card'), L = scoped.layout, vy = Math.tan(Math.PI / 6) / menu.context.pxAt(1), vx = vy * width / height, b = { left: Math.max(L.left, 800 - vx, panel.x - panel.w / 2) + api.INNER, right: Math.min(L.right, 800 + vx, panel.x + panel.w / 2) - api.INNER, top: Math.max(L.top, 500 - vy, panel.y - panel.h / 2) + api.INNER, bottom: Math.min(L.bottom, 500 + vy, panel.y + panel.h / 2) - api.INNER };
              assert.ok(!hover.hidden && hover.fade > .001 && hover.root.enabled, `${width}/${p.name}: no-space/missing hover must be reported, not blessed`); assert.ok(hover.x - hover.w / 2 >= b.left - .01 && hover.x + hover.w / 2 <= b.right + .01 && hover.y - hover.h / 2 >= b.top - .01 && hover.y + hover.h / 2 <= b.bottom + .01); assert.ok(Math.min(hover.x + hover.w / 2, p.x + p.w / 2) <= Math.max(hover.x - hover.w / 2, p.x - p.w / 2) + .001 || Math.min(hover.y + hover.h / 2, p.y + p.h / 2) <= Math.max(hover.y - hover.h / 2, p.y - p.h / 2) + .001);
              assert.ok(paint(hover).ink.some(t => t.value === p.readPlaylist().name), 'Hover identifies each thumbnail');
              const right = p.x + p.w / 2 + m.TARGET_GAP + hover.w <= b.right, left = p.x - p.w / 2 - m.TARGET_GAP - hover.w >= b.left, above = p.y - p.h / 2 - m.TARGET_GAP - b.top, below = b.bottom - p.y - p.h / 2 - m.TARGET_GAP; if (right || left) assert.ok(Math.abs(hover.x - (p.x + (right ? 1 : -1) * (p.w / 2 + m.TARGET_GAP + hover.w / 2))) < .001, 'Preserve right-then-left priority'); else assert.ok(Math.abs(hover.y - (p.y + (below >= above ? 1 : -1) * (p.h / 2 + m.TARGET_GAP + hover.h / 2))) < .001);
              const label = Math.round((m.BODY + m.TEXT_MIN) / 2), fixed = api.INNER * 2 + Math.round(m.H3 * 1.3) + Math.round(label * 1.4) + 8, rowH = Math.round(label * 1.5), room = right || left ? b.bottom - b.top : Math.max(above, below), rows = Math.min(6, Math.floor((room - fixed) / rowH)); assert.ok(rows >= 2); assert.ok(Math.abs(hover.h - (fixed + rows * rowH)) < .001, 'Detail rows fit the chosen adjacent space, not full panel height'); if (width === 1600) fittedMiddle = true;
            } if (width === 1600) assert.ok(fittedMiddle, 'The1600 middle row/column exercises three-detail-row adjacent fit'); s.remove(); s.remove(); assert.equal(updates.size, before.size);
          } finally { scoped.dispose(); } assert.ok(menu.hands.targets.length === 1 && menu.hands.targets[0] === hostTarget); assert.equal(updates.size, 0);
        }
        // Resize one Home across the compact threshold, including identical aspect ratios.
        menu.xr.active = false; globalThis.innerWidth = 568; globalThis.innerHeight = 320;
        const responsive = api.createKit(menu, pc);
        const previousMedia = globalThis.matchMedia;
        try {
          let opened, coarse = true;
          globalThis.matchMedia = query => ({ matches: query === '(pointer: coarse)' && coarse });
          const s = createHomeScreen({ kit: responsive, menu }, { model: nine, actions: { openPlaylist(id) { opened = id; } } });
          s.reveal({ delay: 0 });
          for (const [w, h, pointer, compact, xr = false] of [
            [568,320,'coarse',true], [850,390,'coarse',true], [915,412,'coarse',true], [810,412,'coarse',true],
            [900,405,'coarse',true], [909,409,'coarse',true], [909,409,'fine',false], [909,409,'coarse',false,true],
            [1800,730,'fine',false], [1280,720,'fine',false], [1366,768,'fine',false], [1440,900,'fine',false],
            [1600,1000,'fine',false], [1920,1080,'fine',false], [1920,1080,'coarse',false], [640,360,'coarse',true]]) {
            coarse = pointer === 'coarse'; menu.xr.active = xr;
            globalThis.innerWidth = w; globalThis.innerHeight = h; s.update(nine);
            for (const name of ['v2-hero', 'v2-carousel-prev', 'v2-carousel-next'])
              assert.equal(s.parts.some(p => p.name === name), !compact, `${w}x${h}: ${name}`);
            assert.equal(s.parts.some(p => p.name === 'v2-focus-title'), compact);
            if (compact) {
              const focus = find(s, 'v2-card-0-0');
              assert.ok(focus.w > 400 && focus.w === focus.h && !focus.disabled);
              opened = null; select(focus); assert.equal(opened, nine.today.id);
            }
          }
          s.remove();
        } finally {
          if (previousMedia === undefined) delete globalThis.matchMedia;
          else globalThis.matchMedia = previousMedia;
          responsive.dispose();
        }
        // Automatic portrait layout uses the phone stack, unlike the explicit mobile profile.
        menu.xr.active = false; globalThis.innerWidth = 390; globalThis.innerHeight = 844;
        const phone = api.createKit(menu, pc);
        try {
          assert.ok(phone.metrics.phonePortrait);
          const s = createHomeScreen({ kit: phone, menu }, { model: nine, actions: { openPlaylist() {} } });
          s.reveal({ delay: 0 });
          const hero = find(s, 'v2-hero'), tiles = s.parts.filter(p => /^v2-card-\d+-\d+$/.test(p.name));
          assert.equal(hero.readPlaylist().id, nine.today.id);
          assert.deepEqual(tiles.map(p => p.readPlaylist().id), [nine.today.id, ...nine.rows.flatMap(row => row.cards.map(card => card.id))]);
          assert.ok(!s.parts.some(p => /^v2-carousel-(prev|next)$/.test(p.name)), 'Phone roulette has no arrows');
          assert.ok(tiles.every(p => Math.min(p.w, p.h) > 76.5), 'Phone covers grow beyond the old arrow layout');
          const { centre, bottom, inset } = phone.layout;
          const oldBand = Math.min(bottom - inset - centre.top, centre.w + 200);
          assert.equal(hero.w, centre.w - 2 * api.INNER);
          assert.equal(hero.h, oldBand - 2 * api.INNER - phone.metrics.TARGET_GAP - 76.5, 'Larger covers preserve phone hero height');
          s.remove();
          const bars = api.buildHomeV2Bars({ kit: phone, menu }, { selected: 'lobby' });
          assert.ok(bars.some(p => p.name === 'v2-hamburger'), 'Lobby uses phone navigation');
          const lobby = createComingSoonScreen({ kit: phone, menu }, { model: { name: 'v2-lobby' } });
          const [panel] = lobby.parts;
          assert.equal(panel.w, centre.w);
          assert.equal(panel.y - panel.h / 2, centre.top);
          assert.equal(panel.y + panel.h / 2, bottom - inset);
          lobby.remove();
          bars.forEach(p => phone.remove(p));
          const recBars = api.buildHomeV2Bars({ kit: phone, menu }, { selected: 'recordings' });
          assert.ok(recBars.some(p => p.name === 'v2-hamburger'));
          const rec = createRecordingsScreen({ kit: phone, menu }, {
            model: { capability: 'unavailable', status: 'ready', tab: 'library', slots: [], emptyTitle: 'Unavailable' },
            actions: { changeTab: () => assert.fail('Unavailable recording action') }
          });
          const summary = rec.parts.find(p => p.name === 'rec-summary');
          assert.equal(summary.w, centre.w);
          assert.equal(summary.y + summary.h / 2, bottom - inset);
          assert.ok(rec.parts.find(p => p.name === 'rec-tab-playback').target.disabled);
          rec.remove();
          const other = createComingSoonScreen({ kit: phone, menu });
          assert.equal(other.parts[0].h, centre.h, 'Other placeholders keep their original height');
          other.remove();
        } finally { phone.dispose(); }
        // Automatic layout/profile replacement still uses one kit and keeps chrome.
        menu.xr.active = false; globalThis.innerWidth = 1600; globalThis.innerHeight = 1000;
        const auto = api.createKit(menu, pc);
        try {
          const persistent = auto.add({ kind: 'plate', name: 'profile-host-chrome', x: 800, y: 40, w: 75, h: 75, noMat: true, keep: true });
          const s = createHomeScreen({ kit: auto, menu }, { model: overflowing, actions: { openPlaylist() {} } }); s.reveal({ delay: 0 });
          for (const profile of ['mobile', 'vr', 'desktop']) { const prior = s.parts.slice(); menu.xr.active = profile === 'vr'; globalThis.innerWidth = profile === 'mobile' ? 390 : 1600; globalThis.innerHeight = profile === 'mobile' ? 844 : 1000; s.update(overflowing); assert.equal(auto.metrics.id, profile); assert.ok(prior.every(p => p.removing || !p.alive)); assert.ok(s.parts.every(p => p.alive && !p.removing)); assert.equal(new Set(menu.hands.targets.map(t => t.name)).size, menu.hands.targets.length); }
          s.remove(); s.remove(); assert.ok(persistent.alive && !persistent.removing);
        } finally { auto.dispose(); }
      } finally {
        globalThis.performance = saved.performance; if (saved.width === undefined) delete globalThis.innerWidth; else globalThis.innerWidth = saved.width; if (saved.height === undefined) delete globalThis.innerHeight; else globalThis.innerHeight = saved.height;
        menu.context.camera = saved.camera; menu.context.pxAt = saved.pxAt; menu.xr.active = saved.xr; if (saved.drawImage === undefined) delete draw.drawImage; else draw.drawImage = saved.drawImage;
      }
      assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
    }
    console.log('Shared Home panel-bound hover/masked peek+busy overlays/BODY captions/whole Friends endpoints/profile-switch regressions passed (source-only).');
    // Library is a separate public body on that same native kit boundary, not a host/service clone.
    const libraryModel = freezeHome({ query: '', filter: 'recent', row: 0, results: [homeCard] });
    for (const profile of ['desktop', 'mobile', 'vr']) {
      const libraryKit = api.createKit(menu, pc, { profile });
      try {
        const calls = [], actions = { openResult: (...args) => calls.push(['select', ...args]),
          rememberPosition: (...args) => calls.push(['position', ...args]),
          setFilter: id => calls.push(['filter', id]) };
        const persistent = libraryKit.add({ kind: 'plate', name: 'host-library-chrome', x: 800, y: 40,
          w: 75, h: 75, noMat: true, keep: true, onSelect() {} });
        api.hoverTip(libraryKit, persistent, 'Host chrome tooltip');
        const kitUpdates = updates.size;
        ink.length = 0;
        const firstLibrary = createLibraryScreen({ kit: libraryKit, menu }, { model: libraryModel, actions });
        assert.ok(firstLibrary.parts.length > 0);
        for (const method of ['reveal', 'update', 'remove']) assert.equal(typeof firstLibrary[method], 'function');
        assert.ok(!firstLibrary.parts.some(part => /top-bar|bottom-bar/.test(part.name)), 'Library does not rebuild host chrome');
        assert.ok(firstLibrary.parts.every(part => [part.x, part.y, part.w, part.h].every(Number.isFinite)), `${profile}: finite Library geometry`);
        assert.ok(ink.some(row => row.value === homeCard.name), `${profile}: supplied Library card caption`);
        const originalParts = firstLibrary.parts.slice();
        firstLibrary.update(libraryModel);
        assert.deepEqual(firstLibrary.parts, originalParts, 'Unchanged Library snapshot retains native hold targets');
        const card = firstLibrary.parts.find(part => part.name === 'search-result-0');
        assert.ok(card?.target, 'Library retains the authored native card target');
        card.show = card.want = 1; card.target.onSelect('ray');
        assert.deepEqual(calls.at(-1), ['select', homeCard.id, card, 'ray'], 'Library intent forwards actual stable ID/part/input synchronously');
        assert.deepEqual(calls.at(-2), ['position', 'recent', 0]);
        const disabledModel = freezeHome({ ...libraryModel, results: [{ ...homeCard, name: 'New Mix', disabled: true }] });
        ink.length = 0; firstLibrary.update(disabledModel);
        assert.equal(firstLibrary.parts.find(part => part.name === card.name), card, 'Display/availability update does not replace a hold target');
        assert.ok(ink.some(row => row.value === 'New Mix'), 'Changed supplied caption repaints');
        const disabledCalls = calls.length;
        card.show = card.want = 1; card.target.onSelect('ray');
        assert.equal(calls.length, disabledCalls, 'Disabled Library entry cannot call host services');
        firstLibrary.update(libraryModel);
        const beforeStatusCalls = calls.length;
        for (const [state, title] of [[{}, 'No workouts found'], [{ loading: true }, 'Searching…'], [{ error: 'Host detail' }, 'Host detail']]) {
          ink.length = 0;
          firstLibrary.update({ ...libraryModel, results: [], ...state });
          assert.ok(ink.some(row => row.value === title), `${profile}: Library ${title}`);
          assert.ok(!firstLibrary.parts.some(part => /^search-result-/.test(part.name)), 'Empty Library has no card targets');
          assert.equal(calls.length, beforeStatusCalls, 'Library rendering does not execute an action');
        }
        if (profile !== 'mobile') {
          for (const name of ['search-filters', 'search-results']) {
            assert.ok(firstLibrary.parts.some(p => p.name === name), `${profile}: Library retains ${name} panel`);
          }
          const feeds = firstLibrary.parts.filter(p => /^search-radio-/.test(p.name));
          assert.equal(feeds.length, 6, 'Radio Stations is listed only when stations are supplied');
          feeds[3].show = feeds[3].want = 1; feeds[3].target.onSelect('pointer');
          assert.deepEqual(calls.at(-1), ['filter', 'popular']);
        }
        firstLibrary.update(libraryModel);
        if (profile !== 'mobile') {
          // gtj6w F2: hiding the keyboard (or leaving the field) keeps the typed text, like Search, and never searches.
          let entry = null; const queries = [];
          const typed = createLibraryScreen({ kit: libraryKit, menu }, { model: libraryModel, actions: { ...actions,
            setQuery: q => queries.push(q), requestQuery: options => { entry = options; return () => {}; } } });
          typed.reveal({ delay: 0 });
          const field = typed.parts.find(part => part.name === 'search-field');
          const select = () => { entry = null; field.show = field.want = 1; field.target.onSelect('ray'); assert.ok(entry, `${profile}: Library field opens text entry`); };
          select(); entry.onChange('lib keep'); entry.onCancel('lib keep');
          select(); assert.equal(entry.value, 'lib keep', `${profile}: Library keeps hidden-keyboard text for the next open`);
          entry.onCancel('lib keep'); assert.deepEqual(queries, [], 'Hiding the Library keyboard does not search');
          typed.update({ ...libraryModel, query: 'host query' });
          select(); assert.equal(entry.value, 'host query', 'A new host query replaces the kept draft');
          entry.onSubmit('lib done'); assert.deepEqual(queries, ['lib done']);
          typed.remove();
        }
        const candidate = createLibraryScreen({ kit: libraryKit, menu }, { model: libraryModel, actions: {} });
        candidate.reveal({ delay: 0 });
        const inactive = candidate.parts.find(part => part.name === 'search-result-0');
        assert.ok(inactive && (!inactive.target || inactive.disabled || inactive.target.disabled), 'Missing selection action gates the Library affordance');
        assert.equal(new Set(menu.hands.targets.map(target => target.name)).size, menu.hands.targets.length, 'Staged Library targets remain unique on ONE kit');
        firstLibrary.remove(); firstLibrary.remove();
        assert.ok(candidate.parts.every(part => part.alive && !part.removing), 'Old Library cleanup leaves staged candidate alive');
        const candidateParts = candidate.parts.slice(); candidate.remove(); candidate.remove();
        assert.ok(candidateParts.every(part => part.removing || !part.alive));
        assert.ok(persistent.alive && !persistent.removing, 'Library cleanup leaves persistent host chrome alive');
        assert.equal(updates.size, kitUpdates, 'Only host kit/shared-helper ticks survive Library cleanup');
        const removedCalls = calls.length; card.target.onSelect('pointer');
        assert.equal(calls.length, removedCalls, 'Removed Library cannot invoke host action');
      } finally { libraryKit.dispose(); }
      assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
    }
    console.log('Shared Library public model/input/update/staged-lifetime checks passed (source-only).');
    // Radio Stations: the same Library and Preview bodies on the same native kit.
    assert.deepEqual(STATION_IDS, ['warm-up-wave', 'chill-flow', 'pulse-pop', 'neon-drive', 'hip-hop-heat', 'k-pop-power', 'otaku-arena', 'level-up', 'riff-riot', 'bass-drop', 'peak-hour', 'eras-80s', 'eras-90s', 'eras-2000s', 'eras-2010s', 'eras-2020s']);
    assert.deepEqual(stationResults([...radioStations].reverse()).map(r => r.id), [...STATION_IDS], 'Stations keep the pinned order');
    assert.ok(stationResults(radioStations).every(r => r.completed === null && r.station === true));
    assert.deepEqual(stationResults(radioStations).filter(r => r.disabled).map(r => [r.id, r.chartLabel]), [['pulse-pop', 'Off air today']]);
    for (const profile of ['desktop', 'mobile', 'vr']) {
      const radioKit = api.createKit(menu, pc, { profile });
      try {
        const calls = [], notices = [], record = name => (...args) => calls.push([name, ...args]);
        radioKit.onPremiumNotice = message => notices.push(message);
        const press = (part, origin = 'ray') => { part.show = part.want = 1; part.target.onSelect(origin); };
        const paintedPart = part => {
          const arc = draw.arc; let arcs = 0; ink.length = 0;
          draw.arc = (...args) => { arcs++; return arc.apply(draw, args); };
          try { part.redraw(); } finally { draw.arc = arc; }
          return { arcs, values: ink.map(row => row.value) };
        };
        const plain = createLibraryScreen({ kit: radioKit, menu }, { model: { ...libraryModel, results: [] }, actions: { setFilter() {} } });
        if (profile !== 'mobile') assert.equal(plain.parts.filter(p => /^search-radio-/.test(p.name)).length, 6, 'No stations supplied: no empty category');
        plain.remove();
        const library = createLibraryScreen({ kit: radioKit, menu }, { model: { query: '', filter: 'radio-stations', row: 0, results: [], stations: radioStations },
          actions: { openResult: record('open'), setFilter: record('filter') } });
        library.reveal({ delay: 0 });
        if (profile !== 'mobile') {
          const feeds = library.parts.filter(p => /^search-radio-/.test(p.name));
          assert.equal(feeds.length, 7);
          const tip = [...radioKit.items].find(p => p.name === 'v2-tooltip');
          assert.deepEqual(feeds.map(feed => {
            feed.show = feed.want = 1;
            feed.target.hover = feed.target.live = true;
            api.updateV2Common(radioKit, .1);
            feed.target.hover = false;
            return paintedPart(tip).values.join(' ');
          }), [
            'Songs, playlists and stations you played recently.',
            'Songs and playlists you saved for later.',
            'Today’s playlist and past daily playlists.',
            'Playlists popular with other athletes.',
            'Workout mixes made for you.',
            'Stations for continuous music workouts.',
            'Playlists you created in My Music.',
          ], `${profile}: Library category hover descriptions`);
        }
        const tiles = library.parts.filter(p => /^search-result-\d+$/.test(p.name));
        assert.equal(tiles.length, 16);
        const first = paintedPart(tiles[0]);
        assert.ok(first.values.some(v => v.startsWith(radioStations[0].name.slice(0, 4))), 'Station cover is captioned');
        assert.equal(first.arcs, 0, `${profile}: station tiles paint no completion circle`);
        assert.ok(paintedPart(tiles[2]).values.includes('Off air today'));
        assert.deepEqual([tiles[0].baseFade, tiles[2].baseFade], [1, .5], 'Off air uses the muted tile fade');
        // The fade sits below the whole rows and above the arrows, so the next row peeks out.
        const view = tiles[0].scrollViewports[0], down = library.parts.find(p => p.name === 'search-results-down');
        const rowsIn = tiles.filter(p => !p.hidden && p.y + p.h / 2 > view.y + view.h + .01);
        assert.ok(rowsIn.length && view.y + view.h <= down.y - down.h / 4, `${profile}: a further row peeks above the arrows`);
        assert.ok(library.parts.some(p => p.name === 'search-scroll-tile') && !library.parts.some(p => p.name === 'search-scroll-status'),
          `${profile}: Radio Stations ends in the album-style tile, not a text line`);
        const before = calls.length; press(tiles[2]);
        assert.equal(calls.length, before, 'An off-air station cannot be opened');
        press(tiles[0]);
        assert.deepEqual(calls.at(-1).slice(0, 2), ['open', 'warm-up-wave']);
        // Changed-tile repaint (zyfct): the host rebuilds models on every update, so only painted facts repaint.
        const redrawn = [];
        const watched = () => library.parts.filter(p => (/^search-result-\d+$/.test(p.name) || p.scrollList === 'filters') && p.alive && !p.removing);
        for (const p of watched()) { const redraw = p.redraw.bind(p); p.redraw = () => { redrawn.push(p.name); redraw(); }; }
        const shown = (stations, proLocked) => ({ query: '', filter: 'radio-stations', row: 0, results: [], stations, proLocked });
        const repainted = (stations, proLocked = false) => { redrawn.length = 0; library.update(shown(stations, proLocked)); return [...redrawn]; };
        repainted(radioStations);
        assert.deepEqual(repainted(radioStations.map(s => ({ ...s }))), [], `${profile}: rebuilt but unchanged station records repaint nothing`);
        const offAir = radioStations.map((s, i) => i ? s : { ...s, offAir: true, now: null, next: [] });
        assert.deepEqual(repainted(offAir), [tiles[0].name], `${profile}: a station going off air repaints its tile only`);
        assert.equal(tiles[0].baseFade, .5);
        assert.deepEqual(repainted(radioStations), [tiles[0].name], `${profile}: and again when it returns`);
        assert.equal(tiles[0].baseFade, 1);
        const covered = radioStations.map((s, i) => i === 1 ? { ...s, cover: { width: 256, height: 256 } } : s);
        assert.deepEqual(repainted(covered), [tiles[1].name], `${profile}: an arriving station cover repaints its tile only`);
        if (profile !== 'mobile') {
          repainted(covered, false);
          const rows = () => watched().filter(p => p.scrollList === 'filters' && p.locked);
          assert.equal(rows().length, 0);
          assert.equal(repainted(covered, true).length, 2, `${profile}: losing Pro repaints both locked categories`);
          assert.equal(rows().length, 2);
          assert.equal(repainted(covered, false).length, 2, `${profile}: gaining Pro repaints both categories`);
          assert.equal(rows().length, 0);
        }
        // Tiles paint no bookmark mark: bookmarking changes the Bookmarks result list, which rebuilds the grid.
        const saved = ['A', 'B'].map(name => ({ id: `saved:${name}`, name, artwork: null }));
        const bookmarks = results => library.update({ query: '', filter: 'bookmarks', row: 0, results, stations: radioStations });
        const savedTiles = () => library.parts.filter(p => /^search-result-\d+$/.test(p.name) && p.alive && !p.removing)
          .map(p => paintedPart(p).values.find(v => v === 'A' || v === 'B'));
        bookmarks(saved); assert.deepEqual(savedTiles(), ['A', 'B']);
        bookmarks([saved[1]]); assert.deepEqual(savedTiles(), ['B'], `${profile}: unbookmarking repaints the grid`);
        bookmarks(saved); assert.deepEqual(savedTiles(), ['A', 'B'], `${profile}: bookmarking repaints the grid`);
        library.remove();
        const host = { modes: [{ id: 'flow', label: 'Flow', selected: true, locked: false, disabled: false }], mode: 'flow', modifiers: [],
          settings: { difficulty: 'auto', charts: 'beatsaver', chartsLocked: false, beatsaverAvailable: true }, theme: null };
        assert.equal(radioStations[0].stats?.grade, 'A');
        assert.equal(radioStations[1].stats?.accuracy, null, 'One fixture station has no full song yet');
        const station = radioStations[0], model = stationPreviewModel(station, { ...host, proRequired: false });
        assert.equal(model.playlist.completed, null);
        assert.equal(model.settings.charts, 'aerobeat');
        assert.deepEqual(model.playlist.songs.map(s => s.title), [station.now, ...station.next].map(s => s.title));
        const actions = { onTuneIn: record('tune'), start: record('start'), setChoice: record('choice'), setSongSkipped: record('skip'),
          setSaved: record('saved'), sharePlaylist: record('share'), shuffle: record('shuffle') };
        draw.createConicGradient = () => ({ addColorStop() {} });
        const preview = createPreviewScreen({ kit: radioKit, menu }, { model, actions });
        preview.reveal({ delay: 0 });
        const songRows = () => preview.parts.filter(p => /^preview-song-slot:/.test(p.name));
        const live = name => preview.parts.find(p => p.name === name && p.alive && !p.removing);
        const openTab = tab => { if (profile === 'mobile') press(live(`preview-tab-${tab}`)); };
        assert.equal(model.station.stats, station.stats);
        assert.equal(songRows().length, 4);
        assert.ok(songRows().every(p => !p.target), `${profile}: station songs are not clickable`);
        assert.ok(paintedPart(songRows()[0]).values.includes('Now playing'));
        assert.ok(songRows().slice(1).every(p => !paintedPart(p).values.includes('Now playing')));
        assert.ok(!preview.parts.some(p => /^preview-(bookmark|share|report|shuffle)$/.test(p.name)));
        assert.ok(!preview.parts.some(p => p.name.startsWith('preview-song-row-preview-')), `${profile}: no song Preview without host audio`);
        {
          // The same row Preview button as a playlist song, beside each read-only station row.
          let playing = -1;
          const audio = slot => ({ playing: slot.i === playing, enabled: true });
          const heard = [];
          const screen = createPreviewScreen({ kit: radioKit, menu }, { model: stationPreviewModel(station, { ...host, proRequired: false, audioPreview: audio }),
            actions: { ...actions, setSongPreview: (id, playing) => heard.push([id, playing]) } });
          screen.reveal({ delay: 0 });
          const buttons = screen.parts.filter(p => p.name.startsWith('preview-song-row-preview-slot:') && p.alive && !p.removing);
          assert.equal(buttons.length, 4, `${profile}: every station song has a Preview button`);
          assert.ok(screen.parts.filter(p => /^preview-song-slot:/.test(p.name)).every(p => !p.target), `${profile}: station rows stay unclickable`);
          const tap = p => { p.show = p.want = 1; p.target.onSelect('ray'); };
          // Rows scrolled out of the list are muted, as on a playlist; the first row is in view.
          // Phone places the songs below the playlist header, so this unscrolled phone list shows none.
          if (!buttons[0].hidden) {
            const id = `slot:${station.now.i}:${station.now.startSec}`;
            tap(buttons[0]); playing = station.now.i;
            screen.update(stationPreviewModel(station, { ...host, proRequired: false, audioPreview: audio }));
            tap(screen.parts.find(p => p.name === `preview-song-row-preview-${id}` && p.alive && !p.removing));
            assert.deepEqual(heard, [[id, true], [id, false]],
              `${profile}: station song Preview plays and stops through setSongPreview`);
          }
          screen.remove();
        }
        const tune = preview.parts.find(p => p.name === 'preview-workout-cta');
        assert.ok(paintedPart(tune).values.includes('Tune in'));
        press(tune);
        assert.deepEqual(calls.at(-1), ['tune', 'warm-up-wave', tune, 'ray']);
        assert.ok(!calls.some(c => c[0] === 'start'));
        const moved = { ...station, now: station.next[0], next: station.next.slice(1) };
        preview.update(stationPreviewModel(moved, { ...host, proRequired: false }));
        assert.deepEqual(songRows().filter(p => p.alive && !p.removing).map(p => p.name), stationPreviewModel(moved, { ...host, proRequired: false }).playlist.songs.map(s => `preview-song-${s.id}`));
        // Difficulty: the normal picker with every AeroBeat level including Auto, and no BeatSaver.
        openTab('workout');
        press(live('preview-difficulty'));
        const offered = () => preview.parts.filter(p => p.alive && !p.removing && /^(provider|aerobeat|beatsaver)-/.test(p.name)).map(p => p.name).sort();
        assert.deepEqual(offered(), ['aerobeat-0', 'aerobeat-1', 'aerobeat-2', 'aerobeat-3', 'aerobeat-4', 'aerobeat-5', 'provider-aerobeat'],
          `${profile}: station difficulty offers AeroBeat only, with Auto`);
        assert.ok(paintedPart(live('aerobeat-0')).values.includes('Auto'));
        const hard = live('aerobeat-3'); press(hard);
        assert.deepEqual(calls.at(-1), ['choice', 3, 'aerobeat', hard, 'ray']);
        // Scoreboard: station totals and point rankings.
        openTab('results');
        assert.ok(live('preview-results'), `${profile}: a station has a Scoreboard`);
        const boardInk = () => paintedPart(live('preview-results-board')).values;
        const gradeRing = () => {
          let fever = 0;
          draw.createConicGradient = () => { fever++; return { addColorStop() {} }; };
          const { arcs, values } = paintedPart(live('preview-results-board'));
          return { fever, arcs, values };
        };
        const periodInk = key => paintedPart(live(`preview-results-${key}`)).values;
        for (const value of ['A', 'Accuracy', '91%', 'Points', '48,250']) assert.ok(boardInk().includes(value), `${profile}: Personal shows ${value}`);
        assert.ok(live('preview-results-weekly').target.disabled && !periodInk('weekly').length, 'Personal has no period switch');
        assert.equal(gradeRing().fever, 1, `${profile}: kept Fever paints the Fever ring on the station grade`);
        press(live('preview-results-friends'));
        assert.ok(!live('preview-results-weekly').target.disabled);
        assert.deepEqual([periodInk('weekly'), periodInk('allTime')], [['Weekly'], ['All-time']]);
        assert.ok(boardInk().includes('12,840') && !boardInk().includes('45,910'), `${profile}: Friends starts on Weekly`);
        // The athlete icon sits between the position and the name, so they paint separately.
        assert.ok(boardInk().includes('RiverDemo') && boardInk().includes('1'), `${profile}: station rows leave room for the athlete icon`);
        press(live('preview-results-allTime'));
        assert.ok(boardInk().includes('45,910') && !boardInk().includes('12,840'), `${profile}: Friends All-time`);
        press(live('preview-results-global'));
        assert.ok(boardInk().includes('214,600'), `${profile}: the period stays across tabs`);
        press(live('preview-results-weekly'));
        assert.ok(boardInk().includes('33,120') && !boardInk().includes('214,600'), `${profile}: Global Weekly`);
        // The same Personal points retain every digit when there is room.
        press(live('preview-results-personal'));
        preview.update({ ...model, station: { ...model.station, stats: { ...station.stats, points: 2244567 } } });
        openTab('results');
        const measureScore = draw.measureText;
        try {
          const room = live('preview-results-board').w * .46 - 8;
          for (const [columns, expected] of [[6, '2.24M'], [10, '2,244,567']]) {
            draw.measureText = function (v) { return { ...measureScore.call(this, v), width: String(v).length * room / columns }; };
            assert.ok(boardInk().includes(expected), `${profile}: Personal shows ${expected} without ellipsis`);
          }
        } finally { draw.measureText = measureScore; }
        // Before the first full song, then with no stats at all.
        preview.update(stationPreviewModel(radioStations[1], { ...host, proRequired: false }));
        openTab('results');
        assert.ok(boardInk().includes('1,320') && boardInk().filter(v => v === '—').length === 2, `${profile}: no accuracy or grade yet`);
        assert.ok(!boardInk().some(v => /full song/i.test(v)), 'No sentence before the first full song');
        assert.deepEqual([gradeRing().fever, gradeRing().arcs], [0, 0], `${profile}: no ring without a grade`);
        // Friends sharing off, a plain ring without Fever, and the athlete outside the top ten.
        preview.update(stationPreviewModel(radioStations[3], { ...host, proRequired: false }));
        openTab('results');
        const plainRing = gradeRing();
        assert.ok(plainRing.fever === 0 && plainRing.arcs > 0 && plainRing.values.includes('C') && plainRing.values.includes('78%'),
          `${profile}: a grade without kept Fever has the plain ring`);
        press(live('preview-results-friends'));
        assert.ok(!boardInk().some(v => /no results/i.test(v)), `${profile}: empty friends boards are blank`);
        press(live('preview-results-global'));
        press(live('preview-results-weekly'));
        assert.ok(boardInk().some(v => v.includes('27')) && boardInk().includes('2,210'), `${profile}: the athlete outside the top ten is listed`);
        press(live('preview-results-personal'));
        assert.ok(boardInk().includes('7,640'), `${profile}: Personal stays with empty friends`);
        preview.update(stationPreviewModel({ ...radioStations[1], stats: undefined }, { ...host, proRequired: false }));
        assert.ok(!boardInk().some(v => /no results/i.test(v) || v === 'Points'), `${profile}: missing stats leave a blank board`);
        press(live('preview-results-global'));
        assert.ok(!boardInk().some(v => /no results/i.test(v)), `${profile}: Global without stats is blank`);
        press(live('preview-results-personal'));
        // The same host facts on a normal playlist keep BeatSaver and no period switch.
        openTab('workout');
        preview.update({ ...model, station: undefined, initialPanel: 'results' });
        if (profile === 'mobile') {
          assert.ok(preview.parts.some(p => p.name === 'preview-tab-results' && !p.removing), 'Playlists keep the Scoreboard tab');
          press(preview.parts.find(p => p.name === 'preview-tab-results' && !p.removing));
        }
        assert.ok(live('preview-results'), `${profile}: playlists keep the Scoreboard`);
        assert.ok(!live('preview-results-weekly') && !live('preview-results-allTime'), 'Playlists have no period switch');
        openTab('workout');
        press(live('preview-difficulty'));
        assert.ok(live('provider-beatsaver'), `${profile}: playlists keep BeatSaver`);
        preview.remove();
        const free = createPreviewScreen({ kit: radioKit, menu }, { model: stationPreviewModel(station, { ...host, proRequired: true }), actions });
        free.reveal({ delay: 0 });
        assert.ok(!free.parts.some(p => p.name === 'preview-workout-cta'), 'Free has no Tune in');
        const offer = free.parts.find(p => p.name === 'preview-station-pro');
        assert.ok(offer?.locked && paintedPart(offer).values.includes('Tune in with Pro'));
        const count = calls.length; press(offer, 'click');
        assert.deepEqual(notices, ['Part of AeroBeat Premium']);
        assert.equal(calls.length, count);
        free.remove(); radioKit.onPremiumNotice = undefined;
      } finally { radioKit.dispose(); }
      assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
    }
    console.log('Radio Stations Library category and station Preview checks passed (source-only).');
    // Search/Preview reuse this real native kit/canvas boundary; still not consumer acceptance.
    const searchModel = freezeHome({ query: 'Host query', typing: false, filters: Object.fromEntries(
      ['genre', 'artist', 'creator', 'tag', 'time', 'source'].map(key => [key, { options: [{ id: `${key}-all`, label: key === 'source' ? 'All providers' : 'Any', selected: true }] }])),
      results: [{ id: 'host-result', name: 'Mix', subtitle: 'Host artist', summary: '3 songs', duration: '12', completed: true, artwork: null }],
      feed: { status: 'ready', summary: '1 supplied result' }, initialPanel: 'results',
      paging: { id: 'host-page', canPrevious: false, canNext: true } });
    const previewModel = freezeHome({ playlist: { id: 'host-playlist', name: 'Host Mix', summary: '1 song', artwork: null, saved: false, unavailableSkippedCount: 3,
      songs: [{ id: 'host-song', title: 'Host song', artist: 'Host artist', length: '3:00', source: { kind: 'provider', label: 'BeatSaver', mapper: 'Host mapper', logo: null },
        settings: { difficulty: 3, charts: 'aerobeat', chartsLocked: false, beatsaverAvailable: true }, skipped: false, overridden: false, playEnabled: true, unavailableReason: null }] },
      modes: [{ id: 'flow', label: 'Flow', selected: true, locked: false, disabled: false }], mode: 'flow',
      modifiers: [{ id: 'host-modifier', label: 'Host option', selected: false, locked: false, disabled: false }],
      settings: { difficulty: 'auto', charts: 'aerobeat', chartsLocked: true, beatsaverAvailable: true }, theme: { enabled: true, locked: false, name: 'Host theme', artwork: null, disabled: false },
      progress: { label: 'Host progress', detail: 'Unknown score' }, start: { label: 'Start', enabled: true, reason: null }, busy: false, message: null, initialPanel: 'workout' });
    // Use automatic sizing: explicit mobile still exercises the tabbed layout below.
    {
      const width = globalThis.innerWidth, height = globalThis.innerHeight, xr = menu.xr.active;
      const before = new Set(updates), savedPerformance = globalThis.performance;
      let now = 1000; globalThis.performance = { now: () => now };
      globalThis.innerWidth = 390; globalThis.innerHeight = 844; menu.xr.active = false;
      const phone = api.createKit(menu, pc);
      let screen;
      try {
        assert.ok(phone.metrics.phonePortrait);
        const bars = api.buildHomeV2Bars({ kit: phone, menu }, { selected: 'library', phoneNavigation: true });
        assert.ok(bars.some(p => p.name === 'v2-hamburger'), 'Preview opened from Library keeps phone navigation');
        bars.dispose();
        screen = createPreviewScreen({ kit: phone, menu }, { model: previewModel, actions: { selectMode() {} } });
        screen.reveal({ delay: 0 });
        const find = name => {
          const p = screen.parts.find(part => part.name === name);
          assert.ok(p, `Phone menu: ${name}`);
          return p;
        };
        const settle = () => {
          for (let frame = 0; frame < 80; frame++) {
            now += 16;
            for (const fn of updates) if (!before.has(fn)) fn(.016);
          }
        };
        settle();
        const frame = find('preview-playlist');
        assert.equal(frame.w, phone.layout.centre.w);
        const panels = ['preview-workout-cta', 'preview-workout', 'preview-results'].map(find);
        for (const [i, panel] of panels.entries()) {
          assert.equal(panel.w, frame.w - (i ? 0 : 48), `${panel.name} spans phone content`);
          assert.equal(panel.x, frame.x);
          if (i) assert.ok(panel.y - panel.h / 2 >= panels[i - 1].y + panels[i - 1].h / 2 - .001, `${panel.name} stacks below previous panel`);
        }
        const page = api.getScrollRegions(menu).find(r => r.axis === 'y' && screen.parts.includes(r.owner));
        assert.ok(page, 'Phone Preview registers vertical scrolling');
        const viewport = page.viewports[0], initialY = panels[0].y;
        const pending = new Set(['preview-mode-flow', 'preview-results-global']);
        for (let step = 0; step < 40; step++) {
          for (const name of pending) {
            const p = find(name);
            if (p.target && !p.hidden && !p.disabled && !p.target.disabled && p.y - p.h / 2 >= viewport.y - .001 &&
                p.y + p.h / 2 <= viewport.y + viewport.h + .001) pending.delete(name);
          }
          if (!pending.size && panels[0].y < initialY) break;
          if (!page.scrollBy(viewport.h / 3)) break;
          settle();
        }
        assert.ok(panels[0].y < initialY, 'Scrolling moves the Preview stack');
        assert.equal(frame.y, viewport.y + viewport.h / 2, 'Phone page frame stays fixed');
        assert.deepEqual([...pending], [], 'Settings and Scoreboard controls become fully reachable');
        screen.remove();

        const results = Array.from({ length: 40 }, (_, i) => ({ ...searchModel.results[0], id: `phone:${i}` }));
        const choices = [];
        screen = createSearchScreen({ kit: phone, menu }, { model: { ...searchModel, paging: null, results },
          actions: { openResult() {}, requestQuery() {}, selectFilter(key, id) { choices.push([key, id]); } } });
        screen.reveal({ delay: 0 }); settle();
        const tap = name => {
          const p = find(name);
          assert.ok(!p.hidden && !p.target.disabled, `${name} is available`);
          p.target.onSelect('touch'); settle();
        };
        const radios = () => screen.parts.filter(p => p.name.startsWith('search-radio-')).length;
        assert.equal(radios(), 0);
        tap('search-tab-genre'); assert.equal(radios(), 1);
        tap('search-radio-0');
        tap('search-tab-artist'); assert.equal(radios(), 1);
        tap('search-radio-0');
        tap('search-tab-artist'); assert.equal(radios(), 0);
        assert.deepEqual(choices, [['genre', 'genre-all'], ['artist', 'artist-all']]);
        const region = api.getScrollRegions(menu).find(r => r.axis === 'y' && screen.parts.includes(r.owner));
        const back = find('search-back-top'), field = find('search-field'), startY = field.y;
        assert.ok(region.scrollBy(region.viewports[0].h - 1)); settle();
        assert.ok(back.hidden && back.target.disabled);
        assert.ok(region.scrollBy(2)); settle();
        const cover = find('search-result-0');
        assert.ok(back.renders[0].instance.drawOrder > cover.renders[0].instance.drawOrder,
          'Back to top paints above Search covers');
        tap('search-back-top');
        assert.equal(field.y, startY);
        assert.ok(back.hidden && back.target.disabled);
        screen.remove();

        const feeds = [], opened = [];
        const daily = { ...libraryModel, filter: 'daily', results };
        screen = createLibraryScreen({ kit: phone, menu }, { model: daily,
          actions: { setFilter: id => feeds.push(id), openResult: id => opened.push(id) } });
        screen.reveal({ delay: 0 }); settle();
        const libraryPage = () => {
          const regions = api.getScrollRegions(menu).filter(r => r.axis === 'y' && screen.parts.includes(r.owner));
          assert.equal(regions.length, 1, 'Library shares one scrolling page');
          return regions[0];
        };
        assert.equal(radios(), 6, 'Library feeds start unfolded');
        for (let i = 0; i < 6; i++) {
          const feed = find(`search-radio-${i}`);
          assert.ok(!feed.hidden && feed.target && !feed.target.disabled, `Library feed ${i} is visible and selectable`);
        }
        const oldTile = find('search-result-0');
        libraryPage();
        tap('search-radio-4'); assert.deepEqual(feeds, ['for-you']);
        // Keep the result IDs identical: switching the lock alone must retire the grid.
        screen.update({ ...daily, filter: 'for-you', proRequired: true }); settle();
        assert.ok(find('library-for-you-pro').locked);
        assert.ok(!screen.parts.some(p => /^search-result-\d+$/.test(p.name)));
        libraryPage();
        assert.equal(radios(), 6);
        tap('search-radio-2'); assert.deepEqual(feeds, ['for-you', 'daily']);
        screen.update(daily); settle();
        assert.ok(!screen.parts.some(p => p.name === 'library-for-you-pro'));
        assert.notEqual(find('search-result-0'), oldTile);
        const restored = libraryPage(), firstFeed = find('search-radio-0'), initialFeedY = firstFeed.y;
        assert.ok(restored.scrollBy(restored.viewports[0].h / 3)); settle();
        assert.ok(firstFeed.y < initialFeedY, 'Library feeds scroll with the results');
        const visible = screen.parts.find(p => /^search-result-\d+$/.test(p.name) && !p.hidden && !p.target.disabled);
        assert.ok(visible, 'Restored Library has a reachable result');
        tap(visible.name);
        assert.deepEqual(opened, [results[Number(visible.name.split('-').at(-1))].id]);
        const radio = { ...daily, filter: 'radio-stations', stations: radioStations };
        screen.update({ ...radio, proRequired: true, proLocked: true }); settle();
        assert.equal(radios(), 7);
        assert.ok(find('search-radio-4').locked && find('search-radio-5').locked);
        assert.equal(find('library-for-you-pro').label, 'Radio Stations with Pro');
        assert.ok(!screen.parts.some(p => /^search-result-\d+$/.test(p.name)));
        screen.update(radio); settle();
        assert.ok(!find('search-radio-5').locked);
        assert.equal(screen.parts.filter(p => /^search-result-\d+$/.test(p.name)).length, STATION_IDS.length);
        libraryPage();
      } finally {
        screen?.remove(); phone.dispose();
        globalThis.performance = savedPerformance;
        globalThis.innerWidth = width; globalThis.innerHeight = height; menu.xr.active = xr;
      }
    }
    function checkDisc(screen, model, name) {
      const artwork = { width: 256, height: 256, coverTexture: {} };
      artwork.coverTexture.self = artwork.coverTexture;
      screen.update({ ...model, song: { ...model.song, artwork } });
      const params = screen.parts.find(p => p.name === name).plateMat.params;
      assert.equal(params.get('uCover'), artwork.coverTexture);
      assert.equal(params.get('uRadius'), 34);
      assert.deepEqual(params.get('uRect'), [20, 18, 68, 68]);
      screen.update(model);
    }
    // Exercise real menu redraws with borrowed, non-serializable GPU objects.
    {
      const kit = api.createKit(menu, pc, { profile: 'desktop' });
      const art = (width, height = 256) => {
        const coverTexture = { destroy() { assert.fail('Host owns cover lifetime'); } };
        coverTexture.self = coverTexture;
        return { width, height, coverTexture };
      };
      const small = art(512), large = art(512, 512), selected = [];
      const params = (screen, name) => screen.parts.find(p => p.name === name).plateMat.params;
      try {
        const cards = Array.from({ length: 7 }, (_, i) => ({ ...homeCard, id: `gpu-${i}`, artwork: small, completed: true }));
        const model = { ...homeModel, rows: [{ id: 'gpu', cards }] };
        const home = createHomeScreen({ kit, menu }, { model, actions: { heroChanged: id => selected.push(id) } });
        assert.deepEqual(selected, ['gpu-0']);
        function checkInk(screen, name, axis) {
          const part = screen.parts.find(p => p.name === name);
          const cut = part.plateMat.params.get('uInkCut');
          const bottom = part.plateMat.params.get('uArtBottom');
          if (name === 'v2-hero' || name === 'search-result-0') {
            assert.ok(bottom > 0 && bottom < part.h, `${name} artwork stops at the caption`);
          } else if (name === 'v2-card-0-1') assert.equal(bottom, part.h, 'Thumbnail uses full artwork');
          const full = part.plateSize.map(n => Math.ceil(n * 2));
          assert.ok(cut[axis + 2] > 0, `${name} trims the overlay`);
          assert.deepEqual([part.canvas.width, part.canvas.height], full.map((n, i) => Math.round(n * (1 - cut[i + 2]))));
        }
        checkInk(home, 'v2-hero', 1);
        checkInk(home, 'v2-card-0-1', 1);
        const hero = home.parts.find(p => p.name === 'v2-hero');
        function checkContained(image) {
          const material = hero.plateMat.params;
          const [x, y, w, h] = material.get('uRect');
          assert.deepEqual(material.get('uCrop'), [1, 1], 'Hero uses every source edge');
          assert.ok(!material.has('uBacking'), 'Transparent padding shows the panel without a tint');
          assert.equal(w * image.height, h * image.width);
          assert.equal(x * 2 + w, hero.w);
          assert.equal(y + h, material.get('uArtBottom'));
          // The desktop single-line title occupies 78 units, independent of the art mask.
          assert.ok(y >= 0 && y + h <= hero.h - 78, 'Caption is outside the image');
          assert.ok(Math.abs(w - Math.min(hero.w, (hero.h - 78) * image.width / image.height)) < .01,
            'Even a delayed hero fills one dimension without cropping');
        }
        checkContained(small);
        hero.holdProgress = .5; hero.redraw();
        assert.deepEqual(hero.plateMat.params.get('uInkCut'), [0, 0, 0, 0], 'Hold stroke needs the full face');
        hero.holdProgress = 0; hero.redraw();
        checkInk(home, 'v2-hero', 1);
        assert.equal(params(home, 'v2-hero').get('uCover'), small.coverTexture);
        const tile = params(home, 'v2-card-0-0');
        assert.deepEqual(tile.get('uCrop'), [.5, 1]);
        assert.ok(params(home, 'v2-card-0-2').get('uFade')[2] > 0, 'Partial roulette cover fades with ink');
        assert.equal(tile.get('uCover'), small.coverTexture, 'Focus falls back to the small cover');
        const replace = heroArtwork => home.update({ ...model, rows: [{ id: 'gpu', cards: [
          { ...cards[0], heroArtwork }, { ...cards[1], heroArtwork: large }, ...cards.slice(2)
        ] }] });
        for (const side of [128, 256]) {
          const fallback = art(side, side);
          home.update({ ...model, rows: [{ id: 'gpu', cards: [{ ...cards[0], artwork: fallback }, ...cards.slice(1)] }] });
          checkContained(fallback);
          const bounds = hero.plateMat.params.get('uRect').slice();
          replace(large);
          checkContained(large);
          assert.deepEqual(hero.plateMat.params.get('uRect'), bounds, 'Resolution upgrade keeps identical geometry');
        }
        assert.equal(params(home, 'v2-hero').get('uCover'), large.coverTexture);
        assert.equal(tile.get('uCover'), large.coverTexture, 'Focus shares the hero texture');
        assert.equal(params(home, 'v2-card-0-1').get('uCover'), small.coverTexture, 'Neighbor ignores available hero artwork');
        replace({ width: 256, height: 256 });
        assert.ok(!params(home, 'v2-hero').has('uCover'), 'Image restores ordinary canvas material');
        assert.equal(hero.canvas.height, Math.ceil(hero.h * 2), 'Fallback restores full canvas height');
        home.remove();
        const library = createLibraryScreen({ kit, menu }, { model: { ...libraryModel, results: cards }, actions: {} });
        assert.equal(params(library, 'search-result-0').get('uCover'), small.coverTexture);
        checkInk(library, 'search-result-0', 1);
        library.remove();
        let songLarge = null, songReads = 0;
        const playlist = { ...previewModel.playlist, artwork: small, largeArtwork: () => large,
          songs: [{ ...previewModel.playlist.songs[0], artwork: small, largeArtwork() { songReads++; return songLarge; } }] };
        const preview = createPreviewScreen({ kit, menu }, { model: { ...previewModel, playlist }, actions: {} });
        assert.equal(songReads, 0, 'Song rows must not request large artwork');
        assert.equal(params(preview, 'preview-cover').get('uCover'), large.coverTexture);
        checkInk(preview, 'preview-cover', 1);
        checkInk(preview, 'preview-song-host-song', 0);
        const row = params(preview, 'preview-song-host-song');
        assert.equal(row.get('uCover'), small.coverTexture);
        assert.deepEqual(row.get('uRect').slice(0, 2), [16, 12]);
        for (const part of preview.parts) part.show = part.want = 1;
        preview.parts.find(p => p.name === 'preview-song-host-song').target.onSelect('ray');
        assert.ok(songReads > 0);
        assert.equal(params(preview, 'preview-song-cover').get('uCover'), small.coverTexture);
        songLarge = large;
        preview.update({ ...previewModel, playlist });
        assert.equal(params(preview, 'preview-song-cover').get('uCover'), large.coverTexture);
        assert.equal(params(preview, 'preview-song-host-song').get('uCover'), small.coverTexture);
        preview.remove();
      } finally { kit.dispose(); }
    }
    // qr76l: exercise the real wide VR reveal without forcing show/want.
    for (const scenario of ['cancel', 'stagger', 'long-frame']) {
      const cancel = scenario === 'cancel';
      const before = new Set(updates), kit = api.createKit(menu, pc, { profile: 'vr' });
      try {
        const screen = createPreviewScreen({ kit, menu }, { model: previewModel, actions: {} });
        const parts = screen.parts.slice();
        const later = ['preview-results', 'preview-workout'].map(name => parts.find(p => p.name === name));
        assert.ok(parts.find(p => p.name === 'preview-playlist')?.tex, 'First VR Preview panel paints immediately');
        for (const panel of later) assert.ok(panel && !panel.tex, 'Later VR Preview panels defer initial paint');
        screen.reveal(scenario === 'long-frame' ? { delay: 0, stagger: 0 } : undefined);
        assert.ok(later.every(p => !p.tex), 'Reveal keeps later panels pending until update');
        const start = uploads.length;
        if (cancel) screen.remove();
        for (let frame = 0; frame < 30; frame++) {
          const longFrame = scenario === 'long-frame' && frame === 0;
          for (const tick of [...updates]) if (!before.has(tick)) tick(longFrame ? .3 : .02);
          if (longFrame) assert.ok(later.every(p => p.root.enabled && p.tex), 'Overdue panels paint without delaying visibility');
          if (scenario === 'stagger' && frame === 0) assert.ok(later[0].tex && !later[1].tex, 'Only Scoreboard paints on first update');
          if (!cancel && frame === 1) assert.ok(later[1].tex, 'Workout paints on second update');
          for (const p of parts) if (p.root.enabled) assert.ok(p.tex, `${p.name} visible before first paint`);
        }
        if (cancel) assert.equal(uploads.length, start, 'Removing Preview before first update cancels pending paints');
        else {
          assert.ok(later.every(p => p.root.enabled && p.tex), 'Both deferred VR panels become visible with textures');
          screen.remove();
        }
      } finally { kit.dispose(); }
    }
    for (const [label, create, model] of [['Search', createSearchScreen, searchModel], ['Preview', createPreviewScreen, previewModel]]) {
      for (const profile of ['desktop', 'mobile', 'vr']) {
        const screenKit = api.createKit(menu, pc, { profile });
        try {
          const persistent = screenKit.add({ kind: 'plate', name: `host-${label}-chrome`, x: 800, y: 40, w: 75, h: 75, noMat: true, keep: true, onSelect() {} });
          api.hoverTip(screenKit, persistent, 'Host chrome tooltip');
          const kitUpdates = updates.size;
          ink.length = 0;
          const screen = create({ kit: screenKit, menu }, { model, actions: {} });
          assert.ok(screen.parts.length, `${label}/${profile}: native body allocated`);
          for (const method of ['reveal', 'update', 'remove']) assert.equal(typeof screen[method], 'function');
          assert.ok(screen.parts.every(part => [part.x, part.y, part.w, part.h].every(Number.isFinite)), `${label}/${profile}: finite body geometry`);
          assert.ok(!screen.parts.some(part => /top-bar|bottom-bar/.test(part.name)), `${label}: host chrome is not copied`);
          const initial = screen.parts.slice(); screen.update(model);
          assert.deepEqual(screen.parts, initial, `${label}: identical model retains native targets`);
          const calls = [], record = name => (...args) => calls.push([name, ...args]);
          let inputCleanups = 0;
          const actions = label === 'Search' ? { selectFilter: record('filter'), openResult: record('open'), nextPage: record('next'),
            requestQuery: (...args) => { calls.push(['query', ...args]);
              // Text-entry services can synchronously publish typing/results before returning cleanup.
              candidate.update({ ...candidateModel, typing: true, results: [] });
              return () => { inputCleanups++; }; } }
            : { setChoice: record('choice'), start: record('start'), setSongSkipped: record('skip'), setSongChoice: record('song-choice'), usePlaylistSettings: record('reset') };
          const candidateModel = label === 'Preview' ? { ...model, initialPanel: 'playlist' } : model;
          const candidate = create({ kit: screenKit, menu }, { model: candidateModel, actions }); candidate.reveal({ delay: 0 });
          assert.equal(new Set(menu.hands.targets.map(target => target.name)).size, menu.hands.targets.length, `${label}: unique staged ONE-kit targets`);
          screen.remove(); screen.remove();
          assert.ok(candidate.parts.every(part => part.alive && !part.removing), `${label}: prior remove leaves candidate alive`);
          const choose = name => {
            const part = candidate.parts.find(part => part.name === name && !part.removing);
            assert.ok(part?.target, `${label}/${profile}: ${name} native target`);
            if (label === 'Preview' && part.scrollViewports) {
              const savedPerformance = globalThis.performance; let now = savedPerformance.now();
              globalThis.performance = { now: () => now };
              const settle = () => { for (let i = 0; i < 8; i++) { now += 50; for (const fn of updates) fn(.05); } };
              const whole = () => !part.hidden && part.scrollViewports.some(v => part.x - part.w / 2 >= v.x - .01 && part.x + part.w / 2 <= v.x + v.w + .01 && part.y - part.h / 2 >= v.y - .01 && part.y + part.h / 2 <= v.y + v.h + .01);
              try {
                const list = /^(?:provider-|aerobeat-|beatsaver-)/.test(name) ? 'preview-difficulty-options'
                  : name.startsWith('preview-song-') && name !== 'preview-song-host-song' ? 'preview-editor' : 'preview-songs';
                for (let step = 0; !whole() && step < 40; step++) {
                  const v = part.scrollViewports[0], direction = part.y - part.h / 2 < v.y ? 'up' : 'down';
                  const arrow = candidate.parts.find(p => p.name === `${list}-${direction}`); assert.ok(arrow?.target && !arrow.disabled, `${name}: native paging reaches whole target`);
                  arrow.show = arrow.want = 1; arrow.target.onSelect('ray'); settle();
                }
                assert.ok(whole(), `${name}: target reached through native paging`);
              } finally { globalThis.performance = savedPerformance; }
            }
            part.show = part.want = 1; part.target.onSelect('ray'); return part;
          };
          if (label === 'Search') {
            const result = choose('search-result-0');
            assert.deepEqual(calls, [['open', 'host-result', result, 'ray']]);
            assert.equal(calls[0][2], result);
            assert.ok(candidate.parts.includes(result) && !result.hidden && !result.removing);
            assert.ok(!candidate.parts.some(p => /^search-(tab-detail|detail|bookmark|song|popup|desc)/.test(p.name)));
            const parts = candidate.parts.slice(), start = uploads.length; candidate.update(candidateModel);
            assert.equal(uploads.length, start); assert.ok(parts.every((p, i) => candidate.parts[i] === p));
            if (profile !== 'mobile') {
              const target = result.target; choose('search-tab-source');
              assert.ok(candidate.parts.includes(result) && result.target === target && !result.removing, 'Switching filter groups retains the native grid');
            }
            if (profile !== 'mobile') {
              const field = choose('search-field'); assert.deepEqual(calls.at(-1), ['query', searchModel.query, field, 'ray']);
              candidate.update({ ...candidateModel, query: 'New host query', typing: true, results: [] });
              assert.equal(inputCleanups, 0, 'Live Search results/topology updates must not close the host keyboard');
              assert.ok(candidate.parts.find(part => part.name === 'search-tab-source'), 'Provider is an authored filter tab');
            }
          } else {
            const bookmarkIcon = candidate.parts.find(part => part.name === 'preview-bookmark');
            const cover = candidate.parts.find(part => part.name === 'preview-cover');
            assert.equal(bookmarkIcon.w, screenKit.metrics.TARGET_MIN);
            assert.equal(bookmarkIcon.h, screenKit.metrics.TARGET_MIN);
            const cta = candidate.parts.find(part => part.name === 'preview-workout-cta');
            assert.ok(bookmarkIcon.y + bookmarkIcon.h / 2 <= cta.y - cta.h / 2 - screenKit.metrics.TARGET_GAP + .01, 'Playlist actions precede the Workout row');
            const start = choose('preview-workout-cta');
            assert.ok(start.y - start.h / 2 >= cover.y + cover.h / 2, 'Approved35 Workout occupies its own row below the enlarged cover');
            assert.deepEqual(calls.at(-1), ['start', 'host-playlist', start, 'ray'], 'Start is a real native intent, not playback success');
            candidate.update({ ...candidateModel, start: { label: 'Preparing', enabled: false, reason: 'Host preparation' } });
            const beforeStart = calls.length; choose('preview-workout-cta'); assert.equal(calls.length, beforeStart, 'Host readiness gates Start');
            candidate.update(candidateModel);
            assert.equal(candidate.parts.find(part => part.name === 'preview-workout-cta'), start, 'Readiness update retains the native Start target');
            assert.ok(!ink.some(row => row.value.includes('follows your score')), 'Obsolete Auto subtext is absent');
            const song = choose('preview-song-host-song');
            assert.ok(song && candidate.parts.some(part => part.name === 'preview-song-editor'), 'Song row opens native editor');
            const skip = choose('preview-song-skip'); assert.deepEqual(calls.at(-1), ['skip', 'host-song', true, skip, 'ray']);
            assert.equal(previewModel.playlist.songs[0].skipped, false, 'Skip remains a host-authoritative intent');
            for (const provider of ['aerobeat', 'beatsaver']) {
              const count = calls.length;
              choose('preview-song-difficulty');
              assert.equal(calls.length, count);
              const choice = choose(`${provider}-4`);
              assert.equal(calls.length, count + 1);
              assert.deepEqual(calls.at(-1), ['song-choice', 'host-song', 4, provider, choice, 'ray']);
            }
            const locked = { ...candidateModel, mode: 'boxing', playlist: { ...previewModel.playlist, songs: [{ ...previewModel.playlist.songs[0], playEnabled: false, skipped: true, unavailableReason: 'Host unavailable', settings: { difficulty: 3, charts: 'aerobeat', chartsLocked: true } }] } };
            candidate.update(locked);
            const blocked = calls.length; choose('preview-song-play'); choose('preview-song-difficulty');
            assert.ok(!candidate.parts.some(p => /^beatsaver-[01]$/.test(p.name)), 'No BeatSaver Auto or level 1 choice');
            choose('difficulty-back'); assert.equal(calls.length, blocked, 'Unavailable play and dismissed picker never reach services');
            assert.ok(ink.some(row => row.value === 'Host unavailable'), 'Host unavailable reason is displayed');
          }
          const candidateParts = candidate.parts.slice(); candidate.remove(); candidate.remove();
          if (label === 'Search' && profile !== 'mobile') assert.equal(inputCleanups, 1, 'Search owns silent host text-entry cleanup');
          assert.ok(candidateParts.every(part => part.removing || !part.alive));
          assert.ok(persistent.alive && !persistent.removing, `${label}: persistent chrome survives`);
          assert.equal(updates.size, kitUpdates, `${label}: owned ticks are removed`);
        } finally { screenKit.dispose(); }
        assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
      }
    }
    console.log('Shared Search/Preview public native model/staged-lifetime checks passed (source-only).');
    // Focused mxq/afd paint recording stays inside this existing synthetic native fixture.
    const { saberPath, gloveSource } = await import('../src/menu-kit/transition-sign-art.js');
    const checkSign = (paint, flow) => {
      const paths = paint.shapes.filter(s => s.svg), fills = paths.filter(s => s.op === 'fill');
      assert.deepEqual(fills.map(s => s.color), ['#fff', '#fff'], 'Preview uses white ink on both hands');
      assert.ok(paths.every(s => s.svg === (flow ? saberPath : gloveSource.paths.join(' '))));
      assert.deepEqual(paths.filter(s => s.op === 'stroke').map(s => s.color), flow ? ['#101c2c', '#101c2c'] : []);
      assert.deepEqual(paint.artTransforms.filter(t => t[0] === 'matrix').map(t => t.slice(1)), flow ? [] : [gloveSource.matrix, gloveSource.matrix]);
    };
    const painted = it => {
      // The shared mock otherwise carries alpha from unrelated plate redraws.
      const priorAlpha = draw.globalAlpha;
      draw.globalAlpha = 1;
      const methods = ['save', 'restore', 'scale', 'translate', 'rotate', 'transform', 'beginPath', 'arc', 'roundRect', 'moveTo', 'lineTo', 'fill', 'stroke', 'clip', 'fillText'], saved = Object.fromEntries(methods.map(key => [key, draw[key]]));
      const props = ['font', 'fillStyle', 'strokeStyle', 'lineWidth', 'textAlign', 'globalAlpha'], stack = [], shapes = [], clips = [], artTransforms = []; let transform = [1, 1, 0, 0], path = [], canvasScale = true;
      const point = (x, y) => [x * transform[0] + transform[2], y * transform[1] + transform[3]];
      draw.save = () => stack.push({ transform: transform.slice(), props: props.map(key => draw[key]) });
      draw.restore = () => { const s = stack.pop(); if (s) { transform = s.transform; props.forEach((key, i) => { draw[key] = s.props[i]; }); } };
      draw.scale = (x, y) => { if (canvasScale) { canvasScale = false; return; } transform[0] *= x; transform[1] *= y; artTransforms.push(transform.slice()); };
      draw.translate = (x, y) => { transform[2] += x * transform[0]; transform[3] += y * transform[1]; };
      draw.rotate = angle => artTransforms.push(['rotate', angle]);
      draw.transform = (...matrix) => artTransforms.push(['matrix', ...matrix]);
      draw.beginPath = () => { path = []; }; draw.arc = (x, y, r) => path.push({ kind: 'arc', p: point(x, y), r: r * transform[0] });
      draw.roundRect = (x, y, w, h) => path.push({ kind: 'rect', p: point(x, y), w: w * transform[0], h: h * transform[1] });
      draw.moveTo = (x, y) => path.push({ kind: 'move', p: point(x, y) }); draw.lineTo = (x, y) => path.push({ kind: 'line', p: point(x, y) });
      draw.clip = () => clips.push(path.slice());
      for (const op of ['fill', 'stroke']) draw[op] = nativePath => shapes.push({ op, alpha: draw.globalAlpha, color: draw[`${op}Style`], stroke: draw.lineWidth * Math.abs(transform[0]), path: path.slice(), ...(nativePath?.data ? { svg: nativePath.data } : {}) });
      const aligns = [], alphas = []; draw.fillText = function (...args) { aligns.push(this.textAlign); alphas.push(this.globalAlpha); return saved.fillText.apply(this, args); };
      ink.length = 0;
      try { it.redraw(); return { shapes, clips, artTransforms, text: ink.map((t, i) => ({ ...t, align: aligns[i], alpha: alphas[i], size: Number(t.font.match(/([\d.]+)px/)?.[1]), width: t.value.length * Number(t.font.match(/([\d.]+)px/)?.[1]) * .5 })) }; }
      finally { Object.assign(draw, saved); draw.globalAlpha = priorAlpha; }
    };
    const actualBadge = (p, painting, metrics) => {
      const disc = painting.shapes.find(s => s.op === 'stroke' && s.color === 'rgba(11,69,102,0.55)' && s.path.length === 1 && s.path[0].kind === 'arc'); assert.ok(disc, `${p.name}: actual white disc stroke`);
      const { p: [cx, cy], r } = disc.path[0], b = api.lockBadgeLayout(p.w, p.h, metrics), extent = r + disc.stroke / 2;
      assert.deepEqual([b.cx, b.cy, b.r, b.left, b.top, b.right, b.bottom], [cx, cy, r, cx - extent, cy - extent, cx + extent, cy + extent]);
      const white = painting.shapes.find(s => s.op === 'fill' && s.color === '#fff' && s.path[0]?.kind === 'arc' && s.path[0].r === r); assert.ok(white);
      const crown = painting.shapes.find(s => s.op === 'stroke' && s.color === C.ink && s.path.length === 7 && s.path[0].kind === 'move'); assert.ok(crown, `${p.name}: unchanged native crown path`);
      assert.ok(crown.path.every(v => Math.hypot(v.p[0] - cx, v.p[1] - cy) + crown.stroke / 2 < extent)); return b;
    };
    const modeRows = (flow, mix, boxing, settings, m) => {
      const parts = [flow, mix, boxing], viewport = flow.scrollViewports?.[0];
      assert.ok(viewport, 'Every mode belongs to the native Settings scroll viewport');
      assert.ok(Math.abs(viewport.x - (settings.x - settings.w / 2 + 24)) < .01 && Math.abs(viewport.w - (settings.w - 48)) < .01 && Math.abs(viewport.y - (settings.y - settings.h / 2 + 98)) < .01, 'Actual mode crop is the existing center Settings native viewport');
      for (const p of parts) {
        assert.ok(p.scrollViewports?.[0] === viewport, 'All modes share Settings native clipping and paging');
        assert.ok(p.w >= m.TARGET_MIN && p.h >= m.TARGET_MIN);
        assert.ok(p.x - p.w / 2 >= settings.x - settings.w / 2 + 24 - .01 && p.x + p.w / 2 <= settings.x + settings.w / 2 - 24 + .01, 'Every mode stays horizontally INSIDE the same center panel');
      }
      assert.ok(mix.w < flow.w && mix.w < boxing.w, 'Plain Mix remains smaller than Flow/Boxing');
      const rows = [...new Set(parts.map(p => p.y))].sort((a, b) => a - b);
      if (rows.length === 1) assert.ok(flow.x < mix.x && mix.x < boxing.x && mix.h < flow.h, 'Fitting row retains Flow–Mix–Boxing order');
      else {
        assert.ok(Math.abs(mix.x - settings.x) < .01, 'Wrapped smaller Mix is centered INSIDE Settings');
        if (rows.length === 2) assert.ok(flow.y === boxing.y && flow.x < boxing.x && mix.y > flow.y, 'Flow/Boxing share the first internal row, Mix is below');
        else { assert.equal(rows.length, 3); assert.ok(flow.y < mix.y && mix.y < boxing.y, 'Individual fallback rows retain canonical order'); }
        for (let i = 1; i < rows.length; i++) assert.ok(Math.max(...parts.filter(p => p.y === rows[i - 1]).map(p => p.y + p.h / 2)) + m.TARGET_GAP <= Math.min(...parts.filter(p => p.y === rows[i]).map(p => p.y - p.h / 2)) + .01, 'Internal wrapped rows preserve full native target gaps');
      }
      return rows.length;
    };
    // Exercise the wider default AND retain the actual372px legacy VR wrap case.
    for (const { profile, vrScale } of [{ profile: 'desktop' }, { profile: 'mobile' }, { profile: 'vr' }, { profile: 'vr', vrScale: { width: 1.5 } }]) {
      let previewPaused = false, previewReduced = false;
      const previewKit = api.createKit(menu, pc, { profile, vrScale, isMotionPaused: () => previewPaused, isReducedMotion: () => previewReduced }), kitTick = [...updates].at(-1), previousPerformance = globalThis.performance; let previewNow = 1000; globalThis.performance = { now: () => previewNow };
      try {
        const chrome = previewKit.add({ kind: 'plate', name: 'critic-preview-chrome', x: 800, y: 40, w: 75, h: 75, keep: true, noMat: true }); api.hoverTip(previewKit, chrome, 'Chrome'); const baseline = updates.size, previewBefore = new Set(updates), calls = [], notices = [];
        previewKit.onPremiumNotice = message => notices.push(message);
        const modes = ['Flow', 'Boxing', 'Mixed'].map((label, i) => ({ id: `host-mode:${i}`, label, selected: !i, locked: Boolean(i), disabled: false }));
        const source = { ...previewModel, modes, theme: { ...previewModel.theme, enabled: true, locked: true, name: 'Host theme' } };
        const s = createPreviewScreen({ kit: previewKit, menu }, { model: source, actions: { selectMode: (...args) => calls.push(['mode', ...args]), setUseTheme: (...args) => calls.push(['theme', ...args]) } });
        const pick = name => { const p = s.parts.find(it => it.name === name); assert.ok(p?.target); p.show = p.want = 1; return p; };
        for (const mode of modes) {
          const p = pick(`preview-mode-${mode.id}`), paint = painted(p), m = previewKit.metrics;
          if (mode.locked) actualBadge(p, paint, m);
          // Preview37 A3: complete RAW whole word on ONE line, not Flo/w or Boxi/ng.
          assert.equal(paint.text.length, 1, `${profile}: known mode is never character-wrapped`);
          assert.equal(paint.text[0].value, mode.label, 'Exact supplied Flow/Boxing/Mixed label remains intact');
          assert.equal(paint.text[0].size, m.BODY, 'Whole-word fit never shrinks BODY (VR38)');
          const plainMix = mode.label === 'Mixed', icon = paint.artTransforms.find(t => typeof t[0] === 'number'), paths = paint.shapes.filter(s => s.svg);
          const right = mode.locked ? api.lockBadgeLayout(p.w, p.h, m).left : p.w;
          if (plainMix) { assert.equal(paint.artTransforms.length, 0); assert.equal(paths.length, 0, 'C4 plain smaller Mix has NO glyph'); assert.deepEqual([paint.text[0].align, paint.text[0].x], ['center', right / 2]); }
          else {
            assert.ok(icon); checkSign(paint, mode.label === 'Flow');
            if (mode.label === 'Flow') {
              const outlines = paths.filter(s => s.op === 'stroke');
              assert.equal(outlines.length, 2);
              for (const outline of outlines) assert.ok(outline.stroke >= m.STROKE_MIN - .001, `${profile}: scaled Flow outline clears the profile floor`);
            }
          }
          for (const t of paint.text) {
            assert.equal(t.size, m.BODY);
            if (!plainMix) assert.ok(t.x >= icon[2] + icon[0] * 3.5 + 8 - .01, 'Flow/Boxing art stays LEFT of label');
            assert.ok(t.x + (plainMix ? t.width / 2 : t.width) <= right - 12 + .01, 'Mode label clears lock badge and padding');
          }
          assert.ok(p.w >= m.TARGET_MIN && p.h >= m.TARGET_MIN, 'Art keeps full native target floors');
          p.target.onSelect('ray'); if (mode.locked) { assert.equal(calls.length, 1); assert.equal(notices.at(-1), 'Part of AeroBeat Premium'); } else assert.deepEqual(calls.at(-1), ['mode', mode.id, p, 'ray']);
        }
        const flow = pick('preview-mode-host-mode:0'), mix = pick('preview-mode-host-mode:2'), boxing = pick('preview-mode-host-mode:1');
        modeRows(flow, mix, boxing, s.parts.find(p => p.name === 'preview-workout'), previewKit.metrics);
        s.reveal({ delay: 0 });
        for (const part of s.parts) part.show = part.want;
        const theme = pick('preview-theme');
        let themeScrolls = 0; while (theme.hidden || theme.disabled) { assert.ok(themeScrolls++ < 24, `${profile} theme not reached: ${theme.y}/${theme.h} ${JSON.stringify(theme.scrollViewports)}`); const arrow = pick('preview-workout-down'); arrow.target.onSelect('ray'); for (let i = 0; i < 8; i++) { previewNow += 50; for (const fn of updates) if (!previewBefore.has(fn)) fn(); } }
        assert.ok(!theme.hidden && !theme.disabled, 'Scroll the real native Theme row into view before exercising its lock');
        const paint = painted(theme), b = actualBadge(theme, paint, previewKit.metrics), track = paint.shapes.find(s => s.op === 'fill' && s.color === 'rgba(11,69,102,0.12)' && s.path[0]?.kind === 'rect'), thumb = paint.shapes.find(s => s.op === 'fill' && s.color === '#fff' && s.path[0]?.r === 12);
        assert.ok(track && thumb); const box = track.path[0]; assert.deepEqual([box.w, box.h], [54, 30]); assert.equal(thumb.path[0].p[0], box.p[0] + 15, 'Preview locked Use Theme presents OFF despite enabled host truth'); assert.ok(box.p[0] + 54 + 12 <= b.left + .01);
        for (const t of paint.text) assert.ok(t.x + t.width <= box.p[0] - 12 + .01, 'Actual painted theme copy clears the relocated native switch');
        const n = calls.length; theme.target.onSelect('pointer'); assert.equal(calls.length, n); assert.equal(notices.at(-1), 'Part of AeroBeat Premium'); assert.equal(notices.length, 3); assert.equal(source.theme.enabled, true);
        const retained = s.parts.slice(); s.update({ ...source, theme: { ...source.theme, locked: false } }); const unlocked = painted(theme), unlockedTrack = unlocked.shapes.find(s => s.op === 'fill' && s.path[0]?.kind === 'rect' && s.path[0].w === 54); assert.equal(unlockedTrack.path[0].p[0], api.lockBadgeLayout(theme.w, theme.h, previewKit.metrics).left - 12 - 54, 'Unlocked switch retains permanent common crown reserve'); theme.target.onSelect('ray'); assert.deepEqual(calls.at(-1), ['theme', false, theme, 'ray']);
        s.update({ ...source, busy: true }); const busyCount = calls.length, premiumCount = notices.length; for (const p of [theme, pick('preview-mode-host-mode:0')]) p.target.onSelect('ray'); assert.equal(calls.length, busyCount); assert.equal(notices.length, premiumCount); retained.forEach((p, i) => assert.equal(s.parts[i], p));
        //37.16: actual bound-font fit changes internal rows, never promotes modes outside Settings.
        const fitSource = freezeHome({ ...source, busy: false, modes: source.modes.map(c => ({ ...c, label: c.id === 'host-mode:2' ? 'Mix' : c.label, locked: false })) });
        const checkModeRow = () => {
          const parts = fitSource.modes.map(c => pick(`preview-mode-${c.id}`)), settings = s.parts.find(p => p.name === 'preview-workout');
          for (const p of parts) { const label = fitSource.modes.find(c => p.name === `preview-mode-${c.id}`).label, ink = painted(p); assert.equal(ink.text.length, 1); assert.equal(ink.text[0].value, label); assert.equal(ink.text[0].size, previewKit.metrics.BODY); }
          return modeRows(parts[0], parts[2], parts[1], settings, previewKit.metrics);
        };
        s.update(fitSource); const fitTruth = JSON.stringify(fitSource), originalRows = checkModeRow();
        if (profile === 'desktop') {
          assert.equal(originalRows, 1, 'Native BODY24 measured whole words fit the existing center pane');
          const measureText = draw.measureText, oldFlow = pick('preview-mode-host-mode:0'), count = calls.length; let widthFactor = 2;
          try { draw.measureText = function (value) { const result = measureText.call(this, value); return { ...result, width: result.width * widthFactor }; }; s.update(fitSource); assert.equal(checkModeRow(), 2, 'ACTUAL wider bound-font words wrap into internal Flow/Boxing + centered Mix rows'); assert.ok(pick('preview-mode-host-mode:0') !== oldFlow, 'Measured internal row-wrap rebuilds native parts'); oldFlow.show = oldFlow.want = 1; oldFlow.target.onSelect('ray'); assert.equal(calls.length, count, 'Staged internal layout retires old native mode callbacks'); widthFactor = 4; s.update(fitSource); assert.equal(checkModeRow(), 3, 'Still wider actual whole words fall back to individual native rows INSIDE Settings'); assert.equal(calls.length, count, 'Internal wrapping never emits mode intents'); }
          finally { draw.measureText = measureText; }
          s.update(fitSource); assert.equal(checkModeRow(), originalRows, 'Restored measured fit returns to the original internal row count');
        }
        assert.equal(JSON.stringify(fitSource), fitTruth, 'Responsive placement never rewrites host labels, IDs or selection');
        s.remove(); s.remove(); assert.equal(updates.size, baseline); assert.ok(chrome.alive && !chrome.removing);
        // Slice37: use the same native presenter, recorder and update callbacks.
        let facts = freezeHome({ ...source, mode: 'opaque:flow', initialPanel: 'workout', modifiers: previewModel.modifiers, theme: { ...source.theme, locked: false, enabled: true },
          modes: [{ id: 'opaque:boxing', label: 'Boxing' }, { id: 'opaque:mix', label: 'Host mixed label', icon: 'mix' }, { id: 'opaque:flow', label: 'Host flow label', icon: 'flow' }].map(c => ({ ...c, selected: c.id === 'opaque:flow', locked: false, disabled: false, detail: c.id })) });
        const intents = [], art = createPreviewScreen({ kit: previewKit, menu }, { model: facts, actions: { selectMode(...args) { intents.push(args); }, setUseTheme(...args) { intents.push(args); } } });
        try {
          const get = name => { const p = art.parts.find(p => p.name === name && p.alive && !p.removing); assert.ok(p, name); return p; };
          const advance = ms => { previewNow += ms; for (const fn of updates) if (!previewBefore.has(fn)) fn(.1); };
          const pose = p => { const ink = painted(p), label = facts.modes.find(mode => p.name === `preview-mode-${mode.id}`).label; assert.equal(ink.text.map(t => t.value).join('').replace(/\s/g, ''), label.replace(/\s/g, '')); assert.deepEqual(ink.text.flatMap(t => t.value.split(/\s+/)), label.split(/\s+/), 'Supplied multiword host labels wrap only BETWEEN whole words'); assert.ok(ink.text.every(t => t.size === previewKit.metrics.BODY)); const paths = ink.shapes.filter(s => s.svg); if (p.name === 'preview-mode-opaque:mix') { assert.equal(paths.length, 0); assert.equal(ink.artTransforms.length, 0, 'Mix stays plain before/during/after coupled art');   assert.ok(ink.text.every(t => t.align === 'center' && t.x + (12 - 10) / 2 === p.w / 2), 'Mix centers visible ink'); } else checkSign(ink, p === flow); return ink.artTransforms; };
          const flow = get('preview-mode-opaque:flow'), mix = get('preview-mode-opaque:mix'), boxing = get('preview-mode-opaque:boxing');
          modeRows(flow, mix, boxing, get('preview-workout'), previewKit.metrics);
          const rest = pose(flow), unselectedRest = pose(boxing), initialParts = art.parts.slice(), initialTargets = initialParts.map(p => p.target);
          const frame = (ms, ...parts) => {
            const index = uploads.length; advance(ms);
            assert.deepEqual(uploads.slice(index).map(t => parts.find(p => p.tex === t)?.name).sort(), parts.map(p => p.name).sort(), 'Only selected signs repaint');
          };
          let start = uploads.length; art.update(facts); assert.equal(uploads.length, start); frame(500, flow); assert.notDeepEqual(pose(flow), rest);
          flow.show = flow.want = boxing.show = boxing.want = 1; const frozen = JSON.stringify(facts);
          start = uploads.length; boxing.target.onSelect('ray'); assert.equal(intents.length, 1); assert.equal(intents[0][0], 'opaque:boxing'); assert.equal(intents[0][1], boxing); assert.equal(intents[0][2], 'ray'); assert.equal(uploads.length, start, 'Unacknowledged choice never draws optimistic selection');
          frame(190, flow); assert.deepEqual(pose(boxing), unselectedRest); assert.equal(JSON.stringify(facts), frozen);
          flow.target.onSelect('ray'); assert.equal(intents.at(-1)[0], 'opaque:flow'); assert.deepEqual(pose(flow), rest);
          frame(600, flow); const middle = pose(flow); assert.notDeepEqual(middle, rest);
          start = uploads.length; art.update(facts); assert.equal(uploads.length, start, 'Identical publication does not reset active animation');
          const { modeDurations } = await import('../src/screens/menu/preview-mode-icons.js');
          frame(modeDurations.flow, flow); const settledFlow = pose(flow); assert.notDeepEqual(settledFlow, middle, 'Flow ends rather than repeating the same phase');
          frame(190); assert.deepEqual(pose(flow), settledFlow);
          facts = freezeHome({ ...facts, mode: 'opaque:boxing', modes: facts.modes.map(c => ({ ...c, selected: c.id === 'opaque:boxing' })) }); art.update(facts);
          const flowRest = pose(flow); frame(600, boxing); assert.notDeepEqual(pose(boxing), unselectedRest); assert.deepEqual(pose(flow), flowRest);
          previewPaused = true; boxing.target.onSelect('ray'); const paused = pose(boxing); frame(190); assert.deepEqual(pose(boxing), paused);
          previewPaused = false; frame(600, boxing); assert.notDeepEqual(pose(boxing), paused, 'Resume advances selected art');
          previewReduced = true; advance(10); assert.deepEqual(pose(boxing), unselectedRest, 'Reduced motion settles active art');
          boxing.target.onSelect('ray'); start = uploads.length; advance(500); assert.equal(uploads.length, start, 'Reduced-motion reselect does not animate'); previewReduced = false;
          assert.ok(initialParts.every((p, i) => art.parts[i] === p && p.target === initialTargets[i]), 'Mode transitions/reselect retain every native part/target');
          // Preview37 A2 coupled Mix is derived presentation, never extra domain selection.
          const coupled = [flow, mix, boxing], animated = [flow, boxing], rests = [settledFlow, unselectedRest]; assert.deepEqual(pose(mix), []);
          const highlighted = p => painted(p).shapes.some(s => s.op === 'stroke' && s.color === api.palette.highlight);
          let n = intents.length, truth = JSON.stringify(facts); mix.show = mix.want = 1; mix.target.onSelect('ray');
          assert.equal(intents.length, n + 1); assert.ok(intents.at(-1).every((value, i) => value === ['opaque:mix', mix, 'ray'][i]));
          advance(190); assert.equal(highlighted(flow), false); assert.equal(highlighted(mix), false); assert.equal(JSON.stringify(facts), truth, 'Unacknowledged Mix intent never couples presentation or changes host flags');
          facts = freezeHome({ ...facts, mode: 'opaque:mix', modes: facts.modes.map(c => ({ ...c, selected: c.id === 'opaque:mix' })) }); truth = JSON.stringify(facts); n = intents.length; art.update(facts);
          assert.ok(coupled.every(highlighted), 'Acknowledged Mix highlights Flow AND Boxing as well as Mix');
          frame(600, boxing, flow); const moving = animated.map(pose);
          moving.forEach((value, i) => assert.notDeepEqual(value, rests[i], 'Acknowledged Mix animates both signs')); assert.deepEqual(pose(mix), []);
          frame(2400, boxing, flow); assert.deepEqual(animated.map(pose), rests, 'Both signs settle after one cycle'); frame(2400); assert.equal(intents.length, n); assert.equal(JSON.stringify(facts), truth); assert.deepEqual(facts.modes.map(c => c.selected), [false, true, false], 'Only raw host Mix remains selected');
          mix.target.onSelect('ray'); assert.equal(intents.length, n + 1); frame(600, boxing, flow); assert.deepEqual(animated.map(pose), moving);
          for (const p of [flow, boxing]) { n = intents.length; p.target.onSelect('ray'); assert.equal(intents.length, n + 1); assert.ok(intents.at(-1).every((value, i) => value === [p === flow ? 'opaque:flow' : 'opaque:boxing', p, 'ray'][i])); assert.equal(JSON.stringify(facts), truth); }
          frame(2400, boxing, flow); assert.ok(coupled.every(highlighted)); assert.deepEqual(animated.map(pose), rests, 'Unacknowledged intents do not restart Mix'); frame(2400);
          facts = freezeHome({ ...facts, mode: 'opaque:boxing', modes: facts.modes.map(c => ({ ...c, selected: c.id === 'opaque:boxing' })) }); art.update(facts);
          frame(600, boxing); assert.deepEqual(animated.map(pose), [settledFlow, moving[1]], 'Leaving Mix starts only the chosen sign');
          frame(2400, boxing); assert.deepEqual(animated.map(pose), rests); frame(2400);
          if (profile === 'mobile') { get('preview-tab-workout').show = 1; get('preview-tab-workout').target.onSelect('ray'); }
          const theme = get('preview-theme'); assert.equal(painted(theme).text.map(t => t.value).join(' '), 'Use Theme', 'Full Theme title wraps at the unchanged native font floor');
          assert.equal(theme.scrollViewports[0], get('preview-mod-host-modifier').scrollViewports[0], 'Theme belongs to actual Modifiers region');
          assert.ok(theme.y > get('preview-mod-host-modifier').y); assert.equal(theme.toggleSlots[0].target, 1, 'Unlocked host-enabled theme remains ON'); kitTick(.1); kitTick(.1);
          for (const absent of [null, { ...facts.theme, available: false }, { ...facts.theme, name: '   ' }]) {
            art.update({ ...facts, theme: absent }); assert.ok(!art.parts.some(p => p.name === 'preview-theme' && p.alive && !p.removing), 'Absent/false-available/blank-name theme has no native row');
            const first = get('preview-mod-host-modifier'), panel = get('preview-modifiers'); assert.ok(Math.abs(first.y - first.h / 2 - (panel.y + panel.h / 2 + previewKit.metrics.TARGET_GAP)) < .001, 'First modifier follows the Settings subheading');
            const held = art.parts.slice(), targets = held.map(p => p.target), idle = uploads.length; art.update({ ...facts, theme: absent }); assert.equal(uploads.length, idle); assert.ok(held.every((p, i) => art.parts[i] === p && p.target === targets[i]));
            art.update(facts); const restored = get('preview-theme'); assert.ok(restored.y > get('preview-mod-host-modifier').y, 'Theme restored below modifiers');
          }
          // Preview37 A2: model the wider bound-font advance from actual372px VR capture.
          const savedMeasure = draw.measureText;
          try {
            draw.measureText = function (value) { const metrics = savedMeasure.call(this, value); return { ...metrics, width: metrics.width * 1.25 }; };
            const base = previewModel.modifiers[0], ordered = [base,
              { ...base, id: 'opaque:seated', label: 'Seated' },
              { ...base, id: 'opaque:one-hand', kind: 'one-handed', hand: 'off', label: 'Host accessibility' },
              { ...base, id: 'opaque:last-normal', label: 'Host normal modifier' }];
            const callsBefore = intents.length; art.update({ ...facts, modifiers: ordered });
            const seated = get('preview-mod-opaque:seated'), oneHand = get('preview-mod-opaque:one-hand'), theme = get('preview-theme');
            const firstNormal = get('preview-mod-host-modifier'), lastNormal = get('preview-mod-opaque:last-normal');
            assert.ok(seated.y === oneHand.y && seated.x < oneHand.x && oneHand.y < firstNormal.y && firstNormal.y === lastNormal.y && firstNormal.x < lastNormal.x && lastNormal.y < theme.y,
              'Two columns preserve accessibility-first order, then normal modifiers and full-width Theme');
            assert.equal(new Set(art.parts.filter(p => p.name.startsWith('preview-mod-')).map(p => p.name)).size, 4, 'No modifier duplicated or inferred from IDs');
            const painting = painted(theme), title = painting.text;
            assert.equal(title.map(t => t.value).join(' '), 'Use Theme');
            for (const t of title) { assert.equal(t.size, previewKit.metrics.TEXT_MIN); assert.ok(!t.value.includes('…')); assert.ok(t.x >= 120 && t.y - t.size >= 0 && t.y + t.size * .3 <= theme.h); }
            const toggleBox = painting.shapes.find(s => s.op === 'fill' && s.path[0]?.kind === 'rect' && s.path[0].w === 54 && s.path[0].h === 30).path[0];
            const normalToggle = painted(firstNormal).shapes.find(s => s.op === 'fill' && s.path[0]?.kind === 'rect' && s.path[0].w === 54 && s.path[0].h === 30).path[0];
            assert.equal(normalToggle.p[0] + 27, firstNormal.w / 2, 'Compact toggle centers below its title');
            assert.ok(toggleBox.p[0] > 120 && toggleBox.p[0] + 54 <= theme.w, 'Full-width Theme leaves room for the thumbnail');
            assert.ok(painting.clips.some(path => path[0]?.kind === 'rect' && path[0].w === 88), 'Theme thumbnail retains88px width');
            if (profile === 'vr') { assert.equal(theme.w, get('preview-workout').w - 48); assert.ok(theme.h >= Math.max(previewKit.metrics.TARGET_MIN, title.length * previewKit.metrics.TEXT_MIN * 1.3 + 24)); }
            assert.equal(intents.length, callsBefore, 'Reordering/reflow never invokes host actions');
          } finally { draw.measureText = savedMeasure; }
        } finally { art.remove(); art.remove(); }
        assert.equal(updates.size, baseline, 'Mode art/theme topology callbacks clean up');
      } finally { previewKit.dispose(); globalThis.performance = previousPerformance; }
      assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
    }
    console.log('Preview37 gameplay signs/selected loops/centered Mix/order/target floors, locked-OFF theme/common crown reserve and host/Premium/busy guards passed (source-only).');
    // Search913: measured switcher role and maximum complete rows with native targets.
    {
      const saved = { width: globalThis.innerWidth, height: globalThis.innerHeight, performance: globalThis.performance, xr: menu.xr.active }; let now = 1000;
      globalThis.performance = { now: () => now };
      try {
        for (const [profile, width, height] of [['desktop', 1600, 1000], ['mobile', 768, 1024], ['mobile', 900, 900], ['mobile', 1024, 768], ['mobile', 390, 844], ['vr', 1280, 800]]) {
          globalThis.innerWidth = width; globalThis.innerHeight = height; menu.xr.active = profile === 'vr';
          // zyfct: a loaded device paints one part per update; every control must still be selectable after the first.
          const slowKit = api.createKit(menu, pc, { profile });
          try {
            slowKit.paintBudget = { ms: 0, parts: 1, pixels: 1 };
            const results = Array.from({ length: 24 }, (_, i) => ({ ...searchModel.results[0], id: `slow:${i}`, name: `Slow ${i}` }));
            const slow = createSearchScreen({ kit: slowKit, menu }, { model: { ...searchModel, filters: { ...searchModel.filters, source: { options: ['all', 'aerobeat', 'beatsaver'].map(id => ({ id, label: id, selected: id === 'all' })) } }, paging: null, results, feed: { status: 'ready' } }, actions: { openResult() {}, requestQuery() {}, selectFilter() {} } });
            for (const fn of updates) fn(.016);
            const targets = slow.parts.filter(p => p.target && !p.hidden), controls = targets.filter(p => !p.readPlaylist);
            assert.ok(controls.length && controls.some(p => p.name.startsWith(profile === 'mobile' ? 'search-tab-' : 'search-tab-source')), `${profile}: Search controls exist`);
            for (const p of controls) assert.ok(p.tex && p.root.enabled && p.target.disabled === Boolean(p.disabled), `${profile}: ${p.name} is selectable after one update`);
            assert.ok(targets.some(p => p.readPlaylist && !p.tex && p.target.disabled), `${profile}: content tiles still wait for the budget`);
            // Switching filter tabs while tiles are queued takes effect and its radios are selectable next update.
            if (profile !== 'mobile') {
              const tab = slow.parts.find(p => p.name === 'search-tab-source'); tab.show = tab.want = 1; tab.target.onSelect('ray');
              for (const fn of updates) fn(.016);
              const radio = slow.parts.find(p => p.name === 'search-radio-1' && !p.removing);
              assert.ok(radio?.tex && radio.root.enabled && !radio.target.disabled, `${profile}: Provider options are selectable after one update`);
            }
            slow.remove();
          } finally { slowKit.dispose(); }
          const searchKit = api.createKit(menu, pc, { profile });
          try {
            const chrome = searchKit.add({ kind: 'plate', name: 'search-critic-host-chrome', x: 800, y: 40, w: 75, h: 75, noMat: true, keep: true }); api.hoverTip(searchKit, chrome, 'Host chrome'); const baseline = updates.size, before = new Set(updates), calls = []; let inputCleanups = 0;
            const records = Array.from({ length: 14 }, (_, i) => ({ ...searchModel.results[0], id: `review-result:${i}`, name: `Mix${i}`, completed: i === 0, bookmarked: false }));
            const filters = { ...searchModel.filters, genre: { options: records.map(r => ({ id: r.id, label: r.name })) } };
            const model = n => ({ ...searchModel, filters, paging: null, results: records.slice(0, n), feed: { status: 'ready', summary: `${n} supplied results` } });
            const actions = { openResult: (...args) => calls.push(['result', ...args]), previousPage: (...args) => calls.push(['prev', ...args]), nextPage: (...args) => calls.push(['next', ...args]), requestQuery: (...args) => { calls.push(['query', ...args]); return () => { inputCleanups++; }; } };
            actions.toggleBookmark = (...args) => calls.push(['bookmark', ...args]);
            const s = createSearchScreen({ kit: searchKit, menu }, { model: model(14), actions });
            const find = name => { const p = s.parts.find(it => it.name === name); assert.ok(p, `${profile}/${width}x${height}: ${name}`); return p; };
            const select = p => { assert.ok(p.target); p.show = p.want = 1; p.target.onSelect('ray'); };
            const settle = () => { for (let i = 0; i < 8; i++) { now += 50; for (const fn of updates) if (!before.has(fn)) fn(); } };
            const capacity = (n, paging = false) => {
              // Native input requires the parent viewport fully revealed too.
              for (const p of s.parts) p.show = p.want = 1;
              const m = searchKit.metrics, panel = find('search-results'), bottom = panel.y + panel.h / 2 - 24, arrowY = bottom - m.TARGET_MIN / 2;
              if (m.id === 'vr') assert.equal(panel.frontFacing, true, 'The shared Search and Library results face forward');
              const rows = s.parts.filter(p => p.scrollList === 'results'), visible = rows.filter(p => !p.hidden && !p.disabled);
              assert.equal(rows.length, n); assert.ok(!n || visible.length || s.parts.some(p => p.name === 'search-scroll-tile' && !p.hidden), 'A row shows results, or the end tile alone at the very end');
              const columns = new Set(rows.map(p => p.x)).size;
              assert.ok(columns >= Math.min(n, 2) && columns <= 4);
              for (const p of rows) {
                assert.equal(p.w, p.h); assert.ok(p.w >= m.TARGET_MIN);
                const v = p.scrollViewports[0];
                if (p.hidden) { assert.ok(p.target.disabled); continue; }
                assert.ok(p.x - p.w / 2 >= v.x - .01 && p.x + p.w / 2 <= v.x + v.w + .01);
                if (p.y - p.h / 2 < v.y - .01 || p.y + p.h / 2 > v.y + v.h + .01) {
                  assert.ok(p.disabled && p.target.disabled, 'Fading partial covers cannot be selected');
                  continue;
                }
                if (paging || visible.length < n) assert.ok(p.y + p.h / 2 + m.TARGET_GAP <= bottom - m.TARGET_MIN + .01);
              }
              const arrows = s.parts.filter(p => /^search-results-(up|down)$/.test(p.name));
              // 2f4qp: the end tile takes the next grid slot; a slot below the viewport needs the arrows.
              const endTile = s.parts.find(p => p.name === 'search-scroll-tile'), view = rows[0]?.scrollViewports[0];
              const endBelow = Boolean(endTile && view && endTile.y + endTile.h / 2 > view.y + view.h + .01);
              if (endTile) { assert.equal(endTile.w, rows[0].w); assert.equal(endTile.h, rows[0].h); }
              if (visible.length < n || endBelow) {
                const up = find('search-results-up'), down = find('search-results-down');
                for (const p of [up, down]) { assert.ok(!p.hidden && p.w >= m.TARGET_MIN && p.h >= m.TARGET_MIN); assert.equal(p.y, arrowY); }
                assert.ok(up.x + up.w / 2 + m.TARGET_GAP <= down.x - down.w / 2 + .01, 'Full arrow targets retain their gap');
              } else assert.ok(arrows.every(p => p.hidden && p.target.disabled));
              if (paging) for (const key of ['prev', 'next']) assert.equal(find(`search-page-${key}`).y, arrowY);
              if (profile !== 'mobile') for (const dir of ['up', 'down']) assert.equal(find(`search-filter-${dir}`).y, arrowY);
              const expected = visible.length;
              if (profile === 'mobile') for (const [key, label] of [['filters', 'Filters'], ['results', 'Results']]) { const p = find(`search-tab-${key}`); ink.length = 0; p.redraw(); assert.equal(ink.length, 1); assert.equal(ink[0].value, label); assert.equal(Number(ink[0].font.match(/([\d.]+)px/)?.[1]), m.BODY); draw.font = ink[0].font; assert.ok(draw.measureText(label).width <= p.w - 18, 'BODY caption fits the actual public switcher'); }
              return expected;
            };
            for (const n of [14, 3, 2, 1, 0]) {
              s.update(model(n)); capacity(n); settle();
              // 2f4qp: the end of results is a cover-sized tile with no text and no target.
              const footer = s.parts.find(p => p.name === 'search-scroll-tile');
              assert.ok(!s.parts.some(p => p.name === 'search-scroll-status'));
              if (n === 1) {
                const first = find('search-result-0');
                assert.equal(footer.hidden, false); assert.equal(footer.label, 'End of results'); assert.ok(!footer.target);
                assert.equal(footer.w, first.w); assert.equal(footer.h, first.h); assert.equal(footer.y, first.y);
                assert.deepEqual(painted(footer).text, [], 'End tile draws no text');
              }
              if (n === 14) assert.equal(footer.hidden, true);
              if (!n) assert.equal(footer, undefined);
              if (!n) assert.equal(find('search-results-empty').hidden, false);
            }
            s.update(model(14)); const rows = s.parts.filter(p => p.scrollList === 'results'), expected = capacity(14), retained = s.parts.slice(), targets = retained.map(p => p.target);
            if (profile === 'vr') {
              const down = find('search-results-down');
              // gtj6w.1: the world keyboard floats below the panels, so results stay usable while typing.
              s.update({ ...model(14), typing: true }); settle();
              assert.ok(!down.hidden && !down.target.disabled, 'XR typing keeps the native Down target');
              s.update(model(14)); settle();
              assert.ok(!down.hidden && !down.target.disabled);
            }
            const cover = painted(rows[0]), check = shape => shape.op === 'stroke' && shape.color === api.palette.highlight;
            assert.equal(cover.text.map(t => t.value).join(' '), 'Mix0 • 12 min');
            assert.ok(cover.shapes.some(shape => check(shape) && shape.path.some(p => p.kind === 'arc')));
            assert.ok(cover.shapes.some(shape => check(shape) && shape.path.filter(p => p.kind === 'line').length === 2));
            assert.ok(!painted(rows[1]).shapes.some(check));
            assert.ok(!s.parts.some(p => !p.hidden && painted(p).text.some(t => t.value.includes('14 supplied results'))), 'No result count in Search header');
            // Derrick, Dec 22: no bookmark on Search results, even when a host still supplies one (81zk4).
            assert.ok(!s.parts.some(p => /bookmark/i.test(`${p.name} ${p.label ?? ''}`)), 'Search results have no bookmark part');
            const published = { ...model(14), results: records.map((r, i) => i ? r : { ...r, bookmarked: true, name: 'Published supplied name' }) }; s.update(published);
            retained.forEach((p, i) => { assert.equal(s.parts[i], p); assert.equal(p.target, targets[i]); });
            for (const direction of ['down', 'up']) { const arrow = find(`search-results-${direction}`); let moves = 0; while (!arrow.disabled && moves++ < 14) { select(arrow); assert.ok(rows.filter(p => !p.hidden).every(p => p.disabled)); settle(); capacity(14); } assert.ok(arrow.disabled); }
            assert.equal(rows.filter(p => !p.hidden && !p.disabled).length, expected);
            select(rows[0]); assert.deepEqual(calls.at(-1), ['result', records[0].id, rows[0], 'ray']); if (profile === 'mobile') select(find('search-tab-results'));
            const paging = { ...model(14), paging: { id: 'native-page:arbitrary', canPrevious: true, canNext: true, previousLabel: 'Host previous', nextLabel: 'Host next' } }; s.update(paging); capacity(14, true);
            for (const [key, action] of [['prev', 'prev'], ['next', 'next']]) { const p = find(`search-page-${key}`); select(p); assert.deepEqual(calls.at(-1), [action, paging.paging.id, p, 'ray']); assert.ok(p.w >= searchKit.metrics.TARGET_MIN && p.h >= searchKit.metrics.TARGET_MIN); assert.ok(p.y + p.h / 2 <= find('search-results').y + find('search-results').h / 2 - 24 + .5); const near = find(`search-results-${key === 'prev' ? 'up' : 'down'}`); assert.ok(key === 'prev' ? p.x + p.w / 2 <= near.x - near.w / 2 : p.x - p.w / 2 >= near.x + near.w / 2, 'Remote page targets do not overlap local scroll arrows'); }
            s.update({ ...paging, paging: { ...paging.paging, canPrevious: false, canNext: false } }); const n = calls.length; for (const key of ['prev', 'next']) { const p = find(`search-page-${key}`); assert.ok(p.disabled); select(p); } assert.equal(calls.length, n);
            if (profile === 'mobile') select(find('search-tab-filters')); const field = find('search-field'); select(field);
            // gtj6w.1: VR Search no longer reserves panel space; the keyboard floats in world space.
            assert.deepEqual(calls.at(-1), ['query', searchModel.query, field, 'ray']);
            s.update({ ...paging, typing: true }); assert.equal(inputCleanups, 0);
            s.remove(); s.remove(); assert.equal(inputCleanups, 1); const count = calls.length; select(field); assert.equal(calls.length, count); assert.ok(chrome.alive && !chrome.removing); assert.equal(updates.size, baseline);
            // For You uses the same scroll geometry, including after a membership change.
            const daily = { query: '', row: 0, filter: 'for-you', results: records.slice(0, 7) };
            const notices = [], opened = [];
            searchKit.onPremiumNotice = message => notices.push(message);
            const library = createLibraryScreen({ kit: searchKit, menu }, { model: { ...daily, proRequired: true },
              actions: { openResult: id => opened.push(id), setFilter: id => opened.push(id) } });
            const offer = library.parts.find(p => p.name === 'library-for-you-pro');
            assert.ok(offer?.locked && painted(offer).text.some(t => t.value === 'Daily For You with Pro'));
            assert.ok(!library.parts.some(p => p.scrollList === 'results' || p.name === 'search-results-empty'));
            offer.show = offer.want = 1;
            offer.target.onSelect('dwell'); assert.deepEqual(notices, []);
            offer.target.onSelect('click'); select(offer);
            assert.deepEqual(notices, ['Part of AeroBeat Premium', 'Part of AeroBeat Premium']);
            assert.deepEqual(opened, []);
            library.update(daily);
            assert.ok(!library.parts.includes(offer));
            for (const p of library.parts) p.show = p.want = 1;
            const downDaily = library.parts.find(p => p.name === 'search-results-down');
            for (let moves = 0; moves < 7; moves++) {
              for (const tile of library.parts.filter(p => p.scrollList === 'results' && !p.hidden && !p.disabled)) select(tile);
              if (!downDaily || downDaily.disabled) break;
              select(downDaily); settle();
            }
            assert.deepEqual([...new Set(opened)], daily.results.map(r => r.id), `${profile}: all seven For You IDs reach Preview in order`);
            library.update({ ...daily, results: [] });
            library.update({ ...daily, results: [], proRequired: true });
            assert.ok(library.parts.some(p => p.name === 'library-for-you-pro'), 'Free replaces even an empty Pro grid');
            library.update({ query: '', row: 0, filter: 'radio-stations', results: [], stations: [], proRequired: true, proLocked: true });
            const radioOffer = library.parts.find(p => p.name === 'library-for-you-pro');
            assert.ok(radioOffer?.locked && painted(radioOffer).text.some(t => t.value === 'Radio Stations with Pro'));
            const lockedRows = () => library.parts.filter(p => p.scrollList === 'filters' && p.alive && !p.removing && p.locked);
            // Phones keep the filter list on its own tab, so rows exist only on wider layouts.
            if (profile !== 'mobile') {
              assert.equal(lockedRows().length, 2, `${profile}: For You and Radio Stations are locked without Pro`);
              const lockedNotices = notices.length;
              for (const p of lockedRows()) { p.show = p.want = 1; select(p); }
              assert.equal(notices.length, lockedNotices + 2);
              assert.ok(!opened.includes('radio-stations'), 'A locked category is never selected');
            }
            library.update({ ...daily, stations: [], proLocked: false });
            assert.equal(lockedRows().length, 0);
            library.remove(); searchKit.onPremiumNotice = undefined;
            assert.equal(updates.size, baseline);
            const more = [], page = (n, state = {}) => ({ ...model(n), paging: { id: 'query', canNext: true, ...state } });
            const stream = createSearchScreen({ kit: searchKit, menu }, { model: page(1), actions: { ...actions, loadMore: id => more.push(id) } });
            assert.ok(!stream.parts.some(p => p.name.startsWith('search-page-')));
            const status = () => stream.parts.find(p => p.name === 'search-scroll-tile');
            settle(); assert.deepEqual(more, ['query']);
            stream.update(page(1, { loading: true })); settle(); assert.equal(status().hidden, false); assert.equal(status().label, 'Loading more results'); assert.deepEqual(painted(status()).text, []);
            const down = () => stream.parts.find(p => p.name === 'search-results-down');
            assert.ok(down().disabled);
            stream.update(page(2)); settle(); assert.deepEqual(more, ['query'], 'adding sparse matches must not rearm automatic loading');
            assert.ok(!down().disabled); select(down()); settle(); assert.deepEqual(more, ['query', 'query']);
            stream.update(page(2, { canNext: false })); settle(); assert.equal(status().hidden, false); assert.equal(status().label, 'End of results'); assert.ok(!status().target);
            stream.remove(); assert.equal(updates.size, baseline);
          } finally { searchKit.dispose(); }
          assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
        }
      } finally { globalThis.performance = saved.performance; menu.xr.active = saved.xr; if (saved.width === undefined) delete globalThis.innerWidth; else globalThis.innerWidth = saved.width; if (saved.height === undefined) delete globalThis.innerHeight; else globalThis.innerHeight = saved.height; }
    }
    console.log('Search reviewed-viewports/max-whole-row/native-reserve/BODY-switcher/paging/infinite-scroll/retained-input checks passed (source-only).');
    const settingsIds = ['achievements', 'audio', 'avatar', 'camera-menu-controls', 'family', 'friends', 'weekly', 'icon', 'data', 'multiplayer', 'privacy', 'theme'];
    const settingsModel = freezeHome({ message: 'Ready' });
    const settingRows = screen => screen.parts.filter(part => part.name.startsWith('v2-settings-') && !/^v2-settings-(up|down)$/.test(part.name));
    for (const profile of ['desktop', 'mobile', 'vr']) {
      const settingsKit = api.createKit(menu, pc, { profile });
      try {
        const persistent = settingsKit.add({ kind: 'plate', name: 'host-settings-chrome', x: 800, y: 40, w: 75, h: 75, noMat: true, keep: true, onSelect() {} });
        api.hoverTip(settingsKit, persistent, 'Host chrome tooltip'); const kitUpdates = updates.size, calls = [];
        const actions = Object.fromEntries([...settingsIds, 'themes'].reverse().map(id => [id, (...args) => calls.push([id, ...args])]));
        const screen = createSettingsScreen({ kit: settingsKit, menu }, { model: settingsModel, actions });
        const rows = settingRows(screen);
        assert.deepEqual(rows.map(part => part.name), settingsIds.map(id => `v2-settings-${id}`), 'SDK orders Settings independently of callback order');
        assert.ok(rows.every(part => part.target && !part.locked));
        assert.ok(screen.parts.every(part => [part.x, part.y, part.w, part.h].every(Number.isFinite)), `${profile}: finite Settings geometry`);
        assert.ok(!screen.parts.some(part => /top-bar|bottom-bar/.test(part.name)));
        const row = rows.find(part => part.name === 'v2-settings-audio');
        row.show = row.want = 1; row.target.onSelect('ray');
        assert.deepEqual(calls, [['audio', row, 'ray']], 'Settings calls audio synchronously with only the native part and input');
        const original = screen.parts.slice(); screen.update(settingsModel); assert.deepEqual(screen.parts, original);
        ink.length = 0;
        screen.update({ message: 'Host changed', disabled: true });
        assert.equal(screen.parts.find(part => part.name === row.name), row, 'Settings copy/disabled update retains native target');
        assert.ok(ink.some(item => item.value === 'Host changed'));
        const before = calls.length; row.target.onSelect('ray'); assert.equal(calls.length, before, 'Disabled setting does not reach host');
        const up = screen.parts.find(part => part.name === 'v2-settings-up'), down = screen.parts.find(part => part.name === 'v2-settings-down');
        assert.ok(up && down); assert.equal(up.y, down.y); assert.ok(up.x < 800 && down.x > 800, 'Settings chevrons retain centered bottom pair');
        assert.ok(row.target.disabled, 'Disabled Settings excludes native picking');
        screen.update(settingsModel); assert.ok(!row.target.disabled);
        ink.length = 0;
        const candidate = createSettingsScreen({ kit: settingsKit, menu }, {
          model: { entries: [{ id: 'custom', label: 'Custom', locked: true }], versionText: 'Host version' },
          actions: { avatar: actions.avatar, custom() {} },
        });
        candidate.reveal({ delay: 0 });
        assert.deepEqual(settingRows(candidate).map(part => part.name), ['v2-settings-avatar'], 'Missing and unknown actions have no rows');
        assert.ok(!ink.some(item => item.value === 'Host version'));
        assert.equal(new Set(menu.hands.targets.map(target => target.name)).size, menu.hands.targets.length);
        screen.remove(); screen.remove(); assert.ok(candidate.parts.every(part => part.alive && !part.removing));
        const [avatar] = settingRows(candidate);
        avatar.show = avatar.want = 1; avatar.target.onSelect('click');
        assert.deepEqual(calls.at(-1), ['avatar', avatar, 'click']);
        candidate.remove(); candidate.remove();
        assert.ok(persistent.alive && !persistent.removing); assert.equal(updates.size, kitUpdates, 'Settings owned motion tick is removed');
        const bars = api.buildHomeV2Bars({ kit: settingsKit, menu }, { selected: 'settings', utilities: [
          { id: 'back', icon: 'back', onSelect() {} }, { id: 'audio', icon: 'audio', onSelect() {} },
        ] });
        assert.ok(bars.some(part => part.name === 'v2-utility-audio') && bars.some(part => part.name === 'v2-utility-back'), 'Settings descendants retain supplied Back');
        bars.dispose();
        const optionModel = disabled => ({ entries: [{ id: 'obstaclesOff', label: disabled ? 'Unavailable' : 'Obstacles off: On', disabled }] });
        const options = createOptionsScreen({ kit: settingsKit, menu }, { model: optionModel(true), actions: { selectOption(...args) { calls.push(args); } } });
        options.reveal({ delay: 0 });
        const oldOption = options.parts.find(p => p.settingId === 'obstaclesOff');
        assert.ok(oldOption.target.disabled);
        ink.length = 0; options.update(optionModel(false));
        assert.ok(ink.some(i => i.value === 'Obstacles off: On'));
        const enabledOption = options.parts.find(p => p.settingId === 'obstaclesOff');
        assert.equal(enabledOption, oldOption); assert.equal(enabledOption.locked, false);
        assert.equal(enabledOption.target.disabled, false);
        enabledOption.show = enabledOption.want = 1; enabledOption.target.onSelect('ray');
        assert.deepEqual(calls.at(-1), ['obstaclesOff', enabledOption, 'ray']);
        options.remove();
      } finally { settingsKit.dispose(); }
      assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
    }
    {
      const { innerWidth, innerHeight } = globalThis, xr = menu.xr.active;
      globalThis.innerWidth = 390; globalThis.innerHeight = 844; menu.xr.active = false;
      const phone = api.createKit(menu, pc), calls = [];
      try {
        assert.ok(phone.metrics.phonePortrait);
        const { setupInputModel } = await import('../src/screens/menu/setup.js');
        const input = { available: ['webcam', 'vr', 'mouse'], touch: true, arEnabled: false, busy: false, lockedInput: 'webcam' };
        const chosen = [], welcome = createSetupScreen({ kit: phone, menu }, {
          model: setupInputModel({ ...input, shown: ['webcam', 'mouse'] }),
          actions: { showAll: () => chosen.push('all'), selectInput: id => chosen.push(id) }
        });
        const setupPart = id => welcome.parts.find(p => p.name === `setup-${id}`);
        const expose = () => { for (const p of welcome.parts) p.show = p.want = 1; };
        welcome.reveal({ delay: 0 }); expose();
        assert.equal(setupPart('show-all').w, phone.layout.homeCentre.w - 48);
        setupPart('show-all').target.onSelect('click');
        welcome.update(setupInputModel(input)); expose();
        assert.ok(!setupPart('up') && !setupPart('down') && !setupPart('account'));
        for (const id of ['webcam', 'vr', 'ar', 'mouse']) {
          const p = setupPart(id), v = p.scrollViewports[0];
          assert.ok(p.w === v.w && p.y - p.h / 2 >= v.y && p.y + p.h / 2 <= v.y + v.h, `${id} fits portrait Welcome`);
          assert.equal(Boolean(p.target.disabled), id === 'vr' || id === 'ar');
          p.target.onSelect('click');
        }
        assert.deepEqual(chosen, ['all', 'webcam', 'mouse']);
        welcome.update({ view: 'mouse', title: 'Touch', touch: true, busy: false, disabled: false });
        const notice = setupPart('mouse-notice'), heading = setupPart('header');
        const gap = notice.y - notice.h / 2 - (heading.y + heading.h / 2);
        assert.ok(Math.abs(gap - phone.metrics.TARGET_GAP) < .01, 'Touch notice follows the heading');
        const webcam = { view: 'camera', title: 'Webcam setup', busy: false, disabled: false };
        welcome.update({ ...webcam, camera: { state: 'permission', label: 'Camera access', guidance: 'Allow camera access.',
          action: { kind: 'allowCamera', label: 'Allow camera', available: true, disabled: false } } });
        const width = phone.layout.homeCentre.w - 48;
        assert.equal(setupPart('camera-action').w, width);
        welcome.update({ ...webcam, camera: { state: 'framing', guidance: 'Step back', status: 'Ready', framing: { inFrame: true } } });
        assert.equal(welcome.parts.find(p => p.name === 'camera-preview').w, width);
        assert.equal(setupPart('camera-status').h, Math.round(phone.metrics.BODY * 1.8));
        welcome.remove();
        const tracking = createCalibrationScreen({ kit: phone, menu }, { model: { ...webcam, view: 'tracking',
          tracking: { state: 'ready', guidance: 'Step back', framing: { label: 'In frame', inFrame: true } } }, actions: {} });
        const ring = tracking.parts.find(p => p.name === 'calibration-tracking-ring');
        const tip = tracking.parts.find(p => p.name === 'calibration-tracking-framing');
        assert.ok(ring.w > 340 && ring.w <= width && ring.h === ring.w);
        assert.ok(tip.h >= phone.metrics.BODY && tip.y + tip.h / 2 <= tip.scrollViewports[0].y + tip.scrollViewports[0].h + .01);
        tracking.remove();
        const actions = Object.fromEntries(settingsIds.map(id => [id, (...args) => calls.push([id, ...args])]));
        const screen = createSettingsScreen({ kit: phone, menu }, { model: settingsModel, actions });
        screen.reveal({ delay: 0 });
        for (const part of screen.parts) part.show = part.want = 1;
        const rows = settingRows(screen), last = rows.at(-1);
        assert.deepEqual(rows.map(p => p.settingId), settingsIds);
        assert.ok(rows.every((p, i) => p.x === rows[0].x && (!i || p.y >= rows[i - 1].y + p.h)), 'Phone Settings uses one column');
        assert.ok(!screen.parts.some(p => /^v2-settings-(up|down)$/.test(p.name)), 'Phone Settings has no paging arrows');
        const page = api.getScrollRegions(menu).find(r => r.axis === 'y' && screen.parts.includes(r.owner));
        assert.ok(page, 'Phone Settings registers vertical scrolling');
        const viewport = page.viewports[0], start = rows[0].y;
        assert.ok(last.target.disabled && last.y + last.h / 2 > viewport.y + viewport.h);
        assert.ok(page.beginDrag(0) && page.dragBy(17, 16) && page.endDrag(120));
        assert.ok(Math.abs(start - rows[0].y - 17) < .01, 'A slow drag retains pixel travel without snapping');
        assert.ok(rows[0].target.disabled, 'Partially clipped first row is not selectable');
        assert.ok(page.beginDrag(150) && page.dragBy(viewport.h * rows.length, 200) && page.endDrag(320));
        assert.ok(last.y - last.h / 2 >= viewport.y && last.y + last.h / 2 <= viewport.y + viewport.h + .01);
        assert.ok(!last.target.disabled, 'Theme is reachable at the end of the list');
        last.target.onSelect('click');
        screen.update({ ...settingsModel, disabled: true });
        assert.ok(last.target.disabled); last.target.onSelect('click');
        assert.deepEqual(calls, [['theme', last, 'click']], 'Only enabled Theme reaches the host');
        screen.remove();

        // Settings destinations are callback-gated; Options supplies per-entry locks.
        const entry = { id: 'choice', label: 'Choice' };
        const options = createOptionsScreen({ kit: phone, menu }, { model: { entries: [entry] }, actions: { selectOption: id => calls.push(id) } });
        options.reveal({ delay: 0 });
        const [choice] = settingRows(options);
        choice.show = choice.want = 1;
        options.update({ entries: [{ ...entry, locked: true }] });
        assert.ok(choice.locked); choice.target.onSelect('click');
        assert.equal(calls.length, 1, 'Locked option does not reach the host');
        options.update({ entries: [entry] }); choice.target.onSelect('click');
        assert.equal(calls.at(-1), entry.id);
        options.remove();
      } finally {
        phone.dispose(); globalThis.innerWidth = innerWidth; globalThis.innerHeight = innerHeight; menu.xr.active = xr;
      }
    }
    console.log('Shared Settings ordered-actions/update/disabled/bottom-chevrons/phone-drag/locked/staged-lifetime/no-Back checks passed (source-only).');
    {
      const { innerWidth, innerHeight } = globalThis, xr = menu.xr.active;
      globalThis.innerWidth = 320; globalThis.innerHeight = 568; menu.xr.active = false;
      const phone = api.createKit(menu, pc), calls = [];
      try {
        const bars = api.buildHomeV2Bars({ kit: phone, menu }, { selected: 'create' });
        assert.ok(bars.some(p => p.name === 'v2-hamburger'));
        const model = { task: 0, page: 'songs', provider: 'all', songs: [],
          results: Array.from({ length: 12 }, (_, id) => ({ id, title: 'Song', artist: 'Artist', sourceLabel: 'AeroBeat' })) };
        const screen = createAuthoringScreen({ kit: phone, menu }, { model, actions: { task: id => calls.push(id), add: id => calls.push(id) } });
        screen.reveal({ delay: 0 });
        const find = name => screen.parts.find(p => p.name === name);
        for (const p of screen.parts) p.show = p.want = 1;
        assert.equal(find('search-radio-5').w, phone.layout.centre.w - 48);
        find('search-radio-0').target.onSelect('click');
        for (const p of screen.parts) p.show = p.want = 1;
        const page = api.getScrollRegions(menu).find(r => screen.parts.includes(r.owner));
        assert.ok(page && !find('create-next'));
        assert.ok(page.viewports[0].y + page.viewports[0].h > phone.layout.centre.bottom);
        const last = find('create-add-11');
        assert.ok(last.target.disabled);
        assert.ok(page.beginDrag(0) && page.dragBy(5000, 16) && page.endDrag(120));
        assert.ok(!last.target.disabled);
        last.target.onSelect('click');
        assert.deepEqual(calls, [0, 11]);
        const live = { uploads: Array.from({ length: 12 }, (_, id) => ({ state: 'failed', title: 'Song', error: 'Offline', id })) };
        screen.update({ task: 3, live });
        const failed = find('create-upload-11'), retry = find('create-retry-11');
        assert.equal(retry.w, phone.layout.centre.w - 48);
        assert.equal(failed.w, retry.w);
        assert.ok(retry.y - retry.h / 2 >= failed.y + failed.h / 2 + phone.metrics.TARGET_GAP);
        for (const p of screen.parts) p.show = p.want = 1;
        const uploadsPage = api.getScrollRegions(menu).find(r => screen.parts.includes(r.owner));
        assert.ok(uploadsPage.beginDrag(0) && uploadsPage.dragBy(5000, 16) && uploadsPage.endDrag(120));
        assert.ok(!retry.target.disabled && !find('create-next'));
        screen.remove(); bars.dispose();
      } finally {
        phone.dispose(); globalThis.innerWidth = innerWidth; globalThis.innerHeight = innerHeight; menu.xr.active = xr;
      }
    }
    {
      const saved = [globalThis.innerWidth, globalThis.innerHeight, globalThis.window, menu.xr.active];
      globalThis.window = new EventTarget(); menu.xr.active = false;
      const achievements = Array.from({ length: 14 }, (_, id) => ({ id, category: `Group ${id}`, title: 'Run', detail: 'One mile' }));
      const categories = achievements.map(({ category: label }, n) => ({ label, free: [{ id: `icon${n}`, draw() {} }], premium: [] }));
      try {
        for (const [create, model, panelName, last] of [
          [createSettingsAchievementsScreen, { achievements }, 'settings-achievements', 'settings-achievements-13'],
          [createSettingsMultiplayerScreen, { signedIn: true, ageBand: 'teen', error: true }, 'multiplayer-panel', 'multiplayer-voice'],
          [createSettingsMultiplayerScreen, { signedIn: true }, 'multiplayer-panel', 'multiplayer-age'],
          [createIconSelectorScreen, { categories, selected: 'icon0', profile: { name: 'Runner' } }, 'icon-categories', null],
        ]) {
          globalThis.innerWidth = 412; globalThis.innerHeight = 810;
          const kit = api.createKit(menu, pc), screen = create({ kit, menu }, { model, actions: { birthday() {}, setPreference() {}, chooseIcon() {} } });
          const get = name => screen.parts.find(p => p.name === name);
          const show = () => { for (const p of screen.parts) p.show = p.want = 1; };
          try {
            screen.reveal({ delay: 0 }); show();
            get('icon-tab-list')?.target.onSelect('click');
            for (const [w, h] of [[412, 810], [810, 412], [320, 568], [568, 320], [412, 810]]) {
              globalThis.innerWidth = w; globalThis.innerHeight = h; window.dispatchEvent(new Event('resize')); show();
              const L = kit.layout, panel = get(panelName);
              assert.ok(Math.abs(panel.y + panel.h / 2 - L.bottom + L.inset) < .01, `${panelName} bottom at ${w}x${h}`);
              assert.ok(panel.y - panel.h / 2 >= L.centre.top - .01);
              assert.ok(!screen.parts.some(p => /-(up|down|page)$/.test(p.name)));
              const region = api.getScrollRegions(menu).find(r => r.owner === panel);
              if (region) {
                assert.ok(region.beginDrag(0)); region.dragBy(10000, 16); region.endDrag(120);
              }
              const tail = last ? get(last) : screen.parts.filter(p => p.name.startsWith('icon-category-') && !p.hidden).at(-1);
              if (!last) assert.equal(painted(tail).text[0].value, 'Group 13');
              assert.ok(!tail.hidden && !tail.disabled && tail.y + tail.h / 2 <= L.bottom - L.inset + .01, `${panelName} ${w}x${h}`);
            }
          } finally { screen.remove(); kit.dispose(); }
        }
      } finally {
        [globalThis.innerWidth, globalThis.innerHeight, globalThis.window, menu.xr.active] = saved;
        if (saved[2] === undefined) delete globalThis.window;
      }
    }
    const accountModel = freezeHome({ signedIn: true, account: { handle: 'Host athlete', initial: 'H', tierLabel: 'Host tier', friendCode: 'HOST-CODE', scoreLabel: 'Host score', avatar: null }, progress: { dayStreak: null, weekStreak: null, totalHours: null, weekMinutes: null, trendPoints: null, trendsLocked: false, disabled: false }, rows: Array.from({ length: 7 }, (_, i) => ({ id: `host-item-${i}`, label: `Host item ${i}`, sub: 'Host detail', value: '›', disabled: false, locked: false })), signInDisabled: false, showBack: true, backDisabled: false });
    {
      const { innerWidth, innerHeight } = globalThis, xr = menu.xr.active;
      globalThis.innerWidth = 320; globalThis.innerHeight = 568; menu.xr.active = false;
      const phone = api.createKit(menu, pc);
      try {
        const model = { ...accountModel, showBack: false };
        const screen = createAccountScreen({ kit: phone, menu }, { model: { ...model, signedIn: false },
          actions: { signIn() {}, selectAccountItem() {}, openProgress() {} } });
        const find = name => screen.parts.find(p => p.name === `account-${name}`);
        const width = phone.layout.homeCentre.w - 48;
        assert.equal(find('signin').w, width);
        screen.update(model); screen.reveal({ delay: 0 });
        for (const p of screen.parts) p.show = p.want = 1;
        assert.equal(find('host-item-0').w, width);
        assert.ok(!find('list-up') && !find('list-down'));
        const region = api.getScrollRegions(menu).find(r => r.owner === find('panel'));
        const progress = find('progress'), viewport = progress.scrollViewports[0];
        assert.equal(viewport.y + viewport.h, phone.layout.bottom - phone.layout.inset - 24);
        assert.ok(region.beginDrag(0) && region.dragBy(10000, 100) && region.endDrag(200));
        assert.equal(progress.y + progress.h / 2, viewport.y + viewport.h);
        assert.ok(!progress.target.disabled && find('host-item-0').target.disabled);
        screen.remove();
      } finally {
        phone.dispose(); globalThis.innerWidth = innerWidth; globalThis.innerHeight = innerHeight; menu.xr.active = xr;
      }
    }
    for (const profile of ['desktop', 'mobile', 'vr']) {
      const accountKit = api.createKit(menu, pc, { profile });
      try {
        const persistent = accountKit.add({ kind: 'plate', name: 'host-account-chrome', x: 800, y: 40, w: 75, h: 75, noMat: true, keep: true, onSelect() {} });
        api.hoverTip(accountKit, persistent, 'Host chrome tooltip'); const kitUpdates = updates.size, calls = [];
        const actions = { selectAccountItem: (...args) => calls.push(['item', ...args]), signIn: (...args) => calls.push(['signin', ...args]), openProgress: (...args) => calls.push(['progress', ...args]), back: (...args) => calls.push(['back', ...args]) };
        ink.length = 0;
        const screen = createAccountScreen({ kit: accountKit, menu }, { model: accountModel, actions });
        assert.ok(screen.parts.every(part => [part.x, part.y, part.w, part.h].every(Number.isFinite)), `${profile}: finite Account geometry`);
        assert.ok(!screen.parts.some(part => /top-bar|bottom-bar/.test(part.name)));
        assert.equal(screen.parts.find(part => part.name === 'account-panel').w, accountKit.layout.homeCentre.w, 'Account matches Goal width');
        assert.ok(!ink.some(item => /NaN|0-day streak|0 total hours|0 min this week/.test(item.value)), 'Unknown Account facts are not fabricated zero values');
        assert.ok(!ink.some(item => /kcal/.test(item.value)), 'Missing calories are hidden');
        for (const totalCalories of [0, 12479.5, 12480, null]) {
          ink.length = 0;
          screen.update({ ...accountModel, progress: { ...accountModel.progress, totalCalories } });
          const estimates = ink.filter(item => /kcal/.test(item.value)).map(item => item.value);
          assert.deepEqual(estimates, totalCalories == null ? [] : [`${totalCalories === 0 ? '0' : '12,480'} kcal estimated on this browser`]);
        }
        const row = screen.parts.find(part => part.name === 'account-host-item-0');
        assert.ok(row?.target); row.show = row.want = 1; row.target.onSelect('ray');
        assert.deepEqual(calls.at(-1), ['item', 'host-item-0', row, 'ray']);
        const original = screen.parts.slice(); screen.update(accountModel); assert.deepEqual(screen.parts, original);
        screen.update({ ...accountModel, rows: accountModel.rows.map((entry, i) => i ? entry : { ...entry, label: 'Host changed', disabled: true }) });
        assert.equal(screen.parts.find(part => part.name === row.name), row);
        const before = calls.length; row.target.onSelect('ray'); assert.equal(calls.length, before, 'Disabled Account row does not invoke host');
        const back = screen.parts.find(part => part.name === 'back'); back.show = back.want = 1; back.target.onSelect('ray'); assert.deepEqual(calls.at(-1), ['back', back, 'ray']);
        const panel = screen.parts.find(p => p.name === 'account-panel');
        panel.show = panel.want = 1;
        const region = api.getScrollRegions(menu).find(r => r.owner === panel);
        const card = screen.parts.find(p => p.name === 'account-card');
        const viewport = card.scrollViewports[0];
        const drag = pixels => {
          assert.ok(region.beginDrag(0));
          assert.ok(region.dragBy(pixels, 100));
          assert.ok(region.endDrag(200));
          for (const p of screen.parts.filter(p => p.scrollViewports)) {
            const top = p.y - p.h / 2, bottom = top + p.h;
            const outside = bottom <= viewport.y || top >= viewport.y + viewport.h;
            assert.equal(p.hidden, outside, `${profile}: ${p.name} culled only outside Account after release`);
            if (top < viewport.y || bottom > viewport.y + viewport.h) assert.ok(!p.target || p.target.disabled);
          }
        };
        drag(card.h / 2);
        assert.ok(card.y - card.h / 2 < viewport.y && !card.hidden);
        drag(10000);
        assert.ok(card.hidden);
        drag(-10000);
        assert.ok(!card.hidden);
        screen.update({ ...accountModel, signedIn: false });
        assert.equal(screen.parts.find(part => part.name === 'account-panel').w, accountKit.layout.homeCentre.w, 'Guest matches Goal width');
        const signin = screen.parts.find(part => part.name === 'account-signin'); assert.ok(signin?.target); signin.show = signin.want = 1; signin.target.onSelect('ray'); assert.deepEqual(calls.at(-1), ['signin', signin, 'ray']);
        screen.update({ ...accountModel, signedIn: false, signInDisabled: true });
        assert.equal(screen.parts.find(part => part.name === signin.name), signin); const after = calls.length; signin.target.onSelect('ray'); assert.equal(calls.length, after);
        const candidate = createAccountScreen({ kit: accountKit, menu }, { model: accountModel, actions: {} }); candidate.reveal({ delay: 0 });
        assert.equal(new Set(menu.hands.targets.map(target => target.name)).size, menu.hands.targets.length);
        screen.remove(); screen.remove(); assert.ok(candidate.parts.every(part => part.alive && !part.removing));
        const disabled = candidate.parts.find(part => part.name === row.name); assert.ok(!disabled.target || disabled.disabled || disabled.target.disabled);
        candidate.remove(); candidate.remove(); assert.ok(persistent.alive && !persistent.removing); assert.equal(updates.size, kitUpdates);
      } finally { accountKit.dispose(); }
      assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
    }
    console.log('Shared Account guest/supplied-ID/unknown-facts/update/disabled/staged-lifetime checks passed (source-only).');
    const privacyModel = freezeHome({ preferences: Array.from({ length: 9 }, (_, i) => ({ id: `host-sharing-${i}`, label: `Sharing ${i}`, value: false, disabled: false, lockLabel: null })), showBack: true });
    for (const profile of ['desktop', 'mobile', 'vr']) {
      const privacyKit = api.createKit(menu, pc, { profile });
      try {
        const persistent = privacyKit.add({ kind: 'plate', name: 'host-privacy-chrome', x: 800, y: 40, w: 75, h: 75, noMat: true, keep: true, onSelect() {} });
        api.hoverTip(privacyKit, persistent, 'Host chrome tooltip'); const kitUpdates = updates.size, calls = [];
        const screen = createAccountPrivacyScreen({ kit: privacyKit, menu }, { model: privacyModel, actions: { setPreference: (...args) => calls.push(args), back() {} } });
        assert.ok(screen.parts.every(part => [part.x, part.y, part.w, part.h].every(Number.isFinite)));
        assert.equal(screen.parts.find(part => part.name === 'privacy-panel').w, privacyKit.layout.homeCentre.w, 'Sharing Privacy matches Goal width');
        const row = screen.parts.find(part => part.name === 'privacy-host-sharing-0'); row.show = row.want = 1;
        row.target.onSelect('ray'); row.target.onSelect('ray');
        assert.deepEqual(calls, [['host-sharing-0', true, row, 'ray'], ['host-sharing-0', true, row, 'ray']], 'Sharing preference intent is native and never optimistically toggles supplied truth');
        const original = screen.parts.slice(); screen.update(privacyModel); assert.deepEqual(screen.parts, original);
        const back = screen.parts.find(part => part.name === 'back'); assert.equal(back.x, privacyKit.layout.left + 220); assert.equal(back.y, privacyKit.layout.footerY);
        ink.length = 0;
        screen.update({ ...privacyModel, preferences: privacyModel.preferences.map((entry, i) => i ? entry : { ...entry, lockLabel: '18+' }) });
        const restricted = screen.parts.find(part => part.name === row.name), before = calls.length;
        assert.ok(ink.some(item => item.value === '18+')); assert.ok(!restricted.locked, 'Age restriction must never invoke Premium prompt');
        restricted.show = restricted.want = 1; restricted.target.onSelect('ray'); assert.equal(calls.length, before);
        const candidate = createAccountPrivacyScreen({ kit: privacyKit, menu }, { model: privacyModel, actions: {} }); candidate.reveal({ delay: 0 });
        assert.equal(new Set(menu.hands.targets.map(target => target.name)).size, menu.hands.targets.length);
        screen.remove(); screen.remove(); assert.ok(candidate.parts.every(part => part.alive && !part.removing));
        const disabled = candidate.parts.find(part => part.name === row.name); assert.ok(!disabled.target || disabled.disabled || disabled.target.disabled);
        candidate.remove(); candidate.remove(); assert.ok(persistent.alive && !persistent.removing); assert.equal(updates.size, kitUpdates);
      } finally { privacyKit.dispose(); }
      assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
    }
    console.log('Shared Account Privacy authoritative-toggle/age-restriction/native-width/staged-lifetime checks passed (source-only).');
    const friendsModel = freezeHome({ signedIn: true, section: 'activity', sections: ['activity', 'you', 'code', 'add', 'requests', 'list', 'referrals'].map(id => ({ id, label: id })), disabled: false, restriction: null, message: null, signInDisabled: false, summary: null,
      activity: [{ id: 'host-activity', who: 'Host friend', what: 'Host workout', when: 'Host time', isYou: false, reactedBy: [], reactions: [{ id: 'host-reaction', emoji: '🔥', count: null, selected: false, disabled: false }] }], yourActivity: [],
      progress: { dayStreak: null, weekStreak: null, weekMinutes: null, days: [null, null, null, null, null, null, null] }, code: { value: 'HOST-23', qr: null, disabled: false }, add: { value: 'ABC234', disabled: false, sendDisabled: false, findHandleVisible: true }, requests: [{ id: 'host-request', text: 'Host request', disabled: false }], friends: [{ id: 'host-person', handle: 'Host person', last: null, disabled: false }], referral: { title: 'Host referral title', body: 'Host referral detail' }, showBack: true });
    for (const profile of ['desktop', 'mobile', 'vr']) {
      const friendsKit = api.createKit(menu, pc, { profile });
      try {
        const persistent = friendsKit.add({ kind: 'plate', name: 'host-friends-chrome', x: 800, y: 40, w: 75, h: 75, noMat: true, keep: true, onSelect() {} });
        api.hoverTip(friendsKit, persistent, 'Host chrome tooltip'); const kitUpdates = updates.size, calls = [];
        const actions = Object.fromEntries(['guestSignIn', 'selectSection', 'react', 'invite', 'newCode', 'enterCodeKey', 'deleteCodeKey', 'sendRequest', 'findByHandle', 'acceptRequest', 'declineRequest', 'removeFriend', 'blockFriend', 'reportFriend', 'back'].map(key => [key, (...args) => calls.push([key, ...args])]));
        const screen = createFriendsScreen({ kit: friendsKit, menu }, { model: friendsModel, actions });
        const choose = name => { const p = screen.parts.find(part => part.name === name); assert.ok(p?.target, `${profile}: ${name}`); p.show = p.want = 1; return p; };
        assert.equal(screen.parts.find(part => part.name === 'friends-panel').w, profile === 'desktop' ? 1300 : friendsKit.layout.centre.w);
        const react = choose('react-host-activity-host-reaction'); react.target.onSelect('ray'); react.target.onSelect('ray');
        assert.equal(calls.length, 2, `${profile}: reaction action; disabled=${react.disabled}`);
        assert.deepEqual(calls.slice(-2), [['react', 'host-activity', 'host-reaction', react, 'ray'], ['react', 'host-activity', 'host-reaction', react, 'ray']], 'Friends reaction remains host intent, not optimistic success');
        const original = screen.parts.slice(); screen.update(friendsModel); assert.deepEqual(screen.parts, original);
        screen.update({ ...friendsModel, restriction: 'Host restricted' });
        const restricted = choose(react.name), count = calls.length; restricted.target.onSelect('ray'); assert.equal(calls.length, count); assert.ok(!restricted.locked);
        for (const [section, name, action, args] of [['requests', 'req-accept-host-request', 'acceptRequest', ['host-request']], ['list', 'friend-report-host-person', 'reportFriend', ['host-person']], ['code', 'friends-invite', 'invite', []], ['add', 'kp-2', 'enterCodeKey', ['2']]]) {
          screen.update({ ...friendsModel, section, ...(section === 'add' ? { add: { ...friendsModel.add, value: 'ABC23', sendDisabled: true } } : {}) });
          const p = choose(name); const n = calls.length; p.target.onSelect('ray');
          assert.equal(calls.length, n + 1, `${profile} ${section}: expected native action; disabled=${p.disabled}`);
          assert.deepEqual(calls.at(-1), [action, ...args, p, 'ray']);
          assert.ok(screen.parts.every(part => [part.x, part.y, part.w, part.h].every(Number.isFinite)));
        }
        const page = choose('kp-page'); page.target.onSelect('ray'); assert.ok(screen.parts.some(part => part.name === 'kp-8'), 'Authored keypad paging is local UI and requires no host callback');
        screen.update({ ...friendsModel, section: 'add' });
        const send = choose('kp-send'), sentBefore = calls.length; send.target.onSelect('ray'); assert.equal(calls.length, sentBefore + 1); assert.deepEqual(calls.at(-1), ['sendRequest', 'ABC234', send, 'ray']);
        screen.update({ ...friendsModel, section: 'add', add: { ...friendsModel.add, sendDisabled: true } });
        const unavailable = choose('kp-send'), before = calls.length; unavailable.target.onSelect('ray'); assert.equal(calls.length, before);
        for (const section of ['you', 'referrals']) { screen.update({ ...friendsModel, section }); assert.ok(screen.parts.some(part => part.name === (section === 'you' ? 'you-streaks' : 'friends-referrals'))); }
        screen.update({ ...friendsModel, signedIn: false }); assert.equal(screen.parts.find(part => part.name === 'friends-panel').w, profile === 'desktop' ? 760 : friendsKit.layout.centre.w);
        const signin = choose('friends-signin'); signin.target.onSelect('ray'); assert.deepEqual(calls.at(-1), ['guestSignIn', signin, 'ray']);
        const candidate = createFriendsScreen({ kit: friendsKit, menu }, { model: friendsModel, actions: {} }); candidate.reveal({ delay: 0 });
        assert.equal(new Set(menu.hands.targets.map(target => target.name)).size, menu.hands.targets.length);
        screen.remove(); screen.remove(); assert.ok(candidate.parts.every(part => part.alive && !part.removing));
        const disabled = candidate.parts.find(part => part.name === react.name); assert.ok(!disabled.target || disabled.disabled || disabled.target.disabled);
        candidate.remove(); candidate.remove(); assert.ok(persistent.alive && !persistent.removing); assert.equal(updates.size, kitUpdates);
      } finally { friendsKit.dispose(); }
      assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
    }
    console.log('Shared Friends seven-section/native-ID/restriction/keypad/authoritative-state/staged-lifetime checks passed (source-only).');
    {
      const { innerWidth, innerHeight, window: savedWindow } = globalThis, xr = menu.xr.active;
      globalThis.window = new EventTarget(); menu.xr.active = false;
      const rows = Array.from({ length: 32 }, (_, i) => ({ id: `f${i}`, label: `Friend ${i}`, handle: `Friend ${i}`, disabled: true, art: 'Pip', tier: '—', level: '—' }));
      const social = { title: 'Friends', selected: 'friends', heading: 'My friends', options: [{ id: 'friends', label: 'My friends' }, { id: 'requests', label: 'Requests' }], rows };
      const list = { signedIn: true, section: 'list', sections: [{ id: 'list', label: 'Friends' }], showBack: false, friends: rows };
      try {
        for (const [w, h] of [[320, 568], [412, 810], [1600, 1000]]) {
          globalThis.innerWidth = w; globalThis.innerHeight = h;
          const kit = api.createKit(menu, pc), calls = [], actions = { act: (...args) => calls.push(args), choose: id => calls.push(id) };
          try {
            for (const [factory, model, prefix] of [[createSocialSettingsScreen, social, 'social-card-'], [createFriendsScreen, list, 'friend-']]) {
              const bars = api.buildHomeV2Bars({ kit, menu }, { selected: model === list ? 'friends' : 'settings' });
              const view = factory({ kit, menu }, { model, actions }), get = key => view.parts.find(p => p.name === key);
              view.reveal({ delay: 0 });
              if (w === 1600) {
                assert.ok(model === list ? get('friends-panel').w === 1300 && get('list-list-down') : get('social-down') && get('social-card-f0').x !== get('social-card-f1').x);
              } else {
                assert.ok(bars.some(p => p.name === 'v2-hamburger') && bars.some(p => p.name === 'v2-top-bar'));
                for (const [width, height] of [[w,h], [h,w], [w,h]]) {
                  globalThis.innerWidth = width; globalThis.innerHeight = height; window.dispatchEvent(new Event('resize'));
                  for (const p of view.parts) p.show = p.want = 1;
                  assert.ok(!view.parts.some(p => /-(up|down)$|friends-sec-/.test(p.name)));
                  const page = api.getScrollRegions(menu).find(r => view.parts.includes(r.owner));
                  if (model === list && width === h) assert.ok(get('friend-f0').hidden, 'Home Friends retains scroll on rotation');
                  const last = get(prefix + 'f31');
                  assert.ok(page && last.w >= kit.layout.centre.w - 64);
                  assert.ok(page.beginDrag(0)); page.dragBy(-5000, 16); assert.ok(page.endDrag(120));
                  assert.ok(last.hidden || last.target?.disabled);
                  assert.ok(page.beginDrag(0) && page.dragBy(5000, 16));
                  if (model === social) assert.ok(last.target.disabled);
                  assert.ok(page.endDrag(120)); assert.ok(!last.hidden);
                  if (model === social) {
                    last.target.onSelect('click'); assert.deepEqual(calls.at(-1), ['open', 'f31']);
                    const popup = { ...rows[31], buttons: ['accept', 'decline', 'block', 'flag'].map(id => ({ id, label: id })) };
                    view.update({ ...social, popup });
                    assert.ok(!get('social-card-f31') && last.target.disabled);
                    const panel = get('social-popup');
                    assert.ok(panel.y + panel.h / 2 <= kit.layout.bottom - kit.layout.inset + .01);
                    assert.ok(get('social-close') && get('social-flag-f31').w === last.w);
                    view.update(social);
                  }
                }
              }
              if (w !== 1600 && model === social) {
                for (const p of view.parts) p.show = p.want = 1;
                get('social-requests').target.onSelect('click');
                assert.equal(calls.at(-1), 'requests');
                view.update({ ...social, selected: calls.at(-1), heading: 'Requests', rows: rows.map((row, i) => ({ ...row, id: `r${i}` })) });
                for (const [width, height] of [[w,h], [h,w], [w,h]]) {
                  globalThis.innerWidth = width; globalThis.innerHeight = height; window.dispatchEvent(new Event('resize'));
                  assert.ok(get('social-card-r0') && !get('social-card-r0').hidden && !get('social-card-f0') && !get('social-notice'), `Requests at ${width}x${height}`);
                }
              }
              view.remove(); bars.dispose();
            }
          } finally { kit.dispose(); }
        }
      } finally {
        globalThis.innerWidth = innerWidth; globalThis.innerHeight = innerHeight; menu.xr.active = xr;
        if (savedWindow === undefined) delete globalThis.window; else globalThis.window = savedWindow;
      }
    }
    const audioModel = freezeHome({ music: { value: 6, ready: true, previousDisabled: false, nextDisabled: false }, sfx: { value: null, ready: false, previousDisabled: true, nextDisabled: true }, disabled: false, showBack: true });
    const achievementsModel = freezeHome({ achievements: [{ id: 'host-milestone', title: 'Host milestone', detail: 'Host supplied detail', selected: true, animate: true }], showBack: true });
    for (const profile of ['desktop', 'mobile', 'vr']) {
      const utilityKit = api.createKit(menu, pc, { profile });
      try {
        const persistent = utilityKit.add({ kind: 'plate', name: 'host-utility-chrome', x: 800, y: 40, w: 75, h: 75, noMat: true, keep: true, onSelect() {} });
        api.hoverTip(utilityKit, persistent, 'Host chrome tooltip'); const kitUpdates = updates.size, calls = [];
        const audio = createAudioScreen({ kit: utilityKit, menu }, { model: audioModel, actions: { adjustVolume: (...args) => calls.push(args), back: (...args) => calls.push(['back', ...args]) } });
        const choose = (screen, name) => { const p = screen.parts.find(part => part.name === name); assert.ok(p?.target, `${profile}: ${name}`); p.show = p.want = 1; return p; };
        const audioPanel = audio.parts.find(p => p.name === 'v2-audio-panel');
        assert.equal(audioPanel.w, utilityKit.layout.homeCentre.w);
        ink.length = 0; audioPanel.redraw();
        assert.deepEqual(ink.map(t => t.value), ['Audio', 'Music', 'Sound Effects'], `${profile}: no Audio subtitle`);
        const next = choose(audio, 'v2-audio-music-next'); next.target.onSelect('ray'); next.target.onSelect('ray'); assert.equal(calls.length, 2); assert.deepEqual(calls, [['music', 1, next, 'ray'], ['music', 1, next, 'ray']]);
        assert.equal(audioModel.music.value, 6); const original = audio.parts.slice(); audio.update(audioModel); assert.deepEqual(audio.parts, original);
        const unknown = choose(audio, 'v2-audio-sfx-next'); unknown.target.onSelect('ray'); assert.equal(calls.length, 2);
        for (const patch of [{ ready: false }, { nextDisabled: true }, { value: null }]) { audio.update({ ...audioModel, music: { ...audioModel.music, ...patch } }); assert.equal(choose(audio, next.name), next); const n = calls.length; next.target.onSelect('ray'); assert.equal(calls.length, n); }
        audio.update({ ...audioModel, disabled: true }); const guarded = calls.length; next.target.onSelect('ray'); assert.equal(calls.length, guarded);
        audio.update(audioModel); const prev = choose(audio, 'v2-audio-music-prev'); prev.target.onSelect('ray'); assert.equal(calls.length, guarded + 1); assert.deepEqual(calls.at(-1), ['music', -1, prev, 'ray']);
        const back = choose(audio, 'back'); back.target.onSelect('ray'); assert.deepEqual(calls.at(-1), ['back', back, 'ray']);
        const audioCandidate = createAudioScreen({ kit: utilityKit, menu }, { model: audioModel, actions: {} }); audioCandidate.reveal({ delay: 0 });
        assert.equal(new Set(menu.hands.targets.map(t => t.name)).size, menu.hands.targets.length); audio.remove(); audio.remove();
        const noAction = choose(audioCandidate, next.name); const n = calls.length; noAction.target.onSelect('ray'); assert.equal(calls.length, n); assert.ok(noAction.disabled || noAction.target.disabled);
        audioCandidate.remove(); audioCandidate.remove(); assert.equal(updates.size, kitUpdates);
        const achievements = createAchievementsScreen({ kit: utilityKit, menu }, { model: achievementsModel, actions: {} });
        let card = achievements.parts.find(p => p.name === 'v2-achievement-host-milestone'); assert.ok(card && !card.target); assert.equal(card.flash, 1); card.flash = 0.25;
        achievements.update(achievementsModel); assert.equal(achievements.parts.find(p => p.name === card.name), card); assert.equal(card.flash, 0.25);
        const off = { ...achievementsModel, achievements: [{ ...achievementsModel.achievements[0], animate: false }] }; achievements.update(off); card.flash = 0.1; achievements.update(achievementsModel); assert.equal(card.flash, 1);
        achievements.update({ ...achievementsModel, showBack: false }); card = achievements.parts.find(p => p.name === card.name); assert.notEqual(card.flash, 1, 'Retained event must not replay on structural rebuild');
        const rows = Array.from({ length: 9 }, (_, i) => ({ id: `host-overflow-${i}`, title: `Host milestone ${i}`, detail: 'Host detail', selected: false, animate: false }));
        achievements.update({ ...achievementsModel, achievements: rows });
        const up = achievements.parts.find(p => p.name === 'v2-achievements-up'), down = achievements.parts.find(p => p.name === 'v2-achievements-down'); assert.ok(up?.target && down?.target); assert.equal(up.y, down.y); assert.ok(up.x < utilityKit.layout.centre.x && down.x > utilityKit.layout.centre.x);
        assert.ok(achievements.parts.every(p => [p.x, p.y, p.w, p.h].every(Number.isFinite)));
        const candidate = createAchievementsScreen({ kit: utilityKit, menu }, { model: achievementsModel, actions: {} }); candidate.reveal({ delay: 0 });
        assert.equal(new Set(menu.hands.targets.map(t => t.name)).size, menu.hands.targets.length); achievements.remove(); achievements.remove(); assert.ok(candidate.parts.every(p => p.alive && !p.removing));
        candidate.remove(); candidate.remove(); assert.ok(persistent.alive && !persistent.removing); assert.equal(updates.size, kitUpdates);
        const settingsRows = rows.map((row, i) => ({ ...row, category: i ? 'Time' : 'Distance', earned: !i }));
        const settingsPage = createSettingsAchievementsScreen({ kit: utilityKit, menu }, { model: { achievements: settingsRows } });
        settingsPage.reveal({ delay: 0 });
        const getPart = name => settingsPage.parts.find(p => p.name === name);
        assert.ok(getPart('settings-achievements-down')?.target);
        if (profile !== 'mobile') {
          assert.ok(getPart('settings-achievements').w > getPart('achievement-categories').w);
          choose(settingsPage, 'achievement-categories-1').target.onSelect('ray');
          assert.ok(getPart('settings-achievements-host-overflow-0'));
          assert.ok(!getPart('settings-achievements-host-overflow-1') && !getPart('settings-achievements-down'));
        }
        settingsPage.update({ achievements: [] });
        assert.ok(!getPart('settings-achievements-down'));
        settingsPage.remove(); assert.equal(updates.size, kitUpdates);
      } finally { utilityKit.dispose(); }
      assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
    }
    console.log('Shared Audio, Achievements flash and Settings category/overflow/lifetime checks passed (source-only).');
    // Achievementsibp: real native frame allocation and explicit earned display truth.
    for (const profile of ['desktop', 'mobile', 'vr']) {
      const achievementKit = api.createKit(menu, pc, { profile });
      try {
        const chrome = achievementKit.add({ kind: 'plate', name: 'earned-host-chrome', x: 800, y: 40, w: 75, h: 75, noMat: true, keep: true }); const baseline = updates.size, calls = [];
        const s = createAchievementsScreen({ kit: achievementKit, menu }, { model: achievementsModel, actions: { back: (...args) => calls.push(args) } });
        const find = name => { const p = s.parts.find(it => it.name === name); assert.ok(p, `${profile}: ${name}`); return p; };
        const panel = find('v2-achievements-panel'), card = find('v2-achievement-host-milestone'), back = find('back');
        assert.equal(panel.kind, 'panel'); assert.ok(panel.frameEntity && panel.nativeFrameMat, 'Outer panel keeps native frame');
        assert.equal(card.kind, 'plate'); assert.equal(card.noMat, true); assert.equal(card.depth, 1.72); assert.equal(card.panel, panel); assert.ok(!card.frameEntity && !card.nativeFrameMat && !card.target); assert.equal(card.glassMats.length, 0); assert.ok(!card.inner.children.some(p => p.name === 'slab'));
        assert.deepEqual([card.x, card.w, card.h], [achievementKit.layout.centre.x, panel.w - 48, 150]);
        const initial = s.parts.slice(), targets = initial.map(p => p.target); let redraws = 0; const redraw = card.redraw; card.redraw = (...args) => { redraws++; return redraw(...args); };
        const checkPath = () => {
          const moves = [], lines = [], move = draw.moveTo, line = draw.lineTo;
          draw.moveTo = (...args) => { moves.push(args); return move.apply(draw, args); }; draw.lineTo = (...args) => { lines.push(args); return line.apply(draw, args); };
          try { card.redraw(); } finally { draw.moveTo = move; draw.lineTo = line; }
          return moves.some(p => p[0] === 42 && p[1] === 75) && lines.some(p => p[0] === 54 && p[1] === 88) && lines.some(p => p[0] === 76 && p[1] === 61);
        };
        for (const selected of [false, true]) {
          let priorEarned = false; s.update({ ...achievementsModel, achievements: [{ ...achievementsModel.achievements[0], selected, earned: false }] });
          for (const earned of [true, null, false, undefined, true, false, null, undefined]) {
            const row = { ...achievementsModel.achievements[0], selected }; if (earned !== undefined) row.earned = earned;
            card.flash = .25; redraws = 0; s.update(freezeHome({ ...achievementsModel, achievements: [row] }));
            assert.equal(redraws, Number((earned === true) !== priorEarned), `${profile}: redraw only when painted earned state changes`); assert.equal(card.flash, .25, 'Earned-only updates do not replay flash'); assert.equal(checkPath(), earned === true, `${profile}: selected=${selected}, earned=${earned} check truth`);
            initial.forEach((p, i) => { assert.equal(s.parts[i], p); assert.equal(p.target, targets[i]); }); priorEarned = earned === true;
          }
        }
        back.show = back.want = 1; back.target.onSelect('ray'); assert.deepEqual(calls.at(-1), [back, 'ray']); s.update({ ...achievementsModel, backDisabled: true }); const n = calls.length; back.target.onSelect('ray'); assert.equal(calls.length, n);
        // Geometry/topology changes must stage a candidate, and roll back allocation failure.
        const overflow = { ...achievementsModel, achievements: Array.from({ length: 10 }, (_, i) => ({ id: `earned-overflow:${i}`, title: `Supplied milestone ${i}`, detail: 'Supplied detail', selected: i % 2 === 0, animate: false, earned: i % 3 === 0 })) };
        s.reveal({ delay: 0 }); const add = achievementKit.add, allocated = []; let count = 0;
        achievementKit.add = spec => { if (++count === 4) throw new Error('Achievement allocation sentinel'); const p = add(spec); allocated.push(p); return p; };
        try { assert.throws(() => s.update(overflow), /Achievement allocation sentinel/); } finally { achievementKit.add = add; }
        initial.forEach((p, i) => { assert.equal(s.parts[i], p); assert.ok(p.alive && !p.removing); }); assert.ok(allocated.length && allocated.every(p => p.removing || !p.alive));
        const reveal = achievementKit.reveal, remove = achievementKit.remove; let staged = false, retired = 0;
        achievementKit.reveal = (parts, options) => { assert.ok(initial.every(p => p.alive && !p.removing)); staged = true; return reveal(parts, options); };
        achievementKit.remove = p => { if (initial.includes(p)) { assert.ok(staged); retired++; } return remove(p); };
        try { s.update(overflow); } finally { achievementKit.reveal = reveal; achievementKit.remove = remove; }
        assert.ok(staged); assert.equal(retired, initial.length);
        const cards = s.parts.filter(p => p.achievementId), up = find('v2-achievements-up'), down = find('v2-achievements-down'); assert.equal(cards.length, 10); assert.ok(up.target && down.target);
        const newPanel = find('v2-achievements-panel'); assert.ok(newPanel.frameEntity);
        for (const p of cards) { assert.equal(p.kind, 'plate'); assert.equal(p.noMat, true); assert.ok(!p.target && !p.frameEntity); assert.equal(p.depth, 1.72); assert.equal(p.h, 150); assert.equal(p.w, newPanel.w - 48); }
        const fresh = createAchievementsScreen({ kit: achievementKit, menu }, { model: achievementsModel, actions: {} }); fresh.reveal({ delay: 0 }); assert.equal(new Set(menu.hands.targets.map(t => t.name)).size, menu.hands.targets.length);
        const blockedBack = fresh.parts.find(p => p.name === 'back'); assert.ok(blockedBack.disabled && blockedBack.target.disabled);
        s.remove(); s.remove(); const noCalls = calls.length; back.target.onSelect('ray'); assert.equal(calls.length, noCalls); assert.ok(fresh.parts.every(p => p.alive && !p.removing)); fresh.remove(); fresh.remove(); assert.ok(chrome.alive && !chrome.removing); assert.equal(updates.size, baseline);
        // 079: observe paint AT the actual native texture upload, never a ghost uniform/flash field.
        {
          const saved = { texture: menu.context.texture, beginPath: draw.beginPath, roundRect: draw.roundRect, arc: draw.arc, fill: draw.fill, fillText: draw.fillText }, snapshots = new Map(); let events = [], path = [], pulse;
          draw.beginPath = function (...args) { path = []; return saved.beginPath.apply(this, args); }; draw.roundRect = function (...args) { path.push(['roundRect', ...args]); return saved.roundRect.apply(this, args); }; draw.arc = function (...args) { path.push(['arc', ...args]); return saved.arc.apply(this, args); }; draw.fill = function (...args) { events.push({ op: 'fill', color: this.fillStyle, path: path.slice() }); return saved.fill.apply(this, args); }; draw.fillText = function (...args) { events.push({ op: 'text', value: String(args[0]), font: this.font, color: this.fillStyle }); return saved.fillText.apply(this, args); }; menu.context.texture = function (...args) { const tex = saved.texture.apply(this, args); snapshots.set(tex, events.slice()); events = []; return tex; };
          try {
            const facts = freezeHome({ achievements: [{ id: 'pulse:selected', title: 'Host selected', detail: 'Host detail', selected: true, animate: true, earned: false }, { id: 'pulse:other', title: 'Host other', detail: 'Host detail', selected: false, animate: true, earned: true }], showBack: false }); pulse = createAchievementsScreen({ kit: achievementKit, menu }, { model: facts, actions: {} }); const selected = pulse.parts.find(p => p.achievementId === 'pulse:selected'), other = pulse.parts.find(p => p.achievementId === 'pulse:other');
            const picture = p => { const ops = snapshots.get(p.tex); assert.ok(ops && uploads.includes(p.tex), 'Inspect an actual uploaded native canvas'); const bright = ops.filter(o => o.op === 'fill' && /^rgba\(255,255,255,/.test(o.color)); assert.ok(bright.length <= 1); if (bright.length) { const index = ops.indexOf(bright[0]), alpha = Number(bright[0].color.slice(17, -1)); assert.ok(alpha > 0 && alpha <= .35 && Math.abs(alpha / .35 * 12 - Math.round(alpha / .35 * 12)) < .0001); assert.ok(index > 0 && ops[index - 1].color === api.palette.cardFill); assert.equal(JSON.stringify(bright[0].path), JSON.stringify(ops[index - 1].path)); assert.deepEqual(bright[0].path, [['roundRect', 0, 0, p.w, p.h, 18]]); assert.ok(ops.slice(index + 1).some(o => o.op === 'fill' && o.path.some(v => v[0] === 'arc')) && ops.findIndex(o => o.op === 'text') > index, 'Brightness stays on the rounded background BEFORE badge/text'); } return { ops, bright }; }, frame = () => { for (const fn of [...updates]) fn(.04); };
            const initialPaint = picture(selected); assert.equal(initialPaint.bright.length, 1); assert.equal(picture(other).bright.length, 0); for (const p of [selected, other]) assert.ok(p.kind === 'plate' && p.noMat && !p.target && !p.frameEntity && p.glassMats.length === 0); pulse.reveal({ delay: 0, stagger: 0 }); frame(); assert.ok(selected.show > 0 && !selected.hidden && selected.root.enabled && picture(selected).bright.length === 1, 'Uploaded brightness is visible through genuine native reveal'); const state = selected.flash, sameTexture = selected.tex, sameUploads = uploads.length; pulse.update(facts); assert.equal(selected.flash, state); assert.equal(selected.tex, sameTexture); assert.equal(uploads.length, sameUploads, 'Identical event does not replay or upload');
            for (let i = 0; i < 12; i++) { frame(); picture(selected); assert.equal(picture(other).bright.length, 0); } assert.equal(selected.flash, 0); const normal = picture(selected); assert.equal(normal.bright.length, 0); assert.deepEqual(normal.ops.filter(o => o.op === 'fill' && o.path.some(v => v[0] === 'arc')), initialPaint.ops.filter(o => o.op === 'fill' && o.path.some(v => v[0] === 'arc'))); assert.deepEqual(normal.ops.filter(o => o.op === 'text'), initialPaint.ops.filter(o => o.op === 'text'), 'Pulse never changes badge/title/detail ink'); const idle = uploads.length; for (let i = 0; i < 6; i++) frame(); assert.equal(uploads.length, idle, 'Final zero repaints once, then no idle uploads');
            pulse.update({ ...facts, achievements: facts.achievements.map((row, i) => i ? row : { ...row, animate: false }) }); pulse.update(facts); assert.equal(picture(selected).bright.length, 1); assert.equal(picture(other).bright.length, 0); pulse.update({ ...facts, achievements: facts.achievements.map((row, i) => i ? row : { ...row, selected: false }) }); assert.equal(picture(selected).bright.length, 0, 'Unselection immediately restores base paint without inventing earned truth');
            const old = pulse.parts.slice(), ticks = updates.size, reveal = achievementKit.reveal; achievementKit.reveal = () => { throw new Error('Pulse reveal sentinel'); }; try { assert.throws(() => pulse.update({ ...facts, showBack: true }), /Pulse reveal sentinel/); } finally { achievementKit.reveal = reveal; } assert.ok(old.every((p, i) => pulse.parts[i] === p && p.alive && !p.removing)); assert.equal(updates.size, ticks, 'Failed staged body detaches its pulse observer'); pulse.remove(); pulse.remove(); assert.equal(updates.size, baseline); const stopped = uploads.length; frame(); assert.equal(uploads.length, stopped, 'Removed pulse observer cannot upload');
          } finally { pulse?.remove(); menu.context.texture = saved.texture; for (const key of ['beginPath', 'roundRect', 'arc', 'fill', 'fillText']) draw[key] = saved[key]; }
        }
      } finally { achievementKit.dispose(); }
      assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
    }
    console.log('Achievements single-native-frame/strict-earned-not-selected/retained-redraw-no-flash/staged-rollback checks passed (source-only).');
    const themeModel = freezeHome({ themes: Array.from({ length: 13 }, (_, i) => ({ id: `host-theme-${i}`, label: `Host theme ${i}`, decodedCover: null, description: 'Host supplied preview copy', fallbackColors: ['#123456', '#789abc'], selected: i === 0, current: i === 12 })), switchDisabled: false, switchLocked: true, showBack: true });
    {
      const { innerWidth, innerHeight } = globalThis, xr = menu.xr.active;
      globalThis.innerWidth = 390; globalThis.innerHeight = 844; menu.xr.active = false;
      const phone = api.createKit(menu, pc), calls = [];
      try {
        const screen = createThemeScreen({ kit: phone, menu }, {
          model: { ...themeModel, showBack: false, message: 'Ready' },
          actions: { selectTheme: id => calls.push(id), switchTheme: () => calls.push('switch') }
        });
        screen.reveal({ delay: 0 });
        const find = name => screen.parts.find(p => p.name === `theme-${name}`);
        const tap = p => { p.show = p.want = 1; p.target.onSelect('click'); };
        const full = p => {
          assert.equal(p.w, phone.layout.centre.w);
          assert.equal(p.y + p.h / 2, phone.layout.bottom - phone.layout.inset);
        };
        full(find('list'));
        assert.ok(find('list-status') && !find('up') && !find('down'));
        for (const part of screen.parts) part.show = part.want = 1;
        const first = find('row-host-theme-0');
        const page = api.getScrollRegions(menu).find(r => r.owner === find('list') && r.contains(first.x, first.y));
        const last = find('row-host-theme-12');
        assert.ok(last.target.disabled && page.beginDrag(0) && page.dragBy(5000, 200) && page.endDrag(320));
        assert.ok(!last.target.disabled);
        tap(last);
        full(find('preview'));
        assert.ok(find('preview-status') && find('switch').locked);
        tap(find('switch'));
        assert.deepEqual(calls, ['host-theme-12']);
        tap(find('tab-list'));
        assert.ok(!find('row-host-theme-12').target.disabled);
        tap(find('tab-preview'));
        full(find('preview'));
        screen.remove();
      } finally {
        phone.dispose(); globalThis.innerWidth = innerWidth; globalThis.innerHeight = innerHeight; menu.xr.active = xr;
      }
    }
    for (const profile of ['desktop', 'mobile', 'vr']) {
      const themeKit = api.createKit(menu, pc, { profile });
      try {
        const persistent = themeKit.add({ kind: 'plate', name: 'host-theme-chrome', x: 800, y: 40, w: 75, h: 75, noMat: true, keep: true, onSelect() {} });
        api.hoverTip(themeKit, persistent, 'Host chrome tooltip'); const kitUpdates = updates.size, calls = [];
        const theme = createThemeScreen({ kit: themeKit, menu }, { model: themeModel, actions: { selectTheme: (...args) => calls.push(['browse', ...args]), switchTheme: (...args) => calls.push(['switch', ...args]), back: (...args) => calls.push(['back', ...args]) } });
        const choose = (screen, name) => { const p = screen.parts.find(part => part.name === name); assert.ok(p?.target, `${profile}: ${name}`); p.show = p.want = 1; return p; };
        assert.equal(theme.parts.filter(p => p.name.startsWith('theme-row-')).length, 13, 'Host catalog must not be filtered or truncated inside presenter');
        const row = choose(theme, 'theme-row-host-theme-0'); assert.equal(Boolean(row.locked), false, 'Browse is free even when Switch is Pro-locked'); row.target.onSelect('ray'); assert.equal(calls.length, 1); assert.deepEqual(calls[0], ['browse', 'host-theme-0', row, 'ray']);
        const preview = theme.parts.find(p => p.name === 'theme-preview'); assert.ok(preview); assert.equal(preview.w, profile === 'mobile' ? themeKit.layout.centre.w : 560);
        const switchPart = choose(theme, 'theme-switch'); assert.equal(switchPart.locked, true); switchPart.target.onSelect('dwell'); assert.equal(calls.length, 1, 'Locked Switch cannot apply a theme');
        const unlocked = { ...themeModel, switchLocked: false }; theme.update(unlocked); assert.equal(choose(theme, 'theme-switch'), switchPart);
        switchPart.target.onSelect('ray'); switchPart.target.onSelect('ray'); assert.equal(calls.length, 3); assert.deepEqual(calls.at(-1), ['switch', 'host-theme-0', switchPart, 'ray']); assert.equal(themeModel.themes[0].current, false);
        for (const patch of [{ switchDisabled: true }, { switchRestriction: 'Playlist theme cannot be overridden' }, { disabled: true }, { themes: themeModel.themes.map(t => ({ ...t, current: t.selected })) }, { themes: themeModel.themes.map(t => ({ ...t, selected: false })) }]) { theme.update({ ...unlocked, ...patch }); const n = calls.length; switchPart.target.onSelect('ray'); assert.equal(calls.length, n); assert.ok(switchPart.disabled || switchPart.target.disabled); }
        theme.update({ ...unlocked, switchRestriction: 'Host restriction' }); assert.equal(Boolean(switchPart.locked), false, 'A supplied restriction is not Premium');
        theme.update(unlocked); const original = theme.parts.slice(); theme.update(unlocked); assert.deepEqual(theme.parts, original); assert.equal(choose(theme, 'theme-switch'), switchPart);
        if (profile === 'mobile') choose(theme, 'theme-tab-list').target.onSelect('ray');
        const up = choose(theme, 'theme-up'), down = choose(theme, 'theme-down'), panel = theme.parts.find(p => p.name === 'theme-list');
        assert.equal(panel.w, profile === 'mobile' ? themeKit.layout.centre.w : 760); assert.equal((up.x + down.x) / 2, panel.x); assert.equal(up.y, down.y);
        const last = choose(theme, 'theme-row-host-theme-12'); assert.ok(last.disabled || last.target.disabled, 'Off-viewport rows cannot receive input');
        const back = choose(theme, 'back'); back.target.onSelect('ray'); assert.deepEqual(calls.at(-1), ['back', back, 'ray']);
        assert.ok(theme.parts.every(p => [p.x, p.y, p.w, p.h].every(Number.isFinite)));
        const candidate = createThemeScreen({ kit: themeKit, menu }, { model: themeModel, actions: {} }); candidate.reveal({ delay: 0 }); assert.equal(new Set(menu.hands.targets.map(t => t.name)).size, menu.hands.targets.length);
        theme.remove(); theme.remove(); assert.ok(candidate.parts.every(p => p.alive && !p.removing)); const disabled = choose(candidate, 'theme-row-host-theme-0'); assert.ok(disabled.disabled || disabled.target.disabled); candidate.remove(); candidate.remove(); assert.equal(updates.size, kitUpdates);
        const swap = createThemeSwapScreen({ kit: themeKit, menu }, { model: { title: 'Host theme', subtitle: 'Host-managed transition' }, actions: {} }); const note = swap.parts[0]; assert.equal(note.name, 'theme-swap-note'); assert.equal(note.w, profile === 'desktop' ? 760 : themeKit.layout.centre.w); assert.ok(swap.parts.every(p => !p.target));
        swap.update({ title: 'New host title', subtitle: 'Actual host phase' }); assert.equal(swap.parts[0], note); swap.reveal({ delay: 0 }); swap.remove(); swap.remove(); assert.ok(persistent.alive && !persistent.removing); assert.equal(updates.size, kitUpdates);
        // Theme list paging and absence of the removed Reactive hook, same native kit.
        {
          const saved = { width: globalThis.innerWidth, height: globalThis.innerHeight, performance: globalThis.performance }, before = new Set(updates); let now = 1000;
          globalThis.performance = { now: () => now }; if (profile === 'desktop') { globalThis.innerWidth = 1280; globalThis.innerHeight = 900; }
          try {
            const m = themeKit.metrics, requests = [], actions = { selectTheme() {}, switchTheme() {}, setReactive: (...args) => requests.push(args) }, four = freezeHome({ ...themeModel, themes: themeModel.themes.slice(0, 4), switchLocked: false, showBack: false, disabled: false });
            const fit = createThemeScreen({ kit: themeKit, menu }, { model: four, actions }); fit.reveal({ delay: 0 }); const rows = fit.parts.filter(p => p.name.startsWith('theme-row-')), panel = fit.parts.find(p => p.name === 'theme-list'), top = rows[0].y - rows[0].h / 2, span = rows.at(-1).y + rows.at(-1).h / 2 - top, room = panel.y + panel.h / 2 - 24 - top, allFit = span <= room + .5;
            assert.equal(rows.length, 4); assert.equal(fit.parts.some(p => p.name === 'theme-up'), !allFit, `Theme/${profile}: four rows span${span}/room${room}; no arrows when ALL fit`); assert.equal(fit.parts.some(p => p.name === 'theme-down'), !allFit); if (allFit) assert.ok(rows.every(p => !p.hidden && !p.disabled && !p.target.disabled));
            if (profile === 'desktop') { assert.ok(Math.abs(themeKit.layout.width - 1600) < .001 && Math.abs(themeKit.layout.height - 1125) < .001); assert.ok(Math.abs(panel.y - panel.h / 2 - 103.5) < .001 && Math.abs(panel.y + panel.h / 2 - 874.5) < .001 && Math.abs(top - 199.5) < .001 && Math.abs(room - 651) < .001 && Math.abs(span - 616) < .001, `Actual1280x900 Theme geometry: ${JSON.stringify({ top, room, span, faceTop: panel.y - panel.h / 2, faceBottom: panel.y + panel.h / 2 })}`); assert.ok(allFit); }
            const geometry = fit.parts.map(p => [p.name, p.x, p.y, p.w, p.h]), retained = fit.parts.slice();
            for (const reactive of [null, { value: true, enabled: true }, { value: false, enabled: true }, { value: null, enabled: false }]) {
              const start = uploads.length;
              fit.update(freezeHome({ ...four, reactive }));
              assert.ok(retained.every((p, i) => fit.parts[i] === p), 'Obsolete Reactive facts cannot rebuild Theme');
              assert.deepEqual(fit.parts.map(p => [p.name, p.x, p.y, p.w, p.h]), geometry);
              assert.equal(uploads.length, start, 'Obsolete Reactive facts cannot repaint Theme');
              assert.ok(!fit.parts.some(p => p.name === 'theme-reactive'));
            }
            fit.remove(); assert.equal(updates.size, kitUpdates);
            const facts = freezeHome({ ...four, themes: themeModel.themes, reactive: { value: true, enabled: true } }); const screen = createThemeScreen({ kit: themeKit, menu }, { model: facts, actions }); screen.reveal({ delay: 0 }); const find = name => { const p = screen.parts.find(p => p.name === name); assert.ok(p, `Theme/${profile}: ${name}`); return p; }, settle = () => { for (let i = 0; i < 25; i++) { now += 16; for (const fn of updates) if (!before.has(fn)) fn(); } };
            for (let frame = 0; frame < 8; frame++) for (const fn of before) fn(.1);
            const list = find('theme-list'), arrows = [find('theme-up'), find('theme-down')];
            const viewport = find('theme-row-host-theme-0').scrollViewports[0];
            for (const p of arrows) {
              assert.equal(p.panel, list);
              assert.ok(Math.abs(viewport.y + viewport.h + m.TARGET_GAP - (p.y - p.h / 2)) < .001,
                `Theme/${profile}: crop and fade must reach the chevron gap`);
              assert.ok(p.w >= m.TARGET_MIN && p.h >= m.TARGET_MIN);
              assert.ok(Math.abs(p.y + p.h / 2 - (list.y + list.h / 2 - 24)) < .001, 'Theme controls stay pinned to the list bottom');
              for (const row of screen.parts.filter(r => r.name.startsWith('theme-row-') && !r.hidden && !r.disabled)) assert.ok(row.y + row.h / 2 + m.TARGET_GAP <= p.y - p.h / 2 + .001);
            }
            if (profile === 'mobile') {
              assert.ok(!screen.parts.some(p => p.name === 'theme-reactive'));
              choose(screen, 'theme-tab-preview').target.onSelect('ray');
              for (let frame = 0; frame < 8; frame++) for (const fn of before) fn(.1);
            }
            const face = find('theme-preview'), cta = find('theme-switch');
            if (profile === 'mobile') assert.ok(!screen.parts.some(p => p.name === 'theme-list'));
            else assert.ok(list.x + list.w / 2 <= face.x - face.w / 2);
            if (profile === 'vr') { assert.equal(face.frontFacing, true); assert.ok(!list.frontFacing); }
            assert.ok(!screen.parts.some(p => p.name === 'theme-reactive'), 'Theme has no Reactive control even with obsolete host facts/callback');
            assert.ok(!menu.hands.targets.some(t => t.name.includes('theme-reactive')), 'No obsolete native hit target');
            assert.ok(Math.abs(cta.y + cta.h / 2 - (face.y + face.h / 2 - 24)) < .001, 'Switch retains its preview inset');
            assert.equal(requests.length, 0);
            if (profile === 'mobile') {
              choose(screen, 'theme-tab-list').target.onSelect('ray');
              for (let frame = 0; frame < 8; frame++) for (const fn of before) fn(.1);
            }
            const down = find('theme-down'), last = find('theme-row-host-theme-12'); assert.ok(!down.disabled && last.disabled && last.target.disabled, 'Thirteen-row catalog still requires real native paging'); let steps = 0; while (!find('theme-down').disabled) { assert.ok(steps++ < 160); choose(screen, 'theme-down').target.onSelect('ray'); const row = find('theme-row-host-theme-0'); assert.ok(row.disabled && row.target.disabled, 'Actual moving catalog row cannot receive input'); settle(); } assert.ok(!last.hidden && !last.disabled && !last.target.disabled); const clip = last.scrollViewports[0]; assert.ok(last.y - last.h / 2 >= clip.y - .001 && Math.abs(last.y + last.h / 2 - clip.y - clip.h) <= .001, 'Last supplied row stops at the bottom of the real viewport');
            if (profile === 'mobile') choose(screen, 'theme-tab-preview').target.onSelect('ray');
            assert.ok(!screen.parts.some(p => p.name === 'theme-reactive'));
            screen.remove(); screen.remove(); const stopped = uploads.length; screen.update(facts); settle();
            assert.equal(requests.length, 0); assert.equal(uploads.length, stopped); assert.equal(updates.size, kitUpdates);
            assert.ok(persistent.alive && !persistent.removing);
          } finally { globalThis.performance = saved.performance; globalThis.innerWidth = saved.width; globalThis.innerHeight = saved.height; }
        }
      } finally { themeKit.dispose(); }
      assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
    }
    console.log('Shared Theme free-browse/separate-Pro-Switch/host-guards/list-preview/mobile-tabs/overflow and pure Swap-note checks passed (source-only).');
    const goalModel = freezeHome({ selectedDays: 3, disabled: false, saveDisabled: false, saveLabel: 'Save', showBack: true, backDisabled: false });
    for (const profile of ['desktop', 'mobile', 'vr']) {
      const goalKit = api.createKit(menu, pc, { profile });
      try {
        const persistent = goalKit.add({ kind: 'plate', name: 'host-goal-chrome', x: 800, y: 40, w: 75, h: 75, noMat: true, keep: true, onSelect() {} });
        api.hoverTip(goalKit, persistent, 'Host chrome tooltip'); const kitUpdates = updates.size, calls = [];
        const actions = { chooseDays: (...args) => calls.push(['choose', ...args]), save: (...args) => calls.push(['save', ...args]), back: (...args) => calls.push(['back', ...args]) };
        const screen = createWeeklyGoalScreen({ kit: goalKit, menu }, { model: goalModel, actions });
        const choose = (handle, name) => { const p = handle.parts.find(part => part.name === name); assert.ok(p?.target, `${profile}: ${name}`); p.show = p.want = 1; return p; };
        const panel = screen.parts.find(p => p.name === 'weekly-goal-panel'), summary = screen.parts.find(p => p.name === 'weekly-goal-summary');
        const days = Array.from({ length: 7 }, (_, i) => choose(screen, `weekly-goal-${i + 1}`));
        const save = choose(screen, 'weekly-goal-save'), back = choose(screen, 'weekly-goal-back');
        assert.equal(panel.w, goalKit.layout.homeCentre.w, 'Goal matches the Settings panel');
        const checkGoalBounds = (ring, choices, bottom) => {
          assert.equal(ring.w, ring.h);
          assert.ok(ring.w > 216 && ring.w <= panel.w - 48);
          assert.ok(ring.y + ring.h / 2 + goalKit.metrics.TARGET_GAP <= choices[0].y - choices[0].h / 2 + .001);
          for (const p of choices) {
            assert.ok(Math.abs(p.x - panel.x) + p.w / 2 <= panel.w / 2 - 24 + .001);
            assert.ok(p.y + p.h / 2 <= bottom + .001);
          }
        };
        checkGoalBounds(summary, days, save.y - save.h / 2 - goalKit.metrics.TARGET_GAP);
        assert.equal(screen.parts.length, 11, 'Only panel, summary, seven choices and paired actions');
        assert.ok(screen.parts.every(p => [p.x, p.y, p.w, p.h].every(Number.isFinite)));
        assert.ok(days.every(p => p.w >= Math.max(75, goalKit.metrics.TARGET_MIN) && p.h >= Math.max(75, goalKit.metrics.TARGET_MIN)));
        const perRow = profile === 'mobile' ? 4 : 7;
        for (let start = 0; start < 7; start += perRow) {
          const row = days.slice(start, start + perRow);
          assert.ok(row.every(p => p.y === row[0].y));
          assert.ok(Math.abs((row[0].x + row.at(-1).x) / 2 - panel.x) < 0.001, 'Each choice row is centred');
          row.slice(1).forEach((p, i) => assert.ok(Math.abs(p.x - p.w / 2 - row[i].x - row[i].w / 2 - goalKit.metrics.TARGET_GAP) < 0.001));
        }
        if (profile === 'mobile') assert.ok(days[4].y > days[0].y, 'Phone choices retain 4+3 topology');
        assert.ok(back.x < panel.x && save.x > panel.x);
        for (const p of [save, back]) {
          assert.equal(p.y + p.h / 2, goalKit.layout.centre.bottom - 24, 'Goal actions belong to the body bottom, not outer chrome footer');
          assert.ok(p.w >= Math.max(75, goalKit.metrics.TARGET_MIN) && p.h >= Math.max(75, goalKit.metrics.TARGET_MIN));
        }
        // d24: inspect the actual seven native painters, not just their requested roles.
        screen.update({ ...goalModel, selectedDays: null });
        const role = Math.round((goalKit.metrics.BODY + goalKit.metrics.TEXT_MIN) / 2);
        assert.equal(role, { desktop: 21, mobile: 25, vr: 32 }[profile]);
        for (const [i, p] of days.entries()) {
          const unselected = painted(p).text, number = unselected.find(t => t.value === String(i + 1)), caption = unselected.find(t => t.value === (i ? 'days' : 'day'));
          assert.ok(number && caption); assert.equal(caption.size, role); assert.equal(number.size, goalKit.metrics.H2); assert.ok(p.h >= goalKit.metrics.H2 + role + 24);
          for (const t of [number, caption]) assert.ok(t.x - t.width / 2 >= 0 && t.x + t.width / 2 <= p.w && t.y - t.size * .72 >= 0 && t.y + t.size * .2 <= p.h, `${profile}: whole painted number/caption bounds`);
          assert.ok(number.y + number.size * .2 < caption.y - caption.size * .72, 'Day number and caption ink stay separated');
          screen.update({ ...goalModel, selectedDays: i + 1 }); const selected = painted(p).text; assert.equal(selected.length, 1); assert.equal(selected[0].value, String(i + 1)); assert.equal(selected[0].size, goalKit.metrics.H2); assert.equal(screen.parts.find(it => it.name === p.name), p); assert.equal(p.accent, true);
          screen.update({ ...goalModel, selectedDays: null });
        }
        screen.update(goalModel);
        days[4].target.onSelect('ray'); assert.equal(calls.length, 1); assert.deepEqual(calls.at(-1), ['choose', 5, days[4], 'ray']);
        assert.equal(goalModel.selectedDays, 3); assert.equal(days[2].accent, true); assert.equal(days[4].accent, false);
        save.target.onSelect('ray'); save.target.onSelect('ray'); assert.equal(calls.length, 3);
        assert.deepEqual(calls.at(-1), ['save', 3, save, 'ray'], 'Save waits for host draft publication; repeated Save is intent only');
        back.target.onSelect('click'); assert.equal(calls.length, 4); assert.deepEqual(calls.at(-1), ['back', back, 'click']);
        const original = screen.parts.slice(), targets = original.map(p => p.target), draws = new Map();
        original.forEach(p => { const redraw = p.redraw; p.redraw = (...args) => { draws.set(p, (draws.get(p) ?? 0) + 1); return redraw(...args); }; });
        screen.update(goalModel); assert.equal(draws.size, 0, 'Identical model update does not redraw');
        const five = freezeHome({ ...goalModel, selectedDays: 5, saveLabel: 'Continue' });
        ink.length = 0; screen.update(five);
        original.forEach((p, i) => { assert.equal(screen.parts[i], p); assert.equal(p.target, targets[i]); });
        assert.equal(draws.get(summary), 1); assert.equal(draws.get(days[2]), 1); assert.equal(draws.get(days[4]), 1); assert.equal(draws.get(save), 1); assert.equal(draws.size, 4, 'Only affected summary/choice/copy parts redraw');
        assert.ok(ink.some(item => item.value === 'Continue')); assert.equal(save.label, 'Continue');
        screen.update({ ...five, completedDays: 2 });
        const ring = painted(summary).text;
        assert.deepEqual(ring.map(t => t.value), ['2', 'of', '5', 'DAYS']);
        assert.ok(ring[0].x < ring[2].x);
        screen.update({ ...five, completedDays: 5 });
        assert.deepEqual(painted(summary).text, [], 'Goal reached: star replaces all ring text');
        save.target.onSelect('ray'); assert.equal(calls.length, 5); assert.deepEqual(calls.at(-1), ['save', 5, save, 'ray']);
        for (const selectedDays of [null, 0, 8, 2.5, NaN]) {
          ink.length = 0; screen.update(freezeHome({ ...goalModel, selectedDays }));
          assert.equal(choose(screen, save.name), save); assert.ok(save.disabled && save.target.disabled);
          assert.ok(days.every(p => !p.accent));
          assert.deepEqual(painted(summary).text.map(t => t.value), ['—', 'of', '—', 'DAYS']);
          const n = calls.length; save.target.onSelect('ray'); assert.equal(calls.length, n, 'Invalid selection cannot Save');
        }
        screen.update({ ...goalModel, selectedDays: null }); days[0].target.onSelect('ray'); assert.equal(calls.at(-1)[1], 1, 'An unknown draft does not disable choosing a valid day');
        screen.update({ ...goalModel, disabled: true });
        const globalCount = calls.length;
        for (const p of [...days, save, back]) { assert.ok(p.disabled && p.target.disabled); p.target.onSelect('ray'); }
        assert.equal(calls.length, globalCount);
        screen.update({ ...goalModel, saveDisabled: true }); assert.ok(save.disabled); assert.equal(back.disabled, false); assert.ok(days.every(p => !p.disabled));
        save.target.onSelect('ray'); assert.equal(calls.length, globalCount);
        screen.update({ ...goalModel, backDisabled: true }); assert.ok(back.disabled); assert.equal(save.disabled, false);
        back.target.onSelect('ray'); assert.equal(calls.length, globalCount);
        screen.update(goalModel); screen.reveal({ delay: 0 });
        const oldParts = screen.parts.slice(), oldReveal = goalKit.reveal, oldRemove = goalKit.remove;
        let candidateRevealed = false, removedOld = 0;
        goalKit.reveal = (parts, options) => {
          if (parts.some(p => p.name === 'weekly-goal-save' && !oldParts.includes(p))) {
            assert.ok(oldParts.every(p => p.alive && !p.removing), 'Structural candidate reveals before prior removal'); candidateRevealed = true;
          }
          return oldReveal(parts, options);
        };
        goalKit.remove = p => { if (oldParts.includes(p)) { assert.equal(candidateRevealed, true); removedOld++; } return oldRemove(p); };
        try { screen.update({ ...goalModel, showBack: false }); } finally { goalKit.reveal = oldReveal; goalKit.remove = oldRemove; }
        assert.equal(candidateRevealed, true); assert.equal(removedOld, oldParts.length);
        assert.ok(!screen.parts.some(p => p.name === 'weekly-goal-back'));
        const centredSave = choose(screen, 'weekly-goal-save'); assert.equal(centredSave.x, goalKit.layout.centre.x); assert.equal(centredSave.y + centredSave.h / 2, goalKit.layout.centre.bottom - 24);
        const candidate = createWeeklyGoalScreen({ kit: goalKit, menu }, { model: goalModel, actions: {} }); candidate.reveal({ delay: 0 });
        assert.equal(new Set(menu.hands.targets.map(t => t.name)).size, menu.hands.targets.length, 'Staged bodies share one kit without native-ID collision');
        for (const p of candidate.parts.filter(p => p.target)) { assert.ok(p.disabled && p.target.disabled); p.show = p.want = 1; p.target.onSelect('ray'); }
        assert.equal(calls.length, globalCount, 'Missing actions cannot invoke an old host callback');
        const immediate = { ...goalModel, showBack: false, saveLabel: null, selectedDays: 3 };
        screen.update(immediate);
        assert.ok(!screen.parts.some(p => p.name === 'weekly-goal-save'));
        const settingsRing = screen.parts.find(p => p.name === 'weekly-goal-summary');
        assert.ok(settingsRing.w >= 300, 'Settings progress uses the space above the day choices');
        checkGoalBounds(settingsRing, Array.from({ length: 7 }, (_, i) => choose(screen, `weekly-goal-${i + 1}`)), goalKit.layout.homeCentre.bottom - 24);
        const four = choose(screen, 'weekly-goal-4');
        screen.update({ ...immediate, selectedDays: 4 });
        assert.equal(choose(screen, 'weekly-goal-4'), four);
        assert.equal(four.accent, true);
        screen.update({ ...immediate, saveLabel: 'Continue' });
        assert.equal(choose(screen, 'weekly-goal-save').label, 'Continue');
        screen.remove(); screen.remove(); assert.ok(candidate.parts.every(p => p.alive && !p.removing));
        candidate.remove(); candidate.remove(); assert.ok(persistent.alive && !persistent.removing); assert.equal(updates.size, kitUpdates);
      } finally { goalKit.dispose(); }
      assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
    }
    console.log('Shared Weekly Goal three-profile/native-draft/save/back/unknown/gates/identity/body-bottom/staged-lifetime checks passed (source-only).');
    const countryModel = freezeHome({ countries: Array.from({ length: 10 }, (_, i) => ({ id: `host-country-${i}`, label: i === 4 ? 'Host supplied unusually long country name spanning multiple words' : `Host Country ${i}`, selected: i === 5 })), query: 'Host query not matched locally', status: 'ready', typing: false });
    for (const profile of ['desktop', 'mobile', 'vr']) {
      const countryKit = api.createKit(menu, pc, { profile }), priorXr = menu.xr.active, priorPerformance = globalThis.performance; let countryNow = 1000;
      globalThis.performance = { now: () => countryNow };
      const settleCountry = () => { for (let frame = 0; frame < 8; frame++) { countryNow += 50; for (const fn of updates) fn(.05); } };
      try {
        menu.xr.active = false;
        const persistent = countryKit.add({ kind: 'plate', name: 'host-country-chrome', x: 800, y: 40, w: 75, h: 75, noMat: true, keep: true, onSelect() {} });
        api.hoverTip(countryKit, persistent, 'Host chrome tooltip'); const kitUpdates = updates.size, calls = [];
        let opened = 0, cleaned = 0;
        const actions = { chooseCountry: (...args) => calls.push(['choose', ...args]), requestQuery: (...args) => { calls.push(['query', ...args]); opened++; return () => { cleaned++; }; } };
        const screen = createCountryScreen({ kit: countryKit, menu }, { model: countryModel, actions });
        // Native input exercises a settled presenter, not visible children of an unrevealed scroll owner.
        screen.reveal(); for (const part of screen.parts) part.show = part.want;
        const find = (handle, name) => { const p = handle.parts.find(part => part.name === name); assert.ok(p, `${profile}: ${name}`); return p; };
        const select = p => { assert.ok(p.target); p.show = p.want = 1; p.target.onSelect('ray'); };
        const slots = screen.parts.filter(p => p.name.startsWith('country-row-')), field = find(screen, 'country-field');
        const up = find(screen, 'country-up'), down = find(screen, 'country-down');
        assert.ok(slots.length > 0 && slots.length <= 5, 'Country recycles at most visible rows plus one entering slot'); assert.ok(!screen.parts.some(p => /ob-next|ob-back|tracker|top-bar|bottom-bar/.test(p.name)));
        assert.ok(slots.every(p => p.w === countryKit.layout.centre.w - 48 && p.h >= countryKit.metrics.TARGET_MIN));
        let shown = slots.filter(p => !p.hidden);
        assert.equal(shown[0].countryId, 'host-country-3', 'Initial presentation scroll reveals host selection without default-country lookup');
        assert.ok(shown.some(p => p.countryId === 'host-country-5'));
        assert.equal(up.hidden, false); assert.equal(down.hidden, false); assert.equal(up.y, down.y);
        assert.equal((up.x + down.x) / 2, countryKit.layout.centre.x);
        const lastBottom = Math.max(...shown.map(p => p.y + p.h / 2));
        assert.equal(up.y - up.h / 2 - lastBottom, countryKit.metrics.TARGET_GAP, 'Arrows are beneath rows, not side columns');
        assert.ok(up.y + up.h / 2 <= countryKit.layout.centre.bottom - 24 + 0.001);
        assert.ok(shown.every(p => p.y - p.h / 2 >= countryKit.layout.centre.top && p.y + p.h / 2 <= up.y - up.h / 2));
        let fades = 0; const gradient = draw.createLinearGradient;
        draw.createLinearGradient = (...args) => { fades++; return gradient.apply(draw, args); };
        try { shown[0].redraw(); shown.at(-1).redraw(); } finally { draw.createLinearGradient = gradient; }
        assert.ok(fades >= 2, 'Overflow row artwork uses the genuine native edge-fade masks');
        const original = screen.parts.slice(), targets = original.map(p => p.target), draws = new Map();
        original.forEach(p => { const redraw = p.redraw; p.redraw = (...args) => { draws.set(p, (draws.get(p) ?? 0) + 1); return redraw(...args); }; });
        screen.update(countryModel); assert.equal(draws.size, 0, 'Identical Country snapshot does not redraw');
        const first = shown[0], firstId = first.countryId;
        select(first); assert.equal(calls.length, 1); assert.deepEqual(calls.at(-1), ['choose', firstId, first, 'ray']);
        assert.equal(countryModel.countries[5].selected, true); assert.equal(countryModel.countries[3].selected, false);
        const published = freezeHome({ ...countryModel, countries: countryModel.countries.map(row => ({ ...row, selected: row.id === firstId })) });
        screen.update(published); assert.ok(draws.get(first) >= 1); assert.ok(!draws.has(field), 'Selection publication only redraws affected rows');
        original.forEach((p, i) => { assert.equal(screen.parts[i], p); assert.equal(p.target, targets[i]); });
        select(down); const movingCount = calls.length; select(first); assert.equal(calls.length, movingCount, 'Country tween keeps native row intent disabled'); settleCountry(); assert.notEqual(first.countryId, firstId); const scrolledId = first.countryId;
        select(first); assert.deepEqual(calls.at(-1), ['choose', scrolledId, first, 'ray'], 'Fixed native slot resolves its current supplied row ID');
        select(field); assert.deepEqual(calls.at(-1), ['query', countryModel.query, field, 'ray']); assert.equal(opened, 1); assert.equal(cleaned, 0);
        const filtered = freezeHome({ ...countryModel, countries: [{ id: 'not-a-locale-code', label: 'Host filtered label', selected: false }], query: 'host-filter' });
        screen.update(filtered); assert.equal(cleaned, 0); assert.equal(find(screen, 'country-field'), field);
        assert.equal(slots.filter(p => !p.hidden).length, 1); assert.equal(first.countryId, 'not-a-locale-code');
        assert.ok(up.hidden && down.hidden && up.disabled && down.disabled, 'No overflow affordance when supplied results fit');
        screen.update({ ...filtered, typing: true }); assert.equal(find(screen, 'country-field'), field); assert.ok(screen.parts.some(p => p.name.startsWith('country-row-') && !p.hidden), 'Flat typing keeps results');
        ink.length = 0; field.redraw(); assert.ok(ink.some(item => item.value === 'host-filter'));
        for (const status of ['unknown', 'empty', 'loading', 'error', 'unavailable']) {
          ink.length = 0; screen.update({ ...filtered, countries: [], status, message: null });
          const empty = find(screen, 'country-empty'); assert.ok(empty.hidden); assert.ok(!ink.some(item => /No results|United States/.test(String(item.value))));
          screen.update({ ...filtered, countries: [], status, message: `Host ${status} copy` });
          assert.ok(!empty.hidden); assert.ok(ink.some(item => item.value === `Host ${status} copy`));
        }
        screen.update(filtered); const count = calls.length;
        for (const override of [{ status: 'loading' }, { disabled: true }, { countries: [{ ...filtered.countries[0], disabled: true }] }]) {
          screen.update({ ...filtered, ...override }); select(first); assert.equal(calls.length, count, 'Readiness/global/per-row guards block intent');
        }
        screen.update({ ...filtered, queryDisabled: true }); select(field); assert.equal(calls.length, count);
        screen.update({ ...filtered, disabled: true }); select(field); assert.equal(calls.length, count);
        screen.update(filtered); screen.reveal({ delay: 0 });
        const oldParts = screen.parts.slice(), reveal = countryKit.reveal, remove = countryKit.remove;
        let staged = false, oldRemoved = 0;
        countryKit.reveal = (parts, options) => { assert.ok(oldParts.every(p => p.alive && !p.removing)); staged = true; return reveal(parts, options); };
        countryKit.remove = p => { if (oldParts.includes(p)) { assert.ok(staged); oldRemoved++; } return remove(p); };
        menu.xr.active = true;
        try { screen.update({ ...filtered, typing: true }); } finally { countryKit.reveal = reveal; countryKit.remove = remove; }
        assert.ok(staged); assert.equal(oldRemoved, oldParts.length); assert.equal(cleaned, 0, 'XR typing rebuild does not close host keyboard request');
        assert.ok(!screen.parts.some(p => /country-row-|country-up|country-down/.test(p.name)));
        const xrField = find(screen, 'country-field'); assert.ok(xrField.disabled && xrField.target.disabled); select(xrField); assert.equal(calls.length, count);
        screen.update(filtered); const returnedField = find(screen, 'country-field'); select(returnedField);
        assert.equal(opened, 2); assert.equal(cleaned, 1, 'Replacement request closes previous request exactly once');
        const stable = screen.parts.slice(), add = countryKit.add, allocated = []; let allocation = 0;
        countryKit.add = spec => { if (++allocation === 2) throw new Error('Country allocation sentinel'); const p = add(spec); allocated.push(p); return p; };
        try { assert.throws(() => screen.update({ ...filtered, typing: true }), /Country allocation sentinel/); } finally { countryKit.add = add; }
        stable.forEach((p, i) => { assert.equal(screen.parts[i], p); assert.ok(p.alive && !p.removing); });
        assert.ok(allocated.length && allocated.every(p => p.removing || !p.alive), 'Failed candidate allocations roll back without retiring current body'); assert.equal(cleaned, 1);
        const candidate = createCountryScreen({ kit: countryKit, menu }, { model: countryModel, actions: {} }); candidate.reveal({ delay: 0 });
        assert.equal(new Set(menu.hands.targets.map(t => t.name)).size, menu.hands.targets.length);
        for (const p of candidate.parts.filter(p => p.target && (p.name === 'country-field' || p.name.startsWith('country-row-')))) { assert.ok(p.disabled && p.target.disabled); select(p); }
        assert.equal(opened, 2); assert.equal(calls.length, count + 1, 'Missing callbacks cannot use another screen actions');
        screen.remove(); screen.remove(); assert.equal(cleaned, 2); assert.ok(candidate.parts.every(p => p.alive && !p.removing));
        select(returnedField); assert.equal(cleaned, 2); assert.equal(opened, 2, 'Removed field cannot reopen text entry');
        candidate.remove(); candidate.remove();
        // Opening can synchronously publish a structural body or remove the entire screen.
        let synchronous, synchronousCleaned = 0;
        synchronous = createCountryScreen({ kit: countryKit, menu }, { model: filtered, actions: { requestQuery() { synchronous.update({ ...filtered, typing: true }); return () => { synchronousCleaned++; }; } } });
        select(find(synchronous, 'country-field')); assert.equal(synchronousCleaned, 0); synchronous.remove(); synchronous.remove(); assert.equal(synchronousCleaned, 1);
        synchronous = createCountryScreen({ kit: countryKit, menu }, { model: filtered, actions: { requestQuery() { synchronous.remove(); return () => { synchronousCleaned++; }; } } });
        select(find(synchronous, 'country-field')); assert.equal(synchronousCleaned, 2, 'Synchronous removal during request opening still collects returned cleanup'); synchronous.remove(); assert.equal(synchronousCleaned, 2);
        assert.ok(persistent.alive && !persistent.removing); assert.equal(updates.size, kitUpdates);
      } finally { menu.xr.active = priorXr; globalThis.performance = priorPerformance; countryKit.dispose(); }
      assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
    }
    console.log('Shared Country supplied-ID/native-query/radio/overflow/guards/typing/input-cleanup/staged-rollback checks passed in three profiles (source-only).');
    const birthdayModel = freezeHome({ mode: 'signup', month: { label: 'Host Moon', ready: true, previousDisabled: false, nextDisabled: false }, year: { label: 'Era Q', ready: true, previousDisabled: false, nextDisabled: false, decreaseTenDisabled: false, increaseTenDisabled: false }, day: { label: 'Day Z', ready: true, previousDisabled: false, nextDisabled: false }, disabled: false, saveDisabled: false, showBack: true, backDisabled: false });
    const birthdayUnknownFailures = [];
    for (const profile of ['desktop', 'mobile', 'vr']) {
      const birthdayKit = api.createKit(menu, pc, { profile });
      try {
        const persistent = birthdayKit.add({ kind: 'plate', name: 'host-birthday-chrome', x: 800, y: 40, w: 75, h: 75, noMat: true, keep: true, onSelect() {} });
        api.hoverTip(birthdayKit, persistent, 'Host chrome tooltip'); const kitUpdates = updates.size, calls = [];
        const actions = Object.fromEntries(['adjustMonth', 'adjustYear', 'adjustDay', 'editSave', 'back'].map(name => [name, (...args) => calls.push([name, ...args])]));
        const screen = createBirthdayScreen({ kit: birthdayKit, menu }, { model: birthdayModel, actions });
        const find = (handle, name) => { const p = handle.parts.find(it => it.name === name); assert.ok(p, `${profile}: ${name}`); return p; };
        const select = (p, input = 'ray') => { assert.ok(p.target, `${profile}: native ${p.name}`); p.show = p.want = 1; p.target.onSelect(input); };
        const steps = [['month-prev', 'adjustMonth', -1], ['month-next', 'adjustMonth', 1], ['year-prev', 'adjustYear', -1], ['year-next', 'adjustYear', 1], ['year-dec', 'adjustYear', -10], ['year-inc', 'adjustYear', 10], ['day-prev', 'adjustDay', -1], ['day-next', 'adjustDay', 1]];
        const checkGeometry = (handle, edit) => {
          const c = birthdayKit.layout.homeCentre, m = birthdayKit.metrics, inner = c.w - 48, base = c.top + (edit ? 2 : 0), limit = c.bottom - 24 - m.TARGET_MIN / 2;
          const pitch = Math.max(m.TARGET_MIN + m.TARGET_GAP, Math.min(100, (limit - base - 120) / 4.68));
          const rows = profile === 'mobile' ? { month: base + 120, year: base + 120 + pitch, ten: base + 120 + pitch * 2, day: base + 120 + pitch * (edit ? 3 : 2), actions: Math.min(base + 588, limit) } : { month: base + 132, year: base + 232, ten: base + 232, day: base + 332, actions: Math.min(base + 547, limit) };
          const panel = find(handle, edit ? 'heading' : 'ob-panel'); assert.equal(panel.w, c.w); assert.equal(panel.x, c.x);
          ink.length = 0; panel.redraw(); assert.ok(ink.some(it => it.value === "When's your birthday?"));
          const chev = 130 + m.TARGET_GAP + m.TARGET_MIN / 2, tenW = profile === 'mobile' ? 150 : inner / 2 - chev - m.TARGET_MIN / 2 - m.TARGET_GAP - 4;
          const tenX = profile === 'mobile' ? inner / 2 - tenW / 2 : chev + m.TARGET_MIN / 2 + m.TARGET_GAP + tenW / 2;
          for (const key of ['month', 'year', 'day']) {
            const value = find(handle, key); assert.equal(value.w, 260); assert.equal(value.x, c.x); assert.equal(value.y, rows[key]);
            for (const [suffix, direction] of [['prev', -1], ['next', 1]]) { const p = find(handle, `${key}-${suffix}`); assert.equal(p.x, c.x + direction * chev); assert.equal(p.y, rows[key]); }
          }
          if (!edit && profile === 'mobile') assert.ok(!handle.parts.some(p => ['year-dec', 'year-inc'].includes(p.name)));
          else for (const [name, direction] of [['year-dec', -1], ['year-inc', 1]]) { const p = find(handle, name); assert.equal(p.w, tenW); assert.equal(p.x, c.x + direction * tenX); assert.equal(p.y, rows.ten); }
          for (const p of handle.parts.filter(it => it.target)) assert.ok(p.w >= m.TARGET_MIN && p.h >= m.TARGET_MIN, `${profile}: ${p.name} target floor`);
          if (edit) { const save = find(handle, 'age-save'); assert.equal(save.x, c.x); assert.equal(save.y, rows.actions); assert.equal(save.w, (inner - m.TARGET_GAP) / 2); }
        };
        const signupSteps = steps.filter(([, , delta]) => profile !== 'mobile' || Math.abs(delta) === 1);
        assert.equal(screen.parts.length, 4 + signupSteps.length, 'Signup owns only panel, three values and applicable steppers');
        assert.ok(!screen.parts.some(p => /save|back|next$|tracker/.test(p.name) && !/^(month|year|day)-next$/.test(p.name)));
        checkGeometry(screen, false);
        const initial = screen.parts.slice(), targets = initial.map(p => p.target), draws = new Map();
        initial.forEach(p => { const redraw = p.redraw; p.redraw = (...args) => { draws.set(p, (draws.get(p) ?? 0) + 1); return redraw(...args); }; });
        screen.update(birthdayModel); assert.equal(draws.size, 0);
        for (const [name, action, delta] of signupSteps) { const p = find(screen, name); select(p); assert.equal(calls.at(-1)[0], action); assert.equal(calls.at(-1)[1], delta); assert.equal(calls.at(-1)[2], p); assert.equal(calls.at(-1)[3], 'ray'); }
        select(find(screen, 'month-next')); assert.equal(draws.size, 0, 'No local stepping or date clamp');
        for (const key of ['month', 'year', 'day']) { ink.length = 0; find(screen, key).redraw(); assert.ok(ink.some(it => it.value === birthdayModel[key].label)); }
        draws.clear(); const published = freezeHome({ ...birthdayModel, month: { ...birthdayModel.month, label: 'Published Moon' }, year: { ...birthdayModel.year, increaseTenDisabled: true } });
        screen.update(published); assert.equal(draws.size, profile === 'mobile' ? 1 : 2); assert.equal(draws.get(find(screen, 'month')), 1);
        if (profile !== 'mobile') assert.equal(draws.get(find(screen, 'year-inc')), 1);
        initial.forEach((p, i) => { assert.equal(screen.parts[i], p); assert.equal(p.target, targets[i]); });
        screen.reveal({ delay: 0 }); const reveal = birthdayKit.reveal, remove = birthdayKit.remove; let staged = false, removedOld = 0;
        birthdayKit.reveal = (parts, options) => { assert.ok(initial.every(p => p.alive && !p.removing)); staged = true; return reveal(parts, options); };
        birthdayKit.remove = p => { if (initial.includes(p)) { assert.ok(staged); removedOld++; } return remove(p); };
        const editModel = freezeHome({ ...birthdayModel, mode: 'edit' });
        try { screen.update(editModel); } finally { birthdayKit.reveal = reveal; birthdayKit.remove = remove; }
        assert.ok(staged); assert.equal(removedOld, initial.length); assert.equal(screen.parts.length, 14); checkGeometry(screen, true);
        const staleCount = calls.length; select(initial.find(p => p.name === 'month-next')); assert.equal(calls.length, staleCount, 'Retired target cannot call host');
        const save = find(screen, 'age-save'), back = find(screen, 'back');
        assert.equal(back.x, birthdayKit.layout.left + 220); assert.equal(back.y, birthdayKit.layout.footerY);
        select(save, 'click'); select(save, 'click'); select(back, 'ray');
        assert.equal(calls.at(-3)[0], 'editSave'); assert.equal(calls.at(-3)[1], save); assert.equal(calls.at(-3)[2], 'click');
        assert.equal(calls.at(-2)[1], save); assert.equal(calls.at(-1)[0], 'back'); assert.equal(calls.at(-1)[1], back); assert.equal(calls.at(-1)[2], 'ray');
        const editParts = screen.parts.slice(), editDraws = new Map();
        editParts.forEach(p => { const redraw = p.redraw; p.redraw = (...args) => { editDraws.set(p, (editDraws.get(p) ?? 0) + 1); return redraw(...args); }; });
        screen.update(editModel); assert.equal(editDraws.size, 0);
        for (const key of ['month', 'year', 'day']) {
          screen.update(editModel); editDraws.clear(); ink.length = 0;
          screen.update({ ...editModel, [key]: { ...editModel[key], ready: false } });
          assert.equal(editDraws.get(find(screen, key)), 1, 'Readiness-only publication repaints the affected value');
          assert.ok(ink.some(it => it.value === '—'), 'Automatic redraw paints unknown without manual invalidation');
          for (const other of ['month', 'year', 'day'].filter(other => other !== key)) assert.equal(editDraws.has(find(screen, other)), false);
        }
        screen.update(editModel); editDraws.clear();
        screen.update({ ...editModel, saveDisabled: true }); assert.equal(editDraws.size, 1); assert.ok(editDraws.has(save)); assert.ok(save.disabled); assert.equal(back.disabled, false);
        let count = calls.length; select(save); assert.equal(calls.length, count);
        screen.update({ ...editModel, backDisabled: true }); assert.ok(back.disabled); assert.equal(save.disabled, false); select(back); assert.equal(calls.length, count);
        for (const key of ['month', 'year', 'day']) {
          for (const override of [{ label: null }, { label: '' }, { ready: false }]) {
            ink.length = 0; screen.update({ ...editModel, [key]: { ...editModel[key], ...override } });
            const value = find(screen, key); ink.length = 0; value.redraw();
            if (!ink.some(it => it.value === '—')) birthdayUnknownFailures.push(`${profile}/${key}/${Object.keys(override)[0]}`);
            const controls = steps.filter(([, action]) => action === `adjust${key[0].toUpperCase()}${key.slice(1)}`);
            for (const [name] of controls) { const p = find(screen, name); assert.ok(p.disabled && p.target.disabled); select(p); }
            assert.ok(save.disabled && save.target.disabled); select(save); assert.equal(calls.length, count);
          }
          for (const [flag, name] of [['previousDisabled', `${key}-prev`], ['nextDisabled', `${key}-next`], ...(key === 'year' ? [['decreaseTenDisabled', 'year-dec'], ['increaseTenDisabled', 'year-inc']] : [])]) {
            screen.update({ ...editModel, [key]: { ...editModel[key], [flag]: true } });
            assert.ok(find(screen, name).disabled); assert.equal(screen.parts.filter(p => p.target && p.disabled).length, 1); select(find(screen, name)); assert.equal(calls.length, count);
          }
        }
        screen.update({ ...editModel, disabled: true });
        for (const p of screen.parts.filter(p => p.target)) { assert.ok(p.disabled && p.target.disabled); select(p); } assert.equal(calls.length, count);
        screen.update(editModel); const stable = screen.parts.slice(), add = birthdayKit.add, allocated = []; let allocation = 0;
        birthdayKit.add = spec => { if (++allocation === 4) throw new Error('Birthday allocation sentinel'); const p = add(spec); allocated.push(p); return p; };
        try { assert.throws(() => screen.update(birthdayModel), /Birthday allocation sentinel/); } finally { birthdayKit.add = add; }
        stable.forEach((p, i) => { assert.equal(screen.parts[i], p); assert.ok(p.alive && !p.removing); }); assert.ok(allocated.length && allocated.every(p => p.removing || !p.alive));
        const candidate = createBirthdayScreen({ kit: birthdayKit, menu }, { model: editModel, actions: {} }); candidate.reveal({ delay: 0 });
        assert.equal(new Set(menu.hands.targets.map(t => t.name)).size, menu.hands.targets.length);
        for (const p of candidate.parts.filter(p => p.target)) { assert.ok(p.disabled && p.target.disabled); select(p); } assert.equal(calls.length, count);
        screen.update({ ...editModel, showBack: false }); assert.ok(!screen.parts.some(p => p.name === 'back')); checkGeometry(screen, true);
        const removedSave = find(screen, 'age-save'); screen.remove(); screen.remove(); select(removedSave); assert.equal(calls.length, count); assert.ok(candidate.parts.every(p => p.alive && !p.removing)); candidate.remove(); candidate.remove();
        const pickerModel = freezeHome({ ...birthdayModel,
          month: { ...birthdayModel.month, options: ['Host Moon', 'Next Moon'], selectedIndex: 0 },
          year: { ...birthdayModel.year, options: ['2026', '2025', '2024'], selectedIndex: 1, label: '2025' },
          day: { ...birthdayModel.day, options: ['Optional', '1', '2'], selectedIndex: 2, label: '2' } });
        const picks = [], pickerScreen = createBirthdayScreen({ kit: birthdayKit, menu }, { model: pickerModel, actions: { ...actions, selectValue: (...args) => picks.push(args) } });
        const canvasDoc = globalThis.document;
        let opened;
        try {
          globalThis.document = { body: { appendChild(el) { el.connected = true; } }, createElement(tag) {
            if (tag === 'option') return {};
            if (tag !== 'select') return canvasDoc.createElement(tag);
            return { style: {}, labels: [], setAttribute() {}, appendChild(option) { this.labels.push(option.textContent); },
              focus() {}, showPicker() { assert.ok(this.connected); opened = this; }, remove() { this.connected = false; } };
          } };
          for (const key of ['month', 'year', 'day']) {
            const field = find(pickerScreen, key);
            if (profile === 'vr') { assert.ok(!field.target); continue; }
            select(field, 'click'); assert.ok(opened?.connected, 'Native picker opens synchronously');
            assert.deepEqual(opened.labels, pickerModel[key].options); assert.equal(opened.selectedIndex, pickerModel[key].selectedIndex);
            const index = key === 'day' ? 0 : 1 + pickerModel[key].selectedIndex;
            opened.selectedIndex = index; opened.onchange(); assert.ok(!opened.connected);
            assert.deepEqual(picks.at(-1), [key, index, field, 'click']);
          }
          if (profile !== 'vr') {
            const month = find(pickerScreen, 'month'); select(month); const first = opened;
            select(month); assert.ok(!first.connected); opened.onblur(); assert.ok(!opened.connected);
            select(month); pickerScreen.update({ ...pickerModel, disabled: true }); assert.ok(!opened.connected && month.target.disabled);
            pickerScreen.update(pickerModel); select(month); pickerScreen.remove(); assert.ok(!opened.connected);
            assert.equal(picks.length, 3, 'Dismissal and removal never publish');
          }
        } finally { pickerScreen.remove(); globalThis.document = canvasDoc; }
        const greetingModel = freezeHome({ dateLabel: 'Host supplied special date' }), hello = createBirthdayHelloScreen({ kit: birthdayKit, menu }, { model: greetingModel, actions: {} });
        assert.deepEqual(hello.parts.map(p => p.name), ['ob-panel', 'birthday-cake', 'birthday-hello-text']); assert.ok(hello.parts.every(p => !p.target));
        const c = birthdayKit.layout.centre, m = birthdayKit.metrics, cake = find(hello, 'birthday-cake'), words = find(hello, 'birthday-hello-text');
        assert.equal(hello.parts[0].w, c.w); assert.equal(words.w, c.w - 48); assert.equal(cake.w, Math.min(Math.round(m.H1 * 5.8), c.h * .48)); assert.equal(cake.x, c.x);
        ink.length = 0; words.redraw(); assert.deepEqual(ink.map(it => it.value), ['Happy Birthday!', greetingModel.dateLabel]);
        const helloParts = hello.parts.slice(), helloDraws = new Map(); helloParts.forEach(p => { const redraw = p.redraw; p.redraw = (...args) => { helloDraws.set(p, (helloDraws.get(p) ?? 0) + 1); return redraw(...args); }; });
        hello.update(greetingModel); assert.equal(helloDraws.size, 0);
        for (const dateLabel of ['Published host date', null, '']) { helloDraws.clear(); ink.length = 0; hello.update(freezeHome({ dateLabel })); assert.equal(helloDraws.size, 1); assert.equal(helloDraws.get(words), 1); assert.deepEqual(ink.map(it => it.value), dateLabel ? ['Happy Birthday!', dateLabel] : ['Happy Birthday!']); helloParts.forEach((p, i) => assert.equal(hello.parts[i], p)); }
        hello.reveal({ delay: 0 });
        const otherHello = createBirthdayHelloScreen({ kit: birthdayKit, menu }, { model: { dateLabel: null }, actions: {} }); otherHello.reveal({ delay: 0 });
        hello.remove(); hello.remove(); assert.ok(otherHello.parts.every(p => p.alive && !p.removing)); otherHello.remove(); otherHello.remove();
        assert.ok(persistent.alive && !persistent.removing); assert.equal(updates.size, kitUpdates);
      } finally { birthdayKit.dispose(); }
      assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
    }
    assert.deepEqual(birthdayUnknownFailures, [], 'Null/empty/not-ready birthday values must paint unknown');
    console.log('Shared Birthday picker/edit/greeting native geometry/intents/guards/publication/staged-rollback/cleanup checks passed in three profiles (source-only).');
    const handleModel = freezeHome({ name: 'Host Name_Ω', suffix: '@Z9', subtitle: 'Host instructions', placeholder: 'Host placeholder', typing: false, status: { label: 'Host status', tone: 'normal' }, suggestions: Array.from({ length: 4 }, (_, i) => ({ id: `arbitrary-id:${i}`, label: `Host ${i}` })), capabilities: { textEntry: true, keyboard: true, speech: true } });
    for (const profile of ['desktop', 'mobile', 'vr']) {
      const handleKit = api.createKit(menu, pc, { profile }), priorXR = menu.xr.active;
      try {
        menu.xr.active = false;
        const persistent = handleKit.add({ kind: 'plate', name: 'host-handle-chrome', x: 800, y: 40, w: 75, h: 75, noMat: true, keep: true, onSelect() {} });
        api.hoverTip(handleKit, persistent, 'Host chrome'); const kitUpdates = updates.size, calls = []; let opened = 0, cleaned = 0;
        const actions = { chooseSuggestion: (...args) => calls.push(['choose', ...args]), requestEntry: (...args) => { calls.push(['entry', ...args]); opened++; return () => { cleaned++; }; } };
        const screen = createHandleScreen({ kit: handleKit, menu }, { model: handleModel, actions });
        const find = (s, name) => { const p = s.parts.find(it => it.name === name); assert.ok(p, `${profile}: ${name}`); return p; };
        const select = (p, input = 'ray') => { assert.ok(p.target, `${profile}: target ${p.name}`); p.show = p.want = 1; p.target.onSelect(input); };
        const geometry = (s, vr) => {
          const c = handleKit.layout.centre, m = handleKit.metrics, inner = c.w - 48, half = (inner - m.TARGET_GAP) / 2, FH = m.TARGET_MIN + 5, pitch = m.TARGET_MIN + m.TARGET_GAP;
          const bottomY = c.bottom - 24 - m.TARGET_MIN / 2, roomy = c.top + 547 <= bottomY && c.top + 347 + pitch + m.TARGET_MIN / 2 + m.TARGET_GAP <= c.top + 547 - m.TARGET_MIN / 2;
          const fieldY = roomy ? c.top + 205 : c.top + 130 + FH / 2, statusY = roomy ? c.top + 272 : fieldY + FH / 2 + 24, sugY = roomy ? c.top + 347 : statusY + 20 + m.TARGET_GAP + m.TARGET_MIN / 2;
          const actionsY = roomy ? c.top + 547 : Math.min(bottomY, sugY + pitch + m.TARGET_MIN + m.TARGET_GAP);
          assert.equal(s.parts.length, vr ? 9 : 8); assert.equal(find(s, 'ob-panel').w, c.w);
          const field = find(s, 'handle-field'), status = find(s, 'handle-status'); assert.deepEqual([field.x, field.y, field.w, field.h], [c.x, fieldY, inner, FH]); assert.deepEqual([status.x, status.y, status.w, status.h], [c.x, statusY, inner, 40]);
          for (let i = 0; i < 4; i++) { const p = find(s, `suggest-${i}`); assert.deepEqual([p.x, p.y, p.w, p.h], [c.x + (i % 2 ? 1 : -1) * (half + m.TARGET_GAP) / 2, sugY + Math.floor(i / 2) * pitch, half, m.TARGET_MIN]); }
          const mic = find(s, 'handle-mic'); assert.deepEqual([mic.x, mic.y, mic.w], [vr ? c.x + inner / 2 - half / 2 : c.x, actionsY, half]);
          if (vr) { const keyboard = find(s, 'handle-system-keyboard'); assert.deepEqual([keyboard.x, keyboard.y, keyboard.w], [c.x - inner / 2 + half / 2, actionsY, half]); assert.ok(field.disabled); }
          else assert.ok(!s.parts.some(p => p.name === 'handle-system-keyboard'));
          assert.ok(s.parts.filter(p => p.target).every(p => p.w >= m.TARGET_MIN && p.h >= m.TARGET_MIN));
          assert.ok(!s.parts.some(p => /save|back|next|tracker|burst|mock|ceremony/.test(p.name)));
          return roomy;
        };
        geometry(screen, false);
        const panel = find(screen, 'ob-panel'), field = find(screen, 'handle-field'), status = find(screen, 'handle-status'), mic = find(screen, 'handle-mic'), slots = Array.from({ length: 4 }, (_, i) => find(screen, `suggest-${i}`));
        ink.length = 0; for (const p of screen.parts) p.redraw();
        for (const value of ['Pick a handle', handleModel.name, handleModel.suffix, handleModel.subtitle, handleModel.status.label, ...handleModel.suggestions.map(s => s.label)]) assert.ok(ink.some(it => it.value === value), `${profile}: supplied ${value}`);
        assert.ok(!ink.some(it => /4821|tidal_fox|glass_kite|3–16/.test(String(it.value))));
        select(slots[2], 'click'); assert.equal(calls.at(-1)[0], 'choose'); assert.equal(calls.at(-1)[1], handleModel.suggestions[2].id); assert.equal(calls.at(-1)[2], slots[2]); assert.equal(calls.at(-1)[3], 'click');
        select(field); assert.equal(calls.at(-1)[1], handleModel.name); assert.equal(calls.at(-1)[2], 'text'); assert.equal(calls.at(-1)[3], field); assert.equal(calls.at(-1)[4], 'ray');
        select(mic, 'click'); assert.equal(cleaned, 1); assert.equal(calls.at(-1)[2], 'speech'); assert.equal(calls.at(-1)[3], mic); assert.equal(calls.at(-1)[4], 'click');
        const original = screen.parts.slice(), targets = original.map(p => p.target), draws = new Map();
        original.forEach(p => { const redraw = p.redraw; p.redraw = (...args) => { draws.set(p, (draws.get(p) ?? 0) + 1); return redraw(...args); }; });
        screen.update(handleModel); assert.equal(draws.size, 0);
        for (const [patch, affected] of [[{ name: 'Bad rude spaced value beyond sixteen characters_Ω' }, field], [{ suffix: '!T' }, field], [{ typing: true }, field], [{ status: { label: 'Host error', tone: 'error' } }, status], [{ subtitle: 'New host instructions' }, panel], [{ name: '', placeholder: 'Supplied empty prompt' }, field]]) {
          screen.update(handleModel); draws.clear(); ink.length = 0; screen.update(freezeHome({ ...handleModel, ...patch })); assert.equal(draws.size, 1); assert.equal(draws.get(affected), 1);
          if (patch.name) { select(field); assert.equal(calls.at(-1)[1], patch.name, 'Input value is not normalized, truncated or moderated'); }
          if (patch.name === '') assert.ok(ink.some(it => it.value === patch.placeholder));
          original.forEach((p, i) => { assert.equal(screen.parts[i], p); assert.equal(p.target, targets[i]); });
        }
        screen.update(handleModel); draws.clear(); const reordered = { ...handleModel, suggestions: [handleModel.suggestions[3], handleModel.suggestions[1]] };
        screen.update(reordered); assert.equal(draws.size, 3); assert.equal(slots[0].suggestionId, handleModel.suggestions[3].id); select(slots[0]); assert.equal(calls.at(-1)[1], handleModel.suggestions[3].id);
        for (const p of slots.slice(2)) { assert.ok(p.hidden && p.disabled && p.target.disabled); const n = calls.length; select(p); assert.equal(calls.length, n); }
        screen.update({ ...handleModel, status: null }); assert.ok(status.hidden); assert.equal(cleaned, opened - 1, 'Publications and suggestion updates retain input');
        for (const [patch, names] of [[{ disabled: true }, ['handle-field', 'handle-mic', ...slots.map(p => p.name)]], [{ fieldDisabled: true }, ['handle-field']], [{ speechDisabled: true }, ['handle-mic']], [{ capabilities: { ...handleModel.capabilities, textEntry: false } }, ['handle-field']], [{ capabilities: { ...handleModel.capabilities, speech: false } }, ['handle-mic']], [{ suggestions: handleModel.suggestions.map(s => ({ ...s, disabled: true })) }, slots.map(p => p.name)]]) {
          screen.update({ ...handleModel, ...patch }); const n = calls.length; for (const name of names) { const p = find(screen, name); assert.ok(p.disabled && p.target.disabled); select(p); } assert.equal(calls.length, n);
        }
        screen.update(handleModel); screen.reveal({ delay: 0 }); const oldParts = screen.parts.slice(), reveal = handleKit.reveal, remove = handleKit.remove; let staged = false, oldRemoved = 0;
        handleKit.reveal = (parts, options) => { assert.ok(oldParts.every(p => p.alive && !p.removing)); staged = true; return reveal(parts, options); };
        handleKit.remove = p => { if (oldParts.includes(p)) { assert.ok(staged); oldRemoved++; } return remove(p); };
        menu.xr.active = true;
        try { screen.update(handleModel); } finally { handleKit.reveal = reveal; handleKit.remove = remove; }
        assert.ok(staged); assert.equal(oldRemoved, oldParts.length); geometry(screen, true); assert.equal(cleaned, opened - 1);
        let n = calls.length; select(field); assert.equal(calls.length, n, 'Replaced native field is inert');
        const keyboard = find(screen, 'handle-system-keyboard'); select(keyboard); assert.equal(calls.at(-1)[2], 'keyboard'); assert.equal(calls.at(-1)[3], keyboard); assert.equal(cleaned, opened - 1);
        for (const patch of [{ keyboardDisabled: true }, { capabilities: { ...handleModel.capabilities, keyboard: false } }, { disabled: true }]) { screen.update({ ...handleModel, ...patch }); n = calls.length; assert.ok(keyboard.disabled); select(keyboard); assert.equal(calls.length, n); }
        menu.xr.active = false; screen.update({ ...handleModel, demoVR: true }); geometry(screen, true); screen.update(handleModel); geometry(screen, false); assert.equal(cleaned, opened - 1);
        const stable = screen.parts.slice(), add = handleKit.add, allocated = []; let allocation = 0;
        handleKit.add = spec => { if (++allocation === 4) throw new Error('Handle allocation sentinel'); const p = add(spec); allocated.push(p); return p; };
        try { assert.throws(() => screen.update({ ...handleModel, demoVR: true }), /Handle allocation sentinel/); } finally { handleKit.add = add; }
        stable.forEach((p, i) => { assert.equal(screen.parts[i], p); assert.ok(p.alive && !p.removing); }); assert.ok(allocated.length && allocated.every(p => p.removing || !p.alive)); assert.equal(cleaned, opened - 1);
        const candidate = createHandleScreen({ kit: handleKit, menu }, { model: { ...handleModel, demoVR: true }, actions: {} }); candidate.reveal({ delay: 0 });
        assert.equal(new Set(menu.hands.targets.map(t => t.name)).size, menu.hands.targets.length); n = calls.length;
        for (const p of candidate.parts.filter(p => p.target)) { assert.ok(p.disabled && p.target.disabled); select(p); } assert.equal(calls.length, n);
        const stale = find(screen, 'handle-field'); screen.remove(); screen.remove(); assert.equal(cleaned, opened); select(stale); assert.equal(calls.length, n); assert.ok(candidate.parts.every(p => p.alive && !p.removing)); candidate.remove(); candidate.remove();
        // A suggestions-only host keeps its full-width choices, including in XR.
        const choices = { name: '', suffix: '', subtitle: handleModel.subtitle, suggestions: handleModel.suggestions.slice(0, 3), demoVR: profile === 'vr' };
        const picker = createHandleScreen({ kit: handleKit, menu }, { model: choices, actions });
        const centre = handleKit.layout.centre, metrics = handleKit.metrics;
        assert.ok(!picker.parts.some(p => /^handle-(field|mic|system-keyboard)$/.test(p.name)));
        let bottom = centre.top;
        for (const [i, suggestion] of choices.suggestions.entries()) {
          const row = find(picker, `suggest-${i}`);
          assert.deepEqual([row.x, row.w, row.h], [centre.x, centre.w - 48, metrics.TARGET_MIN]);
          assert.ok(row.y - row.h / 2 >= bottom + metrics.TARGET_GAP && !row.hidden && !row.disabled);
          bottom = row.y + row.h / 2;
          select(row); assert.equal(calls.at(-1)[1], suggestion.id);
        }
        assert.ok(bottom <= find(picker, 'handle-status').y - 20);
        const spare = find(picker, 'suggest-3'); n = calls.length;
        assert.ok(spare.hidden && spare.target.disabled); select(spare); assert.equal(calls.length, n);
        const signup = { ...choices, subtitle: 'Pick a suggestion, or set your own', placeholder: 'Enter a handle', typing: false,
          capabilities: { textEntry: true, keyboard: true, speech: false } };
        picker.update(signup);
        const draft = find(picker, 'handle-field');
        assert.ok(!picker.parts.some(p => /^handle-(mic|system-keyboard)$/.test(p.name)));
        ink.length = 0; find(picker, 'ob-panel').redraw();
        assert.equal(ink.map(it => it.value).join(' '), `Pick a handle ${signup.subtitle}`);
        bottom = draft.y + draft.h / 2;
        for (const [i, suggestion] of signup.suggestions.entries()) {
          const row = find(picker, `suggest-${i}`);
          assert.equal(row.w, centre.w - 48);
          assert.ok(row.y - row.h / 2 >= bottom + metrics.TARGET_GAP - 1e-9, `${profile} suggestion ${i} gap`);
          bottom = row.y + row.h / 2; assert.ok(bottom <= centre.bottom);
          n = calls.length; select(row); assert.equal(calls.length, n + 1);
          assert.deepEqual(calls.at(-1).slice(0, 2), ['choose', suggestion.id]);
          picker.update({ ...signup, name: suggestion.label }); select(draft);
          assert.deepEqual(calls.at(-1).slice(0, 3), ['entry', suggestion.label, 'text']);
        }
        picker.update({ ...signup, name: 'my_name', typing: true });
        ink.length = 0; draft.redraw(); assert.ok(ink.some(it => it.value === 'my_name'));
        const first = find(picker, 'suggest-0');
        assert.ok(!first.hidden && !first.target.disabled);
        for (const name of ['', 'my_name', 'W'.repeat(16)]) {
          picker.update({ ...signup, name }); ink.length = 0; draft.redraw();
          assert.ok(ink.some(it => it.value === (name || signup.placeholder) && Number(it.font.match(/([\d.]+)px/)?.[1]) >= metrics.BODY), `${profile}: readable ${name || 'placeholder'}`);
        }
        picker.update(signup); assert.ok(!first.hidden && !first.target.disabled);
        picker.update(handleModel); geometry(picker, false); picker.remove(); assert.equal(cleaned, opened);
        // Actual callbacks exercise synchronous host publication/removal/new requests,
        // including reentrancy from cleanup of the previous request.
        for (const phase of ['opening', 'cleanup']) for (const effect of ['publish', 'remove', 'newer']) {
          let sync, requests = 0, cleanups = 0, triggered = false; const events = [];
          const react = () => {
            triggered = true;
            if (effect === 'publish') sync.update({ ...handleModel, demoVR: true, name: 'Published name' });
            else if (effect === 'remove') sync.remove();
            else select(find(sync, 'handle-mic'));
          };
          sync = createHandleScreen({ kit: handleKit, menu }, { model: handleModel, actions: { requestEntry(value, method) {
            const id = ++requests; events.push(['open', id, method]); if (phase === 'opening' && !triggered) react();
            return () => { cleanups++; events.push(['clean', id]); if (phase === 'cleanup' && !triggered) react(); };
          } } });
          select(find(sync, 'handle-field'));
          if (phase === 'cleanup') select(find(sync, 'handle-mic'));
          if (effect === 'remove') assert.equal(requests, 1, 'Removal while opening/closing prevents another request');
          if (effect === 'newer') { assert.equal(requests, 2); assert.ok(events.some(e => e[0] === 'clean' && e[1] === 1)); }
          if (effect === 'publish') { geometry(sync, true); assert.equal(cleanups, phase === 'opening' ? 0 : 1, 'Body replacement does not end active/new input'); }
          sync.remove(); sync.remove(); assert.equal(cleanups, requests, `${profile}/${phase}/${effect}: every returned cleanup runs exactly once`);
        }
        assert.ok(persistent.alive && !persistent.removing); assert.equal(updates.size, kitUpdates);
      } finally { menu.xr.active = priorXR; handleKit.dispose(); }
      assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
    }
    // Automatic profile selection changes on the same real kit at XR entry.
    {
      const priorXR = menu.xr.active; menu.xr.active = false; const autoKit = api.createKit(menu, pc); let cleaned = 0;
      try {
        const s = createHandleScreen({ kit: autoKit, menu }, { model: handleModel, actions: { requestEntry() { return () => { cleaned++; }; } } });
        const field = s.parts.find(p => p.name === 'handle-field'); field.show = field.want = 1; field.target.onSelect('click');
        const before = autoKit.metrics.id; menu.xr.active = true; s.update(handleModel); assert.equal(autoKit.metrics.id, 'vr'); assert.notEqual(before, 'vr'); assert.equal(cleaned, 0);
        menu.xr.active = false; s.update({ ...handleModel, suggestions: [] }); assert.ok(s.parts.filter(p => p.name.startsWith('suggest-')).every(p => p.hidden && p.disabled)); assert.equal(cleaned, 0); s.remove(); s.remove(); assert.equal(cleaned, 1);
      } finally { menu.xr.active = priorXR; autoKit.dispose(); }
      assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
    }
    console.log('Shared Handle supplied-data/three-profile/flat-XR-demoVR/native-input/targeted-publication/reentrant-cleanup/staged-rollback checks passed (source-only).');
    // Avatar controls drive the host preview; this exercises the adapter, not 3D pixels.
    {
      const saved = { device: menu.app.graphicsDevice, xr: menu.xr.active, conic: draw.createConicGradient, radial: draw.createRadialGradient };
      const presses = new Set(), originalXR = menu.xr;
      menu.xr = { ...originalXR, onPress(fn) { presses.add(fn); return () => presses.delete(fn); } };
      menu.app.graphicsDevice = { canvas: new EventTarget() };
      draw.createConicGradient = draw.createRadialGradient = () => ({ addColorStop() {} });
      try {
        for (const profile of ['desktop', 'mobile', 'vr']) {
          menu.xr.active = profile === 'vr';
          const kit = api.createKit(menu, pc, { profile }), calls = [], renders = [];
          let destroyed = 0, previewFrame;
          const value = freezeHome({ style: 'A', helmet: true, shoes: true, pads: true, color: '#ffffff', effect: 'none' });
          const actions = { change: (v, mode) => calls.push([v, mode]), createPreview: redraw => (previewFrame = redraw, {
            update: (v, mode) => renders.push([v, mode]), tick() {}, rotate() {}, destroy() { destroyed++; }
          }) };
          try {
            const screen = createAvatarScreen({ kit, menu }, { model: { value, mode: 'flow' }, actions });
            screen.reveal({ delay: 0 });
            const find = key => { const p = screen.parts.find(i => i.name === `avatar-${key}`); assert.ok(p, `${profile}: ${key}`); return p; };
            const select = key => { const p = find(key); p.show = p.want = 1; p.target.onSelect('ray'); };
            const panel = find('controls');
            assert.ok(!screen.parts.some(p => p.name === 'avatar-profile'));
            for (const method of ['add', 'reveal']) {
              const original = kit[method], old = screen.parts.slice(), allocated = [];
              kit[method] = (...args) => {
                if (method === 'reveal' || allocated.length === 1) throw new Error(`Avatar ${method} sentinel`);
                const p = original(...args); allocated.push(p); return p;
              };
              try { assert.throws(() => select('tab-1'), new RegExp(`Avatar ${method} sentinel`)); }
              finally { kit[method] = original; }
              assert.equal(screen.parts.length, old.length);
              old.forEach((p,i) => assert.ok(screen.parts[i] === p && p.alive && !p.removing, `${profile}: preserve ${p.name} on ${method} failure`));
              assert.ok(allocated.every(p => !p.alive || p.removing));
            }
            select('style-B'); assert.deepEqual(calls.at(-1), [{ ...value, style: 'B' }, 'flow']);
            select('tab-1');
            for (const key of ['helmet', 'shoes', 'pads']) {
              const prev = calls.at(-1)[0]; select(key); assert.deepEqual(calls.at(-1)[0], { ...prev, [key]: false });
            }
            select('tab-2'); select('color-0'); assert.match(calls.at(-1)[0].color, /^#[a-f0-9]{6}$/i);
            select('tab-3');
            for (const effect of ['dots', 'wireframe', 'none']) { select(`effect-${effect}`); assert.equal(calls.at(-1)[0].effect, effect); }
            assert.equal(find('controls'), panel);
            if (profile === 'mobile') {
              assert.equal(renders.length, 0);
              const factory = actions.createPreview, old = screen.parts.slice(), ticks = updates.size;
              actions.createPreview = () => { throw new Error('Avatar preview sentinel'); };
              try { assert.throws(() => select('tab-preview'), /Avatar preview sentinel/); }
              finally { actions.createPreview = factory; }
              assert.ok(old.every((p, i) => screen.parts[i] === p && p.alive && !p.removing), 'mobile: retain editor when preview fails');
              assert.equal(updates.size, ticks);
              select('tab-preview');
            }
            assert.deepEqual(renders.at(-1), calls.at(-1));
            const figure = find('figure'); assert.ok(figure.target); assert.equal(presses.size, 1);
            // rofj3: preview frames re-upload into one texture; no per-frame mipmapped texture.
            { const tex = figure.tex; let uploads = 0; tex.setSource = () => { uploads++; };
              const frame = { width: 840, height: 1080 };
              for (let i = 0; i < 3; i++) previewFrame(frame);
              assert.equal(figure.tex, tex, `${profile}: live preview keeps its texture`); assert.equal(uploads, 3); assert.equal(tex.destroyed, 0); }
            select('boxing'); assert.deepEqual(renders.at(-1), [calls.at(-1)[0], 'boxing']);
            select('flow'); assert.equal(renders.at(-1)[1], 'flow'); assert.equal(find('figure'), figure);
            const stale = find('boxing').target.onSelect, n = calls.length;
            screen.remove(); screen.remove(); stale('ray'); assert.equal(calls.length, n); assert.equal(destroyed, 1);
            for (const disabled of [true, false]) {
              const view = createAvatarScreen({ kit, menu }, { model: { value, mode: 'flow', disabled }, actions: disabled ? actions : {} });
              view.reveal({ delay: 0 });
              const check = name => {
                const p = view.parts.find(i => i.name === `avatar-${name}`);
                assert.ok(p?.disabled && p.target.disabled, `${profile}: ${name} must be read-only (disabled=${disabled})`);
                p.target.onSelect('ray'); assert.equal(calls.length, n);
              };
              check('style-B');
              const colors = view.parts.find(i => i.name === 'avatar-tab-2');
              colors.show = colors.want = 1; colors.target.onSelect('ray'); check('color-0');
              if (profile !== 'mobile') check('boxing');
              view.remove();
            }
          } finally { kit.dispose(); }
          assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
        }
        assert.equal(presses.size, 0, 'Avatar releases XR press handlers');
      } finally { menu.app.graphicsDevice = saved.device; menu.xr = originalXR; draw.createConicGradient = saved.conic; draw.createRadialGradient = saved.radial; }
      console.log('Avatar editor choices, preview state and disposal passed (source-only).');
    }
    // Both Settings hosts use the full approved catalogue, not just Tide and Orbit.
    // Approved regroup (czdn4): 31 natural categories, 219 icons, IDs and tiers unchanged.
    assert.equal(api.avatarIconCategories.length, 31);
    const approvedIds = api.avatarIconCategories.flatMap(({ label, free, premium }) => {
      // The picker grid shows up to six icons per tier.
      assert.ok(free.length >= 1 && free.length <= 6, label);
      assert.ok(premium.length >= 1 && premium.length <= 6, label);
      return [...free, ...premium].map(icon => icon.id);
    });
    assert.equal(new Set(approvedIds).size, 219);
    assert.deepEqual(api.avatarIconCategories.map(c => c.label).slice(4, 9), ['Cats', 'Dogs', 'Wild Animals', 'Birds', 'Marine']);
    // Icon is now a separate Settings screen. The host owns entitlement and selection.
    for (const profile of ['desktop', 'mobile', 'vr']) {
      const kit = api.createKit(menu, pc, { profile }), calls = [], mobile = profile === 'mobile';
      try {
        const categories = Array.from({ length: 9 }, (_, n) => {
          const tier = key => Array.from({ length: n ? 3 : 6 }, (_, i) => ({ id: `host:${n}/${key}:${i}`, draw(g,x,y,r) { assert.ok(r > 0); } }));
          return { label: `Category ${n}`, free: tier('free'), premium: tier('paid') };
        });
        let legacyDraws = 0;
        const legacy = ['Classics', 'Nature', 'Achievements'].map(label => ({ label, free: [{ id: label, draw() { legacyDraws++; } }], premium: [] }));
        const model = freezeHome({ categories: [...categories, ...legacy], selected: categories[0].free[0].id, premium: false, profile: { name: 'Host Athlete', sessions: 19, streak: 4 } });
        const screen = createIconSelectorScreen({ kit, menu }, { model, actions: { chooseIcon: (...a) => calls.push(a), openAvatar() {} } });
        const find = id => { const p = screen.parts.find(p => p.name === `icon-${id}`); assert.ok(p, `${profile}: ${id}`); return p; };
        const select = p => { p.show = p.want = 1; p.target.onSelect('ray'); };
        screen.reveal();
        const first = find('free-1'), paid = find('premium-0'), stable = screen.parts.map(p => [p,p.target]);
        assert.ok(paid.disabled && paid.target.disabled); select(paid); assert.equal(calls.length, 0);
        const before = uploads.length; select(first); assert.deepEqual(calls.at(-1), [categories[0].free[1].id, first, 'ray']); assert.equal(uploads.length, before);
        screen.update({ ...model, selected: categories[0].free[1].id });
        assert.equal(uploads.length - before, mobile ? 2 : 3, 'Only previous and next tile and visible profile repaint');
        stable.forEach(([part,target], i) => { assert.equal(screen.parts[i], part); assert.equal(part.target, target); });
        screen.update({ ...model, premium: true }); assert.ok(!paid.disabled && !paid.target.disabled); select(paid);
        assert.deepEqual(calls.at(-1), [categories[0].premium[0].id, paid, 'ray']);
        screen.update(model); assert.ok(paid.disabled && paid.target.disabled);
        if (mobile) select(find('tab-profile'));
        const labels = painted(find('profile')).text.map(t => t.value);
        assert.ok(labels.includes('Host Athlete') && !labels.some(t => /sessions|streak/i.test(t)));
        assert.ok(!screen.parts.some(p => p.name === 'icon-avatar'));
        screen.update({ ...model, selected: 'Nature' }); assert.ok(legacyDraws > 0); screen.update(model);
        if (mobile) select(find('tab-list'));
        const up = find('up'), down = find('down'), rows = () => screen.parts.filter(p => p.name.startsWith('icon-category-') && !p.hidden);
        const owner = find('categories'); owner.show = owner.want = 1;
        const region = api.getScrollRegions(menu).find(r => r.owner === owner); assert.ok(region);
        assert.ok(up.disabled && !down.disabled && up.x < down.x && up.y === down.y);
        const bottom = rows().at(-1);
        assert.ok(bottom.y + bottom.h/2 + kit.metrics.TARGET_GAP <= down.y - down.h/2 + .01);
        const reached = new Set(), savedClock = globalThis.performance, scrollTick = [...updates].at(-1);
        let now = 1000; globalThis.performance = { now: () => now };
        try {
          for (let n = 0; ; n++) {
            assert.ok(n < categories.length);
            for (const row of rows()) reached.add(painted(row).text[0].value);
            if (down.disabled) break;
            select(down);
            for (let i = 0; i < 12; i++) { now += 50; scrollTick(); }
          }
        } finally { globalThis.performance = savedClock; }
        assert.deepEqual([...reached], categories.map(c => c.label)); select(rows().at(-1));
        assert.ok(find('free-3').hidden && find('free-3').target.disabled);
        const last = find('free-2'); select(last); assert.deepEqual(calls.at(-1), [categories.at(-1).free[2].id, last, 'ray']);
        const total = calls.length;
        screen.update({ ...model, disabled: true });
        assert.ok(last.disabled && last.target.disabled, `${profile}: disabled profile cannot change icon`);
        select(last); assert.equal(calls.length, total);
        screen.update(model); assert.ok(!last.disabled && !last.target.disabled);
        screen.remove(); screen.remove(); select(last); assert.equal(calls.length, total);
        assert.ok(!api.getScrollRegions(menu).includes(region));
        const readOnly = createIconSelectorScreen({ kit, menu }, { model: { ...model, premium: true }, actions: {} });
        readOnly.reveal();
        const choices = readOnly.parts.filter(p => /^icon-(free|premium)-/.test(p.name));
        assert.equal(choices.length, 12); assert.ok(choices.every(p => p.disabled && p.target.disabled));
        select(choices[0]); readOnly.remove();
      } finally { kit.dispose(); }
      assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
    }
    console.log('Icon categories, selection, profile, locks and entitlement changes passed (source-only).');
    // Earned-state checks belong to the standalone Achievements suite above, not the Free/Premium grid.
    // zmq: profile tokens are not XR truth; use actual runtime XR for every profile.
    {
      const saved = { performance: globalThis.performance, xr: menu.xr.active }; let now = 1000; globalThis.performance = { now: () => now };
      try {
        for (const profile of ['desktop', 'mobile', 'vr']) for (const xr of [false, true]) {
          menu.xr.active = xr; const scoped = api.createKit(menu, pc, { profile });
          try {
            const chrome = scoped.add({ name: 'focused-search-host-chrome', kind: 'plate', x: 800, y: 40, w: 75, h: 75, keep: true, noMat: true }); api.hoverTip(scoped, chrome, 'Host'); const baseline = updates.size, before = new Set(updates), calls = []; let cleanups = 0;
            const model = freezeHome({ ...searchModel, typing: true, initialPanel: profile === 'mobile' ? 'filters' : 'results', results: Array.from({ length: 14 }, (_, i) => ({ ...searchModel.results[0], id: `focused:result/${i}` })), paging: { id: 'focused:page/host', canPrevious: true, canNext: true } });
            const actions = { openResult: (...args) => calls.push(['result', ...args]), previousPage: (...args) => calls.push(['prev', ...args]), nextPage: (...args) => calls.push(['next', ...args]), requestQuery: (...args) => { calls.push(['query', ...args]); return () => { cleanups++; }; } };
            actions.rememberPosition = (filter, row) => calls.push(['position', row]);
            const s = createSearchScreen({ kit: scoped, menu }, { model, actions }), find = name => { const p = s.parts.find(p => p.name === name); assert.ok(p, `${profile}/XR=${xr}: ${name}`); return p; }, select = p => { p.show = p.want = 1; p.target.onSelect('ray'); }, narrow = key => { if (profile === 'mobile') select(find(`search-tab-${key}`)); s.reveal(); for (const part of s.parts) part.show = part.want; }, settle = () => { for (let i = 0; i < 8; i++) { now += 50; for (const fn of updates) if (!before.has(fn)) fn(); } };
            // Tab/result actions replace scroll owners; narrow() reveals the current body BEFORE input, never mid-motion.
            const field = find('search-field'), focused = painted(field); assert.ok(focused.shapes.some(shape => shape.op === 'stroke' && shape.color === api.palette.highlight)); const rectangles = [], fillRect = draw.fillRect; draw.fillRect = (x, y, w, h) => rectangles.push([x, y, w, h, draw.fillStyle]); try { field.redraw(); } finally { draw.fillRect = fillRect; } assert.ok(rectangles.some(r => r[2] === 2 && r[3] === 32 && r[4] === api.palette.highlight), 'Host typing paints the native focus ring AND caret, including flat VR-metric mode');
            narrow('results');
            if (xr) {
              // gtj6w.1: the world keyboard floats below the panels, so XR typing keeps results usable.
              const p = find('search-result-0'); assert.ok(!p.disabled && !p.hidden && !p.target.disabled, 'XR typing keeps results selectable');
              select(p); assert.deepEqual(calls.at(-1), ['result', model.results[0].id, p, 'ray']);
            } else {
              let p = find('search-result-0'); assert.ok(!p.disabled && !p.hidden); select(p); assert.deepEqual(calls.at(-1), ['result', model.results[0].id, p, 'ray']); narrow('results');
              const reached = new Set(); let steps = 0;
              while (true) { for (const p of s.parts.filter(p => p.scrollList === 'results' && !p.hidden && !p.disabled)) reached.add(p.name); const down = find('search-results-down'); if (down.disabled) break; assert.ok(steps++ < 14); select(down); const n = calls.length; for (const p of s.parts.filter(p => p.scrollList === 'results')) { assert.ok(p.disabled); select(p); } assert.equal(calls.length, n); settle(); } assert.equal(reached.size, 14, 'Focused flat results remain natively scrollable');
              s.update({ ...model, feed: { status: 'loading' }, results: [] });
              s.update(model); narrow('results');
              assert.ok(find('search-results-down').disabled && !find('search-results-up').disabled,
                'A temporary empty loading snapshot preserves the scrolled row');
              const song = { id: 'song', title: 'Sample', length: '3:42' };
              s.update({ ...model, results: [{ ...model.results[0], songs: [song] }] }); narrow('results');
              const only = find('search-result-0');
              assert.deepEqual(only.readPlaylist().hover.songs, [song], 'Search preserves Home hover song times');
              select(only);
              assert.deepEqual(calls.at(-2), ['position', 0], 'Save the visible row after a facet shrinks the same page');
              assert.deepEqual(calls.at(-1), ['result', model.results[0].id, only, 'ray']);
              s.update(model); narrow('results');
              for (const [key, action] of [['prev', 'prev'], ['next', 'next']]) { const p = find(`search-page-${key}`); assert.ok(!p.disabled); select(p); assert.deepEqual(calls.at(-1), [action, model.paging.id, p, 'ray']); }
              for (const patch of [{ disabled: true }, { feed: { ...model.feed, status: 'loading' } }]) { s.update({ ...model, ...patch }); const n = calls.length; for (const p of s.parts.filter(p => p.scrollList === 'results' || /^search-page-/.test(p.name) || /^search-results-(up|down)$/.test(p.name))) { assert.ok(p.disabled); select(p); } assert.equal(calls.length, n); }
              s.update(model); assert.ok(s.parts.some(p => p.scrollList === 'results' && !p.hidden && !p.disabled), 'Flat results recover after loading');
            }
            s.update({ ...model, typing: false }); narrow('filters'); const liveField = find('search-field'); select(liveField); assert.deepEqual(calls.at(-1).slice(0, 4), ['query', model.query, liveField, 'ray']); assert.equal(calls.at(-1).length, 4, 'Search passes no key panel bounds'); s.update({ ...model, typing: true }); assert.equal(cleanups, 0); s.remove(); s.remove(); assert.equal(cleanups, 1); assert.equal(updates.size, baseline); assert.ok(chrome.alive && !chrome.removing);
            const candidate = createSearchScreen({ kit: scoped, menu }, { model: { ...model, initialPanel: 'results' }, actions: {} }); for (const p of candidate.parts.filter(p => p.scrollList === 'results' || /^search-page-/.test(p.name))) { assert.ok(p.disabled); const n = calls.length; select(p); assert.equal(calls.length, n); } candidate.remove(); assert.equal(updates.size, baseline);
          } finally { scoped.dispose(); }
          assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
        }
      } finally { globalThis.performance = saved.performance; menu.xr.active = saved.xr; }
    }
    console.log('Search focused-flat native results/scroll/paging and actual-XR keyboard suppression/focus/caret/guard/cleanup checks passed (source-only).');
    // 23s: host-formatted fields, actual paint commands and actual clipped native parts.
    {
      const saved = { performance: globalThis.performance, xr: menu.xr.active }; let now = 1000; globalThis.performance = { now: () => now };
      try {
        for (const profile of ['desktop', 'vr', 'mobile']) {
          menu.xr.active = profile === 'vr'; const scoped = api.createKit(menu, pc, { profile });
          try {
            const chrome = scoped.add({ name: 'preview-parity-host-chrome', kind: 'plate', x: 800, y: 40, w: 75, h: 75, keep: true, noMat: true }); api.hoverTip(scoped, chrome, 'Host'); const baseline = updates.size, before = new Set(updates), calls = [], m = scoped.metrics;
            const model = freezeHome({ ...previewModel, mode: 'host:mode-b', modes: [{ id: 'host:mode-a', label: 'Flow', selected: true, locked: false, disabled: false, detail: 'Other supplied detail' }, { id: 'host:mode-b', label: 'Boxing', selected: false, locked: false, disabled: false, detail: 'Effective host detail' }, { id: 'host:mode-c', label: 'Mixed', selected: false, locked: false, disabled: false }], theme: { ...previewModel.theme, locked: true, enabled: true, reason: 'Host theme policy' }, progress: { kind: 'scores', last: { label: 'Last', value: '12 345', detail: 'Host last day' }, best: { label: 'Best', value: '98 765', detail: 'Host best day' } }, modifiers: Array.from({ length: 10 }, (_, i) => ({ ...previewModel.modifiers[0], id: `parity:modifier/${i}` })), playlist: { ...previewModel.playlist, songs: Array.from({ length: 10 }, (_, i) => ({ ...previewModel.playlist.songs[0], id: `parity:song/${i}` })) } });
            const actions = Object.fromEntries(['selectMode', 'selectModifier', 'setOneHanded', 'setLane', 'setPlaybackRate', 'setChoice', 'setUseTheme', 'start', 'setSaved', 'setSongSkipped', 'setSongChoice', 'usePlaylistSettings'].map(key => [key, (...args) => calls.push([key, ...args])]));
            // 25: observe the actual common crown AFTER the moving custom callback restores.
            for (const form of ['object', 'array', 'union']) {
              const hit = Math.max(m.TARGET_MIN, m.TARGET_HAND), v = { x: 600, y: 300, w: 240, h: hit * 2 + 24 }, other = { x: 1100, y: 320, w: 240, h: hit * 2 + 24 }, windows = form === 'object' ? v : form === 'array' ? [v] : [v, other];
              const methods = ['save', 'restore', 'beginPath', 'rect', 'clip', 'arc', 'fillRect', 'stroke'], original = Object.fromEntries(methods.map(key => [key, draw[key]])), props = ['font', 'fillStyle', 'strokeStyle', 'lineWidth', 'globalAlpha', 'globalCompositeOperation', 'textAlign'], stack = []; let active = [], path = [], customDepth = -1, customRestored = false, protectedCalls = 0; const arcs = [], decorations = [];
              const p = scoped.add({ name: `preview-crown-clip-${form}`, kind: 'plate', noMat: true, x: 720, y: 300, w: 240, h: hit * 2, locked: true, onSelect() { protectedCalls++; }, draw(g, W, H) { customDepth = stack.length; customRestored = false; g.fillRect(0, 0, W, H); } }); p.scrollViewports = windows; p.show = p.want = 1; p.holdProgress = .4; const move = api.movingPart({ kit: scoped, menu }, p, windows);
              draw.save = function (...args) { stack.push({ active: active.slice(), props: props.map(key => this[key]) }); return original.save.apply(this, args); };
              draw.restore = function (...args) { if (stack.length === customDepth) customRestored = true; const result = original.restore.apply(this, args), saved = stack.pop(); assert.ok(saved, 'Native paint restore has a corresponding save'); active = saved.active; props.forEach((key, i) => { this[key] = saved.props[i]; }); return result; };
              draw.beginPath = function (...args) { path = []; return original.beginPath.apply(this, args); }; draw.rect = function (...args) { path.push(args.slice()); return original.rect.apply(this, args); }; draw.clip = function (...args) { active = [...active, path.map(r => r.slice())]; return original.clip.apply(this, args); };
              draw.arc = function (...args) { arcs.push({ args: args.slice(), active: active.map(region => region.map(r => r.slice())), customRestored }); return original.arc.apply(this, args); };
              for (const op of ['fillRect', 'stroke']) draw[op] = function (...args) { if (customRestored) decorations.push({ op, active: active.map(region => region.map(r => r.slice())) }); return original[op].apply(this, args); };
              try {
                for (const live of [false, true]) {
                  if (live) { v.x += 11; v.y += 19; } const context = props.map(key => draw[key]); arcs.length = decorations.length = 0; move(v.x + v.w / 2, v.y - p.h / 2 + 8); p.redraw();
                  const expected = (Array.isArray(windows) ? windows : [windows]).map(w => [w.x - (p.x - p.w / 2), w.y - (p.y - p.h / 2), w.w, w.h]), badge = api.lockBadgeLayout(p.w, p.h, m), crown = arcs.find(row => row.args[0] === badge.cx && row.args[1] === badge.cy && row.args[2] === badge.r);
                  assert.ok(crown?.customRestored, `${profile}/${form}: actual common crown executes after custom clip restore`); assert.deepEqual(crown.active, [expected], 'Common crown retains the outer live viewport UNION, not a discarded custom clip'); assert.ok(p.y - p.h / 2 + badge.cy + badge.r < v.y, 'Observed common crown lies outside the crop and therefore needs the native clip'); assert.ok(decorations.length > 0 && decorations.every(row => JSON.stringify(row.active) === JSON.stringify([expected])), 'Common locked dim/hold paint stays under the same outer crop'); assert.equal(stack.length, 0); assert.deepEqual(active, []); assert.deepEqual(props.map(key => draw[key]), context, 'Whole native paint restores its context'); assert.ok(p.disabled && p.target.disabled); p.target.onSelect('ray'); assert.equal(protectedCalls, 0, 'Partial native target remains inert even when forced visible');
                }
                move(v.x + v.w / 2, v.y + p.h / 2); assert.ok(!p.hidden && !p.disabled && !p.target.disabled); p.set({ locked: false }); p.target.onSelect('ray'); assert.equal(protectedCalls, 1, 'Whole unlocked current native target still selects');
              } catch (error) { console.error('Crown25 FIRST native state', JSON.stringify({ profile, form, rect: [p.x - p.w / 2, p.y - p.h / 2, p.w, p.h], windows, hidden: p.hidden, disabled: p.disabled, targetDisabled: p.target?.disabled, arcs, decorations, depth: stack.length })); throw error; }
              finally { Object.assign(draw, original); scoped.remove(p); }
            }
            // 2m3: KNOWN synthetic TextMetrics, not a browser-font/fidelity verdict.
            {
              const savedAscent = nativeTextAscent, measure = draw.measureText, savedBaseline = draw.textBaseline, positions = new Map(), probeModel = freezeHome({ ...model, initialPanel: 'workout', message: 'ASCENT detail' });
              try { for (const ascent of [12, 36]) {
                nativeTextAscent = ascent; const measurements = []; draw.measureText = function (value) { const metrics = measure.call(this, value); measurements.push({ value: String(value), font: this.font, baseline: this.textBaseline, ascent: metrics.actualBoundingBoxAscent }); return metrics; }; draw.textBaseline = 'middle'; const probe = createPreviewScreen({ kit: scoped, menu }, { model: probeModel, actions }); probe.reveal({ delay: 0 });
                try { for (const key of ['workout', 'results']) {
                  if (profile === 'mobile') { const tab = probe.parts.find(p => p.name === `preview-tab-${key}`); assert.ok(tab?.target); tab.show = tab.want = 1; tab.target.onSelect('ray'); }
                  const panel = probe.parts.find(p => p.name === `preview-${key}`), label = key === 'workout' ? 'Settings' : 'Scoreboard'; assert.ok(panel); measurements.length = 0; draw.textBaseline = 'middle'; const paint = painted(panel), heading = paint.text.find(t => t.value === label), measured = measurements.find(t => t.value === label); assert.ok(measured && measured.ascent === ascent && measured.font === `700 ${m.H2}px ${api.FONT}` && measured.baseline === 'alphabetic', `Preview/${profile}/${key}/ascent${ascent}: same exact H2 font/alphabetic Canvas measurement ${JSON.stringify(measured)}`); assert.ok(heading && heading.x === 24 && heading.y === Math.max(48, 24 + ascent) && heading.y - ascent >= 24 && heading.font === `700 ${m.H2}px ${api.FONT}`, `Preview/${profile}/${key}/ascent${ascent}: actual heading ink baseline ${JSON.stringify(heading)}`);
                  if (key === 'workout') { const detail = paint.text.find(t => t.value === 'ASCENT detail'); assert.ok(detail && detail.x === 24 && detail.y === 48 + m.TEXT_MIN + 10 && detail.size === m.TEXT_MIN, 'Title ascent never moves or shrinks the existing detail baseline'); }
                  const row = probe.parts.find(p => p.name === (key === 'workout' ? `preview-mode-${model.modes[0].id}` : 'preview-results-personal')); assert.ok(row?.target && (key !== 'workout' || row.scrollViewports?.length === 1) && Math.abs(row.y - row.h / 2 - (panel.y - panel.h / 2 + (key === 'workout' ? 98 : 80))) < .001, `Preview/${profile}/${key}/ascent${ascent}: first native row remains fixed INSIDE its own pane ${JSON.stringify(row && { x: row.x, y: row.y, w: row.w, h: row.h, panelTop: panel.y - panel.h / 2 })}`); const geometry = [panel.x, panel.y, panel.w, panel.h, row.x, row.y, row.w, row.h]; if (positions.has(key)) assert.deepEqual(geometry, positions.get(key)); else positions.set(key, geometry); const retained = probe.parts.slice(), targets = retained.map(p => p.target), start = uploads.length; probe.update(probeModel); assert.equal(uploads.length, start, 'Identical ascent-case host snapshot uploads ZERO'); assert.ok(retained.every((p, i) => probe.parts[i] === p && p.target === targets[i]));
                } } finally { probe.remove(); } assert.equal(updates.size, baseline);
              } } finally { nativeTextAscent = savedAscent; draw.measureText = measure; draw.textBaseline = savedBaseline; }
            }
            if (profile === 'mobile') {
              const shared = createPreviewScreen({ kit: scoped, menu }, { model: { ...model, initialSongId: model.playlist.songs[0].id }, actions });
              const part = name => shared.parts.find(p => p.name === name);
              try {
                shared.reveal({ delay: 0 });
                assert.ok(part('preview-song-editor'));
                const difficulty = part('preview-difficulty');
                assert.ok(difficulty.revealPanel === part('preview-workout'), 'The overlapping Playlist must not own Settings rows');
                for (const tab of ['playlist', 'results', 'workout']) {
                  const button = part(`preview-tab-${tab}`);
                  button.show = button.want = 1;
                  button.target.onSelect('ray');
                }
                assert.ok(!part('preview-workout').hidden && difficulty.alive && !difficulty.removing && scoped.items.has(difficulty));
                assert.ok(menu.hands.targets.includes(difficulty.target), 'Difficulty retains its input target after leaving Playlist');
              } finally { shared.remove(); }
            }
            const s = createPreviewScreen({ kit: scoped, menu }, { model, actions }); s.reveal({ delay: 0 }); const find = name => { const p = s.parts.find(p => p.name === name); assert.ok(p, `${profile}: ${name}`); return p; }, select = p => { assert.ok(p.target); p.show = p.want = 1; p.target.onSelect('ray'); }, settle = sample => { for (let i = 0; i < 8; i++) { now += 50; for (const fn of updates) if (!before.has(fn)) fn(); sample?.(); } }, narrow = key => { if (profile === 'mobile') select(find(`preview-tab-${key}`)); };
            const whole = p => {
               assert.ok(p.scrollViewports?.length === 1, 'Every mode/control is governed by its own native pane viewport; no promoted exemption');
               if (model.modes.some(c => p.name === `preview-mode-${c.id}`)) {
                 const settings = find('preview-workout');
                 assert.ok(p.w >= m.TARGET_MIN && p.h >= m.TARGET_MIN && p.x - p.w / 2 >= settings.x - settings.w / 2 + 24 - .01 && p.x + p.w / 2 <= settings.x + settings.w / 2 - 24 + .01, 'Every actual mode stays horizontally inside Settings');
                 assert.ok(p.scrollViewports[0] === find('preview-difficulty').scrollViewports[0], 'Modes share the actual Settings native crop');
               }
               return p.scrollViewports.some(v => p.x - p.w / 2 >= v.x - .01 && p.x + p.w / 2 <= v.x + v.w + .01 && p.y - p.h / 2 >= v.y - .01 && p.y + p.h / 2 <= v.y + v.h + .01);
             };
            const seek = name => { narrow('workout'); for (const part of s.parts) part.show = part.want; const list = 'preview-workout'; assert.equal(find(name).scrollViewports?.[0], find('preview-difficulty').scrollViewports[0], 'All Settings controls share native paging'); const current = find(name), up = s.parts.find(p => p.name === `${list}-up`); let steps = 0; while (up && !up.disabled) { assert.ok(steps++ < 80); select(up); settle(); } steps = 0; while (!whole(current)) { const down = find(`${list}-down`); assert.ok(!down.disabled && steps++ < 80); select(down); settle(); } return current; };
            const metadata = () => { for (const p of s.parts.filter(p => p.scrollViewports)) { const v = p.scrollViewports[0], rects = [], rect = draw.rect; draw.rect = (...args) => { rects.push(args); return rect.apply(draw, args); }; try { p.redraw(); } finally { draw.rect = rect; } const expected = [v.x - (p.x - p.w / 2), v.y - (p.y - p.h / 2), v.w, v.h]; assert.ok(rects.some(r => r.every((n, i) => Math.abs(n - expected[i]) < .001)), `${p.name}: exposed viewport is the real native clip rectangle`); } };
            // Approved25 design migration: mode detail is hover-only; internal workout key is unchanged.
            assert.ok(!s.parts.some(p => p.name === 'preview-mode-detail'), 'Settings has no visible mode-detail row'); assert.ok(painted(find('preview-workout')).text.some(t => t.value === 'Settings')); if (profile === 'mobile') assert.deepEqual(painted(find('preview-tab-workout')).text.map(t => t.value), ['Settings']);
            for (const choice of model.modes.slice(0, 2)) { const mode = seek(`preview-mode-${choice.id}`); for (const t of menu.hands.targets) t.hover = false; mode.show = mode.want = 1; mode.target.hover = mode.target.live = true; api.updateV2Common(scoped, .1); const tip = [...scoped.items].find(p => p.name === 'v2-tooltip'); assert.ok(tip); assert.equal(painted(tip).text.map(t => t.value).join(' '), choice.detail, 'Actual mode hover retains supplied detail'); mode.target.hover = false; api.updateV2Common(scoped, .1); } metadata();
            // wv8t: scorer-owned copy remains a separate final line, and updates live.
            {
              const hoverLines = p => {
                for (const t of menu.hands.targets) t.hover = false;
                p.show = p.want = 1; p.target.hover = p.target.live = true;
                api.updateV2Common(scoped, .1);
                const tip = [...scoped.items].find(q => q.name === 'v2-tooltip' && q.alive && !q.removing);
                const lines = painted(tip).text.map(t => t.value);
                p.target.hover = false; api.updateV2Common(scoped, .1);
                return lines;
              };
              for (const scoreLine of ['0.7× score', '1.08× score', '1.11× score', '0.95× score', '0.9× score', undefined]) {
                s.update({ ...model, modifiers: model.modifiers.map((c, i) => i ? c : { ...c, scoreLine }) });
                const lines = hoverLines(seek(`preview-mod-${model.modifiers[0].id}`));
                if (scoreLine) assert.equal(lines.at(-1), scoreLine, 'Supplied score copy occupies its own final line');
                else assert.ok(lines.every(line => !line.includes('× score')), 'Omitted score copy disappears');
              }
              const mode = model.modes[0], chosen = model.playlist.songs[0];
              const facts = { ...model, playlist: { ...model.playlist, songs: model.playlist.songs.map(c => c.id === chosen.id
                ? { ...c, modeScoreLines: { [mode.id]: '1.38× score' } } : c) } };
              s.update(facts);
              assert.ok(hoverLines(seek(`preview-mode-${mode.id}`)).every(line => !line.includes('× score')), 'No selected song means no mode factor');
              s.update({ ...facts, selectedSongId: chosen.id });
              assert.equal(hoverLines(seek(`preview-mode-${mode.id}`)).at(-1), '1.38× score', 'Selected-song mode ID supplies the final line');
              s.update({ ...model, selectedSongId: chosen.id });
              assert.ok(hoverLines(seek(`preview-mode-${mode.id}`)).every(line => !line.includes('× score')), 'Unknown selected metadata removes the line');
              s.update({ ...facts, selectedSongId: null });
              assert.ok(hoverLines(seek(`preview-mode-${mode.id}`)).every(line => !line.includes('× score')), 'Playlist board has no selected-song factor');
              s.update(model); narrow('workout');
            }
            {
              const theme = seek('preview-theme'); assert.ok(theme.locked && model.theme.enabled); actualBadge(theme, painted(theme), m);
              assert.deepEqual(painted(theme).text.map(t => t.value), ['Use Theme'], 'Theme name stays hover-only');
              assert.ok(theme.y > find(`preview-mod-${model.modifiers[0].id}`).y, 'Use Theme follows modifier rows');
              for (const reason of ['Host theme policy', 'Updated host policy', null]) {
                const held = s.parts.slice(), targets = held.map(p => p.target); s.update({ ...model, theme: { ...model.theme, reason } });
                assert.ok(held.every((p, i) => s.parts[i] === p && p.target === targets[i]), 'Reason-only update retains topology');
                for (const t of menu.hands.targets) t.hover = false; theme.show = theme.want = 1; theme.target.hover = theme.target.live = true;
                api.updateV2Common(scoped, .1); const tip = [...scoped.items].find(p => p.name === 'v2-tooltip');
                assert.equal(painted(tip).text.map(t => t.value).join(' '), `Use the theme for this playlist : ${model.theme.name}`, 'Approved theme hover overrides host reason');
                theme.target.hover = false; api.updateV2Common(scoped, .1);
              }
              s.update(model); narrow('workout');
            }
            narrow('results');
            const score = find('preview-results-board'), scoreInk = painted(score).text;
            const boardText = () => painted(find('preview-results-board')).text.map(t => t.value).filter(Boolean);
            assert.deepEqual(boardText(), ['Personal Best', model.progress.best.value, model.progress.best.detail]);
            const [heading, value, detail] = scoreInk;
            assert.deepEqual([heading.size, value.size, detail.size], [m.BODY, m.H1, m.TEXT_MIN]);
            assert.equal(value.color, api.palette.highlight); assert.equal(detail.color, api.palette.mutedText);
            assert.ok(heading.y < value.y && value.y < detail.y);
            assert.ok(scoreInk.every(t => t.x === score.w / 2 && t.width <= score.w && t.y <= score.h));
            for (const key of ['friends', 'global']) {
              select(find(`preview-results-${key}`)); assert.deepEqual(boardText(), [], 'Empty social boards have no sentence');
            }
            select(find('preview-results-personal'));
            narrow('workout');
            const stable = s.parts.slice(), targets = stable.map(p => p.target), redraws = new Set(); stable.forEach(p => { const fn = p.redraw; p.redraw = (...args) => { redraws.add(p.name); return fn(...args); }; });
            const retain = () => stable.forEach((p, i) => { assert.ok(s.parts[i] === p && p.target === targets[i], 'Stable measured topology retains native objects/targets'); });
            const publish = (next, expected) => { redraws.clear(); s.update(next); retain(); assert.deepEqual([...redraws].sort(), expected.slice().sort()); };
            let live = { ...model, mode: 'host:mode-a' }; publish(live, []); assert.ok(!s.parts.some(p => p.name === 'preview-mode-detail'));
            live = { ...live, modes: live.modes.map((c, i) => i ? c : { ...c, detail: 'Updated host detail' }) }; publish(live, ['preview-mode-host:mode-a']); { const mode = seek('preview-mode-host:mode-a'); for (const t of menu.hands.targets) t.hover = false; mode.show = mode.want = 1; mode.target.hover = mode.target.live = true; api.updateV2Common(scoped, .1); const tip = [...scoped.items].find(p => p.name === 'v2-tooltip'); assert.ok(tip); assert.equal(painted(tip).text.map(t => t.value).join(' '), 'Updated host detail'); mode.target.hover = false; api.updateV2Common(scoped, .1); retain(); }
            narrow('results');
            const board = find('preview-results-board'), boardParts = s.parts.slice(), boardTargets = boardParts.map(p => p.target);
            const retainBoard = () => assert.ok(boardParts.every((p, i) => s.parts[i] === p && p.target === boardTargets[i]), 'Scoreboard updates retain current native parts and targets');
            const boardRedraws = new Set(); boardParts.forEach(p => { const fn = p.redraw; p.redraw = (...args) => { boardRedraws.add(p.name); return fn(...args); }; });
            const publishScore = progress => {
              live = { ...live, progress };
              const start = uploads.length; s.update(live);
              retainBoard();
              assert.equal(uploads.length, start + 1, 'Only Scoreboard uploads on progress change');
              return painted(board).text.map(t => t.value).filter(Boolean);
            };
            const noScore = ['Personal Best', 'No results yet'];
            const emptyScore = [...noScore, 'Finish this playlist to score.'];
            // 1l3p: real native audience callbacks consume distinct supplied rankings, not host intents.
            const ranked = freezeHome({ ...model.progress,
              friends: [['Friend A', '41 000', false], ['You', '39 000', true]],
              global: [['World A', '91 000', false], ['You', '89 000', true]],
              audienceCopy: { friends: { label: 'Sign in', detail: 'See friends scores.' }, global: { label: 'Unavailable', detail: 'No global rankings.' } } });
            const refreshed = freezeHome({ ...ranked,
              best: { ...ranked.best, value: '99 999', detail: 'Updated best day' },
              friends: [['You', '42 000', true], ['Friend B', '40 000', false]],
              global: [['World B', '95 000', false], ['You', '92 000', true]] });
            const audienceText = (progress, key) => key === 'personal'
              ? ['Personal Best', progress.best.value, progress.best.detail]
              : progress[key].flatMap(([name, value], i) => [String(i + 1), name, value]);
            publishScore(ranked);
            for (const key of ['personal', 'friends', 'global']) {
              const beforeCalls = calls.length;
              boardRedraws.clear(); select(find(`preview-results-${key}`)); retainBoard();
              assert.deepEqual([...boardRedraws].sort(), ['preview-results-board', 'preview-results-friends', 'preview-results-global', 'preview-results-personal']);
              assert.equal(calls.length, beforeCalls, 'Audience selection is local presentation, not a host intent');
              assert.deepEqual(boardText(), audienceText(ranked, key), `${profile}/${key}: native tab displays its supplied audience`);
              if (key !== 'personal') {
                const ink = painted(board).text;
                ranked[key].forEach((row, i) => assert.ok(ink.slice(i * 3, i * 3 + 3).every(t => t.color === (row[2] ? api.palette.highlight : api.palette.text)), 'Only supplied self rows receive the highlight'));
              }
              boardRedraws.clear();
              assert.deepEqual(publishScore(refreshed), audienceText(refreshed, key), `${profile}/${key}: immutable progress replacement refreshes the selected audience`);
              assert.deepEqual([...boardRedraws], ['preview-results-board'], 'Progress replacement redraws only the retained Scoreboard');
              assert.deepEqual(publishScore(ranked), audienceText(ranked, key));
            }
            // The host owns board selection. Personal shows the Best date; social dates use hover.
            for (const guest of [false, true]) {
              const steps = [], extra = guest ? { signIn: () => steps.push('signIn') } : {};
              const global = Array.from({ length: 11 }, (_, i) => [`World${i}`, '98,750', false, 1, `Day ${i}`]);
              let next = freezeHome({ ...model, initialPanel: 'results', progress: { ...ranked, boardTitle: 'Girly Cupid', boardCanCycle: true,
                global, friends: [['Friend', '96,200', false, 1, 'Yesterday']] } });
              const preview = createPreviewScreen({ kit: scoped, menu }, { model: next, actions: {
                ...extra, onBoardStep: (...args) => steps.push(args), start: () => steps.push('start'), selectMode: () => steps.push('mode') } });
              const item = suffix => preview.parts.find(p => p.name === `preview-results${suffix}`);
              const ink = suffix => painted(item(suffix)).text.map(t => t.value).filter(Boolean);
              const tap = suffix => { const p = item(suffix); p.show = p.want = 1; p.target.onSelect('ray'); };
              const date = (key, expected) => {
                const p = item(`-date-${key}`);
                assert.equal(p.target.disabled, !expected);
                if (!expected) return;
                for (const t of menu.hands.targets) t.hover = false;
                p.show = p.want = 1; p.target.live = p.target.hover = true;
                api.updateV2Common(scoped, .1);
                const tip = [...scoped.items].find(q => q.name === 'v2-tooltip');
                assert.ok(!tip.hidden); assert.equal(painted(tip).text.map(t => t.value).join(' '), expected);
                p.target.onSelect('ray'); p.target.hover = false; api.updateV2Common(scoped, .1);
              };
              try {
                preview.reveal({ delay: 0 });
                assert.deepEqual(ink(''), ['Girly Cupid']);
                assert.deepEqual(ink('-board'), ['Personal Best', '98 765', 'Host best day']);
                assert.ok(!item('-date-best') && !item('-date-last')); date(0, null);
                tap('-friends'); date(0, guest ? null : 'Yesterday');
                assert.equal(ink('-board').includes('Friend'), !guest);
                tap('-global'); date(9, 'Day 9');
                assert.equal(ink('-board').length, 30); assert.ok(!item('-date-10'));
                assert.ok(item('-date-9').y + item('-date-9').h / 2 <= item('-board').y + item('-board').h / 2 + .01);
                for (const side of ['-left', '-right']) {
                  const p = item(side), tab = item('-global');
                  assert.ok(p.w >= m.TARGET_MIN && p.h >= m.TARGET_MIN && tab.y - tab.h / 2 - p.y - p.h / 2 >= m.TARGET_GAP - .01);
                  tap(side);
                }
                assert.deepEqual(steps, [[-1], [1]]); assert.deepEqual(ink(''), ['Girly Cupid']);
                next = freezeHome({ ...next, progress: { ...next.progress, boardTitle: 'Playlist', global: [['B', '200', false, 1]] } });
                preview.update(next); assert.deepEqual(ink(''), ['Playlist']); assert.deepEqual(ink('-board'), ['1', 'B', '200']); date(0, null);
                tap('-personal');
                const complete = { ...next, playlist: { ...next.playlist, completed: true }, progress: { ...next.progress, playlistBoard: true, best: null, last: null } };
                preview.update(complete); assert.ok(ink('-board').includes('Completed'));
                preview.update({ ...complete, progress: { ...complete.progress, playlistBoard: false } });
                assert.deepEqual(ink('-board'), noScore, 'A song named Playlist never inherits the playlist check');
                const ring = () => painted(item('-board')).shapes.find(s => s.op === 'stroke' && s.path[0]?.kind === 'arc')?.color;
                assert.equal(ring(), undefined);
                const loading = { label: 'Loading results…', detail: '' };
                const failure = { label: 'Results unavailable', detail: 'Try again later.' };
                for (const playlistBoard of [false, true]) {
                  const progress = { ...complete.progress, playlistBoard, completionState: 'completed' };
                  preview.update({ ...complete, progress: { ...progress, completionState: 'not-completed' } });
                  assert.deepEqual(ink('-board'), playlistBoard ? emptyScore : [...noScore, 'Finish this song to score.']);
                  assert.equal(ring(), api.palette.mutedText);
                  if (!playlistBoard) {
                    preview.update({ ...complete, playlist: { ...complete.playlist, completedOn: 'Playlist day' }, progress });
                    assert.deepEqual(ink('-board'), ['Personal Best', 'Completed']);
                  }
                  preview.update({ ...complete, progress });
                  assert.deepEqual(ink('-board'), ['Personal Best', 'Completed']);
                  assert.equal(ring(), api.palette.highlight);
                  for (const personal of [loading, failure]) {
                    preview.update({ ...complete, progress: { ...progress, audienceCopy: { personal } } });
                    assert.equal(ink('-board').join(' '), [personal.label, personal.detail].filter(Boolean).join(' '));
                    assert.equal(ring(), api.palette.highlight, 'Known completion survives a score read failure');
                  }
                  for (const completionState of ['not-completed', 'loading', 'failed']) {
                    preview.update({ ...complete, progress: { ...next.progress, playlistBoard, completionState, audienceCopy: { personal: failure } } });
                    assert.deepEqual(ink('-board'), ['Personal Best', '98 765', 'Host best day']);
                    assert.equal(ring(), completionState === 'not-completed' ? api.palette.mutedText : undefined);
                  }
                }
                for (const playlistBoard of [false, true]) {
                  for (const feverKept of [false, true]) {
                    preview.update({ ...complete, progress: { ...next.progress, playlistBoard, completionState: 'completed',
                      name: 'Sky', award: { grade: 'A+', accuracy: 97, feverKept }, completions: '4 completions' } });
                    assert.deepEqual(ink('-board'), ['A+', 'Personal Best', '98 765', 'Host best day', '4 completions']);
                  }
                }
                preview.update({ ...complete, progress: { ...complete.progress, friends: [], global: [], audienceCopy: { friends: loading, global: loading } } });
                for (const tab of ['-friends', '-global']) {
                  tap(tab); assert.equal(ink('-board').join(' '), loading.label); assert.equal(ring(), undefined);
                }
                tap('-global');
                preview.update({ ...next, busy: true }); tap('-right'); assert.deepEqual(steps, [[-1], [1]]);
                preview.update({ ...next, progress: { ...next.progress, boardTitle: 'Mr. Blue Sky', boardCanCycle: false } });
                assert.deepEqual(ink(''), ['Mr. Blue Sky']); assert.ok(!item('-left') && !item('-right'));
                assert.deepEqual(ink('-board'), ['1', 'B', '200']);
              } finally { preview.remove(); }
            }
            // Empty Guest audiences show distinct supplied copy, never the supplied Personal best.
            {
              let guestModel = freezeHome({ ...model, initialPanel: 'results', progress: { ...ranked, friends: [], global: [] } });
              const signIns = [], guest = createPreviewScreen({ kit: scoped, menu }, { model: guestModel, actions: { signIn: (...args) => signIns.push(args) } });
              const part = name => { const p = guest.parts.find(p => p.name === name); assert.ok(p); return p; };
              const tap = p => { for (const item of guest.parts) item.show = item.want; p.show = p.want = 1; assert.ok(p.target && !p.hidden && !p.disabled && !p.target.disabled); p.target.onSelect('ray'); };
              const text = () => painted(part('preview-results-board')).text.map(t => t.value).filter(Boolean).join(' ');
              try {
                guest.reveal({ delay: 0 });
                assert.equal(text(), audienceText(ranked, 'personal').join(' '));
                const held = guest.parts.slice(), targets = held.map(p => p.target), redrawn = new Set();
                held.forEach(p => { const fn = p.redraw; p.redraw = (...args) => { redrawn.add(p.name); return fn(...args); }; });
                for (const key of ['friends', 'global']) {
                  tap(part(`preview-results-${key}`));
                  assert.equal(signIns.length, 0, 'Guest audience tabs do not invoke sign-in');
                  const copy = ranked.audienceCopy[key];
                  assert.equal(text(), `${copy.label} ${copy.detail}`, `${profile}/${key}: Guest empty audience uses its own copy despite non-null Personal best`);
                  const audienceCopy = { ...ranked.audienceCopy, [key]: { label: `${copy.label} now`, detail: `${copy.detail} Updated.` } };
                  guestModel = freezeHome({ ...guestModel, progress: { ...guestModel.progress, audienceCopy } });
                  redrawn.clear(); const start = uploads.length; guest.update(guestModel);
                  assert.deepEqual([...redrawn], ['preview-results-board']); assert.equal(uploads.length, start + 1);
                  assert.ok(held.every((p, i) => guest.parts[i] === p && p.target === targets[i]), 'Guest copy replacement retains current parts and targets');
                  assert.equal(text(), `${audienceCopy[key].label} ${audienceCopy[key].detail}`, 'Immutable audienceCopy replacement refreshes the selected Guest fallback');
                  redrawn.clear(); const unchanged = uploads.length; guest.update(guestModel); assert.equal(uploads.length, unchanged); assert.equal(redrawn.size, 0);
                }
                const publicBoard = part('preview-results-board');
                assert.equal(publicBoard.target.disabled, true, 'Guest Global is not a sign-in target');
                const global = Array.from({ length: 11 }, (_, i) => [`Athlete${i}`, i < 2 ? '100,000' : `9${10 - i},000`, false, i < 2 ? 1 : i + 1]);
                guest.update(freezeHome({ ...guestModel, progress: { ...ranked, global } }));
                const publicInk = painted(publicBoard).text;
                assert.deepEqual(publicInk.map(t => t.value), global.slice(0, 10).flatMap(([name, points, , rank]) => [String(rank), name, points]), `${profile}: Guest sees top ten in supplied order with ties`);
                assert.ok(publicInk.every(t => t.size >= m.TEXT_MIN && t.color === api.palette.text));
                assert.ok(publicBoard.h >= 10 * m.TEXT_MIN, `${profile}: room for ten lines at the text floor`);
                assert.equal(publicBoard.target.disabled, true);
                for (const label of ['Loading', 'No scores', 'Unavailable']) {
                  const copy = { label, detail: 'Global scores' };
                  guest.update(freezeHome({ ...guestModel, progress: { ...ranked, global: [], audienceCopy: { global: copy } } }));
                  assert.equal(text(), `${label} ${copy.detail}`);
                }
                tap(part('preview-results-friends'));
                assert.equal(text(), '', 'Guest cannot see supplied Friends rows');
                assert.equal(signIns.length, 0);
                tap(part('preview-results-personal'));
                assert.equal(text(), audienceText(ranked, 'personal').join(' '), 'Guest audience copy never replaces the supplied Personal best');
                const board = part('preview-results-board'); tap(board); assert.deepEqual(signIns, [[board, 'ray']], 'Existing Guest board sign-in callback is preserved');
              } finally { guest.remove(); }
            }
            select(find('preview-results-personal'));
            assert.deepEqual(publishScore({ ...model.progress, best: { ...model.progress.best, value: '54 321' } }), ['Personal Best', '54 321', 'Host best day']);
            assert.deepEqual(publishScore({ ...model.progress, best: null, completionState: 'not-completed' }), emptyScore);
            assert.deepEqual(publishScore({ ...model.progress, best: null, completionState: 'failed' }), noScore);
            assert.deepEqual(publishScore({ ...model.progress, best: { ...model.progress.best, detail: null } }), ['Personal Best', '98 765']);
            let uploaded = uploads.length; const fade = boardParts.map(p => [p.disabled, p.fade]); s.update(live); assert.equal(uploads.length, uploaded); boardParts.forEach((p, i) => assert.deepEqual([p.disabled, p.fade], fade[i]));
            s.update({ ...model, mode: 'host:unknown-mode', progress: { kind: 'scores', last: null, best: null, completionState: 'not-completed' } }); assert.ok(!s.parts.some(p => p.name === 'preview-mode-detail')); assert.deepEqual(painted(board).text.map(t => t.value), emptyScore, 'Unknown mode and null cells invent no score');
            for (const progress of [{ label: 'Guest progress', detail: 'Sign in to view scores' }, { kind: 'copy', label: 'Not played yet', detail: 'Start a workout' }]) { s.update({ ...model, progress }); assert.deepEqual(painted(board).text.map(t => t.value), [progress.label, progress.detail]); }
            {
              const progress = { kind: 'copy', label: 'Not played yet', detail: 'Your last and best scores will appear here.' };
              s.update({ ...model, progress });
              const ink = painted(board).text, detail = ink.filter(t => t.size === m.TEXT_MIN);
              assert.equal(detail.map(t => t.value).join(' '), progress.detail, 'Personal empty detail paints every supplied word without truncation');
              assert.ok(ink.every(t => t.x - t.width / 2 >= 12 - .01 && t.x + t.width / 2 <= board.w - 12 + .01 && t.y - t.size >= 0 && t.y + t.size * .2 <= board.h), 'Wrapped empty Scoreboard copy stays inside the actual board at native font sizes');
            }
            narrow('workout');
            // Read all merged Settings ink through the real tween/window.
            const long = { ...model, modes: model.modes.map((c, i) => i === 1 ? { ...c, detail: 'Supplied movement description '.repeat(18) } : c), progress: { kind: 'scores', last: { label: 'Last', value: 'Host score', detail: 'Supplied last detail '.repeat(12) }, best: { label: 'Best', value: null, detail: 'Supplied best detail '.repeat(12) } } }; s.update(long);
            const walk = () => {
              // Long-row publication stages a freshly revealed owner at SHOW0; settle CURRENT visibility before input.
              s.reveal({ delay: 0 }); for (const part of s.parts) part.show = part.want;
              const up = find('preview-workout-up'); let steps = 0; while (!up.disabled) { assert.ok(steps++ < 80); select(up); settle(); }
              const rows = s.parts.filter(p => p.scrollViewports?.[0] === find('preview-difficulty').scrollViewports[0]), text = rows.flatMap(p => painted(p).text.map((t, i) => ({ p, t, key: `${p.id}/${i}` }))), seen = new Set(), v = rows[0].scrollViewports[0];
              const sample = () => { for (const { p, t, key } of text) { const y = p.y - p.h / 2 + t.y; if (y - t.size * .95 >= v.y - .5 && y + t.size * .2 <= v.y + v.h + .5) seen.add(key); } }; sample(); steps = 0;
              for (const arrow of [up, find('preview-workout-down')]) { assert.ok(arrow.w >= m.TARGET_MIN && arrow.h >= m.TARGET_MIN); assert.ok(arrow.y - arrow.h / 2 >= v.y + v.h + m.TARGET_GAP - .01 && arrow.y + arrow.h / 2 <= scoped.layout.centre.bottom - 24 + .01); }
              while (!find('preview-workout-down').disabled) { assert.ok(steps++ < 80); select(find('preview-workout-down')); const n = calls.length; for (const p of rows.filter(p => p.target)) { assert.ok(p.disabled); select(p); } assert.equal(calls.length, n); settle(sample); for (const p of rows.filter(p => p.target && !whole(p))) { const n = calls.length; assert.ok(p.disabled); select(p); assert.equal(calls.length, n); } }
              assert.equal(seen.size, text.length, 'Actual scroll/tween reaches every full supplied ink line of merged Settings rows; mode detail is hover-only'); metadata(); uploaded = uploads.length; const before = rows.map(p => [p.disabled, p.fade]); s.update(long); assert.equal(uploads.length, uploaded); rows.forEach((p, i) => assert.deepEqual([p.disabled, p.fade], before[i]));
            }; walk();
            for (const tab of ['workout', 'playlist']) { narrow(tab); metadata(); const children = s.parts.filter(p => p.name.startsWith(tab === 'workout' ? 'preview-mod-' : 'preview-song-parity:')); assert.equal(children.length, 10); assert.ok(children.every(p => p.scrollViewports?.length === 1)); } narrow('workout');
            s.update(model); const old = s.parts.slice(), oldTicks = updates.size, replacement = { ...model, theme: null }, add = scoped.add, reveal = scoped.reveal; let count = 0, allocated = [];
            scoped.add = spec => { if (++count === 5) throw new Error('Preview parity allocation sentinel'); const p = add(spec); allocated.push(p); return p; }; try { assert.throws(() => s.update(replacement), /Preview parity allocation sentinel/); } finally { scoped.add = add; } assert.ok(old.every((p, i) => s.parts[i] === p && p.alive && !p.removing)); assert.ok(allocated.every(p => !p.alive || p.removing)); assert.equal(updates.size, oldTicks);
            allocated = []; scoped.add = spec => { const p = add(spec); allocated.push(p); return p; }; scoped.reveal = () => { throw new Error('Preview parity reveal sentinel'); }; try { assert.throws(() => s.update(replacement), /Preview parity reveal sentinel/); } finally { scoped.add = add; scoped.reveal = reveal; } assert.ok(old.every((p, i) => s.parts[i] === p && p.alive && !p.removing)); assert.ok(allocated.every(p => !p.alive || p.removing)); assert.equal(updates.size, oldTicks);
            let staged = false, retired = 0; const remove = scoped.remove; scoped.reveal = (parts, options) => { assert.ok(old.every(p => p.alive && !p.removing)); staged = true; return reveal(parts, options); }; scoped.remove = p => { if (old.includes(p)) { assert.ok(staged); retired++; } return remove(p); }; try { s.update(replacement); } finally { scoped.reveal = reveal; scoped.remove = remove; } assert.ok(staged); assert.equal(retired, old.length); assert.equal(new Set(menu.hands.targets.map(t => t.name)).size, menu.hands.targets.length);
            const n = calls.length; for (const p of old.filter(p => p.target)) select(p); assert.equal(calls.length, n); const retiredParts = s.parts.slice(); s.remove(); s.remove(); assert.ok(retiredParts.every(p => p.removing || !p.alive)); assert.ok(chrome.alive && !chrome.removing); assert.equal(updates.size, baseline);
            // h1k/9xo/2m3: existing native tooltip/full-copy/scroll/fixed-header paths only.
            // Revealed edge reflows install SHOW0/want1 owners: tap settles CURRENT visibility only, never motion/guards.
            const premiumNotices = [];
            scoped.onPremiumNotice = message => premiumNotices.push(message);
            const edge = createPreviewScreen({ kit: scoped, menu }, { model: { ...previewModel, initialPanel: 'playlist' }, actions }); edge.reveal({ delay: 0 }); const get = name => { const p = edge.parts.find(p => p.name === name); assert.ok(p, `${profile}: ${name}`); return p; }, tap = p => { assert.ok(p.target); for (const part of edge.parts) part.show = part.want; p.show = p.want = 1; p.target.onSelect('ray'); }, wholeTarget = p => !p.hidden && !p.disabled && !p.target?.disabled && (!p.scrollViewports || p.scrollViewports.some(v => p.x - p.w / 2 >= v.x - .001 && p.x + p.w / 2 <= v.x + v.w + .001 && p.y - p.h / 2 >= v.y - .001 && p.y + p.h / 2 <= v.y + v.h + .001));
            const firstSong = get('preview-song-host-song'), songTop = firstSong.y, countCalls = calls.length;
            for (const unavailableSkippedCount of [3, 2, 0]) {
              edge.update({ ...previewModel, initialPanel: 'playlist', playlist: { ...previewModel.playlist, unavailableSkippedCount } });
              assert.ok(!edge.parts.some(p => p.name === 'preview-unavailable-count'), `${profile}: no skipped-song banner`);
              assert.equal(get('preview-song-host-song'), firstSong);
              assert.equal(firstSong.y, songTop, 'Skipped count reserves no space');
              assert.equal(calls.length, countCalls);
            }
            edge.update({ ...previewModel, initialPanel: 'playlist' });
            assert.equal(get('preview-song-host-song').y, songTop, 'Restoring the host model does not reintroduce banner space');
            const metadataSettings = get('preview-workout'), shortMetadataHeight = get('preview-song-host-song').h, metadataArtist = 'The Glass Kites '.repeat(4).trim(), metadataMapper = 'glassmapper '.repeat(4).trim();
            const metadataModel = artist => ({ ...previewModel, initialPanel: 'playlist', playlist: { ...previewModel.playlist, songs: [{ ...previewModel.playlist.songs[0], artist, length: '3:44', source: { kind: 'provider', label: 'BeatSaver', mapper: metadataMapper, logo: { width: 32, height: 32 } } }] } });
            const metadataRow = () => edge.parts.find(p => p.name === 'preview-song-host-song-copy') ?? get('preview-song-host-song');
            edge.update(metadataModel(metadataArtist)); const wrappedMetadata = metadataRow(), metadataInk = painted(wrappedMetadata).text;
            const songLevelLine = r => { const p = previewModel.settings, d = r.settings; return d && p && (d.difficulty !== p.difficulty || d.charts !== p.charts) ? ` ${['Auto', 'Easy', 'Medium', 'Hard', 'Expert', 'Expert+'][d.difficulty === 'auto' ? 0 : d.difficulty]} • ${d.charts === 'beatsaver' ? 'BeatSaver' : 'AeroBeat'}` : ''; };
            const expectedMetadata = artist => `${previewModel.playlist.songs[0].overridden ? '• ' : ''}${previewModel.playlist.songs[0].title} ${artist} ● 3:44 ${metadataMapper} BeatSaver${songLevelLine(previewModel.playlist.songs[0])}`; // cd1v7: provider under the chart author, then the song's own level when it differs
            assert.equal(metadataInk.map(t => t.value).join(' '), expectedMetadata(metadataArtist), `${profile}: full supplied title/artist/duration/provider/mapper paint without ellipsis`);
            const metadataSize = profile === 'vr' ? m.BODY : m.TEXT_MIN;
            assert.ok(wrappedMetadata.h > shortMetadataHeight && metadataInk.every(t => t.size === metadataSize && t.x + t.width <= wrappedMetadata.w - 16 + .5 && t.y + t.size * .2 <= wrappedMetadata.h + .5), 'Both measured metadata roles determine height and stay inside the native row at its existing font floor');
            assert.ok(metadataInk.find(t => t.value.includes('glassmapper')).x === metadataInk[0].x && metadataInk.find(t => t.value === 'BeatSaver').x === metadataInk[0].x + metadataSize + 8, 'cd1v7: chart author on its own line; the decoded provider logo reserves its full slot beside the provider name');
            const changedArtist = metadataArtist.replaceAll('Glass', 'Clear'); edge.update(metadataModel(changedArtist));
            assert.ok(metadataRow() === wrappedMetadata, 'Same-line-count metadata updates retain the native row');
            assert.equal(painted(metadataRow()).text.map(t => t.value).join(' '), expectedMetadata(changedArtist));
            const oldRedraw = wrappedMetadata.redraw; let outgoingPaints = 0;
            wrappedMetadata.redraw = (...args) => { outgoingPaints++; return oldRedraw(...args); };
            try { edge.update(metadataModel(metadataArtist.repeat(3))); } finally { wrappedMetadata.redraw = oldRedraw; }
            assert.equal(outgoingPaints, 0, 'Reflow must not draw new metadata into the shorter outgoing row');
            assert.ok(metadataRow().h > wrappedMetadata.h, 'Additional supplied metadata lines grow the native row and existing scrolling shape');
            assert.ok(get('preview-workout') === metadataSettings, 'Playlist-only reflow retains the original native Settings, including hidden phone Settings');
            const metadataParts = edge.parts.slice(), metadataPartState = metadataParts.map(p => [p.name, p.alive, !!p.removing]), metadataReveal = scoped.reveal;
            scoped.reveal = () => { throw new Error('metadata reflow reveal failed'); };
            try { assert.throws(() => edge.update(metadataModel(metadataArtist.repeat(5))), /metadata reflow reveal failed/); } finally { scoped.reveal = metadataReveal; }
            assert.ok(metadataParts.length === edge.parts.length && metadataParts.every(p => edge.parts.includes(p)), `${profile}: failed metadata reflow preserves every prior native identity`);
            assert.deepEqual(metadataParts.map(p => [p.name, p.alive, !!p.removing]), metadataPartState, 'Failed reflow preserves existing native lifecycle flags, including hidden Settings');
            assert.equal(calls.length, countCalls, 'Metadata display updates dispatch no host intent');
            edge.update({ ...previewModel, initialPanel: 'playlist' });
            const phoneGap = name => { if (profile === 'mobile') { const section = get('preview-tabs-bg'), body = get(name); assert.ok(Math.abs(body.y - body.h / 2 - (section.y + section.h / 2 + scoped.layout.gap + 2 * api.PANEL_FRAME_OUTSET)) < .001, 'Phone content starts after ACTUAL switcher bottom plus live gap and both frame outsets'); } }; phoneGap('preview-playlist'); const ordinaryPanel = get('preview-playlist'), ordinaryHeader = get('preview-playlist-header'), ordinaryCta = get('preview-workout-cta'), ordinaryRow = get('preview-song-host-song'), ordinaryFits = ordinaryPanel.y - ordinaryPanel.h / 2 + 24 + ordinaryHeader.h + m.TARGET_GAP + ordinaryCta.h + m.TARGET_GAP + get('preview-bookmark').h + m.TARGET_GAP + ordinaryRow.h <= ordinaryPanel.y + ordinaryPanel.h / 2 - 24 - m.TARGET_MIN - m.TARGET_GAP; for (const p of [ordinaryHeader, get('preview-bookmark'), ordinaryCta]) assert.equal(!!p.scrollViewports, !ordinaryFits, `35/${profile}: measured fitting header/own-row Workout/Bookmark remain fixed; oversized content scrolls`); const seekEdge = (name, list) => { const p = get(name); let steps = 0; while (!wholeTarget(p)) { const v = p.scrollViewports[0], direction = p.y - p.h / 2 < v.y ? 'up' : 'down', arrow = get(`${list}-${direction}`); assert.ok(!arrow.disabled && steps++ < 160, `${profile}/${name}: native paging reaches target`); tap(arrow); settle(); } return p; }; tap(seekEdge('preview-song-host-song', 'preview-songs')); assert.ok(get('preview-song-editor-header').scrollViewports, 'Approved35 editor heading uses the native scroll viewport'); phoneGap('preview-song-editor');
            const title = 'HostPlaylist' + 'W'.repeat(900), songTitle = 'HostSong' + 'Q'.repeat(900), reason = 'HostTooltip' + 'Z'.repeat(110), song = { ...previewModel.playlist.songs[0], id: 'whole:song', title: songTitle }, full = freezeHome({ ...previewModel, initialPanel: 'playlist', modifiers: [{ ...previewModel.modifiers[0], reason }], playlist: { ...previewModel.playlist, name: title, songs: [song] } }); edge.update(full); if (profile === 'mobile') { assert.ok(!get('preview-workout').hidden, '35 removed selected song restores mobile Settings before navigation'); tap(get('preview-tab-playlist')); }
            const titleInk = (p, expected) => { const out = []; let supplied = ''; for (const t of painted(p).text) { out.push(t); supplied += t.value; if (supplied.length >= expected.length) break; } assert.equal(supplied, expected, `${p.name}: every supplied title character without ellipsis`); assert.ok(out.length > 2 && out.every(t => t.size === (p.name.endsWith('-header') ? m.TEXT_MIN : metadataSize) && t.x >= 0 && t.x + t.width <= p.w + .001), 'Full copy wraps at the live floor, never below or outside native width'); return out; };
            const walkCopy = (name, copies, targets = [], centres = []) => {
              for (const p of edge.parts) p.show = p.want = 1;
              // The previous song selection may have scrolled this retained list.
              const up = get(`${name}-up`); let rewind = 0;
              while (!up.disabled) { assert.ok(rewind++ < 160); tap(up); settle(); }
              const rows = copies.flatMap(([p, text]) => titleInk(p, text).map(t => ({ p, t }))), seen = new Set(), reached = new Set(), centred = new Set(); const sample = () => { rows.forEach(({ p, t }, i) => { const v = p.scrollViewports[0], top = p.y - p.h / 2 + t.y - t.size * .95, bottom = p.y - p.h / 2 + t.y + t.size * .2; if (top >= v.y - .001 && bottom <= v.y + v.h + .001) seen.add(i); }); for (const p of targets) if (wholeTarget(p)) { reached.add(p); const v = p.scrollViewports[0]; if (Math.abs(p.y - (v.y + v.h / 2)) < .001) centred.add(p); } }; sample(); let steps = 0; while (true) { const down = edge.parts.find(p => p.name === `${name}-down`); if (!down || down.disabled) break; assert.ok(steps++ < 160); tap(down); for (const p of targets) { assert.ok(p.disabled && p.target.disabled); const n = calls.length; tap(p); assert.equal(calls.length, n); } settle(sample); sample(); } assert.equal(seen.size, rows.length, 'Every full-ink title line is actually reachable through native paging'); for (const p of targets) assert.ok(reached.has(p), `${p.name}: whole native target reached at rest`); for (const p of centres) assert.ok(centred.has(p), `${p.name}: exact native centre stop reached at rest`); };
            const header = get('preview-playlist-header'), copy = get('preview-song-whole:song-copy'), songTarget = get('preview-song-whole:song'), cta = get('preview-workout-cta'), bookmark = get('preview-bookmark'); assert.ok(header.scrollViewports && copy.scrollViewports && !copy.target); walkCopy('preview-songs', [[header, title], [copy, songTitle]], [cta, bookmark, songTarget], [songTarget]);
            let steps = 0; while (!wholeTarget(songTarget)) { const up = get('preview-songs-up'); assert.ok(!up.disabled && steps++ < 160); tap(up); settle(); } tap(songTarget); const editor = get('preview-song-editor-header'); phoneGap('preview-song-editor'); assert.ok(editor.scrollViewports); walkCopy('preview-editor', [[editor, songTitle]], [get('preview-song-play'), get('preview-song-skip'), get('preview-song-difficulty')]);
            const retained = edge.parts.slice(), start = uploads.length; edge.update(full); assert.ok(retained.every((p, i) => edge.parts[i] === p)); assert.equal(uploads.length, start, 'Identical oversized native copy retains targets and zero uploads'); tap(get('preview-song-close'));
            const modifier = get('preview-mod-host-modifier'); if (modifier.scrollViewports) { let steps = 0; while (!wholeTarget(modifier)) { const down = get('preview-workout-down'); assert.ok(!down.disabled && steps++ < 160); tap(down); settle(); } } for (const t of menu.hands.targets) t.hover = false; modifier.show = modifier.want = 1; modifier.target.hover = modifier.target.live = true; api.updateV2Common(scoped, .1); const tooltip = [...scoped.items].find(p => p.name === 'v2-tooltip'), tooltipInk = painted(tooltip).text; assert.ok(!tooltip.hidden && tooltipInk.length > 2); assert.equal(tooltipInk.map(t => t.value).join(''), reason); assert.ok(tooltipInk.every(t => t.size === (m.id === 'vr' ? m.BODY : m.TEXT_MIN) && t.width <= tooltip.w - 48 + .001)); modifier.target.hover = false; api.updateV2Common(scoped, .1); assert.ok(tooltip.hidden);
            // Approved33: One-handed detail is ignored; real generic label height still stages atomically.
            { const observed = 'Choose Left, Right or both hands', id = model.modifiers[8].id, name = `preview-mod-${id}`; let modifierFacts = freezeHome({ ...model, initialPanel: 'workout', modifiers: model.modifiers.map((c, i) => i === 8 ? { ...c, kind: 'one-handed', hand: 'off', label: 'One-handed', detail: observed } : i < 8 ? { ...c, kind: undefined, label: 'Seated' } : c) }), attempted = modifierFacts;
              try {
                edge.update(modifierFacts); if (profile === 'mobile') tap(get('preview-tab-workout')); let p = get(name), steps = 0, up = edge.parts.find(p => p.name === 'preview-workout-up'); while (up && !up.disabled) { assert.ok(steps++ < 160); tap(up); settle(); }
                if (profile === 'desktop') {
                  const peek = edge.parts.find(row => {
                    if (!row.name.startsWith('preview-mod-') || !row.target || row.hidden) return false;
                    const v = row.scrollViewports[0], bottom = v.y + v.h;
                    return row.y - row.h / 2 < bottom && row.y + row.h / 2 > bottom;
                  });
                  assert.ok(peek?.disabled && peek.target.disabled, 'Partial modifier is visible but not selectable');
                  const gradient = draw.createLinearGradient; let fades = 0;
                  draw.createLinearGradient = (...args) => { fades++; return gradient.apply(draw, args); };
                  try { peek.redraw(); } finally { draw.createLinearGradient = gradient; }
                  assert.ok(fades > 0, 'Partial modifier uses native viewport fade');
                }
                steps = 0; while (!wholeTarget(p)) { const down = get('preview-workout-down'); assert.ok(!down.disabled && steps++ < 160); tap(down); settle(); } assert.ok(steps > 0, 'Observed later modifier is reached through actual native paging AT REST');
                // The single cycling hand row shows its current value, with no subtext height.
                const paintedPart = edge.parts.find(q => q.name === `${name}-copy`) ?? p, art = painted(paintedPart), base = paintedPart.h, states = art.text.filter(t => ['Off', 'Left', 'Right'].includes(t.value)); assert.equal(art.text.filter(t => t.font.startsWith('400 ')).length, 0, 'One-handed has no visible detail'); assert.ok(!art.text.some(t => t.value.includes(observed))); assert.ok(p.w >= m.TARGET_MIN && p.h >= m.TARGET_MIN); assert.deepEqual(states.map(t => t.value), ['Off'], 'Single cycling row paints only its supplied current value'); assert.ok(states.every(t => t.size === m.TEXT_MIN && t.y + t.size * .2 <= paintedPart.h));
                let old = edge.parts.slice(), targets = old.map(p => p.target), start = uploads.length; edge.update(freezeHome({ ...modifierFacts, modifiers: modifierFacts.modifiers.map(c => ({ ...c })) })); assert.equal(uploads.length, start, 'Identical complete modifier snapshot uploads ZERO'); assert.ok(old.every((p, i) => edge.parts[i] === p && p.target === targets[i])); const before = JSON.stringify(modifierFacts), n = calls.length; start = uploads.length; tap(p); assert.equal(calls.length, n + 1); assert.deepEqual(calls.at(-1), ['setOneHanded', id, 'left', p, 'ray']); assert.equal(uploads.length, start, 'Actual modifier intent never optimistically repaints'); assert.equal(JSON.stringify(modifierFacts), before);
                const sameHeight = freezeHome({ ...modifierFacts, modifiers: modifierFacts.modifiers.map(c => c.id === id ? { ...c, detail: observed.repeat(80) } : c) }), textures = old.map(p => p.tex), geometry = old.map(p => [p.x, p.y, p.w, p.h]); attempted = sameHeight; start = uploads.length; edge.update(sameHeight); assert.ok(old.every((p, i) => edge.parts[i] === p && p.target === targets[i])); assert.deepEqual(old.map(p => [p.x, p.y, p.w, p.h]), geometry, 'Removed detail cannot reserve height or reflow'); assert.ok(old.every((p, i) => p.tex === textures[i])); assert.equal(uploads.length, start, 'Ignored detail changes upload ZERO'); modifierFacts = sameHeight;
                const font = draw.font; draw.font = `400 ${m.TEXT_MIN}px ${api.FONT}`; const advance = draw.measureText('W').width; draw.font = font; const expanded = freezeHome({ ...modifierFacts, modifiers: modifierFacts.modifiers.map(c => c.id === id ? { ...c, kind: undefined, label: 'Generic modifier ' + 'W'.repeat(Math.ceil((p.w - 40) / advance) * 5) } : c) }), positions = old.map(p => [p.x, p.y, p.disabled, p.hidden]), ticks = updates.size, add = scoped.add, reveal = scoped.reveal; attempted = expanded;
                for (const failure of ['allocation', 'reveal']) { let count = 0, allocated = []; scoped.add = spec => { if (failure === 'allocation' && ++count === 5) throw new Error('Modifier allocation sentinel'); const q = add(spec); allocated.push(q); return q; }; scoped.reveal = failure === 'reveal' ? () => { throw new Error('Modifier reveal sentinel'); } : reveal; try { assert.throws(() => edge.update(expanded), /Modifier (allocation|reveal) sentinel/); } finally { scoped.add = add; scoped.reveal = reveal; } assert.ok(old.every((p, i) => edge.parts[i] === p && p.target === targets[i] && p.alive && !p.removing && p.x === positions[i][0] && p.y === positions[i][1] && p.disabled === positions[i][2] && p.hidden === positions[i][3])); assert.ok(allocated.every(p => !p.alive || p.removing)); assert.equal(updates.size, ticks); const n = calls.length; for (const q of allocated.filter(p => p.target)) tap(q); assert.equal(calls.length, n); start = uploads.length; edge.update(modifierFacts); assert.equal(uploads.length, start); }
                const remove = scoped.remove; let staged = false, retired = 0; scoped.reveal = (parts, options) => { assert.ok(old.every(p => p.alive && !p.removing)); staged = true; return reveal(parts, options); }; scoped.remove = q => { if (old.includes(q)) { assert.ok(staged, 'Expanded modifier reveal BEFORE old retirement'); retired++; } return remove(q); }; try { edge.update(expanded); } finally { scoped.reveal = reveal; scoped.remove = remove; } assert.ok(staged && retired === old.length); assert.ok(old.every(p => !edge.parts.includes(p))); const count = calls.length; for (const q of old.filter(p => p.target)) tap(q); assert.equal(calls.length, count, 'Old modifier/body native callbacks stay stale after height change'); modifierFacts = expanded; p = get(name); const expandedPart = edge.parts.find(q => q.name === `${name}-copy`) ?? p; assert.equal(expandedPart.h, base); const fullInk = painted(expandedPart).text; assert.equal(fullInk.length, 1); assert.ok(fullInk[0].value.startsWith('Generic') && fullInk[0].align === 'center' && fullInk[0].size === m.TEXT_MIN && fullInk[0].width <= expandedPart.w - 18 + .001, 'Compact title stays within the cell without duplicate or smaller ink'); old = edge.parts.slice(); targets = old.map(p => p.target); start = uploads.length; edge.update(expanded); assert.equal(uploads.length, start); assert.ok(old.every((p, i) => edge.parts[i] === p && p.target === targets[i]));
              } catch (error) { console.error('Modifier21 FIRST native failure', JSON.stringify({ profile, model: modifierFacts, attempted, parts: edge.parts.filter(p => p.name.startsWith('preview-mod')).map(p => ({ name: p.name, rect: [p.x - p.w / 2, p.y - p.h / 2, p.w, p.h], viewport: p.scrollViewports, hidden: p.hidden, disabled: p.disabled, show: p.show, want: p.want, targetDisabled: p.target?.disabled })) })); throw error; }
            }
            // 25: explicit semantics with opaque IDs; controlled facts, not inferred toggles.
            {
              const choices = [ ['one-handed', 'opaque:choice/A?', 'One-handed', 'Two Handed (default)'], ['lane-changes', 'opaque:choice/B?', 'Lane Changes', 'Only the center lane appears in front of you'], ['no-bombs', 'opaque:choice/C?', 'No Bombs', 'No bombs to avoid in your workout'], ['obstacles', 'opaque:choice/D?', 'No Obstacles', 'Removes dodge obstacles to make an easier workout'], ['knee-strikes', 'opaque:choice/E?', 'Knee Strikes', 'Reach up to grab the rings, then SMASH your knee on the incoming strike target'], ['playback-speed', 'opaque:choice/F?', 'Playback Speed', 'Change the song speed for an extra fast or slower workout'], [undefined, 'playback-speed', 'Opaque ordinary row', 'Host generic hover'], [undefined, 'opaque:seated/G?', 'Seated', 'Adjusts the workout for playing in a seated position'], ['video', 'video', 'Video', 'Show videos during your workout'] ];
              let valueFacts = freezeHome({ ...model, initialPanel: 'workout', modifiers: choices.map(([kind, id]) => ({ id, kind, label: id === 'opaque:seated/G?' ? 'Seated Mode' : kind ? 'HOST ignored title' : 'Opaque ordinary row', selected: true, disabled: false, locked: false, detail: kind === 'one-handed' ? 'Host hand detail' : 'MUST NOT PAINT SUBTEXT', reason: 'Host generic hover', hand: 'off', lane: 'off', options: ['off', '90', '360'].map(value => ({ value, disabled: false })), rate: 1 })) });
              try {
                edge.update(valueFacts); if (profile === 'mobile') tap(get('preview-tab-workout'));
                for (const [kind, id, title, tip] of choices) {
                  let steps = 0, up = edge.parts.find(p => p.name === 'preview-workout-up'); while (up && !up.disabled) { assert.ok(steps++ < 160); tap(up); settle(); } const p = get(`preview-mod-${id}`); steps = 0; while (!wholeTarget(p)) { const down = get('preview-workout-down'); assert.ok(!down.disabled && steps++ < 160); tap(down); settle(); }
                  const art = edge.parts.find(q => q.name === `${p.name}-copy`) ?? p, painting = painted(art), text = painting.text;
                  const controlX = art.w / 2;
                  if (['one-handed', 'lane-changes', 'playback-speed'].includes(kind)) {
                    const value = text.find(t => ['Off', '1×'].includes(t.value)); assert.ok(value); assert.equal(value.x, controlX, 'Every value uses permanent toggle-column center'); assert.equal(value.align, 'center');
                  } else {
                    const knob = painting.shapes.find(s => s.op === 'fill' && s.color === '#fff' && s.path[0]?.r === 12);
                    assert.ok(knob); assert.equal(knob.path[0].p[0], controlX + 12, 'Boolean ON knob shares centered compact control column');
                  }
                  assert.ok(text.map(t => t.value).join(' ').includes(title), `${profile}/${kind}: exact approved title`); assert.ok(p.w >= m.TARGET_MIN && p.h >= m.TARGET_MIN); assert.equal(text.filter(t => t.font.startsWith('400 ')).map(t => t.value).join(' '), '', 'No modifier has visible subtext');
                  for (const t of menu.hands.targets) t.hover = false; p.show = p.want = 1; p.target.hover = p.target.live = true; api.updateV2Common(scoped, .1); const hover = [...scoped.items].find(q => q.name === 'v2-tooltip' && q.alive && !q.removing); assert.ok(hover && !hover.hidden); assert.equal(painted(hover).text.map(t => t.value).join(' '), tip); p.target.hover = false; api.updateV2Common(scoped, .1);
                  if (kind === 'lane-changes') {
                    // xqm.31: source regression for the callback captured at registration,
                    // not actual browser/runtime proof or the returned record's mutable method.
                    const retained = edge.parts.slice(), nativeTarget = p.target, registeredSelect = registeredSelections.get(nativeTarget);
                    assert.equal(typeof registeredSelect, 'function');
                    for (const locked of [false, true]) for (const restriction of ['row', 'next-disabled', 'next-missing']) {
                      const disabledFacts = freezeHome({ ...valueFacts, modifiers: valueFacts.modifiers.map(c => c.id === id ? { ...c, disabled: restriction === 'row', locked, options: restriction === 'next-missing' ? c.options.filter(o => o.value !== '90') : c.options.map(o => ({ ...o, disabled: restriction === 'next-disabled' && o.value === '90' })) } : c) });
                      edge.update(disabledFacts);
                      assert.ok(retained.every((q, i) => edge.parts[i] === q) && p.target === nativeTarget, 'Disabled lane publication retains native parts and target');
                      assert.ok(p.greyed && p.baseFade === .5 && !p.disabled && !p.target.disabled, `${profile}/${kind}: disabled selection keeps a greyed native hover target`);
                      for (const t of menu.hands.targets) t.hover = false;
                      p.target.hover = p.target.live = true; api.updateV2Common(scoped, .1);
                      const hover = [...scoped.items].find(q => q.name === 'v2-tooltip' && q.alive && !q.removing);
                      assert.ok(hover && !hover.hidden); assert.equal(painted(hover).text.map(t => t.value).join(' '), tip, 'Disabled lane retains exact approved VR Only hover');
                      p.flash = 0; // Isolate each disabled press from prior enabled selection feedback.
                      const n = calls.length, uploaded = uploads.length, flash = p.flash, snapshot = JSON.stringify(disabledFacts);
                      const premium = premiumNotices.length;
                      const scale = p.inner.getLocalScale().clone(), returnedSelect = nativeTarget.onSelect, tracking = menu.hands.tracking, xr = menu.xr.active;
                      nativeTarget.onSelect = () => assert.fail('Focused lane dispatch must not read the returned target method');
                      try {
                        // Make dwell exercise the native webcam scale path if the guard regresses.
                        menu.hands.tracking = true; menu.xr.active = false;
                        for (const input of ['click', 'ray', 'dwell']) {
                          registeredSelect(input);
                          assert.deepEqual(p.inner.getLocalScale(), scale, 'Disabled lane cannot acquire native selection scale');
                          assert.equal(p.flash, flash, 'Each disabled origin leaves native flash unchanged');
                        }
                      } finally { nativeTarget.onSelect = returnedSelect; menu.hands.tracking = tracking; menu.xr.active = xr; }
                      assert.equal(calls.length, n, 'Disabled lane cannot dispatch any captured native selection origin');
                      assert.equal(uploads.length, uploaded, 'Disabled lane selection paints nothing optimistically');
                      assert.equal(p.flash, flash, 'Disabled lane does not acquire native selection flash');
                      assert.equal(premiumNotices.length, premium, 'Disabled locked lane cannot open Premium');
                      assert.equal(JSON.stringify(disabledFacts), snapshot);
                      p.target.hover = false; api.updateV2Common(scoped, .1); assert.ok(hover.hidden);
                      edge.update(valueFacts);
                      assert.equal(p.selectionDisabled, false, 'Re-enabled lane clears the native selection guard');
                      const enabledCalls = calls.length; registeredSelect('ray');
                      assert.equal(calls.length, enabledCalls + 1, 'Re-enabled lane uses the same captured native callback');
                      assert.equal(calls.at(-1)?.[0], 'setLane'); assert.deepEqual(calls.at(-1), ['setLane', id, '90', p, 'ray']);
                      assert.equal(p.flash, 1, 'Re-enabled lane retains normal native selection feedback');
                    }
                  }
                  const n = calls.length, start = uploads.length, before = JSON.stringify(valueFacts); tap(p); assert.deepEqual(calls.at(-1), kind === 'one-handed' ? ['setOneHanded', id, 'left', p, 'ray'] : kind === 'lane-changes' ? ['setLane', id, '90', p, 'ray'] : kind === 'playback-speed' ? ['setPlaybackRate', id, 1.25, p, 'ray'] : ['selectModifier', id, p, 'ray']); assert.equal(calls.length, n + 1); assert.equal(uploads.length, start, 'Value intent has no optimistic upload'); assert.equal(JSON.stringify(valueFacts), before);
                }
                for (const [field, key, id, values, tips] of [['hand', 'setOneHanded', choices[0][1], ['off', 'left', 'right'], ['Two Handed (default)', 'Left Handed Mode', 'Right Handed Mode']], ['lane', 'setLane', choices[1][1], ['off', '90', '360'], ['Only the center lane appears in front of you', 'VR Only: An enhanced workout where notes appear to your sides', 'VR Only: An immersive workout where notes appear around you']], ['rate', 'setPlaybackRate', choices[5][1], [1, 1.25, .75], null]]) {
                  let steps = 0, up = edge.parts.find(p => p.name === 'preview-workout-up'); while (up && !up.disabled) { assert.ok(steps++ < 160); tap(up); settle(); } let p = get(`preview-mod-${id}`); steps = 0; while (!wholeTarget(p)) { const down = get('preview-workout-down'); assert.ok(!down.disabled && steps++ < 160); tap(down); settle(); }
                  for (let i = 0; i < values.length; i++) {
                    const old = edge.parts.slice(), targets = old.map(q => q.target); valueFacts = freezeHome({ ...valueFacts, modifiers: valueFacts.modifiers.map(c => c.id === id ? { ...c, [field]: values[i], locked: field === 'lane' && values[i] === '360' } : c) }); edge.update(valueFacts); assert.ok(old.every((q, j) => edge.parts[j] === q && q.target === targets[j]), 'Current-value publication retains every native target'); const art = edge.parts.find(q => q.name === `${p.name}-copy`) ?? p, text = painted(art).text;
                    const currentValue = text.find(t => field === 'rate' ? t.value.endsWith('×') : (field === 'hand' ? ['Off', 'Left', 'Right'] : ['Off', '90°', '360°']).includes(t.value));
                    assert.ok(currentValue); assert.equal(currentValue.align, 'center'); assert.equal(currentValue.x, art.w / 2, 'All current values, including locked360, retain permanent control center');
                    if (field === 'hand' || field === 'lane') { const labels = field === 'hand' ? ['Off', 'Left', 'Right'] : ['Off', '90°', '360°'], states = text.filter(t => labels.includes(t.value)); assert.deepEqual(states.map(t => t.value), [labels[i]], 'One cycling row paints only the current host value'); for (const t of menu.hands.targets) t.hover = false; p.show = p.want = 1; p.target.hover = p.target.live = true; api.updateV2Common(scoped, .1); const hover = [...scoped.items].find(q => q.name === 'v2-tooltip' && q.alive && !q.removing); assert.ok(hover && !hover.hidden); assert.equal(painted(hover).text.map(t => t.value).join(' '), tips[i]); p.target.hover = false; api.updateV2Common(scoped, .1); } else assert.deepEqual(text.filter(t => t.value.endsWith('×')).map(t => t.value), [`${values[i]}×`]);
                    let start = uploads.length; edge.update(freezeHome({ ...valueFacts, modifiers: valueFacts.modifiers.map(c => ({ ...c })) })); assert.equal(uploads.length, start, 'Identical value snapshot uploads ZERO'); const n = calls.length, before = JSON.stringify(valueFacts); start = uploads.length; tap(p); assert.deepEqual(calls.at(-1), [key, id, values[(i + 1) % values.length], p, 'ray']); assert.equal(calls.length, n + 1); assert.equal(uploads.length, start); assert.equal(JSON.stringify(valueFacts), before);
                    for (const [flag, value] of [['show', .95], ['want', 0], ['hidden', true], ['disabled', true], ['removing', true], ['alive', false]]) { const previous = p[flag], n = calls.length; p[flag] = value; p.target.onSelect('ray'); p[flag] = previous; assert.equal(calls.length, n, 'Native value intent guard'); } const disabled = p.target.disabled, nGuard = calls.length; p.target.disabled = true; p.target.onSelect('ray'); p.target.disabled = disabled; assert.equal(calls.length, nGuard);
                  }
                  const known = valueFacts;
                  for (const unknown of [null, undefined, 'invalid']) { const facts = freezeHome({ ...known, modifiers: known.modifiers.map(c => { if (c.id !== id) return c; const next = { ...c, selected: true }; if (unknown === undefined) delete next[field]; else next[field] = unknown; return next; }) }); edge.update(facts); assert.ok(field === 'lane' ? p.selectionDisabled : p.disabled && p.target.disabled); const n = calls.length; p.flash = 0; const scale = p.inner.getLocalScale().clone(); registeredSelections.get(p.target)('ray'); assert.equal(calls.length, n, 'Unknown value never falls back to selected or generic callback'); assert.equal(p.flash, 0); assert.deepEqual(p.inner.getLocalScale(), scale); const art = edge.parts.find(q => q.name === `${p.name}-copy`) ?? p, text = painted(art).text; if (field === 'hand' || field === 'lane') assert.ok(!text.some(t => ['Off', 'Left', 'Right', '90°', '360°'].includes(t.value))); else assert.ok(!text.some(t => t.value.endsWith('×'))); }
                  edge.update(known); const callback = actions[key]; actions[key] = undefined; try { edge.update(known); assert.ok(p.disabled && p.target.disabled); const n = calls.length; tap(p); assert.equal(calls.length, n, 'Missing named value callback cannot route through selectModifier'); } finally { actions[key] = callback; edge.update(known); }
                  for (const patch of [{ busy: true }, { modifiers: known.modifiers.map(c => c.id === id ? { ...c, disabled: true } : c) }]) { edge.update(freezeHome({ ...known, ...patch })); assert.ok(field === 'lane' && !patch.busy ? p.selectionDisabled : p.disabled && p.target.disabled); const n = calls.length; tap(p); assert.equal(calls.length, n); } edge.update(known);
                  edge.update(freezeHome({ ...known, modifiers: known.modifiers.map(c => c.id === id ? { ...c, locked: true } : c) })); if (field === 'lane') { assert.equal(p.locked, false, 'Lane crown is display-only; supplied successor options own authorization'); const n = calls.length, premium = premiumNotices.length; registeredSelections.get(p.target)('ray'); assert.equal(calls.length, n + 1); assert.equal(calls.at(-1)?.[0], 'setLane'); assert.deepEqual(calls.at(-1).slice(0, 3), ['setLane', id, 'off'], 'Locked 360 cycles to enabled Off'); assert.equal(premiumNotices.length, premium); } else {
                    assert.ok(p.locked);
                    const n = calls.length, tip = [...scoped.items].find(q => q.name === 'v2-tooltip');
                    p.target.hover = p.target.live = true; api.updateV2Common(scoped, .1);
                    assert.ok(!tip.hidden);
                    const previous = premiumNotices.length;
                    tap(p); assert.equal(calls.length, n, 'Locked value row cannot dispatch a protected value intent');
                    assert.equal(premiumNotices.length, previous + 1);
                    assert.equal(premiumNotices.at(-1), 'Part of AeroBeat Premium');
                    api.updateV2Common(scoped, .01);
                    assert.ok(!tip.hidden, 'Premium notice leaves the hover description alone');
                    p.target.hover = false; api.updateV2Common(scoped, .1);
                  } edge.update(known);
                  const before = edge.parts.slice(), textures = before.map(q => q.tex), alternate = field === 'hand' || field === 'lane' ? 'off' : 1; valueFacts = freezeHome({ ...known, modifiers: known.modifiers.map(c => c.id === id ? { ...c, [field]: alternate } : c) }); edge.update(valueFacts); assert.ok(before.every((q, i) => edge.parts[i] === q)); assert.deepEqual(before.filter((q, i) => q.tex !== textures[i]).map(q => q.name), [(edge.parts.find(q => q.name === `${p.name}-copy`) ?? p).name], 'Only changed value paint is uploaded');
                }
              } catch (error) { console.error('Preview25 FIRST native state', JSON.stringify({ profile, model: valueFacts, parts: edge.parts.filter(p => p.name.startsWith('preview-mod')).map(p => ({ name: p.name, rect: [p.x - p.w / 2, p.y - p.h / 2, p.w, p.h], viewport: p.scrollViewports, hidden: p.hidden, disabled: p.disabled, show: p.show, want: p.want, targetDisabled: p.target?.disabled })) })); throw error; }
            }
            edge.remove(); edge.remove(); assert.equal(updates.size, baseline); assert.ok(chrome.alive && !chrome.removing);
            // Preview v3: atomic provider and difficulty, host-effective snapshots and native guards.
            {
              const plain = { difficulty: 1, charts: 'aerobeat', chartsLocked: false };
              let facts = freezeHome({ ...model, initialPanel: 'workout', settings: plain, playlist: { ...model.playlist, providerIcons: { aerobeat: { width: 256, height: 256 }, beatsaver: { width: 128, height: 128 } }, songs: [{ ...model.playlist.songs[0], title: 'Charts guard song', settings: plain }] } });
              const chartScreen = createPreviewScreen({ kit: scoped, menu }, { model: facts, actions }); chartScreen.reveal({ delay: 0 }); settle();
              const find = name => { const p = chartScreen.parts.find(q => q.name === name); assert.ok(p, `PreviewPicker/${profile}: ${name}`); return p; };
              // settle() advances owned scroll tickers, not kit reveal; current Charts owners still need show=want before input.
              const seek = (name, list, includeDisabled = false) => { for (const part of chartScreen.parts) part.show = part.want; const reached = p => includeDisabled ? !p.hidden && (!p.scrollViewports || p.scrollViewports.some(v => p.x - p.w / 2 >= v.x - .001 && p.x + p.w / 2 <= v.x + v.w + .001 && p.y - p.h / 2 >= v.y - .001 && p.y + p.h / 2 <= v.y + v.h + .001)) : wholeTarget(p); let p = find(name), n = 0; while (!reached(p)) { const viewport = p.scrollViewports?.[0]; const arrow = find(`${list}-${viewport && p.y - p.h / 2 < viewport.y ? 'up' : 'down'}`); assert.ok(!arrow.disabled && n++ < 160, `PreviewPicker/${profile}: seek ${name}`); tap(arrow); settle(); p = find(name); } return p; };
              const checkPickerGeometry = () => {
                const names = ['provider-aerobeat', 'aerobeat-0', 'aerobeat-3', 'provider-beatsaver', 'beatsaver-2', 'beatsaver-4'];
                const rows = names.map(find);
                for (const p of rows) assert.ok(p.target && p.w >= m.TARGET_MIN && p.h >= m.TARGET_MIN, `${profile}/${p.name}: real provider hover and option targets meet native floors`);
                for (let i = 1; i < rows.length; i++) assert.ok(rows[i].y - rows[i].h / 2 - rows[i - 1].y - rows[i - 1].h / 2 >= m.TARGET_GAP - .01, `${profile}: adjacent picker rows preserve native gaps`);
                for (const provider of ['aerobeat', 'beatsaver']) for (const level of provider === 'aerobeat' ? [0, 1, 3, 4] : [2, 4]) {
                  const left = find(`${provider}-${level}`), right = find(`${provider}-${level + 1}`);
                  assert.ok(right.x - right.w / 2 - left.x - left.w / 2 >= m.TARGET_GAP - .01);
                }
                for (const name of names) assert.ok(wholeTarget(seek(name, 'preview-difficulty-options')), `${profile}/${name}: whole native target reachable by existing paging`);
                assert.ok(wholeTarget(find('difficulty-back')), 'Back remains fixed and reachable');
              };
              const publish = (settings, mode = facts.mode) => { facts = freezeHome({ ...facts, mode, settings, playlist: { ...facts.playlist, songs: facts.playlist.songs.map(song => ({ ...song, settings })) } }); chartScreen.update(facts); };
              try {
                for (const editor of [false, true]) {
                  if (editor) { if (profile === 'mobile') tap(find('preview-tab-playlist')); tap(seek(`preview-song-${facts.playlist.songs[0].id}`, 'preview-songs')); settle(); }
                  const prefix = editor ? 'preview-song' : 'preview', list = editor ? 'preview-editor' : 'preview-workout';
                  const row = `${prefix}-difficulty`, initial = seek(row, list), copy = painted(initial).text;
                  assert.equal(copy.length, 2, 'Settings paints label and combined value only');
                  for (const t of copy) assert.equal(t.y, initial.h / 2 + m.TEXT_MIN * .36);
                  for (const available of [undefined, false]) {
                    publish({ ...plain, beatsaverAvailable: available });
                    tap(seek(row, list));
                    for (const provider of ['aerobeat', 'beatsaver']) {
                      const image = draw.drawImage, filter = draw.filter, images = [];
                      draw.filter = 'none';
                      draw.drawImage = function (...args) { images.push({ source: args[0], filter: this.filter }); };
                      try { find(`provider-${provider}`).redraw(); }
                      finally { draw.drawImage = image; draw.filter = filter; }
                      assert.deepEqual(images, [{ source: facts.playlist.providerIcons[provider], filter: 'none' }], 'Picker preserves supplied shared provider artwork without color inversion');
                    }
                    const providerLabel = find('provider-beatsaver'), providerInk = painted(providerLabel).text;
                    assert.deepEqual(providerInk.map(t => t.value), ['BeatSaver'], 'BeatSaver has no Coming label even without capability');
                    assert.ok(providerInk.every(t => { const left = t.x - (t.align === 'right' ? t.width : 0); return left >= 0 && left + t.width <= providerLabel.w + .01; }), 'Provider ink stays inside the native header');
                    assert.ok(!chartScreen.parts.some(p => /^beatsaver-[01]$/.test(p.name)), 'Auto and Easy remain AeroBeat-only');
                    for (const level of [2, 3, 4, 5]) {
                      const option = find(`beatsaver-${level}`), count = calls.length;
                      assert.ok(option.disabled && option.target.disabled, 'Unavailable BeatSaver is native-disabled before feedback');
                      option.show = option.want = 1; option.flash = 0;
                      const scale = option.inner.getLocalScale().clone(), snapshot = JSON.stringify(facts);
                      for (const input of ['click', 'ray', 'dwell']) registeredSelections.get(option.target)(input);
                      assert.equal(calls.length, count); assert.equal(option.flash, 0);
                      assert.deepEqual(option.inner.getLocalScale(), scale); assert.equal(JSON.stringify(facts), snapshot);
                    }
                    seek('aerobeat-0', 'preview-difficulty-options');
                    assert.ok(!find('aerobeat-0').disabled && !find('aerobeat-1').disabled, 'Wholly visible AeroBeat Auto and Easy stay selectable');
                    publish({ ...plain, beatsaverAvailable: true });
                    checkPickerGeometry();
                    const enabledBeatSaver = seek('beatsaver-3', 'preview-difficulty-options');
                    assert.ok(!enabledBeatSaver.disabled && !enabledBeatSaver.target.disabled, 'A later host capability enables wholly visible pre-baked BeatSaver');
                    assert.ok(!painted(find('provider-beatsaver')).text.some(t => t.value === 'Coming'));
                    publish({ ...plain, difficulty: 3, charts: 'beatsaver', beatsaverAvailable: true });
                    assert.ok(painted(find('beatsaver-3')).text.some(t => t.color === api.palette.highlight), 'Open picker paints the latest host choice');
                    assert.ok(!painted(find('aerobeat-1')).text.some(t => t.color === api.palette.highlight), 'Previous choice is not locally retained');
                    const opposite = { ...plain, beatsaverAvailable: true };
                    facts = freezeHome({ ...facts, settings: editor ? opposite : plain, playlist: { ...facts.playlist, songs: facts.playlist.songs.map(song => ({ ...song, settings: editor ? plain : opposite })) } });
                    chartScreen.update(facts);
                    assert.ok(find('beatsaver-3').disabled, 'Picker uses its own playlist or song capability, not the other settings');
                    publish(plain);
                    assert.ok(find('beatsaver-3').disabled && find('beatsaver-3').target.disabled, 'Capability revocation disables an open picker');
                    tap(find('difficulty-back'));
                  }
                  // Host-only per-level masks apply independently to playlist and song pickers.
                  for (const mask of [undefined, [], [4]]) for (const available of [true, false]) {
                    const own = { ...plain, beatsaverAvailable: available, ...(mask === undefined ? {} : { beatsaverDifficulties: mask }) };
                    const other = { ...plain, beatsaverAvailable: true, beatsaverDifficulties: mask?.length ? [] : [4] };
                    facts = freezeHome({ ...facts, settings: editor ? other : own, playlist: { ...facts.playlist, songs: facts.playlist.songs.map(song => ({ ...song, settings: editor ? own : other })) } });
                    chartScreen.update(facts); tap(seek(row, list));
                    assert.deepEqual(painted(find('provider-beatsaver')).text.map(t => t.value), ['BeatSaver'], 'Capability and mask never add a Coming label');
                    for (const level of [2, 3, 4, 5]) {
                      const option = seek(`beatsaver-${level}`, 'preview-difficulty-options', true);
                      const disabled = !available || (mask !== undefined && !mask.includes(level));
                      assert.equal(option.disabled, disabled, `${profile}/${editor ? 'song' : 'playlist'}/${level}: supplied mask controls native part`);
                      assert.equal(option.target.disabled, disabled, 'Native hit-test/hover eligibility follows the same mask');
                      assert.ok(painted(option).text.some(t => t.value === ['Medium', 'Hard', 'Expert', 'Expert+'][level - 2]), 'Missing levels remain painted');
                      if (disabled) {
                        option.flash = 0;
                        const count = calls.length, scale = option.inner.getLocalScale().clone(), snapshot = JSON.stringify(facts);
                        for (const input of ['click', 'ray', 'dwell']) registeredSelections.get(option.target)(input);
                        assert.equal(calls.length, count); assert.equal(option.flash, 0);
                        assert.deepEqual(option.inner.getLocalScale(), scale); assert.equal(JSON.stringify(facts), snapshot);
                      }
                    }
                    seek('aerobeat-0', 'preview-difficulty-options');
                    assert.ok(!find('aerobeat-0').target.disabled && !find('aerobeat-1').target.disabled, 'Mask never changes AeroBeat Auto/Easy');
                    if (available && mask?.length) {
                      const option = seek('beatsaver-4', 'preview-difficulty-options'), count = calls.length, snapshot = JSON.stringify(facts);
                      tap(option);
                      assert.deepEqual(calls.at(-1), [...(editor ? ['setSongChoice', facts.playlist.songs[0].id] : ['setChoice']), 4, 'beatsaver', option, 'ray']);
                      assert.equal(calls.length, count + 1); assert.equal(JSON.stringify(facts), snapshot, 'Masked choice is a non-optimistic host intent');
                    } else tap(find('difficulty-back'));
                  }
                  for (const mode of ['boxing', 'mixed']) for (const provider of ['aerobeat', 'beatsaver']) {
                    publish({ difficulty: 2, charts: provider, chartsLocked: false, beatsaverAvailable: true }, mode);
                    const p = seek(row, list), count = calls.length, snapshot = JSON.stringify(facts), prior = painted(p).text;
                    assert.ok(!p.disabled && !p.target.disabled, 'Mode alone never locks Charts');
                    p.show = p.want = 1; p.target.arm = 0; registeredSelections.get(p.target)('ray');
                    assert.equal(calls.length, count);
                    const next = provider === 'aerobeat' ? 'beatsaver' : 'aerobeat';
                    const option = seek(`${next}-3`, 'preview-difficulty-options'); assert.ok(wholeTarget(option));
                    option.show = option.want = 1; option.target.arm = 0;
                    const captured = registeredSelections.get(option.target); captured('ray'); captured('ray');
                    assert.equal(calls.length, count + 1, `Picker/${profile}/${mode}: only one intent, retired option inert`);
                    const expected = editor ? ['setSongChoice', facts.playlist.songs[0].id] : ['setChoice'];
                    assert.deepEqual(calls.at(-1), [...expected, 3, next, option, 'ray']);
                    assert.equal(JSON.stringify(facts), snapshot);
                    assert.deepEqual(painted(find(row)).text, prior, 'Choice does not optimistically change the displayed settings');
                  }
                  for (const settings of [{ difficulty: 'auto', charts: 'aerobeat', chartsLocked: true }, { difficulty: 'auto', charts: 'aerobeat', chartsLocked: false }, { difficulty: 2, charts: 'beatsaver', chartsLocked: true }]) {
                    publish(settings); chartScreen.update({ ...facts, busy: true }); const p = find(row), captured = registeredSelections.get(p.target), count = calls.length, premium = premiumNotices.length; assert.ok(p.disabled && p.target.disabled, 'Busy disables the combined picker for both Auto and fixed host settings'); p.flash = 0; const scale = p.inner.getLocalScale().clone(), snapshot = JSON.stringify(facts); for (const input of ['click', 'ray', 'dwell']) captured(input); assert.equal(calls.length, count); assert.equal(p.flash, 0); assert.deepEqual(p.inner.getLocalScale(), scale); assert.equal(JSON.stringify(facts), snapshot); assert.equal(premiumNotices.length, premium); assert.ok(painted(p).text.some(t => t.value.endsWith(settings.charts === 'aerobeat' ? '● AeroBeat' : '● BeatSaver')), 'Presenter paints supplied effective provider, never fabricates fallback');
                  }
                  publish(plain);
                }
              } finally { chartScreen.remove(); chartScreen.remove(); }
              assert.equal(updates.size, baseline);
            }
            // Approved35: real public presenter/native parts, never host/fidelity acceptance.
            {
              const logo = { width: 32, height: 32 }, art = { width: 160, height: 160 };
              const description = 'Supplied complete description with enough words to span more than two native lines. '.repeat(24);
              const options = [{ id: 'reason:host/A?', label: 'Host reason', disabled: false }, { id: 'reason:host/B?', label: 'Unavailable reason', disabled: true }];
              let facts = freezeHome({ ...model, initialPanel: 'playlist', playlist: { ...previewModel.playlist, id: 'playlist:35/?', creator: 'Creator formatted by host', length: 'Host 7m 09s', artwork: art, completed: true, description, reportOptions: options,
                songs: [{ ...previewModel.playlist.songs[0], id: 'song:35/?', artist: 'BeatSaver', artwork: art, description, length: 'Host 3m 21s', source: { kind: 'aerobeat', label: 'Host provider copy', mapper: 'Host mapper35', logo }, audioPreview: { playing: false, enabled: true } }] } });
              const events = [], callbacks = Object.fromEntries(['setSaved', 'sharePlaylist', 'reportPlaylist', 'shareSong', 'reportSong', 'setSongPreview', 'setSongSkipped', 'setSongChoice', 'usePlaylistSettings', 'selectMode', 'selectModifier', 'setChoice', 'setUseTheme', 'start'].map(key => [key, (...args) => events.push([key, ...args])]));
              const screen = createPreviewScreen({ kit: scoped, menu }, { model: facts, actions: callbacks }); screen.reveal({ delay: 0 });
              const get35 = name => { const p = (name === 'preview-report' && screen.parts.find(p => p.name === name && !p.target)) || screen.parts.find(p => p.name === name); assert.ok(p, `35/${profile}: ${name}`); return p; };
              const expose35 = () => { for (const p of screen.parts) p.show = p.want = 1; };
              const geometric35 = p => !p.hidden && (!p.scrollViewports || p.scrollViewports.some(v => p.x - p.w / 2 >= v.x - .01 && p.x + p.w / 2 <= v.x + v.w + .01 && p.y - p.h / 2 >= v.y - .01 && p.y + p.h / 2 <= v.y + v.h + .01));
              const seek35 = (name, list = 'preview-songs') => { expose35(); const p = get35(name); let n = 0; while (!geometric35(p)) { const v = p.scrollViewports?.[0]; assert.ok(v && n++ < 160, `35/${profile}/${name}: whole native target reachable`); const arrow = get35(`${list}-${p.y - p.h / 2 < v.y ? 'up' : 'down'}`); assert.ok(!arrow.disabled); tap(arrow); const movingTargets = screen.parts.filter(q => q.target && q.scrollViewports?.[0] === v); const count = events.length; for (const q of movingTargets) { assert.ok(q.disabled && q.target.disabled, '35 native header/list targets disabled during paging'); tap(q); } assert.equal(events.length, count, '35 moving controls cannot dispatch'); settle(() => { for (const q of movingTargets) if (!q.hidden && !geometric35(q)) { assert.ok(q.disabled && q.target.disabled, '35 partially clipped header/list controls stay disabled'); const count = events.length; tap(q); assert.equal(events.length, count); } }); expose35(); } return p; };
              const event35 = (key, args, p) => { const value = events.at(-1); assert.equal(value?.[0], key, 'Callback name before any native graph comparison'); assert.equal(value.length, args.length + 3); args.forEach((arg, i) => assert.equal(value[i + 1], arg)); assert.equal(value.at(-2), p); assert.equal(value.at(-1), 'ray'); };
              const intent35 = (name, key, args, list = 'preview-songs') => { const p = seek35(name, list), count = events.length, snapshot = JSON.stringify(facts), start = uploads.length; tap(p); assert.equal(events.length, count + 1); event35(key, args, p); assert.equal(JSON.stringify(facts), snapshot, '35 intent cannot publish domain truth'); if (!['reportPlaylist', 'reportSong'].includes(key)) assert.equal(uploads.length, start, '35 host intent never optimistically paints'); return p; };
              const same35 = () => { const parts = screen.parts.slice(), targets = parts.map(p => p.target), start = uploads.length; screen.update(facts); assert.equal(uploads.length, start, '35 identical snapshot paints ZERO'); parts.forEach((p, i) => { assert.ok(screen.parts[i] === p, '35 identical snapshot retains native part'); assert.ok(p.target === targets[i], '35 identical snapshot retains native target'); }); };
              const closeOverlay35 = () => { tap(get35('preview-overlay-close')); expose35(); };
              try {
                const checkModal = (modal, songId = null) => {
                  const state = screen.snapshot();
                  assert.deepEqual([state.modal, state.songId], [modal, songId]);
                };
                checkModal(null);
                const detached = screen.snapshot();
                assert.deepEqual(detached.modes, facts.modes.map(({ id, selected }) => ({ id, selected })));
                assert.deepEqual(detached.modifiers.map(m => [m.id, m.selected]), facts.modifiers.map(m => [m.id, m.selected]));
                detached.modes[0].selected = !detached.modes[0].selected;
                detached.modifiers[0].id = 'changed';
                assert.equal(screen.snapshot().modes[0].selected, facts.modes[0].selected);
                assert.equal(screen.snapshot().modifiers[0].id, facts.modifiers[0].id);
                expose35(); const cover = get35('preview-cover'), header = get35('preview-playlist-header');
                assert.ok(cover.h > m.TARGET_MIN && cover.h <= 2 * m.TARGET_MIN && cover.w === cover.h, '35 enlarged square playlist art');
                assert.ok(!screen.parts.some(p => p.name === 'preview-playlist-completion'));
                assert.ok(!cover.target && !painted(cover).shapes.some(s => s.path[0]?.kind === 'arc' && s.path[0].r === 11), 'Completion moved from cover to Scoreboard');
                const words = painted(header).text; for (const copy of [facts.playlist.creator, facts.playlist.length]) assert.ok(words.filter(t => t.font.startsWith('400 ')).map(t => t.value).join('').replace(/\s+/g, '').includes(copy.replace(/\s+/g, '')), '35 complete supplied formatted creator/length retain regular weight through native wrapping');
                // Identity stays beside enlarged art, independent of the action row.
                assert.equal(cover.h, 2 * m.TARGET_MIN, 'A2 preserves enlarged two-target artwork, never shrinks it to fit actions');
                for (const t of words) assert.ok(t.size >= m.TEXT_MIN && t.x >= cover.w + m.TARGET_GAP / 2 - .01 && t.x + t.width <= header.w + .01 && t.y - t.size * .95 >= -.01 && t.y + t.size * .32 <= header.h + .01, 'A2 complete supplied identity stays at native floors and inside its measured header');
                const headerActions = ['preview-bookmark', 'preview-share', 'preview-report'].map(get35);
                for (const [i, p] of headerActions.entries()) {
                  assert.ok(p.target && p.w >= m.TARGET_MIN && p.h >= m.TARGET_MIN);
                  assert.ok(painted(p).shapes.some(s => s.op === 'fill'), 'Each action has its native backing');
                  assert.equal(p.y, headerActions[0].y);
                  assert.ok(Math.abs(p.x + p.w / 2 - (header.x + header.w / 2 - (2 - i) * (m.TARGET_MIN + m.TARGET_GAP))) < .01);
                  assert.ok(p.y + p.h / 2 + m.TARGET_GAP <= header.y - header.h / 2 + .01);
                }
                for (let i = 0; i < headerActions.length; i++) for (const q of headerActions.slice(i + 1)) { const p = headerActions[i]; assert.ok(p.target !== q.target && (Math.abs(p.x - q.x) - (p.w + q.w) / 2 >= m.TARGET_GAP - .01 || Math.abs(p.y - q.y) - (p.h + q.h) / 2 >= m.TARGET_GAP - .01), 'A2 header actions remain distinct native targets with the full gap'); }
                const modifierPanel = profile !== 'mobile' && get35('preview-modifiers');
                for (const completed of [false, true]) {
                  screen.update(freezeHome({ ...facts, progress: { kind: 'scores', best: null, last: null }, playlist: { ...facts.playlist, completed, completedSongCount: 0, completedOn: 'Dec 15', songs: facts.playlist.songs.map(s => ({ ...s, source: { ...s.source, mapper: 'Long mapper '.repeat(12) } })) } })); expose35();
                  if (profile === 'mobile') tap(get35('preview-tab-results'));
                  const board = painted(get35('preview-results-board'));
                  assert.equal(board.shapes.some(s => s.op === 'fill' && s.path[0]?.kind === 'arc' && s.color === api.palette.highlight), completed);
                  assert.deepEqual(board.text.map(t => t.value).filter(Boolean), completed ? ['Personal Best', 'Completed', 'Dec 15'] : emptyScore);
                  if (profile === 'mobile') tap(get35('preview-tab-playlist'));
                  if (modifierPanel) assert.equal(get35('preview-modifiers'), modifierPanel, 'Provider reflow retains Modifiers');
                }
                const longIdentity35 = facts; facts = freezeHome({ ...facts, playlist: { ...facts.playlist, name: 'Harbour Sprint', creator: 'AeroBeat', length: '22 min' } }); screen.update(facts); expose35();
                const besideHeader35 = get35('preview-playlist-header'), besideCover35 = get35('preview-cover'), besideWords35 = painted(besideHeader35).text;
                const title35 = besideWords35.filter(t => t.font.startsWith('700 ')); assert.equal(title35.map(t => t.value).join(' ').replace(/\s+/g, ''), 'HarbourSprint'); assert.ok(title35.every(t => t.color === api.palette.text && t.size >= m.TEXT_MIN));
                if (profile === 'vr') {
                  const starts = [title35[0], besideWords35.find(t => t.value === 'AeroBeat • 22 min' && t.font.startsWith('400 '))];
                  for (const t of starts) { assert.ok(t, 'A2 all three short supplied identity fields are complete'); assert.ok(t.x >= besideCover35.w + m.TARGET_GAP / 2 - .01 && besideHeader35.y - besideHeader35.h / 2 + t.y - t.size * .95 <= besideCover35.y + besideCover35.h / 2 + .01 && t.y + t.size * .2 <= besideHeader35.h + .01, 'A2 title, creator and duration all begin beside the actual VR cover'); }
                  for (const t of besideWords35) assert.ok(t.x + t.width <= besideHeader35.w + .01, 'Metadata stays inside the full header width');
                }
                facts = longIdentity35; screen.update(facts); expose35();
                intent35('preview-bookmark', 'setSaved', [facts.playlist.id, true]); intent35('preview-share', 'sharePlaylist', [facts.playlist.id]);
                for (const [key, name] of [['setSaved', 'preview-bookmark'], ['sharePlaylist', 'preview-share'], ['reportPlaylist', 'preview-report']]) { const fn = callbacks[key]; callbacks[key] = undefined; screen.update(facts); const p = seek35(name), count = events.length; assert.ok(p.disabled && p.target.disabled); tap(p); assert.equal(events.length, count, '35 optional header callback stays inert'); callbacks[key] = fn; screen.update(facts); }
                const knownSaved = facts; facts = freezeHome({ ...facts, playlist: { ...facts.playlist, saved: null } }); screen.update(facts); const unknownSaved = seek35('preview-bookmark'), unknownCount = events.length; assert.ok(unknownSaved.disabled); tap(unknownSaved); assert.equal(events.length, unknownCount, '35 unknown saved fact cannot invent toggle intent'); facts = knownSaved; screen.update(facts);
                const desc = seek35('preview-playlist-description'); const checkDescription = part => {
                  const copy = painted(part).text;
                  assert.equal(copy.length, 3, 'Two lines of description plus Read More');
                  assert.ok(copy[1].value.endsWith('...'));
                  assert.equal(copy[2].value, 'Read More');
                  assert.equal(part.label, 'Read More');
                }; checkDescription(desc);
                for (const t of menu.hands.targets) t.hover = false; desc.target.hover = desc.target.live = true; api.updateV2Common(scoped, .1); const tip = [...scoped.items].find(p => p.name === 'v2-tooltip' && p.alive && !p.removing); assert.deepEqual(painted(tip).text.map(t => t.value), ['Read More']); desc.target.hover = false; api.updateV2Common(scoped, .1);
                assert.ok(!screen.parts.some(p => /read-more/.test(p.name)), '35 no extra visible Read More button row');
                const settings = get35('preview-workout'), settingsRoot = settings.root, settingsPart = get35('preview-difficulty'), settingsTarget = settingsPart.target, settingsSelect = registeredSelections.get(settingsTarget);
                const dots = painted(settingsPart).shapes.filter(s => s.op === 'stroke' && s.path[0]?.kind === 'arc' && s.path[0].r === 8);
                assert.deepEqual(dots.map(s => s.path[0].p[1]), Array(5).fill(settingsPart.h / 2));
                const settingsRegion = api.getScrollRegions(menu).find(r => r.owner === settings); if (settingsRegion) { settingsRegion.scrollBy(75); for (let frame = 0; frame < 80; frame++) { now += 16; for (const fn of updates) if (!before.has(fn)) fn(); } } const settingsY = settingsPart.y;
                const retained = profile === 'mobile' ? [] : screen.parts.filter(p => p.name.startsWith('preview-mod') || p.name === 'preview-playlist' || p.name.startsWith('preview-song-song:35'));
                let retainedFacts = retained.map(p => [p, p.root, p.target, registeredSelections.get(p.target), p.x, p.y]);
                tap(desc); expose35(); assert.equal(get35('preview-description').x, settings.x, '35 full description is CENTER'); assert.ok(settings.hidden && settings.disabled && settingsPart.target.disabled, '35 center scope hides/disables Settings');
                function checkDescriptionHeader(song) {
                  const cover = get35(song ? 'preview-description-song-cover' : 'preview-description-cover');
                  const header = get35(song ? 'preview-description-song-editor-header' : 'preview-description-playlist-header');
                  assert.ok(cover.x < header.x && cover.y < get35('preview-description-copy-text').y, `35/${profile}: Read More cover at top left`);
                  assert.ok(painted(header).text.length >= 2, `35/${profile}: Read More includes title and metadata`);
                  const body = get35('preview-description-copy-text'), viewport = body.scrollViewports[0];
                  const second = painted(body).text[1], top = body.y - body.h / 2;
                  assert.ok(geometric35(cover) && geometric35(header) && !body.hidden && top >= viewport.y &&
                    top + second.y + second.size * .32 <= viewport.y + viewport.h, `35/${profile}: header and first two lines visible together`);
                  const down = get35('preview-description-copy-down'), up = get35('preview-description-copy-up');
                  assert.ok(up.disabled && !down.disabled, `35/${profile}: each description opens at top`);
                  tap(down); settle(); expose35();
                  assert.ok(!up.disabled && body.y - body.h / 2 < top, `35/${profile}: page down advances copy`);
                  if (song) {
                    tap(up); settle(); expose35();
                    assert.ok(up.disabled && geometric35(cover), `35/${profile}: page up restores header`);
                  }
                }
                checkDescriptionHeader(false);
                const count = events.length; settingsSelect('ray'); assert.equal(events.length, count, '35 hidden Settings callback inert');
                assert.equal(painted(get35('preview-description-copy-text')).text.map(t => t.value).join(' ').replace(/\s+/g, ' ').trim(), description.trim(), '35 full supplied description retained'); same35(); closeOverlay35();
                assert.ok(get35('preview-workout') === settings, `35/${profile}: description Close retains Settings part identity`); assert.ok(settings.root === settingsRoot); assert.ok(settingsPart.target === settingsTarget); assert.ok(registeredSelections.get(settingsTarget) === settingsSelect); assert.equal(settingsPart.y, settingsY); assert.ok(!settings.hidden, '35 Close restores same Settings');
                if (profile === 'mobile') tap(get35('preview-tab-playlist')); tap(seek35('preview-report')); expose35(); assert.equal(get35('preview-report').x, settings.x); const reason = seek35('preview-report-option-reason:host/A?', 'preview-report-options'); tap(reason); event35('reportPlaylist', [facts.playlist.id, options[0].id], reason); assert.ok(screen.parts.includes(reason), '35 report is intent only, not submitted outcome/navigation');
                const disabledReason = seek35('preview-report-option-reason:host/B?', 'preview-report-options'); let n = events.length; tap(disabledReason); assert.equal(events.length, n); const canceledReason = registeredSelections.get(reason.target); closeOverlay35(); canceledReason('ray'); assert.equal(events.length, n, '35 canceled report callback inert');
                if (profile === 'mobile') tap(get35('preview-tab-playlist')); const row = seek35('preview-song-song:35/?'); assert.ok(row.w >= m.TARGET_MIN); retainedFacts = retained.map(p => [p, p.root, p.target, registeredSelections.get(p.target), p.x, p.y]); tap(row); expose35(); assert.equal(get35('preview-song-editor').x, settings.x, '35 song row opens CENTER, same x as Settings'); assert.ok(settings.hidden && settingsPart.disabled); if (profile !== 'mobile') assert.ok(!get35('preview-playlist').hidden, '35 wide/actual-XR playlist remains visible');
                for (const [p, root, target, select, x, y] of retainedFacts) { assert.ok(screen.parts.includes(p)); assert.ok(p.root === root); assert.ok(p.target === target); assert.ok(registeredSelections.get(target) === select); assert.equal(p.x, x); assert.equal(p.y, y, '35 Modifiers/playlist retain exact native scroll positions'); }
                assert.equal(get35('preview-song-cover').w, get35('preview-song-cover').h); assert.ok(get35('preview-song-cover').h > m.TARGET_MIN);
                const songShare = get35('preview-song-share'), songReport = get35('preview-song-report'), editorHeader = get35('preview-song-editor-header');
                assert.equal(songShare.y, songReport.y);
                const previewAction = get35('preview-song-preview');
                assert.equal(previewAction.y, songShare.y);
                assert.ok(songShare.x - songShare.w / 2 - previewAction.x - previewAction.w / 2 >= m.TARGET_GAP - .01);
                assert.ok(Math.abs(songReport.x + songReport.w / 2 - editorHeader.x - editorHeader.w / 2) < .01);
                assert.ok(songReport.x - songShare.x >= m.TARGET_MIN + m.TARGET_GAP - .01);
                assert.ok(songShare.y - songShare.h / 2 >= editorHeader.y + editorHeader.h / 2 + m.TARGET_GAP - .01);
                const image = draw.drawImage, images = []; draw.drawImage = (...args) => images.push(args); try { get35('preview-song-editor-header').redraw(); } finally { draw.drawImage = image; } assert.ok(images.some(args => args[0] === logo), '35 supplied AeroBeat logo uses source header slot even artist copy equals BeatSaver'); const songHeaderInk = painted(get35('preview-song-editor-header')).text, artistInk = songHeaderInk.find(t => t.value.startsWith('BeatSaver')); assert.ok(artistInk && images.find(args => args[0] === logo)[2] > artistInk.y, '35 provider logo is on explicit source row, never classified from artist copy'); assert.ok(songHeaderInk.map(t => t.value).join(' ').includes(facts.playlist.songs[0].length), '35 song duration stays host-formatted');
                for (const kind of ['provider', 'aerobeat']) { facts = freezeHome({ ...facts, playlist: { ...facts.playlist, songs: facts.playlist.songs.map(s => ({ ...s, source: { ...s.source, kind } })) } }); screen.update(facts); const seen = []; draw.drawImage = (...args) => seen.push(args); try { get35('preview-song-editor-header').redraw(); (screen.parts.find(p => p.name === 'preview-song-song:35/?-copy') ?? get35('preview-song-song:35/?')).redraw(); } finally { draw.drawImage = image; } assert.ok(seen.filter(args => args[0] === logo).length >= 2, '35 both provider kinds paint same supplied header/row slots'); }
                intent35('preview-song-share', 'shareSong', [facts.playlist.songs[0].id], 'preview-editor');
                assert.ok(painted(seek35('preview-song-preview', 'preview-editor')).text.some(t => t.value === 'Preview'), '35 high-priority audio control retains visible Preview label, not tooltip only');
                let previewButton = intent35('preview-song-preview', 'setSongPreview', [facts.playlist.songs[0].id, true], 'preview-editor'); intent35('preview-song-preview', 'setSongPreview', [facts.playlist.songs[0].id, true], 'preview-editor'); assert.equal(facts.playlist.songs[0].audioPreview.playing, false, '35 no optimistic audio play');
                const publishAudio = audioPreview => { facts = freezeHome({ ...facts, playlist: { ...facts.playlist, songs: facts.playlist.songs.map(s => ({ ...s, audioPreview })) } }); screen.update(facts); expose35(); };
                publishAudio({ playing: true, enabled: true }); intent35('preview-song-preview', 'setSongPreview', [facts.playlist.songs[0].id, false], 'preview-editor'); same35();
                for (const audio of [{ playing: null, enabled: true }, { playing: false, enabled: null }, { playing: false, enabled: false }, { enabled: true }]) { publishAudio(audio); previewButton = seek35('preview-song-preview', 'preview-editor'); const n = events.length; tap(previewButton); assert.equal(events.length, n, '35 unknown/disabled audio stays inert'); }
                publishAudio(undefined); assert.ok(!screen.parts.some(p => p.name === 'preview-song-preview'), '35 absent audio capability adds no control'); publishAudio({ playing: false, enabled: true });
                const fn = callbacks.setSongPreview; callbacks.setSongPreview = undefined; screen.update(facts); previewButton = seek35('preview-song-preview', 'preview-editor'); n = events.length; tap(previewButton); assert.equal(events.length, n, '35 absent audio callback inert'); callbacks.setSongPreview = fn; screen.update(facts);
                intent35('preview-song-skip', 'setSongSkipped', [facts.playlist.songs[0].id, true], 'preview-editor'); intent35('preview-song-play', 'setSongSkipped', [facts.playlist.songs[0].id, false], 'preview-editor');
                for (const provider of ['aerobeat', 'beatsaver']) {
                  const beforeChoice = events.length;
                  tap(seek35('preview-song-difficulty', 'preview-editor')); expose35();
                  assert.equal(events.length, beforeChoice);
                  const option = seek35(`${provider}-4`, 'preview-difficulty-options'); tap(option); expose35();
                  assert.equal(events.length, beforeChoice + 1);
                  event35('setSongChoice', [facts.playlist.songs[0].id, 4, provider], option);
                  assert.ok(get35('preview-song-editor'));
                }
                assert.ok(!screen.parts.some(p => p.name === 'preview-song-reset'), 'Song editor has no Reset target even with the legacy callback supplied');
                assert.ok(!screen.parts.some(p => painted(p).text.some(t => t.value === 'Reset to playlist settings')), 'Song editor paints no Reset action');
                assert.ok(!events.some(event => event[0] === 'usePlaylistSettings'), 'Retained legacy callback is never invoked by the editor');
                const songDescription = seek35('preview-song-description', 'preview-editor'); checkDescription(songDescription); checkModal('song', 'song:35/?'); tap(songDescription); expose35(); checkModal('song-description', 'song:35/?'); assert.equal(get35('preview-description').x, settings.x); checkDescriptionHeader(true); closeOverlay35(); checkModal('song', 'song:35/?'); assert.ok(get35('preview-song-editor'));
                tap(seek35('preview-song-report', 'preview-editor')); expose35(); // Song options are optional: absent options keep Report inert.
                assert.ok(!screen.parts.some(p => p.name === 'preview-report' && !p.target), '35 missing song report options inert');
                facts = freezeHome({ ...facts, playlist: { ...facts.playlist, songs: facts.playlist.songs.map(s => ({ ...s, reportOptions: options })) } }); screen.update(facts); tap(seek35('preview-song-report', 'preview-editor')); expose35(); const songReason = seek35('preview-report-option-reason:host/A?', 'preview-report-options'); tap(songReason); event35('reportSong', [facts.playlist.songs[0].id, options[0].id], songReason); assert.ok(screen.parts.includes(songReason)); const oldReason = registeredSelections.get(songReason.target); closeOverlay35(); n = events.length; oldReason('ray'); assert.equal(events.length, n);
                publishAudio({ playing: true, enabled: false }); const close = get35('preview-song-close'), staleClose = registeredSelections.get(close.target); tap(close); event35('setSongPreview', [facts.playlist.songs[0].id, false], close); n = events.length; staleClose('ray'); assert.equal(events.length, n, '35 canceled song callback inert'); expose35(); assert.ok(!get35('preview-workout').hidden, '35 Close returns Settings'); if (profile !== 'mobile') { assert.ok(get35('preview-workout') === settings, '35 Close retains native Settings after metadata reflow'); assert.ok(get35('preview-difficulty').target === settingsTarget, '35 original Difficulty target survives metadata reflow'); }
                same35();
                // A4: stop/cancel outgoing audio through actual native events, before retirement.
                const beforeA4 = facts, audioCallbackA4 = callbacks.setSongPreview;
                let liveStopA4 = false;
                callbacks.setSongPreview = (...args) => { const p = args[2]; liveStopA4 = args[1] === false && screen.parts.includes(p) && p.alive && !p.removing && !p.hidden && !p.disabled; audioCallbackA4(...args); };
                const stopA4 = p => {
                  const count = events.length, snapshot = JSON.stringify(facts), raw = { source: 'A4 native ray' };
                  liveStopA4 = false; p.show = p.want = 1; p.target.onSelect(raw);
                  assert.equal(events.length, count + 1, 'A4 outgoing editor requests exactly one stop');
                  const event = events.at(-1);
                  assert.ok(event.length === 5 && event[0] === 'setSongPreview' && event[1] === facts.playlist.songs[0].id && event[2] === false && event[3] === p && event[4] === raw, 'A4 exact old song ID and initiating native part/raw input');
                  assert.equal(liveStopA4, true, 'A4 initiating native part is live synchronously at stop');
                  assert.equal(JSON.stringify(facts), snapshot, 'A4 stop never publishes domain truth');
                };
                const openA4 = () => { if (profile === 'mobile') tap(get35('preview-tab-playlist')); tap(seek35('preview-song-song:35/?')); expose35(); };
                publishAudio({ playing: false, enabled: true }); openA4();
                intent35('preview-song-preview', 'setSongPreview', [facts.playlist.songs[0].id, true], 'preview-editor');
                assert.equal(facts.playlist.songs[0].audioPreview.playing, false, 'A4 requested play remains pending host acknowledgement');
                stopA4(get35('preview-song-close')); expose35();
                if (profile !== 'mobile') {
                  const first = facts.playlist.songs[0];
                  facts = freezeHome({ ...facts, playlist: { ...facts.playlist, songs: [first, { ...first, id: 'opaque:A4/second?', title: 'Second host song' }] } }); screen.update(facts); expose35();
                  for (const playing of [true, false]) {
                    publishAudio({ playing, enabled: true }); openA4();
                    if (!playing) intent35('preview-song-preview', 'setSongPreview', [first.id, true], 'preview-editor');
                    const sameRow = seek35(`preview-song-${first.id}`), count = events.length; tap(sameRow); expose35(); assert.equal(events.length, count, 'A4 reselecting same song does not stop');
                    const description = seek35('preview-song-description', 'preview-editor'); tap(description); expose35(); closeOverlay35(); assert.equal(events.length, count, 'A4 overlay-only transitions do not stop');
                    stopA4(seek35('preview-song-opaque:A4/second?')); expose35();
                    tap(get35('preview-song-close')); expose35();
                  }
                }
                callbacks.setSongPreview = audioCallbackA4; facts = beforeA4; screen.update(facts); expose35();
                const refreshFailures = [];
                for (const overlay of ['description', 'report']) {
                  const complete = facts; if (profile === 'mobile') tap(get35('preview-tab-playlist'));
                  tap(seek35('preview-song-song:35/?')); expose35(); tap(seek35(`preview-song-${overlay}`, 'preview-editor')); expose35();
                  checkModal(`song-${overlay}`, 'song:35/?');
                  const canceled = screen.parts.filter(p => p.name.startsWith('preview-description') || p.name.startsWith('preview-report-option-')).filter(p => p.target).map(p => registeredSelections.get(p.target));
                  const removedSong = freezeHome({ ...facts, playlist: { ...facts.playlist, songs: [] } }); let error;
                  try { screen.update(removedSong); } catch (caught) { error = caught; }
                  if (error) { const message = `35/${profile}: selected song removed while ${overlay} open: ${error.stack}`; console.error(message); refreshFailures.push(message); closeOverlay35(); tap(get35('preview-song-close')); }
                  else { facts = removedSong; expose35(); const staleCenter = screen.parts.filter(p => p.name === 'preview-song-editor' || p.name === 'preview-description' || p.name === 'preview-report' && !p.target); if (staleCenter.length) { const message = `35/${profile}: selected song removed while ${overlay} open leaves stale center [${staleCenter.map(p => p.name).join(', ')}], Settings.hidden=${get35('preview-workout').hidden}, no exception`; console.error(message); refreshFailures.push(message); closeOverlay35(); } const n = events.length; for (const fn of canceled) fn('ray'); assert.equal(events.length, n, '35 callbacks canceled by host song removal inert'); }
                  facts = complete; screen.update(facts); expose35();
                }
                assert.deepEqual(refreshFailures, [], '35 removing selected song during either nested overlay restores center without throwing or leaving stale content');
                checkModal(null);
                screen.remove(); screen.remove(); assert.equal(screen.snapshot(), null); assert.equal(updates.size, baseline);
              } finally { screen.remove(); }
            }
            // xqm.9: the same public/native Preview, canvas uploads and three profiles.
            {
              const legacyFacts = freezeHome({ ...model, initialPanel: 'playlist', settings: { difficulty: 1, charts: 'aerobeat', chartsLocked: false }, start: { label: 'Begin', enabled: true, reason: null }, busy: false, playlist: { ...previewModel.playlist, songs: Array.from({ length: 3 }, (_, i) => ({ ...previewModel.playlist.songs[0], id: `shuffle:song/${i}`, title: `Song ${i}`, settings: { difficulty: i + 1, charts: 'aerobeat', chartsLocked: false }, overridden: i === 1 })) } });
              const legacy = createPreviewScreen({ kit: scoped, menu }, { model: legacyFacts, actions }); legacy.reveal({ delay: 0 });
              const geometry = legacy.parts.map(p => [p.name, p.x, p.y, p.w, p.h]).sort((a, b) => a[0].localeCompare(b[0])), fixed = ['preview-cover', 'preview-workout-cta', 'preview-bookmark'].map(name => { const p = legacy.parts.find(p => p.name === name); return [name, p.x, p.y, p.w, p.h]; }), legacyParts = legacy.parts.slice();
              assert.ok(!legacy.parts.some(p => p.name === 'preview-shuffle'));
              for (const shuffled of [null, undefined]) { const start = uploads.length; legacy.update(freezeHome({ ...legacyFacts, playlist: { ...legacyFacts.playlist, shuffled } })); assert.ok(legacyParts.every((p, i) => legacy.parts[i] === p)); assert.deepEqual(legacy.parts.map(p => [p.name, p.x, p.y, p.w, p.h]).sort((a, b) => a[0].localeCompare(b[0])), geometry); assert.equal(uploads.length, start, 'Missing callback plus null/omitted fact preserves legacy geometry and paint'); }
              legacy.remove(); assert.equal(updates.size, baseline);
              const missing = createPreviewScreen({ kit: scoped, menu }, { model: freezeHome({ ...legacyFacts, playlist: { ...legacyFacts.playlist, shuffled: true } }), actions }); missing.reveal({ delay: 0 });
              const missingButton = missing.parts.find(p => p.name === 'preview-shuffle'); assert.ok(missingButton && missingButton.disabled && missingButton.target.disabled); assert.equal(painted(missingButton).shapes.filter(s => s.op === 'stroke' && s.color === api.palette.highlight).length, 1, 'Supplied true remains visibly pressed even without a callback'); let count = calls.length; tap(missingButton); assert.equal(calls.length, count);
              missing.update(freezeHome({ ...legacyFacts, playlist: { ...legacyFacts.playlist, shuffled: false } })); assert.equal(missing.parts.find(p => p.name === 'preview-shuffle'), missingButton); assert.ok(missingButton.disabled && missingButton.target.disabled);
              missing.update(freezeHome({ ...legacyFacts, playlist: { ...legacyFacts.playlist, shuffled: null } })); assert.ok(!missing.parts.some(p => p.name === 'preview-shuffle')); assert.deepEqual(missing.parts.map(p => [p.name, p.x, p.y, p.w, p.h]).sort((a, b) => a[0].localeCompare(b[0])), geometry); missing.remove(); assert.equal(updates.size, baseline);
              const shuffleActions = { ...actions, shuffle: (...args) => calls.push(['shuffle', ...args]) }; let facts = freezeHome({ ...legacyFacts, settings: { ...legacyFacts.settings, beatsaverAvailable: true }, playlist: { ...legacyFacts.playlist, shuffled: null } });
              const preview = createPreviewScreen({ kit: scoped, menu }, { model: facts, actions: shuffleActions }); preview.reveal({ delay: 0 });
              const lookup = name => { const p = preview.parts.find(p => p.name === name); assert.ok(p, `Shuffle/${profile}: ${name}`); return p; }, ready = () => { const p = lookup('preview-workout-cta'); assert.ok(!p.disabled && !p.target.disabled, 'Only HOST busy/start facts gate Workout readiness'); assert.deepEqual(painted(p).text.map(t => t.value), [facts.start.label]); };
              // Reorder/editor stages are already revealed but start SHOW0; settle this current owner before seeking.
              const seekNative = (name, list = 'preview-songs') => { for (const part of preview.parts) part.show = part.want; let steps = 0, up = preview.parts.find(p => p.name === `${list}-up`); while (up && !up.disabled) { assert.ok(steps++ < 160); tap(up); settle(); } const p = lookup(name); steps = 0; while (!wholeTarget(p)) { const down = lookup(`${list}-down`); assert.ok(!down.disabled && steps++ < 160, `${profile}/${name}: native whole target reachable`); tap(down); settle(); } return p; };
              for (let frame = 0; frame < 8; frame++) for (const fn of before) fn(.1);
              let button = lookup('preview-shuffle'); const panel = lookup('preview-playlist'), head = lookup('preview-playlist-header'), firstSong = lookup('preview-song-shuffle:song/0');
              assert.equal(button.label, 'Shuffle Playlist'); assert.deepEqual([button.w, button.h], [m.TARGET_MIN, m.TARGET_MIN]); assert.ok(wholeTarget(button));
              assert.ok(Math.abs(button.x - button.w / 2 - (panel.x - panel.w / 2 + 24)) < .001 && Math.abs(button.y - button.h / 2 - (panel.y - panel.h / 2 + 24)) < .001, 'Shuffle stays at the top left inside the safe panel');
              const report = lookup('preview-report');
              assert.equal(button.y, report.y);
              assert.ok(lookup('preview-bookmark').x - button.x >= m.TARGET_MIN + m.TARGET_GAP - .01, `${profile}: Shuffle clears the right group`);
              const workout = lookup('preview-workout-cta');
              assert.ok(Math.abs(firstSong.y - firstSong.h / 2 - (workout.y + workout.h / 2 + m.TARGET_GAP)) < .001, 'Songs follow Workout with the exact native gap and no skipped banner');
              assert.deepEqual(fixed.map(([name]) => { const p = lookup(name); return [name, p.x, p.y, p.w, p.h]; }), fixed, 'New band does not move existing cover/CTA/bookmark');
              const cta35 = lookup('preview-workout-cta'), fits35 = panel.y - panel.h / 2 + 24 + head.h + m.TARGET_GAP + cta35.h + m.TARGET_GAP + button.h + m.TARGET_GAP + firstSong.h <= panel.y + panel.h / 2 - 24 - m.TARGET_MIN - m.TARGET_GAP;
              for (const p of [head, cta35, lookup('preview-bookmark'), button]) { assert.equal(!!p.scrollViewports, !fits35, `35 actual enlarged header plus own-row Workout/Shuffle/first-song fit: ${profile}`); if (!fits35) assert.equal(p.scrollViewports[0], firstSong.scrollViewports[0]); }
              const startPaint = uploads.length, nativeIcon = painted(button), white = nativeIcon.shapes.filter(s => s.op === 'stroke' && s.color === '#fff'), paths = [[[-1, -.65], [-.5, -.65], [.5, .65], [1, .65]], [[-1, .65], [-.5, .65], [.5, -.65], [1, -.65]], [[.6, -1], [1, -.65], [.6, -.3]], [[.6, .3], [1, .65], [.6, 1]]];
              assert.equal(nativeIcon.text.length, 0, 'Actual icon-only paint has no embedded label'); assert.equal(white.length, 4, 'Actual uploaded glyph has four authored WHITE paths, not a fallback'); assert.ok(!nativeIcon.shapes.some(s => s.op === 'stroke' && s.color === api.palette.highlight), 'Callback plus unknown fact is unpressed');
              white.forEach((s, i) => { assert.equal(s.stroke, api.strokeWidth(m.ICON / 2 * .22, m)); assert.deepEqual(s.path.map(p => p.kind), paths[i].map((_, j) => j ? 'line' : 'move')); s.path.forEach((p, j) => p.p.forEach((value, axis) => assert.ok(Math.abs(value - button[axis ? 'h' : 'w'] / 2 - paths[i][j][axis] * m.ICON / 2) < .001))); });
              assert.ok(uploads.slice(startPaint).includes(button.tex) && button.nativePlateMat.params.get('uTex') === button.tex, 'The WHITE native icon paint is uploaded and bound, not glyph metadata');
              for (const target of menu.hands.targets) target.hover = false; button.target.hover = button.target.live = true; api.updateV2Common(scoped, .1); const tip = [...scoped.items].find(p => p.name === 'v2-tooltip'); assert.ok(!tip.hidden); assert.deepEqual(painted(tip).text.map(t => t.value), ['Shuffle Playlist']); button.target.hover = false; api.updateV2Common(scoped, .1); assert.ok(tip.hidden);
              const frozen = JSON.stringify(facts), songArray = facts.playlist.songs, startIntent = uploads.length; count = calls.length; tap(button); const intent = calls.at(-1); assert.equal(calls.length, count + 1); assert.ok(intent.length === 4 && intent[0] === 'shuffle' && intent[1] === facts.playlist.id && intent[2] === button && intent[3] === 'ray', 'Exact current playlist/native part/input forwarded synchronously'); assert.equal(uploads.length, startIntent); assert.equal(JSON.stringify(facts), frozen); assert.ok(Object.isFrozen(songArray) && songArray.every(Object.isFrozen)); assert.equal(facts.playlist.songs, songArray); ready();
              for (const shuffled of [undefined, false, true, true, false, null]) { const old = preview.parts.slice(), targets = old.map(p => p.target), textures = old.map(p => p.tex), previous = facts.playlist.shuffled === true, start = uploads.length; facts = freezeHome({ ...facts, playlist: { ...facts.playlist, shuffled } }); preview.update(facts); assert.ok(old.every((p, i) => preview.parts[i] === p && p.target === targets[i])); assert.deepEqual(old.filter((p, i) => p.tex !== textures[i]).map(p => p.name), previous !== (shuffled === true) ? ['preview-shuffle'] : [], 'Only a changed pressed fact repaints, compatible null/false/true retains native parts'); if (previous === (shuffled === true)) assert.equal(uploads.length, start); const strokes = painted(button).shapes.filter(s => s.op === 'stroke' && s.color === api.palette.highlight); assert.equal(strokes.length, shuffled === true ? 1 : 0); ready(); }
              if (profile !== 'mobile') for (const [name, list, action] of [['preview-mode-host:mode-a', 'preview-workout', 'selectMode'], ['preview-mod-parity:modifier/0', 'preview-workout', 'selectModifier']]) { const p = seekNative(name, list), before = JSON.stringify(facts), start = uploads.length, n = calls.length; tap(p); assert.equal(calls.length, n + 1); assert.equal(calls.at(-1)[0], action); if (action === 'selectMode') assert.ok(uploads.length > start, 'Current host-selected mode may replay decorative art'); else assert.equal(uploads.length, start, 'Native settings callbacks do not optimistically repaint or change loading/readiness'); assert.equal(JSON.stringify(facts), before); ready(); }
              if (profile === 'mobile') tap(lookup('preview-tab-workout'));
              for (const [provider, level] of [['aerobeat', 0], ['beatsaver', 4]]) {
                const difficulty = seekNative('preview-difficulty', 'preview-workout');
                const before = JSON.stringify(facts), n = calls.length;
                tap(difficulty); assert.equal(calls.length, n);
                const option = seekNative(`${provider}-${level}`, 'preview-difficulty-options'); tap(option);
                assert.equal(calls.length, n + 1);
                assert.deepEqual(calls.at(-1), ['setChoice', level || 'auto', provider, option, 'ray']);
                assert.equal(JSON.stringify(facts), before);
                assert.equal(lookup('preview-difficulty'), difficulty);
              }
              if (profile === 'mobile') { tap(lookup('preview-tab-playlist')); button = lookup('preview-shuffle'); }
              ready();
              for (const next of [freezeHome({ ...facts, mode: 'host:mode-a' }), freezeHome({ ...facts, settings: { ...facts.settings, difficulty: 5 } }), freezeHome({ ...facts, modifiers: facts.modifiers.map((c, i) => i ? c : { ...c, selected: !c.selected }) }), freezeHome({ ...facts, theme: { ...facts.theme, enabled: !facts.theme.enabled } }), freezeHome({ ...facts, playlist: { ...facts.playlist, songs: facts.playlist.songs.map((c, i) => i ? c : { ...c, settings: { ...c.settings, difficulty: 5 }, overridden: true }) } })]) { const old = preview.parts.slice(), targets = old.map(p => p.target), oldIcon = button.tex, oldCTA = lookup('preview-workout-cta').tex; const levelRows = f => f.playlist.songs.map(c => Boolean(c.settings && (c.settings.difficulty !== f.settings.difficulty || c.settings.charts !== f.settings.charts))), relayout = JSON.stringify(levelRows(facts)) !== JSON.stringify(levelRows(next)); facts = next; preview.update(facts); /* cd1v7: a song gaining/losing its own level line re-lays out the rows */ if (relayout) button = lookup('preview-shuffle'); if (!relayout) assert.ok(old.every((p, i) => preview.parts[i] === p && p.target === targets[i])); if (!relayout) { assert.equal(button.tex, oldIcon, 'Settings/overrides do not repaint unchanged Shuffle'); assert.equal(lookup('preview-workout-cta').tex, oldCTA, 'Supplied ready Workout never becomes Loading after host settings/overrides'); } else assert.equal(lookup('preview-workout-cta').disabled, false, 'Supplied ready Workout stays ready after a song level re-layout'); ready(); const start = uploads.length, n = calls.length, cta = lookup('preview-workout-cta'); tap(cta); const actual = calls.at(-1); assert.equal(calls.length, n + 1); assert.ok(actual.length === 4 && actual[0] === 'start' && actual[1] === facts.playlist.id && actual[2] === cta && actual[3] === 'ray'); assert.equal(uploads.length, start, 'Domain callback does not optimistically paint or invent loading'); }
              const beforeBusy = button.tex; facts = freezeHome({ ...facts, busy: true }); preview.update(facts); assert.ok(button.disabled && button.target.disabled && lookup('preview-workout-cta').disabled); assert.notEqual(button.tex, beforeBusy, 'Native disabled transition repaints Shuffle'); count = calls.length; tap(button); tap(lookup('preview-workout-cta')); assert.equal(calls.length, count); const busyParts = preview.parts.slice(), busyPaint = uploads.length; preview.update(facts); assert.ok(busyParts.every((p, i) => preview.parts[i] === p)); assert.equal(uploads.length, busyPaint);
              facts = freezeHome({ ...facts, busy: false, start: { ...facts.start, enabled: false } }); preview.update(facts); assert.ok(!button.disabled && lookup('preview-workout-cta').disabled && lookup('preview-workout-cta').target.disabled); count = calls.length; tap(lookup('preview-workout-cta')); assert.equal(calls.length, count, 'Explicit HOST start-disabled remains authoritative'); facts = freezeHome({ ...facts, start: { ...facts.start, enabled: true } }); preview.update(facts); ready();
              const old = preview.parts.slice(), staleSelect = button.target.onSelect, reveal = scoped.reveal, remove = scoped.remove; let staged = false, retired = 0;
              const reordered = freezeHome({ ...facts, playlist: { ...facts.playlist, id: 'shuffle:playlist/next', shuffled: true, songs: [facts.playlist.songs[2], facts.playlist.songs[0], facts.playlist.songs[1]].map((c, i) => i ? c : { ...c, settings: { difficulty: 1, charts: 'beatsaver', chartsLocked: false }, overridden: true }) } }), supplied = JSON.stringify(reordered);
              scoped.reveal = (parts, options) => { assert.ok(old.every(p => p.alive && !p.removing)); staged = true; return reveal(parts, options); }; scoped.remove = p => { if (old.includes(p)) { assert.ok(staged); retired++; } return remove(p); }; try { preview.update(reordered); } finally { scoped.reveal = reveal; scoped.remove = remove; } facts = reordered; assert.ok(staged && retired === old.length); button = lookup('preview-shuffle');
              assert.deepEqual(preview.parts.filter(p => p.name.startsWith('preview-song-shuffle:song/')).map(p => p.name), facts.playlist.songs.map(c => `preview-song-${c.id}`)); facts.playlist.songs.forEach(c => assert.equal(painted(lookup(`preview-song-${c.id}`)).text[0].value, `${c.overridden ? '• ' : ''}${c.title}`)); assert.equal(JSON.stringify(reordered), supplied); ready(); count = calls.length; staleSelect('ray'); assert.equal(calls.length, count); tap(button); assert.equal(calls.at(-1)[1], 'shuffle:playlist/next'); assert.equal(calls.at(-1)[2], button);
              const held = preview.parts.slice(), heldTicks = updates.size, heldItems = new Set(scoped.items); scoped.reveal = (parts, options) => { reveal(parts, options); throw new Error('Shuffle reveal sentinel'); }; try { assert.throws(() => preview.update(freezeHome({ ...facts, playlist: { ...facts.playlist, id: 'shuffle:failed' } })), /Shuffle reveal sentinel/); } finally { scoped.reveal = reveal; } assert.ok(held.every((p, i) => preview.parts[i] === p && p.alive && !p.removing)); assert.ok([...scoped.items].filter(p => !heldItems.has(p)).every(p => p.removing || !p.alive)); assert.equal(updates.size, heldTicks); tap(button); assert.equal(calls.at(-1)[1], facts.playlist.id, 'Failed candidate cannot replace the current playlist binding');
              const editorRetained = button.target.onSelect; tap(seekNative(`preview-song-${facts.playlist.songs[0].id}`)); assert.equal(lookup('preview-shuffle'), button, 'Approved35 retains the playlist native parts while the center changes'); count = calls.length; if (profile === 'mobile') { assert.ok(button.hidden && button.disabled); editorRetained('ray'); assert.equal(calls.length, count, 'Mobile retained playlist is input-inert behind center'); } else assert.ok(!lookup('preview-playlist').hidden, 'Wide playlist remains visible'); assert.ok(painted(lookup('preview-song-difficulty')).text.some(t => t.value === 'Easy ● BeatSaver'), 'Editor reads the supplied reordered song overrides, not a local shuffle'); tap(seekNative('preview-song-close', 'preview-editor')); if (profile === 'mobile') tap(lookup('preview-tab-playlist')); button = lookup('preview-shuffle'); ready();
              if (profile === 'mobile') { const hiddenSelect = button.target.onSelect; tap(lookup('preview-tab-workout')); assert.ok(!preview.parts.some(p => p.name === 'preview-shuffle')); count = calls.length; hiddenSelect('ray'); assert.equal(calls.length, count); tap(lookup('preview-tab-playlist')); button = lookup('preview-shuffle'); ready(); }
              // Oversized-header reflow replaces this Shuffle presenter's owner; settle it before native paging.
              facts = freezeHome({ ...facts, playlist: { ...facts.playlist, name: title } }); preview.update(facts); preview.reveal({ delay: 0 }); for (const part of preview.parts) part.show = part.want; button = lookup('preview-shuffle'); const oversized = lookup('preview-playlist-header'), viewport = oversized.scrollViewports?.[0]; assert.ok(viewport && oversized.h > viewport.h, `Measured oversized header required, not assumed: ${profile}/${oversized.h}/${viewport?.h}`); let advanceSteps = 0; const advance = lookup('preview-songs-down'); while (!button.hidden && !advance.disabled) { assert.ok(advanceSteps++ < 160); tap(advance); settle(); } assert.ok(button.hidden && button.disabled && button.target.disabled, `Scrolling away from the top must genuinely hide and disable Shuffle: ${JSON.stringify({ profile, button: { x: button.x, y: button.y, w: button.w, h: button.h, hidden: button.hidden, disabled: button.disabled, targetDisabled: button.target.disabled }, viewport: { x: viewport.x, y: viewport.y, w: viewport.w, h: viewport.h } })}`); const hiddenSeen = button.hidden; count = calls.length; tap(button); assert.equal(calls.length, count, 'Actually hidden oversized-header Shuffle cannot dispatch'); let movingSeen = false, partialSeen = false, reached = false, steps = 0;
              while (true) { if (wholeTarget(button)) { reached = true; break; } const up = lookup('preview-songs-up'); assert.ok(!up.disabled && steps++ < 160); tap(up); assert.ok(button.disabled && button.target.disabled); movingSeen = true; count = calls.length; tap(button); assert.equal(calls.length, count, 'Native moving Shuffle cannot dispatch'); for (let frame = 0; frame < 25; frame++) { now += 16; for (const fn of updates) if (!before.has(fn)) fn(); const v = button.scrollViewports[0], top = button.y - button.h / 2, bottom = button.y + button.h / 2; if (top < v.y && bottom > v.y || top < v.y + v.h && bottom > v.y + v.h) { partialSeen = true; assert.ok(button.disabled && button.target.disabled); const n = calls.length; tap(button); assert.equal(calls.length, n, 'Actual partial clip cannot dispatch Shuffle'); } } }
              assert.ok(hiddenSeen && movingSeen && partialSeen && reached, `Actual oversized hidden/motion/partial/whole Shuffle states observed: ${profile}/${hiddenSeen}/${movingSeen}/${partialSeen}/${reached}`); const same = preview.parts.slice(), samePaint = uploads.length; preview.update(facts); assert.ok(same.every((p, i) => preview.parts[i] === p)); assert.equal(uploads.length, samePaint); const removedSelect = button.target.onSelect; preview.remove(); preview.remove(); count = calls.length; const afterRemoval = uploads.length; removedSelect('ray'); preview.update(facts); settle(); assert.equal(calls.length, count); assert.equal(uploads.length, afterRemoval); assert.equal(updates.size, baseline); assert.ok(chrome.alive && !chrome.removing);
            }
          } finally { scoped.dispose(); }
          assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
        }
      } finally { globalThis.performance = saved.performance; menu.xr.active = saved.xr; }
    }
    console.log('Preview supplied theme hover/hover-only mode detail/two-column modifiers/Scoreboard/atomic playlist and song choices/actual viewport/variable-height scrolling/retained-paint/staged-lifetime checks passed (source-only).');
    // b7z/hft exercise the public bodies in this same real-kit/canvas fixture.
    {
      const saved = { performance: globalThis.performance, xr: menu.xr.active, width: globalThis.innerWidth, height: globalThis.innerHeight, drawImage: draw.drawImage }, artCalls = []; let now = 1000; globalThis.performance = { now: () => now }; draw.drawImage = (...args) => artCalls.push(args);
      const pauseKeys = [['resume', 'pause-resume'], ['restartSong', 'pause-restart'], ['nextSong', 'pause-next'], ['recalibrate', 'pause-recalibrate'], ['exitWorkout', 'pause-exit']];
      const pauseModel = freezeHome({ playlist: { id: 'host:playlist/a?', name: 'Host set' }, song: { id: 'host:song/z?', title: 'Host song', artist: 'Host artist', artwork: { width: 32, height: 32 }, time: 'Host time', position: 'Host pos', progress: .37 }, pausedLabel: 'Paused', score: 'Host score', controls: Object.fromEntries(pauseKeys.map(([key]) => [key, { label: ({ resume: 'Resume', restartSong: 'Restart song', nextSong: 'Next song', recalibrate: 'Recalibrate', exitWorkout: 'Exit workout' })[key], enabled: true, disabled: false }])), channels: ['Music', 'SFX'].map((label, i) => ({ id: `host:channel/${i}?`, label, value: `A${i}`, enabled: true, disabled: false, canDecrease: true, canIncrease: true })), busy: false, disabled: false });
      const resultsModel = freezeHome({ playlistId: 'host:results/playlist?', title: 'Host set', status: 'Host status', stats: Array.from({ length: 6 }, (_, i) => ({ id: `host:stat/${i}?`, label: `Stat ${i}`, value: `Val ${i}`, emphasis: i === 3 })), accountLine: 'Host athlete line', friendLine: 'Host friend line', playAgain: { available: true }, busy: false, disabled: false });
      try {
        for (const [profile, width, height] of [['desktop', 1600, 1000], ['mobile', 390, 844], ['vr', 1280, 800]]) {
          globalThis.innerWidth = width; globalThis.innerHeight = height; menu.xr.active = profile === 'vr';
          for (const kind of ['pause', 'results']) {
            const scoped = api.createKit(menu, pc, { profile }), m = scoped.metrics, L = scoped.layout, model = kind === 'pause' ? pauseModel : resultsModel, create = kind === 'pause' ? createPauseScreen : createResultsScreen;
            try {
              const chrome = scoped.add({ name: 'workout-host-chrome', kind: 'plate', x: 800, y: 40, w: 75, h: 75, keep: true, noMat: true }); api.hoverTip(scoped, chrome, 'Host'); const baseline = updates.size, before = new Set(updates), calls = [], actions = Object.fromEntries((kind === 'pause' ? [...pauseKeys.map(([key]) => key), 'decreaseAudio', 'increaseAudio'] : ['playAgain', 'home']).map(key => [key, (...args) => calls.push([key, ...args])]));
              const s = create({ kit: scoped, menu }, { model, actions }); s.reveal({ delay: 0 });
              if (kind === 'pause') checkDisc(s, model, 'pause-song');
              // Pause/Results reveal and staged reflows start owners SHOW0; settle current visibility before native input only.
              const find = name => { const p = s.parts.find(p => p.name === name); assert.ok(p, `${kind}/${profile}: ${name}`); return p; }, select = p => { assert.ok(p.target); for (const part of s.parts) part.show = part.want; p.show = p.want = 1; p.target.onSelect('ray'); }, settle = sample => { for (let i = 0; i < 8; i++) { now += 50; for (const fn of updates) if (!before.has(fn)) fn(); sample?.(); } };
              const arrow = direction => s.parts.find(p => p.name === (kind === 'pause' ? `pause-body-${direction}` : `results-${direction}`));
              const whole = p => !p.scrollViewports || p.scrollViewports.every(v => p.x - p.w / 2 >= v.x - .01 && p.x + p.w / 2 <= v.x + v.w + .01 && p.y - p.h / 2 >= v.y - .01 && p.y + p.h / 2 <= v.y + v.h + .01);
              const rewind = () => { let n = 0; while (arrow('up') && !arrow('up').disabled) { assert.ok(n++ < 160); select(arrow('up')); settle(); } };
              const seek = name => { rewind(); const p = find(name); let n = 0; while (!whole(p)) { assert.ok(arrow('down') && !arrow('down').disabled && n++ < 160, `${name}: reachable whole native control`); select(arrow('down')); settle(); } return p; };
              const intent = expected => { const actual = calls.at(-1); assert.ok(actual?.length === expected.length && actual.every((v, i) => v === expected[i]), `${kind}/${profile}: exact synchronous named ID/part/input intent`); };
              const native = (p, expected) => { assert.ok(!p.hidden && !p.disabled && !p.target.disabled && whole(p)); const n = calls.length, start = uploads.length; select(p); assert.equal(calls.length, n + 1); intent(expected); assert.equal(uploads.length, start, 'Native host intent does not optimistically paint domain state'); };
              const metadata = () => { for (const p of s.parts.filter(p => p.scrollViewports)) { const v = p.scrollViewports[0], rects = [], rect = draw.rect; draw.rect = (...args) => { rects.push(args); return rect.apply(draw, args); }; try { p.redraw(); } finally { draw.rect = rect; } const expected = [v.x - (p.x - p.w / 2), v.y - (p.y - p.h / 2), v.w, v.h]; assert.ok(rects.some(r => r.every((n, i) => Math.abs(n - expected[i]) < .001)), `${p.name}: actual native crop equals exposed viewport`); } };
              const footer = () => s.parts.filter(p => p.target && !p.scrollViewports && p !== arrow('up') && p !== arrow('down'));
              const bounds = () => { const panel = find(`${kind}-panel`); assert.ok(panel.y - panel.h / 2 >= L.centre.top - .01 && panel.y + panel.h / 2 <= L.centre.bottom + .01); for (const p of footer()) { assert.ok(p.w >= m.TARGET_MIN && p.h >= m.TARGET_MIN && p.x - p.w / 2 >= panel.x - panel.w / 2 - .01 && p.x + p.w / 2 <= panel.x + panel.w / 2 + .01); assert.ok(p.y - p.h / 2 >= panel.y - panel.h / 2 && p.y + p.h / 2 <= panel.y + panel.h / 2 - 24 + .01); } if (arrow('up')) { const v = s.parts.find(p => p.scrollViewports).scrollViewports[0], a = arrow('up'), b = arrow('down'); assert.ok(a.w >= m.TARGET_MIN && a.h >= m.TARGET_MIN && b.w >= m.TARGET_MIN && b.h >= m.TARGET_MIN); assert.ok(a.x + a.w / 2 + m.TARGET_GAP <= b.x - b.w / 2 + .01); assert.ok(a.y - a.h / 2 >= v.y + v.h + m.TARGET_GAP - .01); assert.ok(a.y + a.h / 2 + (kind === 'pause' ? 13 : m.TARGET_GAP) <= Math.min(...footer().map(p => p.y - p.h / 2)) + .01, `${kind}/${profile}: arrows stay above the source Pause divider/13px Exit clearance or Results live footer gap`); if (kind === 'pause') { const exit = find('pause-exit'), gap = exit.y - exit.h / 2 - Math.max(a.y + a.h / 2, b.y + b.h / 2); assert.ok(a.target && b.target && exit.target && gap >= m.TARGET_GAP - .001, `Pause/${profile}/${width}x${height}: native pager-to-Exit gap ${gap} must meet ${m.TARGET_GAP}; ${JSON.stringify({ up: { x: a.x, y: a.y, w: a.w, h: a.h }, down: { x: b.x, y: b.y, w: b.w, h: b.h }, exit: { x: exit.x, y: exit.y, w: exit.w, h: exit.h } })}`); } } };
              const walk = () => {
                rewind(); const rows = s.parts.filter(p => p.scrollViewports), texts = rows.flatMap(p => painted(p).text.map((t, i) => ({ p, t, key: `${p.id}/${i}` }))), seen = new Set();
                const sample = () => { for (const { p, t, key } of texts) { const v = p.scrollViewports[0], y = p.y - p.h / 2 + t.y; if (y - t.size * .95 >= v.y - .5 && y + t.size * .2 <= v.y + v.h + .5) seen.add(key); } }; sample(); let n = 0;
                while (arrow('down') && !arrow('down').disabled) { assert.ok(n++ < 160); select(arrow('down')); const count = calls.length; for (const p of rows.filter(p => p.target)) { assert.ok(p.disabled); select(p); } assert.equal(calls.length, count); settle(sample); for (const p of rows.filter(p => p.target && !whole(p))) { assert.ok(p.disabled && p.target.disabled); select(p); assert.equal(calls.length, count); } }
                assert.equal(seen.size, texts.length, `${kind}/${profile}: every full native ink line reached via actual scroll/tween`); metadata(); bounds();
              };
              const targeted = (next, expected) => { const old = s.parts.slice(), targets = old.map(p => p.target), changed = new Set(), originals = old.map(p => p.redraw); old.forEach((p, i) => { p.redraw = (...args) => { changed.add(p.name); return originals[i](...args); }; }); try { s.update(next); assert.ok(old.every((p, i) => s.parts[i] === p && p.target === targets[i]), 'Stable geometry retains native objects/targets'); assert.deepEqual([...changed].sort(), expected.slice().sort()); } finally { old.forEach((p, i) => { p.redraw = originals[i]; }); } };
              const identical = next => { const old = s.parts.slice(), state = old.map(p => [p.target, p.disabled, p.fade]), n = uploads.length; s.update(next); assert.equal(uploads.length, n, `${kind}/${profile}: identical clipped snapshot has zero uploads`); assert.ok(old.every((p, i) => s.parts[i] === p && p.target === state[i][0] && p.disabled === state[i][1] && p.fade === state[i][2])); };
              metadata(); bounds(); identical(model);
              let long, replacement;
              if (kind === 'pause') {
                const panel = find('pause-panel'), header = painted(find('pause-header')).text, song = painted(find('pause-song')).text, secondary = Math.round((m.BODY + m.TEXT_MIN) / 2);
                assert.ok(artCalls.some(args => args[0] === model.song.artwork), 'Native cover painter receives the actual supplied artwork'); assert.equal(panel.w, Math.min(900, profile === 'mobile' ? L.centre.w : L.width - 2 * L.inset)); assert.equal(panel.h, Math.min(650, L.centre.h)); if (L.centre.top + panel.h / 2 <= 523 && L.centre.bottom - panel.h / 2 >= 523) assert.equal(panel.y, 523);
                assert.equal(header.find(t => t.value === model.playlist.name).size, m.H3); assert.equal(header.find(t => t.value === model.score).size, m.H3); assert.equal(header.find(t => t.value === model.pausedLabel).size, m.TEXT_MIN); assert.equal(song.find(t => t.value === model.song.title).size, m.H2); for (const value of [model.song.artist, model.song.time, model.song.position]) assert.equal(song.find(t => t.value === value).size, secondary);
                for (const title of ['Enemy', 'Imagine Dragons – Enemy', 'Imagine Dragons – Enemy (Live)']) {
                  targeted({ ...model, song: { ...model.song, title } }, ['pause-song']);
                  const ink = painted(find('pause-song')).text.filter(t => t.x === 108 && t.y < 94);
                  assert.equal(ink.map(t => t.value).join(' '), title);
                  for (const line of ink) assert.equal(line.color, api.palette.text, `${profile} Pause title uses Up next text ink: ${title}`);
                }
                const dailyTitle = 'Green Day - Wake Me Up When September Ends';
                targeted({ ...model, song: { ...model.song, title: dailyTitle } }, ['pause-song']);
                const [first, second, artist] = painted(find('pause-song')).text;
                assert.equal(`${first.value} ${second.value}`, dailyTitle);
                assert.ok(first.size >= m.TEXT_MIN && second.size >= m.TEXT_MIN && second.y - first.y >= first.size);
                assert.equal(artist.value, model.song.artist); assert.ok(artist.y - second.y >= secondary);
                targeted(model, ['pause-song']);
                const buttons = pauseKeys.slice(0, 4).map(([, name]) => find(name)); assert.equal(buttons[0].y, buttons[1].y); assert.equal(buttons[2].y, buttons[3].y); assert.ok(buttons[0].x + buttons[0].w / 2 + 25 <= buttons[1].x - buttons[1].w / 2 + .01); assert.ok(buttons[0].y + buttons[0].h / 2 + m.TARGET_GAP <= buttons[2].y - buttons[2].h / 2 + .01); assert.equal(find('pause-exit').x, panel.x);
                for (const [key, name] of pauseKeys) { const p = seek(name); assert.ok(p.w >= m.TARGET_MIN && p.h >= m.TARGET_MIN); native(p, [key, model.playlist.id, model.song.id, p, 'ray']); }
                for (let i = 0; i < 2; i++) { const label = seek(`pause-audio-${i}`), value = find(`pause-audio-${i}-value`), left = seek(`pause-audio-${i}-left`), right = find(`pause-audio-${i}-right`); assert.ok(painted(label).text.every(t => t.size >= m.TEXT_MIN)); assert.equal(painted(value).text[0].size, m.BODY); const uploaded = uploads.length, valueInk = painted(value).text; assert.equal(valueInk[0].value, model.channels[i].value); assert.ok(valueInk.length && valueInk.every(t => t.color === api.palette.text), 'Actual native audio value ink uses the owning theme text color'); assert.ok(uploads.slice(uploaded).includes(value.tex)); assert.equal(value.nativePlateMat.params.get('uTex'), value.tex, 'Observed value paint is uploaded and bound to the native plate'); assert.ok(left.x + left.w / 2 <= value.x - value.w / 2 + .01 && value.x + value.w / 2 <= right.x - right.w / 2 + .01); assert.equal(left.y, right.y); if (profile === 'mobile') assert.ok(painted(find('pause-song')).text.find(t => t.value === model.song.time).y > painted(find('pause-song')).text.find(t => t.value === model.song.artist).y); native(left, ['decreaseAudio', model.channels[i].id, left, 'ray']); native(right, ['increaseAudio', model.channels[i].id, right, 'ray']); }
                if (profile === 'mobile') {
                  const phone = { ...model, playlist: { ...model.playlist, name: 'Harbour Circuit' }, pausedLabel: 'Paused', score: '945' };
                  s.update(phone);
                  assert.deepEqual(painted(find('pause-header')).text.map(t => t.value), ['Harbour Circuit', 'Paused', '945']);
                  s.update({ ...phone, score: '12345678' });
                  const [title, badge, score] = painted(find('pause-header')).text;
                  assert.equal(score.value, '12345678');
                  assert.ok(title.x + title.width < badge.x - badge.width / 2 && badge.x + badge.width / 2 < score.x - score.width);
                  s.update(model);
                }
                walk(); let live = { ...model, score: 'Next score' }; targeted(live, ['pause-header']); live = { ...live, song: { ...live.song, title: 'Next song' } }; targeted(live, ['pause-song']); live = { ...live, channels: live.channels.map((c, i) => i ? c : { ...c, value: 'Z0' }) }; targeted(live, ['pause-audio-0-value']); const retainedValue = find('pause-audio-0-value'), changedInk = painted(retainedValue).text; assert.equal(changedInk[0].value, 'Z0'); assert.ok(changedInk.every(t => t.color === api.palette.text) && uploads.includes(retainedValue.tex) && retainedValue.nativePlateMat.params.get('uTex') === retainedValue.tex, 'Retained host value change preserves actual uploaded theme text ink'); live = { ...live, channels: live.channels.map((c, i) => i ? c : { ...c, label: 'Sound' }) }; targeted(live, ['pause-audio-0']); identical(live);
                s.update(model); const nulls = { ...model, pausedLabel: null, score: null, song: { ...model.song, artist: null, artwork: null, time: null, position: null, progress: null }, channels: model.channels.map(c => ({ ...c, value: null })) }; s.update(nulls); assert.deepEqual(painted(find('pause-header')).text.map(t => t.value), [model.playlist.name]); let images = 0; const drawImage = draw.drawImage; draw.drawImage = () => { images++; }; let emptySong; try { emptySong = painted(find('pause-song')); } finally { draw.drawImage = drawImage; } assert.equal(images, 0); assert.deepEqual(emptySong.text.map(t => t.value), [model.song.title]); assert.ok(!emptySong.shapes.some(shape => shape.op === 'fill' && shape.color === api.palette.highlight && shape.path.some(p => p.kind === 'rect' && p.p[1] === find('pause-song').h - 22))); for (let i = 0; i < 2; i++) assert.equal(painted(find(`pause-audio-${i}-value`)).text.length, 0); identical(nulls);
                for (const patch of [{ busy: true }, { busy: undefined }, { disabled: true }, { disabled: undefined }]) { s.update({ ...model, ...patch }); const n = calls.length; for (const p of s.parts.filter(p => p.target && !p.name.startsWith('pause-body-'))) { assert.ok(p.disabled); select(p); } assert.equal(calls.length, n); }
                for (const [key, name] of pauseKeys) { s.update(model); const p = seek(name); for (const patch of [{ enabled: false }, { enabled: undefined }, { disabled: true }, { disabled: undefined }]) { s.update({ ...model, controls: { ...model.controls, [key]: { ...model.controls[key], ...patch } } }); const n = calls.length; assert.ok(p.disabled); select(p); assert.equal(calls.length, n); } }
                for (let i = 0; i < 2; i++) { s.update(model); seek(`pause-audio-${i}-left`); for (const [key, direction] of [['canDecrease', 'left'], ['canIncrease', 'right'], ['enabled', 'left'], ['disabled', 'right']]) for (const value of [key === 'disabled' ? true : false, undefined]) { s.update({ ...model, channels: model.channels.map((c, j) => i === j ? { ...c, [key]: value } : c) }); const p = find(`pause-audio-${i}-${direction}`), n = calls.length; assert.ok(p.disabled); select(p); assert.equal(calls.length, n); } }
                long = { ...model, channels: model.channels.map(c => ({ ...c, label: `Long ${c.label} supplied channel name` })) }; replacement = { ...model, playlist: { ...model.playlist, id: 'host:replacement/playlist' }, song: { ...model.song, id: 'host:replacement/song' }, channels: model.channels.map(c => ({ ...c, id: `replacement:${c.id}` })) };
              } else {
                const panel = find('results-panel'), cells = s.parts.filter(p => p.statId); assert.equal(panel.w, profile === 'mobile' ? L.centre.w : Math.min(900, L.width - 2 * L.inset, profile === 'vr' ? L.centre.w : 900)); assert.equal(cells.length, 6); assert.ok(!s.parts.some(p => p.name === 'results-home')); assert.equal(find('play-again').x, panel.x);
                if (profile !== 'mobile') { assert.equal(new Set(cells.map(p => p.x)).size, 3); assert.equal(new Set(cells.map(p => p.y)).size, 2); for (let row = 0; row < 2; row++) { const at = cells.slice(row * 3, row * 3 + 3); assert.ok(at.every(p => p.y === at[0].y)); assert.ok(at[0].x + at[0].w / 2 + 25 <= at[1].x - at[1].w / 2 + .01 && at[1].x + at[1].w / 2 + 25 <= at[2].x - at[2].w / 2 + .01); } }
                assert.equal(painted(find('results-title')).text[0].size, m.H2); assert.equal(painted(find('results-status')).text[0].size, m.TEXT_MIN); assert.equal(painted(find('results-account')).text[0].size, Math.max(30, m.BODY)); assert.equal(painted(find('results-friend')).text[0].size, m.TEXT_MIN);
                for (const stat of model.stats) { const p = cells.find(p => p.statId === stat.id), text = painted(p).text; assert.deepEqual(text.map(t => t.value), [stat.label, stat.value]); assert.equal(text[0].size, m.TEXT_MIN); assert.equal(text[1].size, m.BODY); assert.equal(text[1].color, stat.emphasis === true ? api.palette.highlight : api.palette.text); assert.ok(text.every(t => t.x >= 20 && t.x + t.width <= p.w - 20 + .01 && t.y + t.size * .2 <= p.h)); }
                const play = find('play-again'); native(play, ['playAgain', model.playlistId, play, 'ray']); walk(); let live = { ...model, stats: model.stats.map((c, i) => i ? c : { ...c, value: 'Alt 0' }) }; targeted(live, [cells[0].name]); live = { ...live, status: 'Next status' }; targeted(live, ['results-status']); live = { ...live, accountLine: 'Next athlete line' }; targeted(live, ['results-account']); live = { ...live, friendLine: 'Next friend line' }; targeted(live, ['results-friend']); identical(live);
                const nulls = { ...model, playlistId: null, title: null, status: null, accountLine: null, friendLine: null, stats: model.stats.map(c => ({ ...c, value: null, emphasis: undefined })), playAgain: { available: null } }; s.update(nulls); assert.ok(!s.parts.some(p => ['results-title', 'results-status', 'results-account', 'results-friend'].includes(p.name))); for (const p of s.parts.filter(p => p.statId)) assert.deepEqual(painted(p).text.map(t => t.value), [model.stats.find(c => c.id === p.statId).label]); const n = calls.length; assert.ok(find('play-again').disabled); select(find('play-again')); assert.equal(calls.length, n); identical(nulls);
                const paired = { ...model, home: { available: true } }; s.update(paired); bounds(); const home = find('results-home'), again = find('play-again'); assert.ok(home.x + home.w / 2 + 25 <= again.x - again.w / 2 + .01); native(home, ['home', home, 'ray']); native(again, ['playAgain', model.playlistId, again, 'ray']);
                for (const patch of [{ busy: true }, { disabled: true }, { playlistId: null }, { playlistId: '' }]) { s.update({ ...paired, ...patch }); const n = calls.length; assert.ok(find('play-again').disabled); select(find('play-again')); assert.equal(calls.length, n); if (patch.playlistId !== undefined) { assert.ok(!find('results-home').disabled); native(find('results-home'), ['home', find('results-home'), 'ray']); } }
                for (const key of ['home', 'playAgain']) for (const capability of [{ available: false }, { available: null }, { available: undefined }, { available: true, disabled: true }]) { s.update({ ...paired, [key]: capability }); const p = find(key === 'home' ? 'results-home' : 'play-again'), n = calls.length; assert.ok(p.disabled); select(p); assert.equal(calls.length, n); }
                long = { ...paired, title: 'Long host title '.repeat(18), status: 'Host status prose '.repeat(20), accountLine: 'Supplied athlete prose '.repeat(18), friendLine: 'Supplied comparison prose '.repeat(18), stats: Array.from({ length: 17 }, (_, i) => ({ id: `host:long-stat/${i}`, label: i ? `Label ${i}` : 'HOSTLABELTOKEN'.repeat(15), value: i ? `Value ${i}` : 'HOSTVALUETOKEN'.repeat(18), emphasis: i === 8 })) }; replacement = { ...paired, stats: model.stats.map(c => ({ ...c, id: `replacement:${c.id}` })), title: 'Changed height host title '.repeat(6) };
              }
              if (kind === 'results') {
                const song = { title: 'First', score: 1000, accuracy: 90, hits: 87, misses: 3, maxCombo: 42, bombs: 1, walls: 2, feverShare: .67 };
                const workout = { complete: true, name: 'Host set', seconds: 300, score: 2000, accuracy: 90, grade: 'A', maxCombo: 42,
                  songs: [song, { ...song, title: 'Second', feverShare: .25 }] };
                const finished = { ...model, workout, home: { available: true } };
                if (profile === 'mobile') {
                  for (const [w, h] of [[320, 568], [412, 810], [568, 320], [810, 412]]) {
                    globalThis.innerWidth = w; globalThis.innerHeight = h;
                    const phone = api.createKit(menu, pc), layout = phone.layout;
                    try {
                      const view = createResultsScreen({ kit: phone, menu }, { model: long, actions });
                      const get = name => view.parts.find(p => p.name === name);
                      for (const playlist of [false, true]) {
                        if (playlist) view.update({ ...finished, workout: { ...workout, calories: 50,
                          modifiers: [{ name: 'Test', note: 'Host note', multiplier: 1.2 }] } });
                        const panel = get(playlist ? 'results-grade-panel' : 'results-panel');
                        const last = playlist ? get('results-list-panel') : panel;
                        if (w > h) {
                          assert.equal(layout.profile, 'desktop');
                          if (playlist) assert.ok(panel.x + panel.w / 2 < last.x - last.w / 2);
                          else assert.equal(panel.w, Math.min(900, layout.width - 2 * layout.inset));
                          assert.equal(Boolean(get('play-again')), !playlist);
                          for (const p of playlist ? [get('results-home')] : [get('results-home'), get('play-again')]) {
                            assert.ok(p.target && !p.disabled && !p.hidden && whole(p));
                          }
                          continue;
                        }
                        for (const p of [panel, last]) assert.equal(p.w, layout.centre.w, `Results matches Pause width at ${w}x${h}`);
                        assert.equal(panel.y - panel.h / 2, layout.top + layout.inset);
                        assert.ok(Math.abs(last.y + last.h / 2 - layout.bottom + layout.inset) < .01);
                        assert.ok(!get('results-up') && !get('results-down') && !get('results-rail'));
                        const v = get(playlist ? 'results-song-0' : 'results-title').scrollViewports[0];
                        assert.ok(v.h > m.TARGET_MIN);
                        let bottom = v.y + v.h;
                        for (const p of view.parts.filter(p => p.target)) {
                          assert.ok(!p.disabled && !p.hidden && p.h >= m.TARGET_MIN && p.w === v.w);
                          assert.ok(p.y - p.h / 2 >= bottom + m.TARGET_GAP - .01);
                          bottom = p.y + p.h / 2;
                        }
                        assert.ok(bottom <= layout.bottom - layout.inset);
                        assert.ok(get('results-home').target);
                        assert.equal(Boolean(get('play-again')), !playlist);
                        if (playlist) {
                          const row = get('results-song-0');
                          assert.ok(painted(row).text.some(t => t.value === 'Best combo'));
                          view.reveal({ delay: 0 });
                          for (const p of view.parts) p.show = 1;
                          settle(() => assert.equal(row.fade * (row.disabled ? .45 : 1), 1,
                            `Only the overflow edge fades at ${w}x${h}`));
                        }
                      }
                      view.remove();
                    } finally { phone.dispose(); globalThis.innerWidth = width; globalThis.innerHeight = height; }
                  }
                }
                s.update(finished);
                for (const [i, share] of ['67%', '25%'].entries()) {
                  const text = painted(find(`results-song-${i}`)).text.map(t => t.value);
                  assert.deepEqual(text.slice(-12), ['Hits', '87', 'Misses', '3', profile === 'mobile' ? 'Best c…' : 'Best combo', '42', 'Bombs', '1', 'Walls', '2', 'Fever', share], `${profile}: song details before input`);
                }
                const row = find('results-song-0');
                for (const coverTexture of [{}, {}]) {
                  const cover = { width: 256, height: 256, coverTexture };
                  const painted = uploads.length;
                  s.update({ ...finished, workout: { ...workout, songs: [{ ...song, cover }, workout.songs[1]] } });
                  assert.equal(uploads.length, painted + 1, 'a late cover repaints only its own song row');
                  assert.equal(find('results-song-0'), row, 'late artwork does not replay the reveal');
                  assert.equal(row.plateMat.params.get('uCover'), coverTexture, 'redraw binds the current cover');
                }
                const home = find('results-home');
                assert.deepEqual(footer().map(p => p.name), ['results-home']);
                assert.ok(home.x > find('results-list-panel').x);
                native(home, ['home', home, 'ray']);
                s.update({ ...finished, busy: true });
                assert.ok(home.disabled && home.target.disabled);
              }
              s.update(long); walk(); identical(long);
              // Preserve the actual nonzero scroll offset through both staged failure paths.
              rewind(); if (arrow('down') && !arrow('down').disabled) { select(arrow('down')); settle(); } const old = s.parts.slice(), positions = old.map(p => [p.x, p.y, p.disabled]), ticks = updates.size, add = scoped.add, reveal = scoped.reveal; let allocated = [], count = 0;
              const rollback = () => { assert.ok(old.every((p, i) => s.parts[i] === p && p.alive && !p.removing && p.x === positions[i][0] && p.y === positions[i][1] && p.disabled === positions[i][2])); assert.ok(allocated.every(p => !p.alive || p.removing)); assert.equal(updates.size, ticks); identical(long); };
              scoped.add = spec => { if (++count === 5) throw new Error('Workout allocation sentinel'); const p = add(spec); allocated.push(p); return p; }; try { assert.throws(() => s.update(replacement), /Workout allocation sentinel/); } finally { scoped.add = add; } rollback();
              allocated = []; scoped.add = spec => { const p = add(spec); allocated.push(p); return p; }; scoped.reveal = () => { throw new Error('Workout reveal sentinel'); }; try { assert.throws(() => s.update(replacement), /Workout reveal sentinel/); } finally { scoped.add = add; scoped.reveal = reveal; } rollback();
              let staged = false, retired = 0; const remove = scoped.remove; scoped.reveal = (parts, options) => { assert.ok(old.every(p => p.alive && !p.removing)); staged = true; return reveal(parts, options); }; scoped.remove = p => { if (old.includes(p)) { assert.ok(staged); retired++; } return remove(p); }; try { s.update(replacement); } finally { scoped.reveal = reveal; scoped.remove = remove; } assert.ok(staged); assert.equal(retired, old.length); assert.equal(new Set(menu.hands.targets.map(t => t.name)).size, menu.hands.targets.length);
              let n = calls.length; for (const p of old.filter(p => p.target)) select(p); assert.equal(calls.length, n); const final = s.parts.slice(); s.remove(); s.remove(); for (const p of final.filter(p => p.target)) select(p); assert.equal(calls.length, n); assert.ok(final.every(p => !p.alive || p.removing)); assert.equal(updates.size, baseline); assert.ok(chrome.alive && !chrome.removing);
              const missing = create({ kit: scoped, menu }, { model: kind === 'pause' ? model : { ...model, home: { available: true } }, actions: {} }); for (const p of missing.parts.filter(p => p.target && !/-(up|down)$/.test(p.name))) { assert.ok(p.disabled); select(p); } assert.equal(calls.length, n); missing.remove(); missing.remove(); assert.equal(updates.size, baseline);
              if (kind === 'pause' && profile === 'mobile') {
                // Automatic phone sizing reclaims both bars; explicit mobile below retains its pager.
                for (const [w, h] of [[320, 568], [412, 810], [568, 320], [810, 412]]) {
                  globalThis.innerWidth = w; globalThis.innerHeight = h;
                  const phone = api.createKit(menu, pc);
                  try {
                    const view = createPauseScreen({ kit: phone, menu }, { model, actions });
                    const get = name => view.parts.find(p => p.name === name);
                    const panel = get('pause-panel'), layout = phone.layout;
                    if (w > h) {
                      assert.equal(layout.profile, 'desktop');
                      assert.equal(panel.h, Math.min(650, layout.centre.h));
                      assert.equal(get('pause-resume').y, get('pause-restart').y);
                      assert.ok(get('pause-resume').x < get('pause-restart').x);
                      assert.ok(view.parts.every(whole));
                      view.remove();
                      continue;
                    }
                    assert.equal(panel.h, layout.height - 2 * layout.inset);
                    assert.equal(panel.y - panel.h / 2, layout.top + layout.inset);
                    assert.equal(panel.w, layout.centre.w);
                    assert.ok(!get('pause-body-up') && !get('pause-body-down'));
                    if (w === 412 && h === 810) {
                      // Ocean crossed the 1.8-deep backing 666px below center on a 1620px capture.
                      assert.ok(view.parts.every(p => p.depth > 0 && p.depth * 810 < 1.8 * 666));
                      assert.ok(get('pause-exit').depth < panel.depth);
                    }
                    assert.ok(view.parts.every(whole));
                    const targets = view.parts.filter(p => p.target);
                    assert.equal(targets.length, 9);
                    for (const p of targets) {
                      assert.ok(!p.hidden && !p.disabled && !p.target.disabled && p.h >= m.TARGET_MIN && p.w >= m.TARGET_MIN, p.name);
                      assert.ok(p.y + p.h / 2 <= layout.bottom - layout.inset);
                    }
                    const rows = ['pause-song', 'pause-resume', 'pause-restart', 'pause-next', 'pause-recalibrate', 'pause-audio-0', 'pause-exit'].map(get);
                    rows.slice(1).forEach((p, i) => assert.ok(p.y - p.h / 2 >= rows[i].y + rows[i].h / 2 + m.TARGET_GAP - .01));
                    view.update({ ...model, resumeCountdown: { label: '3', progress: .25 } });
                    assert.deepEqual(view.parts.map(p => p.name), ['resume-countdown']);
                    view.remove();
                  } finally { phone.dispose(); }
                }
                // xqm.14: six reported windows, real Pause targets/pager, same native fixture.
                try { for (const [affectedWidth, affectedHeight] of [[390, 844], [360, 780], [430, 932], [768, 1024], [1024, 768], [900, 900]]) {
                  globalThis.innerWidth = affectedWidth; globalThis.innerHeight = affectedHeight; const view = createPauseScreen({ kit: scoped, menu }, { model: pauseModel, actions }); view.reveal({ delay: 0 }); for (let frame = 0; frame < 8; frame++) for (const fn of before) fn(.1);
                  const up = view.parts.find(p => p.name === 'pause-body-up'), down = view.parts.find(p => p.name === 'pause-body-down'), exit = view.parts.find(p => p.name === 'pause-exit'); assert.ok(up?.target && down?.target && exit?.target, `Pause/mobile/${affectedWidth}x${affectedHeight}: observed overflow has real paging/Exit targets`); const gap = exit.y - exit.h / 2 - Math.max(up.y + up.h / 2, down.y + down.h / 2); assert.ok(gap >= m.TARGET_GAP - .001 && [up, down, exit].every(p => p.w >= m.TARGET_MIN && p.h >= m.TARGET_MIN), `Pause/mobile/${affectedWidth}x${affectedHeight}: actual gap${gap} vs${m.TARGET_GAP}, floors${m.TARGET_MIN}; ${JSON.stringify([up, down, exit].map(p => ({ name: p.name, x: p.x, y: p.y, w: p.w, h: p.h, hidden: p.hidden, disabled: p.disabled, targetDisabled: p.target.disabled })))}`);
                  const original = view.parts.slice(), targets = original.map(p => p.target), start = uploads.length; view.update(pauseModel); assert.equal(uploads.length, start); assert.ok(original.every((p, i) => view.parts[i] === p && p.target === targets[i])); let pages = 0; while (!down.disabled) { assert.ok(pages++ < 160); select(down); settle(); } const endpoint = view.parts.find(p => p.name === 'pause-audio-1-right'); assert.ok(endpoint?.target && whole(endpoint) && !endpoint.hidden && !endpoint.disabled && !endpoint.target.disabled, `Pause/mobile/${affectedWidth}x${affectedHeight}: last supplied audio target remains wholly reachable`);
                  view.update({ ...pauseModel, busy: true }); const count = calls.length; assert.ok(exit.disabled && exit.target.disabled); select(exit); assert.equal(calls.length, count); view.update(pauseModel); assert.ok(!exit.disabled && !exit.target.disabled && whole(exit)); const stale = exit.target.onSelect; view.remove(); view.remove(); stale('ray'); assert.equal(calls.length, count); assert.equal(updates.size, baseline); assert.ok(chrome.alive && !chrome.removing);
                } } finally { globalThis.innerWidth = width; globalThis.innerHeight = height; }
              }
            } finally { scoped.dispose(); }
            assert.ok(menu.hands.targets.length === 1 && menu.hands.targets[0] === hostTarget); assert.equal(updates.size, 0);
          }
        }
        // A real automatic-profile kit changes metrics/layout with actual XR, not a fake DTO.
        globalThis.innerWidth = 1600; globalThis.innerHeight = 1000;
        for (const [create, model] of [[createPauseScreen, pauseModel], [createResultsScreen, resultsModel]]) {
          menu.xr.active = false; const scoped = api.createKit(menu, pc);
          try { const s = create({ kit: scoped, menu }, { model, actions: {} }); s.reveal({ delay: 0 }); const old = s.parts.slice(), reveal = scoped.reveal; let staged = false; scoped.reveal = (parts, options) => { assert.ok(old.every(p => p.alive && !p.removing)); staged = true; return reveal(parts, options); }; try { menu.xr.active = true; s.update(model); } finally { scoped.reveal = reveal; } assert.ok(staged && old.every(p => p.removing || !p.alive) && s.parts.every(p => !old.includes(p))); s.remove(); s.remove(); } finally { scoped.dispose(); } assert.ok(menu.hands.targets.length === 1 && menu.hands.targets[0] === hostTarget); assert.equal(updates.size, 0);
        }
      } finally { globalThis.performance = saved.performance; menu.xr.active = saved.xr; globalThis.innerWidth = saved.width; globalThis.innerHeight = saved.height; draw.drawImage = saved.drawImage; }
    }
    console.log('Pause/Results public native host-only intents/unknowns/role-grid-footer/actual scrolling/retained-paint/staged-rollback/profile-lifetime checks passed (source-only).');
    // 4cz/gj0: the existing Unit context remains synthetic, not a second camera.
    // Record only missing host/canvas protocol calls; depth-formula proof is NOT physical world placement.
    {
      const saved = { performance: globalThis.performance, xr: menu.xr.active, width: globalThis.innerWidth, height: globalThis.innerHeight, rayAt: menu.context.rayAt, drawImage: draw.drawImage, strokeText: draw.strokeText }, rays = [], images = [], strokes = []; let now = 1000;
      globalThis.performance = { now: () => now }; menu.context.rayAt = (x, y) => { rays.push([x, y]); return new UnitVec3(0, 0, -.8); }; draw.drawImage = (...args) => images.push(args); draw.strokeText = (value, x, y) => strokes.push({ value, x, y, font: draw.font });
      const playingModel = freezeHome({ playlistId: 'host:playing/playlist?', songId: 'host:playing/song?', playlist: 'Host list', title: 'Host song', artist: 'Host artist', position: 'Host pos', time: 'Host time', next: 'Host next', artwork: { width: 32, height: 32 }, progress: .37, difficulty: { label: 'Level', dots: [true, false, null, true] }, scoreLabel: 'Score', score: '321', comboLabel: 'Combo', combo: '×7', playfield: { left: 400, right: 1200 }, mode: 'flow', feedback: { label: 'Great', side: 'left', visible: true, tone: 'highlight', opacity: .6, scale: 1.2 }, glance: { panelOpacity: .7, pauseOpacity: .8 }, pause: { label: 'Pause', enabled: true, disabled: false }, busy: false, disabled: false });
      const betweenKeys = [['retry', 'between-retry'], ['skipSong', 'between-skip'], ['exitWorkout', 'between-exit']];
      const betweenModel = freezeHome({ playlistId: 'host:between/playlist?', song: { id: 'host:between/song?', title: 'Host song', subtitle: 'Host artist/time', artwork: { width: 32, height: 32 } }, phase: 'loading', heading: 'Up next', positionLabel: 'Host position', status: { label: 'Host label', percent: '73%', hint: 'Host hint', progress: .31 }, lastSong: { heading: 'Host last song', group: 'Host group', stats: Array.from({ length: 3 }, (_, i) => ({ id: `host:between/stat-${i}?`, label: `Stat ${i}`, value: `Val ${i}`, emphasis: i === 2 })) }, controls: Object.fromEntries(betweenKeys.map(([key]) => [key, { label: ({ retry: 'Retry', skipSong: 'Skip song', exitWorkout: 'Exit workout' })[key], enabled: true, disabled: false }])), busy: false, disabled: false });
      try {
        for (const [profile, width, height] of [['desktop', 1600, 1000], ['mobile', 390, 844], ['vr', 1280, 800]]) {
          globalThis.innerWidth = width; globalThis.innerHeight = height; menu.xr.active = profile === 'vr';
          if (profile === 'mobile') {
            for (const [w, h] of [[320, 568], [412, 810], [568, 320], [810, 412]]) {
              globalThis.innerWidth = w; globalThis.innerHeight = h;
              const phone = api.createKit(menu, pc), L = phone.layout, m = phone.metrics;
              const previousWindow = globalThis.window;
              globalThis.window = new EventTarget();
              try {
                const actions = Object.fromEntries(betweenKeys.map(([key]) => [key, () => {}]));
                const view = createBetweenScreen({ kit: phone, menu }, { model: betweenModel, actions });
                const get = name => view.parts.find(p => p.name === name);
                for (const [phase, count] of [['loading', 1], ['ready', 1], ['queued', 2], ['error', 3]]) {
                  view.update({ ...betweenModel, phase });
                  const panel = get('between-panel'), progress = get('between-progress');
                  assert.ok(painted(progress).text.some(t => t.value === '73%'));
                  const controls = () => view.parts.filter(p => p.target && !p.name.startsWith('between-body-'));
                  const targets = controls();
                  assert.equal(targets.length, count);
                  if (w > h) {
                    assert.equal(L.profile, 'desktop');
                    assert.equal(panel.h, Math.min(650, L.centre.h));
                    assert.equal(panel.w, Math.min(900, L.width - 2 * L.inset));
                    assert.equal(panel.depth, 1.8);
                  } else {
                    assert.equal(panel.h, L.height - 2 * L.inset);
                    assert.equal(panel.y - panel.h / 2, L.top + L.inset);
                    assert.equal(panel.w, L.centre.w);
                    assert.ok(!get('between-body-up') && !get('between-body-down'));
                    // Like Pause: at menu depth the ocean crossed the full-height backing and footer.
                    assert.ok(view.parts.every(p => p.depth > 0 && p.depth * 810 < 1.8 * 666), `${phase} depth at ${w}x${h}`);
                    assert.ok(get('between-exit').depth < panel.depth);
                    const v = progress.scrollViewports[0];
                    let bottom = v.y + v.h;
                    for (const p of targets) {
                      assert.ok(!p.disabled && !p.hidden && p.h >= m.TARGET_MIN && p.w === v.w);
                      assert.ok(p.y - p.h / 2 >= bottom + m.TARGET_GAP - .01);
                      bottom = p.y + p.h / 2;
                    }
                    assert.ok(bottom <= L.bottom - L.inset);
                  }
                  // Rotate the mounted screen without another host snapshot, then restore it.
                  for (const [width, height] of [[h, w], [w, h]]) {
                    globalThis.innerWidth = width; globalThis.innerHeight = height;
                    window.dispatchEvent(new Event('resize'));
                    const frame = phone.layout, header = get('between-header');
                    assert.ok(!header.hidden && header.y - header.h / 2 >= frame.top + frame.inset, `${phase} header at ${width}x${height}`);
                    const buttons = controls();
                    assert.equal(buttons.length, count);
                    for (const p of buttons) {
                      assert.ok(!p.disabled && !p.hidden && p.y - p.h / 2 >= frame.top + frame.inset && p.y + p.h / 2 <= frame.bottom - frame.inset, `${p.name} at ${width}x${height}`);
                    }
                    // Remounted at the new profile: forward only while portrait.
                    assert.equal(get('between-panel').depth, width < height ? 1.8 * .75 : 1.8, `${phase} panel depth at ${width}x${height}`);
                  }
                }
                view.remove();
              } finally {
                if (previousWindow === undefined) delete globalThis.window; else globalThis.window = previousWindow;
                phone.dispose();
              }
            }
            globalThis.innerWidth = width; globalThis.innerHeight = height;
          }
          for (const kind of ['playing', 'between']) {
            const scoped = api.createKit(menu, pc, { profile }), m = scoped.metrics, L = scoped.layout, model = kind === 'playing' ? playingModel : betweenModel, create = kind === 'playing' ? createPlayingScreen : createBetweenScreen;
            try {
              const chrome = scoped.add({ name: 'transition-host-chrome', kind: 'plate', x: 800, y: 40, w: 75, h: 75, keep: true, noMat: true }); api.hoverTip(scoped, chrome, 'Host'); const baseline = updates.size, before = new Set(updates), calls = [], actions = Object.fromEntries((kind === 'playing' ? ['pause'] : betweenKeys.map(([key]) => key)).map(key => [key, (...args) => calls.push([key, ...args])]));
              const webcam = kind === 'playing' && profile === 'desktop';
              const kit = webcam ? { __proto__: scoped, ctx: { ...scoped.ctx, camera: { camera: { fov: 48, aspectRatio: 1.6 } },
                pxAt: depth => 2 * depth * Math.tan(20 * Math.PI / 180) / 1000 } } : scoped;
              const s = create({ kit, menu }, { model, actions }); s.reveal({ delay: 0 });
              if (kind === 'between') checkDisc(s, model, 'between-song');
              // Playing/Between staged owners remain SHOW0 without kit ticks; settle CURRENT visibility before native input.
              const find = name => { const p = s.parts.find(p => p.name === name); assert.ok(p, `${kind}/${profile}: ${name}`); return p; }, select = p => { assert.ok(p.target); for (const part of s.parts) part.show = part.want; p.show = p.want = 1; p.target.onSelect('ray'); }, settle = sample => { for (let i = 0; i < 8; i++) { now += 50; for (const fn of updates) if (!before.has(fn)) fn(); sample?.(); } };
              const arrow = direction => s.parts.find(p => p.name === (kind === 'playing' ? `hud-${direction}` : `between-body-${direction}`)), footer = () => s.parts.filter(p => p.target && p !== arrow('up') && p !== arrow('down'));
              const rewind = () => { let n = 0; while (arrow('up') && !arrow('up').disabled) { assert.ok(n++ < 180); select(arrow('up')); settle(); } };
              const intent = expected => { const actual = calls.at(-1); assert.ok(actual?.length === expected.length && actual.every((v, i) => v === expected[i]), `${kind}/${profile}: exact synchronous named actual-ID/part/input request`); };
              const native = (p, key, source = model) => { assert.ok(!p.hidden && !p.disabled && !p.target.disabled); const n = calls.length, start = uploads.length; select(p); assert.equal(calls.length, n + 1); intent([key, source.playlistId, kind === 'playing' ? source.songId : source.song.id, p, 'ray']); assert.equal(uploads.length, start, 'Intent does not optimistically repaint host facts'); };
              const metadata = () => { for (const p of s.parts.filter(p => p.scrollViewports)) { const v = p.scrollViewports[0], rects = [], rect = draw.rect; draw.rect = (...args) => { rects.push(args); return rect.apply(draw, args); }; try { p.redraw(); } finally { draw.rect = rect; } const expected = [v.x - (p.x - p.w / 2), v.y - (p.y - p.h / 2), v.w, v.h]; assert.ok(rects.some(r => r.every((n, i) => Math.abs(n - expected[i]) < .001)), `${p.name}: metadata equals actual native crop`); } };
              const bounds = () => { const panel = find(kind === 'playing' ? 'hud-panel' : 'between-panel'), top = kind === 'playing' ? L.top + L.inset : L.centre.top, bottom = kind === 'playing' ? L.bottom - L.inset : L.centre.bottom; assert.ok(panel.y - panel.h / 2 >= top - .01 && panel.y + panel.h / 2 <= bottom + .01); for (const p of footer()) { assert.ok(p.w >= m.TARGET_MIN && p.h >= m.TARGET_MIN && p.y + p.h / 2 <= bottom + .01 && p.y - p.h / 2 >= top - .01); assert.ok(p.x - p.w / 2 >= panel.x - panel.w / 2 - .01 && p.x + p.w / 2 <= panel.x + panel.w / 2 + .01); } const sorted = footer().slice().sort((a, b) => a.y - b.y || a.x - b.x); for (let i = 1; i < sorted.length; i++) { const a = sorted[i - 1], b = sorted[i]; assert.ok(a.y + a.h / 2 + m.TARGET_GAP <= b.y - b.h / 2 + .01 || a.x + a.w / 2 + m.TARGET_GAP <= b.x - b.w / 2 + .01); } if (arrow('up')) { const v = s.parts.find(p => p.scrollViewports).scrollViewports[0], a = arrow('up'), b = arrow('down'); assert.ok(a.w >= m.TARGET_MIN && a.h >= m.TARGET_MIN && b.w >= m.TARGET_MIN && b.h >= m.TARGET_MIN); assert.ok(a.x + a.w / 2 + m.TARGET_GAP <= b.x - b.w / 2 + .01); assert.ok(a.y - a.h / 2 >= v.y + v.h + m.TARGET_GAP - .01); const end = kind === 'playing' ? panel.y + panel.h / 2 : Math.min(...footer().map(p => p.y - p.h / 2)); assert.ok(a.y + a.h / 2 + (kind === 'playing' ? 12 : m.TARGET_GAP) <= end + .01); } };
              const identical = next => { const old = s.parts.slice(), state = old.map(p => [p.target, p.disabled, p.fade]), start = uploads.length; s.update(next); assert.equal(uploads.length, start, `${kind}/${profile}: fresh identical clipped snapshot uploads zero textures`); assert.ok(old.every((p, i) => s.parts[i] === p && p.target === state[i][0] && p.disabled === state[i][1] && p.fade === state[i][2])); };
              const targeted = (next, expected) => { const old = s.parts.slice(), targets = old.map(p => p.target), changed = new Set(), originals = old.map(p => p.redraw); old.forEach((p, i) => { p.redraw = (...args) => { changed.add(p.name); return originals[i](...args); }; }); try { s.update(next); assert.ok(old.every((p, i) => s.parts[i] === p && p.target === targets[i])); assert.deepEqual([...changed].sort(), expected.slice().sort()); } finally { old.forEach((p, i) => { p.redraw = originals[i]; }); } };
              const walk = () => { rewind(); const rows = s.parts.filter(p => p.scrollViewports), text = rows.flatMap(p => painted(p).text.map((t, i) => ({ p, t, key: `${p.id}/${i}` }))), seen = new Set(); assert.ok(rows.every(p => !p.target), 'Clipped content is informational, never an off-list action'); const sample = () => { for (const { p, t, key } of text) { const v = p.scrollViewports[0], y = p.y - p.h / 2 + t.y; if (y - t.size * .95 >= v.y - .5 && y + t.size * .2 <= v.y + v.h + .5) seen.add(key); } }; sample(); let n = 0; while (arrow('down') && !arrow('down').disabled) { assert.ok(n++ < 180); const count = calls.length; select(arrow('down')); assert.equal(calls.length, count); assert.ok(footer().every(p => !p.disabled), 'Full fixed host-permitted footer remains available while informational rows move'); settle(sample); } assert.equal(seen.size, text.length, `${kind}/${profile}: native tween/paging reaches every full supplied ink line`); metadata(); bounds(); };
              metadata(); bounds(); let live = model, long, replacement;
              if (kind === 'playing') {
                // The game can start before it publishes projected lane edges.
                const { playfield, ...initial } = model;
                const early = create({ kit, menu }, { model: initial, actions });
                try {
                  early.reveal({ delay: 0 });
                  const earlyPause = early.parts.find(p => p.name === 'hud-pause');
                  if (profile === 'vr') assert.ok(!earlyPause.target);
                  else native(earlyPause, 'pause');
                  early.update({ ...initial, score: '654' });
                  early.update({ ...initial, playfield: { left: 410, right: 1190 } });
                  assert.equal(earlyPause.x + earlyPause.w / 2, 410 - Math.max(28, m.TARGET_GAP));
                } finally { early.remove(); }
                const score = find('hud-score'), feedback = find('hud-feedback'), panel = find('hud-panel'), song = find('hud-song'), pause = find('hud-pause'), scoreInk = painted(score).text;
                if (webcam) {
                  assert.equal(pause.x, panel.x);
                  const screenX = x => 800 + (x - 800) * Math.tan(20 * Math.PI / 180) / Math.tan(24 * Math.PI / 180);
                  assert.ok(screenX(panel.x - panel.w / 2) >= 24 && screenX(pause.x + pause.w / 2) < 460);
                }
                const songPanel = find('hud-song-panel'), gap = Math.max(28, m.TARGET_GAP);
                assert.ok(score.panel === panel && song.panel === songPanel && panel !== songPanel);
                if (profile === 'vr') {
                  assert.equal(pause.depth, panel.depth, 'VR Pause shares score depth');
                  assert.ok(pause.panel === panel, 'Pause inherits score rotation');
                  assert.equal(pause.x, panel.x);
                  assert.equal(pause.y - pause.h / 2, panel.y + panel.h / 2 + gap);
                } else assert.equal(pause.depth, 1.55);
                for (const [plate, owner] of [[score, panel], [song, songPanel]]) {
                  assert.equal(plate.noMat, true); assert.equal(plate.hudPlate, true);
                  assert.deepEqual([plate.x, plate.w, plate.depth], [owner.x, owner.w, owner.depth]);
                  // Only the flat song card moves closer to clear the water (3he).
                  const expectedZ = plate === song && profile !== 'vr' ? -12 : -20;
                  assert.equal(plate.depth * -.8, expectedZ, `${profile}/${plate.name}: world depth`);
                  assert.equal(plate.scrollViewports?.length ?? 0, 0);
                  assert.ok(Math.abs(plate.y - plate.h / 2 - (L.top + L.inset + 40)) < .01);
                }
                assert.deepEqual([score.x + score.w / 2, song.x - song.w / 2], [400 - gap, 1200 + gap]);
                const gradeY = profile === 'vr' ? 600 : 400;
                assert.deepEqual([feedback.x, feedback.y, feedback.w, feedback.h, feedback.order, feedback.noMat, feedback.hudPlate], [545, gradeY, 420, 130, 21, true, true]);
                assert.ok(rays.some(([x, y]) => x === 545 && y === gradeY)); assert.equal(feedback.depth * -.8, -14);
                assert.equal(scoreInk.find(t => t.value === model.score).size, 96);
                assert.equal(scoreInk.find(t => t.value === model.scoreLabel).size, Math.max(profile === 'vr' ? 38 : 28, m.TEXT_MIN));
                assert.equal(scoreInk.find(t => t.value === model.combo).size, 60);
                const fever = { ...model, multiplier: 'x8', beatPhase: 0 };
                const feverChanges = profile === 'vr' ? ['hud-score', 'hud-song-progress'] : ['hud-score', 'hud-feedback', 'hud-song-progress'];
                const normalWord = painted(feedback).text;
                targeted({ ...fever, feverIntensity: 0 }, ['hud-score']);
                for (const [multiplier, feverIntensity] of [['x8', .5], ['x1', .3]]) {
                  const frame = { ...fever, multiplier, feverIntensity };
                  targeted(frame, feverChanges);
                  identical({ ...frame });
                  const glow = p => painted(p).text.find(t => t.color?.addColorStop);
                  assert.equal(glow(score).size, 96 + 10 * feverIntensity);
                  assert.equal(glow(score).alpha, feverIntensity);
                  if (profile !== 'vr') assert.equal(glow(feedback).alpha, feverIntensity);
                  const timeline = painted(find('hud-song-progress')).shapes;
                  assert.equal(timeline.find(s => s.path.length === 257).alpha, feverIntensity);
                  assert.equal(timeline.find(s => s.color === api.palette.progressTrack).alpha, 1 - feverIntensity);
                }
                targeted(fever, feverChanges);
                if (profile !== 'vr') assert.equal(typeof painted(feedback).text[0].color.addColorStop, 'function');
                const peak = painted(score).text, digits = peak.find(t => t.value === model.score);
                assert.equal(digits.size, 106);
                assert.equal(typeof digits.color.addColorStop, 'function');
                assert.equal(peak.filter(t => t.color === digits.color).length, 1);
                targeted({ ...fever, beatPhase: .9 }, ['hud-score', 'hud-song-progress']);
                assert.equal(painted(score).text.find(t => t.value === model.score).size, 96);
                targeted(model, feverChanges);
                assert.deepEqual(painted(feedback).text, normalWord);
                assert.deepEqual(painted(score).text, scoreInk);
                targeted({ ...model, beatPhase: 0 }, []);
                const priorStrokes = strokes.length;
                if (profile === 'vr') {
                  assert.ok(feedback.hidden); assert.equal(feedback.fade, 0); assert.equal(feedback.feedbackLabel, '');
                  assert.deepEqual(painted(feedback).text, []); assert.ok(!strokes.slice(priorStrokes).some(t => t.value === model.feedback.label));
                } else {
                  assert.equal(painted(feedback).text[0].size, Math.max(84, m.BODY)); assert.ok(strokes.slice(priorStrokes).some(t => t.value === model.feedback.label)); assert.equal(feedback.fade, .6); assert.deepEqual(feedback.inner.scale, [1.2, 1.2, 1]);
                }
                assert.equal(panel.fade, .7); assert.equal(pause.fade, .8); assert.equal(pause.w, panel.w); assert.equal(pause.h, Math.max(88, m.TARGET_MIN)); assert.ok(pause.y - pause.h / 2 >= panel.y + panel.h / 2 + 25 - .01);
                const songInk = painted(song), dots = songInk.shapes.filter(shape => shape.path.some(p => p.kind === 'arc' && p.r === 10)); assert.equal(dots.filter(shape => shape.op === 'stroke').length, 3); assert.equal(dots.filter(shape => shape.op === 'fill').length, 2); assert.ok(songInk.text.every(t => t.size >= m.TEXT_MIN)); assert.ok(images.some(args => args[0] === model.artwork)); if (profile === 'vr') assert.ok(!pause.target); else native(pause, 'pause');
                assert.ok([pause, panel, songPanel].every(p => p.frontFacing === true), 'Pause faces the athlete like both HUD panels');
                const level = songInk.text.find(t => t.value === model.difficulty.label);
                dots.filter(d => d.op === 'stroke').forEach((d, i) => {
                  const [x, y] = d.path[0].p;
                  assert.ok(Math.abs(x - (level.x + level.width / 2 + 26 + i * 29)) < .01);
                  assert.ok(Math.abs(y - (level.y - level.size * .35)) < .01);
                });
                const mediaClip = (ink, ratio) => {
                  const box = ink.clips.flat().find(path => path.kind === 'rect');
                  assert.ok(box.w > 0 && Math.abs(box.w / box.h - ratio) < .001);
                  assert.ok(Math.abs(box.p[0] + box.w / 2 - song.w / 2) < .01);
                };
                mediaClip(songInk, 1);
                const dailyTitle = 'Green Day - Wake Me Up When September Ends';
                targeted({ ...model, title: dailyTitle }, ['hud-song']);
                const wrapped = painted(song), artistIndex = wrapped.text.findIndex(t => t.value === model.artist);
                const titleLines = wrapped.text.slice(0, artistIndex);
                assert.equal(titleLines.map(t => t.value).join(' '), dailyTitle);
                assert.ok(titleLines.every(t => t.size >= m.TEXT_MIN));
                assert.equal(wrapped.text[artistIndex].y, songInk.text.find(t => t.value === model.artist).y);
                mediaClip(wrapped, 1);
                targeted(model, ['hud-song']);
                const rightGrade = { ...model.feedback, side: 'right', label: 'Miss', tone: 'muted', opacity: .3, scale: .8 };
                const pair = { ...model, feedbackBySide: { left: model.feedback, right: rightGrade } };
                if (profile === 'vr') {
                  targeted(pair, []);
                  assert.ok(feedback.hidden && !s.parts.some(p => p.name === 'hud-feedback-right'));
                } else {
                  const rightWord = find('hud-feedback-right');
                  targeted(pair, ['hud-feedback-right']);
                  assert.deepEqual([feedback.feedbackLabel, rightWord.feedbackLabel, feedback.y, rightWord.y, rightWord.x, rightWord.fade], ['Great', 'Miss', 400, 400, 1055, .3]);
                  assert.deepEqual(rightWord.inner.scale, [.8, .8, 1]);
                  const missInk = painted(rightWord).text;
                  assert.equal(missInk[0].value, 'Miss');
                  const hotPair = { ...pair, multiplier: '×8' };
                  targeted(hotPair, feverChanges);
                  assert.deepEqual(painted(rightWord).text, missInk);
                  for (const label of ['Good', 'Almost']) {
                    targeted({ ...hotPair, feedbackBySide: { left: model.feedback, right: { ...rightGrade, label, tone: 'text' } } }, ['hud-feedback-right']);
                    assert.equal(typeof painted(rightWord).text[0].color.addColorStop, 'function');
                  }
                  targeted(pair, [...feverChanges, 'hud-feedback-right']);
                  targeted({ ...pair, feedbackBySide: { left: null, right: rightGrade } }, ['hud-feedback']);
                  assert.ok(feedback.hidden && !rightWord.hidden && rightWord.fade === .3);
                  targeted(pair, ['hud-feedback']);
                }
                targeted(model, profile === 'vr' ? [] : ['hud-feedback-right']);
                const videoFrame = { videoWidth: 1280, videoHeight: 720, readyState: 2 };
                const videoChanges = profile === 'vr' ? [] : ['hud-song'];
                const artwork = { width: 512, height: 512, coverTexture: {} };
                targeted({ ...model, artwork, videoFrame: { readyState: 1 } }, ['hud-song']);
                assert.equal(song.plateMat.params.get('uCover'), artwork.coverTexture);
                targeted({ ...model, artwork, videoFrame }, videoChanges);
                if (profile === 'vr') {
                  assert.ok(!s.parts.some(p => p.name === 'hud-center-video'));
                  assert.equal(song.plateMat.params.get('uCover'), artwork.coverTexture);
                } else {
                  mediaClip(painted(song), 16 / 9);
                  assert.ok(!song.plateMat.params.has('uCover'));
                  assert.equal(images.at(-1)[0], videoFrame);
                }
                targeted(model, ['hud-song']); assert.equal(images.at(-1)[0], model.artwork);
                targeted({ ...model, videoFrame }, videoChanges);
                mediaClip(painted(song), profile === 'vr' ? 1 : 16 / 9);
                assert.equal(images.at(-1)[0], profile === 'vr' ? model.artwork : videoFrame);
                targeted(model, videoChanges); assert.equal(images.at(-1)[0], model.artwork);
                identical({ ...model, glance: { ...model.glance }, feedback: { ...model.feedback }, pause: { ...model.pause }, difficulty: { ...model.difficulty, dots: [...model.difficulty.dots] } });
                live = { ...live, score: '654' }; targeted(live, ['hud-score']); live = { ...live, feedback: { ...live.feedback, label: 'Ace', tone: 'text' } }; targeted(live, profile === 'vr' ? [] : ['hud-feedback']); live = { ...live, glance: { panelOpacity: .4, pauseOpacity: .5 }, feedback: { ...live.feedback, opacity: .2, scale: 1.1 } }; targeted(live, []); assert.equal(panel.fade, .4); assert.equal(pause.fade, .5); assert.equal(feedback.fade, profile === 'vr' ? 0 : .2); assert.deepEqual(feedback.inner.scale, profile === 'vr' ? [1, 1, 1] : [1.1, 1.1, 1]); live = { ...live, progress: .61 }; targeted(live, ['hud-song-progress']); live = { ...live, time: 'Host time 2' }; targeted(live, ['hud-song-progress']); live = { ...live, pause: { ...live.pause, enabled: false } }; targeted(live, ['hud-pause']); const denied = calls.length; if (profile === 'vr') assert.ok(!pause.target); else select(pause); assert.equal(calls.length, denied); identical({ ...live, glance: { ...live.glance }, feedback: { ...live.feedback } });
                for (const patch of [{ scale: 0 }, { scale: NaN }, { scale: Infinity }, { visible: false }, { label: null }]) { s.update({ ...model, feedback: { ...model.feedback, ...patch } }); assert.ok(find('hud-feedback').hidden); assert.equal(find('hud-feedback').fade, 0); } for (const [opacity, expected] of [[0, 0], [-1, 0], [NaN, 0], [2, 1]]) { s.update({ ...model, feedback: { ...model.feedback, opacity }, glance: { panelOpacity: opacity, pauseOpacity: opacity } }); assert.equal(find('hud-feedback').fade, profile === 'vr' ? 0 : expected); assert.equal(find('hud-panel').fade, expected); assert.equal(find('hud-pause').fade, expected); }
                s.update({ ...model, score: null, combo: null, multiplier: null });
                const armed = find('hud-pause'), armedY = armed.y, target = armed.target;
                assert.ok(!painted(find('hud-score')).text.some(t => ['0', '×0', 'x1'].includes(t.value)));
                s.update({ ...model, score: '0', combo: '×0', multiplier: 'x1' });
                assert.equal(find('hud-pause').y, armedY, 'First score must not move Pause during dwell');
                assert.ok(find('hud-pause') === armed && armed.target === target && !armed.removing && (profile === 'vr' ? !target : !target.disabled));
                const firstStats = painted(find('hud-score')).text;
                if (profile === 'vr') {
                  assert.equal(firstStats.find(t => t.value === 'Multiplier').size, 38);
                  assert.equal(firstStats.find(t => t.value === 'x1').size, 60);
                  assert.equal(firstStats.find(t => t.value === '0').size, 96);
                }
                const firstInk = firstStats.map(t => t.value);
                assert.ok(['0', '×0', 'x1'].every(value => firstInk.includes(value)));
                const boosted = { ...model, multiplier: 'x8' }; s.update(boosted);
                const boostInk = painted(find('hud-score')).text.map(t => t.value);
                assert.ok(boostInk.includes('x8') && boostInk.includes(model.combo) && boostInk.includes('Multiplier'));
                targeted({ ...boosted, multiplier: 'x4' }, feverChanges);
                s.update({ ...model, multiplier: null });
                assert.ok(!painted(find('hud-score')).text.some(t => ['Multiplier', 'x4', 'x8'].includes(t.value)));
                // Same song: a missing cover removes the media area, not the title or progress.
                const noCover = { ...model, artwork: null, videoFrame: null };
                s.update(noCover);
                const compact = find('hud-song'), compactPanel = find('hud-song-panel');
                assert.equal(compact.h, compactPanel.h);
                assert.equal(compactPanel.y - compactPanel.h / 2, panel.y - panel.h / 2);
                assert.ok(compact.h < song.h && compact.h <= 320, 'no reserved album space');
                assert.ok(painted(compact).text.some(t => t.value === model.artist));
                s.update({ ...noCover, title: dailyTitle });
                assert.ok(painted(find('hud-song')).text.every(t => t.y >= m.TEXT_MIN && t.y < compact.h));
                s.update({ ...noCover, videoFrame });
                if (profile === 'vr') {
                  assert.equal(find('hud-song').h, compact.h, 'World video must not reserve album space');
                  assert.ok(!s.parts.some(p => p.name === 'hud-center-video'));
                } else {
                  assert.equal(find('hud-song').h, song.h);
                  mediaClip(painted(find('hud-song')), 16 / 9);
                }
                s.update(model);
                assert.equal(find('hud-song-panel').h, songPanel.h);
                mediaClip(painted(find('hud-song')), 1);
                const nulls = { ...model, playlist: null, title: null, artist: null, position: null, time: null, next: null, artwork: null, progress: null, difficulty: null, scoreLabel: null, score: null, comboLabel: null, combo: null, feedback: null }; s.update(nulls); const start = images.length, empty = painted(find('hud-song')); assert.equal(images.length, start); assert.equal(empty.text.length, 0); assert.ok(!empty.shapes.some(shape => shape.path.some(p => p.kind === 'arc'))); assert.equal(painted(find('hud-score')).text.length, 0); assert.ok(find('hud-feedback').hidden); identical({ ...nulls });
                for (const progress of [null, NaN, Infinity, 0]) { s.update({ ...model, progress }); assert.ok(!painted(find('hud-song-progress')).shapes.some(shape => shape.op === 'fill' && shape.color === api.palette.highlight && shape.path.some(p => p.kind === 'rect' && p.h === 10))); }
                for (const patch of [{ playlistId: null }, { playlistId: '' }, { songId: null }, { songId: '' }, { busy: true }, { busy: null }, { busy: undefined }, { disabled: true }, { disabled: null }, { disabled: undefined }, ...[{ enabled: false }, { enabled: null }, { enabled: undefined }, { disabled: true }, { disabled: null }, { disabled: undefined }].map(p => ({ pause: { ...model.pause, ...p } }))]) { s.update({ ...model, ...patch }); const p = find('hud-pause'), count = calls.length; if (profile === 'vr') assert.ok(!p.target); else { assert.ok(p.disabled && p.target.disabled); select(p); } assert.equal(calls.length, count); }
                long = { ...model, playlist: 'Supplied playlist prose '.repeat(18), title: 'HOSTTITLETOKEN'.repeat(24), artist: 'Host supplied artist prose '.repeat(20), next: 'Host supplied next prose '.repeat(20), time: 'Host supplied time '.repeat(8), difficulty: { label: 'Supplied level '.repeat(8), dots: Array.from({ length: 31 }, (_, i) => i % 3 === 0 ? null : i % 2 === 0) }, score: 'LONGSCORETOKEN', feedback: { ...model.feedback, label: 'HOSTFEEDBACKTOKEN' } }; replacement = { ...model, playlistId: 'replacement:playing/playlist', songId: 'replacement:playing/song' };
              } else {
                // xqm.29: essential normal VR content must fit AT REST, not merely become reachable after paging.
                if (profile === 'vr') {
                  for (const phase of ['loading', 'ready', 'error']) {
                    const hint = phase === 'error' ? 'Check your connection, then try again or skip this song.' : 'Starts by itself when the song is ready.';
                    const facts = freezeHome({ ...model, phase, song: { ...model.song, title: phase === 'error' ? 'Cloud Steps' : 'Glass Garden', subtitle: 'The Glass Kites · 3:44' }, status: { ...model.status, label: phase === 'error' ? "Couldn't load the next song." : 'Loading next song…', hint }, lastSong: { ...model.lastSong, heading: 'Last song: River Runner', group: 'Workout', stats: model.lastSong.stats.map((c, i) => ({ ...c, label: ['Minutes', 'Swings', 'Calories'][i], value: ['3.4', '120', '42'][i] })) } });
                    const count = calls.length; s.update(facts); bounds();
                    assert.ok(!arrow('up') && !arrow('down'), `Between/${phase}: bounded VR card does not hide essential content behind chevrons`);
                    const content = s.parts.filter(p => p.scrollViewports);
                    assert.ok(content.length >= 7 && content.every(p => !p.hidden && !p.disabled), `Between/${phase}: heading, song, status, last-song row and all3 stats are initially whole`);
                    for (const p of content) {
                      const v = p.scrollViewports[0], left = p.x - p.w / 2, top = p.y - p.h / 2;
                      assert.ok(left >= v.x - .01 && left + p.w <= v.x + v.w + .01 && top >= v.y - .01 && top + p.h <= v.y + v.h + .01, `${p.name}: no clipping/fade edge at rest`);
                      for (const t of painted(p).text) assert.ok(top + t.y - t.size * .95 >= v.y - .5 && top + t.y + t.size * .2 <= v.y + v.h + .5, `${p.name}: full native ink is initially inside its actual viewport`);
                    }
                    const copy = painted(find('between-progress')).text, hintInk = copy.filter(t => t.size === m.BODY && /^400\s/.test(t.font));
                    assert.equal(hintInk.map(t => t.value).join(' '), hint, 'Complete recovery/automatic-start hint uses readable VR BODY, no ellipsis');
                    assert.equal(calls.length, count, 'Layout never starts, retries or skips optimistically');
                    identical({ ...facts });
                  }
                  s.update(model); metadata(); bounds();
                }
                const panel = find('between-panel'), song = find('between-song'), normal = painted(find('between-progress')), cells = s.parts.filter(p => p.name.startsWith('between-stat-')); assert.equal(panel.w, profile === 'mobile' ? L.centre.w : Math.min(900, L.width - 2 * L.inset, profile === 'vr' ? L.centre.w : 900)); if (profile === 'vr') assert.ok(panel.h >= Math.min(650, L.centre.h) && panel.h <= L.centre.h, 'Approved VR card grows only within actual safe centre'); else assert.equal(panel.h, Math.min(650, L.centre.h)); if (L.centre.top + panel.h / 2 <= 523 && L.centre.bottom - panel.h / 2 >= 523) assert.equal(panel.y, 523); assert.equal(footer().length, 1); assert.ok(!s.parts.some(p => p.name === 'between-next'), 'Up Next has no Start now'); assert.equal(Math.round(find('between-exit').x), Math.round(panel.x), 'lone Exit stays centred'); assert.equal(painted(find('between-header')).text.find(t => t.value === model.heading).size, m.H3); assert.equal(painted(song).text.find(t => t.value === model.song.title).size, m.H2); assert.equal(painted(song).text.find(t => t.value === model.song.subtitle).size, Math.round((m.BODY + m.TEXT_MIN) / 2)); assert.ok(normal.text.some(t => t.value === '73%')); const fill = normal.shapes.find(shape => shape.op === 'fill' && shape.color === api.palette.highlight && shape.path.some(p => p.kind === 'rect' && p.h === 16)), track = fill.path.find(p => p.kind === 'rect'); assert.ok(Math.abs(track.w - (find('between-progress').w - 40) * .31) < .001, 'Host percent73% remains independent of supplied progress31%');
                assert.equal(cells.length, 3); if (profile !== 'mobile') { assert.equal(new Set(cells.map(p => p.x)).size, 3); assert.equal(new Set(cells.map(p => p.y)).size, 1); } for (const stat of model.lastSong.stats) { const p = find(`between-stat-${stat.id}`), text = painted(p).text; assert.deepEqual(text.map(t => t.value), [stat.label, stat.value]); assert.equal(text[0].size, m.TEXT_MIN); assert.equal(text[1].size, m.BODY); assert.equal(text[1].color, stat.emphasis === true ? api.palette.highlight : api.palette.text); }
                assert.ok(images.some(args => args[0] === model.song.artwork)); const known = painted(song); assert.ok(known.shapes.some(shape => shape.path.some(p => p.kind === 'arc')), 'Known host artwork keeps the authored native disc'); live = { ...live, song: { ...live.song, artwork: null } }; targeted(live, ['between-song']); const start = images.length, nullArt = painted(song); assert.equal(images.length, start); assert.ok(!nullArt.shapes.some(shape => shape.path.some(p => p.kind === 'arc')), 'Null art invokes NO coverDisc substitute fill/stroke/image; geometry and targets retained');
                live = { ...live, status: { ...live.status, progress: .52 } }; targeted(live, ['between-progress']); assert.ok(painted(find('between-progress')).text.some(t => t.value === '73%')); live = { ...live, status: { ...live.status, percent: '19%' } }; targeted(live, ['between-progress']); live = { ...live, lastSong: { ...live.lastSong, stats: live.lastSong.stats.map((c, i) => i ? c : { ...c, value: 'Alt 0' }) } }; targeted(live, [`between-stat-${model.lastSong.stats[0].id}`]); live = { ...live, phase: 'ready' }; targeted(live, []); identical({ ...live, song: { ...live.song }, status: { ...live.status }, controls: Object.fromEntries(Object.entries(live.controls).map(([key, value]) => [key, { ...value }])), lastSong: { ...live.lastSong, stats: live.lastSong.stats.map(c => ({ ...c })) } }); native(find('between-exit'), 'exitWorkout', live);
                s.update(model); const loadingHint = painted(find('between-progress')).text.find(t => t.value === model.status.hint); assert.equal(loadingHint?.size, profile === 'vr' ? m.BODY : m.TEXT_MIN, 'Loading hint keeps its authored role');
                for (const label of [model.status.label, 'AeroBeat conversion in progress, please wait or try later']) { s.update({ ...model, phase: 'queued', status: { ...model.status, label, hint: '#3 • about 4–7 min', percent: null, progress: null } }); bounds(); const ink = painted(find('between-progress')).text, hintInk = ink.filter(t => t.value === '#3 • about 4–7 min'), labelInk = ink.filter(t => /^700\s/.test(t.font)); assert.equal(hintInk.length, 1, `Queued hint is whole on ${profile}`); assert.equal(hintInk[0].size, m.BODY, `Queued queue position/wait uses BODY on ${profile}`); assert.ok(hintInk[0].y - hintInk[0].size * .95 >= Math.max(...labelInk.map(t => t.y + t.size * .3)), `Queued hint keeps clearance below its label on ${profile}`); const p = find('between-progress'); assert.ok(hintInk[0].y + hintInk[0].size * .3 <= p.h + .5, `Queued hint stays inside its card on ${profile}`); }
                const queued = { ...model, phase: 'queued' }; s.update(queued); bounds(); assert.deepEqual(footer().map(p => p.name).sort(), ['between-exit', 'between-skip'], 'Queued (not converted yet) offers Skip song + Return home only'); assert.ok(!s.parts.some(p => p.name === 'between-next' || p.name === 'between-retry'), 'Queued has no Start now or Retry'); assert.ok(!painted(find('between-progress')).shapes.some(shape => shape.op === 'fill' && shape.path.some(p => p.kind === 'rect' && p.h === 16)), 'Queued paints no progress track'); native(find('between-skip'), 'skipSong', queued); native(find('between-exit'), 'exitWorkout', queued);
                const error = { ...model, phase: 'error' }; s.update(error); bounds(); assert.equal(footer().length, 3); const errorPaint = painted(find('between-progress')), errorFill = errorPaint.shapes.find(shape => shape.op === 'fill' && shape.color === api.palette.disabled && shape.path.some(p => p.kind === 'rect' && p.h === 16)); assert.ok(errorFill); assert.equal(errorFill.path.find(p => p.kind === 'rect').p[0] - track.p[0], 50); assert.ok(errorPaint.shapes.some(shape => shape.op === 'fill' && shape.color === api.palette.cta && shape.path.some(p => p.kind === 'arc' && p.r === 18 && p.p[0] === 38 && p.p[1] === 30)), 'Actual warning CTA disc paints in error'); assert.ok(errorPaint.text.some(t => t.value === '!' && t.color === api.palette.ctaText && t.x === 38 && t.y === 40 && t.size === Math.max(m.TEXT_MIN, 28)), 'Actual warning exclamation paints at its live floor'); for (const [key, name] of betweenKeys) { const p = find(name); assert.ok(painted(p).text.every(t => t.size >= m.TEXT_MIN)); native(p, key, error); }
                for (const phase of ['loading', 'ready', 'error', 'queued', 'host-unknown-phase']) { const state = { ...model, phase }; s.update(state); for (const patch of [{ busy: true }, { busy: null }, { busy: undefined }, { disabled: true }, { disabled: null }, { disabled: undefined }]) { s.update({ ...state, ...patch }); const count = calls.length; for (const p of footer()) { assert.ok(p.disabled); select(p); } assert.equal(calls.length, count); } s.update(state); if (phase === 'host-unknown-phase') assert.ok(footer().every(p => p.disabled)); }
                for (const [key, name] of betweenKeys) { const state = { ...model, phase: key === 'exitWorkout' ? 'ready' : 'error' }; for (const control of [null, undefined, { ...model.controls[key], enabled: false }, { ...model.controls[key], enabled: null }, { ...model.controls[key], enabled: undefined }, { ...model.controls[key], disabled: true }, { ...model.controls[key], disabled: null }, { ...model.controls[key], disabled: undefined }]) { s.update({ ...state, controls: { ...state.controls, [key]: control } }); const p = find(name), count = calls.length; assert.ok(p.disabled); select(p); assert.equal(calls.length, count); } }
                const nulls = { ...model, heading: null, positionLabel: null, song: { ...model.song, title: null, subtitle: null, artwork: null }, status: { label: null, percent: null, hint: null, progress: null }, lastSong: { heading: null, group: null, stats: model.lastSong.stats.map(c => ({ ...c, label: null, value: null })) } }; s.update(nulls); for (const p of s.parts.filter(p => p.scrollViewports)) assert.equal(painted(p).text.length, 0); identical({ ...nulls }); s.update({ ...nulls, lastSong: null }); assert.ok(!s.parts.some(p => p.name.startsWith('between-stat-') || p.name === 'between-stats-heading'));
                long = { ...error, heading: 'Supplied heading prose '.repeat(18), positionLabel: 'Supplied position prose '.repeat(12), song: { ...model.song, title: 'HOSTSONGTOKEN'.repeat(20), subtitle: 'Supplied artist/time prose '.repeat(16) }, status: { ...model.status, label: 'Supplied loading prose '.repeat(18), hint: 'HOSTHINTTOKEN'.repeat(30) }, lastSong: { heading: 'Supplied last heading '.repeat(10), group: 'Supplied last group '.repeat(10), stats: Array.from({ length: 17 }, (_, i) => ({ id: `host:between/long-${i}`, label: i ? `Label ${i}` : 'HOSTLABELTOKEN'.repeat(15), value: i ? `Value ${i}` : 'HOSTVALUETOKEN'.repeat(18), emphasis: i === 8 })) } }; replacement = { ...model, playlistId: 'replacement:between/playlist', song: { ...model.song, id: 'replacement:between/song' }, lastSong: { ...model.lastSong, stats: model.lastSong.stats.map(c => ({ ...c, id: `replacement:${c.id}` })) } };
              }
              s.update(long); walk(); identical({ ...long }); rewind(); if (arrow('down') && !arrow('down').disabled) { select(arrow('down')); settle(); }
              const old = s.parts.slice(), positions = old.map(p => [p.x, p.y, p.disabled]), ticks = updates.size, add = scoped.add, reveal = scoped.reveal; let allocated = [], count = 0;
              const rollback = () => { assert.ok(old.every((p, i) => s.parts[i] === p && p.alive && !p.removing && p.x === positions[i][0] && p.y === positions[i][1] && p.disabled === positions[i][2])); assert.ok(allocated.every(p => !p.alive || p.removing)); assert.equal(updates.size, ticks); identical({ ...long }); };
              scoped.add = spec => { if (++count === 5) throw new Error('HUD transition allocation sentinel'); const p = add(spec); allocated.push(p); return p; }; try { assert.throws(() => s.update(replacement), /HUD transition allocation sentinel/); } finally { scoped.add = add; } rollback();
              allocated = []; scoped.add = spec => { const p = add(spec); allocated.push(p); return p; }; scoped.reveal = () => { throw new Error('HUD transition reveal sentinel'); }; try { assert.throws(() => s.update(replacement), /HUD transition reveal sentinel/); } finally { scoped.add = add; scoped.reveal = reveal; } rollback();
              let staged = false, retired = 0; const remove = scoped.remove; scoped.reveal = (parts, options) => { assert.ok(old.every(p => p.alive && !p.removing)); staged = true; return reveal(parts, options); }; scoped.remove = p => { if (old.includes(p)) { assert.ok(staged); retired++; } return remove(p); }; try { s.update(replacement); } finally { scoped.reveal = reveal; scoped.remove = remove; } assert.ok(staged); assert.equal(retired, old.length); assert.equal(new Set(menu.hands.targets.map(t => t.name)).size, menu.hands.targets.length);
              const n = calls.length; for (const p of old.filter(p => p.target)) select(p); assert.equal(calls.length, n); const final = s.parts.slice(); s.remove(); s.remove(); for (const p of final.filter(p => p.target)) select(p); assert.equal(calls.length, n); assert.ok(final.every(p => p.removing || !p.alive)); assert.equal(updates.size, baseline); assert.ok(chrome.alive && !chrome.removing);
              for (const missingModel of kind === 'playing' ? [model] : [model, { ...model, phase: 'error' }]) { const missing = create({ kit: scoped, menu }, { model: missingModel, actions: {} }); for (const p of missing.parts.filter(p => p.target && !/-(up|down)$/.test(p.name))) { assert.ok(p.disabled && p.target.disabled); select(p); } assert.equal(calls.length, n); missing.remove(); missing.remove(); assert.equal(updates.size, baseline); }
            } finally { scoped.dispose(); }
            assert.ok(menu.hands.targets.length === 1 && menu.hands.targets[0] === hostTarget); assert.equal(updates.size, 0);
          }
        }
        globalThis.innerWidth = 1600; globalThis.innerHeight = 1000;
        for (const [create, model] of [[createPlayingScreen, playingModel], [createBetweenScreen, betweenModel]]) { menu.xr.active = false; const scoped = api.createKit(menu, pc); try { const s = create({ kit: scoped, menu }, { model, actions: {} }); s.reveal({ delay: 0 }); const old = s.parts.slice(), reveal = scoped.reveal; let staged = false; scoped.reveal = (parts, options) => { assert.ok(old.every(p => p.alive && !p.removing)); staged = true; return reveal(parts, options); }; try { menu.xr.active = true; s.update(model); } finally { scoped.reveal = reveal; } assert.ok(staged && old.every(p => p.removing || !p.alive) && s.parts.every(p => !old.includes(p))); s.remove(); s.remove(); } finally { scoped.dispose(); } assert.ok(menu.hands.targets.length === 1 && menu.hands.targets[0] === hostTarget); assert.equal(updates.size, 0); }
      } finally { globalThis.performance = saved.performance; menu.xr.active = saved.xr; globalThis.innerWidth = saved.width; globalThis.innerHeight = saved.height; menu.context.rayAt = saved.rayAt; draw.drawImage = saved.drawImage; draw.strokeText = saved.strokeText; }
    }
    console.log('Playing/Between public native host facts/intents/unknowns/HUD depth-formula metadata/null-art regression/role-footer/actual overflow/targeted-paint/staged-lifetime checks passed (source-only; no physical projection proof).');
    // xqm.1/.2: actual native wrappers/helpers; interval callbacks step ONLY the existing visual burst.
    {
      const saved = { performance: globalThis.performance, interval: globalThis.setInterval, clear: globalThis.clearInterval, xr: menu.xr.active, width: globalThis.innerWidth, height: globalThis.innerHeight, worldAt: menu.context.worldAt, pxAt: menu.context.pxAt }, animations = new Map(); let now = 1000, timer = 0;
      // d3h: use the existing real-math perspective convention; undefined depth must propagate, not default to zero.
      menu.context.pxAt = depth => depth * .001; menu.context.worldAt = (x, y, depth) => new pc.Vec3((x - 800) * depth * .001, (500 - y) * depth * .001, -depth);
      globalThis.performance = { now: () => now }; globalThis.setInterval = (fn, delay) => { assert.equal(delay, 33, 'Only the native visual burst interval is admitted'); animations.set(++timer, fn); return timer; }; globalThis.clearInterval = id => animations.delete(id);
      const calibrationModel = freezeHome({ view: 'calibration', title: 'Host title', subtitle: 'Host subtitle', status: 'Host status', notice: null, progress: .27, locked: false, noticeAction: null, busy: false, disabled: false });
      const noticeModel = freezeHome({ ...calibrationModel, view: 'notice', notice: 'Host notice', noticeAction: { kind: 'inputSettings', label: 'Host inputs', available: true, disabled: false } });
      const confirmationModel = freezeHome({ title: 'Host title', body: 'Host body', cancel: { label: 'Host cancel', enabled: true, disabled: false }, confirm: { label: 'Host confirm', enabled: true, disabled: false }, busy: false, disabled: false });
      try {
        for (const [profile, width, height] of [['desktop', 1600, 1000], ['mobile', 390, 844], ['vr', 1280, 800]]) {
          globalThis.innerWidth = width; globalThis.innerHeight = height; menu.xr.active = profile === 'vr';
          for (const kind of ['calibration', 'confirmation']) {
            const scoped = api.createKit(menu, pc, { profile }), m = scoped.metrics, c = scoped.layout.centre, model = kind === 'calibration' ? calibrationModel : confirmationModel, create = kind === 'calibration' ? createCalibrationScreen : createWorkoutConfirmationScreen;
            try {
              const chrome = scoped.add({ kind: 'plate', name: 'calibration-confirmation-host-chrome', x: 800, y: 40, w: 75, h: 75, keep: true, noMat: true }); api.hoverTip(scoped, chrome, 'Host'); const baseline = updates.size, before = new Set(updates), calls = [], actions = Object.fromEntries((kind === 'calibration' ? ['inputSettings', 'enterVr', 'celebrationComplete'] : ['cancel', 'confirm']).map(key => [key, (...args) => calls.push([key, ...args])]));
              const s = create({ kit: scoped, menu }, { model, actions }); s.reveal({ delay: 0 });
              // Calibration/Confirmation stages reveal new SHOW0 owners; owned clock steps exclude kit reveal ticks.
              const find = name => { const p = s.parts.find(p => p.name === name); assert.ok(p, `${kind}/${profile}: ${name}`); return p; }, select = p => { assert.ok(p.target); for (const part of s.parts) part.show = part.want; p.show = p.want = 1; p.target.onSelect('ray'); };
              const depthState = () => { if (kind !== 'calibration') return; const ring = s.parts.find(p => p.name === 'tpose-ring'), burst = s.parts.find(p => p.name === 'ob-celebrate'); if (ring) assert.equal(ring.depth, 1.75, 'Descriptor keeps the ACTUAL default rendered ring plane'); if (burst) assert.equal(burst.depth, 1.66, 'Existing explicit burst plane is unchanged'); for (const p of s.parts) { assert.ok(Number.isFinite(p.depth), `${p.name}: effective native plane is retained`); const position = p.root.getPosition(); assert.ok([p.base.x, p.base.y, p.base.z, position.x, position.y, position.z].every(Number.isFinite), `${p.name}: actual depth-consuming context keeps base/root finite`); } }; if (kind === 'calibration') { for (const fn of before) fn(.016); depthState(); }
              const step = (ms, sample) => { now += ms; for (const fn of [...animations.values()]) fn(); for (const fn of updates) if (!before.has(fn)) fn(); depthState(); sample?.(); }, settle = sample => { for (let i = 0; i < 24; i++) step(16, sample); };
              const arrow = direction => s.parts.find(p => p.name === (kind === 'calibration' ? `calibration-${direction}` : `confirm-body-${direction}`)), footer = () => s.parts.filter(p => p.target && p !== arrow('up') && p !== arrow('down'));
              const rewind = () => { let n = 0; while (arrow('up') && !arrow('up').disabled) { assert.ok(n++ < 180); select(arrow('up')); settle(); } };
              const intent = expected => { const actual = calls.at(-1); assert.ok(actual?.length === expected.length && actual.every((v, i) => v === expected[i]), `${kind}/${profile}: exact synchronous native intent, no invented IDs`); };
              const native = (p, key) => { assert.ok(!p.hidden && !p.disabled && !p.target.disabled); const n = calls.length, start = uploads.length; select(p); assert.equal(calls.length, n + 1); intent([key, p, 'ray']); assert.equal(uploads.length, start, 'Native request never optimistically repaints host state'); };
              const identical = (next, completedBurst) => { const old = s.parts.slice(), states = old.map(p => [p.target, p.target?.disabled, p.disabled, p.fade, p.hidden]), start = uploads.length; if (completedBurst) assert.ok(completedBurst.name === 'ob-celebrate' && !completedBurst.target && completedBurst.burst === 1 && completedBurst.hidden && animations.size === 0, 'Only an actually completed native visual clock admits info-burst flag reconciliation'); s.update(next); assert.equal(uploads.length, start, `${kind}/${profile}: fresh identical snapshot uploads ZERO without advancing native visual clock`); assert.ok(old.every((p, i) => s.parts[i] === p && p.target === states[i][0] && p.target?.disabled === states[i][1] && p.hidden === states[i][4] && (p === completedBurst ? p.disabled === true && p.fade === 1 / .45 : p.disabled === states[i][2] && p.fade === states[i][3]))); };
              const targeted = (next, expected) => { const old = s.parts.slice(), targets = old.map(p => p.target), changed = new Set(), redraw = old.map(p => p.redraw); old.forEach((p, i) => { p.redraw = (...args) => { changed.add(p.name); return redraw[i](...args); }; }); try { s.update(next); assert.ok(old.every((p, i) => s.parts[i] === p && p.target === targets[i])); assert.deepEqual([...changed].sort(), expected.slice().sort()); } finally { old.forEach((p, i) => { p.redraw = redraw[i]; }); } };
              const stage = next => { const old = s.parts.slice(), reveal = scoped.reveal, remove = scoped.remove; let staged = false, retired = 0; scoped.reveal = (parts, options) => { assert.ok(old.every(p => p.alive && !p.removing)); staged = true; return reveal(parts, options); }; scoped.remove = p => { if (old.includes(p)) { assert.ok(staged, 'Candidate reveal precedes ANY prior retirement'); retired++; } return remove(p); }; try { s.update(next); } finally { scoped.reveal = reveal; scoped.remove = remove; } assert.ok(staged && retired === old.length && s.parts.every(p => !old.includes(p))); const n = calls.length; for (const p of old.filter(p => p.target)) select(p); assert.equal(calls.length, n); return old; };
              const metadata = () => { for (const p of s.parts.filter(p => p.scrollViewports)) { const v = p.scrollViewports[0], rects = [], rect = draw.rect; draw.rect = (...args) => { rects.push(args); return rect.apply(draw, args); }; try { p.redraw(); } finally { draw.rect = rect; } const expected = [v.x - (p.x - p.w / 2), v.y - (p.y - p.h / 2), v.w, v.h]; assert.ok(rects.some(r => r.every((value, i) => Math.abs(value - expected[i]) < .001)), `${p.name}: actual native clip agrees with live metadata`); } };
              const bounds = () => { const panel = find(kind === 'calibration' ? 'calibration-panel' : 'confirm-card'); assert.ok(panel.y - panel.h / 2 >= c.top - .01 && panel.y + panel.h / 2 <= c.bottom + .01); for (const p of footer()) { assert.ok(p.w >= m.TARGET_MIN && p.h >= m.TARGET_MIN && p.y - p.h / 2 >= c.top - .01 && p.y + p.h / 2 <= c.bottom + .01 && p.x - p.w / 2 >= panel.x - panel.w / 2 - .01 && p.x + p.w / 2 <= panel.x + panel.w / 2 + .01); const paint = painted(p); assert.ok(paint.text.every(t => t.size >= m.BODY && t.x - t.width / 2 >= -.01 && t.x + t.width / 2 <= p.w + .01 && t.y - t.size * .95 >= -.01 && t.y + t.size * .2 <= p.h + .01)); } if (kind === 'confirmation') { const a = find('confirm-no'), b = find('confirm-yes'); assert.equal(b.x - b.w / 2 - (a.x + a.w / 2), 25); assert.equal(a.x - a.w / 2 - (panel.x - panel.w / 2), 25); assert.equal(panel.x + panel.w / 2 - (b.x + b.w / 2), 25); } if (arrow('up')) { const v = s.parts.find(p => p.scrollViewports).scrollViewports[0], a = arrow('up'), b = arrow('down'); assert.ok(a.h >= m.TARGET_MIN && b.h >= m.TARGET_MIN && a.w >= m.TARGET_MIN && b.w >= m.TARGET_MIN); assert.ok(a.x + a.w / 2 + m.TARGET_GAP <= b.x - b.w / 2 + .01); assert.ok(a.y - a.h / 2 >= v.y + v.h + m.TARGET_GAP - .01); assert.ok(footer().length ? a.y + a.h / 2 + m.TARGET_GAP <= Math.min(...footer().map(p => p.y - p.h / 2)) + .01 : a.y + a.h / 2 <= panel.y + panel.h / 2 - 24 + .01); } };
              const walk = () => { rewind(); const rows = s.parts.filter(p => p.scrollViewports), text = rows.flatMap(p => painted(p).text.map((t, i) => ({ p, t, key: `${p.id}/${i}` }))), seen = new Set(), ring = s.parts.find(p => p.name === 'tpose-ring'); let wholeRing = !ring; const sample = () => { for (const { p, t, key } of text) { const v = p.scrollViewports[0], y = p.y - p.h / 2 + t.y; assert.ok(t.width <= p.w + .01, 'Unbroken tokens wrap within real native plates'); if (y - t.size * .95 >= v.y - .5 && y + t.size * .2 <= v.y + v.h + .5) seen.add(key); } if (ring) { const v = ring.scrollViewports[0]; if (ring.x - ring.w / 2 >= v.x - .01 && ring.x + ring.w / 2 <= v.x + v.w + .01 && ring.y - ring.h / 2 >= v.y - .01 && ring.y + ring.h / 2 <= v.y + v.h + .01) wholeRing = true; } }; sample(); let n = 0; while (arrow('down') && !arrow('down').disabled) { assert.ok(n++ < 180); const count = calls.length; select(arrow('down')); assert.equal(calls.length, count); assert.ok(footer().every(p => !p.disabled)); settle(sample); } assert.equal(seen.size, text.length, `${kind}/${profile}: native paging reaches EVERY full supplied ink line`); assert.ok(wholeRing, 'Whole actual340px ring/art footprint is reachable inside the native crop'); metadata(); bounds(); };
              const nativeArcs = p => { const result = [], arc = draw.arc; draw.arc = (...args) => { result.push(args); return arc.apply(draw, args); }; try { p.redraw(); } finally { draw.arc = arc; } return result; };
              metadata(); bounds(); let live = model, long, replacements;
              if (kind === 'calibration') {
                const panel = find('calibration-panel'), ring = find('tpose-ring'), burst = find('ob-celebrate'), status = find('calibration-status'), header = painted(find('calibration-header'));
                const titleSize = m.H1, titleBaseline = 62 + (titleSize - m.H3) * .95;
                const subtitleSize = m.BODY, subtitleBaseline = Math.max(100, titleBaseline + titleSize * .3 + subtitleSize), headerBottom = Math.max(titleBaseline + titleSize * .3, subtitleBaseline + subtitleSize * .3);
                assert.deepEqual([panel.x, panel.y, panel.w, panel.h, panel.depth, panel.calibrationPanel], [c.x, c.y, scoped.layout.homeCentre.w, c.h, 1.8, true]); assert.deepEqual([ring.x, ring.w, ring.h, ring.manualProg, ring.accent], [c.x, 340, 340, true, false]); assert.equal(ring.y, Math.max(c.y + 25, c.y - c.h / 2 + headerBottom + 210)); assert.ok(status.y - status.h / 2 >= ring.y + ring.h / 2 + 12 - .01); assert.equal(header.text.find(t => t.value === model.title).size, titleSize, 'Calibration H1 title across profiles'); assert.deepEqual([header.text[0].x, header.text[0].y, header.text[1].size, header.text[1].y], [40, titleBaseline, subtitleSize, subtitleBaseline]); assert.equal(painted(status).text[0].size, m.H1); assert.equal(painted(panel).text.length, 0, 'Explicit empty helper copy, no default input/instructions'); assert.equal(painted(ring).text.length, 0, 'Native helper caption:false'); assert.equal(painted(burst).text.length, 0, 'Native burst has no fabricated success pill'); const pose = [], fill = draw.fill; draw.fill = function (path) { if (path) pose.push(path.data); return fill.call(this, path); }; try { ring.redraw(); } finally { draw.fill = fill; } assert.deepEqual(pose, CALIBRATION_PATHS, 'Actual native canonical Path2D calibration art is painted'); assert.equal(ring.progress, .27); assert.ok(nativeArcs(ring).some(a => a[3] === -Math.PI / 2 && Math.abs(a[4] - (-Math.PI / 2 + Math.PI * 2 * .27)) < .0001)); assert.equal(animations.size, 0); identical({ ...model });
                //37.10: actual canonical art transform, not just a centered plate.
                const centered = painted(ring), [sx, sy, tx, ty] = centered.artTransforms[0], glyphW = 780 * sx, glyphH = 902 * sy;
                assert.equal(centered.artTransforms.length, 1); assert.deepEqual(centered.shapes.filter(shape => shape.svg).map(shape => shape.svg), CALIBRATION_PATHS);
                assert.ok(Math.abs(sx - 156 / 902) < 1e-9 && sx === sy && Math.abs(tx + glyphW / 2 - ring.w / 2) < 1e-8 && Math.abs(ty + glyphH / 2 - ring.h / 2) < 1e-8, `${profile}: supplied glyph itself is centered on both native ring axes after caption removal`);
                const disc = centered.shapes.find(shape => shape.op === 'fill' && shape.color === api.palette.panelFill && shape.path[0]?.kind === 'arc'); assert.ok(disc);
                assert.deepEqual(disc.path[0].p, [ring.w / 2, ring.h / 2]); assert.ok(tx >= 0 && ty >= 0 && tx + glyphW <= ring.w && ty + glyphH <= ring.h && Math.hypot(glyphW / 2, glyphH / 2) < disc.path[0].r, 'Entire canonical glyph bounds fit within centered fill disc');
                assert.equal(header.text[1].color, profile === 'vr' ? api.palette.text : api.palette.mutedText, 'F2 Calibration VR subtitle uses readable primary ink; non-VR muted ink unchanged');
                if (profile === 'vr') { assert.ok([...header.text, ...painted(status).text].every(t => t.size >= m.TEXT_MIN), 'Actual VR center-panel header/subtext/status ink never falls below Quest profile TEXT_MIN'); assert.equal(header.text[1].font, `400 38px ${api.FONT}`, 'VR calibration-header supplied subtitle uses the menu font at existing BODY38 for readability, not a global floor reduction'); }
                const captionTicks = updates.size, captionCalls = calls.length, captioned = api.calibrationPanel({ kit: scoped, state: { input: profile === 'vr' ? 'vr' : 'camera' } }, { name: 'calibration-legacy-caption-test', title: '', subtitle: '', caption: true });
                try {
                  const legacy = painted(captioned.ring), [xs, ys, xx, yy] = legacy.artTransforms[0]; assert.equal(legacy.artTransforms.length, 1);
                  assert.ok(Math.abs(xx + 780 * xs / 2 - captioned.ring.w / 2) < 1e-8 && Math.abs(yy - ((captioned.ring.h - captioned.ring.w * .7) / 2 + 5)) < 1e-8 && Math.abs(xs - 156 / 902) < 1e-9 && xs === ys, 'caption:true preserves original glyph position/size and room for its caption');
                  assert.deepEqual(legacy.shapes.filter(shape => shape.svg).map(shape => shape.svg), CALIBRATION_PATHS); assert.ok(legacy.text.some(t => t.value.startsWith('Hold a T') && t.size === m.TEXT_MIN && t.y === captioned.ring.w * .7 - 40), 'Legacy helper caption:true retains its original caption role/baseline and native fitting');
                } finally { for (const part of captioned.parts) scoped.remove(part); }
                assert.equal(updates.size, captionTicks); assert.equal(calls.length, captionCalls); assert.equal(animations.size, 0);
                live = { ...live, title: 'Host other' }; targeted(live, ['calibration-header']); live = { ...live, status: 'Host state!' }; targeted(live, ['calibration-status']); live = { ...live, progress: .65 }; targeted(live, ['tpose-ring']); depthState(); assert.ok(painted(status).text.some(t => t.value === 'Host state!'), 'Status remains supplied, not derived from progress');
                live = { ...live, locked: true }; targeted(live, ['tpose-ring', 'ob-celebrate']); assert.equal(animations.size, 1); const start = calls.length; assert.equal(ring.done, true); identical({ ...live }); step(799); assert.equal(calls.length, start); step(1); assert.equal(calls.length, start + 1); intent(['celebrationComplete', ring]); assert.equal(burst.hidden, true); assert.equal(animations.size, 0); identical({ ...live }, burst); identical({ ...live }); step(1000); assert.equal(calls.length, start + 1);
                s.update({ ...live, locked: false }); s.update({ ...live, locked: true }); step(300); s.update({ ...live, locked: false, status: 'Host state!' }); const clear = calls.length; step(500); assert.equal(calls.length, clear, 'Cleared lock cannot publish stale visual completion'); assert.equal(ring.done, false); assert.equal(animations.size, 0);
                s.update({ ...model, locked: true }); const retiredRing = find('tpose-ring'), retiredCount = calls.length; stage(noticeModel); step(800); assert.equal(calls.length, retiredCount, 'Retired locked body completion is inert'); assert.equal(animations.size, 0); const notice = find('calibration-notice'), action = find('calibration-inputSettings'); assert.equal(notice.y, 420); assert.equal(action.y, 560); assert.equal(action.w, Math.min(420, c.w - 80)); assert.equal(footer().length, 1); assert.ok(!s.parts.some(p => p.name === 'tpose-ring' || p.name === 'calibration-status')); native(action, 'inputSettings'); live = { ...noticeModel, notice: 'Host notice!' }; targeted(live, ['calibration-notice']); live = { ...live, noticeAction: { ...live.noticeAction, available: false } }; targeted(live, ['calibration-inputSettings']); const denied = calls.length; select(action); assert.equal(calls.length, denied); identical({ ...live, noticeAction: { ...live.noticeAction } });
                const xrNotice = { ...noticeModel, noticeAction: { ...noticeModel.noticeAction, kind: 'enterVr', label: 'Host XR' } }; stage(xrNotice); native(find('calibration-enterVr'), 'enterVr');
                for (const base of [noticeModel, xrNotice]) { s.update(base); for (const patch of [{ busy: true }, { busy: null }, { busy: undefined }, { disabled: true }, { disabled: null }, { disabled: undefined }, ...[{ available: false }, { available: null }, { available: undefined }, { disabled: true }, { disabled: null }, { disabled: undefined }].map(p => ({ noticeAction: { ...base.noticeAction, ...p } }))]) { s.update({ ...base, ...patch }); const p = find(`calibration-${base.noticeAction.kind}`), n = calls.length; assert.ok(p.disabled && p.target.disabled); select(p); assert.equal(calls.length, n); } }
                const blank = { ...noticeModel, title: null, subtitle: null, notice: null, status: null, noticeAction: { ...noticeModel.noticeAction, label: '' } }; s.update(blank); for (const p of s.parts) assert.equal(painted(p).text.length, 0, 'Null supplied notice/copy/empty label has no defaults'); native(find('calibration-inputSettings'), 'inputSettings'); s.update({ ...blank, noticeAction: null }); assert.equal(footer().length, 0);
                const nulls = { ...model, title: null, subtitle: null, status: null, progress: null, locked: null }; s.update(nulls); for (const p of s.parts) assert.equal(painted(p).text.length, 0); for (const progress of [null, NaN, Infinity, 0]) { s.update({ ...nulls, progress }); assert.equal(find('tpose-ring').progress, 0); assert.ok(!nativeArcs(find('tpose-ring')).some(a => a[3] === -Math.PI / 2)); } identical({ ...nulls, progress: 0 });
                stage({ ...model, locked: true }); const replayRing = find('tpose-ring'), replay = calls.length; assert.notEqual(replayRing, retiredRing); step(800); assert.equal(calls.length, replay + 1); intent(['celebrationComplete', replayRing]); identical({ ...model, locked: true }, find('ob-celebrate')); identical({ ...model, locked: true });
                //37.10 reuses subtitle, the already-rendered host instruction seam.
                // Synthetic copy tests rendering only; no assumed pose/grip policy.
                const promptCount = calls.length; stage({ ...model, subtitle: null }); const absentLayout = s.parts.map(p => [p.name, p.x, p.y, p.w, p.h]);
                assert.deepEqual(painted(find('calibration-header')).text.map(t => t.value), [model.title]); assert.ok(s.parts.every(p => !painted(p).text.some(t => /T-pose|grip/i.test(t.value))), 'Missing host prompt invents no pose/input instruction');
                s.update({ ...model, subtitle: '' }); assert.deepEqual(s.parts.map(p => [p.name, p.x, p.y, p.w, p.h]), absentLayout, 'Missing/empty instruction adds no geometry'); s.update({ ...model, subtitle: null }); identical({ ...model, subtitle: null });
                const prompt = { ...model, subtitle: 'HOST prompt A' }; stage(prompt); const promptInk = painted(find('calibration-header')).text.find(t => t.value === prompt.subtitle);
                assert.ok(promptInk && promptInk.size >= m.TEXT_MIN && promptInk.y >= 100); assert.ok(find('calibration-header').y - find('calibration-header').h / 2 + promptInk.y + promptInk.size * .3 < find('tpose-ring').y - find('tpose-ring').h / 2, 'Supplied instruction is actually above the ring in the center panel');
                targeted({ ...prompt, subtitle: 'HOST prompt B' }, ['calibration-header']); identical({ ...prompt, subtitle: 'HOST prompt B' });
                // Root467-confirmed BOTH-HANDS host copy only, never a producer
                // default or an inference about one-handed controller input.
                const confirmedPrompt = { ...model, subtitle: 'Hold your controllers out to the sides in a T-pose. No buttons are required.' }; s.update(confirmedPrompt);
                const confirmedInk = painted(find('calibration-header')).text.filter(t => t.font.startsWith('400 ')); assert.equal(confirmedInk.map(t => t.value).join('').replace(/\s+/g, ''), confirmedPrompt.subtitle.replace(/\s+/g, '')); assert.ok(confirmedInk.every(t => t.size === subtitleSize && t.size >= m.TEXT_MIN), 'Confirmed supplied pose/no-buttons instruction retains actual native role/floor'); walk(); identical({ ...confirmedPrompt }); assert.equal(calls.length, promptCount);
                const fullPrompt = { ...model, subtitle: 'HOST supplied instruction ' + 'UNBROKEN-INSTRUCTION-TOKEN'.repeat(9) }; stage(fullPrompt);
                const completePrompt = painted(find('calibration-header')).text.filter(t => t.font.startsWith('400 ')); assert.equal(completePrompt.map(t => t.value).join('').replace(/\s+/g, ''), fullPrompt.subtitle.replace(/\s+/g, '')); assert.ok(completePrompt.every(t => t.size >= m.TEXT_MIN), 'Actual supplied VR prompt retains existing TEXT_MIN floor');
                walk(); identical({ ...fullPrompt }); assert.equal(calls.length, promptCount, 'Instruction publication/paging never creates input or calibration outcome'); assert.equal(animations.size, 0); assert.equal(find('tpose-ring').progress, model.progress); assert.notEqual(find('tpose-ring').done, true);
                long = { ...model, title: 'HOSTTITLETOKEN'.repeat(24), subtitle: 'Supplied subtitle prose '.repeat(28), status: 'HOSTSTATUSTOKEN'.repeat(18) }; stage(long); assert.ok(painted(find('calibration-header')).text.filter(t => t.font.startsWith('700 ')).every(t => t.size === titleSize), 'F2 long Calibration heading wraps without shrinking'); walk(); const longNotice = { ...noticeModel, title: 'Supplied title '.repeat(20), subtitle: 'HOSTSUBTITLETOKEN'.repeat(24), notice: 'HOSTNOTICETOKEN'.repeat(32), noticeAction: { ...noticeModel.noticeAction, label: 'Supplied host action label '.repeat(3) } }; stage(longNotice); walk(); identical({ ...longNotice, noticeAction: { ...longNotice.noticeAction } }); stage(long);
                replacements = [{ ...model, title: 'Replacement host heading '.repeat(20), locked: true }, { ...xrNotice, title: 'Replacement host heading '.repeat(20) }];
              } else {
                const panel = find('confirm-card'), title = find('confirm-title'), body = find('confirm-body'), titleInk = painted(title).text[0], bodyInk = painted(body).text[0]; assert.deepEqual([panel.x, panel.y, panel.w, panel.h, panel.depth], [c.x, 523, profile === 'mobile' ? Math.min(800, c.w) : Math.min(800, scoped.layout.width - 2 * scoped.layout.inset, profile === 'vr' ? c.w : 800), 350, 1.8]); assert.equal(titleInk.size, m.H2); assert.equal(bodyInk.size, m.BODY); assert.equal(title.y - title.h / 2 + titleInk.y - (panel.y - panel.h / 2), 82); assert.equal(body.y - body.h / 2 + bodyInk.y - (panel.y - panel.h / 2), 146); assert.equal(titleInk.x, title.w / 2); assert.equal(bodyInk.x, body.w / 2); assert.equal(footer().length, 2); native(find('confirm-no'), 'cancel'); native(find('confirm-yes'), 'confirm'); identical({ ...model, cancel: { ...model.cancel }, confirm: { ...model.confirm } });
                live = { ...live, title: 'Other title' }; targeted(live, ['confirm-title']); live = { ...live, body: 'Other body' }; targeted(live, ['confirm-body']); live = { ...live, confirm: { ...live.confirm, label: 'Host proceed' } }; targeted(live, ['confirm-yes']); live = { ...live, confirm: { ...live.confirm, enabled: false } }; targeted(live, ['confirm-yes']); const denied = calls.length; select(find('confirm-yes')); assert.equal(calls.length, denied); identical({ ...live, cancel: { ...live.cancel }, confirm: { ...live.confirm } });
                for (const patch of [{ busy: true }, { busy: null }, { busy: undefined }, { disabled: true }, { disabled: null }, { disabled: undefined }]) { s.update({ ...model, ...patch }); const n = calls.length; for (const p of footer()) { assert.ok(p.disabled && p.target.disabled); select(p); } assert.equal(calls.length, n); }
                for (const [key, name] of [['cancel', 'confirm-no'], ['confirm', 'confirm-yes']]) for (const control of [null, undefined, { ...model[key], enabled: false }, { ...model[key], enabled: null }, { ...model[key], enabled: undefined }, { ...model[key], disabled: true }, { ...model[key], disabled: null }, { ...model[key], disabled: undefined }]) { s.update({ ...model, [key]: control }); const p = find(name), n = calls.length; assert.ok(p.disabled && p.target.disabled); select(p); assert.equal(calls.length, n); }
                const nulls = { ...model, title: null, body: null, cancel: null, confirm: null }; s.update(nulls); for (const p of s.parts) assert.equal(painted(p).text.length, 0, 'No Yes/Cancel/default copy or navigation substitute'); identical({ ...nulls }); const blank = { ...nulls, cancel: { ...model.cancel, label: null }, confirm: { ...model.confirm, label: null } }; s.update(blank); native(find('confirm-no'), 'cancel'); native(find('confirm-yes'), 'confirm');
                const measured = { ...model, cancel: { ...model.cancel, label: 'HOSTCONTROLTOKEN'.repeat(8) }, confirm: { ...model.confirm, label: 'HOSTCONTROLTOKEN'.repeat(8) } }; stage(measured); assert.ok(find('confirm-card').h > 350, 'Only measured long footer needs a taller safe-fit card'); bounds(); identical({ ...measured, cancel: { ...measured.cancel }, confirm: { ...measured.confirm } });
                long = { ...model, title: 'HOSTTITLETOKEN'.repeat(18), body: 'Host supplied body prose '.repeat(24) + 'HOSTBODYTOKEN'.repeat(40) }; stage(long); replacements = [model];
              }
              walk(); identical({ ...long }); rewind(); if (arrow('down') && !arrow('down').disabled) { select(arrow('down')); settle(); }
              const old = s.parts.slice(), states = old.map(p => [p.x, p.y, p.disabled, p.target, p.target?.disabled]), ticks = updates.size, add = scoped.add, reveal = scoped.reveal; let allocated = [];
              const rollback = () => { assert.ok(old.every((p, i) => s.parts[i] === p && p.alive && !p.removing && p.x === states[i][0] && p.y === states[i][1] && p.disabled === states[i][2] && p.target === states[i][3] && p.target?.disabled === states[i][4])); assert.ok(allocated.every(p => !p.alive || p.removing)); const n = calls.length; for (const p of allocated.filter(p => p.target)) { assert.ok(p.disabled && p.target.disabled); select(p); } step(800); assert.equal(calls.length, n, 'Failed candidate inputs/visual completions stay inert'); assert.equal(animations.size, 0); assert.equal(updates.size, ticks); identical({ ...long }); };
              for (const replacement of replacements) { allocated = []; let count = 0; scoped.add = spec => { if (++count === 5) throw new Error('Calibration confirmation allocation sentinel'); const p = add(spec); allocated.push(p); return p; }; try { assert.throws(() => s.update(replacement), /Calibration confirmation allocation sentinel/); } finally { scoped.add = add; } rollback(); allocated = []; scoped.add = spec => { const p = add(spec); allocated.push(p); return p; }; scoped.reveal = () => { throw new Error('Calibration confirmation reveal sentinel'); }; try { assert.throws(() => s.update(replacement), /Calibration confirmation reveal sentinel/); } finally { scoped.add = add; scoped.reveal = reveal; } rollback(); }
              const retired = stage(replacements[0]); assert.ok(retired.every(p => !p.alive || p.removing)); assert.equal(new Set(menu.hands.targets.map(t => t.name)).size, menu.hands.targets.length); const n = calls.length, final = s.parts.slice(); s.remove(); s.remove(); for (const p of final.filter(p => p.target)) select(p); step(800); assert.equal(calls.length, n, 'Removed native inputs and pending visual completion are inert'); assert.equal(animations.size, 0); assert.equal(updates.size, baseline); assert.ok(chrome.alive && !chrome.removing);
              for (const missingModel of kind === 'calibration' ? [noticeModel, { ...noticeModel, noticeAction: { ...noticeModel.noticeAction, kind: 'enterVr' } }] : [model]) { const missing = create({ kit: scoped, menu }, { model: missingModel, actions: {} }); for (const p of missing.parts.filter(p => p.target && !/-(up|down)$/.test(p.name))) { assert.ok(p.disabled && p.target.disabled); select(p); } assert.equal(calls.length, n); missing.remove(); missing.remove(); assert.equal(updates.size, baseline); }
              if (kind === 'calibration') {
                // xqm.13: same Calibration factory/clock/canvas/native kit; host owns media and Next.
                const nextCalls = [], L = scoped.layout, next = api.button(scoped, 'tracking-host-next', L.right - 144, L.footerY, 240, m.TARGET_MIN, 'Next', (...args) => nextCalls.push(args)); next.keep = true; api.disableTarget(menu, next, true); const nextTarget = next.target, source = document.createElement('canvas'); source.width = 640; source.height = 360; source.play = source.pause = source.close = source.stop = () => assert.fail('Borrowed HOST media must never be started/stopped/destroyed by presenter');
                let facts = freezeHome({ ...calibrationModel, view: 'tracking', progress: null, locked: true, status: 'IGNORED status', notice: 'IGNORED notice', noticeAction: noticeModel.noticeAction, tracking: { state: 'loading', guidance: 'Step back so your whole body is in frame', label: 'Getting body tracking ready…', error: 'IGNORED error', feed: { source, frameVersion: 0, width: 640, height: 360 }, retry: { label: 'Host Retry', available: true, disabled: false }, framing: { inFrame: false, label: 'HOST framing' } } });
                const trackingActions = { ...actions, retry: (...args) => calls.push(['retry', ...args]) }, track = createCalibrationScreen({ kit: scoped, menu }, { model: facts, actions: trackingActions }); track.reveal({ delay: 0 }); const lookup = name => { const p = track.parts.find(p => p.name === name); assert.ok(p, `tracking/${profile}: ${name}`); return p; }; for (let frame = 0; frame < 8; frame++) for (const fn of before) fn(.1);
                try {
                let ring = lookup('calibration-tracking-ring'), feed = lookup('calibration-tracking-feed'); assert.equal(ring.depth, 1.75); assert.equal(feed.depth, 1.75); assert.ok(!track.parts.some(p => ['tpose-ring', 'ob-celebrate', 'calibration-status', 'calibration-notice', 'calibration-retry'].includes(p.name))); assert.ok(track.parts.filter(p => p.target).every(p => /calibration-(up|down)$/.test(p.name)), 'Loading creates no action, pose overlay or body Continue'); assert.equal(painted(lookup('calibration-tracking-guidance')).text.map(t => t.value).join(' '), facts.tracking.guidance); assert.equal(painted(lookup('calibration-tracking-label')).text.map(t => t.value).join(' '), facts.tracking.label); assert.equal(painted(lookup('calibration-tracking-error')).text.length, 0); assert.equal(painted(lookup('calibration-tracking-framing')).text.length, 0, 'Loading framing remains absent even when supplied');
                const images = [], drawImage = draw.drawImage, imageStart = uploads.length; draw.drawImage = (...args) => { images.push(args); return drawImage.apply(draw, args); }; try { feed.redraw(); } finally { draw.drawImage = drawImage; } assert.equal(images.length, 1); assert.equal(images[0].length, 5, 'Whole source draw, never a source-crop overload'); assert.equal(images[0][0], source); const [, ix, iy, iw, ih] = images[0]; assert.ok(Math.abs(iw / ih - 640 / 360) < .001 && ix >= 0 && iy >= 0 && Math.abs(ix * 2 + iw - feed.w) < .001 && Math.abs(iy * 2 + ih - feed.h) < .001 && Math.hypot(iw, ih) <= Math.min(feed.w, feed.h) - 8 + .001, `tracking/${profile}: entire host frame contained in circular centre ${JSON.stringify({ ix, iy, iw, ih, w: feed.w, h: feed.h })}`); assert.ok(uploads.slice(imageStart).includes(feed.tex) && feed.nativePlateMat.params.get('uTex') === feed.tex);
                let count = calls.length, start = uploads.length, z = ring.inner.node.getLocalEulerAngles().z; for (let frame = 0; frame < 30; frame++) { step(16); for (const fn of updates) if (!before.has(fn)) fn(.016); } assert.ok(Math.abs(ring.inner.node.getLocalEulerAngles().z - z) > .01, 'Unknown progress rotates UI segment'); assert.equal(uploads.length, start);
                assert.equal(ring.kind, 'plate'); assert.equal(ring.noMat, true); assert.equal(ring.glassMats.length, 0); assert.ok(ring.nativePlateMat && ring.mats.includes(ring.nativePlateMat) && ring.nativePlateMat.params.get('uTex') === ring.tex, 'Actual canvas texture is bound to the flat native plate, not legacy glass'); assert.ok(ring.w >= 160 && ring.w <= 340); assert.deepEqual([ring.x, ring.h, ring.canvasScale, ring.order, ring.manualProg], [c.x, ring.w, 3, 160, true]); assert.ok(Math.abs(feed.x - ring.x) < .001 && Math.abs(feed.y - ring.y) < .001 && Math.abs(feed.w - ring.w * .7) < .001 && Math.abs(feed.h - ring.h * .7) < .001); assert.equal(ring.progress, .22, 'Unknown remains a CONSTANT segment, not fabricated accumulating progress');
                { const flatDraw = ring.draw, arcs = []; let art; ring.draw = function (g, W, H, it) { const arc = g.arc; g.arc = function (...args) { arcs.push({ args, cap: this.lineCap }); return arc.apply(this, args); }; try { return flatDraw.call(this, g, W, H, it); } finally { g.arc = arc; } }; try { art = painted(ring); } finally { ring.draw = flatDraw; } const r = ring.w / 2, tube = ring.w * .068, a = -Math.PI / 2; assert.equal(art.text.length, 0); assert.deepEqual(art.shapes.map(s => [s.op, s.color, s.stroke]), [['stroke', api.palette.progressTrack, tube * 2], ['stroke', api.palette.highlight, tube * 2]]); assert.deepEqual(arcs.map(s => s.args), [[r, r, r - tube, 0, Math.PI * 2], [r, r, r - tube, a, a + Math.PI * 2 * .22]]); assert.ok(arcs.length === 2 && arcs.every(s => s.cap === 'butt')); }
                assert.equal(calls.length, count); assert.equal(animations.size, 0); assert.ok(next.disabled && next.target.disabled && next.target === nextTarget);
                for (const progress of [-.5, 0, .37, 1, 1.5, null, NaN]) {
                  const previous = Number.isFinite(facts.progress) ? Math.max(0, Math.min(1, facts.progress)) : null, value = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : null, ui = value === null ? .22 : value, old = track.parts.slice(), textures = old.map(p => p.tex), material = ring.nativePlateMat; start = uploads.length; facts = freezeHome({ ...facts, progress }); track.update(facts);
                  assert.ok(old.every((p, i) => track.parts[i] === p)); assert.equal(ring.progress, ui); assert.equal(ring.glassMats.length, 0); assert.equal(ring.nativePlateMat, material); assert.equal(material.params.get('uTex'), ring.tex); assert.deepEqual(uploads.slice(start), value !== previous ? [ring.tex] : [], 'Changed normalized progress uploads EXACTLY one native ring canvas; identical known/unknown progress uploads ZERO'); assert.deepEqual(old.filter((p, i) => p.tex !== textures[i]).map(p => p.name), value !== previous ? ['calibration-tracking-ring'] : [], 'Known progress never repaints borrowed feed or independent copy');
                  { const flatDraw = ring.draw, arcs = []; let art; ring.draw = function (g, W, H, it) { const arc = g.arc; g.arc = function (...args) { arcs.push({ args, cap: this.lineCap }); return arc.apply(this, args); }; try { return flatDraw.call(this, g, W, H, it); } finally { g.arc = arc; } }; try { art = painted(ring); } finally { ring.draw = flatDraw; } const r = ring.w / 2, tube = ring.w * .068, a = -Math.PI / 2; assert.deepEqual(art.shapes.map(s => [s.op, s.color, s.stroke]), [['stroke', api.palette.progressTrack, tube * 2], ...(ui > 0 ? [['stroke', api.palette.highlight, tube * 2]] : [])]); assert.deepEqual(arcs.map(s => s.args), [[r, r, r - tube, 0, Math.PI * 2], ...(ui > 0 ? [[r, r, r - tube, a, a + Math.PI * 2 * ui]] : [])]); assert.ok(arcs.length >= 1 && arcs.every(s => s.cap === 'butt')); }
                  count = calls.length; const clockUploads = uploads.length; step(800); assert.equal(uploads.length, clockUploads, 'UI clock/unknown rotation never uploads canvas or borrowed feed'); assert.equal(calls.length, count, 'Tracking progress1/locked/time never celebrates or grants readiness'); assert.equal(animations.size, 0); assert.ok(!track.parts.some(p => p.name === 'tpose-ring' || p.name === 'ob-celebrate')); assert.ok(next.disabled && next.target.disabled);
                }
                let held = track.parts.slice(); start = uploads.length; track.update(freezeHome({ ...facts, tracking: { ...facts.tracking, feed: { ...facts.tracking.feed } } })); assert.equal(uploads.length, start); assert.ok(held.every((p, i) => track.parts[i] === p)); for (const patch of [{ frameVersion: 1 }, { width: 360, height: 640 }]) { const textures = held.map(p => p.tex); facts = freezeHome({ ...facts, tracking: { ...facts.tracking, feed: { ...facts.tracking.feed, ...patch } } }); track.update(facts); assert.ok(held.every((p, i) => track.parts[i] === p)); assert.deepEqual(held.filter((p, i) => p.tex !== textures[i]).map(p => p.name), ['calibration-tracking-feed'], 'New frame/version/dimensions repaint ONLY feed'); start = uploads.length; track.update(facts); assert.equal(uploads.length, start); }
                const readyTextures = held.map(p => p.tex); start = uploads.length; facts = freezeHome({ ...facts, tracking: { ...facts.tracking, state: 'ready' } }); track.update(facts); assert.ok(held.every((p, i) => track.parts[i] === p), 'Ordinary loading-to-ready retains media/ring/targets'); assert.equal(ring.progress, 0); assert.equal(ring.glassMats.length, 0); assert.deepEqual(uploads.slice(start), [ring.tex, lookup('calibration-tracking-framing').tex], 'Ready repaints the changed flat ring plus newly visible framing copy, never borrowed feed'); assert.deepEqual(held.filter((p, i) => p.tex !== readyTextures[i]).map(p => p.name), ['calibration-tracking-ring', 'calibration-tracking-framing']);
                { const flatDraw = ring.draw, arcs = []; let art; ring.draw = function (g, W, H, it) { const arc = g.arc; g.arc = function (...args) { arcs.push({ args, cap: this.lineCap }); return arc.apply(this, args); }; try { return flatDraw.call(this, g, W, H, it); } finally { g.arc = arc; } }; try { art = painted(ring); } finally { ring.draw = flatDraw; } const r = ring.w / 2, tube = ring.w * .068; assert.deepEqual(art.shapes.map(s => [s.op, s.color, s.stroke]), [['stroke', api.palette.progressTrack, tube * 2]]); assert.deepEqual(arcs.map(s => s.args), [[r, r, r - tube, 0, Math.PI * 2]]); assert.equal(arcs[0].cap, 'butt'); }
                const neutral = ring.inner.node.getLocalEulerAngles().z; for (const fn of updates) if (!before.has(fn)) fn(.1); assert.equal(ring.inner.node.getLocalEulerAngles().z, neutral); api.disableTarget(menu, next, false);
                for (const inFrame of [false, null, true]) { const textures = track.parts.map(p => p.tex); facts = freezeHome({ ...facts, tracking: { ...facts.tracking, framing: { inFrame, label: 'HOST framing' } } }); const previous = track.parts.slice(); track.update(facts); assert.ok(previous.every((p, i) => track.parts[i] === p)); const changed = previous.filter((p, i) => p.tex !== textures[i]).map(p => p.name); assert.deepEqual(changed, inFrame === false ? [] : ['calibration-tracking-framing']); const info = lookup('calibration-tracking-framing'), ink = painted(info).text; assert.deepEqual(ink.map(t => t.value), ['HOST framing']); assert.equal(ink[0].size, m.TEXT_MIN); assert.ok(!info.target && next.target === nextTarget && !next.disabled && !next.target.disabled && !next.removing); assert.ok(track.parts.filter(p => p.target).every(p => /calibration-(up|down)$/.test(p.name)), 'Ready false/null soft framing NEVER creates Continue/Next/action'); count = nextCalls.length; select(next); assert.equal(nextCalls.length, count + 1); start = uploads.length; track.update(facts); assert.equal(uploads.length, start); }
                facts = freezeHome({ ...facts, tracking: { ...facts.tracking, framing: null } }); track.update(facts); assert.equal(painted(lookup('calibration-tracking-framing')).text.length, 0); assert.ok(!next.disabled && !next.target.disabled);
                const ready = createCalibrationScreen({ kit: scoped, menu }, { model: facts, actions: trackingActions }); ready.reveal({ delay: 0 }); assert.ok(ready.parts.some(p => p.name === 'calibration-tracking-feed') && !ready.parts.some(p => p.name === 'tpose-ring'), 'Explicit ready-on-entry is displayed, never SDK auto-skipped'); ready.remove();
                const old = track.parts.slice(), reveal = scoped.reveal, remove = scoped.remove; let staged = false, retired = 0; scoped.reveal = (parts, options) => { assert.ok(old.every(p => p.alive && !p.removing)); staged = true; return reveal(parts, options); }; scoped.remove = p => { if (old.includes(p)) { assert.ok(staged); retired++; } return remove(p); }; facts = freezeHome({ ...facts, progress: 1, tracking: { ...facts.tracking, state: 'error', error: 'HOST failure', retry: { label: 'Host Retry', available: true, disabled: false } } }); try { track.update(facts); } finally { scoped.reveal = reveal; scoped.remove = remove; } assert.ok(staged && retired === old.length); let retry = lookup('calibration-retry'); assert.equal(painted(lookup('calibration-tracking-error')).text.map(t => t.value).join(' '), 'HOST failure'); assert.equal(painted(lookup('calibration-tracking-framing')).text.length, 0); count = calls.length; retry.target.onSelect('ray'); assert.equal(calls.length, count, 'Unrevealed current Retry remains inert'); for (let frame = 0; frame < 8; frame++) for (const fn of before) fn(.1);
                assert.ok(retry.w >= m.TARGET_MIN && retry.h >= m.TARGET_MIN && retry.y - retry.h / 2 >= c.top - .001 && retry.y + retry.h / 2 <= c.bottom + .001 && retry.x - retry.w / 2 >= c.left - .001 && retry.x + retry.w / 2 <= c.right + .001, `tracking/${profile}/error: actual Retry safe rect ${JSON.stringify({ x: retry.x, y: retry.y, w: retry.w, h: retry.h, top: c.top, bottom: c.bottom })}`); const frozen = JSON.stringify(facts); native(retry, 'retry'); assert.equal(JSON.stringify(facts), frozen); assert.equal(animations.size, 0);
                for (const patch of [{ busy: true }, { busy: null }, { busy: undefined }, { disabled: true }, { disabled: null }, { disabled: undefined }, ...[{ available: false }, { available: null }, { available: undefined }, { disabled: true }, { disabled: null }, { disabled: undefined }].map(p => ({ tracking: { ...facts.tracking, retry: { ...facts.tracking.retry, ...p } } }))]) { track.update({ ...facts, ...patch }); const p = lookup('calibration-retry'); assert.ok(p.disabled && p.target.disabled); count = calls.length; select(p); assert.equal(calls.length, count); } track.update(facts); retry = lookup('calibration-retry'); const hidden = retry.hidden, disabled = retry.disabled, targetDisabled = retry.target.disabled; count = calls.length; retry.hidden = true; select(retry); assert.equal(calls.length, count); retry.hidden = hidden; retry.disabled = true; select(retry); assert.equal(calls.length, count); retry.disabled = disabled; retry.target.disabled = true; select(retry); assert.equal(calls.length, count); retry.target.disabled = targetDisabled;
                held = track.parts.slice(); const ticks = updates.size, allocated = new Set(scoped.items); scoped.reveal = (parts, options) => { reveal(parts, options); throw new Error('Tracking reveal sentinel'); }; try { assert.throws(() => track.update({ ...calibrationModel, locked: true }), /Tracking reveal sentinel/); } finally { scoped.reveal = reveal; } assert.ok(held.every((p, i) => track.parts[i] === p && p.alive && !p.removing)); assert.ok([...scoped.items].filter(p => !allocated.has(p)).every(p => !p.alive || p.removing)); assert.equal(updates.size, ticks); count = calls.length; step(800); assert.equal(calls.length, count); assert.equal(animations.size, 0);
                const stale = retry.target.onSelect; track.update(calibrationModel); count = calls.length; stale('ray'); assert.equal(calls.length, count); assert.ok(track.parts.some(p => p.name === 'tpose-ring') && !track.parts.some(p => p.name === 'calibration-tracking-feed')); assert.ok(!next.disabled && !next.target.disabled); track.update(facts); retry = lookup('calibration-retry'); for (let frame = 0; frame < 8; frame++) for (const fn of before) fn(.1); native(retry, 'retry');
                const missing = createCalibrationScreen({ kit: scoped, menu }, { model: facts, actions: {} }), denied = missing.parts.find(p => p.name === 'calibration-retry'); assert.ok(denied?.disabled && denied.target.disabled); count = calls.length; select(denied); assert.equal(calls.length, count); missing.remove();
                // xqm.18: canonical mock69–86 short error, not a fabricated long-copy budget.
                const shortError = freezeHome({ view: 'tracking', title: 'Webcam setup', subtitle: null, status: null, notice: null, locked: null, noticeAction: null, progress: null, busy: false, disabled: false, tracking: { state: 'error', guidance: 'Step back so your whole body is in frame', label: 'Body tracking didn’t load', error: 'Check your connection, then try again.', feed: null, retry: { label: 'Retry', available: true, disabled: false }, framing: null } });
                let trackingTestModel = shortError;
                try {
                  track.update(shortError); for (let i = 0; i < 8; i++) for (const fn of before) fn(.1);
                  const action = lookup('calibration-retry'), guidance = lookup('calibration-tracking-guidance'), error = lookup('calibration-tracking-error');
                  assert.ok(action.target && !action.disabled && !action.target.disabled && action.w >= m.TARGET_MIN && action.h >= m.TARGET_MIN && action.y - action.h / 2 >= c.top && action.y + action.h / 2 <= c.bottom);
                  for (const [p, value] of [[guidance, shortError.tracking.guidance], [lookup('calibration-tracking-label'), shortError.tracking.label], [error, shortError.tracking.error], [action, 'Retry']]) assert.equal(painted(p).text.map(t => t.value).join('').replace(/\s+/g, ''), value.replace(/\s+/g, ''));
                  if (profile === 'desktop') {
                    assert.ok(!track.parts.some(p => /^calibration-(up|down)$/.test(p.name)), 'Canonical1600x1000 short tracking error needs NO pager at initial rest');
                    for (const p of [guidance, error]) { const v = p.scrollViewports[0]; assert.ok(p.y - p.h / 2 >= v.y - .01 && p.y + p.h / 2 <= v.y + v.h + .01, `${p.name}: whole native copy rectangle visible AT REST`); for (const t of painted(p).text) { const y = p.y - p.h / 2 + t.y; assert.ok(y - t.size * .95 >= v.y - .01 && y + t.size * .3 <= v.y + v.h + .01, `${p.name}: full conservative ink visible AT REST`); } }
                    const v = error.scrollViewports[0]; assert.ok(action.y - action.h / 2 - (v.y + v.h) >= Math.max(25, m.TARGET_GAP) - .01, 'Actual full Retry target keeps the same footer gap as viewport budget');
                  }
                  native(action, 'retry'); assert.ok(next.target === nextTarget && !next.disabled && !next.target.disabled); api.disableTarget(menu, next, true); track.update(shortError); assert.ok(next.disabled && next.target.disabled, 'Canonical error and Retry do NOT infer host Next'); api.disableTarget(menu, next, false);
                  trackingTestModel = freezeHome({ ...shortError, tracking: { ...shortError.tracking, guidance: 'HOSTFULLGUIDANCETOKEN'.repeat(32), label: 'Host complete tracking label '.repeat(24), error: 'HOSTCOMPLETEERRORTOKEN'.repeat(36) } }); track.update(trackingTestModel); for (let i = 0; i < 8; i++) for (const fn of before) fn(.1);
                  const longRows = track.parts.filter(p => /calibration-tracking-(guidance|label|error)$/.test(p.name)); for (const p of longRows) { const field = p.name.split('-').at(-1), text = painted(p).text; assert.equal(text.map(t => t.value).join('').replace(/\s+/g, ''), trackingTestModel.tracking[field].replace(/\s+/g, '')); assert.ok(text.every(t => t.size === (field === 'error' ? m.TEXT_MIN : m.BODY) && t.width <= p.w + .01)); }
                  const lines = longRows.flatMap(p => painted(p).text.map((t, i) => ({ p, t, key: `${p.id}/${i}` }))), seen = new Set(); let pages = 0, done = false; assert.ok(track.parts.some(p => p.name === 'calibration-down'), 'Whole long tracking/error copy still uses native pagination');
                  while (!done) { for (let frame = 0; frame < 24; frame++) { for (const { p, t, key } of lines) { const v = p.scrollViewports[0], y = p.y - p.h / 2 + t.y; if (y - t.size * .95 >= v.y - .5 && y + t.size * .2 <= v.y + v.h + .5) seen.add(key); } if (frame === 0) { const down = lookup('calibration-down'), action = lookup('calibration-retry'); assert.ok(!action.hidden && !action.disabled && !action.target.disabled && action.h >= m.TARGET_MIN && action.y - action.h / 2 >= c.top - .01 && action.y + action.h / 2 <= c.bottom + .01, 'Whole native Retry remains available while long body pages'); if (down.disabled) { done = true; break; } assert.ok(pages++ < 180); const n = calls.length; select(down); assert.equal(calls.length, n, 'Tracking pagination never infers a host action'); } step(16); } }
                  assert.equal(seen.size, lines.length, `tracking/${profile}: every full long guidance/label/error line reachable by native tween/paging`); native(lookup('calibration-retry'), 'retry'); assert.ok(next.target === nextTarget && !next.disabled && !next.target.disabled);
                } catch (error) { console.error('Tracking18 native first failure', JSON.stringify({ profile, model: trackingTestModel, centre: c, parts: track.parts.map(p => ({ name: p.name, rect: [p.x - p.w / 2, p.y - p.h / 2, p.w, p.h], viewport: p.scrollViewports, disabled: p.disabled, hidden: p.hidden, show: p.show, want: p.want, targetDisabled: p.target?.disabled })) })); throw error; }
                track.update(facts); retry = lookup('calibration-retry');
                const removed = retry.target.onSelect; track.remove(); track.remove(); count = calls.length; start = uploads.length; removed('ray'); track.update(facts); for (const fn of updates) if (!before.has(fn)) fn(.1); step(800); assert.equal(calls.length, count); assert.equal(uploads.length, start); assert.equal(animations.size, 0); assert.equal(updates.size, baseline); assert.ok(next.alive && !next.removing && next.target === nextTarget && !next.disabled && !next.target.disabled); assert.ok(chrome.alive && !chrome.removing);
                } catch (error) { console.error('Tracking20 FIRST native failure', JSON.stringify({ profile, model: facts, next: { disabled: next.disabled, targetDisabled: next.target.disabled }, parts: track.parts.map(p => ({ name: p.name, kind: p.kind, noMat: p.noMat, progress: p.progress, glassMaterials: p.glassMats?.length, rect: [p.x - p.w / 2, p.y - p.h / 2, p.w, p.h], viewport: p.scrollViewports, hidden: p.hidden, disabled: p.disabled, show: p.show, want: p.want })) })); throw error; }
              }
            } finally { scoped.dispose(); }
            assert.ok(menu.hands.targets.length === 1 && menu.hands.targets[0] === hostTarget); assert.equal(updates.size, 0); assert.equal(animations.size, 0);
          }
        }
        globalThis.innerWidth = 1600; globalThis.innerHeight = 1000;
        for (const [create, model] of [[createCalibrationScreen, calibrationModel], [createWorkoutConfirmationScreen, confirmationModel]]) { menu.xr.active = false; const scoped = api.createKit(menu, pc); try { const s = create({ kit: scoped, menu }, { model, actions: {} }); s.reveal({ delay: 0 }); const old = s.parts.slice(), reveal = scoped.reveal, remove = scoped.remove; let staged = false; scoped.reveal = (parts, options) => { assert.ok(old.every(p => p.alive && !p.removing)); staged = true; return reveal(parts, options); }; scoped.remove = p => { if (old.includes(p)) assert.ok(staged); return remove(p); }; try { menu.xr.active = true; s.update(model); } finally { scoped.reveal = reveal; scoped.remove = remove; } assert.ok(staged && old.every(p => p.removing || !p.alive) && s.parts.every(p => !old.includes(p))); s.remove(); s.remove(); } finally { scoped.dispose(); } assert.ok(menu.hands.targets.length === 1 && menu.hands.targets[0] === hostTarget); assert.equal(updates.size, 0); assert.equal(animations.size, 0); }
      } finally { animations.clear(); globalThis.performance = saved.performance; globalThis.setInterval = saved.interval; globalThis.clearInterval = saved.clear; menu.xr.active = saved.xr; globalThis.innerWidth = saved.width; globalThis.innerHeight = saved.height; menu.context.worldAt = saved.worldAt; menu.context.pxAt = saved.pxAt; }
    }
    console.log('Calibration/WorkoutConfirmation public native supplied facts/intents/art-ring/800ms visual-only completion/unknowns/source hierarchy/full-footer/actual scroll/targeted-paint/staged-lifetime checks passed (source-only).');
    // xqm.3/.4: factual device Privacy and action-free Age Notice, same public/native fixture.
    {
      const saved = { performance: globalThis.performance, xr: menu.xr.active, width: globalThis.innerWidth, height: globalThis.innerHeight }; let now = 1000; globalThis.performance = { now: () => now };
      const preference = (id, on) => ({ id, label: 'Host label', sub: 'Host hint', value: 'Host value', on, restricted: false, restriction: 'Host note', available: true, disabled: false });
      const deviceModel = freezeHome({ title: 'Host privacy', message: 'Host message', preferences: [preference('host-capture:42', true), preference('host-region:custom', false)], showBack: true, back: { label: 'Host back', available: true, disabled: false }, busy: false, disabled: false }), ageModel = freezeHome({ headline: 'Host notice', detail: 'Host detail' });
      try {
        for (const [profile, width, height] of [['desktop', 1600, 1000], ['mobile', 390, 844], ['vr', 1280, 800]]) {
          globalThis.innerWidth = width; globalThis.innerHeight = height; menu.xr.active = profile === 'vr';
          for (const kind of ['device', 'age']) {
            const scoped = api.createKit(menu, pc, { profile }), kitTick = [...updates].at(-1), m = scoped.metrics, c = scoped.layout.centre, model = kind === 'device' ? deviceModel : ageModel, create = kind === 'device' ? createDevicePrivacyScreen : createAgeNoticeScreen;
            try {
              let hostSelections = 0; const chrome = scoped.add({ kind: 'plate', name: 'host-owned-next', x: 800, y: 40, w: 100, h: 75, keep: true, noMat: true, onSelect() { hostSelections++; } }); api.hoverTip(scoped, chrome, 'Host'); const chromeTarget = chrome.target, baseline = updates.size, before = new Set(updates), calls = [], actions = { selectPreference: (...args) => calls.push(['selectPreference', ...args]), back: (...args) => calls.push(['back', ...args]) };
              const s = create({ kit: scoped, menu }, kind === 'device' ? { model, actions } : { model }); s.reveal({ delay: 0 });
              // Long Device/Age stages reveal fresh SHOW0 owners; settle only current visibility before native input.
              const find = name => { const p = s.parts.find(p => p.name === name); assert.ok(p, `${kind}/${profile}: ${name}`); return p; }, control = id => { const p = find(`device-privacy-${id}`); assert.equal(p.preferenceId, id); return p; }, select = p => { assert.ok(p.target); for (const part of s.parts) part.show = part.want; p.show = p.want = 1; p.target.onSelect('ray'); };
              const settle = sample => { for (let i = 0; i < 24; i++) { now += 16; for (const fn of updates) if (!before.has(fn)) fn(); sample?.(); } }, arrow = direction => s.parts.find(p => p.name === `${kind === 'device' ? 'device-privacy' : 'age-notice'}-${direction}`);
              const rewind = () => { let n = 0; while (arrow('up') && !arrow('up').disabled) { assert.ok(n++ < 180); select(arrow('up')); settle(); } }, seek = id => { rewind(); let n = 0; while (control(id).hidden || control(id).disabled) { assert.ok(arrow('down') && !arrow('down').disabled && n++ < 180, `${id}: whole enabled native target reachable at rest`); select(arrow('down')); settle(); } return control(id); };
              const paint = p => { const align = [], fillText = draw.fillText; draw.fillText = function (...args) { align.push(this.textAlign); return fillText.apply(this, args); }; try { const result = painted(p); assert.equal(result.text.length, align.length); result.text.forEach((t, i) => { t.align = align[i]; }); return result; } finally { draw.fillText = fillText; } }, textLeft = t => t.x - (t.align === 'center' ? t.width / 2 : t.align === 'right' ? t.width : 0), compact = value => String(value ?? '').replace(/\s+/g, '');
              const copy = (p, expected) => assert.equal(compact(paint(p).text.map(t => t.value).join('')), compact(expected), `${p.name}: EVERY supplied character, no ellipsis/default policy`);
              const native = (p, key, id) => { assert.ok(!p.hidden && !p.disabled && !p.target.disabled); const n = calls.length, start = uploads.length; select(p); const actual = calls.at(-1), expected = key === 'selectPreference' ? [key, id, p, 'ray'] : [key, p, 'ray']; assert.equal(calls.length, n + 1); assert.ok(actual.length === expected.length && actual.every((v, i) => v === expected[i])); assert.equal(uploads.length, start, 'No optimistic toggle, navigation or domain publication'); };
              const identical = next => { const old = s.parts.slice(), states = old.map(p => [p.target, p.target?.disabled, p.disabled, p.fade, p.hidden]), start = uploads.length; s.update(next); assert.equal(uploads.length, start, `${kind}/${profile}: fresh identical facts upload ZERO`); assert.ok(old.every((p, i) => s.parts[i] === p && p.target === states[i][0] && p.target?.disabled === states[i][1] && p.disabled === states[i][2] && p.fade === states[i][3] && p.hidden === states[i][4])); };
              const targeted = (next, expected) => { const old = s.parts.slice(), targets = old.map(p => p.target), redraw = old.map(p => p.redraw), changed = new Set(); old.forEach((p, i) => { p.redraw = (...args) => { changed.add(p.name); return redraw[i](...args); }; }); try { s.update(next); assert.ok(old.every((p, i) => s.parts[i] === p && p.target === targets[i])); assert.deepEqual([...changed].sort(), expected.slice().sort()); } finally { old.forEach((p, i) => { p.redraw = redraw[i]; }); } };
              const stage = next => { const old = s.parts.slice(), reveal = scoped.reveal, remove = scoped.remove; let staged = false, retired = 0; scoped.reveal = (parts, options) => { assert.ok(old.every(p => p.alive && !p.removing)); staged = true; return reveal(parts, options); }; scoped.remove = p => { if (old.includes(p)) { assert.ok(staged, 'Reveal candidate BEFORE ANY old retirement'); retired++; } return remove(p); }; try { s.update(next); } finally { scoped.reveal = reveal; scoped.remove = remove; } assert.ok(staged && retired === old.length && s.parts.every(p => !old.includes(p))); const n = calls.length, start = uploads.length, positions = s.parts.map(p => [p.x, p.y]); for (const p of old.filter(p => p.target)) select(p); settle(); assert.equal(calls.length, n); assert.equal(uploads.length, start); assert.ok(s.parts.every((p, i) => p.x === positions[i][0] && p.y === positions[i][1])); };
              const metadata = () => { for (const p of s.parts.filter(p => p.scrollViewports)) { const v = p.scrollViewports[0], rect = draw.rect, rects = []; draw.rect = (...args) => { rects.push(args); return rect.apply(draw, args); }; try { p.redraw(); } finally { draw.rect = rect; } const expected = [v.x - (p.x - p.w / 2), v.y - (p.y - p.h / 2), v.w, v.h]; assert.ok(rects.some(r => r.every((value, i) => Math.abs(value - expected[i]) < .001)), 'Actual native canvas crop matches live metadata'); } };
              const bounds = () => { const panel = find(kind === 'device' ? 'device-privacy-panel' : 'ob-panel'), back = s.parts.find(p => p.name === 'device-privacy-back'); assert.ok(panel.y - panel.h / 2 >= c.top - .01 && panel.y + panel.h / 2 <= c.bottom + .01); if (back) { assert.ok(back.w >= m.TARGET_MIN && back.h >= m.TARGET_MIN && back.y + back.h / 2 <= panel.y + panel.h / 2 - 24 + .01); assert.ok(paint(back).text.every(t => t.size === m.BODY && textLeft(t) >= -.01 && textLeft(t) + t.width <= back.w + .01 && t.y - t.size * .95 >= -.01 && t.y + t.size * .2 <= back.h + .01)); } if (arrow('up')) { const v = s.parts.find(p => p.scrollViewports).scrollViewports[0], a = arrow('up'), b = arrow('down'); assert.ok(a.w >= m.TARGET_MIN && b.w >= m.TARGET_MIN && a.h >= m.TARGET_MIN && b.h >= m.TARGET_MIN); assert.ok(a.x + a.w / 2 + m.TARGET_GAP <= b.x - b.w / 2 + .01); assert.ok(a.y - a.h / 2 >= v.y + v.h + m.TARGET_GAP - .01); assert.ok(back ? a.y + a.h / 2 + m.TARGET_GAP <= back.y - back.h / 2 + .01 : a.y + a.h / 2 <= panel.y + panel.h / 2 - 25 + .01); } if (kind === 'age') assert.ok(s.parts.filter(p => p.target).every(p => p === arrow('up') || p === arrow('down')), 'Host footer Next/Back is NOT a body CTA'); };
              const walk = (ids = []) => { rewind(); const rows = s.parts.filter(p => p.scrollViewports), text = rows.flatMap(p => paint(p).text.map((t, i) => ({ p, t, initialY: p.y - p.h / 2 + t.y, key: `${p.id}/${i}` }))), seen = new Set(), reachable = new Set(), centered = new Set(), split = ids.filter(id => s.parts.some(p => p.name === `device-privacy-${id}-copy`)); const sample = (rest = false) => { for (const { p, t, key } of text) { const v = p.scrollViewports[0], y = p.y - p.h / 2 + t.y, x = p.x - p.w / 2 + textLeft(t); assert.ok(t.size >= m.TEXT_MIN && x >= v.x - .01 && x + t.width <= v.x + v.w + .01, 'Real recorded full-width ink stays inside native crop'); if (y - t.size * .95 >= v.y - .5 && y + t.size * .2 <= v.y + v.h + .5) seen.add(key); } if (rest) for (const id of ids) { const p = control(id), v = p.scrollViewports[0]; if (!p.hidden && !p.disabled && !p.target.disabled) { assert.ok(p.w >= m.TARGET_MIN && p.h >= m.TARGET_MIN && p.y - p.h / 2 >= v.y - .01 && p.y + p.h / 2 <= v.y + v.h + .01); reachable.add(id); if (split.includes(id) && Math.abs(p.y - (v.y + v.h / 2)) < .001 && !centered.has(id)) { centered.add(id); native(p, 'selectPreference', id); } } } }; sample(true); let n = 0; while (arrow('down') && !arrow('down').disabled) { assert.ok(n++ < 180); const count = calls.length; select(arrow('down')); assert.equal(calls.length, count, 'Presentation arrows never invoke domain actions'); settle(() => sample()); sample(true); } assert.equal(seen.size, text.length, `${kind}/${profile}: EVERY supplied native ink line fully reachable; missing=${JSON.stringify(text.filter(r => !seen.has(r.key)).slice(0, 6).map(({ p, t, initialY }) => ({ part: p.name, value: t.value, size: t.size, initialY, estimatedTop: initialY - t.size * .95, viewportY: p.scrollViewports[0].y, viewportH: p.scrollViewports[0].h })))}`); for (const id of ids) assert.ok(reachable.has(id), `${id}: native full target reachable at rest`); for (const id of split) assert.ok(centered.has(id), `${id}: exact native centre stop reached and selected at rest`); metadata(); bounds(); };
              metadata(); bounds(); let live = model, long;
              if (kind === 'device') {
                const panel = find('device-privacy-panel'), h = Math.min(650, c.h), header = find('device-privacy-title'), a = control(model.preferences[0].id), b = control(model.preferences[1].id), titleInk = paint(header).text[0]; assert.deepEqual([panel.x, panel.y, panel.w, panel.h, panel.depth], [c.x, Math.max(c.top + h / 2, Math.min(523, c.bottom - h / 2)), scoped.layout.homeCentre.w, h, 1.8]); assert.equal(titleInk.x, 0); assert.equal(header.x - header.w / 2 - (panel.x - panel.w / 2), 24); assert.equal(titleInk.y, Math.max(48, 24 + Math.max(25, m.H3) * .95)); assert.equal(titleInk.size, Math.max(25, m.H3)); assert.ok(Math.abs(a.y - a.h / 2 - (panel.y - panel.h / 2) - 114.5) < .001); assert.ok(Math.abs(b.y - b.h / 2 - (a.y + a.h / 2) - m.TARGET_GAP) < .001); assert.ok([a, b].every(p => p.target && p.h >= m.TARGET_MIN && !p.locked && !p.premium && !p.target.locked)); for (const p of [a, b]) assert.equal(paint(p).text[0].size, Math.max(21, m.BODY)); copy(header, model.title); copy(find('device-privacy-message'), model.message); copy(find('device-privacy-back'), model.back.label);
                const knob = (p, on) => { const result = paint(p); assert.ok(result.shapes.some(s => s.op === 'fill' && s.path.some(q => q.kind === 'rect' && q.w === 54 && q.h === 30))); assert.ok(result.shapes.some(s => s.op === 'fill' && s.color === '#fff' && s.path.some(q => q.kind === 'arc' && q.r === 12 && Math.abs(q.p[0] - (p.w - (on ? 71 : 95))) < .001))); assert.ok(!p.locked && !p.premium && !p.target.locked); };
                knob(a, true); knob(b, false); native(seek(model.preferences[0].id), 'selectPreference', model.preferences[0].id); knob(a, true); native(seek(model.preferences[1].id), 'selectPreference', model.preferences[1].id); native(find('device-privacy-back'), 'back'); identical({ ...model, preferences: model.preferences.map(p => ({ ...p })), back: { ...model.back } });
                rewind(); live = { ...live, title: 'Other privacy' }; targeted(live, ['device-privacy-title']); live = { ...live, message: 'Other message' }; targeted(live, ['device-privacy-message']); live = { ...live, preferences: live.preferences.map((p, i) => i ? p : { ...p, label: 'Other label', sub: 'Other hint', value: 'Other value', restriction: 'Other note' }) }; targeted(live, [`device-privacy-${model.preferences[0].id}`]); live = { ...live, preferences: live.preferences.map((p, i) => i ? p : { ...p, on: false }) }; targeted(live, [`device-privacy-${model.preferences[0].id}`]); kitTick(.1); kitTick(.1); knob(a, false); assert.equal(model.preferences[0].on, true, 'Frozen host truth is never flipped by input');
                live = { ...live, preferences: live.preferences.map((p, i) => i ? p : { ...p, on: true, restricted: true }) }; targeted(live, [`device-privacy-${model.preferences[0].id}`]); kitTick(.1); kitTick(.1); knob(a, true); assert.ok(a.disabled && a.target.disabled); const restricted = calls.length; select(a); assert.equal(calls.length, restricted, 'Restricted ON stays ON, not a paid lock'); identical({ ...live, preferences: live.preferences.map(p => ({ ...p })) });
                for (const patch of [{ busy: true }, { busy: null }, { busy: undefined }, { disabled: true }, { disabled: null }, { disabled: undefined }]) { s.update({ ...model, ...patch }); const n = calls.length; for (const p of s.parts.filter(p => p.target && p !== arrow('up') && p !== arrow('down'))) { assert.ok(p.disabled && p.target.disabled); select(p); } assert.equal(calls.length, n); }
                for (const patch of [{ on: null }, { on: undefined }, { restricted: true }, { restricted: null }, { restricted: undefined }, { available: false }, { available: null }, { available: undefined }, { disabled: true }, { disabled: null }, { disabled: undefined }]) { s.update({ ...model, preferences: model.preferences.map((p, i) => i ? p : { ...p, ...patch }) }); const p = control(model.preferences[0].id), n = calls.length; assert.ok(p.disabled && p.target.disabled); select(p); assert.equal(calls.length, n); }
                for (const patch of [{ available: false }, { available: null }, { available: undefined }, { disabled: true }, { disabled: null }, { disabled: undefined }]) { s.update({ ...model, back: { ...model.back, ...patch } }); const p = find('device-privacy-back'), n = calls.length; assert.ok(p.disabled && p.target.disabled); select(p); assert.equal(calls.length, n); }
                s.update(model); live = { ...model, back: { ...model.back, label: '' } }; targeted(live, ['device-privacy-back']); copy(find('device-privacy-back'), ''); native(find('device-privacy-back'), 'back'); stage({ ...model, showBack: false }); assert.ok(!s.parts.some(p => p.name === 'device-privacy-back')); s.update({ ...model, back: null }); assert.ok(!s.parts.some(p => p.name === 'device-privacy-back'));
                const nulls = { ...model, title: null, message: null, preferences: [{ ...model.preferences[0], label: null, sub: null, value: null, restriction: null, on: null }], showBack: false, back: null }; s.update(nulls); const unknown = control(model.preferences[0].id), unknownInk = paint(unknown); assert.deepEqual(unknownInk.text.map(t => t.value), ['—'], 'Unknown is not OFF or invented privacy copy'); assert.ok(!unknownInk.shapes.some(s => s.path.some(q => q.kind === 'rect' && q.w === 54 && q.h === 30))); copy(find('device-privacy-title'), null); assert.ok(unknown.disabled && unknown.target.disabled); identical({ ...nulls, preferences: nulls.preferences.map(p => ({ ...p })) });
                stage({ ...model, preferences: model.preferences.slice().reverse().map(p => ({ ...p, id: `changed:${p.id}` })) }); for (const p of s.parts.filter(p => p.preferenceId)) assert.ok(p.preferenceId.startsWith('changed:'));
                long = { ...model, title: 'HOSTTITLETOKEN'.repeat(20), message: 'Host supplied message '.repeat(24), preferences: model.preferences.map((p, i) => i ? p : { ...p, label: 'HOSTLABELTOKEN'.repeat(30), sub: 'Host supplied detail '.repeat(24), value: 'HOSTVALUETOKEN'.repeat(24), restriction: 'Host restriction '.repeat(12) }), back: { ...model.back, label: 'Host back label' } }; stage(long); const split = find(`device-privacy-${model.preferences[0].id}-copy`), toggle = control(model.preferences[0].id); assert.ok(!split.target && toggle.target && toggle.h === m.TARGET_MIN && toggle.w >= m.TARGET_MIN); copy(find('device-privacy-title'), long.title); copy(find('device-privacy-message'), long.message); copy(find('device-privacy-back'), long.back.label); for (const p of long.preferences) copy(s.parts.find(part => part.name === `device-privacy-${p.id}-copy`) ?? control(p.id), [p.label, p.sub, p.value, p.restriction].join('')); walk(long.preferences.map(p => p.id)); identical({ ...long, preferences: long.preferences.map(p => ({ ...p })), back: { ...long.back } });
                long = { ...long, preferences: long.preferences.map((p, i) => i ? p : { ...p, on: false }) }; targeted(long, [toggle.name]); long = { ...long, preferences: long.preferences.map((p, i) => i ? p : { ...p, label: p.label.replace('HOST', 'NEXT') }) }; targeted(long, [split.name]);
              } else {
                const panel = find('ob-panel'), headline = find('age-notice-headline'), detail = find('age-notice-detail'), primary = paint(headline).text[0], secondary = paint(detail).text[0], secondarySize = m.BODY; assert.deepEqual([panel.x, panel.y, panel.w, panel.h, panel.depth], [c.x, c.y, c.w, c.h, 1.8]); assert.equal(s.parts.length, 3); assert.equal(s.parts.filter(p => p.target).length, 0, 'No body policy action/empty bus, host footer owns Next'); copy(panel, null); copy(headline, model.headline); copy(detail, model.detail); assert.deepEqual([primary.size, primary.color, primary.x, primary.align], [m.H1, api.palette.text, headline.w / 2, 'center']); assert.deepEqual([secondary.size, secondary.color, secondary.x, secondary.align], [secondarySize, api.palette.text, detail.w / 2, 'center']); assert.ok(Math.abs(headline.y - headline.h / 2 + primary.y - c.top - 190) < .001); assert.ok(Math.abs(detail.y - detail.h / 2 + secondary.y - (headline.y - headline.h / 2 + primary.y) - 28 - secondarySize) < .001); identical({ ...model });
                live = { ...live, headline: 'Other notice' }; targeted(live, ['age-notice-headline']); live = { ...live, detail: 'Other detail' }; targeted(live, ['age-notice-detail']); live = { ...live, headline: null }; targeted(live, ['age-notice-headline']); live = { ...live, detail: null }; targeted(live, ['age-notice-detail']); for (const p of s.parts) copy(p, null); identical({ ...live });
                const balanced = { headline: 'Host supplied balanced headline with complete words and no inferred policy. '.repeat(2), detail: 'Host supplied separate detail' }; stage(balanced); rewind(); const hp = find('age-notice-headline'), dp = find('age-notice-detail'), hi = paint(hp).text, di = paint(dp).text, pitch = Math.round(m.H1 * 1.25); assert.ok(hi.length > 1); assert.ok(hi.every((t, i) => t.size === m.H1 && t.align === 'center' && (!i || Math.abs(t.y - hi[i - 1].y - pitch) < .001))); assert.ok(Math.abs(hp.y - hp.h / 2 + hi[0].y - c.top - 190) < .001); assert.ok(Math.abs(dp.y - dp.h / 2 + di[0].y - (hp.y - hp.h / 2 + hi.at(-1).y) - 28 - secondarySize) < .001); copy(hp, balanced.headline); copy(dp, balanced.detail); assert.equal(s.parts.filter(p => p.target).length, 0); identical({ ...balanced });
                long = { headline: 'HOSTHEADLINETOKEN'.repeat(48), detail: 'Host supplied detail prose '.repeat(32) + 'HOSTDETAILTOKEN'.repeat(36) }; stage(long); copy(find('age-notice-headline'), long.headline); copy(find('age-notice-detail'), long.detail); assert.equal(s.parts.filter(p => p.target).length, 2); assert.ok(s.parts.every(p => ['ob-panel', 'age-notice-headline', 'age-notice-detail', 'age-notice-up', 'age-notice-down'].includes(p.name)));
              }
              walk(kind === 'device' ? long.preferences.map(p => p.id) : []); identical(kind === 'device' ? { ...long, preferences: long.preferences.map(p => ({ ...p })), back: { ...long.back } } : { ...long }); rewind(); if (arrow('down') && !arrow('down').disabled) { select(arrow('down')); settle(); }
              const old = s.parts.slice(), states = old.map(p => [p.x, p.y, p.disabled, p.target, p.target?.disabled]), ticks = updates.size, add = scoped.add, reveal = scoped.reveal; let allocated = [];
              const rollback = () => { assert.ok(old.every((p, i) => s.parts[i] === p && p.alive && !p.removing && p.x === states[i][0] && p.y === states[i][1] && p.disabled === states[i][2] && p.target === states[i][3] && p.target?.disabled === states[i][4])); assert.ok(allocated.every(p => !p.alive || p.removing)); const n = calls.length, start = uploads.length; for (const p of allocated.filter(p => p.target)) { assert.ok(p.disabled && p.target.disabled); select(p); } settle(); assert.equal(calls.length, n); assert.equal(uploads.length, start); assert.equal(updates.size, ticks); identical({ ...long }); };
              let count = 0; scoped.add = spec => { if (++count === (kind === 'device' ? 5 : 3)) throw new Error('Device age allocation sentinel'); const p = add(spec); allocated.push(p); return p; }; try { assert.throws(() => s.update(model), /Device age allocation sentinel/); } finally { scoped.add = add; } rollback(); allocated = []; scoped.add = spec => { const p = add(spec); allocated.push(p); return p; }; scoped.reveal = () => { throw new Error('Device age reveal sentinel'); }; try { assert.throws(() => s.update(model), /Device age reveal sentinel/); } finally { scoped.add = add; scoped.reveal = reveal; } rollback();
              stage(model); assert.equal(new Set(menu.hands.targets.map(t => t.name)).size, menu.hands.targets.length); const n = calls.length, final = s.parts.slice(); s.remove(); s.remove(); for (const p of final.filter(p => p.target)) select(p); settle(); assert.equal(calls.length, n); assert.equal(updates.size, baseline); assert.ok(chrome.alive && !chrome.removing && chrome.target === chromeTarget && !chrome.disabled && !chrome.target.disabled); select(chrome); assert.equal(hostSelections, 1); assert.equal(calls.length, n);
              if (kind === 'device') { const missing = create({ kit: scoped, menu }, { model, actions: {} }); for (const p of missing.parts.filter(p => p.target && !/-(up|down)$/.test(p.name))) { assert.ok(p.disabled && p.target.disabled); select(p); } assert.equal(calls.length, n); missing.remove(); missing.remove(); assert.equal(updates.size, baseline); }
            } finally { scoped.dispose(); }
            assert.ok(menu.hands.targets.length === 1 && menu.hands.targets[0] === hostTarget); assert.equal(updates.size, 0);
          }
        }
        globalThis.innerWidth = 1600; globalThis.innerHeight = 1000;
        for (const [create, model, device] of [[createDevicePrivacyScreen, deviceModel, true], [createAgeNoticeScreen, ageModel, false]]) { menu.xr.active = false; const scoped = api.createKit(menu, pc); try { const s = create({ kit: scoped, menu }, device ? { model, actions: {} } : { model }); s.reveal({ delay: 0 }); const old = s.parts.slice(), reveal = scoped.reveal, remove = scoped.remove; let staged = false; scoped.reveal = (parts, options) => { assert.ok(old.every(p => p.alive && !p.removing)); staged = true; return reveal(parts, options); }; scoped.remove = p => { if (old.includes(p)) assert.ok(staged); return remove(p); }; try { menu.xr.active = true; s.update(model); } finally { scoped.reveal = reveal; scoped.remove = remove; } assert.ok(staged && old.every(p => p.removing || !p.alive) && s.parts.every(p => !old.includes(p))); s.remove(); s.remove(); } finally { scoped.dispose(); } assert.ok(menu.hands.targets.length === 1 && menu.hands.targets[0] === hostTarget); assert.equal(updates.size, 0); }
      } finally { globalThis.performance = saved.performance; menu.xr.active = saved.xr; globalThis.innerWidth = saved.width; globalThis.innerHeight = saved.height; }
    }
    console.log('DevicePrivacy/AgeNotice public native supplied facts/strict intents/unknown-toggle/not-paid/action-free notice/source roles/full-copy-crop/exact-centre toggle stops/retained-paint/staged-lifetime checks passed (source-only).');
    // xqm.5/.6: supplied parent bodies, through the same public imports/native fixture.
    {
      const saved = { performance: globalThis.performance, xr: menu.xr.active, width: globalThis.innerWidth, height: globalThis.innerHeight, timeout: globalThis.setTimeout, clearTimeout: globalThis.clearTimeout, interval: globalThis.setInterval, clearInterval: globalThis.clearInterval }, settling = new Map(), animations = new Map(); let now = 1000, timer = 0; globalThis.performance = { now: () => now };
      globalThis.setTimeout = (fn, delay) => { assert.equal(delay, 450, 'Only Parent Approved visual settling'); settling.set(++timer, { fn, at: now + delay }); return timer; }; globalThis.clearTimeout = id => settling.delete(id); globalThis.setInterval = (fn, delay) => { assert.equal(delay, 33, 'Only the existing native visual burst'); animations.set(++timer, fn); return timer; }; globalThis.clearInterval = id => animations.delete(id);
      const control = (intent, label) => ({ intent, label, enabled: true, disabled: false });
      /** @type {import('@aerobeat/web-ui/screens').ParentEmailModel} */
      const emailModel = freezeHome({ title: 'Host parent', subtitle: 'Host subtitle', email: 'HOST+Raw@Example.invalid', placeholder: 'Host placeholder', status: 'Host status', info: ['Host information'], note: 'Host note', typing: false, emailEntry: { available: true, disabled: false }, privacy: { label: 'Host privacy', available: true, disabled: false }, guest: { label: 'Host guest', available: true, disabled: false }, busy: false, disabled: false });
      /** @type {import('@aerobeat/web-ui/screens').ParentConsentStatusModel} */
      const statusModel = freezeHome({ title: 'Host consent', subtitle: 'Host subtitle', paragraphs: [{ text: 'Host message', role: 'message', tone: 'highlight' }, { text: 'Host note', role: 'note', tone: 'muted' }], controls: [[control('resend', 'Host resend'), control('changeEmail', 'Host change')], [control('playGuest', 'Host guest')]], busy: false, disabled: false });
      const approvedModel = freezeHome({ title: 'Host approved', subtitle: 'Host subtitle', paragraphs: [{ text: 'Host feature', role: 'body', tone: 'text' }, { text: 'Host note', role: 'note', tone: 'muted' }], showBadge: true, celebrate: false });
      const childModel = freezeHome({ title: 'Host options', subtitle: 'Host subtitle', rows: ['friends', 'presence', 'voice', 'unknown', 'readonly', 'unknown-value'].map((key, i) => ({ id: `host:option/${key}?`, title: `Host ${key}`, detail: `Host detail ${i}`, value: i === 3 || i === 5 ? null : i === 1, managed: i === 2 ? true : i === 3 ? null : false, managedLabel: i === 2 ? 'HOST managed reason' : null, available: i !== 4, disabled: false })), busy: false, disabled: false });
      const avatar = document.createElement('canvas'); avatar.width = avatar.height = 88; avatar.close = () => assert.fail('Borrowed dashboard avatar must not be destroyed'); const grant = { available: true, disabled: false, status: null };
      const dashboardModel = freezeHome({ childId: 'host:child/z?', child: { title: 'Host child', name: 'Host Kid', accountLabel: 'Host account', country: 'Host country', avatar, consent: { id: 'host:consent?', label: 'Host consent', value: 'Host fact', tone: 'text' }, consentNote: 'Host note', friendsLabel: 'Host friends', friendsNames: ['Host One', 'Host Two'], friendsNote: 'Host friends note' }, features: { title: 'Host features', subtitle: 'Host subtitle', status: { text: 'Host status', tone: 'highlight' }, permissions: [true, false, null].map((value, i) => ({ id: `host:permission/${i}?`, title: `Host permission ${i}`, detail: 'Host detail', value, valueLabel: null, tone: null })), portal: { label: 'Portal', ...grant } }, data: { title: 'Host data', rows: [{ id: 'host:date?', label: 'Host date', value: 'Host formatted date', tone: 'text' }, { id: 'host:count?', label: 'Host count', value: null, tone: 'muted' }], download: { label: 'Download', ...grant }, deleteAccount: { label: 'Delete', ...grant }, withdrawConsent: { label: 'Withdraw', ...grant } }, busy: false, disabled: false });
      const familyList = freezeHome({ view: 'list', title: 'Host family', subtitle: 'Host subtitle', rows: ['one?', 'two?'].map((id, i) => ({ id: `host:family/${id}`, name: `Host Kid ${i}`, meta: `Host fact ${i}`, metaTone: i ? 'muted' : 'highlight', avatar: i ? null : avatar, available: true, disabled: false })), note: 'Host family note', busy: false, disabled: false });
      const familyConfirm = freezeHome({ view: 'confirmation', title: 'Host operation', subtitle: 'Host subtitle', childId: 'host:family/target?', paragraphs: [{ text: 'Host operation copy', role: 'body', tone: 'text' }, { text: 'Host supplied note', role: 'note', tone: 'muted' }], cancel: { label: 'Cancel', available: true, disabled: false }, confirm: { label: 'Commit', available: true, disabled: false }, busy: false, disabled: false });
      const setupInput = freezeHome({ view: 'input', title: 'Host input', subtitle: 'Host subtitle', choices: ['webcam', 'vr'].map((kind, i) => ({ id: `host:input/${i}?`, kind, label: `Host input ${i}`, detail: `Host detail ${i}`, selected: i === 1, available: true, disabled: false })), account: { kind: 'signIn', label: 'Account', available: true, disabled: false }, busy: false, disabled: false });
      const setupPermission = freezeHome({ view: 'camera', title: 'Host camera', subtitle: null, camera: { state: 'permission', label: 'Host prompt', guidance: 'Host guidance', status: 'Host status', framing: null, frame: null, action: { kind: 'allowCamera', label: 'Camera', available: true, disabled: false } }, busy: false, disabled: false });
      const setupBlocked = freezeHome({ ...setupPermission, camera: { ...setupPermission.camera, state: 'blocked', action: { ...setupPermission.camera.action, kind: 'retryCamera' } } });
      const displaySource = document.createElement('canvas'); displaySource.width = 640; displaySource.height = 480; displaySource.close = () => assert.fail('Borrowed setup frame must not be destroyed'); const setupFraming = freezeHome({ ...setupPermission, camera: { state: 'framing', label: null, guidance: 'Host guidance', status: 'Host status', framing: { inFrame: null }, frame: { source: displaySource, frameVersion: 1, width: 1600, height: 900 }, action: null } });
      const setupVr = freezeHome({ view: 'vr', title: 'Host VR', subtitle: 'Host supplied prompt', entry: { label: 'Host entry', detail: 'Host detail', available: true, disabled: false }, busy: false, disabled: false });
      const musicModel = freezeHome({ title: 'Host rights', subtitle: 'Host subtitle', statement: 'Host acknowledgement', guidance: 'Host guidance', checked: false, available: true, busy: false, disabled: false });
      // Signup BODY owns the centre; Assembly owns tracker, keyboard and navigation.
      {
        const saved = [globalThis.innerWidth, globalThis.innerHeight, globalThis.window, menu.xr.active];
        globalThis.window = new EventTarget(); menu.xr.active = false;
        const value = label => ({ label, ready: true, options: [label], selectedIndex: 0 });
        const date = { month: value('February'), day: value('31'), year: value('2000'), error: 'Invalid date', saveDisabled: true };
        const handle = { name: 'Runner', suffix: '', subtitle: 'Pick a suggestion, or set your own', capabilities: { textEntry: true },
          suggestions: ['One', 'Two', 'Three'].map(id => ({ id, label: id })) };
        const actions = { editSave() {}, selectValue() {}, requestEntry() {}, chooseSuggestion() {}, setChecked() {} };
        try {
          for (const [create, model, last] of [
            [createBirthdayScreen, { ...date, mode: 'signup' }, 'day'],
            [createBirthdayScreen, { ...date, mode: 'edit', showBack: true }, 'back'],
            [createHandleScreen, handle, 'suggest-2'],
            [createAgeNoticeScreen, { headline: 'Is this date correct?', detail: 'Continue as a guest. '.repeat(100) }, 'age-notice-detail'],
            [createMusicRightsScreen, { ...musicModel, guidance: 'Required. '.repeat(200) }, 'rights-guidance'],
          ]) {
            globalThis.innerWidth = 412; globalThis.innerHeight = 810;
            const kit = api.createKit(menu, pc), screen = create({ kit, menu }, { model, actions });
            const get = name => screen.parts.find(p => p.name === name);
            screen.reveal({ delay: 0 });
            try {
              for (const [w, h] of [[412, 810], [810, 412], [320, 568], [568, 320], [412, 810]]) {
                globalThis.innerWidth = w; globalThis.innerHeight = h; window.dispatchEvent(new Event('resize'));
                const L = kit.layout, panel = get('ob-panel') || get('heading'), tail = get(last);
                assert.equal(panel.h, model.mode === 'edit' ? L.height - 2 * L.inset : L.centre.h);
                assert.ok(!screen.parts.some(p => /-(up|down|page|menu)$/.test(p.name)));
                for (const p of screen.parts) p.show = p.want = 1;
                if (model.mode === 'edit') {
                  assert.ok(get('age-save').disabled && get('age-save').w === panel.w - 48);
                  assert.ok(get('birthday-status').y + 75 <= get('age-save').y);
                }
                if (model === handle) assert.ok(get('handle-field').y < get('suggest-0').y && tail.w === panel.w - 48);
                if (!tail.scrollViewports) {
                  assert.ok(!tail.hidden && tail.y + tail.h / 2 <= panel.y + panel.h / 2);
                  continue;
                }
                const v = tail.scrollViewports[0], check = get('rights-checkbox'), fixed = check?.y;
                const header = get('age-notice-headline') || get('rights-title');
                assert.ok(!header.hidden && header.y - header.h / 2 >= v.y - .01, `${header.name} at ${w}x${h}: top ${header.y - header.h / 2}, viewport ${v.y}`);
                if (check) assert.ok(check.y - check.h / 2 >= v.y + v.h && check.y + check.h / 2 <= L.centre.bottom);
                const region = api.getScrollRegions(menu)[0];
                assert.ok(region.scrollBy(100000));
                for (let i = 0; i < 12; i++) { now += 50; for (const tick of updates) tick(); }
                assert.ok(!tail.hidden && tail.y + tail.h / 2 <= v.y + v.h + .01, `${last} end reachable at ${w}x${h}`);
                assert.equal(check?.y, fixed);
              }
            } finally { screen.remove(); kit.dispose(); }
          }
        } finally {
          [globalThis.innerWidth, globalThis.innerHeight, globalThis.window, menu.xr.active] = saved;
          if (saved[2] === undefined) delete globalThis.window;
        }
      }
      /** @type {import('@aerobeat/web-ui/screens').CameraMenuControlsModel} */
      const cameraControlsModel = freezeHome({ title: 'Camera Menu Controls', subtitle: null, error: null, value: 'two-hand-hold', enabled: true, options: [
        { id: 'two-hand-hold', label: 'Two-Hand Hold', description: 'Hold both hands on a target to select.', enabled: true },
        { id: 'point-swipe', label: 'Point & Swipe', description: 'Point with either hand, then swipe down to select.', enabled: true },
        { id: 'one-hand-hold', label: 'One-Hand Hold', description: 'Hold one hand a little longer to select.', enabled: true },
        { id: 'wrist-confirm-left', label: 'Left Wrist + Confirm', description: 'Fill with your left wrist. Confirm at bottom left.', enabled: true },
        { id: 'wrist-confirm-right', label: 'Right Wrist + Confirm', description: 'Fill with your right wrist. Confirm at bottom right.', enabled: true }
      ] });
      const createModel = freezeHome({ title: 'Host builder', subtitle: 'Host catalog facts', capable: true, enabled: true, query: 'Host query', queryControl: { label: 'Host search', enabled: true }, typing: false, providerTitle: 'Host Provider', providerId: null, providers: [{ id: 'provider:a?', label: 'Host A', enabled: true }, { id: 'provider:b?', label: 'Host B', enabled: true }], resultsTitle: 'Host songs', resultsMessage: 'Host supplied result note', resultsStatus: 'ready', results: [{ providerId: 'provider:a?', id: 'song:same?', title: 'Host track', subtitle: 'Host artist', providerLabel: 'Host A', selected: false, action: { label: 'Host Add', enabled: true } }, { providerId: 'provider:b?', id: 'song:same?', title: 'Host other', subtitle: null, providerLabel: 'Host B', selected: true, action: { label: 'Host Remove', enabled: true } }], playlist: { id: null, name: 'Host draft', summary: 'Host mixed songs', message: null, songs: [{ providerId: 'provider:a?', id: 'song:same?', title: 'Host track', subtitle: null, providerLabel: 'Host A', upEnabled: true, downEnabled: true, removeEnabled: true }, { providerId: 'provider:b?', id: 'song:same?', title: 'Host other', subtitle: 'Host artist', providerLabel: 'Host B', upEnabled: true, downEnabled: true, removeEnabled: true }, { providerId: 'provider:a?', id: 'song:same?', title: 'Host repeat', subtitle: null, providerLabel: 'Host A', upEnabled: true, downEnabled: true, removeEnabled: true }], rename: { label: 'Host Rename', enabled: true }, save: { label: 'Host Save', enabled: true } } });
      const recordingsModel = freezeHome({ capability: 'available', status: 'ready', disabled: false, tab: 'library', slots: Array.from({ length: 4 }, (_, i) => ({ id: `host:slot/${i}?`, recordingId: i ? null : 'host:recording?', title: `Host slot ${i}`, detail: i ? null : 'Host saved detail', selected: i === 0, disabled: false })), selected: { id: 'host:recording?', title: 'Host workout', detail: 'Host supplied detail', viewsLabel: null, scoreLabel: null, feedback: [], moments: [{ id: 'host:moment/first?', timeLabel: 'Host time', detail: 'Host moment detail', disabled: false }, { id: 'host:moment/next?', timeLabel: null, detail: 'Host next moment', disabled: false }], frame: null, positionLabel: null, durationLabel: null, progress: null, playing: null, watchDisabled: false, playDisabled: false, seekDisabled: false, deleteDisabled: false }, slotsLabel: 'Host slots', emptyTitle: 'Host nothing saved', emptyDetail: 'Host empty detail', manageTitle: 'Host manage', manageDetail: null, deleteConfirmation: null });
      const recordingFrames = [document.createElement('canvas'), document.createElement('canvas')]; for (const frame of recordingFrames) { frame.width = 640; frame.height = 360; for (const method of ['load', 'play', 'pause', 'close', 'stop']) frame[method] = () => assert.fail(`Borrowed recording frame must never ${method}`); }
      try {
        for (const [profile, width, height] of [['desktop', 1600, 1000], ['mobile', 390, 844], ['vr', 1280, 800]]) {
          globalThis.innerWidth = width; globalThis.innerHeight = height; menu.xr.active = false;
          for (const [kind, create, model] of [['create', createCreateScreen, createModel], ['recordings', createRecordingsScreen, recordingsModel], ['email', createParentEmailScreen, emailModel], ['status', createParentConsentStatusScreen, statusModel], ['approved', createParentApprovedScreen, approvedModel], ['child', createChildOptionsScreen, childModel], ['dashboard', createParentDashboardScreen, dashboardModel], ['family-list', createFamilyScreen, familyList], ['family-confirm', createFamilyScreen, familyConfirm], ['setup-input', createSetupScreen, setupInput], ['setup-permission', createSetupScreen, setupPermission], ['setup-blocked', createSetupScreen, setupBlocked], ['setup-framing', createSetupScreen, setupFraming], ['setup-vr', createSetupScreen, setupVr], ['music', createMusicRightsScreen, musicModel], ['camera-controls', createCameraMenuControlsScreen, cameraControlsModel]]) {
            const scoped = api.createKit(menu, pc, { profile }), m = scoped.metrics, c = scoped.layout.centre; let s, lastSuppliedModel = model;
            try {
              let hostSelections = 0, requestBehavior; const chrome = scoped.add({ kind: 'plate', name: 'host-parent-next', x: 800, y: 40, w: 100, h: 75, keep: true, noMat: true, onSelect() { hostSelections++; } }); api.hoverTip(scoped, chrome, 'Host'); const chromeTarget = chrome.target, baseline = updates.size, before = new Set(updates), calls = [];
              const actions = Object.fromEntries(['privacy', 'guest', 'resend', 'changeEmail', 'playGuest', 'askAgain', 'setOption', 'openParentPortal', 'downloadData', 'deleteAccount', 'withdrawConsent', 'selectChild', 'cancel', 'confirm', 'selectInput', 'allowCamera', 'retryCamera', 'enterVr', 'signIn', 'switchAccount', 'setChecked', 'setCameraControls', 'selectProvider', 'selectCatalogSong', 'moveSong', 'removeSong', 'savePlaylist', 'selectSlot', 'changeTab', 'openPlayback', 'requestDelete', 'cancelDelete', 'confirmDelete', 'togglePlayback', 'seekBy', 'selectMoment'].map(key => [key, (...args) => calls.push([key, ...args])])); actions.requestEmail = (...args) => { calls.push(['requestEmail', ...args]); return requestBehavior?.(...args); }; if (kind === 'create') for (const key of ['requestQuery', 'requestName']) actions[key] = (...args) => { calls.push([key, ...args]); return requestBehavior?.(key, ...args); };
              s = create({ kit: scoped, menu }, kind === 'approved' ? { model } : { model, actions }); let live = model, long, dashboardPanel = kind === 'create' ? 'songs' : kind === 'recordings' ? 'summary' : 'child', targetNames = []; if (kind === 'create' || kind === 'recordings') { const held = s.parts.slice(), n = calls.length; for (const p of held.filter(p => p.target)) { p.show = p.want = 1; p.target.onSelect('ray'); } assert.equal(calls.length, n, 'Trusted native visibility NEVER bypasses actual factory pre-reveal guard'); assert.ok(held.every((p, i) => s.parts[i] === p)); } s.reveal({ delay: 0 });
              // Post-reveal owners still start SHOW0 without kit ticks; settle current visibility, preserving the factory pre-reveal guard above.
              const find = name => { const p = s.parts.find(p => p.name === name && (kind !== 'recordings' || !p.panel || p.panel.name === `rec-${dashboardPanel}`)); assert.ok(p, `${kind}/${profile}: ${name}`); return p; }, select = p => { assert.ok(p.target); for (const part of s.parts) part.show = part.want; p.show = p.want = 1; p.target.onSelect('ray'); }, names = kind === 'email' ? ['u13-email-field', 'u13-privacy', 'u13-guest'] : ['u13-resend', 'u13-change', 'u13-guest'], intent = name => ({ 'u13-email-field': 'requestEmail', 'u13-privacy': 'privacy', 'u13-guest': kind === 'email' ? 'guest' : 'playGuest', 'u13-resend': 'resend', 'u13-change': 'changeEmail', 'u13-ask-again': 'askAgain' })[name];
              const settle = (sample, dt = 16, frames = 24) => { for (let i = 0; i < frames; i++) { now += dt; for (const [id, entry] of [...settling]) if (entry.at <= now) { settling.delete(id); entry.fn(); } for (const fn of [...animations.values()]) fn(); for (const fn of updates) if (!before.has(fn)) fn(); sample?.(); } }, arrow = direction => s.parts.find(p => p.name === `${kind === 'create' ? `create-${dashboardPanel}` : kind === 'recordings' ? `rec-${dashboardPanel}` : kind === 'email' ? 'parent-email' : kind === 'status' ? 'u13-status' : kind === 'approved' ? 'parent-approved' : kind === 'child' ? 'u13-child-list' : kind.startsWith('family-') ? 'family' : kind.startsWith('setup-') ? 'setup' : kind === 'music' ? 'rights' : kind === 'camera-controls' ? 'camera-menu-controls' : `u13-${dashboardPanel}`}-${direction}`), rewind = () => { let n = 0; while (arrow('up') && !arrow('up').disabled) { assert.ok(n++ < 180); select(arrow('up')); settle(); } }, seek = name => { rewind(); let n = 0; while (find(name).hidden || find(name).disabled) { assert.ok(arrow('down') && !arrow('down').disabled && n++ < 180, `${name}: full native target reachable at rest`); select(arrow('down')); settle(); } return find(name); };
              const paint = p => { const align = [], fillText = draw.fillText; draw.fillText = function (...args) { align.push(this.textAlign); return fillText.apply(this, args); }; try { const result = painted(p); assert.equal(result.text.length, align.length); result.text.forEach((t, i) => { t.align = align[i]; }); return result; } finally { draw.fillText = fillText; } }, compact = value => String(value ?? '').replace(/\s+/g, ''), textLeft = t => t.x - (t.align === 'center' ? t.width / 2 : t.align === 'right' ? t.width : 0), copyPart = name => s.parts.find(p => p.name === `${name}-copy` && (kind !== 'recordings' || !p.panel || p.panel.name === `rec-${dashboardPanel}`)) ?? find(name), copy = (p, expected) => assert.equal(compact(paint(p).text.map(t => t.value).join('')), compact(expected), `${p.name}: EVERY supplied character, no defaults or ellipsis`);
              const setupFontsF2 = source => {
                const titleSize = m.H1, subtitleSize = m.BODY, labelSize = m.H2;
                const header = paint(find('setup-header')).text;
                assert.ok(header.filter(t => t.font.startsWith('700 ')).every(t => t.size === titleSize), 'Setup H1 title across profiles');
                assert.ok(header.filter(t => t.font.startsWith('400 ')).every(t => t.size === subtitleSize), 'Setup BODY subtitle across profiles');
                assert.ok(header.filter(t => t.font.startsWith('400 ')).every(t => t.color === (profile === 'vr' ? api.palette.text : api.palette.mutedText)), 'F2 Setup VR subtitle uses readable primary ink; non-VR muted ink unchanged');
                assert.equal(header[0].y, 62 + (titleSize - m.H3) * .95, 'F2 header baseline keeps enlarged title ink inside native viewport');
                copy(find('setup-header'), source.title + (source.subtitle ?? ''));
                for (const [name, value] of source.view === 'input' ? source.choices.map(choice => [`setup-${choice.id}`, choice]) : source.view === 'vr' ? [['enter-vr', source.entry]] : []) {
                  const p = copyPart(name), text = paint(p).text; copy(p, value.label + (value.detail ?? ''));
                  assert.ok(text.filter(t => t.font.startsWith('700 ')).every(t => t.size === labelSize), 'Setup choice/entry H2 labels across profiles');
                  assert.ok(text.filter(t => t.font.startsWith('400 ')).every(t => t.size === m.TEXT_MIN), 'F2 card detail role unchanged');
                }
              };
              const native = (p, key, draft = live.email) => { assert.ok(!p.hidden && !p.disabled && !p.target.disabled && !p.locked && !p.premium && !p.target.locked); const n = calls.length, start = uploads.length, expected = kind === 'create' || kind === 'recordings' ? [key, ...draft, p, 'ray'] : kind === 'child' ? [key, draft.id, !draft.value, p, 'ray'] : kind === 'dashboard' || kind === 'family-confirm' ? [key, live.childId, p, 'ray'] : kind === 'family-list' || key === 'selectInput' || key === 'setCameraControls' ? [key, draft, p, 'ray'] : kind === 'music' ? [key, !live.checked, p, 'ray'] : key === 'requestEmail' ? [key, draft, p, 'ray'] : [key, p, 'ray']; select(p); const actual = calls.at(-1); assert.equal(calls.length, n + 1); assert.ok(actual.length === expected.length && actual.every((value, i) => value === expected[i]), 'Exact named intent/literal draft/native part/input synchronously forwarded'); assert.equal(uploads.length, start, 'No optimistic draft/consent/service/navigation publication'); };
              const identical = next => { const old = s.parts.slice(), states = old.map(p => [p.target, p.target?.disabled, p.disabled, p.fade, p.hidden]), start = uploads.length; lastSuppliedModel = next; s.update(next); assert.equal(uploads.length, start, `${kind}/${profile}: identical facts upload ZERO`); assert.ok(old.every((p, i) => s.parts[i] === p && p.target === states[i][0] && p.target?.disabled === states[i][1] && p.disabled === states[i][2] && p.fade === states[i][3] && p.hidden === states[i][4])); };
              const targeted = (next, expected) => { lastSuppliedModel = next; const old = s.parts.slice(), targets = old.map(p => p.target), redraw = old.map(p => p.redraw), changed = new Set(); old.forEach((p, i) => { p.redraw = (...args) => { changed.add(p.name); return redraw[i](...args); }; }); try { s.update(next); assert.ok(old.every((p, i) => s.parts[i] === p && p.target === targets[i])); assert.deepEqual([...changed].sort(), expected.slice().sort()); } finally { old.forEach((p, i) => { p.redraw = redraw[i]; }); } };
              const stage = next => { lastSuppliedModel = next; const old = s.parts.slice(), reveal = scoped.reveal, remove = scoped.remove; let staged = false, retired = 0; scoped.reveal = (parts, options) => { assert.ok(old.every(p => p.alive && !p.removing)); staged = true; return reveal(parts, options); }; scoped.remove = p => { if (old.includes(p)) { assert.ok(staged, 'Reveal candidate BEFORE old retirement'); retired++; } return remove(p); }; try { s.update(next); } finally { scoped.reveal = reveal; scoped.remove = remove; } assert.ok(staged && retired === old.length && s.parts.every(p => !old.includes(p))); const n = calls.length, start = uploads.length; for (const p of old.filter(p => p.target)) select(p); settle(); assert.equal(calls.length, n); assert.equal(uploads.length, start, 'Stale body callbacks cannot paint or invoke host services'); };
              const metadata = () => { for (const p of s.parts.filter(p => p.scrollViewports)) { const v = p.scrollViewports[0], rect = draw.rect, rects = []; draw.rect = (...args) => { rects.push(args); return rect.apply(draw, args); }; try { p.redraw(); } finally { draw.rect = rect; } const expected = [v.x - (p.x - p.w / 2), v.y - (p.y - p.h / 2), v.w, v.h]; assert.ok(rects.some(r => r.every((value, i) => Math.abs(value - expected[i]) < .001)), 'Actual native crop matches the live viewport'); } };
              const walk = ids => { rewind(); const rows = s.parts.filter(p => p.scrollViewports && (kind !== 'dashboard' || p.panel?.name === `u13-dash-${dashboardPanel}`) && (kind !== 'create' || p.panel?.name === `create-${dashboardPanel}-panel`) && (kind !== 'recordings' || p.panel?.name === `rec-${dashboardPanel}`)), text = rows.flatMap(p => paint(p).text.map((t, i) => ({ p, t, initialY: p.y - p.h / 2 + t.y, key: `${p.id}/${i}` }))), seen = new Set(), reachable = new Set(), centered = new Set(), split = ids.filter(id => s.parts.some(p => p.name === `${id}-copy`)); const sample = (rest = false) => { for (const { p, t, key } of text) { const v = p.scrollViewports[0], x = p.x - p.w / 2 + textLeft(t), y = p.y - p.h / 2 + t.y; assert.ok(t.size >= m.TEXT_MIN && x >= v.x - .01 && x + t.width <= v.x + v.w + .01, 'Whole native line fits horizontal crop at live role floor'); if ((kind !== 'create' && kind !== 'recordings' || rest) && y - (kind === 'create' || kind === 'recordings' ? (nativeTextAscent > 0 ? nativeTextAscent : t.size * .95) : t.size * .95) >= v.y - .5 && y + t.size * (kind === 'create' || kind === 'recordings' ? .3 : .2) <= v.y + v.h + .5) seen.add(key); } if (rest) for (const id of ids) { const p = find(id), v = p.scrollViewports?.[0]; if ((kind === 'create' || kind === 'recordings') && v && p.y + p.h / 2 > v.y && p.y - p.h / 2 < v.y + v.h && (p.y - p.h / 2 < v.y - .01 || p.y + p.h / 2 > v.y + v.h + .01)) { assert.ok(p.disabled && p.target.disabled, `${p.name}: ACTUAL settled partial viewport target is inert`); const n = calls.length; select(p); assert.equal(calls.length, n); } if (!p.hidden && !p.disabled && !p.target.disabled) { assert.ok(p.w >= m.TARGET_MIN && p.h >= m.TARGET_MIN && (!v || p.y - p.h / 2 >= v.y - .01 && p.y + p.h / 2 <= v.y + v.h + .01)); reachable.add(id); if (kind === 'status' && split.includes(id) && Math.abs(p.y - (v.y + v.h / 2)) < .001 && !centered.has(id)) { centered.add(id); native(p, intent(id)); } } } }; sample(true); let n = 0; while (arrow('down') && !arrow('down').disabled) { assert.ok(n++ < 180); const count = calls.length; select(arrow('down')); assert.equal(calls.length, count, 'Paging is presentation-only'); settle(() => sample()); sample(true); } assert.equal(seen.size, text.length, `${kind}/${profile}: EVERY conservative full-ink line reachable; missing=${JSON.stringify(text.filter(r => !seen.has(r.key)).slice(0, 6).map(({ p, t, initialY }) => ({ part: p.name, value: t.value, size: t.size, initialY, estimatedTop: initialY - t.size * .95, viewport: p.scrollViewports[0] })))}`); for (const id of ids) assert.ok(reachable.has(id), `${id}: whole target reachable at rest`); if (kind === 'status') for (const id of split) assert.ok(centered.has(id), `${id}: exact centre stop reached at rest`); metadata(); };
              if (kind === 'create' || kind === 'recordings') {
                // New public bodies reuse the SAME native part/paint/paging/stage helpers above.
                const original = JSON.stringify(model), hit = Math.max(m.TARGET_MIN, m.TARGET_HAND);
                identical(model); for (const p of s.parts.filter(p => p.target)) { const floor = p.scrollViewports?.length ? hit : m.TARGET_MIN; assert.ok(p.w >= floor - .01 && p.h >= floor - .01, `${p.name}: required live native target floor`); }
                const bodies = s.parts.filter(p => kind === 'create' ? /^create-(catalog|songs|playlist)-panel$/.test(p.name) : /^rec-(slots|summary|manage)$/.test(p.name)).sort((a, b) => a.x - b.x); assert.equal(bodies.length, profile === 'mobile' ? 1 : 3); if (profile === 'mobile') { const tabs = s.parts.filter(p => p.switcherTab || /^rec-(pane|tab)-/.test(p.name)); assert.ok(bodies[0].y - bodies[0].h / 2 >= Math.max(...tabs.map(p => p.y + p.h / 2)) + m.TARGET_GAP + 2 * api.PANEL_FRAME_OUTSET - .01); } else for (let i = 1; i < bodies.length; i++) assert.ok(bodies[i].x - bodies[i].w / 2 - (bodies[i - 1].x + bodies[i - 1].w / 2) >= 2 * api.PANEL_FRAME_OUTSET - .01, 'Actual native frames have clear viewport gutters');
                if (kind === 'recordings') { const bands = [s.parts.find(p => p.name === 'rec-tabs-bg'), find('rec-strip'), bodies[0]].filter(Boolean); for (let i = 1; i < bands.length; i++) assert.ok(bands[i].y - bands[i].h / 2 - (bands[i - 1].y + bands[i - 1].h / 2) >= m.TARGET_GAP + 2 * api.PANEL_FRAME_OUTSET - .01, `${profile}: actual Recordings framed bands retain both rims and live gap`); }
                for (const panel of bodies) { const targets = s.parts.filter(p => p.target && p.panel === panel && !p.hidden && !p.disabled); for (let i = 0; i < targets.length; i++) for (let j = i + 1; j < targets.length; j++) { const a = targets[i], b = targets[j], dx = Math.abs(a.x - b.x) - (a.w + b.w) / 2, dy = Math.abs(a.y - b.y) - (a.h + b.h) / 2; if (dx < -.01) assert.ok(dy >= m.TARGET_GAP - .01, `${a.name}/${b.name}: live vertical native target gap`); if (dy < -.01) assert.ok(dx >= m.TARGET_GAP - .01, `${a.name}/${b.name}: live horizontal native target gap`); } }
                if (kind === 'create') {
                  for (const key of ['catalog', 'songs', 'playlist']) { dashboardPanel = key; if (profile === 'mobile') select(find(`create-tab-${key}`)); const panel = find(`create-${key}-panel`); if (profile === 'mobile') { const tabs = s.parts.filter(p => p.switcherTab); assert.ok(panel.y - panel.h / 2 >= Math.max(...tabs.map(p => p.y + p.h / 2)) + m.TARGET_GAP + 2 * api.PANEL_FRAME_OUTSET - .01); }
                    copy(find(`create-${key}-heading`), key === 'catalog' ? model.title + model.subtitle : key === 'songs' ? model.resultsTitle + model.resultsMessage : model.playlist.name + model.playlist.summary);
                    if (key === 'catalog') { copy(copyPart('create-catalog-search'), model.query); assert.ok(paint(copyPart('create-catalog-search')).text.every(t => t.size === m.BODY)); native(seek('create-catalog-search'), 'requestQuery', [model.query]); for (const row of model.providers) { copy(copyPart(`create-provider-${row.id}`), row.label); native(seek(`create-provider-${row.id}`), 'selectProvider', [row.id]); } live = freezeHome({ ...model, providerId: model.providers[0].id }); targeted(live, [`create-provider-${model.providers[0].id}`]); identical(live); targeted(model, [`create-provider-${model.providers[0].id}`]); }
                    else if (key === 'songs') { for (const [i, row] of model.results.entries()) { const id = JSON.stringify([row.providerId, row.id, i]); copy(find(`create-result-${id}`), row.title + (row.subtitle ?? '') + row.providerLabel); copy(copyPart(`create-add-${id}`), row.action.label); native(seek(`create-add-${id}`), 'selectCatalogSong', [row.providerId, row.id]); } const row = model.results[0], name = `create-add-${JSON.stringify([row.providerId, row.id, 0])}`; live = freezeHome({ ...model, results: model.results.map((row, i) => i ? row : { ...row, action: { ...row.action, label: 'Host Sub' } }) }); targeted(live, [name]); identical(live); targeted(model, [name]); }
                    else { for (const [i, row] of model.playlist.songs.entries()) { const id = JSON.stringify([row.providerId, row.id, i]); copy(find(`create-song-${id}`), row.title + (row.subtitle ?? '') + row.providerLabel); for (const [key, delta] of [['up', -1], ['down', 1]]) native(seek(`create-song-${key}-${id}`), 'moveSong', [row.providerId, row.id, i, delta]); native(seek(`create-song-remove-${id}`), 'removeSong', [row.providerId, row.id, i]); } native(seek('create-playlist-rename'), 'requestName', [model.playlist.name]); native(seek('create-playlist-save'), 'savePlaylist', []); }
                  }
                  live = model; assert.equal(JSON.stringify(model), original, 'No optimistic query/provider/mixed-provider add/reorder/remove/name/save');
                  for (const patch of [{ capable: false }, { capable: null }, { enabled: false }, { enabled: null }]) { const old = s.parts.slice(), targets = old.map(p => p.target); lastSuppliedModel = { ...model, ...patch }; s.update(lastSuppliedModel); assert.ok(old.every((p, i) => s.parts[i] === p && p.target === targets[i])); const n = calls.length; for (const p of s.parts.filter(p => p.target && !p.switcherTab && !/-(up|down)$/.test(p.name))) { assert.ok(p.disabled && p.target.disabled); select(p); } assert.equal(calls.length, n); identical(lastSuppliedModel); s.update(model); }
                  dashboardPanel = 'catalog'; if (profile === 'mobile') select(find('create-tab-catalog')); const query = seek('create-catalog-search'); for (const patch of [{ enabled: false }, { enabled: null }]) { s.update({ ...model, queryControl: { ...model.queryControl, ...patch } }); assert.ok(query.disabled && query.target.disabled); const n = calls.length; select(query); assert.equal(calls.length, n); } s.update(model);
                  for (const p of [query, seek(`create-provider-${model.providers[0].id}`)]) { const n = calls.length; for (const [field, value] of [['show', .95], ['want', 0], ['hidden', true], ['disabled', true], ['removing', true], ['alive', false]]) { const previous = p[field]; p[field] = value; p.target.onSelect('ray'); p[field] = previous; assert.equal(calls.length, n); } const off = p.target.disabled; p.target.disabled = true; p.target.onSelect('ray'); p.target.disabled = off; assert.equal(calls.length, n); }
                  lastSuppliedModel = { ...model, typing: true }; menu.xr.active = true; s.update(lastSuppliedModel); const n = calls.length; for (const p of s.parts.filter(p => p.target && !p.switcherTab && !/-(up|down)$/.test(p.name))) { assert.ok(p.disabled && p.target.disabled); select(p); } assert.equal(calls.length, n, 'Actual XR typing suppresses Create requests, not a profile-name guess'); menu.xr.active = false; s.update(model);
                  const blank = freezeHome({ ...model, title: null, subtitle: null, query: null, queryControl: { label: null, enabled: true }, providerTitle: null, providerId: null, providers: [], resultsTitle: null, resultsMessage: null, resultsStatus: 'unknown', results: [], playlist: { ...model.playlist, id: null, name: null, summary: null, message: null, songs: [], rename: null, save: null } }); stage(blank); for (const key of ['catalog', 'songs', 'playlist']) { dashboardPanel = key; if (profile === 'mobile') select(find(`create-tab-${key}`)); copy(find(`create-${key}-heading`), null); assert.ok(!s.parts.some(p => p.name.startsWith('create-result-') || p.name.startsWith('create-song-'))); } stage(model);
                  long = freezeHome({ ...model, title: 'HOSTCATALOG'.repeat(12), subtitle: 'Host complete catalog note '.repeat(8), query: 'HOSTQUERYTOKEN'.repeat(12), providerTitle: 'HOSTPROVIDERTITLE'.repeat(12), providers: model.providers.map(p => ({ ...p, label: 'HOSTPROVIDERLABEL'.repeat(12) })), resultsTitle: 'HOSTRESULTS'.repeat(12), resultsMessage: 'Host full results note '.repeat(8), results: model.results.map(p => ({ ...p, title: 'HOSTFULLSONGTOKEN'.repeat(12), subtitle: 'Host complete artist '.repeat(8), providerLabel: 'HOSTPROVIDER'.repeat(12), action: { ...p.action, label: 'HOSTCATALOGACTION'.repeat(12) } })), playlist: { ...model.playlist, name: 'HOSTPLAYLISTTITLE'.repeat(12), summary: 'Host complete mixed-provider summary '.repeat(8), message: 'HOSTPLAYLISTMESSAGE'.repeat(12), songs: model.playlist.songs.map(p => ({ ...p, title: 'HOSTPLAYLISTSONG'.repeat(12), subtitle: 'Host complete playlist artist '.repeat(8), providerLabel: 'HOSTPROVIDER'.repeat(12) })), rename: { label: 'HOSTRENAMELABEL'.repeat(12), enabled: true }, save: { label: 'HOSTSAVELABEL'.repeat(12), enabled: true } } }); stage(long); live = long;
                  for (const key of ['catalog', 'songs', 'playlist']) { dashboardPanel = key; if (profile === 'mobile') select(find(`create-tab-${key}`)); copy(find(`create-${key}-heading`), key === 'catalog' ? long.title + long.subtitle : key === 'songs' ? long.resultsTitle + long.resultsMessage : long.playlist.name + long.playlist.summary); const ids = s.parts.filter(p => p.target && p.panel?.name === `create-${key}-panel` && !/^(create-(catalog|songs|playlist)-(up|down))$/.test(p.name)).map(p => p.name); if (key === 'catalog') { copy(find('create-provider-title'), long.providerTitle); copy(copyPart('create-catalog-search'), long.query); for (const p of long.providers) copy(copyPart(`create-provider-${p.id}`), p.label); } else if (key === 'songs') for (const [i, p] of long.results.entries()) { const id = JSON.stringify([p.providerId, p.id, i]); copy(find(`create-result-${id}`), p.title + p.subtitle + p.providerLabel); copy(copyPart(`create-add-${id}`), p.action.label); } else { copy(find('create-playlist-message'), long.playlist.message); for (const [i, p] of long.playlist.songs.entries()) copy(find(`create-song-${JSON.stringify([p.providerId, p.id, i])}`), p.title + p.subtitle + p.providerLabel); copy(copyPart('create-playlist-rename'), long.playlist.rename.label); copy(copyPart('create-playlist-save'), long.playlist.save.label); } walk(ids); identical(long); }
                } else {
                  for (const key of ['slots', 'summary', 'manage']) { dashboardPanel = key; if (profile === 'mobile') select(find(`rec-pane-${key}`)); if (key === 'slots') { for (const row of model.slots) { copy(copyPart(`rec-slot-${row.id}`), row.title + (row.detail ?? '')); native(seek(`rec-slot-${row.id}`), 'selectSlot', [row.id]); } } else if (key === 'summary') { copy(copyPart('rec-heading'), model.selected.title); copy(find('rec-detail'), model.selected.detail); assert.equal(paint(find('rec-feedback')).text.length, 0, 'Null score/empty feedback invent no people/ratings'); native(seek('rec-watch-0'), 'openPlayback', [model.selected.id]); } else { copy(copyPart('rec-heading'), model.manageTitle); native(seek('rec-delete-0'), 'requestDelete', [model.selected.id]); assert.ok(!s.parts.some(p => p.name === 'rec-delete-confirm-0'), 'Delete intent does not optimistically confirm'); } walk(s.parts.filter(p => p.target && p.panel?.name === `rec-${key}` && !/^rec-(slots|summary|manage)-(up|down)$/.test(p.name)).map(p => p.name)); }
                  dashboardPanel = 'slots'; if (profile === 'mobile') select(find('rec-pane-slots')); { const p = seek(`rec-slot-${model.slots[0].id}`), n = calls.length; for (const [field, value] of [['show', .95], ['want', 0], ['hidden', true], ['disabled', true], ['removing', true], ['alive', false]]) { const previous = p[field]; p[field] = value; p.target.onSelect('ray'); p[field] = previous; assert.equal(calls.length, n); } const off = p.target.disabled; p.target.disabled = true; p.target.onSelect('ray'); p.target.disabled = off; assert.equal(calls.length, n); }
                  native(find('rec-tab-playback'), 'changeTab', ['playback']); assert.ok(!s.parts.some(p => ['rec-info', 'rec-watch', 'rec-moments'].includes(p.name)), 'Tab intent does not publish Playback'); live = freezeHome({ ...model, deleteConfirmation: { title: 'Host confirmation', detail: 'Host delete explanation', confirmLabel: 'Host Confirm' } }); if (profile === 'mobile') targeted(live, []); else stage(live); dashboardPanel = 'manage'; if (profile === 'mobile') select(find('rec-pane-manage')); native(seek('rec-keep-0'), 'cancelDelete', [model.selected.id]); native(seek('rec-delete-confirm-0'), 'confirmDelete', [model.selected.id]); identical(live);
                  live = freezeHome({ ...model, tab: 'playback' }); stage(live); dashboardPanel = 'watch'; if (profile === 'mobile') select(find('rec-pane-watch')); const time = find('rec-time'); copy(time, null); assert.ok(!paint(time).shapes.some(shape => shape.op === 'fill' && shape.color === api.palette.highlight), 'Unknown progress invents no fill'); assert.ok(find('rec-transport-1').disabled && find('rec-transport-1').target.disabled, 'Unknown playing is not fabricated paused readiness'); native(seek('rec-transport-0'), 'seekBy', [model.selected.id, -10]); native(seek('rec-transport-2'), 'seekBy', [model.selected.id, 10]);
                  for (const frame of recordingFrames) { live = freezeHome({ ...live, selected: { ...live.selected, frame } }); targeted(live, [find('rec-frame').name]); const image = draw.drawImage, images = []; draw.drawImage = (...args) => { images.push(args); return image.apply(draw, args); }; try { paint(find('rec-frame')); } finally { draw.drawImage = image; } assert.equal(images.length, 1); assert.equal(images[0][0], frame, 'Actual borrowed decoded frame IDENTITY reaches native canvas'); identical(live); const start = uploads.length; settle(undefined, 50, 20); assert.equal(uploads.length, start, 'No invented playback clock/frame reload/upload'); assert.equal(settling.size, 0); assert.equal(animations.size, 0); }
                  for (const progress of [0, .37, 1, null]) { live = freezeHome({ ...live, selected: { ...live.selected, progress } }); targeted(live, [find('rec-time').name]); const art = paint(find('rec-time')), fill = art.shapes.filter(shape => shape.op === 'fill' && shape.color === api.palette.highlight); assert.equal(fill.length, progress > 0 ? 1 : 0); if (progress > 0) assert.ok(fill[0].path.some(p => p.kind === 'rect' && Math.abs(p.w - art.shapes.find(shape => shape.op === 'fill' && shape.color === api.palette.progressTrack).path.find(track => track.kind === 'rect').w * progress) < .001)); identical(live); }
                  for (const playing of [true, false, null]) { live = freezeHome({ ...live, selected: { ...live.selected, playing } }); targeted(live, ['rec-transport-1']); copy(find('rec-transport-1'), playing === true ? 'Pause' : 'Play'); if (playing == null) { const n = calls.length; select(find('rec-transport-1')); assert.equal(calls.length, n); } else native(seek('rec-transport-1'), 'togglePlayback', [model.selected.id]); identical(live); }
                  live = freezeHome({ ...live, selected: { ...live.selected, positionLabel: 'Host position', durationLabel: 'Host duration', viewsLabel: 'Host views', scoreLabel: 'Host score' } }); lastSuppliedModel = live; s.update(live); copy(find('rec-time'), live.selected.positionLabel + live.selected.durationLabel); for (const key of ['info', 'moments']) { dashboardPanel = key; if (profile === 'mobile') select(find(`rec-pane-${key}`)); if (key === 'info') { copy(find('rec-title'), live.selected.title); native(seek('rec-saved-0'), 'changeTab', ['library']); } else for (const row of live.selected.moments) native(seek(`rec-moment-${row.id}`), 'selectMoment', [live.selected.id, row.id]); }
                  for (const patch of [{ capability: 'unknown' }, { capability: 'unavailable' }, { status: 'loading' }, { status: 'empty' }, { status: 'error' }, { disabled: true }]) { const old = s.parts.slice(), targets = old.map(p => p.target); lastSuppliedModel = { ...live, ...patch }; s.update(lastSuppliedModel); assert.ok(old.every((p, i) => s.parts[i] === p && p.target === targets[i])); const n = calls.length; for (const p of s.parts.filter(p => p.target && !p.name.startsWith('rec-pane-') && !/^rec-(slots|summary|manage|info|watch|moments)-(up|down)$/.test(p.name))) { assert.ok(p.disabled && p.target.disabled); select(p); } assert.equal(calls.length, n); identical(lastSuppliedModel); s.update(live); }
                  const blank = freezeHome({ ...model, selected: null, slots: [], slotsLabel: null, emptyTitle: null, emptyDetail: null, manageTitle: '', manageDetail: null }); stage(blank); assert.ok(!s.parts.some(p => /^rec-(slot-|feedback|watch-0|delete-0)/.test(p.name)), 'Null selected facts create no seeded record/feedback/actions'); stage(model);
                  long = freezeHome({ ...model, slots: model.slots.map(row => ({ ...row, title: 'HOSTSLOTTITLE'.repeat(22), detail: 'Host complete saved slot detail '.repeat(18) })), slotsLabel: 'HOSTSLOTSLABEL'.repeat(14), selected: { ...model.selected, title: 'HOSTRECORDINGTITLE'.repeat(24), detail: 'Host complete recording detail '.repeat(20), scoreLabel: 'HOSTSCORE'.repeat(16), viewsLabel: 'HOSTVIEWS'.repeat(16), feedback: [{ id: 'host:feedback?', label: 'HOSTFEEDBACK'.repeat(20), ratingLabel: 'Host supplied rating '.repeat(18) }], moments: model.selected.moments.map(row => ({ ...row, timeLabel: 'HOSTMOMENTTIME'.repeat(16), detail: 'Host complete moment detail '.repeat(24) })) }, manageTitle: 'HOSTMANAGETITLE'.repeat(16), manageDetail: 'Host entire manage detail '.repeat(20), deleteConfirmation: { title: 'HOSTDELETETITLE'.repeat(16), detail: 'Host entire confirmation detail '.repeat(18), confirmLabel: 'HOSTCONFIRM'.repeat(18) } }); stage(long); live = long;
                  for (const tab of ['library', 'playback']) { if (tab !== live.tab) { live = freezeHome({ ...long, tab }); stage(live); } for (const key of tab === 'library' ? ['slots', 'summary', 'manage'] : ['info', 'watch', 'moments']) { dashboardPanel = key; if (profile === 'mobile') select(find(`rec-pane-${key}`)); if (key === 'slots') for (const row of long.slots) copy(copyPart(`rec-slot-${row.id}`), row.title + row.detail); if (key === 'summary' || key === 'manage') copy(copyPart('rec-heading'), key === 'summary' ? long.selected.title : long.deleteConfirmation.title); if (key === 'moments') for (const row of long.selected.moments) copy(copyPart(`rec-moment-${row.id}`), row.timeLabel + row.detail); const ids = s.parts.filter(p => p.target && !p.disabled && p.panel?.name === `rec-${key}` && !/^rec-(slots|summary|manage|info|watch|moments)-(up|down)$/.test(p.name)).map(p => p.name); const all = s.parts.filter(p => p.target && p.panel?.name === `rec-${key}` && !/^rec-(slots|summary|manage|info|watch|moments)-(up|down)$/.test(p.name) && p.name !== 'rec-transport-1').map(p => p.name); walk([...new Set([...ids, ...all])]); identical(live); } } long = live;
                }
                metadata(); rewind(); const down = arrow('down'); if (down && !down.disabled) { const n = calls.length; select(down); for (const p of s.parts.filter(p => p.target && p.panel?.name === (kind === 'create' ? `create-${dashboardPanel}-panel` : `rec-${dashboardPanel}`) && p !== down && p !== arrow('up'))) select(p); assert.equal(calls.length, n, 'Native targets remain inert during actual paging motion'); settle(); }
                const held = s.parts.slice(), targets = held.map(p => p.target), states = held.map(p => [p.x, p.y, p.disabled, p.hidden, p.target?.disabled]), ticks = updates.size, add = scoped.add, reveal = scoped.reveal; for (const failure of ['allocation', 'reveal']) { let allocated = [], count = 0; scoped.add = spec => { if (failure === 'allocation' && ++count === 3) throw new Error('Builder allocation sentinel'); const p = add(spec); allocated.push(p); return p; }; scoped.reveal = failure === 'reveal' ? () => { throw new Error('Builder reveal sentinel'); } : reveal; try { assert.throws(() => s.update(model), /Builder (allocation|reveal) sentinel/); } finally { scoped.add = add; scoped.reveal = reveal; } assert.ok(held.every((p, i) => s.parts[i] === p && p.alive && !p.removing && p.target === targets[i] && p.x === states[i][0] && p.y === states[i][1] && p.disabled === states[i][2] && p.hidden === states[i][3] && p.target?.disabled === states[i][4])); assert.ok(allocated.every(p => !p.alive || p.removing)); const n = calls.length; for (const p of allocated.filter(p => p.target)) select(p); assert.equal(calls.length, n); assert.equal(updates.size, ticks); identical(long); }
                stage(model); const final = s.parts.slice(), n = calls.length; s.remove(); s.remove(); const start = uploads.length; for (const p of final.filter(p => p.target)) select(p); s.update(long); settle(); assert.equal(calls.length, n); assert.equal(uploads.length, start); assert.equal(updates.size, baseline); assert.ok(chrome.alive && !chrome.removing && chrome.target === chromeTarget); select(chrome); assert.equal(hostSelections, 1);
                const missing = create({ kit: scoped, menu }, { model, actions: {} }); const missingTargets = missing.parts.filter(p => p.target && !p.switcherTab && !p.name.startsWith('rec-pane-') && !/^((create|rec)-(catalog|songs|playlist|slots|summary|manage|info|watch|moments)-(up|down))$/.test(p.name)); assert.ok(missingTargets.length > 0); for (const p of missingTargets) { assert.ok(p.disabled && p.target.disabled, 'Missing actual capability callback keeps native target present but disabled'); select(p); } assert.equal(calls.length, n); missing.remove(); missing.remove(); assert.equal(updates.size, baseline);
                if (kind === 'create') {
                  const cleanups = []; let sequence = 0; requestBehavior = () => { const id = ++sequence; return () => cleanups.push(id); }; s = create({ kit: scoped, menu }, { model, actions }); s.reveal({ delay: 0 }); dashboardPanel = 'catalog'; if (profile === 'mobile') select(find('create-tab-catalog')); select(seek('create-catalog-search')); assert.deepEqual(cleanups, []); stage({ ...model, title: 'HOSTREENTRANTTITLE'.repeat(20) }); assert.deepEqual(cleanups, [], 'Ordinary body rebuild RETAINS host entry cleanup'); select(seek('create-catalog-search')); assert.deepEqual(cleanups, [1]); dashboardPanel = 'playlist'; if (profile === 'mobile') select(find('create-tab-playlist')); select(seek('create-playlist-rename')); assert.deepEqual(cleanups, [1, 2]); s.remove(); s.remove(); assert.deepEqual(cleanups, [1, 2, 3]);
                  for (const mode of ['publication', 'removal', 'nested', 'cleanup-removal']) { const epochs = []; let request = 0; requestBehavior = () => { const id = ++request; if (mode === 'publication') s.update({ ...model, title: 'HOSTSYNCPUBLICATION'.repeat(18) }); if (mode === 'removal') s.remove(); if (mode === 'nested' && id === 1) select(find('create-catalog-search')); return () => { epochs.push(id); if (mode === 'cleanup-removal') s.remove(); }; }; s = create({ kit: scoped, menu }, { model, actions }); s.reveal({ delay: 0 }); dashboardPanel = 'catalog'; if (profile === 'mobile') select(find('create-tab-catalog')); const field = seek('create-catalog-search'); select(field); if (mode === 'cleanup-removal') { select(field); assert.equal(request, 1, 'Reentrant prior entry cleanup removal cancels next stale request'); } if (mode === 'publication') assert.deepEqual(epochs, []); if (mode === 'removal') assert.deepEqual(epochs, [1]); if (mode === 'nested') assert.deepEqual(epochs, [1], 'Late outer return cannot replace current nested cleanup'); s.remove(); s.remove(); assert.deepEqual(epochs.slice().sort(), mode === 'nested' ? [1, 2] : [1]); assert.equal(updates.size, baseline); } requestBehavior = undefined;
                }
                assert.equal(JSON.stringify(model), original);
              } else if (kind === 'email' || kind === 'status') {
              const panel = find('ob-panel'); assert.deepEqual([panel.x, panel.y, panel.w, panel.h, panel.depth], [c.x, c.y, c.w, c.h, 1.8]); copy(panel, null); assert.ok(s.parts.filter(p => p.target).every(p => names.includes(p.name) || p === arrow('up') || p === arrow('down')), 'No body Send/Back/Check/Continue, progress, policy service or invented actions');
              if (kind === 'email') {
                const header = find('parent-email-header'), field = find('u13-email-field'), status = find('u13-email-status'), info = find('u13-parent-info'), hi = paint(header).text, fi = paint(field).text[0], si = paint(status).text[0], ii = paint(info).text;
                copy(header, model.title + model.subtitle); copy(field, model.email); copy(status, model.status); copy(info, model.info.join('') + model.note); assert.deepEqual(hi.map(t => [t.size, t.color, t.font.startsWith('700 ')]), [[m.H3, api.palette.text, true], [m.TEXT_MIN, api.palette.mutedText, false]]); assert.deepEqual([fi.size, fi.color, fi.x, fi.font.startsWith('700 ')], [m.BODY, api.palette.text, 24, true]); assert.deepEqual([si.size, si.color, si.align], [m.TEXT_MIN, api.palette.error, 'center']); assert.deepEqual(ii.map(t => [t.size, t.color, t.font.startsWith('400 ')]), [[m.BODY, api.palette.text, true], [m.TEXT_MIN, api.palette.mutedText, true]]); assert.ok(Math.abs(header.y - header.h / 2 + hi[0].y - c.top - Math.max(62, 24 + m.H3 * .95)) < .001 && Math.abs(field.y - c.top - 200) < .001); assert.ok(status.y - status.h / 2 >= field.y + field.h / 2 + 8 - .001); assert.ok(Math.abs(info.y - info.h / 2 - Math.max(c.top + 292, status.y + status.h / 2 + 10)) < .001);
                for (const name of names) native(seek(name), intent(name)); assert.equal(model.email, 'HOST+Raw@Example.invalid'); identical({ ...model, info: model.info.slice(), emailEntry: { ...model.emailEntry }, privacy: { ...model.privacy }, guest: { ...model.guest } });
                for (const [patch, expected] of [[{ title: 'Other parent' }, 'parent-email-header'], [{ subtitle: 'Other subtitle' }, 'parent-email-header'], [{ email: 'OtherDraft' }, 'u13-email-field'], [{ status: 'Other status' }, 'u13-email-status'], [{ info: ['Other information'] }, 'u13-parent-info'], [{ note: 'Other note' }, 'u13-parent-info'], [{ privacy: { ...model.privacy, label: 'Other privacy' } }, 'u13-privacy'], [{ emailEntry: { available: false, disabled: false } }, 'u13-email-field']]) { live = { ...live, ...patch }; targeted(live, [expected]); identical({ ...live, info: live.info.slice() }); }
                for (const patch of [{ busy: true }, { busy: null }, { disabled: true }, { disabled: null }]) { s.update({ ...model, ...patch }); const n = calls.length; for (const name of names) { const p = find(name); assert.ok(p.disabled && p.target.disabled); select(p); } assert.equal(calls.length, n); }
                for (const name of names) for (const patch of [{ available: false }, { available: null }, { disabled: true }, { disabled: null }]) { const key = name === 'u13-email-field' ? 'emailEntry' : name === 'u13-privacy' ? 'privacy' : 'guest'; s.update({ ...model, [key]: { ...model[key], ...patch } }); const p = find(name), n = calls.length; assert.ok(p.disabled && p.target.disabled); select(p); assert.equal(calls.length, n); identical({ ...model, [key]: { ...model[key], ...patch } }); }
                live = { ...model, typing: true }; s.update(model); targeted(live, ['u13-email-field']); assert.ok(s.parts.some(p => p.name === 'u13-parent-info') && s.parts.some(p => p.name === 'u13-privacy'), 'Flat focus retains explanatory body and secondary controls even at VR metrics'); const rectangles = [], fillRect = draw.fillRect; draw.fillRect = (...args) => { rectangles.push([...args, draw.fillStyle]); return fillRect.apply(draw, args); }; try { paint(find('u13-email-field')); } finally { draw.fillRect = fillRect; } assert.ok(rectangles.some(r => r[2] === 3 && r[3] === m.BODY && r[4] === api.palette.highlight), 'Actual native focused field paints its caret');
                menu.xr.active = true; stage(live); assert.deepEqual(s.parts.map(p => p.name).sort(), ['ob-panel', 'parent-email-header', 'u13-email-field'].sort(), 'Only ACTUAL XR typing suppresses secondary copy/choices'); const xrField = find('u13-email-field'), headerEnd = Math.max(62, 24 + m.H3 * .95) + m.H3 * .3; assert.ok(Math.abs(xrField.y - scoped.layout.centre.top - (Math.max(125 - xrField.h / 2, headerEnd + 16) + xrField.h / 2)) < .001, 'XR nominal125 field respects full live-role title clearance'); const hiddenInk = paint(find('parent-email-header')).text; assert.equal(compact(hiddenInk.map(t => t.value).join('')), compact(model.title)); menu.xr.active = false; stage(model);
                const nulls = { ...model, title: null, subtitle: null, email: null, placeholder: null, status: null, info: [], note: null, privacy: { ...model.privacy, label: null }, guest: { ...model.guest, label: null } }; stage(nulls); for (const p of s.parts) copy(p, null); live = nulls; native(seek('u13-email-field'), 'requestEmail', null); live = { ...nulls, placeholder: 'Host placeholder' }; s.update(live); copy(find('u13-email-field'), live.placeholder); assert.ok(paint(find('u13-email-field')).text.every(t => t.size === m.BODY && t.color === api.palette.mutedText && t.font.startsWith('400 '))); for (const name of ['u13-privacy', 'u13-guest']) assert.ok(find(name).disabled && find(name).target.disabled);
                long = { ...model, title: 'HOSTPARENTTITLE'.repeat(18), subtitle: 'HOSTSUBTITLE'.repeat(20), email: 'HOSTEMAILDRAFTTOKEN'.repeat(profile === 'vr' ? 128 : 64), status: 'HOSTSTATUSTOKEN'.repeat(18), info: ['Host supplied full information '.repeat(24)], note: 'HOSTNOTETOKEN'.repeat(24), privacy: { ...model.privacy, label: 'HOSTPRIVACYTOKEN'.repeat(24) }, guest: { ...model.guest, label: 'HOSTGUESTTOKEN'.repeat(24) } }; stage(long); live = long; assert.ok(copyPart('u13-email-field') !== find('u13-email-field') && find('u13-email-field').h === m.TARGET_MIN, `Actual ParentEmail split-field diagnostic: ${JSON.stringify({ kind, profile, xr: menu.xr.active, metrics: scoped.metrics, initialField: { name: field.name, h: field.h, w: field.w }, field: { name: find('u13-email-field').name, h: find('u13-email-field').h, w: find('u13-email-field').w, viewports: (find('u13-email-field').scrollViewports ?? []).map(v => ({ x: v.x, y: v.y, w: v.w, h: v.h })) }, copy: { name: copyPart('u13-email-field').name, h: copyPart('u13-email-field').h, w: copyPart('u13-email-field').w, viewports: (copyPart('u13-email-field').scrollViewports ?? []).map(v => ({ x: v.x, y: v.y, w: v.w, h: v.h })) }, sameIdentity: copyPart('u13-email-field') === find('u13-email-field'), emailCharacters: long.email.length, matchingParts: s.parts.filter(p => p.name.includes('email-field')).map(p => p.name) })}`); copy(find('parent-email-header'), long.title + long.subtitle); copy(copyPart('u13-email-field'), long.email); copy(find('u13-email-status'), long.status); copy(find('u13-parent-info'), long.info.join('') + long.note); copy(copyPart('u13-privacy'), long.privacy.label); copy(copyPart('u13-guest'), long.guest.label);
              } else {
                const title = find('u13-pending-title'), subtitle = find('u13-pending-subtitle'), status = find('u13-pending-status'), ti = paint(title).text[0], si = paint(subtitle).text[0], pi = paint(status).text; copy(title, model.title); copy(subtitle, model.subtitle); copy(status, model.paragraphs.map(p => p.text).join('')); assert.deepEqual([ti.size, ti.color, ti.font.startsWith('700 ')], [m.H3, api.palette.text, true]); assert.deepEqual([si.size, si.color, si.font], [m.TEXT_MIN, api.palette.mutedText, api.textFont({ size: m.TEXT_MIN, role: 'subtitle' })]); assert.deepEqual(pi.map(t => [t.size, t.color, t.font.startsWith('700 ')]), [[m.BODY, api.palette.highlight, true], [m.TEXT_MIN, api.palette.mutedText, false]]); assert.ok(paint(status).shapes.some(s => s.op === 'fill' && s.color === api.palette.rowFill)); assert.ok(Math.abs(title.y - title.h / 2 + ti.y - c.top - Math.max(62, 24 + m.H3 * .95)) < .001 && Math.abs(subtitle.y - subtitle.h / 2 + si.y - c.top - 100) < .001);
                const resend = find('u13-resend'), change = find('u13-change'), guest = find('u13-guest'); assert.ok(Math.abs(resend.y - resend.h / 2 - (status.y + status.h / 2) - m.TARGET_GAP) < .001 && Math.abs(resend.y - change.y) < .001 && Math.abs(resend.x + resend.w / 2 + m.TARGET_GAP - (change.x - change.w / 2)) < .001); assert.ok(Math.abs(guest.y - guest.h / 2 - (resend.y + resend.h / 2) - m.TARGET_GAP) < .001 && Math.abs(guest.w - (c.w - 48)) < .001); for (const name of names) native(seek(name), intent(name)); identical({ ...model, paragraphs: model.paragraphs.map(p => ({ ...p })), controls: model.controls.map(row => row.map(p => ({ ...p }))) });
                for (const [patch, expected] of [[{ title: 'Other consent' }, 'u13-pending-title'], [{ subtitle: 'Other subtitle' }, 'u13-pending-subtitle'], [{ paragraphs: model.paragraphs.map((p, i) => i ? p : { ...p, text: 'Other message', tone: 'text' }) }, 'u13-pending-status'], [{ controls: model.controls.map(row => row.map(p => p.intent === 'resend' ? { ...p, enabled: false } : p)) }, 'u13-resend']]) { live = { ...live, ...patch }; targeted(live, [expected]); identical({ ...live, paragraphs: live.paragraphs.map(p => ({ ...p })), controls: live.controls.map(row => row.map(p => ({ ...p }))) }); }
                for (const patch of [{ busy: true }, { disabled: true }]) { s.update({ ...model, ...patch }); const n = calls.length; for (const name of names) { const p = find(name); assert.ok(p.disabled && p.target.disabled); select(p); } assert.equal(calls.length, n); identical({ ...model, ...patch }); }
                for (const row of model.controls) for (const item of row) for (const patch of [{ enabled: false }, { disabled: true }]) { s.update({ ...model, controls: model.controls.map(row => row.map(p => p.intent === item.intent ? { ...p, ...patch } : p)) }); const name = names.find(name => intent(name) === item.intent), p = find(name), n = calls.length; assert.ok(p.disabled && p.target.disabled); select(p); assert.equal(calls.length, n); }
                stage({ ...model, controls: [[control('changeEmail', 'Host edit'), control('playGuest', 'Host guest')]] }); assert.ok(!s.parts.some(p => p.name === 'u13-resend')); native(seek('u13-change'), 'changeEmail'); native(seek('u13-guest'), 'playGuest'); stage({ ...model, controls: [[control('askAgain', 'Host ask again')]] }); assert.ok(!s.parts.some(p => ['u13-resend', 'u13-change', 'u13-guest'].includes(p.name))); assert.ok(Math.abs(find('u13-ask-again').w - (c.w - 48)) < .001); native(seek('u13-ask-again'), 'askAgain');
                const nulls = { ...model, title: null, subtitle: null, paragraphs: model.paragraphs.map(p => ({ ...p, text: null })), controls: model.controls.map(row => row.map(p => ({ ...p, label: null, enabled: false }))) }; stage(nulls); for (const p of s.parts) copy(p, null); identical({ ...nulls, paragraphs: nulls.paragraphs.map(p => ({ ...p })), controls: nulls.controls.map(row => row.map(p => ({ ...p }))) });
                long = { ...model, title: 'HOSTCONSENTTITLE'.repeat(20), subtitle: 'HOSTSUBTITLE'.repeat(24), paragraphs: [{ text: 'HOSTMESSAGETOKEN'.repeat(48), role: 'message', tone: 'highlight' }, { text: 'Host supplied unparsed status note '.repeat(24), role: 'note', tone: 'muted' }], controls: [[control('resend', 'HOSTRESENDTOKEN'.repeat(36)), control('changeEmail', 'Host change')], [control('playGuest', 'HOSTGUESTTOKEN'.repeat(28))]] }; stage(long); live = long; copy(find('u13-pending-title'), long.title); copy(find('u13-pending-subtitle'), long.subtitle); copy(find('u13-pending-status'), long.paragraphs.map(p => p.text).join('')); for (const row of long.controls) for (const item of row) copy(copyPart(names.find(name => intent(name) === item.intent)), item.label);
              }
              walk(names); identical(kind === 'email' ? { ...long, info: long.info.slice(), emailEntry: { ...long.emailEntry }, privacy: { ...long.privacy }, guest: { ...long.guest } } : { ...long, paragraphs: long.paragraphs.map(p => ({ ...p })), controls: long.controls.map(row => row.map(p => ({ ...p }))) }); rewind(); if (arrow('down') && !arrow('down').disabled) { select(arrow('down')); settle(); }
              const old = s.parts.slice(), states = old.map(p => [p.x, p.y, p.disabled, p.target, p.target?.disabled]), ticks = updates.size, add = scoped.add, reveal = scoped.reveal; let allocated = [];
              const rollback = () => { assert.ok(old.every((p, i) => s.parts[i] === p && p.alive && !p.removing && p.x === states[i][0] && p.y === states[i][1] && p.disabled === states[i][2] && p.target === states[i][3] && p.target?.disabled === states[i][4]), 'Failed stage preserves actual old native body AND saved offset'); assert.ok(allocated.every(p => !p.alive || p.removing)); const n = calls.length, start = uploads.length; for (const p of allocated.filter(p => p.target)) { assert.ok(p.disabled && p.target.disabled); select(p); } settle(); assert.equal(calls.length, n); assert.equal(uploads.length, start); assert.equal(updates.size, ticks); identical({ ...long }); };
              let count = 0; scoped.add = spec => { if (++count === 3) throw new Error('Parent allocation sentinel'); const p = add(spec); allocated.push(p); return p; }; try { assert.throws(() => s.update(model), /Parent allocation sentinel/); } finally { scoped.add = add; } rollback(); allocated = []; scoped.add = spec => { const p = add(spec); allocated.push(p); return p; }; scoped.reveal = () => { throw new Error('Parent reveal sentinel'); }; try { assert.throws(() => s.update(model), /Parent reveal sentinel/); } finally { scoped.add = add; scoped.reveal = reveal; } rollback(); stage(model); live = model;
              const final = s.parts.slice(), n = calls.length; s.remove(); s.remove(); for (const p of final.filter(p => p.target)) select(p); settle(); assert.equal(calls.length, n); assert.equal(updates.size, baseline); assert.ok(chrome.alive && !chrome.removing && chrome.target === chromeTarget && !chrome.disabled && !chrome.target.disabled); select(chrome); assert.equal(hostSelections, 1); assert.equal(calls.length, n);
              const missing = create({ kit: scoped, menu }, { model, actions: {} }); for (const p of missing.parts.filter(p => p.target && !/-(up|down)$/.test(p.name))) { assert.ok(p.disabled && p.target.disabled); select(p); } assert.equal(calls.length, n); missing.remove(); missing.remove(); assert.equal(updates.size, baseline);
              if (kind === 'email') {
                const cleanups = []; let requested = 0; requestBehavior = () => { const id = ++requested; if (id === 2) s.update({ ...model, email: 'Host published draft', info: ['Host reentrant supplied information '.repeat(18)] }); return () => cleanups.push(id); }; s = create({ kit: scoped, menu }, { model, actions }); s.reveal({ delay: 0 }); const first = seek('u13-email-field'); select(first); assert.equal(cleanups.length, 0); const owned = s.parts.slice(); s.update({ ...model, email: 'Host ordinary draft' }); assert.ok(owned.every((p, i) => s.parts[i] === p)); assert.equal(cleanups.length, 0, 'Ordinary host updates retain the optional entry cleanup'); const reentrant = seek('u13-email-field'); select(reentrant); assert.deepEqual(cleanups, [1]); assert.ok(reentrant.removing && !s.parts.includes(reentrant), 'Synchronous request publication may replace its own body without losing returned cleanup'); const staleCount = calls.length; select(reentrant); assert.equal(calls.length, staleCount); assert.equal(cleanups.length, 1); select(seek('u13-email-field')); assert.deepEqual(cleanups, [1, 2], 'Next request closes exactly the preceding entry'); select(seek('u13-privacy')); assert.deepEqual(cleanups, [1, 2, 3]); assert.equal(calls.at(-1)[0], 'privacy'); select(seek('u13-email-field')); select(seek('u13-guest')); assert.deepEqual(cleanups, [1, 2, 3, 4]); assert.equal(calls.at(-1)[0], 'guest'); select(seek('u13-email-field')); s.remove(); s.remove(); assert.deepEqual(cleanups, [1, 2, 3, 4, 5]); assert.equal(updates.size, baseline);
                let late = 0; requestBehavior = () => { s.remove(); return () => late++; }; s = create({ kit: scoped, menu }, { model, actions }); s.reveal({ delay: 0 }); const lateField = seek('u13-email-field'); select(lateField); assert.equal(late, 1, 'Cleanup returned after synchronous removal runs immediately once'); s.remove(); select(lateField); assert.equal(late, 1);
                let nested = false; const epochs = []; requestBehavior = () => { if (!nested) { nested = true; select(find('u13-email-field')); return () => epochs.push('late outer'); } return () => epochs.push('current inner'); }; s = create({ kit: scoped, menu }, { model, actions }); s.reveal({ delay: 0 }); const nestedStart = calls.length; select(seek('u13-email-field')); assert.equal(calls.length, nestedStart + 2); assert.deepEqual(epochs, ['late outer'], 'Superseded late return cannot overwrite current cleanup epoch'); s.remove(); s.remove(); assert.deepEqual(epochs, ['late outer', 'current inner']);
                let removedByCleanup = 0, requests = 0; requestBehavior = () => { requests++; return () => { removedByCleanup++; s.remove(); }; }; s = create({ kit: scoped, menu }, { model, actions }); s.reveal({ delay: 0 }); const closing = seek('u13-email-field'); select(closing); select(closing); assert.equal(requests, 1, 'Reentrant prior cleanup removal cancels the next stale request'); s.remove(); assert.equal(removedByCleanup, 1); assert.equal(updates.size, baseline); requestBehavior = undefined;
              }
              } else {
                if (kind === 'approved') {
                  copy(find('parent-approved-header'), model.title + model.subtitle); copy(find('u13-approved-features'), model.paragraphs.map(p => p.text).join('')); assert.deepEqual(paint(find('u13-approved-features')).text.map(t => [t.size, t.color, t.font.startsWith('700 ')]), [[m.BODY, api.palette.text, true], [m.TEXT_MIN, api.palette.mutedText, false]]); assert.ok(s.parts.filter(p => p.target).every(p => p === arrow('up') || p === arrow('down')), 'Approved information has no body action/Next/policy intent');
                  const badge = paint(find('ob-ready-badge')); assert.ok(badge.shapes.some(shape => shape.op === 'fill' && shape.color === api.palette.highlight && shape.path.some(p => p.kind === 'arc' && p.r === 62))); assert.ok(badge.shapes.some(shape => shape.op === 'stroke' && shape.color === api.palette.panelFill && JSON.stringify(shape.path.map(p => p.p)) === JSON.stringify([[43, 72], [63, 92], [100, 50]])), 'Canonical native check, not an inferred approval fact'); live = { ...model, showBadge: null }; targeted(live, ['ob-ready-badge']); assert.equal(paint(find('ob-ready-badge')).shapes.length, 0); identical(live); targeted({ ...live, showBadge: false }, []);
                  const blank = { ...model, title: null, subtitle: null, paragraphs: model.paragraphs.map(p => ({ ...p, text: null })), showBadge: null }; stage(blank); for (const p of s.parts) copy(p, null); stage(model); s.remove(); s = create({ kit: scoped, menu }, { model: { ...model, celebrate: true } }); assert.equal(settling.size, 0, 'Construction alone cannot celebrate'); s.reveal({ delay: 0 }); s.reveal({ delay: 0 }); assert.equal(settling.size, 1); let burst = find('ob-ready-celebrate'); identical({ ...model, celebrate: true }); settle(undefined, 449, 1); assert.equal(animations.size, 0); assert.equal(burst.celebratedAt, undefined); settle(undefined, 1, 1); assert.equal(animations.size, 1); assert.equal(burst.celebratedAt, now); settle(undefined, 799, 1); assert.ok(burst.burst < 1 && !burst.hidden); settle(undefined, 1, 1); assert.equal(burst.burst, 1); assert.ok(burst.hidden); assert.equal(animations.size, 0); let start = uploads.length; s.update({ ...model, celebrate: true }); assert.equal(uploads.length, start); identical({ ...model, celebrate: true }); s.reveal({ delay: 0 }); assert.equal(settling.size, 0); assert.equal(animations.size, 0);
                  for (const cancel of [false, null]) { s.update({ ...model, celebrate: false }); s.update({ ...model, celebrate: true }); assert.equal(settling.size, 1); s.update({ ...model, celebrate: cancel }); assert.equal(settling.size, 0); settle(undefined, 450, 1); assert.equal(animations.size, 0); assert.equal(burst.burst, 1); } s.update({ ...model, celebrate: true }); assert.equal(settling.size, 1); s.remove(); assert.equal(settling.size, 0); settle(undefined, 450, 1); assert.equal(animations.size, 0); s = create({ kit: scoped, menu }, { model: { ...model, celebrate: true } }); s.reveal({ delay: 0 }); settle(undefined, 450, 1); assert.equal(animations.size, 1); burst = find('ob-ready-celebrate'); s.remove(); start = uploads.length; settle(undefined, 1, 1); assert.equal(animations.size, 0); assert.equal(uploads.length, start, 'Removed native burst retires its own interval without a stale paint'); assert.ok(!burst.alive || burst.removing); s = create({ kit: scoped, menu }, { model }); s.reveal({ delay: 0 }); live = model; long = freezeHome({ ...model, title: 'HOSTAPPROVEDTITLE'.repeat(12), subtitle: 'HOSTSUBTITLE'.repeat(16), paragraphs: [{ text: 'HOSTFEATURETOKEN'.repeat(48), role: 'body', tone: 'text' }, { text: 'Host supplied note '.repeat(40), role: 'note', tone: 'muted' }] });
                } else if (kind === 'child') {
                  copy(find('child-options-header'), model.title + model.subtitle); assert.deepEqual(s.parts.filter(p => p.optionId).map(p => p.optionId), model.rows.map(p => p.id)); for (const row of model.rows.slice(0, 2)) native(seek(`u13-child-${row.id}`), 'setOption', row); assert.deepEqual(model.rows.slice(0, 2).map(p => p.value), [false, true]); identical(model);
                  const managed = find(`u13-child-${model.rows[2].id}`), lock = paint(managed); assert.ok(!managed.target && !managed.locked && !managed.premium && lock.text.some(t => t.value === 'HOST managed reason' && t.color === api.palette.highlight)); for (const radius of [6.5, 4.5]) assert.ok(lock.shapes.some(shape => shape.op === 'stroke' && shape.path.some(p => p.kind === 'arc' && Math.abs(p.r - radius) < .001)), 'Canonical source13/9 lock shackle, not paid crown'); for (const row of model.rows.slice(2)) { const p = find(`u13-child-${row.id}`); assert.ok(!p.target && p.fade === (p.disabled ? 1 / .45 : 1)); if (row.managed === null || row.value === null) assert.ok(paint(p).text.some(t => t.value === '—')); }
                  seek(`u13-child-${model.rows[0].id}`); live = freezeHome({ ...model, rows: model.rows.map((row, i) => i ? row : { ...row, value: true }) }); targeted(live, [`u13-child-${model.rows[0].id}`]); native(find(`u13-child-${model.rows[0].id}`), 'setOption', live.rows[0]); identical(live); s.update(model); live = model;
                  for (const patch of [{ busy: true }, { busy: null }, { busy: undefined }, { disabled: true }, { disabled: null }, { disabled: undefined }]) { s.update({ ...model, ...patch }); const p = find(`u13-child-${model.rows[0].id}`), n = calls.length; assert.ok(p.disabled && p.target.disabled); select(p); assert.equal(calls.length, n); } s.update(model); const guarded = seek(`u13-child-${model.rows[0].id}`), count = calls.length, hidden = guarded.hidden, disabled = guarded.disabled; guarded.hidden = true; select(guarded); assert.equal(calls.length, count); guarded.hidden = hidden; guarded.disabled = true; select(guarded); assert.equal(calls.length, count); guarded.disabled = disabled;
                  for (const patch of [{ managed: true }, { managed: null }, { value: null }, { available: false }, { available: null }, { disabled: true }, { disabled: null }]) { stage({ ...model, rows: model.rows.map((row, i) => i ? row : { ...row, ...patch }) }); assert.ok(!find(`u13-child-${model.rows[0].id}`).target, 'Managed/unknown/read-only policy has NO native selection intent'); stage(model); } long = freezeHome({ ...model, title: 'HOSTCHILDTITLE'.repeat(16), subtitle: 'HOSTSUBTITLE'.repeat(20), rows: model.rows.map(row => ({ ...row, title: 'HOSTOPTIONTITLE'.repeat(14), detail: 'Host full supplied option detail '.repeat(20), managedLabel: row.managed === true ? 'HOSTMANAGEDREASON'.repeat(20) : null })) });
                } else if (kind === 'dashboard') {
                  assert.equal(s.parts.filter(p => /^u13-dash-(child|perms|data)$/.test(p.name)).length, profile === 'mobile' ? 1 : 3); assert.ok(s.parts.some(p => p.name === 'u13-dash-child')); assert.equal(s.parts.filter(p => p.switcherTab).length, profile === 'mobile' ? 3 : 0); copy(find('child-profile'), model.child.name + model.child.accountLabel + model.child.country); copy(find('child-consent'), model.child.consent.label + model.child.consent.value + model.child.consentNote); const images = [], image = draw.drawImage; draw.drawImage = (...args) => { images.push(args); return image.apply(draw, args); }; try { find('child-profile').redraw(); } finally { draw.drawImage = image; } assert.ok(images.some(args => args[0] === avatar && JSON.stringify(args.slice(1)) === '[24,21,88,88]'), 'Only borrowed decoded avatar is drawn');
                  for (const panelKey of ['perms', 'data']) { dashboardPanel = panelKey; if (profile === 'mobile') { select(s.parts.find(p => p.switcherTab === panelKey)); const section = s.parts.find(p => p.name === 'u13-dash-tabs-bg'), body = find(`u13-dash-${panelKey}`); assert.ok(Math.abs(body.y - body.h / 2 - (section.y + section.h / 2 + m.TARGET_GAP + 2 * api.PANEL_FRAME_OUTSET)) < .001); } live = model;
                    if (panelKey === 'perms') { for (const [i, label] of ['On', 'Off', '—'].entries()) { const p = find(`u13-perm-${model.features.permissions[i].id}`), ink = paint(p); assert.ok(!p.target && !p.premium && !p.locked && p.fade === (p.disabled ? 1 / .45 : 1)); assert.ok(ink.text.some(t => t.value === label && t.size === m.BODY && t.color === (i === 0 ? api.palette.highlight : api.palette.mutedText))); } live = { ...model, features: { ...model.features, permissions: model.features.permissions.map((p, i) => i ? p : { ...p, valueLabel: 'OK' }) } }; targeted(live, [`u13-perm-${model.features.permissions[0].id}`]); assert.ok(paint(find(`u13-perm-${model.features.permissions[0].id}`)).text.some(t => t.value === 'OK')); s.update(model); live = model; }
                    const controls = panelKey === 'perms' ? [['portal', 'u13-kai-link', 'openParentPortal']] : [['download', 'u13-download', 'downloadData'], ['deleteAccount', 'u13-delete', 'deleteAccount'], ['withdrawConsent', 'u13-withdraw', 'withdrawConsent']]; for (const [key, name, action] of controls) { const p = seek(name); native(p, action); for (const patch of [{ disabled: true }, { disabled: null }, { available: false }, { available: null }]) { const next = key === 'portal' ? { ...model, features: { ...model.features, portal: { ...model.features.portal, ...patch } } } : { ...model, data: { ...model.data, [key]: { ...model.data[key], ...patch } } }; targeted(next, [name]); const n = calls.length; assert.ok(p.disabled && p.target.disabled); select(p); assert.equal(calls.length, n); targeted(model, [name]); } native(p, action); }
                    const ids = ['u13-kai-link', 'u13-download', 'u13-delete', 'u13-withdraw'].filter(name => s.parts.some(p => p.name === name)); targeted({ ...model, childId: null }, ids); const n = calls.length; for (const id of ids) { const p = find(id); assert.ok(p.disabled && p.target.disabled); select(p); } assert.equal(calls.length, n); targeted(model, ids); live = model; identical(model);
                    for (const patch of [{ busy: true }, { busy: null }, { disabled: true }, { disabled: null }]) { s.update({ ...model, ...patch }); for (const id of ids) { const p = find(id); assert.ok(p.disabled && p.target.disabled); select(p); } assert.equal(calls.length, n); } s.update(model); const p = seek(controls[0][1]), hidden = p.hidden, disabled = p.disabled; p.hidden = true; select(p); assert.equal(calls.length, n); p.hidden = hidden; p.disabled = true; select(p); assert.equal(calls.length, n); p.disabled = disabled;
                  }
                  const blank = { ...model, childId: null, child: { title: null, name: null, accountLabel: null, country: null, avatar: null, consent: { id: 'host:null?', label: null, value: null, tone: 'text' }, consentNote: null, friendsLabel: null, friendsNames: [], friendsNote: null }, features: { title: null, subtitle: null, status: null, permissions: [], portal: null }, data: { title: null, rows: [], download: null, deleteAccount: null, withdrawConsent: null } }; stage(blank); for (const p of s.parts.filter(p => !p.switcherTab)) copy(p, null); stage(model); long = freezeHome({ ...model, child: { ...model.child, title: 'HOSTCHILDTITLE'.repeat(16), name: 'HOSTCHILDNAME'.repeat(16), consentNote: 'Host complete consent note '.repeat(24), friendsNames: Array.from({ length: 10 }, (_, i) => `HOSTFRIEND${i}`.repeat(10)), friendsNote: 'HOSTFRIENDSNOTE'.repeat(20) }, features: { ...model.features, title: 'HOSTFEATURESTITLE'.repeat(16), subtitle: 'HOSTFEATURESSUBTITLE'.repeat(16), status: { text: 'HOSTFEATURESSTATUS'.repeat(20), tone: 'highlight' }, permissions: model.features.permissions.map(p => ({ ...p, title: 'HOSTPERMISSIONTITLE'.repeat(14), detail: 'Host complete permission detail '.repeat(20) })), portal: { ...model.features.portal, label: 'HOSTPORTALLABEL'.repeat(20), status: { text: 'Host portal status '.repeat(16), tone: 'muted' } } }, data: { ...model.data, title: 'HOSTDATATITLE'.repeat(16), rows: model.data.rows.map(p => ({ ...p, label: 'HOSTDATALABEL'.repeat(16), value: 'HOSTDATAVALUE'.repeat(20) })), download: { ...model.data.download, label: 'HOSTDOWNLOAD'.repeat(16), status: { text: 'Host download status '.repeat(16), tone: 'text' } }, deleteAccount: { ...model.data.deleteAccount, label: 'HOSTDELETE'.repeat(16) }, withdrawConsent: { ...model.data.withdrawConsent, label: 'HOSTWITHDRAW'.repeat(16) } } });
                } else if (kind.startsWith('family-')) {
                  copy(find('family-heading'), model.title + model.subtitle); targetNames = model.view === 'list' ? model.rows.map(row => `u13-family-child-${row.id}`) : ['u13-confirm-cancel', 'u13-confirm-yes']; if (model.view === 'list') { for (const row of model.rows) { const p = copyPart(`u13-family-child-${row.id}`); copy(p, row.name + row.meta); assert.ok(p.h >= 130 && p.depth === 1.7); const ink = paint(p); assert.ok(ink.text.some(t => t.value === row.name && t.size === m.H3)); assert.ok(ink.text.some(t => t.value === row.meta && t.size === m.TEXT_MIN && t.color === (row.metaTone === 'highlight' ? api.palette.highlight : api.palette.mutedText))); native(seek(`u13-family-child-${row.id}`), 'selectChild', row.id); } const p = copyPart(targetNames[0]), image = draw.drawImage, images = []; draw.drawImage = (...args) => { images.push(args); return image.apply(draw, args); }; try { p.redraw(); } finally { draw.drawImage = image; } assert.ok(images.some(args => args[0] === avatar && args.length === 5 && args[1] === 24 && args[2] === p.h / 2 - 44 && args[3] === 88 && args[4] === 88)); copy(find('u13-family-note'), model.note); targeted({ ...model, rows: model.rows.map((row, i) => i ? row : { ...row, avatar: displaySource }) }, [copyPart(targetNames[0]).name]); targeted(model, [copyPart(targetNames[0]).name]); }
                  else { copy(find('u13-confirm-body'), model.paragraphs.map(p => p.text).join('')); assert.deepEqual(paint(find('u13-confirm-body')).text.map(t => [t.size, t.font.startsWith('400 '), t.color]), [[m.BODY, true, api.palette.text], [m.TEXT_MIN, true, api.palette.mutedText]]); for (const [i, key] of ['cancel', 'confirm'].entries()) native(seek(targetNames[i]), key); const a = find(targetNames[0]), b = find(targetNames[1]); assert.ok(a.w >= m.TARGET_MIN && b.w >= m.TARGET_MIN && b.x - b.w / 2 - (a.x + a.w / 2) >= m.TARGET_GAP - .01); targeted({ ...model, confirm: { ...model.confirm, label: 'Retire' } }, ['u13-confirm-yes']); native(seek('u13-confirm-yes'), 'confirm'); targeted(model, ['u13-confirm-yes']); targeted({ ...model, childId: null }, targetNames); const n = calls.length; for (const name of targetNames) { const p = find(name); assert.ok(p.disabled && p.target.disabled); select(p); } assert.equal(calls.length, n); targeted(model, targetNames); }
                  identical(model); for (const patch of [{ available: false }, { available: null }, { disabled: true }, { disabled: null }]) { const next = model.view === 'list' ? { ...model, rows: model.rows.map((row, i) => i ? row : { ...row, ...patch }) } : { ...model, confirm: { ...model.confirm, ...patch } }, name = model.view === 'list' ? targetNames[0] : 'u13-confirm-yes', affected = s.parts.filter(p => p.name === name || p.name === `${name}-copy`).map(p => p.name); targeted(next, affected); const p = find(name), n = calls.length; assert.ok(p.disabled && p.target.disabled); select(p); assert.equal(calls.length, n); targeted(model, affected); }
                  for (const patch of [{ busy: true }, { busy: null }, { disabled: true }, { disabled: null }]) { s.update({ ...model, ...patch }); const n = calls.length; for (const name of targetNames) { const p = find(name); assert.ok(p.disabled && p.target.disabled); select(p); } assert.equal(calls.length, n); } s.update(model); live = model; const p = seek(targetNames[0]), n = calls.length, hidden = p.hidden, disabled = p.disabled; p.hidden = true; select(p); p.hidden = hidden; p.disabled = true; select(p); p.disabled = disabled; assert.equal(calls.length, n);
                  const blank = model.view === 'list' ? { ...model, title: null, subtitle: null, rows: model.rows.map(row => ({ ...row, name: null, meta: null, avatar: null })), note: null } : { ...model, title: null, subtitle: null, paragraphs: model.paragraphs.map(p => ({ ...p, text: null })), cancel: null, confirm: null }; stage(blank); for (const p of s.parts) copy(p, null); stage(model); long = freezeHome(model.view === 'list' ? { ...model, title: 'HOSTFAMILYTITLE'.repeat(16), subtitle: 'HOSTSUBTITLE'.repeat(18), rows: model.rows.map(row => ({ ...row, name: 'HOSTCHILDNAME'.repeat(20), meta: 'HOSTFORMATTEDFACT'.repeat(24) })), note: 'Host supplied family note '.repeat(32) } : { ...model, title: 'HOSTCONFIRMTITLE'.repeat(16), subtitle: 'HOSTSUBTITLE'.repeat(18), paragraphs: model.paragraphs.map(p => ({ ...p, text: 'HOSTFULLPARAGRAPH'.repeat(40) })), cancel: { ...model.cancel, label: 'HOSTCANCEL'.repeat(20) }, confirm: { ...model.confirm, label: 'HOSTCONFIRM'.repeat(20) } });
                } else if (kind === 'music') {
                  targetNames = ['rights-checkbox']; copy(find('ob-panel'), null); copy(find('rights-title'), model.title); copy(find('rights-subtitle'), model.subtitle); const p = seek('rights-checkbox'); copy(p, model.statement + model.guidance); const rectangles = [], strokeRect = draw.strokeRect; draw.strokeRect = function (...args) { rectangles.push([args, this.lineWidth, this.strokeStyle]); return strokeRect.apply(draw, args); }; try { paint(p); } finally { draw.strokeRect = strokeRect; } assert.ok(rectangles.some(([rect, width, color]) => JSON.stringify(rect) === '[24,28,32,32]' && width === api.strokeWidth(3, m) && color === api.palette.text)); assert.deepEqual(paint(p).text.map(t => [t.size, t.color]), [[m.BODY, api.palette.text], [m.BODY, api.palette.text]]); native(p, 'setChecked'); identical(model);
                  for (const checked of [true, null, false]) { live = freezeHome({ ...model, checked }); targeted(live, [copyPart('rights-checkbox').name]); const lines = paint(copyPart('rights-checkbox')).shapes.filter(s => s.op === 'stroke' && s.path.some(p => p.kind === 'move')).map(s => s.path.map(p => p.p)); assert.deepEqual(lines, checked === true ? [[[30, 44], [39, 53], [52, 35]]] : checked === null ? [[[31, 44], [49, 44]]] : []); if (checked === null) { const n = calls.length; assert.ok(p.disabled && p.target.disabled); select(p); assert.equal(calls.length, n); } else native(p, 'setChecked'); identical(live); } live = model;
                  for (const patch of [{ available: false }, { available: null }, { busy: true }, { busy: null }, { disabled: true }, { disabled: null }]) { targeted({ ...model, ...patch }, []); const n = calls.length; assert.ok(p.disabled && p.target.disabled); select(p); assert.equal(calls.length, n); targeted(model, []); } const count = calls.length; for (const [field, value] of [['hidden', true], ['disabled', true], ['show', 0], ['want', 0]]) { const previous = p[field]; p[field] = value; p.target.onSelect('ray'); p[field] = previous; assert.equal(calls.length, count); } const disabled = p.target.disabled; p.target.disabled = true; p.target.onSelect('ray'); p.target.disabled = disabled; assert.equal(calls.length, count); const ascent = nativeTextAscent; try { nativeTextAscent = Math.max(ascent + 1, m.BODY * 1.6); stage(model); assert.ok(paint(find('rights-title')).text[0].y >= nativeTextAscent); assert.ok(paint(copyPart('rights-checkbox')).text[0].y >= 24 + nativeTextAscent - .001, 'Supplied statement reserves its measured actual ascent'); nativeTextAscent = ascent; stage(model); } finally { nativeTextAscent = ascent; } const blank = { ...model, title: null, subtitle: null, statement: null, guidance: null, checked: null }; stage(blank); for (const p of s.parts) copy(p, null); stage(model); long = freezeHome({ ...model, title: 'HOSTRIGHTSTITLE'.repeat(16), subtitle: 'HOSTSUBTITLE'.repeat(20), statement: 'HOSTLEGALCOPYTOKEN'.repeat(50), guidance: 'Host entire supplied guidance '.repeat(40) });
                } else if (kind === 'camera-controls') {
                  if (profile === 'desktop') {
                    const confirm = api.createWristConfirm(scoped);
                    const bounds = { left: 100, top: 120, right: 1100, bottom: 800 };
                    const update = (primary, filled) => confirm.update({ primary, filled, bounds });
                    assert.equal(update('left', false), null);
                    assert.deepEqual(update('left', true), { side: 'left', left: 140, top: 668, right: 348, bottom: 760 });
                    const prompt = [...scoped.items].find(p => p.name === 'wrist-confirm');
                    assert.equal(prompt.kind, 'panel');
                    assert.ok(!prompt.target && !prompt.hidden); copy(prompt, 'Confirm');
                    assert.equal(update('left', false), null); assert.ok(prompt.hidden);
                    bounds.bottom = 720;
                    assert.deepEqual(update('right', true), { side: 'right', left: 852, top: 588, right: 1060, bottom: 680 });
                    assert.deepEqual([prompt.x, prompt.y, prompt.hidden], [956, 634, false]);
                    bounds.right = 500; bounds.top = 520;
                    assert.deepEqual(update('right', true), { side: 'right', left: 292, top: 612, right: 460, bottom: 680 });
                    assert.ok(prompt.hidden || !prompt.alive, 'Retired Confirm must not linger outside recalibrated bounds');
                    const resized = [...scoped.items].find(p => p.name === 'wrist-confirm' && !p.removing);
                    assert.deepEqual([resized.w, resized.h, resized.x, resized.y], [200, 100, 376, 646]);
                    confirm.remove(); confirm.remove(); assert.ok(resized.removing || !resized.alive);
                    assert.ok(resized.hidden || !resized.alive, 'Exit clears Confirm immediately');
                  }
                  const panel = find('camera-menu-controls-panel'); assert.deepEqual([panel.x, panel.y, panel.w, panel.h], [c.x, c.y, scoped.layout.homeCentre.w, c.h]); copy(panel, null); copy(find('camera-menu-controls-heading'), model.title); assert.ok(paint(find('camera-menu-controls-heading')).text.every(t => t.size === m.H2 && t.color === api.palette.text && t.font.startsWith('700 ')));
                  targetNames = model.options.map(row => `camera-menu-controls-${row.id}`); const rowParts = targetNames.map(find), frozen = JSON.stringify(model); assert.ok(s.parts.filter(p => p.target).every(p => targetNames.includes(p.name) || p === arrow('up') || p === arrow('down')));
                  for (const [i, row] of model.options.entries()) { const name = targetNames[i], p = copyPart(name), art = paint(p); copy(p, row.label + row.description); assert.ok(art.text.some(t => t.font.startsWith('700 ')) && art.text.some(t => t.font.startsWith('400 '))); assert.ok(art.text.every(t => t.color === api.palette.text && t.size === (t.font.startsWith('700 ') ? m.BODY : m.TEXT_MIN))); assert.ok(art.shapes.filter(s => s.op === 'stroke').every(s => s.stroke === api.strokeWidth(2, m))); assert.equal(art.shapes.some(s => s.op === 'fill' && s.color === api.palette.selectedFill), row.id === model.value); assert.ok(rowParts[i].w >= m.TARGET_MIN && rowParts[i].h >= Math.max(m.TARGET_MIN, m.TARGET_HAND)); if (i) assert.ok(rowParts[i].y - rowParts[i].h / 2 - (rowParts[i - 1].y + rowParts[i - 1].h / 2) >= m.TARGET_GAP - .01); native(seek(name), 'setCameraControls', row.id); }
                  assert.equal(JSON.stringify(model), frozen); identical({ ...model, options: model.options.map(row => ({ ...row })) });
                  let prior = model.value; for (const value of ['point-swipe', 'one-hand-hold', null, model.value]) { live = freezeHome({ ...model, value }); const affected = model.options.filter(row => row.id === prior || row.id === value).flatMap(row => s.parts.filter(p => p.name === `camera-menu-controls-${row.id}` || p.name === `camera-menu-controls-${row.id}-copy`).map(p => p.name)); targeted(live, affected); for (const [i, row] of model.options.entries()) assert.equal(paint(copyPart(targetNames[i])).shapes.some(s => s.op === 'fill' && s.color === api.palette.selectedFill), row.id === value); native(seek(targetNames[0]), 'setCameraControls', model.options[0].id); identical(live); prior = value; } live = model;
                  const allRows = s.parts.filter(p => targetNames.includes(p.name) || targetNames.some(name => p.name === `${name}-copy`)).map(p => p.name);
                  for (const enabled of [false, null, undefined]) { targeted({ ...model, enabled }, allRows); const n = calls.length; for (const name of targetNames) { const p = find(name); assert.ok(p.disabled && p.target.disabled); select(p); } assert.equal(calls.length, n); targeted(model, allRows); }
                  for (const enabled of [false, null, undefined]) { const next = { ...model, options: model.options.map((row, i) => i ? row : { ...row, enabled }) }, affected = allRows.filter(name => name === targetNames[0] || name === `${targetNames[0]}-copy`); targeted(next, affected); const p = find(targetNames[0]), n = calls.length; assert.ok(p.disabled && p.target.disabled); select(p); assert.equal(calls.length, n); targeted(model, affected); }
                  const callback = actions.setCameraControls; try { actions.setCameraControls = undefined; targeted(model, allRows); const n = calls.length; for (const name of targetNames) { const p = find(name); assert.ok(p.disabled && p.target.disabled); select(p); } assert.equal(calls.length, n); identical(model); } finally { actions.setCameraControls = callback; } targeted(model, allRows);
                  s.remove(); s = create({ kit: scoped, menu }, { model, actions }); const count = calls.length; for (const p of s.parts.filter(p => p.target && targetNames.includes(p.name))) { p.show = p.want = 1; p.target.onSelect('ray'); } assert.equal(calls.length, count, 'Trusted native gesture cannot invoke an unrevealed Camera Controls body'); s.reveal({ delay: 0 });
                  const p = seek(targetNames[0]), n = calls.length; for (const [field, value] of [['hidden', true], ['disabled', true], ['show', .98], ['want', 0]]) { const previous = p[field]; p[field] = value; p.target.onSelect('ray'); p[field] = previous; assert.equal(calls.length, n); } const disabled = p.target.disabled; p.target.disabled = true; p.target.onSelect('ray'); p.target.disabled = disabled; assert.equal(calls.length, n); const v = p.scrollViewports[0], x = p.x; p.x = v.x + p.w / 2 - 1; p.target.onSelect('ray'); p.x = x; assert.equal(calls.length, n, 'Even a one-pixel partial native target is inert');
                  const ascent = nativeTextAscent; try { nativeTextAscent = Math.max(ascent + 1, m.BODY * 1.6); stage(model); assert.ok(paint(find('camera-menu-controls-heading')).text[0].y >= 24 + nativeTextAscent); assert.ok(paint(copyPart(targetNames[0])).text[0].y >= 24 + nativeTextAscent); nativeTextAscent = ascent; stage(model); } finally { nativeTextAscent = ascent; }
                  const blank = { ...model, title: null, subtitle: null, error: null, value: null, options: model.options.map(row => ({ ...row, label: null, description: null })) }; stage(blank); for (const p of s.parts) copy(p, null); stage(model); long = freezeHome({ ...model, title: 'HOSTCAMERATITLE'.repeat(16), subtitle: 'Host supplied camera subtitle '.repeat(24), error: 'HOSTCOMPLETEERROR'.repeat(24), options: model.options.map(row => ({ ...row, label: 'HOSTOPTIONLABEL'.repeat(20), description: 'HOSTFULLDESCRIPTIONTOKEN'.repeat(36) })) });
                } else {
                  assert.equal(find('setup-panel').w, scoped.layout.homeCentre.w);
                  setupFontsF2(model); copy(find('setup-panel'), null); copy(find('setup-header'), model.title + (model.subtitle ?? '')); assert.ok(!s.parts.some(p => /tpose-ring|body-tracking|ob-ready|celebrate/.test(p.name)), 'Setup never duplicates tracking, readiness, celebration or Next'); const offered = model.view === 'input' ? [...model.choices.map((choice, i) => [`setup-${choice.id}`, 'selectInput', choice.id, i]), ['setup-account', model.account.kind, null, -1]] : model.view === 'vr' ? [['enter-vr', 'enterVr', null, -1]] : model.camera.action ? [['setup-camera-action', model.camera.action.kind, null, -1]] : []; targetNames = offered.map(row => row[0]); for (const [name, action, id] of offered) native(seek(name), action, id); identical(model);
                  if (model.view === 'input') { for (const choice of model.choices) copy(copyPart(`setup-${choice.id}`), choice.label + choice.detail); copy(copyPart('setup-account'), model.account.label); const name = `setup-${model.choices[0].id}`; live = { ...model, choices: model.choices.map((choice, i) => i ? choice : { ...choice, selected: true }) }; targeted(live, [copyPart(name).name]); assert.ok(paint(copyPart(name)).shapes.some(s => s.op === 'fill' && s.color === api.palette.selectedFill)); targeted({ ...live, choices: live.choices.map((choice, i) => i ? choice : { ...choice, selected: null }) }, [copyPart(name).name]); targeted(model, []); targeted({ ...model, account: { ...model.account, kind: 'switchAccount' } }, [copyPart('setup-account').name]); native(seek('setup-account'), 'switchAccount'); targeted(model, [copyPart('setup-account').name]); live = model; stage({ ...model, choices: model.choices.map((choice, i) => i ? choice : { ...choice, id: '' }) }); const unknown = find('setup-'), n = calls.length; assert.ok(unknown.target && unknown.disabled && unknown.target.disabled); select(unknown); assert.equal(calls.length, n); stage(model); }
                  else if (model.view === 'vr') copy(copyPart('enter-vr'), model.entry.label + model.entry.detail);
                  else if (model.camera.state !== 'framing') { copy(find('camera-preview'), model.camera.label + model.camera.guidance); copy(find('body-calibration-status'), model.camera.status); const wrong = model.camera.action.kind === 'allowCamera' ? 'retryCamera' : 'allowCamera'; targeted({ ...model, camera: { ...model.camera, action: { ...model.camera.action, kind: wrong } } }, ['setup-camera-action']); const n = calls.length, p = find('setup-camera-action'); assert.ok(p.disabled && p.target.disabled); select(p); assert.equal(calls.length, n); targeted(model, ['setup-camera-action']); }
                  else { copy(find('setup-camera-guidance'), model.camera.guidance); copy(find('setup-camera-status'), model.camera.status); const p = find('camera-preview'), images = [], image = draw.drawImage; draw.drawImage = (...args) => { images.push(args); return image.apply(draw, args); }; try { const ink = paint(p), args = images.at(-1), scale = Math.min(p.w / 1600, p.h / 900); assert.ok(args.length === 5 && args[0] === displaySource && Math.abs(args[1] - (p.w - 1600 * scale) / 2) < .001 && Math.abs(args[2] - (p.h - 900 * scale) / 2) < .001 && Math.abs(args[3] - 1600 * scale) < .001 && Math.abs(args[4] - 900 * scale) < .001); assert.ok(ink.artTransforms.every(t => t[0] >= 0 && t[1] >= 0), 'No second mirroring'); assert.equal(p.nativePlateMat.params.get('uTex'), p.tex); const count = images.length; targeted({ ...model, camera: { ...model.camera, status: 'Other state' } }, ['setup-camera-status']); assert.equal(images.length, count, 'Status-only changes do not upload the unchanged image'); targeted(model, ['setup-camera-status']); for (const inFrame of [true, false, null]) { const current = { ...model, camera: { ...model.camera, framing: { inFrame } } }; targeted(current, ['setup-camera-guide', 'setup-camera-status']); assert.equal(images.length, count); const color = inFrame === true ? '#3FDDB0' : inFrame === false ? api.palette.highlight : '#8FA9B8'; assert.ok(paint(find('setup-camera-guide')).shapes.some(s => s.op === 'stroke' && s.color === color)); } targeted({ ...model, camera: { ...model.camera, frame: { ...model.camera.frame, frameVersion: 2 } } }, ['camera-preview']); targeted({ ...model, camera: { ...model.camera, frame: { ...model.camera.frame, width: 900, height: 1600 } } }, ['camera-preview']); const portrait = images.at(-1); assert.ok(portrait.length === 5 && Math.abs(portrait[3] / portrait[4] - 900 / 1600) < .001); targeted({ ...model, camera: { ...model.camera, frame: { ...model.camera.frame, source: avatar } } }, ['camera-preview']); assert.equal(images.at(-1)[0], avatar); targeted(model, ['camera-preview']); targeted({ ...model, camera: { ...model.camera, action: setupPermission.camera.action } }, []); assert.ok(!s.parts.some(p => p.name === 'setup-camera-action')); identical(model); } finally { draw.drawImage = image; } assert.equal(settling.size, 0); assert.equal(animations.size, 0); }
                  for (const [name, action, id, index] of offered) { for (const patch of [{ available: false }, { available: null }, { disabled: true }, { disabled: null }]) { const next = model.view === 'input' ? index < 0 ? { ...model, account: { ...model.account, ...patch } } : { ...model, choices: model.choices.map((choice, i) => i === index ? { ...choice, ...patch } : choice) } : model.view === 'vr' ? { ...model, entry: { ...model.entry, ...patch } } : { ...model, camera: { ...model.camera, action: { ...model.camera.action, ...patch } } }, affected = s.parts.filter(p => p.name === name || p.name === `${name}-copy`).map(p => p.name); targeted(next, affected); const p = find(name), n = calls.length; assert.ok(p.disabled && p.target.disabled); select(p); assert.equal(calls.length, n); targeted(model, affected); } native(seek(name), action, id); }
                  for (const patch of [{ busy: true }, { busy: null }, { disabled: true }, { disabled: null }]) { s.update({ ...model, ...patch }); const n = calls.length; for (const name of targetNames) { const p = find(name); assert.ok(p.disabled && p.target.disabled); select(p); } assert.equal(calls.length, n); } s.update(model); if (targetNames.length) { const p = seek(targetNames[0]), n = calls.length; for (const [field, value] of [['hidden', true], ['disabled', true], ['show', 0], ['want', 0]]) { const before = p[field]; p[field] = value; p.target.onSelect('ray'); p[field] = before; assert.equal(calls.length, n); } const disabled = p.target.disabled; p.target.disabled = true; p.target.onSelect('ray'); p.target.disabled = disabled; assert.equal(calls.length, n); s.remove(); s = create({ kit: scoped, menu }, { model, actions }); const unrevealed = find(targetNames[0]); unrevealed.show = unrevealed.want = 1; unrevealed.target.onSelect('ray'); assert.equal(calls.length, n, 'Trusted gesture cannot invoke an unrevealed body'); s.reveal({ delay: 0 }); }
                  const blank = model.view === 'input' ? { ...model, title: null, subtitle: null, choices: [], account: null } : model.view === 'vr' ? { ...model, title: null, subtitle: null, entry: null } : { ...model, title: null, subtitle: null, camera: { ...model.camera, label: null, guidance: null, status: null, frame: null, framing: null, action: null } }; stage(blank); for (const p of s.parts) copy(p, null); stage(model); const base = { ...model, title: 'HOSTSETUPTITLE'.repeat(18), subtitle: 'HOSTSUBTITLE'.repeat(18) }; long = freezeHome(model.view === 'input' ? { ...base, choices: model.choices.map(choice => ({ ...choice, label: 'HOSTINPUTLABEL'.repeat(18), detail: 'Host supplied input detail '.repeat(32) })), account: { ...model.account, label: 'HOSTACCOUNT'.repeat(20) } } : model.view === 'vr' ? { ...base, entry: { ...model.entry, label: 'HOSTENTRYLABEL'.repeat(18), detail: 'Host supplied entry detail '.repeat(32) } } : { ...base, camera: { ...model.camera, label: 'HOSTCAMERALABEL'.repeat(20), guidance: 'HOSTGUIDANCE'.repeat(32), status: 'HOSTSTATUS'.repeat(20), action: model.camera.action ? { ...model.camera.action, label: 'HOSTCAMERAACTION'.repeat(16) } : null } });
                }
                stage(long); live = long; if (kind.startsWith('setup-')) setupFontsF2(long); if (kind === 'dashboard') { for (const key of ['child', 'perms', 'data']) { dashboardPanel = key; if (profile === 'mobile') select(s.parts.find(p => p.switcherTab === key)); if (key === 'child') { copy(find('child-title'), long.child.title); copy(find('child-profile'), long.child.name + long.child.accountLabel + long.child.country); copy(find('child-consent'), long.child.consent.label + long.child.consent.value + long.child.consentNote); copy(find('child-friends'), long.child.friendsLabel + long.child.friendsNames.join('')); copy(find('child-friends-note'), long.child.friendsNote); } else if (key === 'perms') { copy(find('perms-title'), long.features.title + long.features.subtitle); copy(find('u13-perms-status'), long.features.status.text); for (const [i, row] of long.features.permissions.entries()) copy(find(`u13-perm-${row.id}`), row.title + ['On', 'Off', '—'][i] + row.detail); copy(copyPart('u13-kai-link'), long.features.portal.label); copy(find('portal-status'), long.features.portal.status.text); } else { copy(find('data-title'), long.data.title); for (const row of long.data.rows) copy(find(`data-${row.id}`), row.label + row.value); for (const [field, name] of [['download', 'u13-download'], ['deleteAccount', 'u13-delete'], ['withdrawConsent', 'u13-withdraw']]) copy(copyPart(name), long.data[field].label); copy(find('download-status'), long.data.download.status.text); } walk(key === 'child' ? [] : key === 'perms' ? ['u13-kai-link'] : ['u13-download', 'u13-delete', 'u13-withdraw']); } } else if (kind === 'camera-controls') { copy(find('camera-menu-controls-heading'), long.title + long.subtitle); for (const [i, row] of long.options.entries()) { copy(copyPart(targetNames[i]), row.label + row.description); assert.ok(find(targetNames[i]).h >= Math.max(m.TARGET_MIN, m.TARGET_HAND)); } copy(find('camera-menu-controls-error'), long.error); const p = seek(targetNames[0]), down = arrow('down'); assert.ok(down && !down.disabled); const n = calls.length; select(down); for (const q of [p, ...targetNames.map(find)]) if (q.target) select(q); assert.equal(calls.length, n, 'Camera choice targets are inert during native paging motion'); settle(); walk(targetNames); const hiddenCount = calls.length; for (const q of targetNames.map(find).filter(p => p.hidden || p.disabled)) select(q); assert.equal(calls.length, hiddenCount, 'Actual off-page Camera Controls stay inert at rest'); for (const [i, row] of long.options.entries()) native(seek(targetNames[i]), 'setCameraControls', row.id); } else if (kind.startsWith('family-') || kind.startsWith('setup-') || kind === 'music') { if (kind.startsWith('family-')) { copy(find('family-heading'), long.title + long.subtitle); if (long.view === 'list') { for (const row of long.rows) copy(copyPart(`u13-family-child-${row.id}`), row.name + row.meta); copy(find('u13-family-note'), long.note); } else { copy(find('u13-confirm-body'), long.paragraphs.map(p => p.text).join('')); copy(copyPart('u13-confirm-cancel'), long.cancel.label); copy(copyPart('u13-confirm-yes'), long.confirm.label); } } else if (kind === 'music') { copy(find('rights-title'), long.title); copy(find('rights-subtitle'), long.subtitle); copy(copyPart('rights-checkbox'), long.statement + long.guidance); } else { copy(find('setup-header'), long.title + long.subtitle); if (long.view === 'input') { for (const choice of long.choices) copy(copyPart(`setup-${choice.id}`), choice.label + choice.detail); copy(copyPart('setup-account'), long.account.label); } else if (long.view === 'vr') copy(copyPart('enter-vr'), long.entry.label + long.entry.detail); else if (long.camera.state === 'framing') { copy(find('setup-camera-guidance'), long.camera.guidance); copy(find('setup-camera-status'), long.camera.status); } else { copy(find('camera-preview'), long.camera.label + long.camera.guidance); copy(find('body-calibration-status'), long.camera.status); copy(copyPart('setup-camera-action'), long.camera.action.label); } } if (targetNames.length) { const p = seek(targetNames[0]); if (arrow('down') && !arrow('down').disabled) { const n = calls.length; select(arrow('down')); select(p); assert.equal(calls.length, n, 'Native motion fences domain intents'); settle(); } } walk(targetNames); } else { if (kind === 'approved') { copy(find('parent-approved-header'), long.title + long.subtitle); copy(find('u13-approved-features'), long.paragraphs.map(p => p.text).join('')); } else for (const row of long.rows) { const p = copyPart(`u13-child-${row.id}`); const text = paint(p).text.map(t => t.value).filter(value => value !== '—').join(''); assert.equal(compact(text), compact(row.title + row.detail + (row.managed === true ? row.managedLabel : ''))); } walk(kind === 'child' ? long.rows.slice(0, 2).map(p => `u13-child-${p.id}`) : []); } identical(long);
                const retained = s.parts.slice(), targets = retained.map(p => p.target), positions = retained.map(p => [p.x, p.y, p.disabled, p.hidden]), ticks = updates.size, add = scoped.add, reveal = scoped.reveal; for (const failure of ['allocation', 'reveal']) { let allocated = [], count = 0; scoped.add = spec => { if (failure === 'allocation' && ++count === 3) throw new Error('Family allocation sentinel'); const p = add(spec); allocated.push(p); return p; }; scoped.reveal = failure === 'reveal' ? () => { throw new Error('Family reveal sentinel'); } : reveal; try { assert.throws(() => s.update(model), /Family (allocation|reveal) sentinel/); } finally { scoped.add = add; scoped.reveal = reveal; } assert.ok(retained.every((p, i) => s.parts[i] === p && p.alive && !p.removing && p.target === targets[i] && p.x === positions[i][0] && p.y === positions[i][1] && p.disabled === positions[i][2] && p.hidden === positions[i][3]), `${kind}/${profile}: rollback retains native body/targets/scroll`); assert.ok(allocated.every(p => !p.alive || p.removing)); const n = calls.length; for (const p of allocated.filter(p => p.target)) select(p); settle(); assert.equal(calls.length, n); assert.equal(updates.size, ticks); identical(long); }
                stage(model); live = model; const final = s.parts.slice(), n = calls.length; s.remove(); s.remove(); const start = uploads.length; for (const p of final.filter(p => p.target)) select(p); s.update(long); settle(); assert.equal(calls.length, n); assert.equal(uploads.length, start); assert.equal(updates.size, baseline); assert.equal(settling.size, 0); assert.equal(animations.size, 0); assert.ok(chrome.alive && !chrome.removing && chrome.target === chromeTarget && !chrome.disabled && !chrome.target.disabled); select(chrome); assert.equal(hostSelections, 1); assert.equal(calls.length, n); const missing = create({ kit: scoped, menu }, kind === 'approved' ? { model } : { model, actions: {} }); if (kind.startsWith('setup-') || kind === 'music' || kind === 'camera-controls') { const targets = missing.parts.filter(p => p.target && !/-(up|down)$/.test(p.name)); assert.deepEqual(targets.map(p => p.name).sort(), targetNames.slice().sort()); for (const p of targets) { assert.ok(p.disabled && p.target.disabled, 'Offered native target remains present but inert without its callback'); select(p); } assert.equal(calls.length, n); const old = missing.parts.slice(), nativeTargets = old.map(p => p.target); missing.update(kind === 'camera-controls' ? { ...model, enabled: false } : { ...model, busy: true }); assert.ok(old.every((p, i) => missing.parts[i] === p && p.target === nativeTargets[i])); } else assert.ok(missing.parts.filter(p => p.target).every(p => p.switcherTab || /-(up|down)$/.test(p.name)), 'Missing callback has no fake selectable child/portal/data action'); missing.remove(); missing.remove(); assert.equal(updates.size, baseline);
              }
              assert.equal(new Set(menu.hands.targets.map(t => t.name)).size, menu.hands.targets.length); assert.ok(chrome.alive && !chrome.removing && !chrome.target.disabled);
            } catch (error) { console.error('Parent/family first-failure native state', JSON.stringify({ kind, profile, model, lastSuppliedModel, now, window: [width, height], centre: c, timers: [settling.size, animations.size], parts: s?.parts.map(p => ({ name: p.name, rect: [p.x - p.w / 2, p.y - p.h / 2, p.x + p.w / 2, p.y + p.h / 2], alive: p.alive, removing: p.removing, hidden: p.hidden, disabled: p.disabled, fade: p.fade, show: p.show, want: p.want, target: p.target ? { name: p.target.name, disabled: p.target.disabled } : null, viewports: p.scrollViewports })) })); throw error; } finally { scoped.dispose(); }
            assert.ok(menu.hands.targets.length === 1 && menu.hands.targets[0] === hostTarget); assert.equal(updates.size, 0);
          }
        }
        globalThis.innerWidth = 1600; globalThis.innerHeight = 1000;
        for (const [create, model, email] of [[createParentEmailScreen, emailModel, true], [createParentConsentStatusScreen, statusModel, false], [createParentApprovedScreen, { ...approvedModel, celebrate: true }, false], [createChildOptionsScreen, childModel, false], [createParentDashboardScreen, dashboardModel, false], [createFamilyScreen, familyList, false], [createFamilyScreen, familyConfirm, false], [createSetupScreen, setupInput, false], [createSetupScreen, setupPermission, false], [createSetupScreen, setupBlocked, false], [createSetupScreen, setupFraming, false], [createSetupScreen, setupVr, false], [createMusicRightsScreen, musicModel, false], [createCameraMenuControlsScreen, cameraControlsModel, false]]) { menu.xr.active = false; const scoped = api.createKit(menu, pc); let cleanup = 0, requests = 0; try { const actions = { requestEmail(value, part, input) { assert.equal(value, model.email); assert.equal(part.name, 'u13-email-field'); assert.equal(input, 'ray'); requests++; return () => cleanup++; } }, s = create({ kit: scoped, menu }, create === createParentApprovedScreen ? { model } : { model, actions }); s.reveal({ delay: 0 }); if (create === createParentApprovedScreen) { assert.equal(settling.size, 1); now += 450; for (const [id, entry] of [...settling]) if (entry.at <= now) { settling.delete(id); entry.fn(); } now += 800; for (const fn of [...animations.values()]) fn(); assert.equal(s.parts.find(p => p.name === 'ob-ready-celebrate').burst, 1); assert.equal(animations.size, 0); } const old = s.parts.slice(), reveal = scoped.reveal, remove = scoped.remove; if (email) { const field = old.find(p => p.name === 'u13-email-field'); field.show = field.want = 1; field.target.onSelect('ray'); assert.equal(requests, 1); } let staged = false; scoped.reveal = (parts, options) => { assert.ok(old.every(p => p.alive && !p.removing)); staged = true; return reveal(parts, options); }; scoped.remove = p => { if (old.includes(p)) assert.ok(staged); return remove(p); }; try { menu.xr.active = true; s.update(email ? { ...model, typing: true } : model); } finally { scoped.reveal = reveal; scoped.remove = remove; } assert.ok(staged && old.every(p => p.removing || !p.alive) && s.parts.every(p => !old.includes(p))); assert.equal(cleanup, 0, 'Host entry cleanup survives actual unpinned profile/body replacement'); if (create === createParentApprovedScreen) { assert.equal(settling.size, 0); assert.equal(animations.size, 0); const burst = s.parts.find(p => p.name === 'ob-ready-celebrate'); assert.equal(burst.burst, 0); assert.equal(burst.celebratedAt, undefined, 'Retained true request/profile replacement never replays'); } if (email) { assert.ok(!s.parts.some(p => ['u13-parent-info', 'u13-privacy', 'u13-guest', 'u13-email-status'].includes(p.name))); const count = requests, field = old.find(p => p.name === 'u13-email-field'); field.target.onSelect('ray'); assert.equal(requests, count); } s.remove(); s.remove(); assert.equal(cleanup, email ? 1 : 0); } finally { scoped.dispose(); } assert.ok(menu.hands.targets.length === 1 && menu.hands.targets[0] === hostTarget); assert.equal(updates.size, 0); }
      } finally { settling.clear(); animations.clear(); globalThis.setTimeout = saved.timeout; globalThis.clearTimeout = saved.clearTimeout; globalThis.setInterval = saved.interval; globalThis.clearInterval = saved.clearInterval; globalThis.performance = saved.performance; menu.xr.active = saved.xr; globalThis.innerWidth = saved.width; globalThis.innerHeight = saved.height; }
    }
    console.log('ParentEmail/ConsentStatus/ParentApproved/ChildOptions/ParentDashboard/Family/Setup/MusicRights/CameraMenuControls public native supplied copy/strict synchronous intents/source roles/borrowed images/independent contain feed/actual-XR entry/450ms settling/800ms visual burst/whole-copy paging/retained-paint/staged rollback/epoch-safe cleanup checks passed (source-only).');
    const { createSmsScreen } = await import('@aerobeat/web-ui/screens');
    for (const profile of ['desktop', 'mobile', 'vr']) {
      const kit = api.createKit(menu, pc, { profile }), calls = [];
      try {
        const actions = Object.fromEntries(['cancel', 'key', 'toggle', 'terms', 'privacy', 'submit', 'change', 'stop'].map(id => [id, (...args) => calls.push([id, ...args])]));
        const model = { step: 'consent', available: false, saving: true, consentText: '', canSubmit: false };
        const sms = createSmsScreen({ kit, menu }, { model, actions });
        const get = name => sms.parts.find(p => p.name === `sms-${name}`);
        const press = (name, ...intent) => {
          const p = get(name); p.show = p.want = 1; assert.ok(!p.target.disabled); p.target.onSelect('ray'); assert.deepEqual(calls.pop(), intent);
        };
        sms.reveal({ delay: 0 });
        assert.equal(get('panel').w, kit.layout.homeCentre.w);
        press('cancel', 'cancel'); assert.ok(!get('send'));
        const ready = { ...model, available: true, saving: false, consentText: 'Host consent text', tz: 'America/New_York' };
        sms.update(ready); assert.ok(get('send').target.disabled);
        press('consent', 'toggle'); press('terms', 'terms'); press('privacy', 'privacy');
        for (const key of [...'1234567890', 'Clear', 'Backspace']) press(`key-${key.toLowerCase()}`, 'key', key);
        sms.update({ ...ready, canSubmit: true }); press('send', 'submit');
        sms.update({ ...ready, step: 'code', available: false, canSubmit: true });
        press('change-phone', 'change'); press('confirm', 'submit');
        sms.update({ ...ready, step: 'enabled' }); press('stop', 'stop');
        sms.remove();
      } finally { kit.dispose(); }
    }
    // Signed phone subviews: exercise actual viewport selection, not a forced mobile profile.
    {
      const saved = { innerWidth, innerHeight, window: globalThis.window }, xr = menu.xr.active;
      globalThis.window = new EventTarget(); menu.xr.active = false;
      try {
        for (const [w, h] of [[412, 810], [320, 568], [810, 412], [568, 320]]) {
          globalThis.innerWidth = w; globalThis.innerHeight = h;
          const kit = api.createKit(menu, pc), calls = [];
          const actions = Object.fromEntries(['cancel', 'key', 'toggle', 'terms', 'privacy', 'submit', 'change', 'stop', 'selectPreference', 'back', 'openDownload', 'reviewDeletion', 'confirmDeletion', 'done'].map(id => [id, () => calls.push(id)]));
          function check(create, states, panelName) {
            const screen = create({ kit, menu }, { model: states[0], actions });
            screen.reveal({ delay: 0 });
            try {
              for (const state of states) {
                screen.update(state);
                const alias = p => p.controlId ? `account-${p.controlId}` : p.preferenceId ? `privacy-${p.preferenceId}` : null;
                for (const p of screen.parts) if (alias(p)) p.name = alias(p);
                for (const [width, height] of [[w, h], [h, w], [w, h]]) {
                  globalThis.innerWidth = width; globalThis.innerHeight = height;
                  window.dispatchEvent(new Event('resize'));
                  const L = kit.layout, parts = screen.parts, panel = parts.find(p => p.name === panelName);
                  assert.ok(panel && !panel.hidden && Math.abs(panel.y - panel.h / 2 - L.homeCentre.top) < .01, `${panelName} header ${width}x${height}`);
                  assert.equal(panel.y + panel.h / 2, L.bottom - L.inset);
                  assert.ok(!parts.some(p => /-(up|down)$/.test(p.name)));
                  for (const p of parts) p.show = p.want;
                  const region = api.getScrollRegions(menu).find(r => parts.includes(r.owner) && r.axis === 'y');
                  const targets = parts.filter(p => p.target), reached = new Set();
                  for (const p of targets) if (alias(p)) assert.equal(p.name, alias(p), 'Host target alias survives resize');
                  const fixed = targets.filter(p => !p.scrollViewports);
                  for (const p of fixed) {
                    if (region) assert.ok(p.y - p.h / 2 >= region.viewports[0].y + region.viewports[0].h - .01, p.name);
                    for (const q of fixed) if (q !== p) assert.ok(Math.abs(p.x - q.x) >= (p.w + q.w) / 2 || Math.abs(p.y - q.y) >= (p.h + q.h) / 2, `${p.name} overlaps ${q.name}`);
                  }
                  const drag = (dy, t) => region?.beginDrag(t) && region.dragBy(dy, t + 20) && region.endDrag(t + 160);
                  drag(-10000, 0);
                  for (let i = 1; i <= 60; i++) {
                    for (const p of targets) {
                      assert.ok(p.x - p.w / 2 >= panel.x - panel.w / 2 - .01 && p.x + p.w / 2 <= panel.x + panel.w / 2 + .01 && p.h >= kit.metrics.TARGET_MIN, p.name);
                      const v = p.scrollViewports?.[0], top = v?.y ?? L.homeCentre.top, end = v ? v.y + v.h : L.bottom - L.inset;
                      if (!p.hidden && p.y - p.h / 2 >= top - .01 && p.y + p.h / 2 <= end + .01) reached.add(p);
                      else assert.ok(p.target.disabled && v, `${p.name} clipped`);
                      if (p.target.disabled) { const n = calls.length; p.target.onSelect('pointer'); assert.equal(calls.length, n); }
                    }
                    if (reached.size === targets.length || !drag(50, i * 200)) break;
                  }
                  assert.deepEqual(targets.filter(p => !reached.has(p)).map(p => p.name), []);
                  if (state.view) {
                    assert.equal(targets.some(p => p.name === 'account-delete-now'), state.view === 'delete-confirm');
                    for (const p of targets) assert.ok(!p.scrollViewports && p.w === panel.w - 48);
                    if (state.disabled) assert.ok(targets.every(p => p.target.disabled));
                    assert.ok(drag(10000, 15000));
                    const status = parts.find(p => p.name === 'data-status'), v = status.scrollViewports[0];
                    assert.ok(!status.hidden && status.y + status.h / 2 <= v.y + v.h + .01);
                  }
                  if (state.step === 'code' || state.step === 'consent' && state.available) {
                    assert.equal(targets.filter(p => p.name.startsWith('sms-key-')).length, 12);
                    if (!state.canSubmit) assert.ok(targets.find(p => p.name === 'sms-send').target.disabled);
                  }
                }
              }
            } finally { screen.remove(); }
          }
          try {
            const control = (id, label) => ({ id, label, available: true });
            const rights = { view: 'download', title: 'Account data', explanation: [{ id: 'details', text: 'Your account and workout history. '.repeat(40) }], status: { id: 'data-status', text: 'Try again', tone: 'error' }, done: control('data-done', 'Done') };
            const confirm = { ...rights, view: 'delete-confirm', confirm: control('delete-now', 'Delete account'), done: control('keep', 'Keep account') };
            check(createDataScreen, [rights, { ...rights, downloadAgain: control('again', 'Download again') }, { ...rights, view: 'delete-review', review: control('review', 'Review deletion') }, confirm, { ...confirm, disabled: true }, rights], 'multiplayer-panel');
            const prefs = { title: 'Privacy', message: 'Device preferences. '.repeat(40), showBack: false, preferences: ['capture', 'region', 'leaderboard'].map(id => ({ ...control(id, id), on: true, sub: 'Device setting' })) };
            check(createDevicePrivacyScreen, [prefs, { ...prefs, busy: true }, ...[null, false].map(on => ({ ...prefs, preferences: prefs.preferences.map(p => ({ ...p, on, restricted: on === false, available: false })) }))], 'device-privacy-panel');
            const consent = { step: 'consent', available: true, saving: false, consentText: 'Consent to text alerts. '.repeat(8), tz: 'America/New_York', phone: '5550100', canSubmit: false };
            const code = { ...consent, step: 'code', sent: true, code: '123456', canSubmit: true };
            check(createSmsScreen, [{ ...consent, saving: true, available: false, consentText: '' }, { ...consent, available: false }, consent, { ...consent, checked: true, canSubmit: true }, code, { ...code, sent: false, error: 'Try again' }, { ...code, step: 'enabled', maskedPhone: '***0100' }], 'sms-panel');
          } finally { kit.dispose(); }
        }
      } finally { Object.assign(globalThis, saved); menu.xr.active = xr; }
    }
    // on5/lij use the existing real kit/canvas fixture; host services remain synthetic.
    {
      const previousPerformance = globalThis.performance; let now = 1000; globalThis.performance = { now: () => now };
      try {
        for (const profile of ['desktop', 'mobile', 'vr']) {
          const pageKit = api.createKit(menu, pc, { profile });
          try {
            const chrome = pageKit.add({ kind: 'plate', name: 'host-safety-data-chrome', x: 800, y: 40, w: 75, h: 75, keep: true, noMat: true, onSelect() {} }); api.hoverTip(pageKit, chrome, 'Host chrome'); const baseline = updates.size, before = new Set(updates), calls = [];
            const find = (s, name) => { const p = s.parts.find(p => p.name === name); assert.ok(p, `${profile}: ${name}`); return p; };
            const select = (p, input = 'ray') => { assert.ok(p.target); p.show = p.want = 1; p.target.onSelect(input); };
            const settle = () => { for (let i = 0; i < 8; i++) { now += 50; for (const fn of updates) if (!before.has(fn)) fn(); } };
            const complete = p => !p.scrollViewports || p.scrollViewports.some(v => p.x - p.w / 2 >= v.x - .01 && p.x + p.w / 2 <= v.x + v.w + .01 && p.y - p.h / 2 >= v.y - .01 && p.y + p.h / 2 <= v.y + v.h + .01);
            const controlBounds = s => { for (const p of s.parts) assert.ok(painted(p).text.every(t => t.size >= pageKit.metrics.TEXT_MIN), `${profile}/${p.name}: live text role floor`); for (const p of s.parts.filter(p => p.target)) { assert.ok(p.w >= pageKit.metrics.TARGET_MIN && p.h >= pageKit.metrics.TARGET_MIN, `${profile}/${p.name}: full native target`); const t = painted(p).text; assert.ok(t.every(t => t.size >= pageKit.metrics.TEXT_MIN && t.x - t.width / 2 >= -.5 && t.x + t.width / 2 <= p.w + .5 && t.y - t.size * .72 >= -.5 && t.y + t.size * .2 <= p.h + .5), `${profile}/${p.name}: actual synthetic caption bounds/floor`); } };
            const safeActions = Object.fromEntries(['chooseAthlete', 'setMuted', 'requestBlock', 'requestReport', 'chooseReason', 'cancel', 'confirmBlock', 'sendReport'].map(key => [key, (...args) => calls.push([key, ...args])]));
            const safeModel = freezeHome({ view: 'manage', title: 'Safety', athletes: ['host:athlete-A', 'host:athlete-B', 'host:athlete-C'].map((id, i) => ({ id, label: `Athlete ${i + 1}`, enabled: true })), selected: { id: 'host:athlete-A', label: 'Athlete 1', muted: false, blocked: false, status: 'Host status' }, reasons: [], reasonId: null, operation: null, history: [{ text: 'Host help', role: 'small', tone: 'muted' }], confirmation: [{ text: 'Host confirmation', role: 'body' }], controls: Object.fromEntries(['mute', 'block', 'report', 'cancel', 'confirm'].map(key => [key, { label: { mute: 'Mute', block: 'Block', report: 'Report', cancel: 'Cancel', confirm: 'Confirm' }[key], enabled: true }])) });
            const safety = createSafetyScreen({ kit: pageKit, menu }, { model: safeModel, actions: safeActions });
            assert.equal(find(safety, 'safety-panel').w, pageKit.layout.homeCentre.w); controlBounds(safety);
            let uploaded = uploads.length; safety.update(safeModel); assert.equal(uploads.length, uploaded); const safeParts = safety.parts.slice(), safeTargets = safeParts.map(p => p.target);
            for (let i = 0; i < 3; i++) { const p = find(safety, `safety-athlete-${i}`); select(p); assert.deepEqual(calls.at(-1), ['chooseAthlete', safeModel.athletes[i].id, p, 'ray']); }
            for (const [key, action, args] of [['mute', 'setMuted', ['host:athlete-A', true]], ['block', 'requestBlock', ['host:athlete-A', 'block']], ['report', 'requestReport', ['host:athlete-A']]]) { const p = find(safety, `safety-${key}`); select(p); assert.deepEqual(calls.at(-1), [action, ...args, p, 'ray']); }
            assert.equal(uploads.length, uploaded, 'Safety requests never optimistically repaint facts or advance a view'); assert.equal(safeModel.selected.muted, false); assert.equal(safeModel.selected.blocked, false); assert.ok(safety.parts.includes(safeParts[0]));
            const publishedSafe = { ...safeModel, selected: { ...safeModel.selected, muted: true, blocked: true }, controls: { ...safeModel.controls, mute: { label: 'Unmute', enabled: true }, block: { label: 'Unblock', enabled: true } } }; uploaded = uploads.length; safety.update(publishedSafe); assert.equal(uploads.length - uploaded, 2, 'Only the two changed Safety control bindings repaint'); assert.equal(find(safety, 'safety-mute').label, 'Unmute'); assert.equal(find(safety, 'safety-block').label, 'Unblock'); safeParts.forEach((p, i) => { assert.equal(safety.parts[i], p); assert.equal(p.target, safeTargets[i]); });
            for (const [key, action, arg] of [['mute', 'setMuted', false], ['block', 'requestBlock', 'unblock']]) { const p = find(safety, `safety-${key}`); select(p, 'pointer'); assert.deepEqual(calls.at(-1), [action, 'host:athlete-A', arg, p, 'pointer']); }
            for (const patch of [{ busy: true }, { disabled: true }, { selected: { ...safeModel.selected, muted: null, blocked: null } }, { controls: {} }]) {
              safety.update({ ...safeModel, ...patch }); const n = calls.length;
              for (const key of patch.selected ? ['mute', 'block'] : ['mute', 'block', 'report']) { const p = find(safety, `safety-${key}`); assert.ok(p.disabled && p.target.disabled); select(p); } assert.equal(calls.length, n);
            }
            safety.update({ ...safeModel, athletes: safeModel.athletes.map(row => ({ ...row, enabled: undefined })) }); for (let i = 0; i < 3; i++) assert.ok(find(safety, `safety-athlete-${i}`).disabled);
            safety.update({ ...safeModel, selected: null, athletes: [], history: [], emptyMessage: undefined }); assert.ok(!safety.parts.some(p => p.target)); assert.ok(!safety.parts.some(p => p.name === 'safety-status' || p.name === 'safety-empty'));
            const report = { ...safeModel, view: 'report', title: 'Report athlete', athletes: [], reasons: Array.from({ length: 12 }, (_, i) => ({ id: `host:reason/${i}`, label: `Reason ${i}`, enabled: i !== 4 })) }; safety.update(report);
            // Safety's report view installs an unrevealed owner; present its current body before native paging.
            safety.reveal({ delay: 0 }); for (const part of safety.parts) part.show = part.want;
            controlBounds(safety); const reasons = safety.parts.filter(p => p.safetyId), down = find(safety, 'safety-list-down'), reached = new Set(); let moves = 0;
            for (const arrow of [find(safety, 'safety-list-up'), down]) { const v = reasons[0].scrollViewports[0]; assert.ok(arrow.y - arrow.h / 2 >= v.y + v.h + pageKit.metrics.TARGET_GAP - .01 && arrow.y + arrow.h / 2 <= pageKit.layout.centre.bottom - 24 + .01); }
            while (true) {
              for (const p of reasons) { const n = calls.length; if (!complete(p)) { assert.ok(p.hidden || p.disabled); select(p); assert.equal(calls.length, n); } else { reached.add(p.safetyId); select(p); const row = report.reasons.find(r => r.id === p.safetyId); if (row.enabled) assert.deepEqual(calls.at(-1), ['chooseReason', report.selected.id, row.id, p, 'ray']); else assert.equal(calls.length, n); } }
              if (down.disabled) break; assert.ok(moves++ < 15); select(down); const n = calls.length; for (const p of reasons) { assert.ok(p.disabled); select(p); } assert.equal(calls.length, n); settle();
            }
            assert.equal(reached.size, report.reasons.length); uploaded = uploads.length; safety.update(report); assert.equal(uploads.length, uploaded, 'Identical clipped Safety update uploads nothing');
            for (const operation of ['block', 'unblock', 'report']) {
              const confirmation = { ...safeModel, view: 'confirm', operation, reasonId: 'host:reason/arbitrary' }; safety.update(confirmation); assert.equal(find(safety, 'safety-panel').w, pageKit.layout.homeCentre.w); controlBounds(safety);
              const yes = find(safety, 'safety-confirm-yes'), cancel = find(safety, 'safety-confirm-cancel'); for (const p of [yes, cancel]) assert.equal(p.y + p.h / 2, pageKit.layout.centre.bottom - 24); assert.ok(cancel.x + cancel.w / 2 + pageKit.metrics.TARGET_GAP <= yes.x - yes.w / 2 + .01);
              select(yes); assert.deepEqual(calls.at(-1), [operation === 'report' ? 'sendReport' : 'confirmBlock', safeModel.selected.id, operation === 'report' ? confirmation.reasonId : operation, yes, 'ray']); select(cancel); assert.deepEqual(calls.at(-1), ['cancel', safeModel.selected.id, cancel, 'ray']);
              uploaded = uploads.length; safety.update(confirmation); assert.equal(uploads.length, uploaded); const retained = safety.parts.slice(); select(yes); assert.ok(safety.parts.every((p, i) => p === retained[i]));
              safety.update({ ...confirmation, reasonId: null, operation: operation === 'report' ? operation : null }); const n = calls.length; assert.ok(yes.disabled); select(yes); assert.equal(calls.length, n);
            }
            safety.update({ ...safeModel, view: 'confirm', selected: null, operation: 'block' }); const noSelection = find(safety, 'safety-confirm-yes'); assert.ok(noSelection.disabled); const cancel = find(safety, 'safety-confirm-cancel'); select(cancel); assert.deepEqual(calls.at(-1), ['cancel', null, cancel, 'ray']);
            safety.remove(); safety.remove(); assert.equal(updates.size, baseline); assert.ok(chrome.alive && !chrome.removing);
            const dataActions = Object.fromEntries(['openLegal', 'openPolicy', 'openSharing', 'openDownload', 'openDeletion', 'reviewDeletion', 'confirmDeletion', 'done'].map(key => [key, (...args) => calls.push([key, ...args])]));
            const moreModel = freezeHome({ view: 'more', title: 'More', legalTitle: 'Legal', personalTitle: 'Your data', legal: [{ id: 'host:legal/duplicate', kind: 'legal', label: 'Terms', available: true }, { id: 'host:legal/duplicate', kind: 'legal', label: 'Licences', available: true }, { id: 'host:policy', kind: 'policy', label: 'Privacy policy', available: true }], personal: [{ id: 'host:sharing', kind: 'sharing', label: 'Sharing', available: true }, { id: 'host:download', kind: 'download', label: 'Download data', available: true }, { id: 'host:delete', kind: 'deletion', label: 'Delete account', available: true }], note: null });
            const data = createDataScreen({ kit: pageKit, menu }, { model: moreModel, actions: dataActions });
            // More's initial owner is unrevealed; native paging operates on the presented current body.
            data.reveal({ delay: 0 }); for (const part of data.parts) part.show = part.want;
            assert.equal(find(data, 'multiplayer-panel').w, pageKit.layout.homeCentre.w); controlBounds(data);
            const entries = data.parts.filter(p => p.controlId), duplicate = entries.filter(p => p.controlId === 'host:legal/duplicate'); assert.equal(duplicate.length, 2); assert.notEqual(duplicate[0].target.name, duplicate[1].target.name);
            const personal = ['delete', 'download', 'sharing'].map(id => find(data, `host:${id}`));
            const legal = [duplicate[0], find(data, 'host:policy'), duplicate[1]];
            const ordered = parts => parts.every((part, i) => !i || parts[i - 1].y < part.y);
            if (profile === 'mobile') {
              assert.ok(ordered([personal[0], personal[1], legal[0], legal[1], personal[2], legal[2]]), 'Narrow More combines both lists alphabetically');
            } else {
              assert.ok(legal.every(p => p.x < pageKit.layout.centre.x) && personal.every(p => p.x > pageKit.layout.centre.x));
              assert.ok(ordered(legal) && ordered(personal), 'More sorts each column alphabetically');
            }
            const seen = new Set(); let moreMoves = 0; const kinds = { legal: 'openLegal', policy: 'openPolicy', sharing: 'openSharing', download: 'openDownload', deletion: 'openDeletion' };
            while (true) {
              for (const p of entries) { const n = calls.length; select(p); if (complete(p)) { seen.add(p); const row = [...moreModel.legal, ...moreModel.personal].find(row => row.id === p.controlId); assert.deepEqual(calls.at(-1), [kinds[row.kind], row.id, p, 'ray']); } else { assert.ok(p.hidden || p.disabled); assert.equal(calls.length, n); } }
              const down = data.parts.find(p => p.name === 'data-list-down'); if (!down || down.disabled) break; assert.ok(moreMoves++ < 10); select(down); const n = calls.length; for (const p of entries) { assert.ok(p.disabled); select(p); } assert.equal(calls.length, n); settle();
            }
            assert.equal(seen.size, 6, 'All supplied entry kinds and both duplicate legal IDs are actionable only in view'); uploaded = uploads.length; data.update(moreModel); assert.equal(uploads.length, uploaded, 'Identical clipped More publication uploads nothing');
            const retainedMore = data.parts.slice(), retainedTargets = retainedMore.map(p => p.target); data.update({ ...moreModel, title: 'Data' }); retainedMore.forEach((p, i) => { assert.equal(data.parts[i], p); assert.equal(p.target, retainedTargets[i]); });
            for (const available of [false, undefined, null]) { data.update({ ...moreModel, legal: moreModel.legal.map(row => ({ ...row, available })), personal: moreModel.personal.map(row => ({ ...row, available })) }); const n = calls.length; for (const p of entries) { assert.ok(p.disabled); select(p); } assert.equal(calls.length, n); }
            for (const patch of [{ disabled: true }, { personal: moreModel.personal.map(row => ({ ...row, disabled: true })), legal: moreModel.legal.map(row => ({ ...row, disabled: true })) }]) { data.update({ ...moreModel, ...patch }); const n = calls.length; for (const p of entries) { assert.ok(p.disabled); select(p); } assert.equal(calls.length, n); }
            const rightsModel = freezeHome({ view: 'download', title: 'Account data', explanation: [{ id: 'host:explanation', text: 'Host explanation only.' }], status: { id: 'host:status', text: 'Waiting host', tone: 'muted' }, review: null, confirm: null, done: { id: 'host:done', label: 'Done', available: true } });
            for (const view of ['download', 'delete-review', 'delete-confirm']) {
              const rights = { ...rightsModel, view, review: view === 'delete-review' ? { id: 'host:review', label: 'Review deletion', available: true } : null, confirm: view === 'delete-confirm' ? { id: 'host:confirm', label: 'Delete account', available: true } : null }; data.update(rights); controlBounds(data); assert.equal(find(data, 'multiplayer-panel').w, pageKit.layout.homeCentre.w);
              const done = find(data, 'host:done'); assert.equal(done.y + done.h / 2, pageKit.layout.centre.bottom - 24); select(done, 'pointer'); assert.deepEqual(calls.at(-1), ['done', 'host:done', done, 'pointer']);
              if (view !== 'download') { const control = find(data, view === 'delete-review' ? 'host:review' : 'host:confirm'); assert.equal(control.w, Math.min(480, find(data, 'multiplayer-panel').w - 48)); assert.ok(complete(control)); uploaded = uploads.length; select(control); assert.deepEqual(calls.at(-1), [view === 'delete-review' ? 'reviewDeletion' : 'confirmDeletion', control.controlId, control, 'ray']); assert.equal(uploads.length, uploaded, 'Data action never advances review/confirmation/outcome locally'); }
              const retained = data.parts.slice(), targets = retained.map(p => p.target), redraws = new Map(); retained.forEach(p => { const draw = p.redraw; p.redraw = (...args) => { redraws.set(p, (redraws.get(p) ?? 0) + 1); return draw(...args); }; }); uploaded = uploads.length; data.update(rights); assert.equal(uploads.length, uploaded); assert.equal(redraws.size, 0);
              data.update({ ...rights, status: { ...rights.status, text: 'Updated host' } }); retained.forEach((p, i) => { assert.equal(data.parts[i], p); assert.equal(p.target, targets[i]); }); assert.equal(redraws.size, 1); assert.equal(redraws.get(find(data, 'host:status')), 1); assert.ok(painted(find(data, 'host:status')).text.some(t => t.value === 'Updated host'));
            }
            data.update({ ...rightsModel, explanation: [], status: null, review: null, confirm: null, done: null }); assert.ok(!data.parts.some(p => p.target || p.name === 'account-rights-explanation' || p.name === 'host:status'), 'Omitted controls/copy create no invented outcome or replacement action');
            const policy = { view: 'policy', title: 'Privacy policy', paragraphs: [], fullPolicy: { id: 'host:full-policy', label: 'Full policy', available: true }, done: { id: 'host:policy-done', label: 'Done', available: true } }; data.update(policy); controlBounds(data);
            assert.equal(find(data, 'multiplayer-panel').w, pageKit.layout.homeCentre.w); for (const [id, action] of [['host:full-policy', 'openPolicy'], ['host:policy-done', 'done']]) { const p = find(data, id); select(p); assert.deepEqual(calls.at(-1), [action, id, p, 'ray']); assert.equal(p.y + p.h / 2, pageKit.layout.centre.bottom - 24); }
            // A single long paragraph must have intermediate scroll stops, not only row boundaries.
            for (const paragraphs of [[{ id: 'host:long-paragraph', text: 'Supplied policy words only. '.repeat(120) }], Array.from({ length: 20 }, (_, i) => ({ id: `host:paragraph-${i}`, text: `Host paragraph ${i} with supplied policy words.` }))]) {
              // Long-prose publication reveals a fresh SHOW0 owner; settle its current visibility before native input.
              data.update({ ...policy, paragraphs }); for (const part of data.parts) part.show = part.want; const down = find(data, 'privacy-policy-list-down'), up = find(data, 'privacy-policy-list-up'), textParts = data.parts.filter(p => paragraphs.some(row => row.id === p.name)), viewport = textParts[0].scrollViewports[0]; let rewind = 0; while (!up.disabled) { assert.ok(rewind++ < 100); select(up); settle(); } const y0 = textParts[0].y; let steps = 0;
              for (const arrow of [up, down]) assert.ok(arrow.y - arrow.h / 2 >= viewport.y + viewport.h + pageKit.metrics.TARGET_GAP - .01 && arrow.y + arrow.h / 2 + pageKit.metrics.TARGET_GAP <= find(data, 'host:policy-done').y - find(data, 'host:policy-done').h / 2 + .01);
              while (!down.disabled) { assert.ok(steps++ < 100); select(down); settle(); } assert.ok(steps > 1); assert.ok(textParts[0].y < y0); const last = textParts.at(-1); assert.ok(last.y + last.h / 2 <= viewport.y + viewport.h + .01, 'Final native stop reveals the complete last paragraph edge'); assert.ok(up.disabled === false);
              uploaded = uploads.length; data.update({ ...policy, paragraphs }); assert.equal(uploads.length, uploaded, 'Identical clipped prose publication retains textures');
            }
            // More's two long columns also keep every off-list/moving native control guarded.
            const large = { ...moreModel, legal: Array.from({ length: 16 }, (_, i) => ({ id: `host:large-legal-${i}`, kind: 'legal', label: `Legal ${i}`, available: true })), personal: Array.from({ length: 12 }, (_, i) => ({ id: `host:large-personal-${i}`, kind: 'download', label: `Data ${i}`, available: true })) }; data.update(large);
            // New long-column geometry stages another owner; current visibility must settle before either pager.
            for (const part of data.parts) part.show = part.want;
            const controls = data.parts.filter(p => p.controlId), downArrows = data.parts.filter(p => /-down$/.test(p.name)); const visited = new Set();
            for (const down of downArrows) { const up = find(data, down.name.replace(/-down$/, '-up')); let rewind = 0; while (!up.disabled) { assert.ok(rewind++ < 40); select(up); settle(); } let steps = 0; while (true) { for (const p of controls) if (complete(p)) visited.add(p.controlId); else { const n = calls.length; select(p); assert.equal(calls.length, n); } if (down.disabled) break; assert.ok(steps++ < 40); select(down); const n = calls.length; for (const p of controls) if (p.disabled) select(p); assert.equal(calls.length, n); settle(); } }
            assert.equal(visited.size, 28); uploaded = uploads.length; data.update(large); assert.equal(uploads.length, uploaded);
            data.remove(); data.remove(); assert.equal(updates.size, baseline); assert.ok(chrome.alive && !chrome.removing);
            for (const [label, create, model, replacement, actions] of [['Safety', createSafetyScreen, safeModel, { ...safeModel, view: 'report', reasons: report.reasons }, safeActions], ['Data', createDataScreen, moreModel, rightsModel, dataActions]]) {
              const s = create({ kit: pageKit, menu }, { model, actions }); s.reveal({ delay: 0 }); const old = s.parts.slice(), oldTicks = updates.size, add = pageKit.add, reveal = pageKit.reveal; let count = 0, allocated = [];
              pageKit.add = spec => { if (++count === 4) throw new Error(`${label} allocation sentinel`); const p = add(spec); allocated.push(p); return p; };
              try { assert.throws(() => s.update(replacement), new RegExp(`${label} allocation sentinel`)); } finally { pageKit.add = add; }
              old.forEach((p, i) => { assert.equal(s.parts[i], p); assert.ok(p.alive && !p.removing); }); assert.ok(allocated.length && allocated.every(p => !p.alive || p.removing)); assert.equal(updates.size, oldTicks);
              allocated = []; pageKit.add = spec => { const p = add(spec); allocated.push(p); return p; }; pageKit.reveal = () => { throw new Error(`${label} reveal sentinel`); };
              try { assert.throws(() => s.update(replacement), new RegExp(`${label} reveal sentinel`)); } finally { pageKit.add = add; pageKit.reveal = reveal; }
              old.forEach((p, i) => { assert.equal(s.parts[i], p); assert.ok(p.alive && !p.removing); }); assert.ok(allocated.length && allocated.every(p => !p.alive || p.removing)); assert.equal(updates.size, oldTicks);
              let staged = false, retired = 0; const remove = pageKit.remove; pageKit.reveal = (parts, options) => { assert.ok(old.every(p => p.alive && !p.removing)); staged = true; return reveal(parts, options); }; pageKit.remove = p => { if (old.includes(p)) { assert.ok(staged); retired++; } return remove(p); };
              try { s.update(replacement); } finally { pageKit.reveal = reveal; pageKit.remove = remove; } assert.ok(staged); assert.equal(retired, old.length);
              const candidate = create({ kit: pageKit, menu }, { model, actions: {} }); candidate.reveal({ delay: 0 }); controlBounds(candidate); for (const p of candidate.parts.filter(p => p.target && !/-up$|-down$/.test(p.name))) { assert.ok(p.disabled && p.target.disabled); const n = calls.length; select(p); assert.equal(calls.length, n); }
              assert.equal(new Set(menu.hands.targets.map(t => t.name)).size, menu.hands.targets.length); s.remove(); s.remove(); const n = calls.length; for (const p of old.filter(p => p.target)) select(p); assert.equal(calls.length, n); assert.ok(candidate.parts.every(p => p.alive && !p.removing)); candidate.remove(); candidate.remove(); assert.equal(updates.size, baseline); assert.ok(chrome.alive && !chrome.removing);
            }
            // Missing rights/policy/confirmation callbacks are independent of supplied readiness.
            for (const [create, model] of [[createSafetyScreen, { ...safeModel, view: 'confirm', operation: 'report', reasonId: 'host:reason' }], [createDataScreen, { ...rightsModel, view: 'delete-confirm', confirm: { id: 'host:missing-confirm', label: 'Confirm deletion', available: true } }], [createDataScreen, { ...policy, fullPolicy: { ...policy.fullPolicy, available: undefined }, done: { ...policy.done, disabled: true } }]]) {
              const s = create({ kit: pageKit, menu }, { model, actions: {} }); for (const p of s.parts.filter(p => p.target && !/-up$|-down$/.test(p.name))) { assert.ok(p.disabled && p.target.disabled); const n = calls.length; select(p); assert.equal(calls.length, n); } s.remove(); assert.equal(updates.size, baseline);
            }
            assert.ok(menu.hands.targets.includes(hostTarget) && menu.hands.targets.includes(chrome.target)); assert.ok(menu.hands.targets.every(t => t === hostTarget || t === chrome.target || t.disabled), 'Retiring native targets remain gated until kit fade/dispose destroys them');
          } finally { pageKit.dispose(); }
          assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
        }
      } finally { globalThis.performance = previousPerformance; }
    }
    console.log('Safety/Data public native views/host-facts/guarded intents/overflow/retained-paint/staged-rollback/scoped-lifetime checks passed (source-only).');
    // Preview37 song-row audio/history: public presenter, actual native parts and existing recorder.
    {
      const saved = { performance: globalThis.performance, xr: menu.xr.active, width: globalThis.innerWidth, height: globalThis.innerHeight }; let now = 1000;
      globalThis.performance = { now: () => now };
      try { for (const [profile, width, height] of [['desktop', 1600, 1000], ['mobile', 390, 844], ['vr', 1280, 800]]) {
        globalThis.innerWidth = width; globalThis.innerHeight = height; menu.xr.active = profile === 'vr';
        const scoped = api.createKit(menu, pc, { profile });
        const chrome = scoped.add({ kind: 'plate', name: 'audio37-host-chrome', x: 800, y: 40, w: 100, h: 75, keep: true, noMat: true }); api.hoverTip(scoped, chrome, 'Host');
        const before = new Set(updates), baseline = updates.size, calls = [];
        const source = { kind: 'provider', label: 'Host source', mapper: 'Host mapper', logo: null };
        const records = [{ ...previewModel.playlist.songs[0], id: 'audio37:first', title: 'First song', artist: 'Host artist', length: '0:30', source, audioPreview: null, playedBefore: null },
          { ...previewModel.playlist.songs[0], id: 'audio37:long', title: 'Long unbroken ' + 'SongTitle'.repeat(9), artist: 'Full supplied artist credits', length: '1:23', source: { ...source, mapper: 'Complete supplied mapper attribution' }, audioPreview: null, playedBefore: null }];
        const base = freezeHome({ ...previewModel, initialPanel: 'playlist', modifiers: [], theme: null, playlist: { ...previewModel.playlist, completed: null, songs: records } });
        const actions = { setSongPreview: (...args) => calls.push(args) }; let screen, facts = base;
        const get = name => { const p = screen.parts.find(p => p.name === name); assert.ok(p, `${profile}: ${name}`); return p; };
        const rowName = id => `preview-song-${id}`, audioName = id => `preview-song-row-preview-${id}`;
        const rowCopy = id => screen.parts.find(p => p.name === `${rowName(id)}-copy`) ?? get(rowName(id));
        const show = () => { for (const p of screen.parts) p.show = p.want = 1; };
        const tap = p => { assert.ok(p.target); p.show = p.want = 1; p.target.onSelect('ray'); };
        const advance = () => { now += 50; for (const fn of updates) if (!before.has(fn)) fn(.05); };
        const settle = () => { for (let i = 0; i < 10; i++) advance(); show(); };
        const editorBounds = () => {
          const frame = get('preview-song-editor');
          return { x: frame.x - frame.w / 2, y: frame.y - frame.h / 2, w: frame.w, h: frame.h };
        };
        const whole = (p, v = p.scrollViewports[0]) => !p.hidden && p.x - p.w / 2 >= v.x - .01 && p.x + p.w / 2 <= v.x + v.w + .01 && p.y - p.h / 2 >= v.y - .01 && p.y + p.h / 2 <= v.y + v.h + .01;
        const editorPreview = () => {
          if (profile !== 'mobile') return seek('preview-song-preview', 'preview-editor');
          const bounds = editorBounds();
          assert.ok(!screen.parts.some(p => p.name === 'preview-song-reset'), 'Fixed mobile editor has no retired Reset action');
          for (const key of ['cover', 'editor-header', 'preview', 'share', 'report', 'play', 'skip', 'difficulty', 'close']) {
            const part = get(`preview-song-${key}`);
            assert.ok(!part.scrollViewports && whole(part, bounds), `Fixed mobile editor shows ${key} in bounds`);
          }
          const description = screen.parts.find(p => p.name === 'preview-song-description');
          const packed = [get('preview-song-cover'), get('preview-song-preview'), ...(description ? [description] : []), get('preview-song-play'), get('preview-song-difficulty')];
          assert.ok(Math.abs(packed[0].y - packed[0].h / 2 - bounds.y - 24) < .001, 'Compact phone content starts at the original top inset');
          for (let i = 1; i < packed.length; i++) assert.ok(Math.abs(packed[i].y - packed[i].h / 2 - (packed[i - 1].y + packed[i - 1].h / 2) - scoped.metrics.TARGET_GAP) < .001, `Compact phone section ${packed[i].name} keeps the native gap, not distributed spare height`);
          const last = packed.at(-1), close = get('preview-song-close');
          assert.ok(close.y - close.h / 2 - (last.y + last.h / 2) > scoped.metrics.TARGET_GAP, 'Compact phone spare height remains below the final option');
          assert.ok(Math.abs(close.y + close.h / 2 - (bounds.y + bounds.h - 24)) < .001, 'Close retains its original fixed footer position');
          for (const direction of ['up', 'down']) {
            const arrow = get(`preview-editor-${direction}`);
            assert.ok(arrow.disabled && whole(arrow, bounds), `Fixed editor ${direction} is visible and inactive`);
          }
          return get('preview-song-preview');
        };
        const reset = list => { let steps = 0, up; while ((up = screen.parts.find(p => p.name === `${list}-up`)) && !up.disabled) { assert.ok(steps++ < 100); tap(up); settle(); } };
        const seek = (name, list = 'preview-songs') => { reset(list); const p = get(name); let steps = 0; while (!whole(p)) { const down = get(`${list}-down`); assert.ok(!down.disabled && steps++ < 100, `${profile}: reach native ${name}`); tap(down); settle(); } return p; };
        const pose = p => painted(p).shapes;
        const playInk = p => pose(p).some(s => s.op === 'fill' && s.path.length === 3 && s.path[0].kind === 'move' && s.path[1].kind === 'line' && s.path[2].kind === 'line');
        const history = (p, value) => { const shape = painted(p).shapes, circle = shape.filter(s => s.op === 'stroke' && s.path.length === 1 && s.path[0].kind === 'arc' && s.path[0].r === 11), check = shape.filter(s => s.op === 'stroke' && s.path.length === 3 && s.path[0].kind === 'move' && s.path[1].kind === 'line' && s.path[2].kind === 'line'); assert.equal(circle.length, typeof value === 'boolean' ? 1 : 0, 'Unknown history never borrows playlist/audio completion'); assert.equal(check.length, value === true ? 1 : 0); if (circle.length) assert.equal(circle[0].color, value ? api.palette.highlight : api.palette.mutedText); };
        const publish = next => { facts = freezeHome(next); screen.update(facts); show(); };
        const editorOpen = () => screen.parts.some(p => p.name === 'preview-song-editor');
        const closeEditor = () => { if (editorOpen()) { tap(get('preview-song-close')); settle(); } };
        const stage = next => {
          const old = screen.parts.slice(), oldRows = old.filter(p => p.name.startsWith('preview-song-row-preview-') || records.some(r => p.name === rowName(r.id))), reveal = scoped.reveal, remove = scoped.remove; let revealed = false, retired = 0;
          scoped.reveal = (parts, options) => { assert.ok(old.every(p => p.alive && !p.removing)); revealed = true; return reveal(parts, options); };
          scoped.remove = p => { if (old.includes(p)) { assert.ok(revealed); retired++; } return remove(p); };
          try { publish(next); } finally { scoped.reveal = reveal; scoped.remove = remove; }
          assert.ok(revealed && retired > 0 && oldRows.every(p => !screen.parts.includes(p)), 'Audio topology stages new native playlist before old retirement');
          const n = calls.length, start = uploads.length; for (const p of oldRows) tap(p); assert.equal(calls.length, n); assert.equal(uploads.length, start); assert.equal(editorOpen(), false, 'Stale row/edit/audio targets cannot act after replacement');
        };
        try {
          screen = createPreviewScreen({ kit: scoped, menu }, { model: base, actions }); screen.reveal({ delay: 0 }); show();
          assert.ok(!screen.parts.some(p => p.name.startsWith('preview-song-row-preview-'))); assert.equal(get(rowName(records[0].id)).w, get('preview-playlist').w - 48, 'Absent audio retains original full-width edit geometry');
          const withAudio = freezeHome({ ...base, playlist: { ...base.playlist, songs: records.map(r => ({ ...r, audioPreview: { playing: false, enabled: true } })) } }); stage(withAudio);
          let button = seek(audioName(records[0].id)), edit = get(rowName(records[0].id)), m = scoped.metrics;
          assert.notEqual(button.target, edit.target); assert.ok(button.w >= m.TARGET_MIN && button.h >= m.TARGET_MIN && edit.w >= m.TARGET_MIN && edit.h >= m.TARGET_MIN);
          assert.ok(Math.abs(button.x - button.w / 2 - (edit.x + edit.w / 2) - m.TARGET_GAP) < .001, 'Distinct row audio/edit targets retain the exact native gap');
          assert.equal(button.label, 'Preview'); assert.equal(playInk(button), true); const playPose = pose(button), start = uploads.length, count = calls.length, snapshot = JSON.stringify(facts);
          tap(button); assert.equal(calls.length, count + 1); assert.ok(calls.at(-1).length === 4 && calls.at(-1).every((v, i) => v === [records[0].id, true, button, 'ray'][i]));
          assert.equal(editorOpen(), false, 'Audio hit never also opens the editor'); assert.equal(uploads.length, start, 'Row audio request never optimistically redraws'); assert.equal(JSON.stringify(facts), snapshot); assert.deepEqual(pose(button), playPose); history(rowCopy(records[0].id), null);
          const editTexture = rowCopy(records[0].id).tex, audioTexture = button.tex;
          publish({ ...facts, playlist: { ...facts.playlist, songs: facts.playlist.songs.map((r, i) => i ? r : { ...r, audioPreview: { playing: true, enabled: true } }) } });
          assert.equal(get(audioName(records[0].id)), button); assert.notEqual(button.tex, audioTexture); assert.equal(rowCopy(records[0].id).tex, editTexture, 'Acknowledged playback does not invent history/metadata'); assert.notDeepEqual(pose(button), playPose, 'Stop art follows host acknowledgement'); assert.equal(playInk(button), false);
          const stopStart = uploads.length, stopCount = calls.length; tap(button); assert.equal(calls.length, stopCount + 1); assert.ok(calls.at(-1).every((v, i) => v === [records[0].id, false, button, 'ray'][i])); assert.equal(uploads.length, stopStart);
          tap(seek(rowName(records[0].id))); assert.equal(editorOpen(), true); const editorAudio = editorPreview(); assert.equal(playInk(editorAudio), false, 'Editor reflects the same acknowledged stop fact');
          const editorStart = uploads.length, editorCount = calls.length; tap(editorAudio); assert.equal(calls.length, editorCount + 1); assert.ok(calls.at(-1).every((v, i) => v === [records[0].id, false, editorAudio, 'ray'][i])); assert.equal(uploads.length, editorStart);
          if (profile === 'mobile') {
            for (const description of ['Host short description.', 'Find a steady rhythm through the opening phrases, then follow the melody into longer sequences. Leave room for each movement.']) {
              publish({ ...facts, playlist: { ...facts.playlist, songs: facts.playlist.songs.map((r, i) => i ? r : { ...r, description }) } });
              editorPreview();
            }
          }
          publish({ ...facts, playlist: { ...facts.playlist, songs: facts.playlist.songs.map(r => ({ ...r, audioPreview: { playing: false, enabled: true } })) } }); closeEditor();
          for (const [playedBefore, completed] of [[true, false], [false, true], [null, true], [null, null]]) {
            // Native Close restores mobile Settings; history comparisons explicitly re-enter Playlist.
            if (profile === 'mobile') { tap(get('preview-tab-playlist')); settle(); }
            const old = screen.parts.slice(), targets = old.map(p => p.target), sameLayout = typeof facts.playlist.completed === typeof completed;
            publish({ ...facts, playlist: { ...facts.playlist, completed, songs: facts.playlist.songs.map((r, i) => i ? r : { ...r, playedBefore }) } });
            if (sameLayout) assert.ok(old.every((p, i) => screen.parts[i] === p && p.target === targets[i]));
            seek(rowName(records[0].id)); history(rowCopy(records[0].id), playedBefore); history(get('preview-cover'), null);
            assert.equal(Boolean(get('preview-cover').target), false, 'Playlist completion belongs to Scoreboard, not cover hover');
            tap(get(rowName(records[0].id))); reset('preview-editor'); history(get('preview-song-cover'), playedBefore); closeEditor();
          }
          if (profile === 'mobile') { tap(get('preview-tab-playlist')); settle(); }
          button = seek(audioName(records[0].id));
          for (const reason of ['missing-callback', 'disabled-audio', 'unknown-playing', 'busy']) {
            const callback = actions.setSongPreview; if (reason === 'missing-callback') actions.setSongPreview = undefined;
            const prior = facts, guarded = { ...prior, busy: reason === 'busy', playlist: { ...prior.playlist, songs: prior.playlist.songs.map((r, i) => i ? r : { ...r, audioPreview: { playing: reason === 'unknown-playing' ? null : false, enabled: reason !== 'disabled-audio' } }) } };
            publish(guarded); assert.equal(get(audioName(records[0].id)), button);
            if (reason === 'disabled-audio') { assert.ok(!button.disabled && !button.target.disabled); assert.equal(button.selectionDisabled, true, 'Known unavailable Preview retains hover but blocks native activation'); }
            else assert.ok(button.disabled && button.target.disabled);
            const n = calls.length, start = uploads.length, flash = button.flash, scale = { ...button.inner.scale };
            for (const input of ['click', 'ray', 'dwell']) button.target.onSelect(input);
            assert.equal(calls.length, n); assert.equal(uploads.length, start); assert.equal(editorOpen(), false);
            assert.equal(button.flash, flash); assert.deepEqual({ ...button.inner.scale }, scale, 'Unavailable Preview rejects before native selection feedback');
            actions.setSongPreview = callback; publish(prior); assert.ok(!button.disabled && !button.target.disabled);
          }
          // The same host reason reaches both retained native audio targets; this is
          // source-level target hover input, not a rendered physical-ray proof.
          {
            const prior = facts;
            const audioFacts = audioPreview => ({ ...prior, playlist: { ...prior.playlist, songs: prior.playlist.songs.map((r, i) => i ? r : { ...r, audioPreview }) } });
            const hoverCopy = (p, expected) => {
              const fixed = profile === 'mobile' && p.name === 'preview-song-preview';
              assert.ok(whole(p, fixed ? editorBounds() : undefined) && !p.target.disabled);
              for (const target of menu.hands.targets) target.hover = false;
              p.target.hover = p.target.live = true; api.updateV2Common(scoped, .1);
              const tip = [...scoped.items].find(q => q.name === 'v2-tooltip' && q.alive && !q.removing);
              assert.ok(tip && !tip.hidden);
              const lines = painted(tip).text.map(t => t.value);
              assert.equal(lines.join(' '), expected);
              p.target.hover = false; api.updateV2Common(scoped, .1);
              return lines;
            };
            const row = seek(rowName(records[0].id));
            hoverCopy(row, 'Click to change');
            for (const settingsLimited of [true, false]) {
              publish({ ...prior, playlist: { ...prior.playlist, songs: prior.playlist.songs.map((r, i) => i ? r : { ...r, playedBefore: true, settingsLimited }) } });
              const normal = 'Played before · Click to change';
              const lines = hoverCopy(row, settingsLimited ? `${normal} Short song - some settings disabled.` : normal);
              if (settingsLimited) assert.ok(lines.some(line => line.startsWith('Short song')), 'Short song notice starts on a new line');
            }
            publish(prior);
            for (const editor of [false, true]) {
              publish(audioFacts({ playing: false, enabled: true }));
              if (editor) { tap(seek(rowName(records[0].id))); assert.equal(editorOpen(), true); }
              const p = editor ? editorPreview() : seek(audioName(records[0].id));
              const target = p.target;
              for (const [reason, playing, expected] of [['Preview unavailable', false, 'Preview unavailable'], ['Updated host reason', false, 'Updated host reason'], [null, false, 'Preview'], ['  ', true, 'Stop Preview']]) {
                publish(audioFacts({ playing, enabled: false, reason }));
                assert.equal(get(p.name), p); assert.equal(p.target, target); assert.equal(p.selectionDisabled, true);
                hoverCopy(p, expected);
                const n = calls.length, flash = p.flash, scale = { ...p.inner.scale };
                for (const input of ['click', 'ray', 'dwell']) p.target.onSelect(input);
                assert.equal(calls.length, n); assert.equal(p.flash, flash); assert.deepEqual({ ...p.inner.scale }, scale);
                assert.equal(editorOpen(), editor);
              }
              publish(audioFacts({ playing: false, enabled: true, reason: 'Stale unavailable reason' }));
              assert.equal(p.selectionDisabled, false); hoverCopy(p, 'Preview');
              const n = calls.length; tap(p); assert.equal(calls.length, n + 1, 'Host re-enabling retains original Preview intent');
              if (editor) closeEditor();
              if (profile === 'mobile') { tap(get('preview-tab-playlist')); settle(); }
            }
            publish(prior);
          }
          // The original two rows fit mobile; only the motion phase needs extra host rows to require native overflow.
          publish({ ...facts, playlist: { ...facts.playlist, songs: [...facts.playlist.songs, ...Array.from({ length: 8 }, (_, i) => ({ ...facts.playlist.songs[0], id: `audio37:motion/${i}` }))] } });
          const down = get('preview-songs-down'); assert.ok(!down.disabled); const movingCount = calls.length; tap(down);
          for (const p of screen.parts.filter(p => p.name.startsWith('preview-song-row-preview-'))) { assert.ok(p.disabled && p.target.disabled, 'Actual native scroll motion immediately mutes audio targets'); tap(p); } assert.equal(calls.length, movingCount); advance();
          for (const p of screen.parts.filter(p => p.name.startsWith('preview-song-row-preview-') && !whole(p))) { assert.ok(p.disabled && p.target.disabled, 'Partial/hidden native audio target stays ineligible'); tap(p); } assert.equal(calls.length, movingCount); settle();
          reset('preview-songs'); const copy = rowCopy(records[1].id), seen = new Map(), viewport = copy.scrollViewports[0]; let steps = 0;
          while (true) {
            for (const t of painted(copy).text) { assert.ok(t.size >= m.TEXT_MIN && t.x >= -.01 && t.x + t.width <= copy.w + .01); const y = copy.y - copy.h / 2 + t.y; if (y - t.size * .95 >= viewport.y - .01 && y + t.size * .32 <= viewport.y + viewport.h + .01) seen.set(t.y, t.value); }
            const next = get('preview-songs-down'); if (next.disabled) break; assert.ok(steps++ < 100, 'Bounded full supplied song metadata remains reachable'); tap(next); settle();
          }
          const compact = value => value.replace(/\s+/g, ''), actual = [...seen].sort((a, b) => a[0] - b[0]).map(([, value]) => value).join(''), record = facts.playlist.songs[1];
          assert.equal(compact(actual), compact(record.title + record.artist + ' ● ' + record.length + record.source.mapper + (record.source.kind !== 'aerobeat' && record.source.mapper ? record.source.label : '') + (record.settings && (record.settings.difficulty !== facts.settings.difficulty || record.settings.charts !== facts.settings.charts) ? ['Auto', 'Easy', 'Medium', 'Hard', 'Expert', 'Expert+'][record.settings.difficulty === 'auto' ? 0 : record.settings.difficulty] + '•' + (record.settings.charts === 'beatsaver' ? 'BeatSaver' : 'AeroBeat') : '')), 'Full title/artist/length/mapper (and cd1v7 provider + own-level lines) survives reserved audio width and native scrolling');
          const retained = screen.parts.slice(), targets = retained.map(p => p.target), idle = uploads.length; screen.update(freezeHome({ ...facts, playlist: { ...facts.playlist, songs: facts.playlist.songs.map(r => ({ ...r })) } })); assert.equal(uploads.length, idle);
          for (let i = 0; i < 10; i++) advance();
          assert.equal(uploads.length, idle, 'Settled mode signs do not repaint during idle frames');
          show(); assert.ok(retained.every((p, i) => screen.parts[i] === p && p.target === targets[i]));
          const add = scoped.add, reveal = scoped.reveal, old = screen.parts.slice(), ticks = updates.size;
          for (const failure of ['allocation', 'reveal']) {
            let at = 0, allocated = []; scoped.add = spec => { if (failure === 'allocation' && ++at === 4) throw new Error('Audio row allocation sentinel'); const p = add(spec); allocated.push(p); return p; };
            scoped.reveal = failure === 'reveal' ? () => { throw new Error('Audio row reveal sentinel'); } : reveal;
            try { assert.throws(() => screen.update(base), /Audio row (allocation|reveal) sentinel/); } finally { scoped.add = add; scoped.reveal = reveal; }
            assert.ok(old.every((p, i) => screen.parts[i] === p && p.alive && !p.removing)); assert.ok(allocated.every(p => !p.alive || p.removing)); assert.equal(updates.size, ticks);
          }
          stage(base); assert.ok(!screen.parts.some(p => p.name.startsWith('preview-song-row-preview-'))); stage(withAudio);
          const final = screen.parts.filter(p => p.target && (p.name.startsWith('preview-song-row-preview-') || records.some(r => p.name === rowName(r.id)))), n = calls.length;
          screen.remove(); screen.remove(); for (const p of final) tap(p); screen.update(base); settle(); assert.equal(calls.length, n); assert.equal(updates.size, baseline);
        } finally { screen?.remove(); scoped.dispose(); }
        assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
      } } finally { globalThis.performance = saved.performance; menu.xr.active = saved.xr; globalThis.innerWidth = saved.width; globalThis.innerHeight = saved.height; }
      console.log('Preview37 song audio/history: 3 profiles, distinct native row/editor targets, acknowledged-only playback/history, unknown/busy/partial guards, full metadata and staged rollback/cleanup passed (source-only).');
    }
    // Info37 extends this same public kit/native fixture, not another renderer.
    {
      const { createInfoScreen } = await import('../src/screens/menu/index.js');
      const savedPerformance = globalThis.performance; let now = 1000;
      globalThis.performance = { now: () => now };
      try { for (const profile of ['desktop', 'mobile', 'vr']) {
        const infoKit = api.createKit(menu, pc, { profile }), baseTicks = updates.size, before = new Set(updates), calls = [];
        const sourceUrl = 'https://example.invalid/synthetic-license-source/' + 'unbroken-source-segment'.repeat(14) + '/FINAL-URL';
        const short = freezeHome({ notices: [{ id: 'host:notice', name: 'Supplied library', license: 'Supplied license identifier', copyright: 'Supplied copyright', body: 'Short supplied notice.', sourceUrl }] });
        // Synthetic GPL-sized payload, not authored legal text or real host data.
        const legalLines = Array.from({ length: 350 }, (_, i) => `NOTICE-LINE-${String(i).padStart(3, '0')} ${'synthetic full-length supplied text '.repeat(3)}`);
        const large = freezeHome({ ...short, title: 'Third-party notices', notices: [{ ...short.notices[0], body: legalLines.join('\n') }] });
        const stepLimit = legalLines.length * 2 + 50; // Chunk + overlapping-page stops grow with this full-copy payload.
        const actions = { back: (...args) => calls.push(['back', ...args]), openSource: (...args) => calls.push(['source', ...args]) };
        let screen;
        const find = name => { const p = screen.parts.find(p => p.name === name); assert.ok(p, `${profile}: ${name}`); return p; };
        const show = () => { for (const p of screen.parts) p.show = p.want = 1; };
        const tap = (p, input = 'ray') => { p.show = p.want = 1; p.target.onSelect(input); };
        const settle = () => { for (let i = 0; i < 10; i++) { now += 50; for (const fn of updates) if (!before.has(fn)) fn(.05); } };
        try {
          screen = createInfoScreen({ kit: infoKit, menu }, { model: short, actions }); screen.reveal({ delay: 0 }); show();
          const shortCopy = find('info-copy'), dimensions = [shortCopy.w, shortCopy.h], count = screen.parts.length;
          assert.equal(screen.parts.filter(p => p.name === 'info-copy').length, 1);
          assert.ok(painted(shortCopy).text.some(t => t.value === 'Info'));
          let start = uploads.length; const retained = screen.parts.slice(); screen.update(short); assert.equal(uploads.length, start); assert.ok(retained.every((p, i) => screen.parts[i] === p));
          screen.update(large); show(); const copy = find('info-copy');
          assert.deepEqual([copy.w, copy.h], dimensions, 'GPL-sized data does not enlarge the one text viewport');
          assert.ok(screen.parts.length <= count + 2 && screen.parts.filter(p => !/^info-(up|down)$/.test(p.name)).length === retained.filter(p => !/^info-(up|down)$/.test(p.name)).length, 'Body length adds at most paging arrows, never text textures');
          assert.equal(screen.parts.filter(p => p.name === 'info-copy').length, 1);
          assert.ok(!screen.parts.some(p => /info-\d+-(body|name|license|copyright|url)-\d+/.test(p.name)));
          const button = find('info-0-source'), seen = new Set(), visible = new Set(); let steps = 0;
          const collect = () => {
            for (const t of painted(copy).text) {
              assert.ok(t.size >= infoKit.metrics.BODY && t.x >= -.01 && t.x + t.width <= copy.w + .01, `${profile}: native full notice text bounds/floor`);
              assert.ok(t.y - t.size * .95 >= -.01 && t.y + t.size * .32 <= copy.h + .01, 'No chopped boundary line');
              visible.add(t.value); const match = t.value.match(/NOTICE-LINE-(\d{3})/); if (match) seen.add(Number(match[1]));
            }
          };
          while (true) {
            collect(); const n = calls.length; tap(button, 'pointer');
            if (!button.hidden && !button.disabled) assert.deepEqual(calls.at(-1), ['source', short.notices[0].id, sourceUrl, button, 'pointer']);
            else assert.equal(calls.length, n, 'Clipped native URL target cannot fire');
            const down = find('info-down'); if (down.disabled) break;
            assert.ok(steps++ < stepLimit, `Info ${profile} paging: seen=${seen.size}/${legalLines.length}; viewport=${copy.w}x${copy.h}; down hidden=${down.hidden} disabled=${down.disabled} selectionDisabled=${down.selectionDisabled} removing=${down.removing}`); tap(down); const movingCalls = calls.length; tap(button); assert.equal(calls.length, movingCalls, 'Moving URL target is muted'); settle();
          }
          assert.equal(seen.size, legalLines.length, 'Every full-body line marker is reachable at a settled native stop');
          assert.ok([...visible].some(line => line.includes('FINAL-URL')), 'Unbroken source URL end remains reachable');
          assert.ok(calls.some(row => row[0] === 'source'));
          tap(find('info-back'), 'pointer'); assert.deepEqual(calls.at(-1), ['back', find('info-back'), 'pointer']);
          start = uploads.length; screen.update(large); settle(); assert.equal(uploads.length, start, 'Identical settled GPL snapshot/offset uploads zero');
          const old = screen.parts.slice(), oldTicks = updates.size, add = infoKit.add, reveal = infoKit.reveal;
          for (const failure of ['allocation', 'reveal']) {
            let allocated = [], at = 0;
            infoKit.add = spec => { if (failure === 'allocation' && ++at === 3) throw new Error('Info allocation sentinel'); const p = add(spec); allocated.push(p); return p; };
            infoKit.reveal = failure === 'reveal' ? () => { throw new Error('Info reveal sentinel'); } : reveal;
            try { assert.throws(() => screen.update(short), /Info (allocation|reveal) sentinel/); }
            finally { infoKit.add = add; infoKit.reveal = reveal; }
            assert.ok(old.every((p, i) => screen.parts[i] === p && p.alive && !p.removing)); assert.equal(updates.size, oldTicks); assert.ok(allocated.every(p => !p.alive || p.removing));
          }
          const finalCalls = calls.length; screen.remove(); screen.remove(); for (const p of old.filter(p => p.target)) tap(p); screen.update(short); settle(); assert.equal(calls.length, finalCalls); assert.equal(updates.size, baseTicks);
          screen = createInfoScreen({ kit: infoKit, menu }, { model: large }); screen.reveal({ delay: 0 }); show();
          assert.ok(!screen.parts.some(p => p.name === 'info-back' || /-source$/.test(p.name)));
          const text = new Set(); steps = 0; while (true) { painted(find('info-copy')).text.forEach(t => text.add(t.value)); const down = find('info-down'); if (down.disabled) break; assert.ok(steps++ < stepLimit); tap(down); settle(); }
          assert.ok([...text].some(line => line.includes('FINAL-URL')), 'URL readable without source callback');
          screen.remove(); assert.equal(updates.size, baseTicks);
        } finally { screen?.remove(); infoKit.dispose(); }
        assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
      } } finally { globalThis.performance = savedPerformance; }
    }
    console.log('Info37: 3 profiles, synthetic full-GPL body/URL, bounded viewport, complete paging, guarded intents, retention/rollback/cleanup passed (source-only).');
    // Optional host outcome copy37: the public Birthday/Theme presenters and existing native fixture.
    {
      const saved = { performance: globalThis.performance, xr: menu.xr.active, width: globalThis.innerWidth, height: globalThis.innerHeight }; let now = 1000;
      globalThis.performance = { now: () => now };
      let statusPages = 0;
      try { for (const [profile, width, height] of [['desktop', 1600, 1000], ['mobile', 390, 844], ['vr', 1280, 800]]) {
        globalThis.innerWidth = width; globalThis.innerHeight = height; menu.xr.active = profile === 'vr';
        for (const kind of ['birthday-signup', 'birthday-edit', 'theme-list', 'theme-preview']) {
          const birthday = kind.startsWith('birthday'), preview = kind === 'theme-preview', scoped = api.createKit(menu, pc, { profile }), baseTicks = updates.size, before = new Set(updates), calls = [];
          const base = freezeHome(birthday ? { ...birthdayModel, mode: kind === 'birthday-edit' ? 'edit' : 'signup' } : {
            themes: Array.from({ length: 4 }, (_, i) => ({ id: `status-theme:${i}`, label: `Host theme ${i}`, decodedCover: null, selected: i === 0, current: i === 3, disabled: false })),
            disabled: false, switchDisabled: false, switchLocked: false, showBack: true, backDisabled: false });
          const actions = Object.fromEntries((birthday ? ['adjustMonth', 'adjustYear', 'adjustDay', 'editSave', 'back'] : ['selectTheme', 'switchTheme', 'back']).map(key => [key, (...args) => calls.push([key, ...args])]));
          const create = birthday ? createBirthdayScreen : createThemeScreen; let screen;
          const get = name => { const p = screen.parts.find(p => p.name === name); assert.ok(p, `${kind}/${profile}: ${name}`); return p; };
          const show = () => { for (const p of screen.parts) p.show = p.want = 1; };
          const tap = p => { assert.ok(p.target); p.show = p.want = 1; p.target.onSelect('ray'); };
          const settle = () => { for (let i = 0; i < 10; i++) { now += 50; for (const fn of updates) if (!before.has(fn)) fn(.05); } };
          const ids = birthday ? ['birthday-status'] : profile === 'mobile' ? [preview ? 'theme-preview-status' : 'theme-list-status'] : ['theme-list-status', 'theme-preview-status'];
          const geometry = () => screen.parts.map(p => [p.name, p.x, p.y, p.w, p.h, p.depth]);
          const identical = facts => { const old = screen.parts.slice(), targets = old.map(p => p.target), start = uploads.length; screen.update(freezeHome({ ...facts })); settle(); assert.equal(uploads.length, start, `${kind}/${profile}: unchanged status snapshot/offset uploads ZERO`); assert.ok(old.every((p, i) => screen.parts[i] === p && p.target === targets[i])); };
          const staged = facts => {
            const old = screen.parts.slice(), reveal = scoped.reveal, remove = scoped.remove; let ready = false, retired = 0;
            scoped.reveal = (parts, options) => { assert.ok(old.every(p => p.alive && !p.removing)); ready = true; return reveal(parts, options); };
            scoped.remove = p => { if (old.includes(p)) { assert.ok(ready, 'Host-copy candidate revealed before old retirement'); retired++; } return remove(p); };
            try { screen.update(facts); } finally { scoped.reveal = reveal; scoped.remove = remove; }
            assert.ok(ready && retired === old.length && screen.parts.every(p => !old.includes(p))); show();
            const count = calls.length, start = uploads.length; for (const p of old.filter(p => p.target)) tap(p);
            assert.equal(calls.length, count, 'Stale controls/pagers cannot dispatch after status replacement'); assert.equal(uploads.length, start);
          };
          const pageCopy = (id, facts) => {
            const copy = get(id), panel = copy.panel, m = scoped.metrics; assert.ok(!copy.target && copy.scrollViewports.length === 1);
            assert.ok(copy.x - copy.w / 2 >= panel.x - panel.w / 2 - .01 && copy.x + copy.w / 2 <= panel.x + panel.w / 2 + .01);
            assert.ok(copy.y - copy.h / 2 >= panel.y - panel.h / 2 - .01 && copy.y + copy.h / 2 <= panel.y + panel.h / 2 + .01, 'Status viewport remains entirely inside its real native panel');
            const text = [], colors = []; let steps = 0;
            while (true) {
              const rows = painted(copy).text; assert.equal(rows.length, 1, 'BODY role fits one complete, never partial, line in the status band');
              for (const t of rows) { assert.equal(t.size, m.BODY, 'Status retains native BODY role, not TEXT_MIN fitting'); assert.ok(t.x >= -.01 && t.x + t.width <= copy.w + .01); assert.ok(t.y - t.size * .95 >= -.01 && t.y + t.size * .32 <= copy.h + .01, 'Whole glyph bounds remain inside status texture'); text.push(t.value); colors.push(t.color); }
              const down = screen.parts.find(p => p.name === `${id}-down`); if (!down || down.disabled) break;
              for (const p of [get(`${id}-up`), down]) assert.ok(p.target && p.w >= m.TARGET_MIN && p.h >= m.TARGET_MIN && p.y - p.h / 2 >= panel.y - panel.h / 2 - .01 && p.y + p.h / 2 <= panel.y + panel.h / 2 + .01);
              const count = calls.length; assert.ok(steps++ < 450, `${kind}/${profile}: finite native status paging`); tap(down); settle(); assert.equal(calls.length, count, 'Read-only status paging never invokes host domain callbacks'); statusPages++;
            }
            const compact = s => s.replace(/\s+/g, ''), expected = compact((facts.error ?? '') + (facts.message ?? ''));
            assert.equal(compact(text.join('')), expected, 'Every supplied error/message/URL character remains reachable in error-first order');
            const errorChars = compact(facts.error ?? '').length; let at = 0;
            text.forEach((line, i) => { assert.equal(colors[i], at < errorChars ? api.palette.error : api.palette.text, 'Error-first uses error token; message uses normal text token'); at += compact(line).length; });
            identical(facts);
          };
          try {
            screen = create({ kit: scoped, menu }, { model: base, actions }); screen.reveal({ delay: 0 }); show();
            if (!birthday && profile === 'mobile' && preview) { tap(get('theme-tab-preview')); show(); }
            const defaultGeometry = geometry(), defaultParts = screen.parts.slice();
            for (const absent of [{}, { message: null, error: null }, { message: '', error: '' }]) { identical({ ...base, ...absent }); assert.deepEqual(geometry(), defaultGeometry, 'Missing/null/empty status preserves default geometry'); assert.ok(defaultParts.every((p, i) => screen.parts[i] === p)); assert.ok(!screen.parts.some(p => /^(birthday|theme-list|theme-preview)-status(?:-|$)/.test(p.name))); }
            let facts = base;
            for (const copy of [{ message: 'MESSAGE37' }, { error: 'ERROR37' }, { error: 'ERROR37', message: 'MESSAGE37' }, {
              error: Array.from({ length: 20 }, (_, i) => `ERROR-${String(i).padStart(2, '0')} literal host detail`).join('\n'),
              message: 'https://example.invalid/status/' + Array.from({ length: 20 }, (_, i) => `part${i}-`).join('') + 'FINAL-STATUS-URL' }]) {
              facts = freezeHome({ ...base, ...copy }); staged(facts); for (const id of ids) pageCopy(id, facts);
              const domain = get(birthday ? 'month-next' : profile === 'mobile' && !preview ? 'theme-row-status-theme:0' : 'theme-switch'), start = uploads.length, count = calls.length;
              tap(domain); assert.equal(calls.length, count + 1); const expected = birthday ? ['adjustMonth', 1, domain, 'ray'] : domain.name === 'theme-switch' ? ['switchTheme', 'status-theme:0', domain, 'ray'] : ['selectTheme', 'status-theme:0', domain, 'ray']; assert.ok(calls.at(-1).length === expected.length && calls.at(-1).every((v, i) => v === expected[i]));
              // Theme list selection switches the mobile presentation, not applied/host state.
              if (!birthday && profile === 'mobile' && !preview) { tap(get('theme-tab-list')); show(); } else assert.equal(uploads.length, start, 'Outcome copy does not add optimistic publication');
              identical(facts);
              screen.update({ ...facts, disabled: true }); show(); const blocked = get(birthday ? 'month-next' : profile === 'mobile' && !preview ? 'theme-row-status-theme:0' : 'theme-switch'), blockedCount = calls.length;
              assert.ok(blocked.disabled && blocked.target.disabled); tap(blocked); assert.equal(calls.length, blockedCount, 'Outcome copy never bypasses native/domain disabled guards'); screen.update(facts); show();
            }
            const old = screen.parts.slice(), ticks = updates.size, add = scoped.add, reveal = scoped.reveal;
            for (const failure of ['allocation', 'reveal']) {
              let allocated = [], at = 0; scoped.add = spec => { if (failure === 'allocation' && ++at === 3) throw new Error('Status allocation sentinel'); const p = add(spec); allocated.push(p); return p; };
              scoped.reveal = failure === 'reveal' ? () => { throw new Error('Status reveal sentinel'); } : reveal;
              try { assert.throws(() => screen.update({ ...facts, error: 'Replacement status' }), /Status (allocation|reveal) sentinel/); } finally { scoped.add = add; scoped.reveal = reveal; }
              assert.ok(old.every((p, i) => screen.parts[i] === p && p.alive && !p.removing)); assert.equal(updates.size, ticks); assert.ok(allocated.every(p => !p.alive || p.removing)); identical(facts);
            }
            staged(base); assert.deepEqual(geometry(), defaultGeometry, 'Status removal restores default native geometry'); assert.ok(!screen.parts.some(p => /^(birthday|theme-list|theme-preview)-status(?:-|$)/.test(p.name))); identical(base);
            staged(facts); const final = screen.parts.slice(), count = calls.length; screen.remove(); screen.remove(); for (const p of final.filter(p => p.target)) tap(p); screen.update(facts); settle(); assert.equal(calls.length, count); assert.equal(updates.size, baseTicks);
          } finally { screen?.remove(); scoped.dispose(); }
          assert.deepEqual(menu.hands.targets, [hostTarget]); assert.equal(updates.size, 0);
        }
      } } finally { globalThis.performance = saved.performance; menu.xr.active = saved.xr; globalThis.innerWidth = saved.width; globalThis.innerHeight = saved.height; }
      console.log('HostStatus37: Birthday signup/edit and Theme list/preview in3 profiles; absent geometry/BODY error-first full-copy+URL/native paging/guards/zero-idle/staging/rollback/cleanup passed (source-only); pages:', statusPages);
    }
    // The older missing-owner fixture deliberately deletes `gone` from items;
    // check this new profile loop's textures, not that artificial orphan.
    assert.ok(uploads.slice(listUploadStart).every(texture => texture.destroyed === 1), 'Profile-list textures disposed once');
    console.log('Full fill history / unique numeric-string payloads / heapUsed:', fills.length, fillpayloadcache.size, process.memoryUsage().heapUsed);
  } finally { kit?.dispose(); globalThis.document = originalDocument; api.bindMenuTheme(normalTheme); api.setTheme('frutiger-aqua'); }
}
console.log('Reusable controls native geometry/state/modal/input/theme/disposal regressions passed (source-only).');
// END reusable-controls regression (1sc).
// Filter glyphs (k45): public canvas commands only, not rendered consumer acceptance.
{
  const previous = api.TEXT_BOX.current;
  const kinds = ['genre', 'artist', 'creator', 'tag', 'time', 'cloud'];
  const stateKeys = ['fillStyle', 'strokeStyle', 'lineWidth', 'lineCap', 'lineJoin', 'globalAlpha'];
  function recordGlyph(kind, cx, cy, u, ink) {
    const commands = [], fills = [], strokes = [], stack = [];
    const paint = { ...g, fillStyle: 'caller-fill', strokeStyle: 'caller-stroke', lineWidth: 17,
      lineCap: 'square', lineJoin: 'bevel', globalAlpha: .4,
      save() { stack.push(stateKeys.map(key => this[key])); },
      restore() { assert.ok(stack.length, 'Balanced canvas restore'); const values = stack.pop(); stateKeys.forEach((key, i) => { this[key] = values[i]; }); },
      beginPath() { commands.push(['beginPath']); }, closePath() { commands.push(['closePath']); },
      moveTo(...values) { commands.push(['moveTo', ...values]); },
      lineTo(...values) { commands.push(['lineTo', ...values]); },
      arc(...values) { commands.push(['arc', ...values]); },
      ellipse(...values) { commands.push(['ellipse', ...values]); },
      roundRect(...values) { commands.push(['roundRect', ...values]); },
      quadraticCurveTo(...values) { commands.push(['quadraticCurveTo', ...values]); },
      fill() { fills.push(this.fillStyle); commands.push(['fill']); },
      stroke() { strokes.push([this.strokeStyle, this.lineWidth, this.lineCap, this.lineJoin]); commands.push(['stroke']); },
      fillText() { assert.fail('Filter glyphs must not embed text labels'); },
      translate() { assert.fail('Filter geometry uses supplied centre directly'); },
      rotate() { assert.fail('Filter glyphs do not change the caller transform'); },
      scale() { assert.fail('Filter glyphs do not change the caller transform'); } };
    const state = stateKeys.map(key => paint[key]);
    api.glyph(paint, kind, cx, cy, u, ink);
    assert.deepEqual(stateKeys.map(key => paint[key]), state, `${kind}: caller canvas state restored`);
    assert.equal(stack.length, 0, `${kind}: save/restore balanced`);
    // Normalise actual coordinates, preserving radii/angles and all paint operations.
    const shape = commands.map(([op, ...values]) => [op, ...values.map((value, i) => {
      assert.ok(Number.isFinite(value), `${kind}: finite geometry`);
      const coordinate = op === 'quadraticCurveTo' || i < 2;
      return Math.round((coordinate ? (value - (i % 2 ? cy : cx)) / u : value) * 1e9) / 1e9;
    })]);
    return { commands, shape, fills, strokes };
  }
  try {
    for (const metrics of Object.values(api.SIZE_PROFILES)) {
      api.TEXT_BOX.current = { metrics };
      for (const u of [3, metrics.ICON / 2]) {
        const signatures = new Set();
        const shuffle = recordGlyph('shuffle', 137, 241, u, '#fff');
        assert.equal(shuffle.fills.length, 0); assert.equal(shuffle.strokes.length, 4, 'Shuffle uses four actual native line paths, not fallback');
        assert.deepEqual(shuffle.shape.filter(([op]) => op === 'moveTo' || op === 'lineTo'), [['moveTo', -1, -.65], ['lineTo', -.5, -.65], ['lineTo', .5, .65], ['lineTo', 1, .65], ['moveTo', -1, .65], ['lineTo', -.5, .65], ['lineTo', .5, -.65], ['lineTo', 1, -.65], ['moveTo', .6, -1], ['lineTo', 1, -.65], ['lineTo', .6, -.3], ['moveTo', .6, .3], ['lineTo', 1, .65], ['lineTo', .6, 1]]);
        for (const [ink, width, cap, join] of shuffle.strokes) { assert.equal(ink, '#fff'); assert.equal(width, api.strokeWidth(u * .22, metrics)); assert.equal(cap, 'round'); assert.equal(join, 'round'); }
        assert.deepEqual(shuffle.shape, recordGlyph('shuffle', 0, 0, u, '#fff').shape, 'Shuffle paths follow supplied translated centre');
        assert.ok(recordGlyph('shuffle', 137, 241, u, '#345678').strokes.every(([ink]) => ink === '#345678'), 'Reusable glyph honors caller ink; Preview authors WHITE explicitly');
        const fallback = recordGlyph('unknown-filter', 137, 241, u, '#345678');
        assert.equal(fallback.commands.length, 0);
        for (const kind of kinds) {
          const actual = recordGlyph(kind, 137, 241, u, '#345678');
          assert.ok(actual.fills.length + actual.strokes.length > 0, `${metrics.id}/${kind}: paints, not fallback`);
          assert.notDeepEqual(actual.shape, fallback.shape);
          assert.deepEqual(actual.shape, recordGlyph(kind, 0, 0, u, '#345678').shape,
            `${metrics.id}/${kind}: all geometry follows translated centre`);
          assert.ok(actual.fills.every(color => color === '#345678'), `${kind}: requested fill ink`);
          assert.ok(actual.strokes.length > 0, `${kind}: outlined geometry`);
          for (const [color, width, cap, join] of actual.strokes) {
            assert.equal(color, '#345678');
            assert.equal(width, api.strokeWidth(u * (kind === 'artist' ? .18 : .22), metrics));
            assert.equal(cap, 'round'); assert.equal(join, 'round');
          }
          const defaults = recordGlyph(kind, 137, 241, u);
          assert.ok(defaults.fills.every(color => color === api.C.ink));
          assert.ok(defaults.strokes.every(([color]) => color === api.C.ink));
          // Shape landmarks protect familiar note/mic/pencil/tag/clock/cloud art.
          const ops = actual.commands.map(([op]) => op);
          if (kind === 'genre') {
            assert.ok(ops.includes('ellipse')); assert.equal(actual.fills.length, 1);
            assert.ok(actual.shape.some(row => row[0] === 'lineTo' && row[1] === .12 && row[2] === -.95), 'Note has an upright stem');
          } else if (kind === 'artist') {
            assert.deepEqual(actual, recordGlyph('mic', 137, 241, u, '#345678'), 'Artist reuses unchanged microphone painter');
            assert.ok(ops.includes('roundRect') && ops.includes('arc'));
          } else if (kind === 'creator') {
            assert.equal(actual.strokes.length, 2);
            assert.ok(actual.shape.some(row => row[0] === 'moveTo' && row[1] === -.85 && row[2] === .9), 'Pencil has a pointed nib');
          } else if (kind === 'tag') {
            assert.equal(ops.filter(op => op === 'lineTo').length, 5);
            assert.ok(actual.shape.some(row => row[0] === 'arc' && row[1] === -.5 && row[2] === -.4), 'Price tag has a punched hole');
          } else if (kind === 'time') {
            assert.deepEqual(actual.commands.find(([op]) => op === 'arc'), ['arc', 137, 241, u * .95, 0, Math.PI * 2]);
            assert.equal(ops.filter(op => op === 'lineTo').length, 2, 'Clock has two hands');
          } else {
            assert.equal(ops.filter(op => op === 'quadraticCurveTo').length, 6, 'Cloud has a rounded lobe outline');
            assert.ok(ops.includes('closePath')); assert.equal(actual.fills.length, 0);
          }
          signatures.add(JSON.stringify(actual.shape));
        }
        assert.equal(signatures.size, kinds.length, `${metrics.id}/${u}: all six shapes are distinct`);
      }
    }
  } finally { api.TEXT_BOX.current = previous; }
}
console.log('Six filter glyphs pass shape/ink/profile-floor/translation/state regressions (source-only).');
// Dotted Show Surroundings headset: synchronous source commands, not rendered acceptance.
{
  const svg = readFileSync(new URL('../src/menu-kit/assets/show-surroundings-icon.svg', import.meta.url), 'utf8');
  assert.equal(api.SHOW_SURROUNDINGS_ICON_SVG, svg);
  assert.match(svg, /fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-dasharray="0 8\.37"/);
  const visor = 'M32 16.5H50.5A10 10 0 0 1 60.5 26.5V37.5A10 10 0 0 1 50.5 47.5H39.5A7.5 7.5 0 0 0 24.5 47.5H13.5A10 10 0 0 1 3.5 37.5V26.5A10 10 0 0 1 13.5 16.5Z';
  assert.deepEqual(api.SHOW_SURROUNDINGS_ICON_PATHS, [visor]);
  assert.ok(Object.isFrozen(api.SHOW_SURROUNDINGS_ICON_PATHS));
  const previous = api.TEXT_BOX.current;
  const keys = ['fillStyle', 'strokeStyle', 'lineWidth', 'lineCap', 'lineJoin', 'globalAlpha', 'dash', 'lineDashOffset'];
  try {
    for (const metrics of Object.values(api.SIZE_PROFILES)) {
      api.TEXT_BOX.current = { metrics };
      for (const size of [6, metrics.ICON, 128]) {
        for (const mode of ['painter', 'default-glyph', 'custom-ink-glyph']) {
          const commands = [], moves = [], scales = [], stack = [];
          const paint = { ...g, fillStyle: 'caller-fill', strokeStyle: 'caller-stroke', lineWidth: 17,
            lineCap: 'square', lineJoin: 'bevel', globalAlpha: .4,
            save() { stack.push(keys.map(key => this[key])); },
            restore() { assert.ok(stack.length); const values = stack.pop(); keys.forEach((key, i) => { this[key] = values[i]; }); },
            translate(...values) { moves.push(values); }, scale(...values) { scales.push(values); },
            dash: [3, 2], lineDashOffset: 1,
            setLineDash(values) { this.dash = values; },
            fill() { assert.fail('The headset is outline only'); },
            stroke(path) { commands.push([path.data, this.strokeStyle, this.lineWidth, this.lineCap, this.dash, this.lineDashOffset, this.globalAlpha]); } };
          const state = keys.map(key => paint[key]), scale = size / 64;
          if (mode === 'painter') api.drawShowSurroundingsIcon(paint, 137 - size / 2, 241 - size / 2, size);
          else api.glyph(paint, 'show-surroundings', 137, 241, size / 2, mode === 'custom-ink-glyph' ? '#FF0000' : undefined);
          assert.deepEqual(moves, [[137 - size / 2, 241 - size / 2]], 'Fits the supplied 64-square viewBox at the requested centre');
          assert.deepEqual(scales, [[scale, scale]], 'Uniform scale preserves artwork proportions');
          const ink = mode === 'painter' ? 'caller-stroke' : mode === 'custom-ink-glyph' ? '#FF0000' : api.C.ink;
          assert.deepEqual(commands, [
            [visor, ink, api.strokeWidth(7 * scale, metrics) / scale, 'round', [0, 8.37], 0, .4],
          ], 'Canvas strokes the dotted headset with the current ink and profile floor');
          assert.deepEqual(keys.map(key => paint[key]), state, 'Caller canvas state restored');
          assert.equal(stack.length, 0, 'Painter and glyph save/restore balanced');
        }
      }
    }
  } finally { api.TEXT_BOX.current = previous; }
}
console.log('Show Surroundings dotted headset SVG/ink/fit/profile-floor/state regressions passed (source-only).');
{
  // Quest-style keyboard: layout rows, !123, one-shot shift/caps lock, backspace and Enter.
  const metrics = api.SIZE_PROFILES.VR, items = new Set(), handlers = new Set();
  const qkit = { metrics, layout: api.menuLayout({}, { profile: 'vr' }), items,
    menu: { app: { on: (e, fn) => handlers.add(fn), off: (e, fn) => handlers.delete(fn) } },
    add(o) { const part = { ...o, alive: true, target: o.onSelect ? { hover: false } : undefined, set(p) { Object.assign(this, p); } }; items.add(part); return part; },
    remove(part) { part.alive = false; items.delete(part); }, onDispose() { return () => {}; } };
  const typed = [], done = [];
  const parts = api.questKeyboard(qkit, { value: 'linkin', onKey: ch => typed.push(ch), onDone: v => done.push(v) });
  const byName = name => parts.find(p => p.name === name);
  const tap = name => byName(name).onSelect(byName(name), 'ray');
  const rows = [...new Set(parts.filter(p => p.onSelect).map(p => p.y))].sort((a, b) => a - b)
    .map(y => parts.filter(p => p.onSelect && p.y === y).sort((a, b) => a.x - b.x).map(p => p.name === 'key-space' ? 'space' : p.label || p.icon));
  assert.deepEqual(rows, [[...'qwertyuiop', 'back'], [...'asdfghjkl', 'enter'], ['shift', ...'zxcvbnm,.', 'shift'], ['!123', 'space', 'hide']]);
  assert.equal(byName('keyboard-slab').text, 'linkin');
  assert.equal(byName('key-q').hint, '1'); assert.equal(byName('key-a').hint, '@'); assert.equal(byName('key-.').hint, '?');
  assert.ok(byName('key-a').x - byName('key-q').x > 0.4 * (metrics.TARGET_MIN + metrics.TARGET_GAP), 'Row 2 is offset by half a key');
  assert.ok(byName('key-enter').w > 1.5 * metrics.TARGET_MIN && byName('key-enter').tone === 'enter');
  for (const p of parts) assert.ok(p.w >= metrics.TARGET_MIN && p.h >= metrics.TARGET_MIN, p.name);
  tap('key-space'); tap('key-shift'); assert.equal(byName('key-p').label, 'P');
  tap('key-p'); assert.equal(byName('key-a').label, 'a', 'Shift is one-shot');
  tap('key-a'); tap('key-back'); tap('key-r');
  assert.deepEqual(typed, [' ', 'P', 'a', 'back', 'r']); assert.equal(byName('keyboard-slab').text, 'linkin Pr');
  tap('key-shift'); tap('key-shift'); assert.equal(byName('key-shift').shift, 'lock', 'Double shift is caps lock');
  tap('key-k'); tap('key-k'); assert.deepEqual(typed.slice(-2), ['K', 'K']); tap('key-shift'); assert.equal(byName('key-k').label, 'k');
  tap('key-symbols'); assert.equal(byName('key-symbols').label, 'ABC');
  assert.deepEqual(['key-q', 'key-p', 'key-a', 'key-z'].map(n => byName(n).label), ['1', '0', '@', '%']);
  tap('key-q'); assert.equal(typed.at(-1), '1'); tap('key-symbols'); assert.equal(byName('key-q').label, 'q');
  byName('key-k').target.hover = true; for (const fn of handlers) fn(0.016); assert.ok(byName('key-k').hot, 'Hover brightens the key');
  tap('key-enter'); assert.deepEqual(done, ['linkin PrKK1'], 'Enter calls onDone with the final value');
  const email = api.questKeyboard({ ...qkit, items: new Set() }, { mode: 'email', onKey: ch => typed.push(ch), onDone() {}, doneName: 'email-keyboard-done' });
  assert.deepEqual(email.filter(p => p.y === byName('key-space').y).sort((a, b) => a.x - b.x).map(p => p.name),
    ['key-symbols', 'key-email-at', 'key-space', 'key-email-dot', 'email-keyboard-done']);
  assert.throws(() => api.questKeyboard(qkit, { bounds: { x: 800, y: 500, w: 600, h: 400 }, onKey() {} }), /Keyboard bounds insufficient/);
  console.log('Quest keyboard layout/!123/shift/caps/backspace/Enter/hover checks passed (source-only).');
}
{
  const { logoMotion, logoPlacement, steadyBeat, titledKit } = await import('../src/menu-kit/title-logo.js');
  for (const profile of ['desktop', 'mobile', 'vr']) {
    const layout = api.menuLayout({}, { profile }), at = logoPlacement(layout), panel = titledKit({ layout }).layout.homeCentre;
    const above = at.y + panel.y - layout.homeCentre.y - 64 * at.scale - layout.top, below = layout.bottom - panel.y - panel.h / 2 - api.PANEL_FRAME_OUTSET;
    assert.ok(Math.abs(above - below) < .001 && above > 0, `${profile}: start-screen logo and panel are centred as one group`);
    const kit = titledKit({ layout }); kit.fitPanel(300);
    const short = kit.layout.homeCentre, logo = logoPlacement(kit.titleLayout), moved = short.top - kit.titleLayout.homeCentre.top;
    assert.equal(short.h, 300); assert.equal(logo.scale, at.scale, 'A shorter panel keeps the logo its size');
    assert.ok(Math.abs(logo.y + moved - 64 * logo.scale - layout.top - (layout.bottom - short.bottom - api.PANEL_FRAME_OUTSET)) < .001, `${profile}: still centred with a shorter panel`);
  }
  for (let t = 0; t < 6; t += .01) assert.ok(logoMotion(t, steadyBeat(100)(t)).grow <= 1.05 + 1e-9, 'The logo never grows past a phone screen');
  assert.equal(logoMotion(9, 8).grow, 1.05, 'The logo is largest on the beat'); assert.ok(logoMotion(9, 8.99).grow < 1.0001, 'and back before the next');
  assert.equal(logoMotion(9, 4).fever - logoMotion(9, 0).fever, 1, 'four beats carry the colours once across');
  console.log('Start-screen logo group centring and animation checks passed (source-only).');
}
if (originalPath2D === undefined) delete globalThis.Path2D; else globalThis.Path2D = originalPath2D;
