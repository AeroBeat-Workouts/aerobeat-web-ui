// @ts-check
// Existing setup bodies only. Media, authentication, XR and step chrome stay host-owned.
import { onboardingPanel, T, FONT, textFont, rr, glyph, palette, strokeWidth, disableTarget,
  movingPart, scrollMotion, attachScrollTicker, homeV2Chevron } from '../../menu-kit/index.js';

export const MOUSE_WORKOUT_NOTICE = 'You can’t start a workout with a mouse. Everything else in AeroBeat is available.';
export const TOUCH_WORKOUT_NOTICE = 'You can’t start a workout with touch. Everything else in AeroBeat is available.';

/**
 * Hosts report which routes they can open, not whether permission was granted.
 * @param {{available:readonly string[],input?:string|null,handle?:string|null,lockedInput?:string|null,busy:boolean,arEnabled?:boolean,shown?:readonly string[],touch?:boolean}} state
 * @returns {import('./setup-contracts.js').SetupInputModel}
 */
export function setupInputModel({ available, input, handle, lockedInput, busy, arEnabled, shown, touch }) {
  const name = handle?.split('#')[0];
  /** @param {'webcam'|'vr'|'mouse'} id @param {string} label */
  function choice(id, label) {
    const locked = id !== 'mouse' && Boolean(lockedInput && lockedInput !== id);
    return { id, kind: id, label, selected: input == null ? null : input === id,
      available: available.includes(id), disabled: locked,
      detail: locked ? 'Refresh this page to change input mode.' : null };
  }
  /** @type {import('./setup-contracts.js').SetupInputChoice[]} */
  const choices = [choice('webcam', 'Webcam'), choice('vr', 'VR')];
  // Only Game supplies AR access. Both headset choices share the VR input lock.
  if (arEnabled !== undefined) {
    const ar = choice('vr', 'AR');
    choices.push({ ...ar, id: 'ar', selected: input === 'ar', disabled: ar.disabled || !arEnabled,
      detail: arEnabled ? ar.detail : 'Pro only' });
  }
  // Phones and tablets call the same menu-only choice Touch.
  choices.push(touch ? { ...choice('mouse', 'Touch'), touch: true } : choice('mouse', 'Mouse'));
  const offered = shown ? choices.filter(value => shown.includes(value.id)) : choices;
  return { view: 'input', title: name ? `Welcome Back, ${name}` : 'Choose How To Work Out',
    subtitle: null, busy, disabled: false, account: null, choices: offered,
    showAll: offered.length < choices.length ? { label: 'Show all options', available: true, disabled: false } : null };
}

const same = (a, b) => a.length === b.length && a.every((v, i) => Object.is(v, b[i]));

