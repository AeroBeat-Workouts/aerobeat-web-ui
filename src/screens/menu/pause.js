// @ts-check
// Source-authored Pause body. Hosts retain the run, audio services and outcomes.
import { part, text, T, FONT, rr, glyph, fitText, wrapLines, coverDisc, palette, disableTarget,
  movingPart, scrollMotion, attachScrollTicker, homeV2Chevron } from '../../menu-kit/index.js';

const INNER = 25, PAD = 45;
const BUTTONS = [['resume', 'pause-resume', 'resume'], ['restartSong', 'pause-restart', 'restart'],
  ['nextSong', 'pause-next', 'skip'], ['recalibrate', 'pause-recalibrate', 'calibrate']];

/**
 * @param {{kit:object,menu?:object}} context Existing native runtime only.
 * @param {{model:import('./pause-contracts.js').PauseModel,actions:import('./pause-contracts.js').PauseActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createPauseScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions, offset = 0;
  const measure = document.createElement('canvas').getContext('2d');
  const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
  const widthOf = (value, size, weight = 700) => { measure.font = `${weight} ${size}px ${FONT}`; return measure.measureText(value).width; };
  function geometry(s) {
    const m = kit.metrics, L = kit.layout, c = L.centre;
    if (s.resumeCountdown) return { shape: ['resume', L.width, L.height], x: L.width / 2, y: L.height / 2 };
    // Workout phones have neither navigation bar. Keep only the outer frame inset.
    const phone = m.phonePortrait, w = Math.min(900, m.id === 'mobile' ? c.w : L.width - 2 * L.inset);
    const h = phone ? L.height - 2 * L.inset : Math.min(650, c.h);
    const y = phone ? L.top + L.height / 2 : Math.max(c.top + h / 2, Math.min(523, c.bottom - h / 2)), top = y - h / 2;
    const cellW = (w - INNER * 3) / 2, secondary = Math.round((m.BODY + m.TEXT_MIN) / 2);
    const stackedSong = w < 760, songH = stackedSong ? Math.max(130, 126 + secondary * 2.6) : 130;
    const firstRow = Math.max(250, 95 + songH + m.TARGET_GAP);
    const labelRoom = cellW - 2 * m.TARGET_MIN - 63;
    const stackedAudio = s.channels.some(channel => widthOf(channel.label, m.TEXT_MIN) > labelRoom);
    const audioLabelRoom = stackedAudio ? cellW - 40 : labelRoom;
    const small = Math.max(30, m.TEXT_MIN);
    const audioSize = s.channels.every(channel => widthOf(channel.label, small) <= audioLabelRoom) ? small : m.TEXT_MIN;
    const audioH = stackedAudio ? 32 + audioSize * 1.3 + m.TARGET_MIN : m.TARGET_MIN;
    // Share the remaining height across four full-width actions and Exit (the same button size when Next song is left out).
    // Desktop rows hold two actions; Workout Interrupted shows only its main action.
    const shown = BUTTONS.map(([action], i) => s.controls[action] ? i : -1).filter(i => i >= 0);
    const actions = shown.length, desktopRows = shown.length ? Math.floor(shown[shown.length - 1] / 2) + 1 : 0;
    const controlH = phone ? Math.floor((h - firstRow - audioH - INNER - 6 * m.TARGET_GAP) / 5) : m.TARGET_MIN;
    const rowPitch = phone ? controlH + m.TARGET_GAP : Math.max(100, m.TARGET_MIN + m.TARGET_GAP);
    const audioTop = firstRow + rowPitch * (phone ? actions : desktopRows);
    const exitTop = phone ? h - INNER - controlH : Math.min(550, h - INNER - m.TARGET_MIN), divider = exitTop - m.TARGET_GAP;
    const start = 25, contentEnd = audioTop + audioH;
    const scroll = contentEnd > divider, viewportH = Math.max(m.TARGET_MIN, divider - start - (scroll ? m.TARGET_MIN + m.TARGET_GAP : 0));
    const limit = Math.max(0, contentEnd - start - viewportH), stops = [0];
    for (const at of [25, 95, firstRow, firstRow + rowPitch, audioTop]) {
      const end = at === 25 ? 90 : at === 95 ? 95 + songH : at === audioTop ? audioTop + audioH : at + m.TARGET_MIN;
      for (let n = at - start; n < end - start; n += Math.max(m.TARGET_MIN, viewportH - m.TARGET_GAP)) {
        const next = Math.min(limit, n); if (next > stops[stops.length - 1]) stops.push(next);
      }
    }
    if (limit > stops[stops.length - 1]) stops.push(limit);
    const shape = [s.playlist.id, s.song.id, Boolean(s.controls.nextSong), Boolean(s.title), ...BUTTONS.map(([action]) => Boolean(s.controls[action])), ...s.channels.map(channel => channel.id), ...Object.values(m),
      L.width, L.height, c.x, c.y, c.w, c.h, c.top, c.bottom, w, h, y, songH, firstRow, rowPitch, audioH, stackedAudio, scroll, viewportH, exitTop];
    return { m, controlH, x: c.x, y, top, w, h, cellW, secondary, stackedSong, songH, firstRow, rowPitch,
      audioTop, audioH, audioSize, audioLabelRoom, stackedAudio, exitTop, divider, start, viewportH, scroll, stops, shape };
  }
  function install(next, geo = geometry(next)) {
    const saved = offset; let candidate;
    try { candidate = buildBody(next, geo); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offset = saved; throw error; }
    const prior = current; current = candidate;
    // Skip the normal panel exit animation so it cannot overlap the first digit.
    if (next.resumeCountdown && prior) for (const item of prior.parts) item.show = 0;
    prior?.remove();
  }
  function buildCountdown(value, geo) {
    const circle = kit.add({ kind: 'plate', noMat: true, name: 'resume-countdown', x: geo.x, y: geo.y,
      w: 200, h: 200, depth: 1.7, overlay: kit.metrics?.id !== 'vr', draw(g, W, H) {
        const x = W / 2, y = H / 2, r = x - 2, start = -Math.PI / 2;
        g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = palette.progressTrack; g.fill();
        g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, start, start + Math.PI * 2 * value.progress);
        g.fillStyle = palette.highlight; g.fill();
        g.beginPath(); g.arc(x, y, r * .76, 0, Math.PI * 2); g.fillStyle = palette.panelFill; g.fill();
        if (value.label != null) text(g, value.label, x, y + 35, { size: 100, align: 'center', color: palette.text });
      } });
    return { parts: [circle], matches: next => same(geo.shape, next.shape),
      update({ resumeCountdown: next }) {
        if (value.label === next.label && value.progress === next.progress) return;
        value = next; circle.redraw();
      }, reveal() { kit.reveal([circle], { delay: 0 }); circle.show = 1; },
      remove() { circle.show = 0; kit.remove(circle); } };
  }
  function buildBody(initial, initialGeometry) {
    if (initial.resumeCountdown) return buildCountdown(initial.resumeCountdown, initialGeometry);
    let snapshot = initial, geo = initialGeometry, dead = false, stopTick, panel, motion;
    const before = new Set(kit.items), owned = [], bindings = [], moving = new Set(), motions = new Set();
    const m = geo.m, { TARGET_MIN: target, TEXT_MIN: min, BODY } = m;
    // Full-height Pause intersects the ocean at normal menu depth. Bring all
    // layers and hit planes forward together; the kit scales pixels by depth.
    // Flat Pause draws over frozen gameplay: a note near the camera must not
    // cover it (overlay skips the depth test). VR keeps true stereo depth.
    const flat = m.id !== 'vr', near = m.phonePortrait ? .75 : 1;
    const bodyKit = flat ? { ...kit, add: spec => kit.add({ ...spec, overlay: true, depth: spec.depth * near }) } : kit;
    const ctx = { kit: bodyKit, menu };
    const viewport = { x: geo.x - geo.w / 2 + INNER, y: geo.top + geo.start, w: geo.w - INNER * 2, h: geo.viewportH };
    const blocked = (action, channel) => {
      if (snapshot.busy !== false || snapshot.disabled !== false || !actions[action]) return true;
      const value = channel == null ? snapshot.controls[action] : snapshot.channels[channel];
      return value.enabled !== true || value.disabled !== false || (channel != null && value[action === 'decreaseAudio' ? 'canDecrease' : 'canIncrease'] !== true);
    };
    const select = (action, channel) => (it, input) => {
      if (dead || removed || it.disabled || blocked(action, channel)) return;
      if (channel == null) actions[action]?.(snapshot.playlist.id, snapshot.song.id, it, input);
      else actions[action]?.(snapshot.channels[channel].id, it, input);
    };
    function bind(it, read, { action, channel, moving: isMoving = true } = {}) {
      it.panel = panel;
      const b = { it, read, action, channel, moving: isMoving, previous: read(), localX: it.x - geo.x, localY: it.y - geo.top };
      if (isMoving) { it.scrollViewports = [viewport]; b.move = movingPart(ctx, it, viewport, moving); }
      if (action) disableTarget(menu, it, blocked(action, channel));
      bindings.push(b); return it;
    }
    function plate(name, x, localTop, w, h, draw, read, depth = 1.7) {
      return bind(bodyKit.add({ kind: 'plate', noMat: true, name, x, y: geo.top + localTop + h / 2, w, h, depth, draw }), read);
    }
    function control(action, name, icon, x, localTop, w, fixed = false) {
      const read = () => { const c = snapshot.controls[action]; return [c.label, c.enabled, c.disabled]; };
      const it = bodyKit.add({ kind: 'plate', noMat: true, name, label: snapshot.controls[action].label, x, y: geo.top + localTop + geo.controlH / 2, w, h: geo.controlH, depth: 1.69,
        disabled: blocked(action), onSelect: select(action), draw: (g, W, H, item) => {
          const primary = action === 'resume', ink = item.disabled ? palette.disabled : primary ? palette.ctaText : palette.text;
          if (primary) item.fade = item.disabled ? 1 / .45 : 1;
          rr(g, 0, 0, W, H, Math.min(H / 2, 20)); g.fillStyle = primary && !item.disabled ? palette.cta : palette.rowFill; g.fill();
          const label = snapshot.controls[action].label;
          let showIcon = true, size = BODY;
          while (size > min && widthOf(label, size) > W - 96) size--;
          if (widthOf(label, size) > W - 96) { showIcon = false; size = BODY; while (size > min && widthOf(label, size) > W - 24) size--; }
          if (showIcon) glyph(g, icon, 34, H / 2, 10, ink);
          fitText(g, label, W / 2 + (showIcon ? 14 : 0), H / 2 + size * .36,
            { size, align: 'center', color: ink, max: W - (showIcon ? 96 : 24) });
        } });
      return bind(it, read, { action, moving: !fixed });
    }
    function remove() {
      if (dead) return; dead = true; stopTick?.();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      moving.clear(); motions.clear(); bindings.length = 0;
    }
    try {
      panel = part(bodyKit, 'pause-panel', geo.x, geo.y, geo.w, geo.h, (g, W) => {
        g.fillStyle = palette.divider; g.fillRect(INNER, geo.divider, W - INNER * 2, 1.5);
      }, undefined, { v2Centre: true });
      plate('pause-header', geo.x, 25, geo.w - INNER * 2, 65, (g, W) => {
        const left = PAD - INNER, scoreW = snapshot.score == null ? 0 : Math.min(260, W * .3, Math.ceil(widthOf(snapshot.score, m.H3)));
        const badgeW = snapshot.pausedLabel == null ? 0 : Math.min(W * .3, widthOf(snapshot.pausedLabel, min) + 32);
        const nameMax = Math.max(min, Math.min(380, W - left * 2 - scoreW - badgeW - 36));
        // Workout Interrupted (icydw) titles the panel in place of the playlist name.
        const nameW = text(g, snapshot.title ?? snapshot.playlist.name, left, 47, { size: m.H3, max: nameMax });
        if (snapshot.pausedLabel != null) {
          const bx = left + nameW + 18;
          rr(g, bx, 15, badgeW, 42, 21); g.fillStyle = palette.cta; g.fill();
          T(g, snapshot.pausedLabel, bx + badgeW / 2, 45, { size: min, align: 'center', color: palette.ctaText, max: badgeW - 24 });
        }
        if (snapshot.score != null) text(g, snapshot.score, W - left, 47, { size: m.H3, align: 'right', max: scoreW, score: true });
      }, () => [snapshot.title, snapshot.playlist.name, snapshot.pausedLabel, snapshot.score]);
      plate('pause-song', geo.x, 95, geo.w - INNER * 2, geo.songH, (g, W, H) => {
        const s = snapshot.song, rightW = geo.stackedSong ? 0 : 230;
        rr(g, 0, 0, W, H, 16); g.fillStyle = palette.rowFill; g.fill();
        coverDisc(g, s.artwork, 54, 52, 34);
        // Fit two title lines above the existing artist baseline without moving controls.
        const max = W - 128 - rightW;
        if (widthOf(s.title, m.H2) <= max) text(g, s.title, 108, 54, { size: m.H2, max });
        else {
          let size = Math.max(min, 26), lines;
          do {
            lines = wrapLines(g, s.title, max, { size, weight: 700 });
            if (lines.length <= 2 || size === min) break;
            size--;
          } while (true);
          if (lines.length < 2) fitText(g, s.title, 108, 54, { size: m.H2, max, color: palette.text });
          else {
            text(g, lines[0], 108, 29, { size, max });
            text(g, lines.slice(1).join(' '), 108, 59, { size, max });
          }
        }
        if (s.artist != null) text(g, s.artist, 108, 94, { size: geo.secondary, weight: 400, color: palette.mutedText, max: W - 128 - rightW });
        [s.time, s.position].forEach((line, i) => {
          if (line != null) text(g, line, W - 20, geo.stackedSong ? 94 + (i + 1) * geo.secondary * 1.3 : 50 + i * 41,
            { size: geo.secondary, weight: 400, align: 'right', color: i ? palette.mutedText : palette.text, max: geo.stackedSong ? W - 40 : rightW - 10 });
        });
        const trackY = H - 22, trackW = W - 40;
        rr(g, 20, trackY, trackW, 8, 4); g.fillStyle = palette.progressTrack; g.fill();
        if (s.progress != null) {
          g.save(); rr(g, 20, trackY, trackW, 8, 4); g.clip();
          rr(g, 20, trackY, trackW * s.progress, 8, 4); g.fillStyle = palette.highlight; g.fill(); g.restore();
        }
      }, () => { const s = snapshot.song; return [s.title, s.artist, s.artwork, s.time, s.position, s.progress]; });
      const actionW = m.phonePortrait ? viewport.w : geo.cellW;
      BUTTONS.forEach(([action, name, icon], i) => {
        // A host leaves Next song out (null) where it would break lock step; the rest keep their places.
        if (!snapshot.controls[action]) return;
        // A button left alone in its row (Next song omitted) is centred, not left beside a gap.
        const alone = BUTTONS.filter(([other], j) => Math.floor(j / 2) === Math.floor(i / 2) && snapshot.controls[other]).length === 1;
        const x = m.phonePortrait || alone ? geo.x : geo.x + (i % 2 ? 1 : -1) * (geo.cellW + INNER) / 2;
        // Phone stacks the shown actions with no empty row.
        const row = m.phonePortrait ? BUTTONS.slice(0, i).filter(([other]) => snapshot.controls[other]).length : Math.floor(i / 2);
        control(action, name, icon, x, geo.firstRow + row * geo.rowPitch, actionW);
      });
      snapshot.channels.forEach((_, i) => {
        const x = geo.x + (i ? 1 : -1) * (geo.cellW + INNER) / 2;
        const left = x - geo.cellW / 2, arrowY = geo.top + geo.audioTop + (geo.stackedAudio ? geo.audioH - 12 - target / 2 : target / 2);
        plate(`pause-audio-${i}`, x, geo.audioTop, geo.cellW, geo.audioH, (g, W, H) => {
          rr(g, 0, 0, W, H, 16); g.fillStyle = palette.rowFill; g.fill();
          text(g, snapshot.channels[i].label, 20, geo.stackedAudio ? 20 + geo.audioSize * .95 : H / 2 + geo.audioSize * .36,
            { size: geo.audioSize, max: geo.audioLabelRoom });
        }, () => [snapshot.channels[i].label, geo.audioSize], 1.8);
        const valueX = left + geo.cellW - target - 25;
        plate(`pause-audio-${i}-value`, valueX, arrowY - geo.top - target / 2, 50, target, (g, W, H) => {
          const value = snapshot.channels[i].value;
          if (value != null) fitText(g, value, W / 2, H / 2 + BODY * .36, { size: BODY, align: 'center', color: palette.text, max: W });
        }, () => [snapshot.channels[i].value]);
        for (const [action, direction, arrowX] of [['decreaseAudio', 'left', left + geo.cellW - target * 1.5 - 50],
          ['increaseAudio', 'right', left + geo.cellW - target / 2]]) {
          const it = homeV2Chevron(ctx, `pause-audio-${i}-${direction}`, arrowX, arrowY, direction, blocked(action, i), select(action, i));
          bind(it, () => [blocked(action, i)], { action, channel: i });
        }
      });
      control('exitWorkout', 'pause-exit', 'quit', geo.x, geo.exitTop, actionW, true);
      const apply = (value, busy) => {
        const at = Math.floor(value), last = geo.stops.length - 1;
        const position = at >= last ? geo.stops[last] : geo.stops[at] + (geo.stops[at + 1] - geo.stops[at]) * (value - at);
        for (const b of bindings) if (b.moving) {
          b.move(geo.x + b.localX, geo.top + b.localY - position, busy);
          if (b.action && blocked(b.action, b.channel)) disableTarget(menu, b.it, true);
          if (b.action === 'resume') b.it.fade = b.it.disabled ? 1 / .45 : 1;
        }
      };
      motion = scrollMotion(menu, offset, geo.stops.length - 1, value => { offset = value; }, apply, motions, panel, { axis: 'y', viewports: [viewport], stops: geo.stops, owner: panel, depth: bindings.find(b => b.moving)?.it.depth });
      if (geo.scroll) {
        const y = viewport.y + viewport.h + m.TARGET_GAP + target / 2, stride = target + m.TARGET_GAP;
        motion.arrows = [homeV2Chevron(ctx, 'pause-body-up', geo.x - stride / 2, y, 'up', false, () => { if (!dead && !removed) motion.move(-1); }),
          homeV2Chevron(ctx, 'pause-body-down', geo.x + stride / 2, y, 'down', false, () => { if (!dead && !removed) motion.move(1); })];
        motion.arrows.forEach(it => { it.panel = panel; moving.add(it); });
      }
      motion.reset(offset);
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      stopTick = attachScrollTicker(menu, motions, moving);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned, matches(nextGeo) { return same(geo.shape, nextGeo.shape); },
      update(next, nextGeo) {
        const wasDisabled = bindings.map(b => b.it.disabled);
        snapshot = next; geo = nextGeo; motion.paint();
        bindings.forEach((b, i) => {
          if (!b.moving && b.action) disableTarget(menu, b.it, blocked(b.action, b.channel));
          const values = b.read();
          if (b.action && b.channel == null) b.it.label = snapshot.controls[b.action].label;
          if (!same(values, b.previous) || b.it.disabled !== wasDisabled[i]) { b.previous = values; b.it.redraw(); }
        });
      }, reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model);
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { const geo = geometry(next); if (current.matches(geo)) current.update(next, geo); else install(next, geo); } },
    remove() { if (!removed) { removed = true; current.remove(); } } };
}
