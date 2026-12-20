import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlayingScreen } from '../src/screens/menu/playing.js';
import { palette } from '../src/menu-kit/index.js';

function playing(id = 'vr', artwork) {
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
  const model = { pause: {}, glance: {}, playlistId: 'p', songId: 's', artwork };
  const screen = createPlayingScreen({ kit }, { model, actions: {} });
  return { screen, model, ctx: kit.ctx, find: name => screen.parts.find(it => it.name === name) };
}

test('only VR places the center player alongside the native cards', () => {
  assert.equal(playing('flat').find('hud-center-video'), undefined);
  const { find } = playing();
  const player = find('hud-center-video');
  assert.deepEqual([player.x, player.y, player.w, player.h], [800, 172, 704, 224]);
  assert.ok(player.y + player.h / 2 <= 284);
  for (const name of ['hud-score', 'hud-song']) {
    const card = find(name);
    assert.equal(card.panel.y - card.panel.h / 2, player.y - player.h / 2);
  }
});

test('VR center video follows HUD yaw like the score', () => {
  const { screen, model, ctx, find } = playing();
  const score = find('hud-score');
  const player = find('hud-center-video');
  for (const yaw of [30, 60, 90, 150, 210, 0]) {
    ctx.cameraRotation = { yaw };
    ctx.worldAt = (x, y, depth) => ({ yaw, x, y, depth });
    screen.update(model);
    assert.deepEqual(score.base.position, ctx.worldAt(score.x, score.y, score.depth));
    assert.deepEqual(player.base.position, ctx.worldAt(player.x, player.y, player.depth));
    assert.deepEqual(player.root.rotation, ctx.cameraRotation);
  }
});

test('song progress invalidates the plate by visible distance, not each clock tick', () => {
  const { screen, model, find } = playing('vr', {});
  let draws = 0;
  find('hud-song').redraw = () => { draws++; };
  for (let i = 0; i <= 10; i++) screen.update({ ...model, progress: i / 10000 });
  assert.equal(draws, 0, 'under half a pixel on the 432-unit track');
  screen.update({ ...model, progress: 1 / 432 });
  assert.equal(draws, 1, 'small steps accumulate');
  screen.update({ ...model, progress: 1 / 432, time: '0:01' });
  assert.equal(draws, 2, 'time stays current');
  screen.update({ ...model, progress: 1 / 432, time: '0:01', artwork: {} });
  assert.equal(draws, 3, 'new cover is not deferred');
});

test('VR center video redraws only for a new frame or when cleared', () => {
  const { screen, model, find } = playing();
  const player = find('hud-center-video');
  let redraws = 0, totalVideoFrames = 12;
  player.redraw = () => { redraws++; };
  const videoFrame = {
    readyState: 4, videoWidth: 1920, videoHeight: 1080, currentTime: 0.5,
    getVideoPlaybackQuality: () => ({ totalVideoFrames })
  };
  screen.update({ ...model, videoFrame });
  assert.equal(redraws, 1, 'first ready frame');
  videoFrame.currentTime += 0.01;
  screen.update({ ...model, videoFrame });
  assert.equal(redraws, 1, 'playback time advanced but the frame did not');
  totalVideoFrames++;
  screen.update({ ...model, videoFrame });
  assert.equal(redraws, 2, 'new frame on the same video element');
  screen.update({ ...model, videoFrame: null });
  assert.equal(redraws, 3, 'clear the last video frame');
  screen.update({ ...model, videoFrame: null });
  assert.equal(redraws, 3, 'already clear');
});

test('shared panel follows changing natural video dimensions without stretching', () => {
  const { screen, model, find } = playing();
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
  for (const [w, h, expectedWidth, expectedHeight] of [
    [1920, 1080, 176 * 16 / 9, 176],
    [2400, 1000, 422.4, 176],
    [1080, 1920, 99, 176],
    [640, 480, 176 * 4 / 3, 176],
    [1160, 480, 176 * 1160 / 480, 176],
    [2400, 900, 176 * 8 / 3, 176],
    [4000, 1000, 656, 164]
  ]) {
    frame.videoWidth = w; frame.videoHeight = h;
    screen.update(next);
    const [source, x, y, width, height] = image;
    assert.equal(source, frame);
    assert.ok(Math.abs(width - expectedWidth) < 1e-9, `${w}×${h} fitted width`);
    assert.ok(Math.abs(height - expectedHeight) < 1e-9, `${w}×${h} fitted height`);
    assert.ok(Math.abs(width / height - w / h) < 1e-9);
    assert.deepEqual([x, y], [24, 24]);
    assert.deepEqual(panel.slice(0, 4), [0, 0, width + 48, height + 48]);
    assert.ok(panel[2] <= 704 && panel[3] <= 224);
    assert.ok(panel[2] === 704 || panel[3] === 224);
    assert.ok(Math.abs(origin[0] + panel[2] / 2 - 352) < 1e-9);
    const visibleTop = player.y - player.h / 2 + origin[1] + panel[1];
    assert.ok(visibleTop + panel[3] <= 284);
    for (const name of ['hud-score', 'hud-song']) {
      const { panel: card } = find(name);
      assert.equal(visibleTop, card.y - card.h / 2);
    }
  }
});
