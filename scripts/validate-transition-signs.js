// Native/source regression only. Canvas commands are recorded, not browser pixels.
// Run: node scripts/validate-transition-signs.js
// Optional: TRANSITION_SIGNS_REFERENCE=/absolute/path/to/.mixed-engine-renderer
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import * as shared from '@aerobeat/web-ui/transition-signs';

const pin = '1fd68545d039653654711e3b92f9d03d545871a3';
const reference = process.env.TRANSITION_SIGNS_REFERENCE ?? fileURLToPath(new URL('../../.mixed-engine-renderer/', import.meta.url));
const originalSource = name => execFileSync('git', ['-C', reference, 'show', `${pin}:src/${name}`], { encoding: 'utf8' });
const modelSource = originalSource('transition-cue-model.js');
// Approved menu baseline a9a84b3 enlarges only the caption.
const artSource = originalSource('transition-sign-art.js').replace('let fontSize=.66;', 'let fontSize=.95;');
const moduleUrl = source => `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
const originalModelUrl = moduleUrl(modelSource);
const original = await import(moduleUrl(artSource.replace("'./transition-cue-model.js'", JSON.stringify(originalModelUrl))));
const model = await import(originalModelUrl);
// Resolve the actual renderer-pinned engine, not a replacement Color implementation.
const requireReference = createRequire(`${reference}/package.json`);
// require.resolve selects the UMD require condition; select the package's real ESM
// build subpath instead (the same source selected by its default import condition).
const pc = await import(requireReference.resolve('playcanvas/build/playcanvas/src/index.js'));
assert.equal(typeof pc.Color, 'function', 'actual pinned PlayCanvas Color loaded');
const failures = [];
let passed = 0;
function check(name, run) {
  try { run(); passed++; console.log(`PASS ${name}`); }
  catch (error) { failures.push({ name, error }); console.error(`FAIL ${name}: ${error.message}`); }
}
const kinds = ['flow', 'boxing', 'left', 'right', 'stance'];
const themes = ['aqua', 'winter', 'newyear'];

check('art and model bytes match pin with only the approved caption size change', () => {
  for (const [name, source] of [['transition-sign-art.js', artSource], ['transition-cue-model.js', modelSource]]) {
    assert.equal(readFileSync(new URL(`../src/menu-kit/${name}`, import.meta.url), 'utf8'), source, name);
  }
  for (const name of ['saberPath', 'gloveSource', 'footPaths', 'arrowSource', 'transitionLabels', 'transitionPalettes']) assert.deepEqual(shared[name], original[name], name);
});

// Execute the ORIGINAL private builder; only Mesh's GPU upload is recorded.
// pc.Color.linear is the actual installed/pinned PlayCanvas implementation.
const component = originalSource('transition-sign-component.js');
const start = component.indexOf('function frameMesh('), end = component.indexOf('\n}', start) + 2;
assert.ok(start >= 0 && end > start, 'original private frameMesh boundary');
class RecordedMesh {
  setPositions(values) { this.positions = Array.from(values); }
  setColors(values) { this.colors = Array.from(values); }
  update(primitive) { this.primitive = primitive; }
}
const frameMesh = vm.runInNewContext(`${component.slice(start, end)};frameMesh`, {
  pc: { Color: pc.Color, Mesh: RecordedMesh, PRIMITIVE_TRIANGLES: pc.PRIMITIVE_TRIANGLES },
  transitionPalettes: original.transitionPalettes
});
for (const theme of themes) check(`native frame positions and actual pc.Color.linear colors: ${theme}`, () => {
  const actual = shared.transitionSignFrameGeometry(theme), expected = frameMesh(undefined, theme);
  assert.deepEqual(actual.positions, expected.positions, 'exact native triangle order/positions');
  assert.deepEqual(actual.colors, expected.colors, 'exact native final-tint linear RGBA');
  assert.equal(actual.positions.length / 3, actual.colors.length / 4);
  assert.equal(expected.primitive, pc.PRIMITIVE_TRIANGLES);
});

// The recorder asserts command/ink parity only; the independent browser test owns
// actual Canvas2D rendering, screenshot fidelity and browser exception checks.
const oldPath = globalThis.Path2D;
globalThis.Path2D = class { constructor(path) { this.path = path; } };
function recorder() {
  const calls = [];
  const target = { canvas: { width: 840, height: 630 } };
  const context = new Proxy(target, {
    get(object, key) {
      if (key in object) return object[key];
      if (key === 'measureText') return text => { calls.push(['measureText', text]); return { width: text.length * .5 }; };
      return (...args) => { calls.push([key, ...args.map(value => value instanceof globalThis.Path2D ? { path: value.path } : value)]); };
    },
    set(object, key, value) { object[key] = value; calls.push(['set', key, value]); return true; }
  });
  return { context, calls };
}
function nativeInk(kind, phase, theme, boxingDuration = 2400, painter = original.paintTransitionSign) {
  const { context, calls } = recorder(); painter(context, kind, phase, theme, boxingDuration); return calls;
}
function wrapper(kind, seconds, theme, options) {
  const { context, calls } = recorder(); shared.drawTransitionSign(context, kind, seconds, theme, options); return calls;
}
function expectWrapper(kind, seconds, theme, options, phase, boxingDuration = 2400) {
  const calls = wrapper(kind, seconds, theme, options), expectedInk = nativeInk(kind, phase, theme, boxingDuration);
  assert.deepEqual(calls.slice(-expectedInk.length - 1, -1), expectedInk, 'wrapper reaches unchanged original ink with expected phase');
  assert.deepEqual(calls.at(-1), ['restore']);
  assert.ok(!calls.some(([method]) => ['clearRect', 'fillRect', 'strokeRect'].includes(method)), 'no clear or label box');
  return calls;
}
try {
  for (const kind of kinds) for (const theme of themes) check(`native ink/pose parity ${kind}/${theme}`, () => {
    for (const phase of [0, .08, .12, .32, .5, .59, .79, 1]) {
      assert.deepEqual(nativeInk(kind, phase, theme, 1800, shared.paintTransitionSign), nativeInk(kind, phase, theme, 1800));
      assert.deepEqual(shared.transitionSignPose(kind, phase, theme, 1800), model.transitionSignPose(kind, phase, theme, 1800));
    }
  });
  check('theme hand colours recolour the sabers, gloves, feet and turn arrows by side', () => {
    const hands = { left: '#123456', right: '#ABCDEF' };
    const paint = (kind, theme, colours) => nativeInk(kind, .32, theme, 2400, (g, k, p, t, d) => shared.paintTransitionSign(g, k, p, t, d, true, 0, '', colours));
    for (const theme of themes) for (const kind of kinds) {
      const [left, right] = shared.transitionPalettes[theme], before = paint(kind, theme, null);
      // Arrows paint in the palette's first colour: TURN LEFT takes the left hand, TURN RIGHT the right.
      const ink = kind === 'right' ? { [left]: hands.right } : kind === 'left' ? { [left]: hands.left } : { [left]: hands.left, [right]: hands.right };
      const wanted = before.map(call => call[1] === 'fillStyle' && ink[call[2]] ? ['set', 'fillStyle', ink[call[2]]] : call);
      assert.deepEqual(paint(kind, theme, hands), wanted, `${kind}/${theme}`);
      assert.notDeepEqual(wanted, before, `${kind}/${theme} uses the hand colours`);
    }
  });
  const defaults = model.createTransitionCueTimeline([]).durations;
  for (const kind of kinds) for (const theme of themes) check(`wrapper loop/once/custom/pause/seek/restart ${kind}/${theme}`, () => {
    const key = kind === 'left' || kind === 'right' ? 'arrow' : kind;
    const duration = defaults[key];
    const phaseAt = (ms, target = 'right_front', durations) => model.sampleTransitionCue(model.createTransitionCueTimeline([
      { id: 'test', kind, startMs: 0, endMs: 1e9, ...(kind === 'stance' ? { targetStance: target } : {}) }
    ], { durations }), ms).phase;
    const cycleMs = duration * (kind === 'stance' ? 2 : 1);
    const first = expectWrapper(kind, duration / 4000, theme, {}, phaseAt(duration / 4));
    assert.deepEqual(wrapper(kind, duration / 4000, theme, {}), first, 'pause');
    assert.deepEqual(wrapper(kind, (cycleMs + duration / 4) / 1000, theme, {}), first, 'default loop');
    expectWrapper(kind, duration * 10 / 1000, theme, { loop: false }, phaseAt(duration * 10));
    expectWrapper(kind, 0, theme, {}, phaseAt(0));
    assert.deepEqual(wrapper(kind, duration / 4000, theme, {}), first, 'seek back after end/restart');
    const durations = { flow: 3200, boxing: 1800, arrow: 800, stance: 1200 };
    expectWrapper(kind, durations[key] / 4000, theme, { durations, loop: false }, phaseAt(durations[key] / 4, 'right_front', durations), durations.boxing);
    const customCycle = durations[key] * (kind === 'stance' ? 2 : 1);
    expectWrapper(kind, (customCycle + durations[key] / 4) / 1000, theme, { durations }, phaseAt(durations[key] / 4, 'right_front', durations), durations.boxing);
    if (kind === 'stance') {
      expectWrapper(kind, (customCycle + durations.stance / 4) / 1000, theme, { durations, targetStance: 'left_front' }, phaseAt(durations.stance / 4, 'left_front', durations), durations.boxing);
      expectWrapper(kind, duration * 1.75 / 1000, theme, {}, phaseAt(duration / 4));
      expectWrapper(kind, duration / 4000, theme, { targetStance: 'left_front' }, phaseAt(duration / 4, 'left_front'));
      expectWrapper(kind, duration * 3 / 1000, theme, { targetStance: 'left_front', loop: false }, 0);
    }
  });
  check('wrapper omitted theme/options and explicit logical dimensions', () => {
    assert.deepEqual(wrapper('boxing', .288), wrapper('boxing', .288, 'aqua', {}));
    const calls = wrapper('left', 0, 'winter', { width: 1600, height: 1000 });
    assert.deepEqual(calls.slice(0, 3), [['save'], ['translate', 800, 500], ['scale', 1000 / 8.4, -1000 / 8.4]]);
  });
  check('wrapper invalid time/kind/theme/dimensions/durations/stance rejected', () => {
    for (const time of [-1, NaN, Infinity, Number.MAX_VALUE, '1']) assert.throws(() => wrapper('flow', time, 'aqua'), TypeError);
    assert.throws(() => wrapper('nope', 0, 'aqua'), TypeError);
    assert.throws(() => wrapper('flow', 0, 'nope'), TypeError);
    for (const value of [0, -1, NaN, Infinity]) for (const dimension of ['width', 'height']) assert.throws(() => wrapper('flow', 0, 'aqua', { [dimension]: value }), TypeError);
    for (const value of [0, -1, .5, NaN, Infinity, '600']) assert.throws(() => wrapper('left', 0, 'aqua', { durations: { arrow: value } }), TypeError);
    assert.throws(() => wrapper('stance', 0, 'aqua', { targetStance: 'invalid' }), TypeError);
  });
  check('wrapper restores caller canvas state when drawing throws', () => {
    const { context, calls } = recorder(); context.fill = () => { throw new Error('native canvas failure'); };
    assert.throws(() => shared.drawTransitionSign(context, 'flow', 0), /native canvas failure/);
    assert.deepEqual(calls.at(-1), ['restore']);
  });
} finally {
  if (oldPath === undefined) delete globalThis.Path2D; else globalThis.Path2D = oldPath;
}
console.log(`${passed} passed; ${failures.length} failed. Reference ${pin}. Native/source-only; not browser, GPU or installed acceptance.`);
if (failures.length) process.exitCode = 1;
