// @ts-check
// Common calibration presentation. Actual sampling/readiness/policy stays with hosts.
import { calibrationPanel, onboardingPanel, T, textFont, rr, palette, disableTarget,
  movingPart, scrollMotion, attachScrollTicker, homeV2Chevron } from '../../menu-kit/index.js';

// Use video pixels before mirroring so body segments and the image share one transform.
function drawPose(g, landmarks, hand, w, h) {
  const joints = new Map();
  for (const p of landmarks) {
    if (p.confidence >= .5 && p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1)
      joints.set(p.name, { x: p.x * w, y: p.y * h });
  }
  const unit = w / 330;
  g.beginPath(); g.rect(0, 0, w, h); g.clip();
  g.lineCap = 'round'; g.lineJoin = 'round';
  function stroke(color, width) {
    g.strokeStyle = '#061629'; g.lineWidth = (width + 1.6) * unit; g.stroke();
    g.strokeStyle = color; g.lineWidth = width * unit; g.stroke();
  }
  function bone(a, b) {
    if (a && b) { g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); }
  }
  const left = joints.get('left_shoulder'), right = joints.get('right_shoulder');
  g.beginPath();
  bone(left, right); bone(joints.get('left_hip'), joints.get('right_hip'));
  for (const side of ['left', 'right']) {
    const chain = ['wrist', 'elbow', 'shoulder', 'hip', 'knee', 'ankle'].map(part => joints.get(`${side}_${part}`));
    for (let i = 1; i < chain.length; i++) bone(chain[i - 1], chain[i]);
  }
  stroke('#40faff', 1.8);
  for (const p of joints.values()) {
    g.beginPath(); g.arc(p.x, p.y, 2.3 * unit, 0, Math.PI * 2);
    g.fillStyle = '#40faff'; g.fill(); g.strokeStyle = '#061629'; g.lineWidth = unit; g.stroke();
  }
  if (!left || !right || left.x === right.x) return;
  // Straighten the two visible arm segments. Estimate from shoulder span if either is hidden.
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  for (const [side, shoulder, opposite] of [['left', left, right], ['right', right, left]]) {
    if (hand && hand !== side) continue;
    const elbow = joints.get(`${side}_elbow`), wrist = joints.get(`${side}_wrist`);
    const reach = elbow && wrist ? distance(shoulder, elbow) + distance(elbow, wrist) : distance(left, right) * 1.4;
    const target = { x: shoulder.x + Math.sign(shoulder.x - opposite.x) * reach, y: shoulder.y };
    g.beginPath(); g.setLineDash([4 * unit, 5 * unit]); bone(shoulder, target); stroke('#ffdb47', 2);
    g.setLineDash([]); g.beginPath(); g.arc(target.x, target.y, 5 * unit, 0, Math.PI * 2); stroke('#ffdb47', 2);
  }
}

const same = (a, b) => a.length === b.length && a.every((value, i) => Object.is(value, b[i]));

