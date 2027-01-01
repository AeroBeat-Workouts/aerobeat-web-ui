// @ts-check
import { part, coverRect, fitText, wrapLines, FONT, rr, glyph, palette, strokeWidth, disableTarget, PANEL_FRAME_OUTSET } from '../../menu-kit/index.js';

const opacity = value => Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
function songMedia({ videoFrame, artwork }, vr) {
  return !vr && videoFrame && (videoFrame.readyState == null || videoFrame.readyState >= 2) ? videoFrame : artwork;
}

/**
 * @param {{kit:object,menu?:object}} context
 * @param {{model:import('./playing-contracts.js').PlayingModel,actions:import('./playing-contracts.js').PlayingActions}} options
 */
export function createPlayingScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current = buildPlaying(kit, menu, model, actions), removed = false, revealed = false, options;
  return {
    get parts() { return current.parts; },
    reveal(next) { if (!removed) { current.reveal(next); revealed = true; options = next; } },
    update(next) {
      if (removed) return;
      if (current.profile === kit.metrics.id && model.playlistId === next.playlistId && model.songId === next.songId
        && current.hasMedia === Boolean(songMedia(next, kit.metrics.id === 'vr'))) return current.update(next);
      const candidate = buildPlaying(kit, menu, next, actions);
      try { if (revealed) candidate.reveal(options); }
      catch (error) { candidate.remove(); throw error; }
      const previous = current;
      current = candidate; model = next;
      previous.remove();
    },
    remove() { if (!removed) { removed = true; current.remove(); } }
  };
}

