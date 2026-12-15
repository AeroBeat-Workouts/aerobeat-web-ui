// @ts-check
// Canonical Home BODY, extracted from the approved Home-v2 presentation.
// No chrome, fixtures, router, service subscriptions or world/kit lifetime here.
import { rr, coverRect, palette, hoverTip, panelSwitcher, NARROW, INNER, text, clipped, avatar,
  check, rowBackground, part, button, chevron as kitChevron, disableTarget,
  movingPart as kitMovingPart, scrollMotion as kitScrollMotion, scrollViewport, FONT, wrapLines, strokeWidth } from '../../menu-kit/index.js';

const unknown = n => n == null ? '—' : String(n);
const KUDOS = { heart: { glyph: '♥', tip: 'Love this!' }, applause: { glyph: '👏', tip: 'Bravo!' }, fire: { glyph: '🔥', tip: "That's Fire!" } };
function compactPoints(value) {
  if (value == null) return '—';
  if (value < 1000) return String(value);
  const unit = value >= 999500000 ? 1e9 : value >= 999500 ? 1e6 : 1000, n = value / unit;
  return `${n < 10 ? n.toFixed(1).replace(/\.0$/, '') : Math.round(n)}${unit === 1e9 ? 'B' : unit === 1e6 ? 'M' : 'K'}`;
}
function reactionIcon(g, label, x, y, color) {
  g.save(); g.font = '32px sans-serif'; g.textBaseline = 'alphabetic';
  const m = g.measureText(label), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
  const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  g.translate(x, y); g.scale(24 / Math.max(1, w), 24 / Math.max(1, h));
  g.fillStyle = color; g.fillText(label, m.actualBoundingBoxLeft - w / 2, m.actualBoundingBoxAscent - h / 2); g.restore();
}

