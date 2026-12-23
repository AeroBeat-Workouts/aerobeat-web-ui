// @ts-check
// Source regression for the in-game video panel layout and rounded mask. Not pixel or headset evidence.
import assert from 'node:assert/strict';
import * as api from '@aerobeat/web-ui/video-panel';
import { FACE } from '../src/menu-kit/theme-materials.js';

const { VIDEO_PANEL, videoPanelLayout, videoPanelShowsVideo, roundedRectDistance, VIDEO_PANEL_FS } = api;

// 8542l: the panel takes the video's aspect and, unlike other common panels, has no inner margin: the video
// fills the whole panel up to the theme frame with the panel's own corner radius (no panel background shows).
assert.equal(VIDEO_PANEL.radius, 18);
assert.equal(VIDEO_PANEL.inset, 0, 'video player has no inner margin');
assert.equal(VIDEO_PANEL.contentRadius, VIDEO_PANEL.radius, 'video corners match the panel corner inside the frame');
const base = videoPanelLayout(1920, 1080);
assert.deepEqual([base.width, base.height], [512, 288], '16:9 fills the full panel width');
assert.deepEqual([base.content.x, base.content.y, base.content.width, base.content.height], [0, 0, base.width, base.height], 'video covers the whole panel');
assert.equal(base.content.width / base.content.height, 16 / 9, 'content opening is 16:9');
for (const [w, h] of [[1920, 1080], [1160, 480], [1080, 1920], [1440, 1080], [2560, 1080], [1000, 1000]]) {
  const { width, height, content, video } = videoPanelLayout(w, h);
  assert.deepEqual(video, { x: content.x, y: content.y, width: content.width, height: content.height }, `${w}x${h}: video fills the opening`);
  assert.ok(Math.abs(content.width / content.height - w / h) < 1e-9, `${w}x${h}: opening has the video aspect`);
  assert.ok(Math.abs(width - content.width - 2 * VIDEO_PANEL.inset) < 1e-9 && Math.abs(height - content.height - 2 * VIDEO_PANEL.inset) < 1e-9, `${w}x${h}: same rim all round`);
  assert.ok(width <= VIDEO_PANEL.width + 1e-9 && height <= VIDEO_PANEL.height + 1e-9, `${w}x${h}: never larger than the old panel`);
  assert.ok(Math.abs(width - VIDEO_PANEL.width) < 1e-9 || Math.abs(height - VIDEO_PANEL.height) < 1e-9, `${w}x${h}: as large as fits`);
  for (const [x, y] of [[content.x + 1, content.y + content.height / 2], [content.x + content.width - 1, content.y + content.height / 2], [content.x + content.width / 2, content.y + 1], [content.x + content.width / 2, content.y + content.height - 1]])
    assert.ok(videoPanelShowsVideo(videoPanelLayout(w, h), x, y), `${w}x${h}: video reaches every edge of the opening`);
}
assert.ok(videoPanelLayout(1160, 480).height < VIDEO_PANEL.height, 'a wide video gives a shorter panel');
assert.deepEqual(videoPanelLayout(0, 0), videoPanelLayout(1920, 1080), 'missing metadata uses 16:9');

// Rounded mask: corners of the opening are cut, edges and centre are video.
const { content } = base;
assert.ok(videoPanelShowsVideo(base, content.x + content.width / 2, content.y + content.height / 2));
assert.ok(videoPanelShowsVideo(base, content.x + content.width / 2, content.y + 0.5), 'top edge midpoint shows video');
assert.ok(!videoPanelShowsVideo(base, content.x + 0.5, content.y + 0.5), 'rounded corner hides video');
assert.ok(!videoPanelShowsVideo(base, content.x + content.width - 0.5, content.y + content.height - 0.5));
assert.ok(videoPanelShowsVideo(base, content.x + content.radius, content.y + content.radius), 'corner arc centre is inside');
assert.ok(!videoPanelShowsVideo(base, 4, 4), 'panel rim never shows video');
assert.equal(roundedRectDistance(0, 0, 10, 5, 2), -5);
assert.ok(Math.abs(roundedRectDistance(10, 5, 10, 5, 2) - (Math.SQRT2 * 2 - 2)) < 1e-12);

// The sign style must not stand in for the app's active panel or supply its own rim.
const app = {}, parent = {}, texture = {};
const unbind = api.bindVideoPanel(app, (...args) => args);
assert.deepEqual(api.createVideoPanel(app, parent, 3, texture), [parent, 3, texture, { width: VIDEO_PANEL.width, height: VIDEO_PANEL.height }]);
const wide = videoPanelLayout(1160, 480);
assert.deepEqual(api.createVideoPanel(app, parent, 3, texture, wide)[3], { width: wide.width, height: wide.height }, 'the kit builds the panel at the fitted size');
assert.throws(() => api.createVideoPanel({}, parent, 3, texture), /active menu kit/);
unbind();
assert.throws(() => api.createVideoPanel(app, parent, 3, texture), /active menu kit/);
assert.ok(VIDEO_PANEL_FS.includes(FACE), 'kit face controls panel clipping and paint');
assert.doesNotMatch(VIDEO_PANEL_FS, /uMode|uTime/, 'lighting belongs to the shared slab');
assert.match(VIDEO_PANEL_FS, /uContentRadius/);
console.log('PASS video panel: common panel sized to the video aspect (no background beside the video), rounded content mask, theme borders. Source-only.');
