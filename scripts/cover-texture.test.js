import test from 'node:test';
import assert from 'node:assert/strict';
import { astcLevels, updateCover } from '../src/menu-kit/cover-texture.js';

// Two ASTC blocks at 5x3, one each at 2x1 and 1x1.
function sample() {
  const buffer = new ArrayBuffer(224);
  const words = new Uint32Array(buffer);
  words.set([0x58544bab, 0xbb303220, 0x0a1a0a0d, 158, 1, 5, 3, 0, 0, 1, 3, 0]);
  words.set([192, 0, 32, 0, 32, 0, 176, 0, 16, 0, 16, 0, 160, 0, 16, 0, 16, 0], 20);
  return buffer;
}

test('native cover keeps the complete mip chain without copying', () => {
  const buffer = sample();
  const { width, height, levels } = astcLevels(buffer);
  assert.deepEqual([width, height], [5, 3]);
  assert.deepEqual(levels.map(l => l.byteLength), [32, 16, 16]);
  assert.ok(levels.every(l => l.buffer === buffer));
  assert.throws(() => astcLevels(buffer.slice(0, -1)));
  new DataView(buffer).setUint32(12, 37, true);
  assert.throws(() => astcLevels(buffer));
});

test('defer transfer, skip superseded cards, dispose the last texture', async t => {
  const requests = [], frames = [];
  globalThis.requestAnimationFrame = callback => frames.push(callback);
  t.after(() => { delete globalThis.requestAnimationFrame; });
  t.mock.method(globalThis, 'fetch', async url => { requests.push(url); return new Response(sample()); });
  let redraws = 0, disposed = 0;
  const pc = { PIXELFORMAT_ASTC_4x4: 30, Texture: class {
    constructor(device, options) { this.format = options.format; }
    destroy() { disposed++; }
  } };
  const part = { alive: true, redraw() { redraws++; } };
  const show = urls => updateCover(part, pc, { extCompressedTextureASTC: true }, urls);
  show({ ktx2: 'old' }); show({ ktx2: 'new' }); show({ ktx2: 'new' });
  assert.deepEqual(requests, []);
  while (frames.length) await frames.shift()();
  assert.deepEqual(requests, ['new']);
  assert.equal(part.coverTexture.format, 30);
  assert.equal(redraws, 1);
  show(null);
  assert.equal(disposed, 1);
  assert.equal(part.coverTexture, null);
});