/**
 * @param {{kit:object,menu?:object}} context Existing native runtime only.
 * @param {{model:import('./calibration-contracts.js').CalibrationModel,actions:import('./calibration-contracts.js').CalibrationActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createCalibrationScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions, offset = 0, installation = 0;
  const measure = document.createElement('canvas').getContext('2d');
  // Word and token wrapping at named live role sizes, never tiny fallback text.
  function wrap(value, width, size, weight = 400, role = undefined) {
    if (value == null || value === '') return [];
    measure.font = textFont({ size, weight, role });
    const lines = []; let line = '';
    for (const word of String(value).split(/\s+/)) {
      if (line && measure.measureText(`${line} ${word}`).width <= width) { line += ` ${word}`; continue; }
      if (line) lines.push(line); line = '';
      for (const char of Array.from(word)) {
        if (line && measure.measureText(line + char).width > width) { lines.push(line); line = ''; }
        line += char;
      }
    }
    if (line) lines.push(line); return lines;
  }
  function geometry(s) {
    const m = kit.metrics, c = kit.layout.homeCentre;
    const phone = m.phonePortrait && (s.view === 'tracking' || s.view === 'calibration');
    const inset = phone ? 24 : 40, detail = phone ? m.BODY : m.TEXT_MIN;
    const top = c.y - c.h / 2, inner = c.w - 2 * inset, gap = Math.max(25, m.TARGET_GAP);
    const titleSize = m.H1, subtitleSize = m.BODY;
    const titleY = 62 + (titleSize - m.H3) * .95;
    const title = wrap(s.title, inner, titleSize, 700), subtitle = wrap(s.subtitle, inner, subtitleSize, 400, 'subtitle');
    const titleExtra = Math.max(0, title.length - 1) * titleSize * 1.25;
    const subFirst = Math.max(100, titleY + titleExtra + titleSize * .3 + subtitleSize);
    const headerBottom = Math.max(24, title.length ? titleY + titleExtra + titleSize * .3 : 24,
      subtitle.length ? subFirst + (subtitle.length - 1) * subtitleSize * 1.28 + subtitleSize * .3 : 24);
    const isCalibration = s.view === 'calibration', tracking = s.view === 'tracking';
    let ringY = Math.max(c.h / 2 + 25, headerBottom + 10 + 200);
    const status = wrap(isCalibration ? s.status : null, inner, m.H1, 700), statusH = Math.max(m.H1 * 1.5, status.length * m.H1 * 1.25 + m.H1 * .25);
    let statusTop = ringY + 170 + 12;
    const action = tracking ? (s.tracking?.state === 'error' ? s.tracking.retry : null) : !isCalibration ? s.noticeAction : null;
    const actionW = phone ? inner : Math.min(inner, 420), actionLines = wrap(action?.label, actionW - 48, m.BODY, 700);
    const actionH = Math.max(m.TARGET_MIN, actionLines.length * m.BODY * 1.25 + 24);
    const inlineAction = tracking && action && actionH > c.h - 48 - m.TARGET_MIN * 2 - m.TARGET_GAP * 2;
    const actionY = action ? Math.min(560 - top, c.h - 24 - actionH / 2) : c.h;
    const notice = wrap(!isCalibration && !tracking ? s.notice : null, inner, m.BODY, 700), noticeH = Math.max(140, notice.length * m.BODY * 1.3 + 24);
    const noticeTop = Math.max(420 - top - noticeH / 2, headerBottom + gap);
    let contentEnd = isCalibration ? statusTop + (status.length ? statusH : 0) : noticeTop + (notice.length ? noticeH : 0);
    let label = [], error = [], ringSize = 340, labelTop = 0, errorTop = 0, feedH = 0;
    // Keep the download layout mounted when loading becomes ready.
    const download = tracking && s.tracking?.state !== 'error';
    const mediaTop = headerBottom + m.TARGET_GAP + (download && m.id !== 'vr' ? gap : 0);
    const labelSize = download ? m.H2 : m.BODY;
    if (isCalibration && m.id === 'vr' && !subtitle.length) {
      // Fit the pose and the enlarged controller directions together under the title.
      ringSize = Math.max(160, Math.min(ringSize, c.h - 24 - mediaTop - 12 - statusH));
      ringY = Math.max(mediaTop + ringSize / 2, Math.min(c.h / 2, c.h - 24 - statusH - 12 - ringSize / 2));
      statusTop = ringY + ringSize / 2 + 12;
      contentEnd = statusTop + statusH;
    } else if (isCalibration && m.id !== 'vr' && s.tracking?.state === 'ready') {
      // Reserve status space even while empty so first detection doesn't shift the preview.
      const available = c.h - 24 - mediaTop - m.TARGET_GAP - 12 - statusH;
      ringSize = Math.max(128, Math.min(260, available * .35));
      feedH = Math.max(160, available - ringSize);
      ringY = mediaTop + feedH + m.TARGET_GAP + ringSize / 2;
      statusTop = ringY + ringSize / 2 + 12;
      contentEnd = statusTop + statusH;
    } else if (tracking) {
      label = wrap(s.tracking?.label, inner, labelSize, 700);
      error = wrap(s.tracking?.state === 'error' ? s.tracking.error : null, inner, detail);
      const labelH = label.length * labelSize * 1.3;
      const copyH = labelH + error.length * detail * 1.3 + 2 * m.TARGET_GAP;
      const bottom = action && !inlineAction ? c.h - 24 - actionH - gap : c.h - 24;
      ringSize = Math.max(160, Math.min(phone ? inner : 340, inner, bottom - mediaTop - copyH));
      ringY = mediaTop + ringSize / 2;
      if (download) ringY = Math.max(ringY, Math.min(c.h / 2, bottom - copyH - ringSize / 2));
      labelTop = ringY + ringSize / 2 + m.TARGET_GAP;
      errorTop = labelTop + labelH + (error.length ? m.TARGET_GAP : 0);
      contentEnd = errorTop + error.length * detail * 1.3;
    }
    const footerY = inlineAction ? contentEnd + m.TARGET_GAP + actionH / 2
      : tracking && action ? c.h - 24 - actionH / 2 : actionY;
    if (inlineAction) contentEnd = footerY + actionH / 2;
    const room = Math.max(m.TARGET_MIN, (action && !inlineAction ? footerY - actionH / 2 - gap : c.h - 24) - 24);
    const scroll = contentEnd > 24 + room + .5, viewH = Math.max(m.TARGET_MIN, room - (scroll ? m.TARGET_MIN + m.TARGET_GAP : 0));
    const limit = Math.max(0, contentEnd - 24 - viewH), stops = [0], stride = Math.max(m.TARGET_MIN, viewH - gap);
    for (let at = stride; at < limit; at += stride) stops.push(at);
    if (limit) stops.push(limit);
    const shape = [s.view, tracking ? Boolean(action) : action?.kind, ...Object.values(m), c.x, c.y, c.w, c.h, c.top, c.bottom,
      headerBottom, ringY, statusTop, statusH, noticeTop, noticeH, footerY, actionH, viewH, contentEnd,
      ringSize, feedH, label.length, error.length];
    return { m, c, top, inner, gap, detail, phone, title, titleSize, titleY, subtitle, subtitleSize, subFirst, headerBottom, ringY, status, statusTop, statusH,
      notice, noticeTop, noticeH, action, actionW, actionLines, actionY: footerY, actionH, scroll, viewH, stops, shape,
      tracking, mediaTop, feedH, ringSize, labelSize, label, labelTop, error, errorTop, inlineAction };
  }
  function install(next, geo = geometry(next)) {
    const saved = offset, turn = ++installation; let candidate;
    try { candidate = buildBody(next, geo); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); if (turn === installation) offset = saved; throw error; }
    if (removed || turn !== installation) { candidate.remove(); return; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial, initialGeo) {
    let snapshot = initial, geo = initialGeo, dead = false, calibration, panel, noticeAction, actionCopy, stopTick, body, trackingRing;
    let ringAngle = 0, targetProgress, tweenStart = 0, tweenTime = 0;
    const owned = [], before = new Set(kit.items), bindings = [], movers = new Set(), motions = new Set(), moves = [];
    const { m, detail, phone } = geo, ctx = { kit, menu };
    const inset = 40; // Match Welcome's header without narrowing the phone preview.
    const capability = () => geo.tracking ? snapshot.tracking?.retry : snapshot.noticeAction;
    const actionKind = () => geo.tracking ? 'retry' : snapshot.noticeAction?.kind;
    const blocked = () => snapshot.busy !== false || snapshot.disabled !== false || capability()?.available !== true
      || capability()?.disabled !== false || (geo.tracking && snapshot.tracking?.state !== 'error') || typeof actions[actionKind()] !== 'function';
    const bind = (it, read) => { bindings.push({ it, read, previous: read() }); return it; };
    function textLines(g, lines, x, y, size, weight, align = 'left', muted = false, pitch = size * 1.25, role = undefined) {
      lines.forEach((line, i) => T(g, line, x, y + i * pitch, { size, weight, role, align, color: muted ? palette.mutedText : palette.text }));
    }
    function trackingProgress() {
      if (!trackingRing) return;
      const loading = snapshot.tracking?.state === 'loading';
      const value = loading ? (Number.isFinite(snapshot.progress) ? Math.max(0, Math.min(1, snapshot.progress)) : null) : undefined;
      if (value === targetProgress) return;
      // Never inherit the spinner as measured progress or exceed a revised target.
      tweenStart = targetProgress == null ? 0 : Math.min(trackingRing.progress, value ?? 0);
      tweenTime = 0;
      targetProgress = value;
      trackingRing.progress = value === null ? .22 : tweenStart;
      trackingRing.redraw();
      if (value !== null) { ringAngle = 0; trackingRing.inner.setLocalEulerAngles(0, 0, 0); }
    }
    function animateTracking(dt) {
      if (dead || removed || current !== body || !revealed || targetProgress === undefined
        || !trackingRing?.alive || trackingRing.removing || trackingRing.hidden || trackingRing.show <= .001) return;
      if (!Number.isFinite(dt) || dt <= 0) return;
      if (targetProgress !== null) {
        if (trackingRing.progress === targetProgress) return;
        tweenTime += dt;
        const t = Math.min(1, tweenTime / .18);
        trackingRing.progress = targetProgress - (targetProgress - tweenStart) * (1 - t) ** 2;
        trackingRing.redraw();
        return;
      }
      // Unknown length: rotate a constant segment without advancing the fill.
      ringAngle = (ringAngle + Math.min(.1, dt) * 100) % 360;
      trackingRing.inner.setLocalEulerAngles(0, 0, ringAngle);
    }
    function remove() {
      if (dead) return; dead = true; stopTick?.();
      if (geo.tracking) menu.app.off('update', animateTracking);
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      movers.clear(); motions.clear(); bindings.length = 0;
    }
    try {
      if (snapshot.view === 'calibration') {
        calibration = calibrationPanel({ kit, state: { input: '' } }, { name: 'calibration-panel', title: '', subtitle: '', caption: false, ringSize: geo.ringSize, activeHand: snapshot.activeHand,
          onCelebrated: () => {
            if (!dead && !removed && current === body && snapshot.locked === true && calibration.ring.alive && !calibration.ring.removing)
              actions.celebrationComplete?.(calibration.ring);
          } });
        panel = calibration.panel;
      } else panel = onboardingPanel(kit, 'calibration-panel', null, { title: '', subtitle: '' });
      const header = bind(kit.add({ kind: 'plate', noMat: true, name: 'calibration-header', x: geo.c.x, y: geo.top + geo.headerBottom / 2,
        w: geo.c.w, h: geo.headerBottom, depth: 1.7, draw: g => {
          const centered = geo.tracking || snapshot.view === 'calibration';
          textLines(g, geo.title, centered ? geo.c.w / 2 : inset, geo.titleY, geo.titleSize, 700, centered ? 'center' : 'left');
          textLines(g, geo.subtitle, inset, geo.subFirst, geo.subtitleSize, 400, 'left', !phone && m.id !== 'vr', geo.subtitleSize * 1.28, 'subtitle');
        } }), () => [snapshot.title, snapshot.subtitle]);
      const viewport = { x: geo.c.x - geo.c.w / 2 + 24, y: geo.top + 24, w: geo.c.w - 48, h: geo.viewH };
      function moving(it, y, burst = false, action = false) {
        it.panel = panel; it.scrollViewports = [viewport];
        const move = movingPart(ctx, it, viewport, movers); moves.push({ it, y, move, burst, action });
      }
      moving(header, geo.headerBottom / 2);
      if (geo.feedH) {
        const feedY = geo.mediaTop + geo.feedH / 2;
        const feed = bind(kit.add({ kind: 'plate', noMat: true, name: 'calibration-tracking-feed', x: geo.c.x,
          y: geo.top + feedY, w: geo.inner, h: geo.feedH, depth: 1.75, order: 162,
          draw: (g, W, H) => {
            const frame = snapshot.tracking?.feed;
            if (!frame?.source || !Number.isFinite(frame.frameVersion) || frame.frameVersion < 0
              || !Number.isFinite(frame.width) || !Number.isFinite(frame.height) || frame.width <= 0 || frame.height <= 0) return;
            const k = Math.min(W / frame.width, H / frame.height);
            const w = frame.width * k, h = frame.height * k;
            g.save(); g.translate(W, 0); g.scale(-1, 1);
            g.drawImage(frame.source, (W - w) / 2, (H - h) / 2, w, h);
            if (frame.landmarks?.length) {
              g.translate((W - w) / 2, (H - h) / 2);
              drawPose(g, frame.landmarks, snapshot.activeHand, w, h);
            }
            g.restore();
          } }), () => [snapshot.tracking?.feed?.source, snapshot.tracking?.feed?.frameVersion,
          snapshot.tracking?.feed?.width, snapshot.tracking?.feed?.height,
          snapshot.tracking?.feed?.poseVersion, snapshot.activeHand]);
        moving(feed, feedY);
      }
      if (calibration) {
        moving(calibration.ring, geo.ringY); moving(calibration.burst, geo.ringY, true);
        const status = bind(kit.add({ kind: 'plate', noMat: true, name: 'calibration-status', x: geo.c.x,
          y: geo.top + geo.statusTop + geo.statusH / 2, w: geo.inner, h: geo.statusH, depth: 1.7,
          draw: (g, W, H) => textLines(g, geo.status, W / 2, (H - geo.status.length * m.H1 * 1.25) / 2 + m.H1,
            m.H1, 700, 'center') }), () => [snapshot.status]);
        moving(status, geo.statusTop + geo.statusH / 2);
      } else if (geo.tracking) {
        function trackingCopy(name, lines, y, size, weight, read) {
          const h = Math.max(1, lines.length * size * 1.3);
          const it = bind(kit.add({ kind: 'plate', noMat: true, name: `calibration-tracking-${name}`, x: geo.c.x, y: geo.top + y + h / 2,
            w: geo.inner, h, depth: 1.7,
            draw: (g, W) => textLines(g, geo[name], W / 2, size, size, weight, 'center', false, size * 1.3) }), read);
          moving(it, y + h / 2);
        }
        trackingRing = kit.add({ kind: 'plate', noMat: true, name: 'calibration-tracking-ring', x: geo.c.x, y: geo.top + geo.ringY,
          w: geo.ringSize, h: geo.ringSize, depth: 1.75, order: 160, canvasScale: 3, manualProg: true, progress: 0,
          draw(g, W, H, it) {
            const r = W / 2, tube = W * .068, start = -Math.PI / 2;
            g.lineWidth = tube * 2; g.lineCap = 'butt';
            g.beginPath(); g.arc(r, r, r - tube, 0, Math.PI * 2);
            g.strokeStyle = palette.progressTrack; g.stroke();
            if (it.progress > 0) {
              g.beginPath(); g.arc(r, r, r - tube, start, start + Math.PI * 2 * it.progress);
              g.strokeStyle = palette.highlight; g.stroke();
            }
            if (targetProgress != null) {
              const percent = `${Math.floor(targetProgress * 100)}%`, size = Math.round(W * .2);
              measure.font = textFont({ size, weight: 700 });
              measure.textBaseline = 'alphabetic';
              const { actualBoundingBoxAscent = size * .72, actualBoundingBoxDescent = 0 } = measure.measureText(percent);
              T(g, percent, r, H / 2 + (actualBoundingBoxAscent - actualBoundingBoxDescent) / 2,
                { size, weight: 700, align: 'center', inkCenter: true, color: palette.text });
            }
          } });
        moving(trackingRing, geo.ringY);
        trackingCopy('label', geo.label, geo.labelTop, geo.labelSize, 700, () => [snapshot.tracking?.label]);
        trackingCopy('error', geo.error, geo.errorTop, detail, 400,
          () => [snapshot.tracking?.state === 'error' ? snapshot.tracking.error : undefined]);
        trackingProgress();
        menu.app.on('update', animateTracking);
      } else {
        const notice = bind(kit.add({ kind: 'plate', noMat: true, name: 'calibration-notice', x: geo.c.x,
          y: geo.top + geo.noticeTop + geo.noticeH / 2, w: geo.inner, h: geo.noticeH, depth: 1.7,
          draw: (g, W, H) => textLines(g, geo.notice, W / 2, H / 2 + m.BODY * .36 - (geo.notice.length - 1) * m.BODY * .65,
            m.BODY, 700, 'center', false, m.BODY * 1.3) }), () => [snapshot.notice]);
        moving(notice, geo.noticeTop + geo.noticeH / 2);
      }
      if (!calibration && geo.action) {
        // Existing native primary row, forwarding actual input synchronously.
        const invoke = (it, input) => {
          if (dead || removed || current !== body || !it.alive || it.removing || it.hidden || it.disabled || blocked()) return;
          if (geo.tracking && (it.show < .9 || it.want < 1 || it.target?.disabled)) return;
          actions[actionKind()]?.(it, input);
        };
        noticeAction = bind(kit.add({ kind: 'plate', noMat: true, name: `calibration-${geo.tracking ? 'retry' : geo.action.kind}${geo.inlineAction ? '-copy' : ''}`, label: geo.action.label,
          x: geo.c.x, y: geo.top + geo.actionY, w: geo.actionW, h: geo.actionH, depth: 1.69, disabled: Boolean(blocked()),
          draw: (g, W, H, it) => {
            it.fade = it.disabled ? 1 / .45 : 1;
            rr(g, 0, 0, W, H, 18); g.fillStyle = it.disabled ? palette.rowFill : palette.cta; g.fill();
            const first = (H - geo.actionLines.length * m.BODY * 1.25) / 2 + m.BODY;
            geo.actionLines.forEach((line, i) => T(g, line, W / 2, first + i * m.BODY * 1.25,
              { size: m.BODY, weight: 700, align: 'center', color: it.disabled ? palette.mutedText : palette.ctaText }));
          }, onSelect: geo.inlineAction ? undefined : invoke }), () => [capability()?.label, blocked()]);
        noticeAction.panel = panel; disableTarget(menu, noticeAction, Boolean(blocked()));
        if (geo.inlineAction) {
          // Same existing full-copy/whole-target split used by Parent Email:
          // oversized text scrolls intact, a floor-size transparent hit region
          // at its top can still become wholly visible and natively selectable.
          actionCopy = noticeAction; moving(actionCopy, geo.actionY);
          noticeAction = bind(kit.add({ kind: 'plate', noMat: true, name: 'calibration-retry', label: geo.action.label,
            x: geo.c.x, y: geo.top + geo.actionY - geo.actionH / 2 + m.TARGET_MIN / 2,
            w: geo.actionW, h: m.TARGET_MIN, depth: 1.69, onSelect: invoke }), () => [blocked()]);
          moving(noticeAction, geo.actionY - geo.actionH / 2 + m.TARGET_MIN / 2, false, true);
          disableTarget(menu, noticeAction, Boolean(blocked()));
        }
      }
      const motion = scrollMotion(menu, offset, geo.stops.length - 1, value => { offset = value; }, (value, busy) => {
        const at = Math.floor(value), last = geo.stops.length - 1;
        const position = value >= last ? geo.stops[last] : geo.stops[at] + (geo.stops[at + 1] - geo.stops[at]) * (value - at);
        for (const row of moves) {
          row.move(geo.c.x, geo.top + row.y - position, busy,
            row.burst && (snapshot.locked !== true || row.it.burst >= 1));
          if (row.action && blocked()) disableTarget(menu, row.it, true);
        }
      }, motions, panel, { axis: 'y', viewports: [viewport], stops: geo.stops, owner: panel, depth: moves[0]?.it.depth });
      if (geo.scroll) {
        const pitch = m.TARGET_MIN + m.TARGET_GAP, y = geo.top + 24 + geo.viewH + m.TARGET_GAP + m.TARGET_MIN / 2;
        motion.arrows = ['up', 'down'].map((direction, i) => homeV2Chevron(ctx, `calibration-${direction}`, geo.c.x + (i ? 1 : -1) * pitch / 2, y, direction, false,
          () => { if (!dead && !removed && current === body) motion.move(i ? 1 : -1); }));
        motion.arrows.forEach(it => { it.panel = panel; movers.add(it); });
      }
      calibration?.setProgress(snapshot.progress); calibration?.setLocked(snapshot.locked === true);
      motion.reset(offset);
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      if (geo.scroll) stopTick = attachScrollTicker(menu, motions, movers);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    body = { parts: owned, matches(nextGeo) { return same(geo.shape, nextGeo.shape); },
      update(next, nextGeo) {
        snapshot = next; geo = nextGeo;
        calibration?.setProgress(snapshot.progress); calibration?.setLocked(snapshot.locked === true);
        calibration?.setActiveHand(snapshot.activeHand);
        trackingProgress();
        if (noticeAction) { disableTarget(menu, noticeAction, Boolean(blocked())); noticeAction.label = capability()?.label; }
        if (actionCopy) disableTarget(menu, actionCopy, Boolean(blocked()));
        for (const motion of motions) motion.paint();
        for (const b of bindings) { const values = b.read(); if (!same(values, b.previous)) { b.previous = values; b.it.redraw(); } }
      }, reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
    return body;
  }
  install(model);
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { revealed = true; revealOptions = options; current.reveal(options); } },
    update(next) { if (!removed) { const geo = geometry(next); if (current.matches(geo)) current.update(next, geo); else install(next, geo); } },
    remove() { if (!removed) { removed = true; installation++; current.remove(); } } };
}