/**
 * @param {{kit:object,menu?:object}} context Existing native runtime.
 * @param {{model:import('./setup-contracts.js').SetupModel,actions:import('./setup-contracts.js').SetupActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createSetupScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions, offset = 0, installation = 0;
  const measure = document.createElement('canvas').getContext('2d');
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
    kit.fitPanel?.(null);
    const m = kit.metrics; let c = kit.layout.homeCentre;
    let top = c.y - c.h / 2; const inner = c.w - 48, gap = m.TARGET_GAP;
    const phone = m.phonePortrait && (s.view === 'input' || s.view === 'camera' || (s.view === 'mouse' && s.touch));
    const subtitleSize = m.BODY, labelSize = m.H2;
    // Keep the title on one line where a smaller heading size (down to H2) allows it.
    let titleSize = m.H1;
    while (titleSize > m.H2 && wrap(s.title, c.w - 80, titleSize, 700).length > 1) titleSize--;
    if (wrap(s.title, c.w - 80, titleSize, 700).length > 1) titleSize = m.H1;
    const titleY = 62 + (titleSize - m.H3) * .95;
    const title = wrap(s.title, c.w - 80, titleSize, 700), subtitle = wrap(s.subtitle, c.w - 80, subtitleSize, 400, 'subtitle');
    const titleExtra = Math.max(0, title.length - 1) * titleSize * 1.25;
    const subY = Math.max(100, titleY + titleExtra + titleSize * .3 + 12 + subtitleSize);
    const headerH = Math.max(24, title.length ? titleY + titleExtra + titleSize * .3 : 24,
      subtitle.length ? subY + (subtitle.length - 1) * subtitleSize * 1.3 + subtitleSize * .3 : 24);
    const nodes = [{ type: 'header', name: 'setup-header', inset: 40, x: c.x, y: headerH / 2, w: c.w, h: headerH, title, subtitle, subY, titleSize, subtitleSize, titleY }];
    function card(name, action, value, w, baseH, index = 0) {
      // Portrait rows place the icon beside the copy, including any lock message.
      const textX = phone ? 120 : 0;
      const label = wrap(value.label, w - textX - 24, labelSize, 700);
      const detail = wrap(value.detail, w - (phone ? textX + 24 : 48), m.TEXT_MIN);
      const textH = label.length * labelSize * 1.25 + detail.length * m.TEXT_MIN * 1.3;
      const extra = Math.max(0, label.length - 1) * labelSize * 1.25;
      const detailY = 126 + extra + (labelSize - m.H3) * 1.3;
      const copyEnd = Math.max(label.length ? 92 + extra + labelSize * .3 : 0,
        detail.length ? detailY + (detail.length - 1) * m.TEXT_MIN * 1.3 + m.TEXT_MIN * .3 : 0);
      return { type: 'card', name, action, id: value.id, index, label, detail, detailY, labelSize,
        w, textX, textH, h: phone ? Math.max(120, textH + 32) : Math.max(m.TARGET_MIN, baseH, (copyEnd + 8) / .62),
        icon: value.id === 'ar' ? 'show-surroundings' : value.kind === 'mouse' ? (value.touch ? 'touch' : 'mouse') : value.kind === 'webcam' ? 'webcam' : 'headset' };
    }
    function button(name, action, value, w, baseH) {
      let size = m.BODY, icon = action === 'camera' && value.kind === 'allowCamera' ? 'webcam' : null;
      const fit = width => {
        size = m.BODY; measure.font = `700 ${size}px ${FONT}`;
        while (size > m.TEXT_MIN && measure.measureText(value.label ?? '').width > width) {
          size = Math.max(m.TEXT_MIN, size - 1); measure.font = `700 ${size}px ${FONT}`;
        }
      };
      fit(w - (icon ? 96 : 24));
      if (icon && measure.measureText(value.label ?? '').width > w - 96) { icon = null; fit(w - 24); }
      const lines = wrap(value.label, w - (icon ? 96 : 24), size, 700);
      return { type: 'button', name, action, lines, size, icon, w,
        h: Math.max(baseH, m.TARGET_MIN, lines.length * size * 1.3 + 24) };
    }
    let end = headerH;
    if (s.view === 'input') {
      const narrow = m.id === 'mobile', columns = narrow ? 1 : Math.max(2, s.choices.length);
      const w = (inner - (columns - 1) * gap) / columns;
      const more = s.showAll ? button('setup-show-all', 'showAll', s.showAll, phone ? inner : Math.min(420, inner), phone ? 96 : 75) : null;
      // Keep the cards and Show all options on one page where they fit.
      const rows = Math.ceil(s.choices.length / columns), bottom = c.h - 24 - (more ? more.h + gap : 0);
      const fit = more ? (bottom - headerH - rows * gap) / rows : Infinity;
      const cards = s.choices.map((value, i) => card(`setup-${value.id}`, 'selectInput', value, w,
        Math.min(fit, narrow ? 230 : s.account ? 300 : 360), i));
      // Phones start the options right below the title; the panel top moves with screen height.
      const baseTop = narrow ? 0 : (s.account ? 560 - top : c.h / 2 + 99) - Math.max(0, ...cards.map(n => n.h)) / 2;
      const rowH = Math.max(0, ...cards.map(n => n.h));
      let y = Math.max(headerH + gap, more ? Math.min(baseTop, bottom - rowH) : baseTop);
      for (let i = 0; i < cards.length; i += columns) {
        const group = cards.slice(i, i + columns), h = Math.max(...group.map(n => n.h));
        group.forEach((n, j) => { n.h = h; n.x = c.x + (j - (group.length - 1) / 2) * (w + gap); n.y = y + h / 2; nodes.push(n); });
        end = y + h; y = end + gap;
      }
      if (s.account) {
        const n = button('setup-account', 'account', s.account, Math.min(320, inner), 56);
        n.x = c.x; n.y = Math.max(780 - top - n.h / 2, end + gap) + n.h / 2;
        nodes.push(n); end = n.y + n.h / 2;
      }
      if (more) {
        more.x = c.x; more.y = end + gap + more.h / 2;
        nodes.push(more); end = more.y + more.h / 2;
      }
    } else if (s.view === 'mouse') {
      const size = phone ? m.H2 : m.BODY;
      const lines = wrap(s.touch ? TOUCH_WORKOUT_NOTICE : MOUSE_WORKOUT_NOTICE, phone ? inner : inner - 48, size, 700);
      const h = lines.length * size * 1.3 + 48, y = phone ? headerH + gap : Math.max(headerH + gap, (c.h - h) / 2);
      nodes.push({ type: 'notice', name: 'setup-mouse-notice', x: c.x, y: y + h / 2, w: inner, h, lines, size, phone });
      end = y + h;
    } else if (s.view === 'vr') {
      if (s.entry) {
        const n = card('enter-vr', 'enterVr', s.entry, Math.min(360, inner), 300);
        n.x = c.x; n.y = Math.max(560 - top - n.h / 2, headerH + gap) + n.h / 2;
        nodes.push(n); end = n.y + n.h / 2;
      }
    } else if (phone && s.camera.state !== 'framing') {
      const label = wrap(s.camera.label, inner, m.BODY, 700), guidance = wrap(s.camera.guidance, inner, m.BODY);
      const guidanceY = 152 + label.length * m.BODY * 1.3 + gap;
      const h = guidanceY + guidance.length * m.BODY * 1.3;
      nodes.push({ type: 'ask', name: 'camera-preview', x: c.x, y: end + gap + h / 2, w: inner, h, label, guidance, guidanceY });
      end += gap + h;
      if (s.camera.action) {
        const n = button('setup-camera-action', 'camera', s.camera.action, inner, 96);
        n.x = c.x; n.y = end + gap + n.h / 2;
        nodes.push(n); end += gap + n.h;
      }
      const lines = wrap(s.camera.status, inner, m.BODY);
      if (lines.length) {
        const h = lines.length * m.BODY * 1.3;
        nodes.push({ type: 'cameraMessage', name: 'body-calibration-status', x: c.x, y: end + gap + h / 2, w: inner, h, lines });
        end += gap + h;
      }
    } else if (s.camera.state !== 'framing') {
      const label = wrap(s.camera.label, inner - 40, m.BODY, 700), guidance = wrap(s.camera.guidance, inner - 40, m.TEXT_MIN);
      const guidanceY = Math.max(198, 152 + Math.max(0, label.length - 1) * m.BODY * 1.3 + m.BODY * .3 + 12 + m.TEXT_MIN);
      const h = Math.max(260, label.length ? 152 + (label.length - 1) * m.BODY * 1.3 + m.BODY * .3 + 24 : 0,
        guidance.length ? guidanceY + (guidance.length - 1) * 32 + m.TEXT_MIN * .3 + 24 : 0);
      const y = Math.max(480 - top - h / 2, headerH + gap);
      nodes.push({ type: 'ask', name: 'camera-preview', x: c.x, y: y + h / 2, w: inner, h, label, guidance, guidanceY });
      end = y + h;
      if (s.camera.action) {
        const n = button('setup-camera-action', 'camera', s.camera.action, Math.min(360, inner), 75);
        n.x = c.x; n.y = Math.max(680 - top - n.h / 2, end + gap) + n.h / 2;
        nodes.push(n); end = n.y + n.h / 2;
      }
      const status = wrap(s.camera.status, c.w - 112, m.TEXT_MIN);
      if (status.length) {
        const h = Math.max(86, 48 + (status.length - 1) * m.TEXT_MIN * 1.3 + m.TEXT_MIN * .3);
        const y = Math.max(778 - top - h / 2, end + gap);
        nodes.push({ type: 'cameraMessage', name: 'body-calibration-status', x: c.x, y: y + h / 2,
          w: c.w - 80, h, lines: status });
        end = y + h;
      }
    } else {
      const w = phone ? inner : Math.min(560, inner) - 40, size = phone ? m.BODY : m.TEXT_MIN;
      const guidance = wrap(s.camera.guidance, w, size);
      const guidanceH = guidance.length * size * 1.3;
      const previewTop = Math.max(120, headerH + gap + (guidance.length ? guidanceH + gap : 0));
      if (guidance.length) nodes.push({ type: 'guidance', name: 'setup-camera-guidance', x: c.x,
        y: previewTop - gap - guidanceH / 2, w, h: guidanceH, lines: guidance, size });
      const status = wrap(s.camera.status, w - size * 1.3, size, 700);
      const pillH = Math.round(size * 1.8), statusExtra = Math.max(0, status.length - 1) * size * 1.3;
      const reserve = phone ? pillH + gap + 20 : 96;
      const previewH = Math.max(74 + reserve + statusExtra, c.h - 24 - previewTop), imageH = previewH - reserve - statusExtra;
      nodes.push({ type: 'frame', name: 'camera-preview', x: c.x, y: previewTop + 20 + imageH / 2, w, h: imageH });
      if (s.camera.framing) nodes.push({ type: 'guide', name: 'setup-camera-guide', x: c.x,
        y: previewTop + 34 + (imageH - 28) / 2, w: Math.min(320, w), h: imageH - 28 });
      if (status.length) {
        measure.font = `700 ${size}px ${FONT}`;
        const pillW = Math.min(w, Math.max(...status.map(line => measure.measureText(line).width)) + size * 1.3);
        nodes.push({ type: 'status', name: 'setup-camera-status', x: c.x,
          y: previewTop + previewH - (phone ? pillH : 62) - statusExtra + (pillH + statusExtra) / 2,
          w, h: pillH + statusExtra, pillW, pillH, size, lines: status });
      }
      end = previewTop + previewH;
    }
    // On phones the panel ends right below the last option instead of filling the screen.
    if (kit.fitPanel && m.id === 'mobile' && s.view === 'input' && end + 24 < c.h) {
      kit.fitPanel(end + 24); c = kit.layout.homeCentre; top = c.y - c.h / 2;
    }
    const scroll = end > c.h - 24 + .5, arrows = scroll && !phone;
    const viewH = Math.max(m.TARGET_MIN, c.h - 48 - (arrows ? m.TARGET_MIN + gap : 0));
    const limit = Math.max(0, end - 24 - viewH), stops = [0];
    const stride = Math.max(m.TARGET_MIN, viewH - Math.max(gap, m.H3 * 1.3, m.BODY * 1.3));
    for (let y = stride; y < limit; y += stride) stops.push(y);
    if (limit) stops.push(limit);
    for (const n of nodes) if (n.action) {
      const centre = n.h > viewH ? n.y - n.h / 2 + m.TARGET_MIN / 2 : n.y;
      stops.push(Math.max(0, Math.min(limit, centre - 24 - viewH / 2)));
    }
    stops.splice(0, stops.length, ...[...new Set(stops)].sort((a, b) => a - b));
    const shape = JSON.stringify([s.view, ...Object.values(m), c.x, c.y, c.w, c.h, viewH,
      ...nodes.map(n => [n.type, n.name, n.action, n.id, n.x, n.y, n.w, n.h])]);
    return { m, c, top, nodes, scroll, arrows, viewH, stops, shape };
  }
  function install(next, geo = geometry(next)) {
    const saved = offset, turn = ++installation; let candidate;
    if (current && current.view !== next.view) offset = 0;
    try { candidate = buildBody(next, geo); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); if (turn === installation) offset = saved; throw error; }
    if (removed || turn !== installation) { candidate.remove(); return; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial, initialGeo) {
    let snapshot = initial, geo = initialGeo, dead = false, body, stopTick, panel, motion;
    const owned = [], before = new Set(kit.items), bindings = [], moves = [], movers = new Set(), motions = new Set();
    const m = geo.m, ctx = { kit, menu };
    function capability(n) {
      if (n.action === 'selectInput') return snapshot.view === 'input' ? snapshot.choices[n.index] : null;
      if (n.action === 'account') return snapshot.view === 'input' ? snapshot.account : null;
      if (n.action === 'showAll') return snapshot.view === 'input' ? snapshot.showAll : null;
      if (n.action === 'camera') return snapshot.view === 'camera' ? snapshot.camera.action : null;
      return snapshot.view === 'vr' ? snapshot.entry : null;
    }
    const actionName = n => n.action === 'account' || n.action === 'camera' ? capability(n)?.kind : n.action;
    function blocked(n) {
      const value = capability(n);
      return snapshot.busy !== false || snapshot.disabled !== false || value?.available !== true || value?.disabled !== false
        || typeof actions[actionName(n)] !== 'function'
        || (n.action === 'selectInput' && (typeof value?.id !== 'string' || !value.id || value.id !== n.id))
        || (n.action === 'camera' && (snapshot.view !== 'camera'
          || (value?.kind === 'allowCamera' ? snapshot.camera.state !== 'permission' : snapshot.camera.state !== 'blocked')));
    }
    function live(it) {
      return !dead && !removed && revealed && current === body && it?.alive && !it.removing && !it.hidden
        && !it.disabled && it.show >= .9 && it.want >= 1 && !it.target?.disabled;
    }
    function invoke(n, it, input) {
      if (!live(it) || motion?.busy || blocked(n)) return;
      if (n.action === 'selectInput') actions.selectInput?.(capability(n).id, it, input);
      else actions[actionName(n)]?.(it, input);
    }
    function lines(g, values, x, y, size, weight = 400, align = 'center', color = palette.text, pitch = size * 1.3, role = undefined) {
      values.forEach((value, i) => T(g, value, x, y + i * pitch, { size, weight, role, align, color }));
    }
    function paint(g, W, H, n) {
      if (n.type === 'header') {
        lines(g, n.title, n.inset, n.titleY, n.titleSize, 700, 'left', palette.text, n.titleSize * 1.25);
        lines(g, n.subtitle, n.inset, n.subY, n.subtitleSize, 400, 'left', m.id === 'vr' ? palette.text : palette.mutedText, n.subtitleSize * 1.3, 'subtitle');
      } else if (n.type === 'card') {
        const selected = n.action === 'selectInput' && capability(n)?.selected === true;
        rr(g, 0, 0, W, H, 20); g.fillStyle = selected ? palette.selectedFill : palette.rowFill; g.fill();
        if (selected) { const stroke = strokeWidth(3, m); rr(g, stroke / 2, stroke / 2, W - stroke, H - stroke, 19);
          g.strokeStyle = palette.highlight; g.lineWidth = stroke; g.stroke(); }
        const ink = selected ? palette.highlight : palette.text;
        const cx = n.textX ? 60 : W / 2, cy = n.textX ? H / 2 : H * .38;
        if (n.icon === 'mouse') {
          rr(g, cx - 23, cy - 34, 46, 68, 23); g.strokeStyle = ink; g.lineWidth = strokeWidth(4, m); g.stroke();
          rr(g, cx - 3, cy - 21, 6, 17, 3); g.fillStyle = ink; g.fill();
        } else if (n.icon === 'touch') {
          // A fingertip with a tap ring.
          g.strokeStyle = ink; g.lineWidth = strokeWidth(4, m); g.lineCap = 'round';
          g.beginPath(); g.arc(cx, cy - 8, 26, Math.PI * .85, Math.PI * 2.15); g.stroke();
          g.beginPath(); g.moveTo(cx - 11, cy + 36); g.lineTo(cx - 11, cy - 8);
          g.arc(cx, cy - 8, 11, Math.PI, Math.PI * 2); g.lineTo(cx + 11, cy + 36); g.stroke();
        } else glyph(g, n.icon, cx, cy, 34, ink);
        if (n.textX) {
          const top = (H - n.textH) / 2;
          lines(g, n.label, n.textX, top + n.labelSize, n.labelSize, 700, 'left', palette.text, n.labelSize * 1.25);
          lines(g, n.detail, n.textX, top + n.label.length * n.labelSize * 1.25 + m.TEXT_MIN, m.TEXT_MIN, 400, 'left', palette.mutedText);
          return;
        }
        lines(g, n.label, W / 2, H * .38 + 92, n.labelSize, 700, 'center', palette.text, n.labelSize * 1.25);
        lines(g, n.detail, W / 2, H * .38 + n.detailY, m.TEXT_MIN, 400, 'center', palette.mutedText);
      } else if (n.type === 'button') {
        const primary = n.action === 'camera' && actionName(n) === 'allowCamera', disabled = blocked(n);
        rr(g, 0, 0, W, H, Math.min(H / 2, 20));
        g.fillStyle = primary ? (disabled ? palette.panelFill : palette.cta) : palette.rowFill; g.fill();
        if (primary && disabled) { g.save(); g.globalAlpha *= .5; g.fillStyle = palette.cta; g.fill(); g.restore(); }
        const ink = primary ? (disabled ? palette.text : palette.ctaText) : disabled ? palette.disabled : palette.text;
        if (n.icon) glyph(g, n.icon, 34, H / 2, 10, ink);
        lines(g, n.lines, W / 2 + (n.icon ? 14 : 0), (H - (n.lines.length - 1) * n.size * 1.3) / 2 + n.size * .36,
          n.size, 700, 'center', ink);
      } else if (n.type === 'notice') {
        lines(g, n.lines, n.phone ? 0 : W / 2, 24 + n.size, n.size, 700, n.phone ? 'left' : 'center');
      } else if (n.type === 'ask') {
        glyph(g, 'webcam', W / 2, 62, 40, palette.text);
        lines(g, n.label, W / 2, 152, m.BODY, 700);
        if (m.phonePortrait) lines(g, n.guidance, W / 2, n.guidanceY, m.BODY);
        else lines(g, n.guidance, W / 2, n.guidanceY, m.TEXT_MIN, 400, 'center', palette.mutedText, 32);
      } else if (n.type === 'guidance') lines(g, n.lines, W / 2, n.size, n.size, 400, 'center', m.phonePortrait ? palette.text : palette.mutedText);
      else if (n.type === 'cameraMessage') lines(g, n.lines, W / 2, m.phonePortrait ? m.BODY : 24, m.phonePortrait ? m.BODY : m.TEXT_MIN);
      else if (n.type === 'frame') {
        rr(g, 0, 0, W, H, 18); g.fillStyle = '#3C5A6B'; g.fill();
        const frame = snapshot.view === 'camera' ? snapshot.camera.frame : null;
        if (frame?.source && Number.isFinite(frame.frameVersion) && frame.frameVersion >= 0
          && Number.isFinite(frame.width) && Number.isFinite(frame.height) && frame.width > 0 && frame.height > 0) {
          const scale = Math.min(W / frame.width, H / frame.height), w = frame.width * scale, h = frame.height * scale;
          g.save(); rr(g, 0, 0, W, H, 18); g.clip();
          g.drawImage(frame.source, (W - w) / 2, (H - h) / 2, w, h); g.restore();
        } else glyph(g, 'webcam', W / 2, H / 2, 34, '#8FA9B8');
      } else if (n.type === 'guide') {
        const inFrame = snapshot.view === 'camera' ? snapshot.camera.framing?.inFrame : null, stroke = strokeWidth(3, m);
        g.setLineDash([10, 8]); g.lineWidth = stroke;
        g.strokeStyle = inFrame === true ? '#3FDDB0' : inFrame === false ? palette.highlight : '#8FA9B8';
        rr(g, stroke / 2, stroke / 2, W - stroke, H - stroke, 14); g.stroke(); g.setLineDash([]);
      } else if (n.type === 'status') {
        const inFrame = snapshot.view === 'camera' ? snapshot.camera.framing?.inFrame : null;
        rr(g, (W - n.pillW) / 2, 0, n.pillW, H, n.pillH / 2);
        g.fillStyle = inFrame === true ? '#BFF3E3' : inFrame === false ? palette.highlight : palette.rowFill; g.fill();
        lines(g, n.lines, W / 2, n.pillH / 2 + n.size * .36, n.size, 700, 'center',
          m.phonePortrait && typeof inFrame === 'boolean' ? palette.ctaText : palette.text);
      }
    }
    function values(n, hit = false) {
      if (hit) return [blocked(n)];
      if (n.type === 'header') return [...n.title, '|', ...n.subtitle];
      if (n.type === 'card') return [...n.label, '|', ...n.detail, n.icon, capability(n)?.selected === true, blocked(n)];
      if (n.type === 'button') return [...n.lines, n.size, n.icon, actionName(n), blocked(n)];
      if (n.type === 'ask') return [...n.label, '|', ...n.guidance];
      if (n.type === 'frame') { const f = snapshot.view === 'camera' ? snapshot.camera.frame : null; return [f?.source, f?.frameVersion, f?.width, f?.height]; }
      if (n.type === 'guide') return [snapshot.view === 'camera' ? snapshot.camera.framing?.inFrame : null];
      if (n.type === 'status') return [...n.lines, snapshot.view === 'camera' ? snapshot.camera.framing?.inFrame : null];
      return [...n.lines];
    }
    function remove() {
      if (dead) return; dead = true; stopTick?.();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      bindings.length = 0; moves.length = 0; movers.clear(); motions.clear();
    }
    try {
      panel = onboardingPanel(kit, 'setup-panel', null, { title: '', subtitle: '' });
      const viewport = { x: geo.c.x - geo.c.w / 2 + 24, y: geo.top + 24, w: geo.c.w - 48, h: geo.viewH };
      function add(n, i, hit = false, split = false) {
        const h = hit ? m.TARGET_MIN : n.h, y = hit ? n.y - n.h / 2 + h / 2 : n.y;
        const it = kit.add({ kind: 'plate', noMat: true, name: `${n.name}${split && !hit ? '-copy' : ''}`,
          x: n.x, y: geo.top + y, w: n.w, h,
          depth: n.type === 'guide' ? 1.74 : ['frame', 'ask', 'status'].includes(n.type) ? 1.75 : n.type === 'button' ? 1.69 : 1.7,
          label: n.action ? capability(n)?.label ?? undefined : undefined,
          draw: hit ? () => {} : (g, W, H) => paint(g, W, H, geo.nodes[i]),
          onSelect: n.action && (!split || hit) ? (part, input) => { if (part === it) invoke(geo.nodes[i], part, input); } : undefined });
        it.panel = panel; it.scrollViewports = [viewport];
        const move = movingPart(ctx, it, viewport, movers);
        moves.push({ it, i, y, move });
        bindings.push({ it, i, hit, previous: values(n, hit) });
        return it;
      }
      geo.nodes.forEach((n, i) => {
        const split = Boolean(n.action && n.h > geo.viewH);
        add(n, i, false, split); if (split) add(n, i, true, true);
      });
      motion = scrollMotion(menu, offset, geo.stops.length - 1, value => { offset = value; }, (value, busy) => {
        const at = Math.floor(value), last = geo.stops.length - 1;
        const position = value >= last ? geo.stops[last] : geo.stops[at] + (geo.stops[at + 1] - geo.stops[at]) * (value - at);
        for (const row of moves) {
          row.move(geo.nodes[row.i].x, geo.top + row.y - position, busy);
          const n = geo.nodes[row.i];
          if (n.action && blocked(n)) disableTarget(menu, row.it, true);
          if (n.type === 'button' && n.action === 'camera' && actionName(n) === 'allowCamera')
            row.it.fade = row.it.disabled ? 1 / .45 : 1;
        }
      }, motions, panel, { axis: 'y', viewports: [viewport], stops: geo.stops, owner: panel, depth: moves[0]?.it.depth });
      if (geo.arrows) {
        const y = geo.top + 24 + geo.viewH + m.TARGET_GAP + m.TARGET_MIN / 2, pitch = m.TARGET_MIN + m.TARGET_GAP;
        motion.arrows = ['up', 'down'].map((direction, i) => homeV2Chevron(ctx, `setup-${direction}`,
          geo.c.x + (i ? 1 : -1) * pitch / 2, y, direction, false,
          it => { if (live(it)) motion.move(i ? 1 : -1); }));
        motion.arrows.forEach(it => { it.panel = panel; movers.add(it); });
      }
      motion.reset(offset);
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      if (geo.scroll) stopTick = attachScrollTicker(menu, motions, movers);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    body = { parts: owned, view: snapshot.view, matches(nextGeo) { return geo.shape === nextGeo.shape; },
      update(next, nextGeo) {
        snapshot = next; geo = nextGeo;
        motion.paint();
        for (const b of bindings) {
          const n = geo.nodes[b.i], nextValues = values(n, b.hit);
          if (n.action) b.it.label = capability(n)?.label ?? undefined;
          if (!same(nextValues, b.previous)) { b.previous = nextValues; b.it.redraw(); }
        }
      }, reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
    return body;
  }
  install(model);
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { const geo = geometry(next); if (current.matches(geo)) current.update(next, geo); else install(next, geo); } },
    remove() { if (!removed) { removed = true; installation++; current.remove(); } } };
}
