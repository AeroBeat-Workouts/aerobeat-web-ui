import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlayingScreen } from '../src/screens/menu/playing.js';

function playing(id = 'vr', phonePortrait = id === 'mobile') {
  const kit = {
    metrics: { id, phonePortrait, TEXT_MIN: 32, TARGET_MIN: 88, TARGET_GAP: 28 },
    layout: { top: 0, inset: 20, bottom: 900, width: 648, get height() { return Math.max(1000, 648 / ((globalThis.innerWidth ?? 648) / (globalThis.innerHeight ?? 1000))); } }, items: [],
    ctx: { rayAt: () => ({ z: -1 }), worldAt() {} },
    add(spec) {
      const item = { ...spec, px: 1, root: { setLocalScale() {} }, base: { copy(position) { this.position = position; } }, inner: { setLocalScale() {} }, syncTargetDisabled() {}, redraw() {} };
      this.items.push(item);
      return item;
    }
  };
  const model = { pause: {}, glance: {}, playlistId: 'p', songId: 's', artwork: { width: 512, height: 512 } };
  const screen = createPlayingScreen({ kit }, { model, actions: {} });
  return { screen, model, ctx: kit.ctx, find: name => screen.parts.find(it => it.name === name) };
}

test('only phone portrait changes the baseline HUD coordinates', () => {
  function positions(id, portrait) {
    const { find } = playing(id, portrait);
    return ['hud-panel', 'hud-song-panel', 'hud-pause'].map(name => [find(name).x, find(name).y]);
  }
  const flat = [[202, 216], [1398, 351], [202, 444]];
  const vr = [[132, 216], [1468, 436], [132, 444]];
  assert.deepEqual(positions('desktop'), flat);
  assert.deepEqual(positions('mobile', false), flat);
  assert.deepEqual(positions('mobile', true), [[467, 41], [1133, 176], [467, 269]]);
  assert.deepEqual(positions('vr'), vr);
  assert.deepEqual(positions('vr', true), vr);
});

// The host frames the phone HUD on the live gameplay camera (game frameToCamera):
// the fitted layout frame fills the screen, so design pixels map linearly to it.
function portraitCamera() {
  return { camera: { worldToScreen() { assert.fail('portrait placement must not probe the camera'); } } };
}
for (const [W, H] of [[412, 810], [390, 844]]) test(`phone portrait cards at ${W}x${H}: fixed screen share, top gap equals side gap, at each HUD scale`, t => {
  globalThis.innerWidth = W; globalThis.innerHeight = H;
  t.after(() => { delete globalThis.innerWidth; delete globalThis.innerHeight; });
  const viewH = Math.max(1000, 648 / (W / H)), viewW = viewH * W / H, px = W / viewW;
  const s = ({ x, y }) => ({ x: (x - (800 - viewW / 2)) * px, y: (y - (500 - viewH / 2)) * px });
  for (const hudScale of [undefined, 1.1, 1.25, 1.4]) {
    const { screen, model, ctx, find } = playing('mobile', true);
    ctx.camera = portraitCamera();
    screen.update({ ...model, hudScale });
    const k = find('hud-score').hudScale, rim = 12;
    const score = find('hud-score'), song = find('hud-song'), pause = find('hud-pause');
    const left = s({ x: score.x - (score.w / 2 + rim) * k, y: score.y - (score.h / 2 + rim) * k });
    const leftEdge = s({ x: score.x + (score.w / 2 + rim) * k, y: 0 });
    const right = s({ x: song.x + (song.w / 2 + rim) * k, y: song.y - (song.h / 2 + rim) * k });
    assert.ok(Math.abs(left.x - .05 * W) < 1e-6, `side gap ${left.x}`);
    assert.ok(Math.abs(left.y - left.x) < 1e-6, `left top ${left.y} equals side ${left.x}`);
    assert.ok(Math.abs(right.y - left.y) < 1e-6, 'both cards share the top gap');
    assert.ok(Math.abs((W - right.x) - left.x) < 1e-6, 'right side gap mirrors left');
    assert.ok(Math.abs(leftEdge.x - left.x - .32 * W * (hudScale ?? 1)) < 1e-6, 'card width is a fixed share of the screen');
    assert.ok(pause.y > score.y && pause.x === score.x);
    for (const it of [score, song, pause, find('hud-song-progress')]) assert.equal(it.hudScale, k);
  }
});

