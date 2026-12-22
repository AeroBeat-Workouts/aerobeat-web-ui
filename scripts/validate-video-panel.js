// @ts-check
// Source regression for the in-game video panel layout and rounded mask. Not pixel or headset evidence.
import assert from 'node:assert/strict';
import * as api from '@aerobeat/web-ui/video-panel';
import { frameMode } from '../src/menu-kit/theme-materials.js';

const { VIDEO_PANEL, videoPanelLayout, videoPanelShowsVideo, videoPanelStyle, roundedRectDistance, paintVideoPanel, VIDEO_PANEL_FS } = api;

// Common-panel geometry: the shared 18 px corner, and a 16:9 content opening.
assert.equal(VIDEO_PANEL.radius, 18);
const base = videoPanelLayout(1920, 1080);
assert.equal(base.content.width / base.content.height, 16 / 9, 'content opening is 16:9');
assert.deepEqual(base.video, { x: base.content.x, y: base.content.y, width: base.content.width, height: base.content.height }, '16:9 video fills the opening');

// Other aspects are fitted inside the opening and centred; the panel itself never changes.
for (const [w, h] of [[1080, 1920], [1440, 1080], [2560, 1080], [1000, 1000]]) {
  const { width, height, content, video } = videoPanelLayout(w, h);
  assert.deepEqual([width, height], [VIDEO_PANEL.width, VIDEO_PANEL.height]);
  assert.ok(Math.abs(video.width / video.height - w / h) < 1e-9, `${w}x${h}: aspect kept`);
  assert.ok(video.x >= content.x - 1e-9 && video.y >= content.y - 1e-9, `${w}x${h}: inside content`);
  assert.ok(video.x + video.width <= content.x + content.width + 1e-9 && video.y + video.height <= content.y + content.height + 1e-9);
  assert.ok(Math.abs(video.width - content.width) < 1e-9 || Math.abs(video.height - content.height) < 1e-9, `${w}x${h}: touches two sides`);
  assert.ok(Math.abs(video.x + video.width / 2 - (content.x + content.width / 2)) < 1e-9 && Math.abs(video.y + video.height / 2 - (content.y + content.height / 2)) < 1e-9, 'centred');
}
// Missing dimensions (metadata not loaded yet) fall back to the opening.
assert.deepEqual(videoPanelLayout(0, 0).video, videoPanelLayout(1920, 1080).video);

// Rounded mask: corners of the opening are cut, edges and centre are video.
const { content } = base;
assert.ok(videoPanelShowsVideo(base, content.x + content.width / 2, content.y + content.height / 2));
assert.ok(videoPanelShowsVideo(base, content.x + content.width / 2, content.y + 0.5), 'top edge midpoint shows video');
assert.ok(!videoPanelShowsVideo(base, content.x + 0.5, content.y + 0.5), 'rounded corner hides video');
assert.ok(!videoPanelShowsVideo(base, content.x + content.width - 0.5, content.y + content.height - 0.5));
assert.ok(videoPanelShowsVideo(base, content.x + content.radius, content.y + content.radius), 'corner arc centre is inside');
assert.ok(!videoPanelShowsVideo(base, 4, 4), 'panel rim never shows video');
const tall = videoPanelLayout(1080, 1920);
assert.ok(!videoPanelShowsVideo(tall, tall.content.x + 4, tall.content.y + tall.content.height / 2), 'pillarbox bar shows panel, not video');
assert.equal(roundedRectDistance(0, 0, 10, 5, 2), -5);
assert.ok(Math.abs(roundedRectDistance(10, 5, 10, 5, 2) - (Math.SQRT2 * 2 - 2)) < 1e-12);

// Theme mapping matches each world's common panel border.
assert.deepEqual([videoPanelStyle('aqua').border, videoPanelStyle('winter').border, videoPanelStyle('newyear').border], ['glass-bubble', 'christmas-lights', 'gold-sparkle']);
assert.equal(videoPanelStyle('winter').mode, frameMode('christmas-lights'));
assert.equal(videoPanelStyle('newyear').mode, frameMode('gold-sparkle'));
assert.equal(videoPanelStyle('aqua').mode, 0, 'Aqua glass rim is static');
assert.equal(videoPanelStyle('unknown').border, 'glass-bubble');

// Painting records the themed fill, the rounded outline and the rim, in panel pixels.
const calls = [];
const g = new Proxy({}, { get: (_, key) => key === 'createLinearGradient' ? () => ({ addColorStop() {} }) : (...args) => calls.push([key, ...args]), set: (_, key, value) => { calls.push(['set', key, value]); return true; } });
paintVideoPanel(/** @type {any} */ (g), 'winter', 2);
assert.deepEqual(calls.find(([key]) => key === 'setTransform'), ['setTransform', 2, 0, 0, 2, 0, 0]);
assert.ok(calls.some(([key, k, v]) => key === 'set' && k === 'fillStyle' && v === '#123E8C'), 'Winter surface');
assert.ok(calls.some(([key, x, y, w, h, r]) => key === 'roundRect' && x === 0 && y === 0 && w === VIDEO_PANEL.width && h === VIDEO_PANEL.height && r === 18), 'rounded outer panel');
assert.ok(calls.filter(([key]) => key === 'ellipse').length > 20, 'Christmas bulbs painted');
assert.match(VIDEO_PANEL_FS, /uContentRadius/);
console.log('PASS video panel: fixed 16:9 common panel, fitted letterbox/pillarbox per aspect, rounded content mask, theme borders. Source-only.');