/**
 * One native screen on the supplied host kit. Resize/profile changes are rebuilt
 * on update; hosts still own camera/framing, visibility and theme/font readiness.
 * @param {{kit:object,menu?:object}} context Existing native kit/runtime.
 * @param {{model:import('./contracts.js').HomeModel,actions:import('./contracts.js').HomeActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createHomeScreen({ kit, menu = kit.menu }, { model, actions }) {
  let removed = false, revealed = false, revealOptions, current;
  const ui = { panel: model.initialPanel ?? 'workouts', community: model.initialCommunity ?? 'friends',
    heroId: model.initialPlaylistId ?? null, carouselIndex: null, friendsOffset: 0, activityOffset: 0 };
  function install(next) {
    const previousUI = { ...ui };
    let candidate;
    try { candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); Object.assign(ui, previousUI); throw error; }
    const old = current; current = candidate; old?.remove();
  }
  function refresh() { if (!removed) install(current.model); }

  function buildBody(initial) {
    let snapshot = initial, dead = false, playlistCard = null;
    const before = new Set(kit.items), owned = [], motions = new Set(), scrollParts = new Set(), hoverCards = new Set(), bindings = [];
    const m = kit.metrics, L = kit.layout, narrow = m.id === 'mobile';
    // Orientation is a live viewport fact, independent of the selected text profile.
    const isPortrait = () => !menu.xr.active && (globalThis.innerWidth ?? L.width) < (globalThis.innerHeight ?? L.height);
    const portrait = isPortrait();
    const { TEXT_MIN, BODY, H2, H3, TARGET_MIN, TARGET_GAP } = m;
    const LABEL_SM = Math.round((BODY + TEXT_MIN) / 2), CARD_GAP = TARGET_GAP;
    const BAND_TOP = L.centre.top + (narrow ? NARROW.sectionH + L.centre.top - (L.headerY + L.headerH / 2) : 0);
    const BAND_H = L.centre.bottom - BAND_TOP, dy = BAND_TOP - 198, bandMid = () => BAND_TOP + BAND_H / 2;
    const ctx = { kit, menu }, stroke = width => strokeWidth(width, m);
    let measureCanvas = null;
    const measure = () => measureCanvas ??= document.createElement('canvas').getContext('2d');
    const labelWidth = (label, size) => { const g = measure(); g.font = `700 ${size}px ${FONT}`; return g.measureText(label).width; };
    const fitSize = (label, maxW, preferred = BODY) => {
      for (let size = preferred; size > TEXT_MIN; size--) if (labelWidth(label, size) <= maxW) return size;
      return TEXT_MIN;
    };
    function wrapped(g, value, cx, y, maxW, size, opts = {}) {
      wrapLines(g, value, maxW, { size, weight: opts.weight ?? 700 }).forEach((line, i) => text(g, line, cx, y + i * size * 1.25, { size, align: 'center', max: maxW, ...opts }));
    }
    // Retain native keys; kit allocates unique native target IDs within its one lifetime.
    function bind(it, values) { bindings.push({ it, values, previous: values() }); return it; }
    function invoke(fn, ...args) { if (!dead && !removed) fn?.(...args); }
    function chevron(...args) { const it = kitChevron(ctx, ...args); scrollParts.add(it); return it; }
    function scrollMotion(initial, limit, commit, apply, regionConfig) {
      const motion = kitScrollMotion(menu, initial, limit, commit, apply, motions, regionConfig.owner, regionConfig);
      const paint = motion.paint;
      motion.paint = () => {
        paint();
        for (const it of motion.arrows) {
          it.hidden = motion.limit() <= 0;
          if (it.hidden) disableTarget(menu, it, true);
        }
      };
      return motion;
    }
    function peekMover(it, inputs, peek, scroll, unavailable = () => false) {
      const raw = it.draw, axis = scroll().axis;
      const peeks = inputs.map(v => axis === 'x' ? { ...v, x: v.x - peek, w: v.w + 2 * peek } : { ...v, y: v.y - peek, h: v.h + 2 * peek });
      const place = kitMovingPart(ctx, it, peeks, scrollParts), clipDraw = it.draw;
      it.scrollViewports = peeks; it.inputViewports = inputs; it.peek = peek;
      it.draw = (g, W, H, item) => {
        const left = item.x - W / 2, top = item.y - H / 2;
        const v = inputs.find(v => axis === 'x' ? top >= v.y - 0.01 && top + H <= v.y + v.h + 0.01 : left >= v.x - 0.01 && left + W <= v.x + v.w + 0.01);
        if (!v) return clipDraw(g, W, H, item);
        const { offset, contentSize } = scroll();
        // Use the same native viewport/crop; the decorated peeks never gain input.
        scrollViewport(g, W, H, { x: v.x - left, y: v.y - top, w: v.w, h: v.h }, { axis, offset, contentSize, peek, edge: peek ? 18 : 0 },
          gc => { gc.translate(left - v.x + (axis === 'x' ? offset : 0), top - v.y + (axis === 'y' ? offset : 0)); raw(gc, W, H, item); });
      };
      return (x, y, busy = false, absent = false) => {
        const l = x - it.w / 2, t = y - it.h / 2;
        const inside = inputs.some(v => l >= v.x - 0.01 && l + it.w <= v.x + v.w + 0.01 && t >= v.y - 0.01 && t + it.h <= v.y + v.h + 0.01);
        // Only moving workout covers may cross a zero-peek boundary.
        const fading = busy && it.scrollList === 0;
        place(x, y, busy, absent || (peek === 0 && !inside && !fading)); it.scrollAbsent = absent;
        if ((!inside && !it.hidden) || unavailable()) {
          disableTarget(menu, it, true); it.fade = (1 / 0.45) * (it.baseFade ?? 1);
        }
        if (!it.hidden && (!inside || it.peekPartial)) it.redraw();
        it.peeking = it.peekPartial = !inside && !it.hidden;
      };
    }
    function heroTitleLines(g, value, width, size) {
      g.save(); g.font = `700 ${size}px ${FONT}`;
      const lines = wrapLines(g, value, width, { size, weight: 700 }).flatMap(line => {
        if (g.measureText(line).width <= width) return [line];
        const chunks = []; let chunk = '';
        for (const char of line) {
          if (chunk && g.measureText(chunk + char).width > width) { chunks.push(chunk); chunk = ''; }
          chunk += char;
        }
        if (chunk) chunks.push(chunk);
        return chunks;
      });
      g.restore(); return lines;
    }
    function drawPlaylistTile(g, W, H, p, { thumbnail = false, hero = false, focused = false } = {}) {
      g.save(); rr(g, 0, 0, W, H, Math.min(18, W / 5)); g.clip();
      g.fillStyle = palette.rowFill; g.fillRect(0, 0, W, H);
      if (p.artwork) coverRect(g, p.artwork, 0, 0, W, H);
      const sc = palette.cover, size = Math.max(BODY, TEXT_MIN);
      if (!thumbnail) {
        // Keep the entire Hero title at BODY, including a supplied unbroken name.
        const lines = hero ? heroTitleLines(g, p.name, W - 2 * INNER, size) : [clipped(g, p.name, W - 24, size)];
        const lineH = size * 1.25, strip = hero ? lines.length * lineH + 2 * INNER : Math.max(44, TEXT_MIN * 2 + 8);
        g.fillStyle = sc.strip; g.fillRect(0, H - strip, W, strip);
        lines.forEach((line, i) => text(g, line, hero ? INNER : 12,
          hero ? H - strip + INNER + size + i * lineH : H - strip / 2 + size * .36, { size, color: sc.text }));
      }
      // Missing history is not an uncompleted playlist. Only known booleans paint a ring.
      if (typeof p.completed === 'boolean') {
        const cx = W - 22, cy = 22;
        g.beginPath(); g.arc(cx, cy, 15, 0, Math.PI * 2); g.fillStyle = sc.fill; g.globalAlpha = sc.alpha; g.fill(); g.globalAlpha = 1;
        g.beginPath(); g.arc(cx, cy, 11, 0, Math.PI * 2); g.strokeStyle = p.completed ? sc.check : sc.checkOff; g.lineWidth = stroke(2.4); g.stroke();
        if (p.completed) { g.beginPath(); g.moveTo(cx - 6, cy); g.lineTo(cx - 1.5, cy + 5); g.lineTo(cx + 7, cy - 6); g.stroke(); }
      }
      if (focused) { const sw = stroke(3); rr(g, sw / 2, sw / 2, W - sw, H - sw, Math.min(16, W / 5)); g.strokeStyle = palette.highlight; g.lineWidth = sw; g.stroke(); }
      g.restore();
    }
    const cardValues = p => [p.id, p.name, p.artwork, p.completed, p.disabled];
    function tile(name, x, y, w, h, read, panel, options = {}) {
      const it = kit.add({ kind: 'plate', noMat: true, name, x, y, w, h, depth: 1.7,
        // Keep clipped cards above Workouts, even when their centres fall on a side panel.
        panel: options.thumbnail ? panel : undefined,
        // Paint the complete tile; the mover clips/fades overlays with the artwork.
        draw: (g, W, H) => drawPlaylistTile(g, W, H, read(), { ...options, focused: options.focused?.() }),
        onSelect: (part, input) => { const p = read(); if (!p.disabled) invoke(actions.openPlaylist, p.id, part, input); } });
      it.playlist = read(); it.readPlaylist = read; it.hoverPanel = panel; hoverCards.add(it);
      return bind(it, () => cardValues(read()));
    }
    function stats(x, W) {
      const cx = W / 2, col = W > 400 ? 150 : 80, wide = W > 400;
      const days = wide ? ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] : ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
      bind(part(kit, 'v2-stats', x, bandMid(), W, BAND_H, g => {
        const p = snapshot.progress, done = p.completedDays, goal = p.goalDays;
        text(g, 'My Goal', cx, 72, { size: H2, align: 'center' });
        g.beginPath(); g.arc(cx, 205, 92, 0, Math.PI * 2); g.strokeStyle = palette.progressTrack; g.lineWidth = stroke(14); g.stroke();
        if (done != null && goal > 0 && done > 0) { g.beginPath(); g.arc(cx, 205, 92, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, done / goal)); g.strokeStyle = palette.highlight; g.lineCap = 'round'; g.stroke(); }
        text(g, unknown(done), cx - 46, 228, { size: 72, color: palette.highlight, align: 'center' });
        text(g, 'of', cx, 218, { size: TEXT_MIN, color: palette.mutedText, weight: 400, align: 'center' });
        text(g, unknown(goal), cx + 46, 228, { size: 72, align: 'center' });
        text(g, 'DAYS', cx, 268, { size: TEXT_MIN, color: palette.mutedText, align: 'center' });
        text(g, 'LEVEL', cx - col, 370, { size: TEXT_MIN, color: palette.mutedText, align: 'center' });
        text(g, unknown(p.level), cx - col, 430, { size: H2, align: 'center' });
        text(g, 'POINTS', cx + col, 370, { size: TEXT_MIN, color: palette.mutedText, align: 'center' });
        const half = Math.max(...days.map(d => labelWidth(d, TEXT_MIN))) / 2, mark = Math.max(half, 16 + stroke(2) / 2) + 2;
        days.forEach((day, i) => {
          const dx = INNER + mark + i * (W - 2 * (INNER + mark)) / 6;
          text(g, day, dx, 510, { size: TEXT_MIN, color: palette.mutedText, align: 'center' });
          if (p.days[i] == null) text(g, '—', dx, 562, { size: TEXT_MIN, color: palette.mutedText, align: 'center' });
          else check(g, dx, 555, p.days[i], 16, m);
        });
      }), () => { const p = snapshot.progress; return [p.goalDays, p.completedDays, p.level, ...p.days]; });
      const points = bind(part(kit, 'v2-points', x + col, 610 + dy, 150, 80,
        (g, PW) => text(g, compactPoints(snapshot.progress.points), PW / 2, 58, { size: H2, align: 'center', max: PW - 12 }),
        undefined, { kind: 'plate', noMat: true, depth: 1.7 }), () => [snapshot.progress.points]);
      hoverTip(kit, points, () => `${snapshot.progress.points == null ? '—' : snapshot.progress.points.toLocaleString('en-US')} points`);
    }
    function feedState(name, x, width, read, retry = false) {
      bind(part(kit, name, x, bandMid() - 60, width, 300, (g, W) => {
        const f = read();
        const title = f.title || { loading: 'Finding your next workout…', empty: 'Your next workout starts here', error: 'Workouts could not load', unavailable: 'Unavailable' }[f.status];
        const sub = f.detail || (f.status === 'empty' ? 'Explore Search or build your Library.' : f.status === 'loading' ? 'This will only take a moment.' : 'Please try again.');
        wrapped(g, title, W / 2, 110, W - 80, H2);
        wrapped(g, sub, W / 2, 110 + H2 * 1.25 * Math.min(2, wrapLines(g, title, W - 80, { size: H2, weight: 700 }).length) + BODY * 0.6, W - 80, BODY, { color: palette.text, weight: 400 });
      }, undefined, { kind: 'plate', noMat: true, depth: 1.75 }), () => [read().title, read().detail]);
      if (retry) {
        const it = button(kit, 'v2-retry', x, bandMid() + 90 + TARGET_MIN / 2, 320, TARGET_MIN, 'Try again',
          (part, input) => invoke(actions.retry, part, input), false, false, { labelSize: fitSize('Try again', 272, BODY) });
        disableTarget(menu, it, !actions.retry);
      }
    }
    function workouts(width) {
      const panel = part(kit, 'v2-workouts', 800, bandMid(), width, BAND_H);
      if (snapshot.feed.status !== 'ready') { feedState('v2-feed-state', 800, width, () => snapshot.feed, snapshot.feed.status === 'error'); return; }
      // Flatten only the presentation: keep every supplied occurrence and its native ID.
      const cards = snapshot.rows.flatMap((row, r) => row.cards.map((_, i) => ({ r, i })));
      if (!cards.length) { feedState('v2-feed-state', 800, width, () => ({ ...snapshot.feed, status: 'empty' })); return; }
      const readAt = index => { const { r, i } = cards[index]; return snapshot.rows[r].cards[i]; };
      const innerW = width - 2 * INNER, innerH = BAND_H - 2 * INNER;
      const left = 800 - innerW / 2, top = BAND_TOP + INNER, bottom = top + innerH;
      const axis = portrait ? 'y' : 'x';
      // Freeze the original nine-slot geometry before spending only the strip's
      // former arrow-row space. The Hero must not move or shrink as tiles grow.
      const baselineLength = portrait ? innerH - TARGET_MIN - TARGET_GAP : innerW;
      const baselineSide = Math.max(TARGET_MIN, (baselineLength - 8 * CARD_GAP) / 9);
      const stripW = portrait ? Math.max(baselineSide, 2 * TARGET_MIN + TARGET_GAP) : innerW;
      const stripX = portrait ? left + innerW - stripW / 2 : 800;
      const stripTop = portrait ? top : bottom - TARGET_MIN - TARGET_GAP - baselineSide;
      const heroW = portrait ? innerW - stripW - TARGET_GAP : innerW;
      const heroH = portrait ? innerH : stripTop - TARGET_GAP - top;
      const heroX = portrait ? left + heroW / 2 : 800, heroY = top + heroH / 2;
      const endSpace = TARGET_MIN + TARGET_GAP;
      const stripLength = (portrait ? innerH : innerW) - 2 * endSpace;
      // Portrait width is limited by the unchanged Hero's existing side rail;
      // landscape grows down from its old top to the existing inner bottom.
      const side = Math.max(TARGET_MIN, Math.min(2 * baselineSide,
        portrait ? stripW : bottom - stripTop, stripLength));
      const stride = side + CARD_GAP;
      const viewport = [{ x: portrait ? stripX - side / 2 : left + endSpace,
        y: portrait ? top + endSpace : stripTop,
        w: portrait ? side : stripLength, h: portrait ? stripLength : side }];
      const v = viewport[0], center = portrait ? v.y + v.h / 2 : v.x + v.w / 2;
      const visible = Math.max(1, Math.floor((stripLength + CARD_GAP) / stride));
      let selected = cards.findIndex((_, i) => readAt(i).id === ui.heroId);
      if (selected < 0) selected = ui.carouselIndex == null ? 0
        : Math.max(0, Math.min(cards.length - 1, Math.round(ui.carouselIndex)));
      const initial = selected;
      ui.heroId = readAt(selected).id; ui.carouselIndex = initial;
      panel.columns = visible; panel.carouselAxis = axis;
      const readHero = () => snapshot.today ?? readAt(0);
      const hero = tile('v2-hero', heroX, heroY, heroW, heroH, readHero, panel, { hero: true });
      const heroPlace = kitMovingPart(ctx, hero, [{ x: left, y: top, w: heroW, h: heroH }], scrollParts);
      // A centred strip can leave less than one stride of spare room on each side.
      const lastWhole = Math.floor(((stripLength - side) / 2 + 0.01) / stride);
      const moving = [];
      const promote = value => {
        if (dead || removed) return;
        const previous = selected;
        selected = Math.max(0, Math.min(cards.length - 1, Math.round(value)));
        ui.heroId = readAt(selected).id; ui.carouselIndex = selected;
        heroPlace(heroX, heroY);
        if (!actions.openPlaylist || readHero().disabled) disableTarget(menu, hero, true);
        moving[previous]?.it.redraw(); if (previous !== selected) moving[selected]?.it.redraw();
      };
      const motion = scrollMotion(initial, cards.length - 1, value => { ui.carouselIndex = value; }, (value, busy) => {
        moving.forEach(({ it, place }, index) => {
          const distance = index - value;
          const alpha = Math.max(0, Math.min(1, lastWhole + 1 - Math.abs(distance)));
          it.baseFade = busy ? alpha * alpha * (3 - 2 * alpha) : 1;
          place(portrait ? stripX : center + distance * stride, portrait ? center + distance * stride : stripTop + side / 2, busy);
          // VR slides stay on the masked cockpit plane; flat keeps its roulette pose.
          it.inner.setLocalEulerAngles(0, m.id === 'vr' ? 0 : Math.max(-55, Math.min(55, -distance * 12)), 0);
        });
        heroPlace(heroX, heroY);
        if (!actions.openPlaylist || readHero().disabled) disableTarget(menu, hero, true);
      }, { axis, viewports: viewport, pixelsPerUnit: stride, owner: panel, depth: 1.7, snap: true, onSettled: promote });
      cards.forEach(({ r, i }, index) => {
        const read = () => snapshot.rows[r].cards[i];
        const it = tile(`v2-card-${r}-${i}`, portrait ? stripX : center + (index - initial) * stride,
          portrait ? center + (index - initial) * stride : stripTop + side / 2, side, side, read, panel,
          { thumbnail: true, focused: () => selected === index });
        it.scrollList = 0;
        const padding = (stripLength - side) / 2;
        const place = peekMover(it, viewport, 0, () => ({ axis, offset: motion.value * stride,
          contentSize: 2 * padding + cards.length * stride - CARD_GAP }), () => read().disabled);
        moving.push({ it, place });
      });
      const arrowsY = stripTop + side / 2;
      motion.arrows = [chevron('v2-carousel-prev', portrait ? stripX : left + TARGET_MIN / 2,
        portrait ? top + TARGET_MIN / 2 : arrowsY, portrait ? 'up' : 'left', false, () => motion.move(-1)),
      chevron('v2-carousel-next', portrait ? stripX : left + innerW - TARGET_MIN / 2,
        portrait ? bottom - TARGET_MIN / 2 : arrowsY, portrait ? 'down' : 'right', false, () => motion.move(1))];
      motion.paint();
    }
    function activityEntry(room) {
      const build = (nameRow, tileH) => {
        const textH = Math.max(TARGET_MIN, Math.round(BODY * 1.25 * 2)), tileTop = nameRow ? 84 : 12;
        const textY = tileTop + tileH + TARGET_GAP + textH / 2, reactY = textY + textH / 2 + TARGET_GAP + TARGET_MIN / 2;
        return { nameRow, tileTop, tileH, tileW: Math.round(120 * 1.55), textY, reactY, h: reactY + TARGET_MIN / 2 + (nameRow ? INNER : 12) };
      };
      const full = build(true, 120);
      return full.h <= room ? full : build(false, Math.max(64, Math.min(120, Math.floor(room - build(false, 0).h))));
    }
    function communityView(nf, na, narrow) {
      const bottom = BAND_TOP + BAND_H, arrowsY = bottom - 52;
      const peekAt = top => Math.max(0, Math.min(18, top - (262 + dy + TARGET_MIN / 2) - 1));
      const scrollRoom = (top, peek = peekAt(top)) => arrowsY - TARGET_MIN / 2 - TARGET_GAP - peek - top;
      const list = (top, n, rowH, pitch, peek = peekAt(top)) => {
        const all = n * pitch - (pitch - rowH);
        if (all <= bottom - INNER - top + 0.5) return { top, h: Math.max(rowH, all), visible: n, peek: 0 };
        const visible = Math.max(1, Math.floor((scrollRoom(top, peek) + pitch - rowH + 0.5) / pitch));
        return { top, h: visible * pitch - (pitch - rowH), visible, peek };
      };
      const top = 312 + dy, entry = activityEntry(scrollRoom(top));
      // Friends ends on a complete card; only Activity retains decorative vertical peeks.
      return { friends: list(316 + dy, nf, 114, 122, 0), activity: { ...list(top, na, entry.h, entry.h + (narrow ? 8 : 14)), entry }, arrowsY };
    }
    function community(x, W) {
      const rowW = W - INNER * 2, wide = rowW < 400;
      const panel = part(kit, 'v2-community', x, bandMid(), W, BAND_H);
      const view = communityView(snapshot.friends.items.length, snapshot.activity.items.length, !wide), tabW = (rowW - TARGET_GAP) / 2;
      for (const [i, tab] of ['friends', 'activity'].entries()) button(kit, `v2-community-${tab}`, x + (i ? 1 : -1) * (tabW + TARGET_GAP) / 2, 262 + dy, tabW, TARGET_MIN,
        tab === 'friends' ? 'Friends' : 'Activity', (part, input) => {
          if (dead || removed || ui.community === tab) return;
          ui.community = tab; invoke(actions.selectCommunity, tab, part, input); refresh();
        }, ui.community === tab, true, { labelSize: fitSize('Activity', tabW - 18, H3) });
      const source = () => ui.community === 'friends' ? snapshot.friends : snapshot.activity;
      if (source().status !== 'ready' || !source().items.length) {
        // The host supplies honest guest/privacy/offline/empty/unavailable copy.
        const f = source();
        const read = () => ({ ...source(), status: source().status === 'ready' ? 'empty' : source().status,
          title: source().title || (ui.community === 'friends' ? 'Find your workout crew' : 'No activity yet'),
          detail: source().detail || (ui.community === 'friends' ? 'Add friends to get started.' : '') });
        if (ui.community === 'friends' && (f.status === 'empty' || f.status === 'ready')) {
          bind(part(kit, 'v2-friends-empty', x, 450 + dy, rowW, 240, (g, PW) => {
            wrapped(g, read().title, PW / 2, 80, PW - 20, wide ? 34 : H3);
            wrapped(g, read().detail, PW / 2, wide ? 180 : 150, PW - 20, 30, { color: palette.mutedText, weight: 400 });
          }, actions.openFriends ? (part, input) => invoke(actions.openFriends, part, input) : undefined,
          { kind: 'plate', noMat: true, depth: 1.75 }), () => [read().title, read().detail]);
        } else feedState(ui.community === 'friends' ? 'v2-friends-empty' : 'v2-activity-empty', x, rowW, read);
        return;
      }
      if (ui.community === 'friends') {
        const friends = snapshot.friends.items, rowH = 114, pitch = 122, { top, h, visible, peek } = view.friends, joinW = 84;
        const limit = Math.max(0, friends.length - visible), offset = Math.max(0, Math.min(limit, ui.friendsOffset));
        ui.friendsOffset = offset;
        const moving = [], viewport = [{ x: x - rowW / 2, y: top, w: rowW, h }], rowY = (i, value) => top + rowH / 2 + (i - value) * pitch;
        const motion = scrollMotion(offset, limit, n => { ui.friendsOffset = n; }, (value, busy) => moving.forEach(({ place, i, dx = 0 }) => place(x + dx, rowY(i, value), busy)),
          { axis: 'y', viewports: viewport, pixelsPerUnit: pitch, owner: panel, depth: 1.75 });
        const joinDX = rowW / 2 - INNER - joinW / 2;
        friends.forEach((p, i) => {
          const read = () => snapshot.friends.items[i], y = rowY(i, offset);
          const friend = bind(part(kit, `v2-friend-${p.id}`, x, y, rowW, rowH, (g, RW, RH) => {
            const p = read(); rowBackground(g, RW, RH);
            const max = (p.online ? RW - INNER - joinW - 12 : RW - INNER) - 76;
            avatar(g, p.name, 44, RH / 2, Math.max(20, TEXT_MIN));
            text(g, clipped(g, p.name, max, 30), 76, 50, { size: 30 });
            text(g, clipped(g, p.status, max, TEXT_MIN), 76, 83, { size: TEXT_MIN, color: palette.mutedText });
            g.beginPath(); g.arc(58, RH / 2 + 15, 6, 0, Math.PI * 2); g.fillStyle = p.online ? palette.highlight : palette.disabled; g.fill();
          }, undefined, { kind: 'plate', noMat: true, depth: 1.75 }), () => [read().name, read().status, read().online]);
          const feed = () => ({ axis: 'y', offset: motion.value * pitch, contentSize: friends.length * pitch - (pitch - rowH) });
          // The row is informational by default. The independent Join keeps its native target.
          moving.push({ place: peekMover(friend, viewport, peek, feed), i });
          if (p.online) {
            const join = bind(part(kit, `v2-join-${p.id}`, x + joinDX, y, joinW, TARGET_MIN, (g, JW, JH) => {
              rr(g, 1.5, (JH - 46) / 2, JW - 3, 46, 23); g.fillStyle = palette.rowFill; g.fill();
              g.strokeStyle = palette.highlight; g.lineWidth = stroke(3); g.stroke();
              text(g, read().joinLabel, JW / 2, JH / 2 + 9, { size: TEXT_MIN, align: 'center', color: palette.highlight, max: JW - 14 });
            }, (part, input) => { if (read().joinEnabled) invoke(actions.joinFriend, read().id, part, input); },
            { kind: 'plate', noMat: true, depth: 1.69 }), () => [read().joinLabel, read().joinEnabled]);
            moving.push({ place: peekMover(join, viewport, peek, feed, () => !actions.joinFriend || !read().joinEnabled), i, dx: joinDX });
          }
        });
        motion.arrows = [chevron('v2-friends-up', x - 50, view.arrowsY, 'up', false, () => motion.move(-1)), chevron('v2-friends-down', x + 50, view.arrowsY, 'down', false, () => motion.move(1))];
        motion.paint();
      } else {
        const activities = snapshot.activity.items, { top, h, visible, peek, entry: E } = view.activity, entryH = E.h, pitch = entryH + (wide ? 14 : 8);
        const limit = Math.max(0, activities.length - visible), offset = Math.max(0, Math.min(limit, ui.activityOffset)); ui.activityOffset = offset;
        const moving = [], viewport = [{ x: x - rowW / 2, y: top, w: rowW, h }], entryY = (i, value) => top + entryH / 2 + (i - value) * pitch;
        const motion = scrollMotion(offset, limit, n => { ui.activityOffset = n; }, (value, busy) => moving.forEach(({ place, i, dx = 0, dy = 0 }) => place(x + dx, entryY(i, value) + dy, busy)),
          { axis: 'y', viewports: viewport, pixelsPerUnit: pitch, owner: panel, depth: 1.75 });
        const feed = () => ({ axis: 'y', offset: motion.value * pitch, contentSize: activities.length * pitch - (pitch - entryH) });
        const tileW = Math.min(rowW - INNER * 2, E.tileW), tileDY = E.tileTop + E.tileH / 2 - entryH / 2;
        const reactY = E.reactY - entryH / 2, reactX = k => (k - 1) * Math.max(TARGET_MIN + TARGET_GAP, 100);
        activities.forEach((a, i) => {
          const read = () => snapshot.activity.items[i], y = entryY(i, offset), earned = Boolean(a.achievementId);
          const layoutText = () => {
            const a = read(), line = E.nameRow ? a.event : `${a.name} · ${a.event}`, room = rowW - INNER * 2 - (earned ? TARGET_MIN + 12 : 0);
            let size = BODY, lines = [line];
            for (; size >= TEXT_MIN; size--) { lines = wrapLines(measure(), line, room, { size, weight: 700 }); if (lines.length <= 2 && lines.every(l => labelWidth(l, size) <= room)) break; }
            size = Math.max(TEXT_MIN, size); lines = lines.slice(0, 2);
            const blockW = Math.min(room, Math.max(...lines.map(l => labelWidth(l, size))));
            const group = (earned ? TARGET_MIN + 12 : 0) + blockW;
            return { size, lines, room, group, textCx: rowW / 2 - group / 2 + (earned ? TARGET_MIN + 12 : 0) + blockW / 2 };
          };
          const entry = bind(part(kit, `v2-activity-${i}`, x, y, rowW, entryH, (g, EW) => {
            const a = read(), { size, lines, room, textCx } = layoutText(); rowBackground(g, EW, entryH);
            if (E.nameRow) { avatar(g, a.name, 42, 48, Math.max(18, TEXT_MIN)); text(g, clipped(g, a.name, EW - INNER - 70, 30), 70, 58, { size: 30 }); }
            const lh = Math.round(size * 1.25);
            lines.forEach((l, n) => text(g, l, textCx, E.textY + size * 0.36 + (n - (lines.length - 1) / 2) * lh, { size, align: 'center', max: room }));
          }, undefined, { kind: 'plate', noMat: true, depth: 1.75 }), () => [read().name, read().event]);
          moving.push({ place: peekMover(entry, viewport, peek, feed), i });
          if (a.playlist) {
            const it = tile(`v2-activity-cover-${i}`, x, y + tileDY, tileW, E.tileH, () => read().playlist, panel); it.activityTile = true;
            moving.push({ place: peekMover(it, viewport, peek, feed, () => !actions.openPlaylist || read().playlist.disabled), i, dy: tileDY });
          }
          if (earned) {
            const starDX = -layoutText().group / 2 + TARGET_MIN / 2, starDY = E.textY - entryH / 2;
            const star = part(kit, `v2-activity-achievement-${i}`, x + starDX, y + starDY, TARGET_MIN, TARGET_MIN, (g, W, H) => {
              rr(g, 0, 0, W, H, 14); g.fillStyle = palette.avatarFill; g.fill(); reactionIcon(g, '★', W / 2, H / 2, palette.highlight);
            }, (part, input) => invoke(actions.openAchievement, read().achievementId, part, input), { kind: 'plate', noMat: true, depth: 1.7 });
            moving.push({ place: peekMover(star, viewport, peek, feed, () => !actions.openAchievement), i, dx: starDX, dy: starDY });
          }
          ['heart', 'applause', 'fire'].forEach((type, k) => {
            const { glyph, tip } = KUDOS[type];
            const reaction = bind(part(kit, `v2-react-${i}-${type}`, x + reactX(k), y + reactY, TARGET_MIN, TARGET_MIN, (g, W, H) => {
              const r = read().reactions[type], ink = r.selected ? palette.highlight : palette.text;
              reactionIcon(g, glyph, W / 2 - 16, H / 2, type === 'heart' ? palette.heart : ink);
              text(g, unknown(r.count), W / 2 + 2, H / 2 + 9, { size: TEXT_MIN, color: ink });
            }, (part, input) => { if (read().reactions[type].enabled) invoke(actions.react, read().id, type, part, input); },
            { kind: 'plate', noMat: true, depth: 1.69 }), () => { const r = read().reactions[type]; return [r.count, r.selected, r.enabled]; });
            hoverTip(kit, reaction, tip);
            moving.push({ place: peekMover(reaction, viewport, peek, feed, () => !actions.react || !read().reactions[type].enabled), i, dx: reactX(k), dy: reactY });
          });
        });
        motion.arrows = [chevron('v2-activity-up', x - 50, view.arrowsY, 'up', false, () => motion.move(-1)), chevron('v2-activity-down', x + 50, view.arrowsY, 'down', false, () => motion.move(1))];
        motion.paint();
      }
    }
    const cardMetrics = () => ({ pad: INNER, nameH: Math.round(H3 * 1.3), subH: Math.round(LABEL_SM * 1.4) + 8, rowH: Math.round(LABEL_SM * 1.5) });
    function hoverLines(p, maxRows) {
      const songs = p.hover?.songs ?? [], fits = songs.length <= maxRows, shown = fits ? songs : songs.slice(0, Math.max(1, maxRows - 1));
      return { name: p.name, length: p.hover?.summary ?? '—', rows: shown.map(s => [s.title, s.length ?? '—']), more: fits ? 0 : songs.length - shown.length };
    }
    function drawPlaylistCard(g, W, H) {
      const lines = playlistCard?.lines; if (!lines) return;
      rr(g, 0, 0, W, H, 16); g.fillStyle = palette.tooltipFill; g.fill();
      const sw = stroke(2), m = cardMetrics(), inner = W - 2 * m.pad, ink = palette.tooltipText;
      rr(g, sw / 2, sw / 2, W - sw, H - sw, 15); g.strokeStyle = palette.tooltipOutline; g.lineWidth = sw; g.stroke();
      text(g, clipped(g, lines.name, inner, H3), m.pad, m.pad + H3, { size: H3, color: ink });
      text(g, lines.length, m.pad, m.pad + m.nameH + LABEL_SM, { size: LABEL_SM, weight: 400, color: ink, max: inner });
      const rowY = k => m.pad + m.nameH + m.subH + k * m.rowH + LABEL_SM * 1.05;
      lines.rows.forEach(([title, length], k) => {
        const lw = labelWidth(length, LABEL_SM);
        text(g, clipped(g, title, inner - lw - 16, LABEL_SM), m.pad, rowY(k), { size: LABEL_SM, color: ink });
        text(g, length, W - m.pad, rowY(k), { size: LABEL_SM, align: 'right', color: ink });
      });
      if (lines.more) text(g, `${lines.more} more songs`, m.pad, rowY(lines.rows.length), { size: LABEL_SM, weight: 400, color: ink });
    }
    function updatePlaylistCard(now) {
      const card = playlistCard, it = card?.part; if (!it?.alive || it.removing) return;
      const dt = card.at === null ? 0 : Math.min(0.1, (now - card.at) / 1000); card.at = now;
      let src = null;
      for (const c of hoverCards) if (c.alive && !c.removing && !c.hidden && !c.disabled && c.show >= 0.99 && c.want === 1 && c.target?.hover && c.target?.live) { src = c; break; }
      if (src) {
        const L = kit.layout;
        let vx = Infinity, vy = Infinity;
        if (!menu.xr.active) { vy = Math.tan(menu.context.camera.camera.fov * Math.PI / 360) / menu.context.pxAt(1); vx = vy * innerWidth / Math.max(1, innerHeight); }
        const panel = src.hoverPanel;
        const left = Math.max(L.left, 800 - vx, panel.x - panel.w / 2) + INNER;
        const right = Math.min(L.right, 800 + vx, panel.x + panel.w / 2) - INNER;
        const top = Math.max(L.top, 500 - vy, panel.y - panel.h / 2) + INNER;
        const bottom = Math.min(L.bottom, 500 + vy, panel.y + panel.h / 2) - INNER;
        const m = cardMetrics(), fixed = m.pad * 2 + m.nameH + m.subH, gap = TARGET_GAP;
        const p = src.readPlaylist(), width = Math.min(right - left, Math.max(360, BODY * 16));
        const side = src.x + src.w / 2 + gap + width <= right ? 1
          : src.x - src.w / 2 - gap - width >= left ? -1 : 0;
        const above = src.y - src.h / 2 - gap - top, below = bottom - src.y - src.h / 2 - gap;
        // Fit detail rows to the chosen adjacent space, not the entire panel.
        const room = side ? bottom - top : Math.max(above, below);
        const minRows = Math.min(2, p.hover?.songs?.length ?? 0);
        const maxRows = Math.max(0, Math.min(6, Math.floor((room - fixed) / m.rowH)));
        if (room < fixed + minRows * m.rowH) src = null;
        else {
          if (card.source !== src || card.maxRows !== maxRows || card.data !== p || it.w !== width) {
            card.source = src; card.maxRows = maxRows; card.data = p; card.lines = hoverLines(p, maxRows);
            const w = width, h = fixed + (card.lines.rows.length + (card.lines.more ? 1 : 0)) * m.rowH;
            it.w = w; it.h = h; it.plateSize = [w, h]; it.plate.setLocalScale(w, h, 1); it.redraw();
          }
          const w = it.w, h = it.h;
          // Clamp only perpendicular to placement; never push the card over its source.
          const x = side ? src.x + side * (src.w / 2 + gap + w / 2)
            : Math.max(left + w / 2, Math.min(right - w / 2, src.x));
          const y = side ? Math.max(top + h / 2, Math.min(bottom - h / 2, src.y))
            : src.y + (below >= above ? 1 : -1) * (src.h / 2 + gap + h / 2);
          it.x = x; it.y = y; it.base.copy(menu.context.worldAt(x, y, it.depth));
        }
      }
      card.alpha = src ? Math.min(1, card.alpha + dt / 0.08) : Math.max(0, card.alpha - dt / 0.08);
      if (src && !dt) card.alpha = Math.max(card.alpha, 0.01);
      it.fade = card.alpha; it.hidden = card.alpha <= 0.001; it.root.enabled = !it.hidden && it.show > 0.001; it.root.setPosition(it.base);
      for (const material of it.mats) material.setParameter('uAlpha', card.alpha * Math.min(1, it.show * 1.4));
    }
    // Structural comparison uses only layout/content identities, never image serialization.
    function structure(s) {
      return [m.id, isPortrait(), L.width, L.height, L.centre.top, L.centre.bottom, L.centre.w, ui.panel, ui.community, s.feed.status,
        ...s.rows.flatMap(r => [r.id, r.cards.length, ...r.cards.map(p => p.id)]), s.friends.status,
        ...s.friends.items.flatMap(p => [p.id, p.online]), s.activity.status,
        ...s.activity.items.flatMap(a => [a.id, a.playlist?.id, a.achievementId, a.achievementId ? a.event : null, a.achievementId ? a.name : null])];
    }
    const shape = structure(snapshot);
    const tick = () => {
      if (dead) return;
      const now = performance.now();
      for (const motion of motions) motion.tick(now);
      for (const it of scrollParts) if (it.alive && it.show >= 0.99) it.root.setPosition(it.base);
      updatePlaylistCard(now);
    };
    function remove() {
      if (dead) return; dead = true;
      menu.app.off('update', tick);
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      motions.clear(); scrollParts.clear(); hoverCards.clear(); bindings.length = 0;
    }
    try {
      if (narrow) {
        panelSwitcher(ctx, { id: 'v2', selected: ui.panel,
          tabs: [{ key: 'stats', label: 'Progress' }, { key: 'workouts', label: 'Workouts' }, { key: 'community', label: 'Community' }],
          onSelect: tab => { if (!dead && !removed && ui.panel !== tab) { ui.panel = tab; invoke(actions.selectPanel, tab); refresh(); } } });
        if (ui.panel === 'stats') stats(L.centre.x, L.centre.w);
        else if (ui.panel === 'community') community(L.centre.x, L.centre.w);
        else workouts(L.centre.w);
      } else {
        const slots = L.columns([360, m.id === 'vr' ? 760 : Math.max(760, L.width - 2 * L.inset - 2 * L.columnGutter - 720), 360]);
        stats(slots[0].x, slots[0].w); workouts(slots[1].w); community(slots[2].x, slots[2].w);
      }
      if (hoverCards.size) playlistCard = { part: kit.add({ kind: 'plate', name: 'v2-playlist-card', x: 800, y: 500, w: 400, h: 200, depth: 1.55, order: 500,
        noMat: true, hidden: true, panel: false, overlay: true, draw: drawPlaylistCard }), alpha: 0, source: null, at: null };
      // hoverTip's keep:true singleton is kit-owned, shared with persistent bars.
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      menu.app.on('update', tick);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned, get model() { return snapshot; },
      matches(next) {
        const nextShape = structure(next), live = kit.layout;
        return kit.metrics.id === m.id && live.width === L.width && live.height === L.height && live.centre.top === L.centre.top && live.centre.bottom === L.centre.bottom && live.centre.w === L.centre.w
          && shape.length === nextShape.length && shape.every((v, i) => v === nextShape[i]);
      },
      update(next) {
        snapshot = next;
        for (const b of bindings) {
          const values = b.values();
          if (values.length !== b.previous.length || values.some((v, i) => v !== b.previous[i])) { b.previous = values; b.it.redraw(); }
        }
        for (const it of hoverCards) it.playlist = it.readPlaylist();
        // Reapply clipping and authoritative disabled transitions, preserving native targets.
        for (const motion of motions) motion.paint();
      },
      reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  current = buildBody(model);
  return {
    get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { if (current.matches(next)) current.update(next); else install(next); } },
    remove() { if (!removed) { removed = true; current.remove(); } },
  };
}