// Phone portrait card width and outer gap, as fractions of the screen width
// (the Latest Flow look at 412x810 before the HUD followed the camera).
const PORTRAIT_CARD = .32, PORTRAIT_GAP = .05;
function buildPlaying(kit, menu, model, actions) {
  let state = model, removed = false;
  const m = kit.metrics, vr = m.id === 'vr', L = kit.layout;
  const meta = Math.max(m.TEXT_MIN, vr ? 38 : 28), title = meta + 8;
  const secondary = vr ? palette.text : palette.mutedText;
  const defaultField = { left: 400, right: 1200 };
  let field = model.playfield ?? defaultField;
  const w = vr ? 480 : Math.min(480, field.left - 60, 1540 - field.right);
  const portrait = !vr && m.phonePortrait;
  // Portrait looks down toward the platform. Keep the cards above the lane
  // and inside the narrower visible area of the gameplay camera.
  const inset = portrait ? 265 : 0;
  const gap = Math.max(28, m.TARGET_GAP), top = L.top + L.inset + 40 - (portrait ? 175 : 0);
  const scoreH = 312, pauseH = Math.max(88, m.TARGET_MIN);
  const hasMedia = Boolean(songMedia(model, vr));
  const artH = hasMedia ? Math.min(w - 48, Math.max(180, L.bottom - L.inset - top - 130 - 5 * meta)) : 0;
  const songH = artH + 130 + 5 * meta;
  const left = () => field.left - gap - w / 2 + inset;
  const right = () => field.right + gap + w / 2 - inset;
  // Phone portrait cards: null until placed against the live camera (see placePortrait).
  let portraitTop = null, portraitK = 1;
  const hudScale = () => portrait && Number.isFinite(state.hudScale) ? Math.min(2, Math.max(.5, state.hudScale)) : 1;
  const depth = (x, y, z = 20) => -z / kit.ctx.rayAt(x, y).z;
  const before = new Set(kit.items), parts = [];
  const blocked = () => state.busy !== false || state.disabled !== false || state.pause.enabled !== true || state.pause.disabled !== false || !actions.pause
    || typeof state.playlistId !== 'string' || !state.playlistId || typeof state.songId !== 'string' || !state.songId;
  function text(g, line, x, y, size, width, color = secondary, weight = 700, score = false) {
    if (line == null) return;
    fitText(g, line, x, y, { size, max: width, weight, align: 'center', color, score });
  }
  // Quantize the pulse so duplicate display updates don't upload the plate again.
  function pulse(snapshot) {
    if (!Number.isFinite(snapshot.beatPhase)) return 0;
    return fever(snapshot) * Math.round(10 * (1 - snapshot.beatPhase) ** 3);
  }
  function fever({ feverIntensity, multiplier }) {
    return Number.isFinite(feverIntensity) ? opacity(feverIntensity) : Number(multiplier === 'x8' || multiplier === '×8');
  }
  function rainbow(g, center, width) {
    const ink = g.createLinearGradient(center - width / 2, 0, center + width / 2, 0);
    ['#ff8585', '#ffbb65', '#fff36b', '#76ffb5', '#74eaff', '#b4a3ff', '#ff99ec']
      .forEach((color, i) => ink.addColorStop(i / 6, color));
    return ink;
  }
  function feverText(g, line, x, y, size, width, color, intensity, span, weight = 700, score = false) {
    if (intensity < 1) text(g, line, x, y, size, width, color, weight, score);
    if (!intensity) return;
    g.save(); g.globalAlpha = intensity;
    text(g, line, x, y, size, width, rainbow(g, x, Math.min(width, span)), weight, score);
    g.restore();
  }
  function drawScore(g, W) {
    text(g, state.scoreLabel, W / 2, 57, meta, W - 48);
    feverText(g, state.score, W / 2, 157, 96 + pulse(state), W - 48, palette.text, fever(state), (state.score?.length ?? 1) * 54, 700, true);
    const stat = (x, label, value) => {
      text(g, label, x, 212, meta, W / 2 - 26);
      text(g, value, x, 282, 60, W / 2 - 26, palette.highlightText);
    };
    stat(W / 4, state.comboLabel, state.combo);
    if (state.multiplier != null) stat(3 * W / 4, state.multiplierLabel ?? 'Multiplier', state.multiplier);
  }
  // Playlist Complete ECG, scaled to fit between the artist and clock.
  const waves = [[.045, -.32, .039], [.121, 1, .046], [.205, -.55, .043], [.435, .25, .09], [.865, .18, .064]];
  function drawHeartbeat(g, x, y, width, fill, beat) {
    const ink = g.createLinearGradient(x, y, x + width, y);
    for (let i = 0; i <= 12; i++) ink.addColorStop(i / 12, `hsl(${325 - i * 26},98%,69%)`);
    g.save();
    g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = ink;
    g.shadowColor = '#62F4F6'; g.shadowBlur = 10 * beat;
    g.beginPath(); g.moveTo(x, y);
    for (let i = 1; i <= 256; i++) {
      const phase = (i % 64) / 64;
      let value = 0;
      for (const [center, height, spread] of waves) value += height * Math.exp(-(((phase - center) / spread) ** 2));
      g.lineTo(x + width * i / 256, y - (12 + 10 * beat) * value);
    }
    g.stroke();
    g.fillStyle = ink; g.fillRect(x, y - 3, fill, 6);
    g.beginPath(); g.arc(x + fill, y, 9, 0, Math.PI * 2); g.strokeStyle = palette.text; g.stroke();
    g.restore();
  }
  let measuredTitle, lines = [];
  function drawSong(g, W) {
    const frame = state.videoFrame, media = songMedia(state, vr);
    const width = W - 48;
    // The plate width is fixed for this screen. Don't rewrap on every video frame.
    if (measuredTitle !== state.title) {
      measuredTitle = state.title;
      lines = wrapLines(g, state.title ?? '', width, { size: m.TEXT_MIN, weight: 700 });
      if (lines.length > 3) lines = [lines[0], lines[1], lines.slice(2).join(' ')];
    }
    const pitch = Math.ceil(m.TEXT_MIN * 1.25);
    const mediaRoom = artH - Math.max(0, (lines.length - 1) * pitch + m.TEXT_MIN - title);
    if (media?.coverTexture) {
      const side = Math.min(width, mediaRoom);
      coverRect(g, media, (W - side) / 2, 24 + (mediaRoom - side) / 2, side, side, 28);
    } else if (media) {
      const sw = media.videoWidth || media.width, sh = media.videoHeight || media.height;
      if (sw && sh) {
        const aspect = media === frame ? 16 / 9 : 1;
        const mediaW = Math.min(width, mediaRoom * aspect), mediaH = mediaW / aspect;
        // Video keeps its source aspect inside the rounded opening; artwork still fills it.
        const scale = (media === frame ? Math.min : Math.max)(mediaW / sw, mediaH / sh);
        g.save(); rr(g, (W - mediaW) / 2, 24 + (mediaRoom - mediaH) / 2, mediaW, mediaH, 28); g.clip();
        g.drawImage(media, (W - sw * scale) / 2, 24 + (mediaRoom - sh * scale) / 2, sw * scale, sh * scale); g.restore();
      }
    }
    // Wrapped titles normally borrow space from the art. Keep their first line inset without it.
    const y = Math.max(artH + 46 + title, 24 + (lines.length - 1) * pitch + m.TEXT_MIN);
    if (lines.length <= 1) text(g, state.title, W / 2, y, title, width, palette.text);
    else lines.forEach((line, i) => text(g, line, W / 2, y - (lines.length - 1 - i) * pitch, m.TEXT_MIN, width, palette.text));
    text(g, state.artist, W / 2, y + meta * 1.25, meta, width);
    const track = y + meta * 1.25 + 23;
    placeProgress(track);
    const row = track + 2.4 * meta + 28, label = state.difficulty?.label;
    const dots = (state.difficulty?.dots ?? []).filter(active => active != null);
    const span = dots.length ? 20 + (dots.length - 1) * 29 : 0;
    const spacing = label && span ? 16 : 0, available = width - span - spacing;
    g.save(); g.font = `700 ${meta}px ${FONT}`;
    const word = Math.min(available, g.measureText(label ?? '').width);
    g.restore();
    const start = (W - word - spacing - span) / 2;
    text(g, label, start + word / 2, row, meta, available);
    dots.forEach((active, i) => {
      g.beginPath(); g.arc(start + word + spacing + 10 + i * 29, row - meta * .35, 10, 0, Math.PI * 2);
      if (active) { g.fillStyle = palette.highlight; g.fill(); }
      g.lineWidth = strokeWidth(2, m); g.strokeStyle = palette.disabled; g.stroke();
    });
  }
  // The progress bar and clock tick ~5x/s. They live on a narrow band so a tick
  // uploads only that strip, not the whole cover card: an overlay plate on flat
  // screens, a band texture inside the VR face draw. The band starts on an
  // 8-unit grid so its texels (and mips) line up with the card's.
  const clock = vr ? 46 : meta, bandH = 8 * Math.ceil((48 + meta + 31 + clock * .4 + 8) / 8);
  let trackY = null, bandTop = 0, progress = null;
  function placeProgress(track) {
    if (track === trackY) return;
    trackY = track; bandTop = 8 * Math.floor((track - 40) / 8);
    if (!progress) return;
    progress.y = portraitTop === null ? top + bandTop + bandH / 2 : portraitTop + (bandTop + bandH / 2) * portraitK;
    progress.base.copy(kit.ctx.worldAt(progress.x, progress.y, progress.depth));
    progress.redraw();
  }
  function drawProgress(g, W, track) {
    const width = W - 48;
    const fill = width * opacity(state.progress);
    const intensity = fever(state);
    g.save();
    if (intensity < 1) {
      g.globalAlpha = 1 - intensity;
      rr(g, 24, track, width, 10, 5); g.fillStyle = palette.progressTrack; g.fill();
      if (fill) { rr(g, 24, track, fill, 10, Math.min(5, fill / 2)); g.fillStyle = palette.highlight; g.fill(); }
    }
    if (intensity) {
      g.globalAlpha = intensity;
      drawHeartbeat(g, 24, track + 5, width, fill, pulse(state) / 10);
    }
    g.restore();
    text(g, state.time, W / 2, track + meta + 23, clock, width);
  }
  function remove() {
    if (removed) return; removed = true;
    for (const it of parts) { disableTarget(menu, it, true); kit.remove(it); }
  }
  try {
    function group(name, key, x, h, draw, z = 20, hudBand) {
      const y = top + h / 2;
      const panel = part(kit, name, x, y, w, h, undefined, undefined, {
        depth: depth(x, y, z), frontFacing: true,
        ...(vr && { reuseTexture: true, hudInk: draw, hudBand, fade: opacity(state.glance.panelOpacity) })
      });
      if (vr) return { panel, plate: panel };
      const plate = part(kit, key, x, y, w, h, draw, undefined, { kind: 'plate', noMat: true, panel, depth: panel.depth, reuseTexture: true });
      return { panel, plate };
    }
    const score = group('hud-panel', 'hud-score', left(), scoreH, drawScore);
    // At 20 m the flat song card crosses the water at Level. Keep world depth for hands.
    const song = group('hud-song-panel', 'hud-song', right(), songH, drawSong, vr ? 20 : 12, {
      rect: () => trackY == null ? null : [bandTop, bandH],
      draw: (g, W) => { if (trackY != null) drawProgress(g, W, trackY - bandTop); } });
    if (!vr) progress = part(kit, 'hud-song-progress', right(), top + bandTop + bandH / 2, w, bandH,
      (g, W) => { if (trackY != null) drawProgress(g, W, trackY - bandTop); }, undefined,
      { kind: 'plate', noMat: true, panel: song.panel, depth: song.panel.depth, reuseTexture: true });
    const pause = part(kit, 'hud-pause', left(), top + scoreH + gap + pauseH / 2, w, pauseH, (g, W, H) => {
      if (vr) {
        g.save(); g.translate(44, H / 2);
        g.lineWidth = 5; g.lineCap = 'round'; g.strokeStyle = palette.text;
        g.beginPath(); g.moveTo(0, -31); g.lineTo(0, -13);
        g.moveTo(-9, -22); g.lineTo(0, -13); g.lineTo(9, -22); g.stroke();
        g.beginPath(); g.moveTo(-16, 0); g.lineTo(16, 0);
        g.moveTo(0, 0); g.lineTo(0, 16); g.moveTo(-21, 23);
        g.quadraticCurveTo(0, 9, 21, 23); g.stroke(); g.restore();
      } else glyph(g, 'pause', 32, H / 2, 13, palette.text);
      text(g, state.pause.label, W / 2 + (vr ? 32 : 14), H / 2 + meta * .35, meta, W - 96, palette.text);
    }, vr ? undefined : (it, input) => {
      if (removed || !it.alive || it.removing || it.hidden || it.disabled || blocked()) return;
      actions.pause?.(state.playlistId, state.songId, it, input);
    }, { depth: vr ? score.panel.depth : 1.55, panel: vr ? score.panel : undefined, frontFacing: true, label: state.pause.label });
    // VR hit words belong to the renderer. Only flat screens need feedback plates.
    const feedbackY = 400;
    // A supplied pair is authoritative: an expired side must not revive the single grade.
    const grade = (snapshot, side) => {
      const f = snapshot.feedbackBySide ? snapshot.feedbackBySide[side] : snapshot.feedback;
      return f?.side === side ? f : null;
    };
    const words = (vr ? [] : ['left', 'right']).map(side => {
      const key = side === 'left' ? 'hud-feedback' : 'hud-feedback-right';
      const feedback = part(kit, key, 800, feedbackY, 420, 130, (g, W, H) => drawWord(g, W, H, side),
        undefined, { noMat: true, kind: 'plate', depth: depth(800, feedbackY, 14), order: 21, reuseTexture: true, panel: false });
      return { side, feedback };
    });
    function rainbowWord(snapshot, f) { return f?.label && f.label !== 'Miss' ? fever(snapshot) : 0; }
    function drawWord(g, W, H, side) {
      const f = grade(state, side); if (!f?.label) return;
      g.save(); g.font = `800 84px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      const intensity = rainbowWord(state, f), span = intensity && g.measureText(f.label).width;
      const color = f.tone === 'muted' ? palette.mutedText : f.tone === 'text' ? palette.text : palette.highlight;
      g.lineJoin = 'round'; g.lineWidth = strokeWidth(12, m); g.strokeStyle = palette.panelFill;
      g.strokeText(f.label, W / 2, H / 2 + 31); g.restore();
      feverText(g, f.label, W / 2, H / 2 + 31, 84, W - 24, color, intensity, span, 800);
    }
    for (const it of kit.items) if (!before.has(it) && !it.keep) parts.push(it);
    const hudItems = vr ? [score.panel, song.panel, pause] : [score.panel, score.plate, song.panel, song.plate, progress, pause];
    // Phone portrait: the host draws the HUD on the live gameplay camera's screen
    // (Flow/Boxing pose, pitch, FOV and camTune), and the fitted layout frame fills
    // that screen. Size and place cards in that visible frame: each card is
    // PORTRAIT_CARD of the screen width, inset PORTRAIT_GAP from the side and the
    // same distance from the top. hudScale grows them from their outer top corners.
    function placePortrait() {
      const aspect = globalThis.innerWidth / globalThis.innerHeight;
      if (!(Number.isFinite(aspect) && aspect > 0)) return;
      const rim = PANEL_FRAME_OUTSET, viewH = Math.max(L.height, L.width / aspect), viewW = viewH * aspect;
      const k = PORTRAIT_CARD * viewW / (w + 2 * rim) * hudScale(), g = PORTRAIT_GAP * viewW;
      const outer = 800 - viewW / 2 + g, outerRight = 800 + viewW / 2 - g, frameTop = 500 - viewH / 2 + g;
      portraitK = k; portraitTop = frameTop + rim * k;
      score.panel.x = score.plate.x = pause.x = outer + (rim + w / 2) * k;
      song.panel.x = song.plate.x = progress.x = outerRight - (rim + w / 2) * k;
      score.panel.y = score.plate.y = portraitTop + scoreH * k / 2;
      song.panel.y = song.plate.y = portraitTop + songH * k / 2;
      progress.y = portraitTop + (bandTop + bandH / 2) * k;
      pause.y = portraitTop + (scoreH + gap + pauseH / 2) * k;
      for (const it of hudItems) {
        if (it.hudScale !== k) { it.hudScale = k; it.root.setLocalScale(it.px * k, it.px * k, it.px * k); }
      }
    }
    function update(next) {
      if (removed) return;
      const old = state; state = next;
      field = next.playfield ?? defaultField;
      score.panel.x = score.plate.x = pause.x = left(); song.panel.x = song.plate.x = right();
      if (progress) progress.x = song.panel.x;
      if (portrait) placePortrait();
      score.panel.fade = song.panel.fade = opacity(state.glance.panelOpacity); pause.fade = opacity(state.glance.pauseOpacity);
      disableTarget(menu, pause, Boolean(blocked())); pause.label = state.pause.label;
      for (const { side, feedback } of words) {
        const f = grade(state, side), previous = grade(old, side);
        const show = f?.visible === true && f.label && Number.isFinite(f.scale) && f.scale > 0;
        // Reserve half the word plus outline and gutter inside the lane edge.
        feedback.x = side === 'left' ? field.left + 145 : field.right - 145;
        feedback.y = feedbackY;
        feedback.depth = depth(feedback.x, feedback.y, 14);
        feedback.base.copy(kit.ctx.worldAt(feedback.x, feedback.y, feedback.depth));
        feedback.hidden = !show; feedback.fade = show ? opacity(f.opacity) : 0;
        feedback.inner.setLocalScale(show ? f.scale : 1, show ? f.scale : 1, 1);
        feedback.feedbackLabel = f?.label ?? '';
        if (previous?.label !== f?.label || previous?.tone !== f?.tone
          || rainbowWord(old, previous) !== rainbowWord(state, f)) feedback.redraw();
      }
      for (const item of hudItems) {
        item.base.copy(kit.ctx.worldAt(item.x, item.y, item.depth));
      }
      pause.gestureHold = opacity(state.pause.holdProgress);
      if (old.pause.label !== state.pause.label || old.pause.enabled !== state.pause.enabled || old.pause.disabled !== state.pause.disabled) pause.redraw();
      const changed = keys => keys.some(key => old[key] !== state[key]);
      const feverChanged = fever(old) !== fever(state) || pulse(old) !== pulse(state);
      const progressPixel = value => Math.round((w - 48) * opacity(value));
      const tick = feverChanged || progressPixel(old.progress) !== progressPixel(state.progress) || changed(['time']);
      // VR faces repaint only their ink; the glance dim is a material uniform.
      if (feverChanged || changed(['scoreLabel', 'score', 'comboLabel', 'combo', 'multiplierLabel', 'multiplier'])) score.plate.redraw(undefined, true);
      // A card repaint also repaints its VR band, so a tick needs nothing more.
      if ((!vr && (state.videoFrame || old.videoFrame)) || changed(['title', 'artist', 'artwork'])
        || (old.difficulty !== state.difficulty && JSON.stringify(old.difficulty) !== JSON.stringify(state.difficulty))) song.plate.redraw(undefined, true);
      else if (vr && tick) song.panel.redrawBand();
      if (progress && tick) progress.redraw();
    }
    update(model);
    return { profile: m.id, hasMedia, parts, update, reveal(options) { if (!removed) kit.reveal(parts, options); }, remove };
  } catch (error) {
    for (const it of kit.items) if (!before.has(it) && !it.keep && !parts.includes(it)) parts.push(it);
    remove(); throw error;
  }
}
