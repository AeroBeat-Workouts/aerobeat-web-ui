// @ts-check
// Playing HUD only. The real host owns clocks, scoring, cues, world and pause work.
import { part, T, FONT, rr, glyph, coverDisc, palette, strokeWidth, disableTarget,
  movingPart, scrollMotion, attachScrollTicker, homeV2Chevron } from '../../menu-kit/index.js';

const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const opacity = value => Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;

/**
 * @param {{kit:object,menu?:object}} context Existing native host kit/runtime.
 * @param {{model:import('./playing-contracts.js').PlayingModel,actions:import('./playing-contracts.js').PlayingActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createPlayingScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions, offset = 0;
  const measure = document.createElement('canvas').getContext('2d');
  const hudWeight = weight => kit.metrics.id === 'vr' ? Math.max(700, weight) : weight;
  const widthOf = (value, size, weight = 700) => { measure.font = `${hudWeight(weight)} ${size}px ${FONT}`; return measure.measureText(value).width; };
  // Break long tokens too: IDs/localized labels must not force sub-floor fonts.
  function wrap(value, width, size, weight = 400) {
    if (value == null || value === '') return [];
    const out = []; let line = '';
    for (const word of String(value).split(/\s+/)) {
      if (line && widthOf(`${line} ${word}`, size, weight) <= width) { line += ` ${word}`; continue; }
      if (line) out.push(line); line = '';
      for (const char of Array.from(word)) {
        if (line && widthOf(line + char, size, weight) > width) { out.push(line); line = ''; }
        line += char;
      }
    }
    if (line) out.push(line); return out;
  }
  function geometry(s) {
    const m = kit.metrics, L = kit.layout, min = m.TEXT_MIN, title = Math.max(30, min);
    const w = Math.min(520, L.width - 2 * L.inset);
    let x = m.id === 'mobile' ? L.centre.x : Math.max(L.left + L.inset + w / 2, Math.min(300, L.right - L.inset - w / 2));
    // Flat gameplay widens the camera while worldAt still uses menu design pixels.
    const camera = m.id === 'desktop' && kit.ctx.camera?.camera;
    if (camera && !camera.horizontalFov && camera.fov > 0 && camera.fov < 180 && camera.aspectRatio > 0) {
      const halfWidth = camera.aspectRatio * Math.tan(camera.fov * Math.PI / 360) / kit.ctx.pxAt(1);
      if (Number.isFinite(halfWidth)) x -= Math.max(0, halfWidth - L.width / 2);
    }
    const ink = [], put = (value, px, y, width, size, weight = 400, tone = 'muted', align = 'left') => {
      const lines = wrap(value, width, size, weight);
      lines.forEach((text, i) => ink.push({ text, x: px, y: y + i * size * 1.25, size, weight, tone, align }));
      return Math.max(0, lines.length - 1) * size * 1.25;
    };
    const positionW = s.position == null ? 0 : Math.min(180, widthOf(s.position, min, 400));
    const nameRoom = w - 72 - positionW;
    let extra = Math.max(put(s.playlist, 24, 44, nameRoom, title, 700, 'text'), put(s.position, w - 24, 44, 180, min, 400, 'muted', 'right'));
    const artY = 106 + extra;
    extra += put(s.title, 90, 102 + extra, w - 114, title, 700, 'text');
    extra += put(s.artist, 90, 134 + extra, w - 114, min);
    const trackY = 156 + extra;
    const dots = s.difficulty?.dots ?? [], difficultyLabel = s.difficulty?.label;
    const labelW = difficultyLabel == null ? 0 : Math.min(w - 48, widthOf(difficultyLabel, min, 400));
    const difficultyExtra = put(difficultyLabel, 24, 208 + extra, w - 48, min);
    const dotY = 199 + extra + difficultyExtra;
    const dotsW = dots.length * 28, timeW = s.time == null ? 0 : Math.min(170, widthOf(s.time, min, 400));
    const stackDots = labelW + 24 + dotsW > w - 48;
    const dotsX = stackDots ? 24 : 24 + labelW + 24;
    const dotCols = Math.max(1, Math.floor((w - 48 - (stackDots ? 0 : labelW + 24)) / 28));
    const dotRows = Math.ceil(dots.length / dotCols);
    extra += difficultyExtra + (stackDots && dots.length ? min * 1.5 : 0) + Math.max(0, dotRows - 1) * 28;
    const stackedTime = labelW + dotsW + 48 + timeW > w - 48;
    if (stackedTime && s.time != null) extra += min * 1.5;
    extra += put(s.time, w - 24, 208 + extra, stackedTime ? w - 48 : 170, min, 400, 'muted', 'right');
    extra += put(s.next, 24, 250 + extra, w - 48, min);
    // Independent score and song textures share one backing and one scroll region.
    const songH = Math.max(272, 250 + extra + min * .3 + 16);
    const scoreW = w - 48, statW = (scoreW - 24) / 2;
    const scoreSize = Math.max(m.BODY * 1.5, Math.min(128, scoreW / 5));
    const score = wrap(s.score, scoreW, scoreSize, 700), scoreLabel = wrap(s.scoreLabel, scoreW, Math.max(32, min));
    const statSize = Math.max(m.id === 'vr' ? 55 : 38.4, m.BODY);
    const labelSize = Math.max(m.id === 'vr' ? 34 : 25.6, min);
    const combo = wrap(s.combo, statW, statSize, 700), comboLabel = wrap(s.comboLabel, statW, labelSize);
    const multiplier = wrap(s.multiplier, statW, statSize, 700);
    const multiplierLabel = multiplier.length ? wrap(s.multiplierLabel ?? 'Multiplier', statW, labelSize) : [];
    const scoreTop = 16 + scoreLabel.length * Math.max(32, min) * 1.25;
    // Reserve the first live values without drawing unknowns or moving Pause mid-dwell.
    const statTop = scoreTop + Math.max(1, score.length) * scoreSize * 1.1 + 8;
    const valueTop = statTop + Math.max(comboLabel.length, multiplierLabel.length) * labelSize * 1.25;
    const scoreH = valueTop + Math.max(1, combo.length, multiplier.length) * statSize * 1.25 + 8;
    const contentH = scoreH + songH;
    const pauseLines = wrap(s.pause.label, w - 96, m.BODY, 700), pauseH = Math.max(88, m.TARGET_MIN, pauseLines.length * m.BODY * 1.25 + 24);
    const gap = Math.max(25, m.TARGET_GAP), safeTop = L.top + L.inset, safeBottom = L.bottom - L.inset;
    const panelH = Math.min(contentH, Math.max(m.TARGET_MIN * 2 + gap, safeBottom - safeTop - pauseH - gap));
    const y = safeTop + panelH / 2;
    const top = y - panelH / 2, scroll = contentH > panelH + .5;
    const viewH = panelH - (scroll ? m.TARGET_MIN + m.TARGET_GAP + 12 : 0), limit = Math.max(0, contentH - viewH);
    const stops = [0], stride = Math.max(m.TARGET_MIN, viewH - m.TARGET_GAP);
    for (let at = stride; at < limit; at += stride) stops.push(at);
    if (limit) stops.push(limit);
    const fbWidth = Math.min(620, L.width - 2 * L.inset), feedback = wrap(s.feedback?.label, fbWidth - 24, 84, 800);
    const feedbackH = Math.max(130, feedback.length * 105 + 25);
    // Exact source projection: no parallel camera or synthetic world plane.
    const panelDepth = -20 / kit.ctx.rayAt(x, top + scoreH / 2).z;
    const feedbackDepth = -14 / kit.ctx.rayAt(800, 600).z;
    const shape = [s.playlistId, s.songId, ...Object.values(m), L.left, L.right, L.top, L.bottom, w, x, y, panelH, contentH, viewH,
      pauseH, scoreH, panelDepth, fbWidth, feedbackH, feedbackDepth, dots.length];
    return { m, w, x, y, top, panelDepth, panelH, contentH, viewH, scroll, stops, ink, artY, trackY, dotY: dotY + (stackDots ? min * 1.5 : 0), dotsX, dotCols,
      pauseLines, pauseH, pauseY: top + panelH + gap + pauseH / 2, scoreSize, scoreH, scoreTop, statTop, valueTop, statSize, labelSize, songH,
      score, scoreLabel, combo, comboLabel, multiplier, multiplierLabel, fbWidth, feedbackH, feedbackDepth, feedback, shape };
  }
  function install(next, geo = geometry(next)) {
    const saved = offset; let candidate;
    try { candidate = buildBody(next, geo); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offset = saved; throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial, initialGeo) {
    let snapshot = initial, geo = initialGeo, dead = false, stopTick, feedback, panel, pause;
    const before = new Set(kit.items), owned = [], bindings = [], motions = new Set(), movers = new Set();
    const m = geo.m, ctx = { kit, menu };
    // At gameplay depth, muted labels lose contrast in the headset projection.
    const secondary = m.id === 'vr' ? palette.text : palette.mutedText;
    const blocked = () => snapshot.busy !== false || snapshot.disabled !== false || snapshot.pause.enabled !== true || snapshot.pause.disabled !== false || !actions.pause
      || typeof snapshot.playlistId !== 'string' || !snapshot.playlistId || typeof snapshot.songId !== 'string' || !snapshot.songId;
    const bind = (it, read) => { bindings.push({ it, read, previous: read() }); return it; };
    function paint(g, lines, x, first, size, { align = 'left', weight = 400, color = secondary, pitch = size * 1.25 } = {}) {
      lines.forEach((line, i) => T(g, line, x, first + i * pitch, { size, weight: hudWeight(weight), align, color }));
    }
    function appearance() {
      panel.fade = opacity(snapshot.glance.panelOpacity); pause.fade = opacity(snapshot.glance.pauseOpacity);
      const f = snapshot.feedback, show = f?.visible === true && f.label != null && Number.isFinite(f.scale) && f.scale > 0;
      feedback.hidden = !show; feedback.fade = show ? opacity(f.opacity) : 0;
      feedback.inner.setLocalScale(show ? f.scale : 1, show ? f.scale : 1, 1);
      feedback.feedbackLabel = f?.label ?? '';
    }
    function remove() {
      if (dead) return; dead = true; stopTick?.();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      motions.clear(); movers.clear(); bindings.length = 0;
    }
    try {
      panel = part(kit, 'hud-panel', geo.x, geo.y, geo.w, geo.panelH, undefined, undefined, { depth: geo.panelDepth, frontFacing: true });
      const score = bind(part(kit, 'hud-score', geo.x, geo.top + geo.scoreH / 2, geo.w, geo.scoreH, (g, W) => {
        const label = Math.max(32, m.TEXT_MIN);
        paint(g, geo.scoreLabel, W / 2, 16 + label, label, { align: 'center' });
        paint(g, geo.score, W / 2, geo.scoreTop + geo.scoreSize * .9, geo.scoreSize,
          { align: 'center', weight: 700, color: palette.text, pitch: geo.scoreSize * 1.1 });
        const stat = (x, title, value) => {
          paint(g, title, x, geo.statTop + geo.labelSize, geo.labelSize, { align: 'center' });
          paint(g, value, x, geo.valueTop + geo.statSize, geo.statSize, { align: 'center', weight: 700, color: palette.highlight });
        };
        stat(geo.multiplier.length ? W / 4 + 6 : W / 2, geo.comboLabel, geo.combo);
        stat(W * .75 - 6, geo.multiplierLabel, geo.multiplier);
      }, undefined, { kind: 'plate', noMat: true, panel, depth: panel.depth, hudPlate: true }),
      () => [snapshot.scoreLabel, snapshot.score, snapshot.comboLabel, snapshot.combo, snapshot.multiplierLabel, snapshot.multiplier]);
      feedback = bind(part(kit, 'hud-feedback', 800, 600, geo.fbWidth, geo.feedbackH, (g, W, H) => {
        const f = snapshot.feedback, color = f?.tone === 'muted' ? palette.mutedText : f?.tone === 'text' ? palette.text : palette.highlight;
        const first = (H - geo.feedback.length * 105) / 2 + 84;
        g.save(); g.font = `800 84px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
        g.lineJoin = 'round'; g.lineWidth = strokeWidth(12, m); g.strokeStyle = palette.panelFill;
        geo.feedback.forEach((line, i) => g.strokeText(line, W / 2, first + i * 105)); g.restore();
        paint(g, geo.feedback, W / 2, first, 84, { align: 'center', weight: 800, color });
      }, undefined, { noMat: true, kind: 'plate', depth: geo.feedbackDepth, order: 21, hudPlate: true, panel: false }), () => [snapshot.feedback?.label, snapshot.feedback?.tone]);
      const content = bind(kit.add({ kind: 'plate', noMat: true, name: 'hud-song', x: geo.x, y: geo.top + geo.scoreH + geo.songH / 2, w: geo.w, h: geo.songH, depth: panel.depth,
        draw: (g, W) => {
          for (const line of geo.ink) T(g, line.text, line.x, line.y, { size: line.size, weight: hudWeight(line.weight), align: line.align, color: line.tone === 'text' ? palette.text : secondary });
          if (snapshot.artwork != null) coverDisc(g, snapshot.artwork, 50, geo.artY, 26);
          rr(g, 24, geo.trackY, W - 48, 10, 5); g.fillStyle = palette.progressTrack; g.fill();
          if (snapshot.progress != null && Number.isFinite(snapshot.progress)) {
            const progress = Math.max(0, Math.min(1, snapshot.progress));
            if (progress > 0) { rr(g, 24, geo.trackY, (W - 48) * progress, 10, Math.min(5, (W - 48) * progress / 2)); g.fillStyle = palette.highlight; g.fill(); }
          }
          (snapshot.difficulty?.dots ?? []).forEach((value, i) => {
            if (value == null) return;
            g.beginPath(); g.arc(geo.dotsX + (i % geo.dotCols) * 28, geo.dotY + Math.floor(i / geo.dotCols) * 28, 9, 0, Math.PI * 2);
            if (value === true) { g.fillStyle = palette.highlight; g.fill(); }
            g.lineWidth = strokeWidth(1.5, m); g.strokeStyle = palette.disabled; g.stroke();
          });
        } }), () => [snapshot.playlist, snapshot.title, snapshot.artist, snapshot.position, snapshot.time, snapshot.next, snapshot.artwork, snapshot.progress, JSON.stringify(snapshot.difficulty)]);
      content.panel = panel;
      const viewport = { x: geo.x - geo.w / 2, y: geo.top, w: geo.w, h: geo.viewH }; content.scrollViewports = [viewport];
      score.scrollViewports = [viewport];
      const moveScore = movingPart(ctx, score, viewport, movers);
      const move = movingPart(ctx, content, viewport, movers);
      const motion = scrollMotion(menu, offset, geo.stops.length - 1, value => { offset = value; }, (value, busy) => {
        const at = Math.floor(value), last = geo.stops.length - 1;
        const position = value >= last ? geo.stops[last] : geo.stops[at] + (geo.stops[at + 1] - geo.stops[at]) * (value - at);
        moveScore(geo.x, geo.top + geo.scoreH / 2 - position, busy);
        move(geo.x, geo.top + geo.scoreH + geo.songH / 2 - position, busy);
        content.fade *= opacity(snapshot.glance.panelOpacity);
      }, motions, panel, { axis: 'y', viewports: [viewport], stops: geo.stops, owner: panel, depth: content.depth });
      if (geo.scroll) {
        const y = geo.top + geo.viewH + m.TARGET_GAP + m.TARGET_MIN / 2, stride = m.TARGET_MIN + m.TARGET_GAP;
        motion.arrows = ['up', 'down'].map((direction, i) => homeV2Chevron(ctx, `hud-${direction}`, geo.x + (i ? 1 : -1) * stride / 2, y, direction, false,
          () => { if (!dead && !removed) motion.move(i ? 1 : -1); }));
        motion.arrows.forEach(it => { it.panel = panel; movers.add(it); });
      }
      pause = bind(part(kit, 'hud-pause', geo.x, geo.pauseY, geo.w, geo.pauseH, (g, W, H) => {
        const first = (H - geo.pauseLines.length * m.BODY * 1.25) / 2 + m.BODY;
        glyph(g, 'pause', 32, H / 2, 13, palette.text);
        paint(g, geo.pauseLines, W / 2 + 14, first, m.BODY, { align: 'center', weight: 700, color: palette.text });
      }, (it, input) => {
        if (dead || removed || !it.alive || it.removing || it.hidden || it.disabled || blocked()) return;
        actions.pause?.(snapshot.playlistId, snapshot.songId, it, input);
      }, { depth: 1.55, label: snapshot.pause.label }), () => [snapshot.pause.label, blocked()]);
      disableTarget(menu, pause, Boolean(blocked())); appearance(); motion.reset(offset);
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      if (geo.scroll) stopTick = attachScrollTicker(menu, motions, movers);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned, matches(nextGeo) { return same(geo.shape, nextGeo.shape); },
      update(next, nextGeo) {
        snapshot = next; geo = nextGeo; appearance(); for (const motion of motions) motion.paint();
        disableTarget(menu, pause, Boolean(blocked())); pause.label = snapshot.pause.label;
        for (const b of bindings) { const values = b.read(); if (!same(values, b.previous)) { b.previous = values; b.it.redraw(); } }
      }, reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model);
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { const geo = geometry(next); if (current.matches(geo)) current.update(next, geo); else install(next, geo); } },
    remove() { if (!removed) { removed = true; current.remove(); } } };
}
