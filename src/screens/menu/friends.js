// @ts-check
// Authored Friends page only. The host owns domain truth, routes and shared bars.
import { part, chevron, disableTarget, movingPart, scrollMotion, attachScrollTicker,
  T, FONT, palette, rr, glyph, wrapLines, strokeWidth, profileIcon } from '../../menu-kit/index.js';

/**
 * @param {{kit:object,menu?:object}} context Existing host kit and runtime.
 * @param {{model:import('./friends-contracts.js').FriendsModel,actions:import('./friends-contracts.js').FriendsActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createFriendsScreen({ kit, menu = kit.menu }, { model, actions }) {
  const PAD = 24, ctx = { kit, menu }, measure = document.createElement('canvas').getContext('2d');
  const CODE_KEYS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', CODE_PAGES = Math.ceil(CODE_KEYS.length / 6);
  let current, removed = false, revealed = false, revealOptions, offset = 0, keypadPage = 0;
  const line = (text, size, weight = 400, color = 'text') => ({ text, size, weight, color });
  const unknown = v => v == null ? '—' : String(v);
  function layoutLines(lines, width, padding = 0) {
    let y = padding; const out = [];
    for (const l of lines) for (const text of wrapLines(measure, l.text, Math.max(1, width), { size: l.size, weight: l.weight })) {
      out.push({ ...l, text, y: y + l.size * 0.95 }); y += l.size * 1.32;
    }
    return { lines: out, h: y + padding };
  }
  function activityLines(f, m) {
    const counts = f.reactions.map(r => `${r.emoji} ${unknown(r.count)}`).join('  ');
    const reactions = f.isYou ? [counts, f.reactedBy.join(', ')].filter(Boolean).join(' · ') || 'No reactions yet' : counts;
    return [line(`${f.isYou ? 'You' : f.who} · ${f.when}`, m.BODY, 700), line(f.what, m.TEXT_MIN),
      ...(reactions ? [line(reactions, m.TEXT_MIN, 400, 'mutedText')] : [])];
  }
  function describe(s) {
    const m = kit.metrics, L = kit.layout, c = L.centre;
    // Home supplies a read-only list, unlike the full multi-section Friends screen.
    const phoneList = m.phonePortrait && (!s.signedIn || (s.section === 'list' && s.sections.length === 1));
    const panelBottom = phoneList ? L.bottom - L.inset : c.bottom;
    const w = m.id === 'desktop' ? Math.min(s.signedIn ? 1300 : 760, L.width - 2 * L.inset) : c.w;
    const inner = w - PAD * 2, message = !s.signedIn ? 'Sign in to add friends.' : [s.restriction, s.message].filter(Boolean).join(' · ');
    const subtitle = message ? wrapLines(measure, message, inner, { size: m.TEXT_MIN, weight: 400 }).slice(0, 2) : [];
    const contentTop = c.top + (subtitle.length ? 130 + (subtitle.length - 1) * 32 : 96);
    const top = contentTop + (s.signedIn && !phoneList ? m.TARGET_MIN + m.TARGET_GAP : PAD), bottom = panelBottom - PAD;
    const items = [];
    const spec = (name, label, action, args = [], disabled = false, primary = false) => ({ name, label, action, args, disabled, primary });
    const text = (name, lines, fill = true, profileIconId = null) => items.push({ name, kind: 'text', lines, fill, profileIconId, specs: [] });
    const row = (name, person, lines, specs, btnW = 170, reaction = false) => items.push({ name, kind: 'row', profileIconId: person.profileIconId, lines, specs, btnW, reaction, fill: true });
    const buttons = (name, specs, btnW = 320) => items.push({ name, kind: 'buttons', lines: [], specs, btnW });
    if (!s.signedIn) buttons('signin-row', [spec('friends-signin', 'Sign in', 'guestSignIn', [], s.signInDisabled, true)], phoneList ? inner : 420);
    else if (s.section === 'activity' || s.section === 'you') {
      if (s.section === 'activity' && s.summary) text('activity-summary', [line(s.summary, m.BODY, 700)], false);
      if (s.section === 'you') items.push({ name: 'you-streaks', kind: 'progress', specs: [], lines: [], fill: true, progress: s.progress });
      for (const f of s.section === 'you' ? s.yourActivity : s.activity) {
        const name = `${s.section === 'you' ? 'you-activity' : 'activity'}-${f.id}`;
        if (f.isYou || s.section === 'you' || !f.reactions.length) text(name, activityLines(f, m), true, f.profileIconId);
        else row(name, f, activityLines(f, m), f.reactions.map(r => ({ ...spec(`react-${f.id}-${r.id}`, r.emoji, 'react', [f.id, r.id], Boolean(f.disabled || r.disabled)), selected: r.selected })), 90, true);
      }
    } else if (s.section === 'code') {
      items.push({ name: 'friends-code-card', kind: 'qr', lines: [line('Your friend code', m.TEXT_MIN, 400, 'mutedText'),
        line(s.code.value ?? '—', Math.round(m.H1 * 1.15), 700), line('Share it, or let a friend scan the QR.', m.TEXT_MIN, 400, 'mutedText')], specs: [], fill: true, qr: s.code.qr });
      buttons('code-actions', [spec('friends-invite', 'Invite', 'invite', [], s.code.disabled || s.code.inviteDisabled, true),
        spec('friends-new-code', 'New code', 'newCode', [], s.code.disabled || s.code.newCodeDisabled)]);
    } else if (s.section === 'add') {
      items.push({ name: 'friend-code-field', kind: 'code', lines: [], specs: [], fill: true, value: s.add.value });
      const n = (inner - m.TARGET_GAP * 5) / 6 >= m.TARGET_MIN ? 6 : 3;
      const keys = [...CODE_KEYS.slice(keypadPage * 6, keypadPage * 6 + 6)];
      for (let start = 0; start < keys.length; start += n) buttons(`code-keys-${start}`, keys.slice(start, start + n).map(key => spec(`kp-${key}`, key, 'enterCodeKey', [key], s.add.disabled || s.add.value.length >= 6)), 110);
      buttons('code-controls', [spec('kp-page', `Keys ${keypadPage + 1}/${CODE_PAGES} ›`, 'nextCodeKeys', [], s.add.disabled),
        spec('kp-back', '⌫ Delete', 'deleteCodeKey', [], s.add.disabled), spec('kp-send', 'Send request', 'sendRequest', [s.add.value], s.add.disabled || s.add.sendDisabled, true)], Infinity);
      if (s.add.findHandleVisible) buttons('find-handle-row', [spec('friends-find-handle', 'Find by handle', 'findByHandle', [], s.add.disabled || s.add.findHandleDisabled)], 420);
    } else if (s.section === 'requests') {
      for (const r of s.requests) row(`req-${r.id}`, r, [line(r.text, m.BODY, 700)], [spec(`req-accept-${r.id}`, 'Accept', 'acceptRequest', [r.id], r.disabled || r.acceptDisabled, true), spec(`req-decline-${r.id}`, 'Decline', 'declineRequest', [r.id], r.disabled || r.declineDisabled)]);
    } else if (s.section === 'list') {
      for (const f of s.friends) {
        const lines = [line(f.handle, m.BODY, 700), ...(f.last ? [line(`played ${f.last}`, m.TEXT_MIN, 400, 'mutedText')] : [])];
        if (phoneList) text(`friend-${f.id}`, lines, true, f.profileIconId);
        else row(`friend-${f.id}`, f, lines, ['Remove', 'Block', 'Report'].map(label => spec(`friend-${label.toLowerCase()}-${f.id}`, label, `${label.toLowerCase()}Friend`, [f.id], f.disabled || f[`${label.toLowerCase()}Disabled`])), 160);
      }
    } else if (s.section === 'referrals') {
      text('friends-referrals', [...(s.referral.title ? [line(s.referral.title, m.BODY, 700, 'highlight')] : []), ...(s.referral.body ? [line(s.referral.body, m.TEXT_MIN)] : [])]);
    }
    for (const item of items) {
      const n = item.specs.length;
      item.bw = n ? Math.min(item.btnW, (inner * (item.reaction ? 0.5 : 0.6) - m.TARGET_GAP * n) / n) : 0;
      item.stacked = item.kind === 'row' && item.bw < (item.reaction ? m.TARGET_MIN : 140);
      item.textW = item.kind === 'row' && !item.stacked ? inner - n * (item.bw + m.TARGET_GAP) : inner;
      item.qrSize = Math.min(220, Math.round((inner - PAD * 2) * 0.36));
      const textWidth = item.kind === 'qr' ? inner - PAD * 3 - item.qrSize : item.textW - (item.fill ? PAD * 2 : 0);
      item.iconWidth = item.profileIconId ? PAD * 3 : 0;
      item.textLayout = layoutLines(item.lines, textWidth - item.iconWidth, item.fill && item.kind !== 'qr' ? 18 : 0);
      item.textH = Math.max(item.kind === 'row' ? m.TARGET_MIN : 0, item.textLayout.h);
      item.h = item.kind === 'progress' ? 260 : item.kind === 'code' ? 160 : item.kind === 'qr' ? Math.max(item.qrSize, item.textLayout.h) + PAD * 2 : item.kind === 'buttons' ? m.TARGET_MIN : item.textH + (item.stacked ? m.TARGET_GAP + m.TARGET_MIN : 0);
    }
    const tops = []; let total = 0;
    items.forEach(item => { tops.push(total); total += item.h + m.TARGET_GAP; });
    total = Math.max(0, total - m.TARGET_GAP);
    const scroll = total > bottom - top + 0.5;
    let h = bottom - top;
    if (scroll && !phoneList) {
      h -= m.TARGET_MIN + m.TARGET_GAP;
      let used = 0;
      for (const item of items) { const next = used + (used ? m.TARGET_GAP : 0) + item.h; if (next > h + 0.5) break; used = next; }
      h = Math.min(h, Math.max(Math.min(items[0]?.h ?? 0, h), used));
    }
    const stops = [0];
    if (scroll) {
      for (const y of tops.slice(1)) {
        if (phoneList && y >= total - h) break;
        stops.push(y);
        if (total - y <= h + 0.5) break;
      }
      if (phoneList && stops.at(-1) < total - h) stops.push(total - h);
    }
    const shape = JSON.stringify([m.id, L.width, L.height, c.x, c.y, c.h, w, top, h, s.signedIn, s.showBack, s.section,
      s.sections.map(t => [t.id, t.label]), items.map(it => [it.name, it.kind, it.h, it.textW, it.specs.map(b => [b.name, b.label])])]);
    return { m, c, w, inner, phoneList, panelBottom, contentTop, top, subtitle, items, tops, scroll, h, stops, shape };
  }
  function install(next) {
    const saved = offset; let candidate;
    try { candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offset = saved; throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial) {
    let snapshot = initial, geo = describe(initial), dead = false, stopTick, motion;
    const { m, c, w, inner, phoneList, panelBottom, top, h, tops, scroll, stops } = geo;
    const limit = stops.length - 1;
    const before = new Set(kit.items), owned = [], rows = [], controls = [], bodyPaint = [], motions = new Set(), moving = new Set();
    let pagePart;
    const paintKey = item => JSON.stringify([item.lines, item.textLayout, item.value, item.progress, item.profileIconId]);
    const viewport = { x: c.x - inner / 2, y: top, w: inner, h };
    offset = Math.min(limit, Math.max(0, offset));
    const blocked = b => b.disabled || (b.action !== 'nextCodeKeys' && !actions[b.action]) || (b.action !== 'guestSignIn' && b.action !== 'back' && (snapshot.disabled || Boolean(snapshot.restriction)));
    function actionButton(get, x, y, width) {
      const b = get();
      const it = part(kit, b.name, x, y, width, m.TARGET_MIN, (g, W, H, native) => {
        const live = get(), filled = live.primary && !native.disabled;
        rr(g, 0, 0, W, H, 18); g.fillStyle = filled ? palette.cta : live.selected ? palette.selectedFill : palette.rowFill; g.fill();
        if (live.selected) { rr(g, 1.5, 1.5, W - 3, H - 3, 15); g.strokeStyle = palette.highlight; g.lineWidth = strokeWidth(3, m); g.stroke(); }
        let size = m.BODY; measure.font = `700 ${size}px ${FONT}`;
        while (size > m.TEXT_MIN && measure.measureText(live.label).width > W - 40) { size--; measure.font = `700 ${size}px ${FONT}`; }
        T(g, live.label, W / 2, H / 2 + size * 0.36, { size, align: 'center', color: filled ? palette.ctaText : native.disabled ? palette.mutedText : palette.text, max: W - 24 });
      }, (native, input) => {
        const live = get();
        if (dead || removed || native.disabled || blocked(live)) return;
        if (live.action === 'nextCodeKeys') {
          const priorPage = keypadPage;
          keypadPage = (keypadPage + 1) % CODE_PAGES;
          try { install(snapshot); } catch (error) { keypadPage = priorPage; throw error; }
        } else actions[live.action]?.(...live.args, native, input);
      }, { kind: 'plate', noMat: true, depth: 1.69 });
      controls.push({ it, get }); return it;
    }
    function paint(value = offset, busy = false) {
      const i = Math.floor(value), pos = value >= limit ? stops[limit] : stops[i] + (stops[i + 1] - stops[i]) * (value - i);
      const previous = new Map(controls.map(({ it }) => [it, it.disabled]));
      controls.forEach(({ it, get }) => disableTarget(menu, it, Boolean(blocked(get()))));
      rows.forEach(r => r.place(r.x, r.y - (scroll ? pos : 0), busy));
      controls.forEach(({ it, get }) => {
        if (blocked(get())) disableTarget(menu, it, true);
        it.fade = (it.disabled ? 1 / 0.45 : 1) * (it.baseFade ?? 1);
        if (previous.get(it) !== it.disabled) it.redraw();
      });
    }
    function remove() { if (dead) return; dead = true; stopTick?.(); for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); } motions.clear(); moving.clear(); }
    try {
      const panel = part(kit, 'friends-panel', c.x, (c.top + panelBottom) / 2, w, panelBottom - c.top, (g, W) => {
        T(g, 'Friends', PAD, 66, { size: m.H2, color: palette.text, max: W - PAD * 2 });
        geo.subtitle.forEach((l, i) => T(g, l, PAD, 106 + i * 32, { size: m.TEXT_MIN, weight: 400, color: palette.mutedText, max: inner }));
      }, undefined, { v2Centre: true });
      pagePart = panel;
      if (!phoneList && initial.signedIn && initial.sections.length) {
        const sections = initial.sections, ty = geo.contentTop + m.TARGET_MIN / 2;
        const tab = (index, x, width) => actionButton(() => ({ name: `friends-${snapshot.sections[index].id}`, label: snapshot.sections[index].label, action: 'selectSection', args: [snapshot.sections[index].id], disabled: snapshot.sections[index].disabled, selected: snapshot.sections[index].id === snapshot.section }), x, ty, width);
        if (m.id === 'mobile') {
          const index = Math.max(0, sections.findIndex(t => t.id === initial.section));
          tab(index, c.x, inner - 2 * (m.TARGET_MIN + m.TARGET_GAP));
          for (const [delta, dir, x] of [[-1, 'left', c.x - inner / 2 + m.TARGET_MIN / 2], [1, 'right', c.x + inner / 2 - m.TARGET_MIN / 2]]) {
            const target = (index + delta + sections.length) % sections.length;
            const it = chevron(ctx, `friends-sec-${delta < 0 ? 'prev' : 'next'}`, x, ty, dir, false, (native, input) => {
              const b = { action: 'selectSection', disabled: snapshot.sections[target].disabled };
              if (!dead && !removed && !native.disabled && !blocked(b)) actions.selectSection?.(snapshot.sections[target].id, native, input);
            });
            controls.push({ it, get: () => ({ action: 'selectSection', disabled: snapshot.sections[target].disabled }) });
          }
        } else {
          const tw = (inner - m.TARGET_GAP * (sections.length - 1)) / sections.length;
          sections.forEach((t, i) => tab(i, c.x - inner / 2 + tw / 2 + i * (tw + m.TARGET_GAP), tw));
        }
      }
      geo.items.forEach((item, index) => {
        const y = top + tops[index] + item.h / 2, left = c.x - inner / 2, group = [];
        if (item.kind !== 'buttons') {
          const width = item.textW, x = left + width / 2;
          const it = part(kit, item.name, x, y - item.h / 2 + (item.kind === 'row' ? item.textH : item.h) / 2, width, item.kind === 'row' ? item.textH : item.h, (g, W, H) => {
            const live = geo.items[index];
            if (live.fill) { rr(g, 0, 0, W, H, 16); g.fillStyle = palette.rowFill; g.fill(); }
            if (live.kind === 'progress') {
              const p = snapshot.progress;
              T(g, `${unknown(p.dayStreak)}-day streak`, PAD, 52, { size: m.BODY, color: palette.text, max: W / 2 - PAD * 1.5 });
              T(g, `${unknown(p.weekStreak)}-week streak`, W / 2, 52, { size: m.BODY, color: palette.text, max: W / 2 - PAD });
              T(g, `${unknown(p.weekMinutes)} minutes this week`, PAD, 92, { size: m.TEXT_MIN, weight: 400, color: palette.text, max: W - PAD * 2 });
              g.fillStyle = palette.divider; g.fillRect(PAD, 112, W - PAD * 2, strokeWidth(2, m));
              T(g, 'Last 7 days', PAD, 150, { size: m.TEXT_MIN, weight: 400, color: palette.mutedText });
              const step = Math.min(70, (W - PAD * 2) / 7);
              for (let k = 0; k < 7; k++) {
                const on = p.days[k], cx = PAD + step * (k + 0.5);
                g.beginPath(); g.arc(cx, 194, 22, 0, 7); g.fillStyle = on === true ? palette.cta : palette.cardFill; g.fill();
                if (on === true) glyph(g, 'check', cx, 194, 11, palette.ctaText);
                else if (on == null) T(g, '—', cx, 202, { size: m.TEXT_MIN, align: 'center', color: palette.mutedText });
              }
              T(g, 'today', PAD + step * 6.5, 246, { size: m.TEXT_MIN, weight: 400, color: palette.mutedText, align: 'center', max: step + 20 });
            } else if (live.kind === 'code') {
              T(g, 'Enter a friend code', PAD, 40, { size: m.TEXT_MIN, color: palette.mutedText, max: W - PAD * 2 });
              const bw = Math.min(76, (W - PAD * 2 - 30 - 50) / 6);
              for (let k = 0; k < 6; k++) {
                const bx = PAD + k * (bw + 10) + (k > 3 ? 30 : 0);
                rr(g, bx, 60, bw, 80, 12); g.fillStyle = palette.cardFill; g.fill(); g.lineWidth = strokeWidth(2, m); g.strokeStyle = palette.mutedText; g.stroke();
                if (live.value[k]) T(g, live.value[k], bx + bw / 2, 116, { size: m.BODY, color: palette.text, align: 'center', max: bw - 8 });
              }
              T(g, '-', PAD + 4 * (bw + 10) + 5, 112, { size: m.BODY, color: palette.text, max: 20 });
            } else {
              const inset = live.fill ? PAD : 0;
              if (live.profileIconId) profileIcon(live.profileIconId, true).draw(g, PAD * 2, H / 2, PAD);
              live.textLayout.lines.forEach(l => T(g, l.text, inset + live.iconWidth, (live.kind === 'qr' ? PAD : 0) + l.y, { size: l.size, weight: l.weight, color: palette[l.color] ?? palette.text, max: live.kind === 'qr' ? W - PAD * 3 - live.qrSize : W - inset * 2 - live.iconWidth }));
              if (live.kind === 'qr' && live.qr) { g.fillStyle = '#fff'; g.fillRect(W - PAD - live.qrSize, PAD, live.qrSize, live.qrSize); g.drawImage(live.qr, W - PAD - live.qrSize, PAD, live.qrSize, live.qrSize); }
            }
          }, undefined, { kind: 'plate', noMat: true, depth: 1.72 });
          group.push(it); bodyPaint.push({ it, index });
        }
        const n = item.specs.length;
        if (n) {
          const ownRow = item.kind === 'buttons' || item.stacked;
          const bw = ownRow ? Math.min(item.btnW, (inner - m.TARGET_GAP * (n - 1)) / n) : item.bw;
          const span = n * bw + (n - 1) * m.TARGET_GAP;
          const x0 = ownRow ? c.x - span / 2 : left + item.textW + m.TARGET_GAP;
          const by = item.stacked ? y - item.h / 2 + item.textH + m.TARGET_GAP + m.TARGET_MIN / 2 : y;
          item.specs.forEach((b, k) => group.push(actionButton(() => geo.items[index].specs[k], x0 + bw / 2 + k * (bw + m.TARGET_GAP), by, bw)));
        }
        for (const it of group) { it.panel = panel; it.scrollViewports = [viewport]; rows.push({ it, x: it.x, y: it.y, place: movingPart(ctx, it, viewport, moving) }); }
      });
      motion = scrollMotion(menu, offset, limit, value => { offset = value; }, paint, motions, panel, { axis: 'y', viewports: [viewport], stops, owner: panel, depth: rows[0]?.it.depth });
      if (scroll && !phoneList) {
        const stride = Math.max(100, m.TARGET_MIN + m.TARGET_GAP), y = top + h + m.TARGET_GAP + m.TARGET_MIN / 2;
        motion.arrows = [chevron(ctx, `${initial.section}-list-up`, c.x - stride / 2, y, 'up', false, () => motion.move(-1)), chevron(ctx, `${initial.section}-list-down`, c.x + stride / 2, y, 'down', false, () => motion.move(1))];
        motion.arrows.forEach(it => { it.panel = panel; moving.add(it); });
      }
      if (snapshot.showBack) actionButton(() => ({ name: 'back', label: 'Back', action: 'back', args: [], disabled: snapshot.backDisabled }), kit.layout.left + 220, kit.layout.footerY, 240);
      for (const it of kit.items) if (!before.has(it) && !it.keep) { owned.push(it); if (it !== panel && it.name !== 'back') it.panel = panel; }
      motion.paint(); stopTick = attachScrollTicker(menu, motions, moving);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned, matches(next) { return describe(next).shape === geo.shape; },
      update(next) {
        const prior = geo, buttonKeys = controls.map(({ get }) => JSON.stringify(get()));
        snapshot = next; geo = describe(next);
        if (JSON.stringify(prior.subtitle) !== JSON.stringify(geo.subtitle)) pagePart.redraw();
        bodyPaint.forEach(({ it, index }) => {
          if (paintKey(prior.items[index]) !== paintKey(geo.items[index]) || prior.items[index].qr !== geo.items[index].qr) it.redraw();
        });
        controls.forEach(({ it, get }, index) => { if (buttonKeys[index] !== JSON.stringify(get())) it.redraw(); });
        motion.paint();
      },
      reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  function resize() {
    if (!removed && !current.matches(model)) install(model);
  }
  install(model);
  const phoneWindow = menu.xr?.active ? null : globalThis.window; // g3w1d: rotation can cross portrait/desktop.
  phoneWindow?.addEventListener('resize', resize);
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) {
      if (removed) return;
      if (current.matches(next)) current.update(next); else install(next);
      model = next;
    },
    remove() { if (!removed) { removed = true; phoneWindow?.removeEventListener('resize', resize); current.remove(); } } };
}