test('desktop and VR ignore hudScale and the live camera', () => {
  for (const id of ['desktop', 'vr']) {
    const { screen, model, ctx, find } = playing(id);
    const before = ['hud-panel', 'hud-song-panel', 'hud-pause'].map(n => [find(n).x, find(n).y]);
    ctx.camera = portraitCamera(); ctx.worldAt = (x, y) => ({ x, y });
    screen.update({ ...model, hudScale: 1.4 });
    assert.deepEqual(['hud-panel', 'hud-song-panel', 'hud-pause'].map(n => [find(n).x, find(n).y]), before);
    assert.equal(find('hud-panel').hudScale, undefined);
  }
});

test('portrait moves both cards and pause higher and toward centre', () => {
  const flat = playing('desktop'), phone = playing('mobile');
  for (const name of ['hud-score', 'hud-song', 'hud-pause']) {
    const before = flat.find(name), after = phone.find(name);
    assert.ok(after.y < before.y);
    assert.ok(Math.abs(after.x - 800) < Math.abs(before.x - 800));
  }
});

test('VR ignores video updates while the native cards follow HUD yaw', () => {
  const { screen, model, ctx, find } = playing();
  const cards = [find('hud-panel'), find('hud-song-panel')];
  for (const card of cards) card.redraw = () => assert.fail('video must not redraw VR cards');
  const videoFrame = {
    readyState: 4, videoWidth: 1920, videoHeight: 1080,
    getVideoPlaybackQuality() { assert.fail('VR HUD must not track frames'); }
  };
  for (const yaw of [30, 60, 90, 150, 210, 0]) {
    ctx.cameraRotation = { yaw };
    ctx.worldAt = (x, y, depth) => ({ yaw, x, y, depth });
    screen.update({ ...model, videoFrame: yaw ? videoFrame : null });
    assert.equal(find('hud-center-video'), undefined);
    for (const card of cards) {
      assert.equal(card.y - card.h / 2, 60);
      assert.deepEqual(card.base.position, ctx.worldAt(card.x, card.y, card.depth));
    }
  }
});

test('VR song ticks repaint only the face band; a card change repaints the face once', () => {
  const { screen, model, find } = playing();
  assert.deepEqual(screen.parts.map(it => it.name), ['hud-panel', 'hud-song-panel', 'hud-pause']);
  const song = find('hud-song-panel');
  let bands = 0, cards = 0;
  song.redrawBand = () => bands++;
  song.redraw = () => cards++;
  screen.update({ ...model, progress: .001 });
  assert.deepEqual([bands, cards], [0, 0]);
  screen.update({ ...model, progress: 1 / 432 });
  assert.deepEqual([bands, cards], [1, 0]);
  screen.update({ ...model, progress: 1 / 432, time: '0:01' });
  assert.deepEqual([bands, cards], [2, 0], 'clock ticks never re-upload the whole song ink');
  screen.update({ ...model, progress: .5, time: '0:02', title: 'New' });
  assert.deepEqual([bands, cards], [2, 1], 'a card repaint carries its band');
});

test('desktop song progress repaints only the small strip, by visible distance', () => {
  const { screen, model, find } = playing('desktop');
  let draws = 0, cards = 0;
  find('hud-song-progress').redraw = () => { draws++; };
  find('hud-song').redraw = () => { cards++; };
  for (let i = 0; i <= 10; i++) screen.update({ ...model, progress: i / 10000 });
  assert.equal(draws, 0, 'under half a pixel on the 432-unit track');
  screen.update({ ...model, progress: 1 / 432 });
  assert.equal(draws, 1, 'small steps accumulate');
  screen.update({ ...model, progress: 1 / 432, time: '0:01' });
  assert.equal(draws, 2, 'time stays current');
  assert.equal(cards, 0, 'progress and clock ticks never re-upload the cover card');
  screen.update({ ...model, progress: 1 / 432, time: '0:01', artwork: {} });
  assert.equal(cards, 1, 'new cover is not deferred');
  assert.equal(draws, 2);
});

test('webcam refreshes the song card for live video and restores the cover on clear', () => {
  const { screen, model, find } = playing('flat');
  const videoFrame = { readyState: 4, videoWidth: 1920, videoHeight: 1080 };
  let redraws = 0;
  find('hud-song').redraw = () => { redraws++; };
  screen.update({ ...model, videoFrame });
  screen.update({ ...model, videoFrame });
  assert.equal(find('hud-center-video'), undefined);
  assert.equal(redraws, 2);
  screen.update(model);
  assert.equal(redraws, 3);
  screen.update(model);
  assert.equal(redraws, 3);
});
