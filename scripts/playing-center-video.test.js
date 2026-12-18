import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlayingScreen } from '../src/screens/menu/playing.js';
import { palette } from '../src/menu-kit/index.js';

function playing(choice, hostname = 'localhost', id = 'vr') {
  const kit = {
    metrics: { id, TEXT_MIN: 32, TARGET_MIN: 88, TARGET_GAP: 28 },
    layout: { top: 0, inset: 20, bottom: 900 }, items: [],
    ctx: { rayAt: () => ({ z: -1 }), worldAt() {} },
    add(spec) {
      const item = { ...spec, root: { setRotation(rotation) { this.rotation = rotation; } }, base: { copy(position) { this.position = position; } }, inner: { setLocalScale() {} }, syncTargetDisabled() {}, redraw() {} };
      this.items.push(item);
      return item;
    }
  };
  const model = { pause: {}, glance: {}, playlistId: 'p', songId: 's' };
  const previous = globalThis.location;
  globalThis.location = { hostname, search: `?centerVideo=${choice}` };
  try {
    const screen = createPlayingScreen({ kit }, { model, actions: {} });
    return { screen, model, ctx: kit.ctx, find: name => screen.parts.find(it => it.name === name) };
  } finally {
    if (previous === undefined) delete globalThis.location;
    else globalThis.location = previous;
  }
}

test('only loopback VR B enables the center player alongside the native cards', () => {
  for (const args of [['A'], ['C'], [''], ['B', 'example.org'], ['B', 'localhost', 'flat']]) {
    assert.equal(playing(...args).find('hud-center-video'), undefined);
  }
  const { find } = playing('B', '127.0.0.1');
  const player = find('hud-center-video');
  assert.deepEqual([player.x, player.y, player.w, player.h], [800, -74, 704, 396]);
  for (const name of ['hud-score', 'hud-song']) {
    const card = find(name);
    assert.equal(card.panel.y - card.panel.h / 2, player.y - player.h / 2 + 332);
  }
});

test('B center video follows HUD yaw like the score without adding a player to A', () => {
  for (const choice of ['A', 'B']) {
    const { screen, model, ctx, find } = playing(choice);
    for (const yaw of [30, 60, 90, 150, 210, 0]) {
      ctx.cameraRotation = { yaw };
      ctx.worldAt = (x, y, depth) => ({ yaw, x, y, depth });
      screen.update(model);
      const score = find('hud-score');
      assert.deepEqual(score.base.position, ctx.worldAt(score.x, score.y, score.depth));
      const player = find('hud-center-video');
      if (choice === 'A') assert.equal(player, undefined);
      else {
        assert.deepEqual(player.base.position, ctx.worldAt(player.x, player.y, player.depth));
        assert.deepEqual(player.root.rotation, ctx.cameraRotation);
      }
    }
  }
});

test('shared panel follows changing natural video dimensions without stretching', () => {
  const { screen, model, find } = playing('B');
  const player = find('hud-center-video');
  const frame = { readyState: 1, videoWidth: 1920, videoHeight: 1080 };
  let origin, panel, image;
  const g = {
    save() {}, restore() {}, beginPath() {}, clip() {}, stroke() {},
    translate(...xy) { origin = xy; }, roundRect(...rect) { this.rect = rect; },
    fill() { panel = this.rect; assert.equal(this.fillStyle, palette.panelFill); },
    drawImage(...args) { image = args; }
  };
  player.redraw = () => player.draw(g, player.w, player.h);
  const next = { ...model, videoFrame: frame };
  screen.update(next);
  assert.equal(panel, undefined);
  frame.readyState = 2;
  for (const [w, h] of [[1920, 1080], [640, 480], [1080, 1920], [1160, 480], [2400, 900]]) {
    frame.videoWidth = w; frame.videoHeight = h;
    screen.update(next);
    const [source, x, y, width, height] = image;
    assert.equal(source, frame);
    assert.ok(Math.abs(width / height - w / h) < 1e-9);
    assert.deepEqual([x, y], [24, 24]);
    assert.deepEqual(panel.slice(0, 4), [0, 0, width + 48, height + 48]);
    assert.ok(panel[2] <= 704 && panel[3] <= 396);
    assert.ok(panel[2] === 704 || panel[3] === 396);
    assert.ok(Math.abs(origin[0] + panel[2] / 2 - 352) < 1e-9);
    const visibleTop = player.y - player.h / 2 + origin[1] + panel[1];
    for (const name of ['hud-score', 'hud-song']) {
      const { panel: card } = find(name);
      assert.equal(visibleTop, card.y - card.h / 2 - 332);
    }
  }
});
