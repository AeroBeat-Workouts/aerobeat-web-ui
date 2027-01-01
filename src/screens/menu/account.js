// @ts-check
// Canonical Account body. Only the host owns identity, services and shared bars.
// bfbg.34: with model.categories the body is two-panel (Categories left, wide settings right; phone uses
// one combined centre view with a category dropdown). Without categories it is the original single panel.
import { paintProfileCard } from './profile-card.js';
import { paintStatTile, statLabelLines, compactStat, workoutTime, wholeNumber } from './stat-tiles.js';
import { part, text, rr, glyph, crown, coverRect, palette, FONT, wrapLines,
  strokeWidth, chevron, disableTarget, movingPart, scrollMotion, attachScrollTicker, modalPopup } from '../../menu-kit/index.js';

const known = value => value == null ? '—' : String(value);
const GUEST_NOTE = 'Signing in keeps your recommended difficulty, streak and progress, and lets you add friends.';

/**
 * @param {{kit:object,menu?:object}} context Existing host kit/runtime.
 * @param {{model:import('./account-contracts.js').AccountModel,actions:import('./account-contracts.js').AccountActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createAccountScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions, offset = 0;
  // bfbg.34: the chosen category survives updates and in-screen rebuilds. Hosts that recreate the
  // screen pass model.category and record actions.selectCategory to restore it.
  let category = model?.category ?? null, categoryOffset = 0;
  function install(next) {
    const saved = offset;
    let candidate;
    try { candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offset = saved; throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial) {
    let snapshot = initial, dead = false, stopTick, panel;
    const before = new Set(kit.items), owned = [], bindings = [], gates = [], motions = new Set(), scrollParts = new Set();
    const m = kit.metrics, L = kit.layout, centre = L.homeCentre;
    const { BODY, TEXT_MIN, H2, H3, TARGET_MIN, TARGET_GAP } = m;
    const LABEL_SM = Math.round((BODY + TEXT_MIN) / 2), PAD = 24, ctx = { kit, menu };
    const phone = m.phonePortrait, mobile = m.id === 'mobile';
    const pageBottom = phone && !snapshot.showBack ? L.bottom - L.inset : centre.bottom;
    const categories = snapshot.signedIn && Array.isArray(snapshot.categories) && snapshot.categories.length > 1 ? snapshot.categories : null;
    const twoPanel = Boolean(categories);
    const active = twoPanel ? categories.find(c => c.id === category) ?? categories[0] : null;
    // Two-panel geometry follows Settings > Achievements: Categories left, wide panel right.
    const c2 = phone ? { ...L.centre, bottom: L.bottom - L.inset } : L.centre;
    const [leftCol, wideCol] = !twoPanel ? [centre, centre] : mobile ? [c2, c2] : L.columns([400, 1120]);
    const colTop = twoPanel ? c2.top : centre.top;
    // Phone: one combined centre view with a category dropdown above the selected settings.
    let picker = null;
    let frame = twoPanel ? wideCol : centre;
    let width = frame.w, inner = width - PAD * 2, left = frame.x - inner / 2;
    let measureCanvas;
    const measure = () => measureCanvas ??= document.createElement('canvas').getContext('2d');
    function textWidth(value, size, weight = 700) {
      const g = measure(); g.font = `${weight} ${size}px ${FONT}`; return g.measureText(String(value)).width;
    }
    const wrap = (value, max, size, weight = 400) => wrapLines(measure(), value, max, { size, weight });
    function fitSize(label, room) {
      for (const size of [BODY, LABEL_SM, TEXT_MIN]) if (textWidth(label, size) <= room) return size;
      return TEXT_MIN;
    }
    const tx = (g, value, x, y, options = {}) => text(g, value, x, y, { size: TEXT_MIN, ...options });
    function bind(it, values) { bindings.push({ it, values, previous: values() }); return it; }
    function gate(it, unavailable) {
      gates.push({ it, unavailable });
      return it;
    }
    function applyGates() {
      for (const { it, unavailable } of gates) {
        if (unavailable()) { disableTarget(menu, it, true); it.fade = it.baseFade ?? 1; }
        else if (!it.scrollViewports) disableTarget(menu, it, false);
      }
    }
    function invoke(fn, nativePart, input, id) {
      if (dead || removed || nativePart.disabled) return;
      if (id === undefined) fn?.(nativePart, input); else fn?.(id, nativePart, input);
    }
    function rowLayout(w, entry) {
      const sub = entry.sub, value = entry.value;
      const right = PAD + (entry.locked ? 44 : 0) + (value ? textWidth(value, TEXT_MIN, 400) + 16 + (value.endsWith('›') ? TEXT_MIN * 0.45 : 0) : 0);
      const room = w - PAD - right, size = fitSize(entry.label, room);
      const labels = textWidth(entry.label, size) <= room ? [entry.label] : wrap(entry.label, room, TEXT_MIN, 700);
      const subs = sub ? wrap(sub, room, TEXT_MIN, 400) : [], lh = labels.length > 1 ? TEXT_MIN : size;
      return { value, room, labels, subs, size: lh, h: Math.max(TARGET_MIN, Math.ceil(16 + labels.length * lh * 1.2 + subs.length * TEXT_MIN * 1.24 + 12)) };
    }
    function card(name, x, y, w, h, draw, select, fill = 'rowFill', locked = false) {
      return kit.add({ kind: 'plate', noMat: true, name, x, y, w, h, depth: 1.72, onSelect: select, locked,
        draw: (g, W, H, it) => {
          if (fill) { rr(g, 0, 0, W, H, 16); g.fillStyle = palette[fill]; g.fill(); }
          draw(g, W, H, it);
        } });
    }
    function pageButton(name, label, x, y, w, select, unavailable, primary = false) {
      const it = kit.add({ kind: 'plate', noMat: true, name, label, x, y, w: Math.max(TARGET_MIN, w), h: TARGET_MIN, depth: 1.69,
        onSelect: (p, input) => { if (!unavailable()) invoke(select, p, input); },
        draw: (g, W, H, p) => {
          const disabled = unavailable(), filled = primary && !disabled;
          p.fade = disabled ? 1 / 0.45 : 1;
          rr(g, 0, 0, W, H, 18); g.fillStyle = filled ? palette.cta : palette.rowFill; g.fill();
          let size = BODY; while (size > TEXT_MIN && textWidth(label, size) > W - 40) size--;
          tx(g, label, W / 2, H / 2 + size * 0.36, { size, align: 'center', color: filled ? palette.ctaText : disabled ? palette.mutedText : palette.text, max: W - 24 });
        } });
      gate(it, unavailable); return bind(it, () => [unavailable()]);
    }
    const subtitleLines = snapshot.signedIn ? [] : wrap('You are playing as a guest.', inner, TEXT_MIN).slice(0, 2);
    let top = (twoPanel ? colTop : centre.top) + (subtitleLines.length ? 130 + (subtitleLines.length - 1) * 32 : 96);
    let bottom = (twoPanel ? c2.bottom : pageBottom) - PAD;
    // Same measured page/row/group geometry as the approved Account source.
    const rowItem = index => ({ h: w => rowLayout(w, snapshot.rows[index]).h, make(x, y, w, h) {
      const read = () => snapshot.rows[index];
      const it = card(`account-${read().id}`, x, y, w, h, (g, W, H) => {
        const entry = read(), r = rowLayout(W, entry);
        let right = W - PAD - (entry.locked ? 44 : 0);
        if (r.value) {
          const more = r.value.endsWith('›'), words = more ? r.value.slice(0, -1).trimEnd() : r.value, u = TEXT_MIN * 0.45;
          if (more) { glyph(g, 'next', right - u * 0.6, H / 2, u, palette.mutedText); right -= u * 1.6 + 10; }
          if (words) tx(g, words, right, H / 2 + TEXT_MIN * 0.36, { weight: 400, color: palette.mutedText, align: 'right' });
        }
        let yy = (H - r.labels.length * r.size * 1.2 - r.subs.length * TEXT_MIN * 1.24) / 2;
        r.labels.forEach(line => { tx(g, line, PAD, yy + r.size * 0.95, { size: r.size, max: r.room }); yy += r.size * 1.2; });
        r.subs.forEach((line, i) => tx(g, line, PAD, yy + TEXT_MIN + i * TEXT_MIN * 1.24, { weight: 400, color: palette.mutedText, max: r.room }));
      }, (p, input) => { const entry = read(); if (!entry.disabled && !entry.locked) invoke(actions.selectAccountItem, p, input, entry.id); }, 'rowFill', read().locked);
      it.accountItemId = read().id;
      gate(it, () => read().disabled || !actions.selectAccountItem);
      return bind(it, () => { const entry = read(); it.locked = Boolean(entry.locked); return [entry.label, entry.sub, entry.value, entry.disabled, entry.locked]; });
    } });
    const accountCard = { h: () => snapshot.account.icon ? Math.min(420, bottom - top - TARGET_GAP - TARGET_MIN) : 170, make: (x, y, w, h) => bind(card('account-card', x, y, w, h, (g, W, H) => {
      const a = snapshot.account;
      if (a.icon) return paintProfileCard(g, W, H, m, a.icon, a.handle, a.tierLabel);
      if (a.avatar) {
        g.save(); g.beginPath(); g.arc(64, 64, 40, 0, Math.PI * 2); g.clip(); coverRect(g, a.avatar, 24, 24, 80, 80); g.restore();
      } else {
        g.beginPath(); g.arc(64, 64, 40, 0, 7); g.fillStyle = palette.avatarFill; g.fill();
        tx(g, known(a.initial), 64, 78, { size: BODY, align: 'center', max: 60 });
      }
      tx(g, known(a.handle), 124, 52, { size: BODY, max: W - 148 });
      tx(g, known(a.tierLabel), 124, 88, { weight: 400, color: palette.mutedText, max: W - 148 });
      tx(g, `Friend code ${known(a.friendCode)}`, PAD, 128, { weight: 400, max: W - PAD * 2 });
      tx(g, `Recommended difficulty ${known(a.scoreLabel)}`, PAD, 158, { max: W - PAD * 2, score: true });
    }, undefined, snapshot.account.icon ? null : 'cardFill'), () => { const a = snapshot.account; return [a.handle, a.initial, a.tierLabel, a.friendCode, a.scoreLabel, a.avatar, a.icon]; }) };
    // bfbg.36 Your progress: Home-style stat tiles, then weekly workout time. bfbg.47: RECOMMENDED DIFFICULTY
    // replaces the athlete score in its place, and FAVORITE MODE comes last (a partial last row is centred).
    const days = n => `${Math.round(n)} ${Math.round(n) === 1 ? 'day' : 'days'}`;
    const BASE_TILES = [['TIME', 'lifetimeWorkoutMinutes', workoutTime], ['WORKOUTS', 'completedWorkouts', compactStat],
      ['EST. CALORIES', 'estimatedCalories', wholeNumber], ['RECOMMENDED DIFFICULTY', 'recommendedDifficulty', compactStat]];
    const STREAK_TILES = [['CURRENT STREAK', 'currentStreakDays', days], ['BEST STREAK', 'bestStreakDays', days]];
    const LAST_TILES = [['FAVORITE MODE', 'favoriteMode', compactStat]];
    // Streak tiles show only when the host supplies them (null is unknown, '—'); they stay side by side.
    const withStreaks = p => p.currentStreakDays !== undefined || p.bestStreakDays !== undefined;
    const TILES = [...BASE_TILES, ...(withStreaks(snapshot.progress) ? STREAK_TILES : []), ...LAST_TILES];
    const TILE_GAP = 12, TILE_H = m.id === 'vr' ? 130 : 111, CHART_H = m.id === 'vr' ? 170 : 130;
    const tileCols = W => {
      // A label may wrap to two lines (statLabelLines), so a tile needs room for its widest word pair.
      const need = Math.max(...TILES.map(([label]) => Math.max(...statLabelLines(textWidth, label, 0, TEXT_MIN).map(line => textWidth(line, TEXT_MIN)))), textWidth('EST. CALORIES', TEXT_MIN)) + 24;
      return (TILES.length === 7 ? [3, 2] : [4, 2]).find(cols => (W - PAD * 2 - TILE_GAP * (cols - 1)) / cols >= need) ?? 2;
    };
    const progressLayout = W => {
      const cols = tileCols(W), tilesTop = 68, tilesH = Math.ceil(TILES.length / cols) * (TILE_H + TILE_GAP) - TILE_GAP;
      const chartLabel = tilesTop + tilesH + 24 + TEXT_MIN, chartTop = chartLabel + 14;
      return { cols, tilesTop, chartLabel, chartTop, h: chartTop + CHART_H + 12 + TEXT_MIN + PAD };
    };
    const progress = { h: w => progressLayout(w).h, make(x, y, w, h) {
      const it = card('account-progress', x, y, w, h, (g, W) => {
        const p = snapshot.progress, L2 = progressLayout(W), tileW = (W - PAD * 2 - TILE_GAP * (L2.cols - 1)) / L2.cols;
        tx(g, 'Your progress', PAD, 46, { size: BODY, max: W - PAD * 2 });
        const lastRow = Math.floor((TILES.length - 1) / L2.cols), lastCount = TILES.length - lastRow * L2.cols;
        TILES.forEach(([label, field, format], i) => {
          const row = Math.floor(i / L2.cols), shift = row === lastRow ? (L2.cols - lastCount) * (tileW + TILE_GAP) / 2 : 0;
          g.save(); g.translate(PAD + shift + (i % L2.cols) * (tileW + TILE_GAP), L2.tilesTop + row * (TILE_H + TILE_GAP));
          paintStatTile(g, tileW, TILE_H, m, label, p[field], { format, widthOf: (s, size) => textWidth(s, size) });
          g.restore();
        });
        const weeks = Array.isArray(p.weeklyMinutes) ? p.weeklyMinutes : null;
        const valid = weeks?.filter(n => typeof n === 'number' && Number.isFinite(n) && n >= 0) ?? [];
        const best = valid.length ? Math.max(...valid) : 0;
        const box = { x: PAD, y: L2.chartTop, w: W - PAD * 2, h: CHART_H }, cy = box.y + box.h / 2 + TEXT_MIN * 0.36;
        tx(g, 'Weekly workout time', PAD, L2.chartLabel, { max: (W - PAD * 2) * 0.6 });
        if (!p.trendsLocked && best > 0) tx(g, `Best week ${workoutTime(best)}`, W - PAD, L2.chartLabel, { weight: 400, color: palette.mutedText, align: 'right', max: (W - PAD * 2) * 0.38 });
        rr(g, box.x, box.y, box.w, box.h, 12); g.fillStyle = palette.cardFill; g.fill();
        if (p.trendsLocked) { crown(g, PAD + 34, box.y + box.h / 2, 14); tx(g, 'Pro trends', PAD + 62, cy, { max: box.w - 62 }); }
        else if (weeks?.length && best > 0) {
          const slot = (box.w - 24) / weeks.length, barW = Math.max(4, slot * 0.6), base = box.y + box.h - 12, room = box.h - 24, stub = strokeWidth(2, m);
          weeks.forEach((n, i) => {
            if (typeof n !== 'number' || !Number.isFinite(n) || n < 0) return;
            const bx = box.x + 12 + i * slot + (slot - barW) / 2, bh = n > 0 ? Math.max(stub * 2, room * n / best) : stub;
            rr(g, bx, base - bh, barW, bh, Math.min(4, barW / 2)); g.fillStyle = n > 0 ? palette.highlight : palette.disabled; g.fill();
          });
          const axis = box.y + box.h + 8 + TEXT_MIN;
          tx(g, `${weeks.length - 1} weeks ago`, PAD, axis, { weight: 400, color: palette.mutedText, max: box.w / 2 - 8 });
          tx(g, 'This week', W - PAD, axis, { weight: 400, color: palette.mutedText, align: 'right', max: box.w / 2 - 8 });
        } else {
          const note = weeks ? 'No workout time in these weeks yet' : p.trendsUnavailable ? 'Weekly time is unavailable right now' : '—';
          tx(g, note, W / 2, cy, { weight: 400, align: 'center', color: palette.mutedText, max: box.w - PAD * 2 });
        }
      }, actions.openProgress && ((p, input) => { if (!snapshot.progress.disabled) invoke(actions.openProgress, p, input); }));
      // Display-only (like Home's stats) unless the host supplies openProgress; never dimmed as if disabled.
      if (actions.openProgress) gate(it, () => snapshot.progress.disabled);
      return bind(it, () => { const p = snapshot.progress; return [...TILES.map(([, field]) => p[field]), p.disabled, p.trendsLocked, p.trendsUnavailable, ...(p.weeklyMinutes ?? ['none'])]; });
    } };
    const rows = snapshot.rows.map((_, i) => rowItem(i)).filter((_, i) => !twoPanel || (snapshot.rows[i].category ?? 'profile') === active.id);
    const shape = s => [s.signedIn, Boolean(s.showBack), Boolean(s.account?.icon), withStreaks(s.progress ?? {}), (s.categories ?? []).map(c => c.id + ':' + c.label).join('|'),
      ...s.rows.flatMap(entry => [entry.id, entry.category ?? '', rowLayout(inner, entry).h])];
    const initialShape = shape(snapshot);
    function groupList(items, memory = { get: () => offset, set: n => { offset = n; } }, owner = panel) {
      const hs = items.map(it => it.h(inner)), tops = [];
      const total = hs.reduce((a, h) => a + h, 0) + TARGET_GAP * (hs.length - 1);
      let h = bottom - top;
      const scroll = total > h + 0.5;
      if (scroll && !phone) h -= TARGET_GAP + TARGET_MIN;
      hs.reduce((at, ih) => { tops.push(at); return at + ih + TARGET_GAP; }, 0);
      const parts = items.map((it, i) => it.make(frame.x, top + tops[i] + hs[i] / 2, inner, hs[i]));
      if (owner && twoPanel) for (const it of parts) it.panel = owner;
      if (!scroll) return;
      let limit = 0; while (limit < items.length - 1 && total - tops[limit] > h + 0.5) limit++;
      const viewport = { x: left, y: top, w: inner, h };
      const places = parts.map(it => { it.scrollViewports = [viewport]; return movingPart(ctx, it, viewport, scrollParts); });
      const stops = tops.slice(0, limit + 1);
      // Phone always ends at the content end. On desktop/VR a last item taller than the view keeps its top
      // as a stop and gains one more stop at the content end, so both its heading and its bottom are reachable.
      if (phone) stops[limit] = total - h;
      else if (total - stops[limit] > h + 0.5) { stops.push(total - h); limit++; }
      const pos = v => { const i = Math.floor(v); return i >= limit ? stops[limit] : stops[i] + (stops[i + 1] - stops[i]) * (v - i); };
      const motion = scrollMotion(menu, 0, limit, n => memory.set(n), (v, busy) => {
        const start = pos(v);
        parts.forEach((it, i) => {
          const y = tops[i] - start;
          places[i](frame.x, top + y + hs[i] / 2, busy);
        });
        applyGates();
      }, motions, owner, { axis: 'y', viewports: [viewport], stops, owner, depth: parts[0]?.depth });
      if (!phone) {
        const y = top + h + TARGET_GAP + TARGET_MIN / 2;
        const id = owner?.name === 'account-categories' ? 'account-categories' : 'account-list';
        motion.arrows = [chevron(ctx, `${id}-up`, frame.x - 55, y, 'up', false, () => motion.move(-1)),
          chevron(ctx, `${id}-down`, frame.x + 55, y, 'down', false, () => motion.move(1))];
        if (twoPanel) for (const arrow of motion.arrows) arrow.panel = owner;
        motion.arrows.forEach(it => scrollParts.add(it));
      }
      motion.reset(Math.min(limit, memory.get()));
    }
    function remove() {
      if (dead) return; dead = true; stopTick?.(); picker?.close();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      motions.clear(); scrollParts.clear(); bindings.length = 0; gates.length = 0;
    }
    function chooseCategory(id) {
      if (dead || removed || id === active.id) return;
      offset = 0; category = id; actions.selectCategory?.(id); install(snapshot);
    }
    function buildTwoPanel() {
      const vr = m.id === 'vr';
      const titled = (name, col, title) => part(kit, name, col.x, (colTop + c2.bottom) / 2, col.w, c2.bottom - colTop, g => {
        tx(g, title, PAD, 66, { size: textWidth(title, H2) <= col.w - PAD * 2 ? H2 : H3, color: palette.text, max: col.w - PAD * 2 });
      }, undefined, { v2Centre: true, frontFacing: vr && col === wideCol });
      if (!mobile) {
        frame = leftCol; width = frame.w; inner = width - PAD * 2; left = frame.x - inner / 2;
        const owner = titled('account-categories', leftCol, 'Account');
        const items = categories.map(entry => ({ h: () => TARGET_MIN, make(x, y, w, h) {
          return card(`account-category-${entry.id}`, x, y, w, h, (g, W, H) => {
            if (entry.id === active.id && !mobile) { rr(g, 0, 0, W, H, 16); g.fillStyle = palette.selectedFill; g.fill(); }
            tx(g, entry.label, PAD, H / 2 + BODY * 0.36, { size: BODY, max: W - PAD * 2, color: entry.id === active.id ? palette.highlightText : palette.text });
          }, (p, input) => invoke(chooseCategory, p, input, entry.id));
        } }));
        groupList(items, { get: () => categoryOffset, set: n => { categoryOffset = n; } }, owner);
      }
      {
        frame = wideCol; width = frame.w; inner = width - PAD * 2; left = frame.x - inner / 2;
        panel = titled('account-panel', wideCol, mobile ? 'Account' : active.label);
        if (mobile) {
          // Category dropdown: the shared native popup lists categories; only the chosen one shows below.
          const y = top + TARGET_MIN / 2;
          const select = card('account-category-select', frame.x, y, inner, TARGET_MIN, (g, W, H) => {
            tx(g, active.label, PAD, H / 2 + BODY * 0.36, { size: BODY, max: W - PAD * 3 - 24, color: palette.highlightText });
            const u = TEXT_MIN * 0.45; g.save(); g.translate(W - PAD - u, H / 2); g.rotate(Math.PI / 2);
            glyph(g, 'next', 0, 0, u, palette.text); g.restore();
          }, (p, input) => {
            if (dead || removed) return;
            if (picker?.isOpen()) { picker.close(); return; }
            const h = 24 * 2 + categories.length * TARGET_MIN + (categories.length - 1) * TARGET_GAP;
            picker = modalPopup(ctx, { name: 'account-categories', x: frame.x, y: y + TARGET_MIN / 2 + TARGET_GAP + h / 2, w: inner,
              rows: categories.map(entry => ({ key: entry.id, label: entry.label })), selected: active.id, labelSize: BODY,
              keepTargets: [p.id], onSelect: key => chooseCategory(key), onClose: () => { picker = null; } });
          });
          select.panel = panel;
          top += TARGET_MIN + TARGET_GAP;
        }
        groupList([...(active.id === 'profile' ? [accountCard] : []), ...rows, ...(active.id === 'profile' ? [progress] : [])], undefined, panel);
      }
    }
    try {
      if (twoPanel) buildTwoPanel();
      else panel = part(kit, 'account-panel', centre.x, (centre.top + pageBottom) / 2, width, pageBottom - centre.top, g => {
        tx(g, 'Account', PAD, 66, { size: textWidth('Account', H2) <= inner ? H2 : H3, color: palette.text, max: inner });
        subtitleLines.forEach((line, i) => tx(g, line, PAD, 106 + i * 32, { weight: 400, color: palette.mutedText, max: inner }));
      }, undefined, { v2Centre: true });
      if (!snapshot.signedIn) {
        pageButton('account-signin', 'Sign in', centre.x, top + 24 + TARGET_MIN / 2, phone ? inner : Math.min(inner, 420), actions.signIn, () => snapshot.signInDisabled || !actions.signIn, true);
        const lines = wrap(GUEST_NOTE, inner - PAD * 2, BODY), h = 36 + lines.length * BODY * 1.32;
        card('account-guest-note', centre.x, top + 24 + TARGET_MIN + 32 + h / 2, inner, h, g => {
          lines.forEach((line, i) => tx(g, line, PAD, 18 + BODY * 0.95 + i * BODY * 1.32, { size: BODY, weight: 400, max: inner - PAD * 2 }));
        });
      } else if (!twoPanel) groupList([accountCard, ...rows, progress]);
      if (snapshot.showBack) pageButton('back', 'Back', L.left + 220, L.footerY, 240, actions.back, () => snapshot.backDisabled || !actions.back);
      applyGates();
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      if (motions.size) stopTick = attachScrollTicker(menu, motions, scrollParts);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned,
      matches(next) {
        const live = kit.layout, nextShape = shape(next);
        return kit.metrics.id === m.id && live.width === L.width && live.height === L.height && live.homeCentre.x === centre.x && live.homeCentre.w === centre.w && live.homeCentre.top === centre.top && live.homeCentre.h === centre.h
          && initialShape.length === nextShape.length && initialShape.every((v, i) => v === nextShape[i]);
      },
      update(next) {
        snapshot = next;
        for (const b of bindings) { const values = b.values(); if (values.length !== b.previous.length || values.some((v, i) => v !== b.previous[i])) { b.it.redraw(); b.previous = values; } }
        for (const motion of motions) motion.paint(); applyGates();
      },
      reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model);
  return {
    get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { if (current.matches(next)) current.update(next); else install(next); } },
    remove() { if (!removed) { removed = true; current.remove(); } },
  };
}
