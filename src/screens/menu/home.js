// @ts-check
// Canonical Home BODY, extracted from the approved Home-v2 presentation.
// No chrome, fixtures, router, service subscriptions or world/kit lifetime here.
import { rr, coverRect, palette, hoverTip, panelSwitcher, NARROW, INNER, text, clipped, avatar, profileIcon,
  check, rowBackground, part, button, chevron as kitChevron, disableTarget,
  movingPart as kitMovingPart, scrollMotion as kitScrollMotion, scrollViewport, FONT, wrapLines, strokeWidth } from '../../menu-kit/index.js';

import { drawGoalRing, goalMet } from './goal-ring.js';
import { createPlaylistHover } from './playlist-hover.js';
import { compactHomeTitle, rouletteArrowY } from './roulette-layout.js';
function communityAvatar(g, person, x, y, radius) {
  if (person.profileIconId) profileIcon(person.profileIconId, true).draw(g, x, y, radius);
  else avatar(g, person.name, x, y, radius);
}
const unknown = n => n == null ? '—' : String(n);
const KUDOS = { heart: { glyph: '♥', tip: 'Love this!' }, applause: { glyph: '👏', tip: 'Bravo!' }, fire: { glyph: '🔥', tip: "That's Fire!" } };
const statNumber = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
function workoutTime(value) {
  const minutes = Math.round(value);
  return `${Math.floor(minutes / 60)}h:${String(minutes % 60).padStart(2, '0')}m`;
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
    heroId: model.initialPlaylistId ?? null, carouselIndex: null, homeOffset: 0, friendsOffset: 0, activityOffset: 0 };
  let notifiedHero;
  function notifyHero() {
    const id = current.parts.some(part => part.name === 'v2-hero' || part.name === 'v2-focus-title') ? ui.heroId : null;
    if (id === notifiedHero) return;
    notifiedHero = id;
    if (id != null) actions.heroChanged?.(id);
  }
  // Give Community its own parts, scroll motions and bindings. A tab change
  // must not replay the reveal animation or replace the carousel's targets.
  let social;
  function install(next, communityOnly = false) {
    const previousUI = { ...ui };
    let body, panel;
    try {
      if (!communityOnly && next.offline?.kind !== current?.model.offline?.kind) {
        ui.heroId = next.offline?.items?.[0]?.id ?? next.initialPlaylistId ?? null;
        ui.carouselIndex = 0;
      }
      if (!communityOnly) body = buildBody(next, false);
      if (kit.metrics.phonePortrait || kit.metrics.id !== 'mobile' || ui.panel === 'community') {
        panel = buildBody(next, true, (body ?? current).phonePage);
      }
      if (revealed) kit.reveal([...(body?.parts ?? []), ...(panel?.parts ?? [])], revealOptions);
    } catch (error) {
      body?.remove(); panel?.remove(); Object.assign(ui, previousUI); throw error;
    }
    if (body) { current?.remove(); current = body; }
    social?.remove(); social = panel;
    current.phonePage?.attach(social.phoneSection);
    if (body) notifyHero();
  }
  function refresh() { if (!removed) install(current.model); }

  function buildBody(initial, communityOnly, parentPage) {
    let phonePage, phoneSection;
    let snapshot = initial, dead = false, playlistCard = null;
    const before = new Set(kit.items), owned = [], motions = new Set(), scrollParts = new Set(), hoverCards = new Set(), bindings = [];
    const m = kit.metrics, L = kit.layout, narrow = m.id === 'mobile';
    // Orientation is a live viewport fact, independent of the selected text profile.
    const isPortrait = () => !menu.xr.active && (globalThis.innerWidth ?? L.width) < (globalThis.innerHeight ?? L.height);
    // Phones have a full-width Workouts panel: stack the roulette below the cover.
    const phone = Boolean(m.phonePortrait), portrait = !phone && !narrow && isPortrait();
    // Only Home gives the footer space back to the page on portrait phones.
    const pageBottom = phone ? L.bottom - L.inset : L.centre.bottom;
    const page = { x: L.centre.left, y: L.centre.top, w: L.centre.w, h: pageBottom - L.centre.top, reuseTexture: phone };
    let titleSize = 0, workoutWidth;
    const pageGuards = new Map();
    // Phone Home scrolls as one viewport. Keep each plate's texture and move the clip.
    const plate = { kind: 'plate', noMat: true, cropInShader: phone };
    let pagePanel, pageBusy = false, pageOffset = 0, repaintStrip;
    const { TEXT_MIN, BODY, H2, H3, TARGET_MIN, TARGET_GAP } = m;
    const LABEL_SM = Math.round((BODY + TEXT_MIN) / 2), CARD_GAP = TARGET_GAP;
    let BAND_TOP = L.centre.top + (narrow && !phone ? NARROW.sectionH + L.centre.top - (L.headerY + L.headerH / 2) : 0);
    let BAND_H = pageBottom - BAND_TOP, dy = BAND_TOP - 198;
    const bandMid = () => BAND_TOP + BAND_H / 2;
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
      if (phone) {
        if (it.scrollList !== 0) {
          pageGuards.set(it, unavailable);
          return;
        }
        const v = inputs[0];
        const place = kitMovingPart(ctx, it, { ...page, x: v.x - peek, w: v.w + 2 * peek }, scrollParts);
        return (x, y, busy) => {
          const partial = x - it.w / 2 < v.x - .01 || x + it.w / 2 > v.x + v.w + .01;
          place(x, y - pageOffset, busy || pageBusy || partial || unavailable());
        };
      }
      const raw = it.draw, axis = scroll().axis;
      const peeks = inputs.map(v => axis === 'x' ? { ...v, x: v.x - peek, w: v.w + 2 * peek } : { ...v, y: v.y - peek, h: v.h + 2 * peek });
      const place = kitMovingPart(ctx, it, peeks, scrollParts), clipDraw = it.draw;
      it.scrollViewports = peeks; it.inputViewports = inputs; it.peek = peek;
      it.draw = (g, W, H, item) => {
        const left = item.x - W / 2, top = item.y - H / 2;
        const v = inputs.find(v => axis === 'x' ? top >= v.y - 0.01 && top + H <= v.y + v.h + 0.01 : left >= v.x - 0.01 && left + W <= v.x + v.w + 0.01);
        if (!v) return clipDraw(g, W, H, item);
        const { offset, contentSize, edge = peek ? 18 : 0 } = scroll();
        // Use the same native viewport/crop; the decorated peeks never gain input.
        scrollViewport(g, W, H, { x: v.x - left, y: v.y - top, w: v.w, h: v.h }, { axis, offset, contentSize, peek, edge },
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
    function offlineCover(g, x, y, w, h) {
      if (snapshot.offline?.kind !== 'downloads' || w <= 0 || h <= 0) return;
      coverRect(g, null, x, y, w, h, 0);
      const size = Math.min(w, h);
      g.save(); g.translate(x + w / 2, y + h / 2); g.scale(size, size);
      g.fillStyle = palette.cover.text;
      g.beginPath(); g.arc(-.075, .12, .09, 0, Math.PI * 2); g.fill();
      g.fillRect(-.03, -.2, .045, .32); g.fillRect(0, -.2, .16, .075);
      g.restore();
    }
    function drawPlaylistTile(g, W, H, p, { thumbnail = false, hero = false, focused = false } = {}) {
      g.save(); rr(g, 0, 0, W, H, Math.min(18, W / 5)); g.clip();
      const art = hero || focused ? p.heroArtwork ?? p.artwork : p.artwork;
      const sc = palette.cover, size = Math.max(BODY, TEXT_MIN);
      let right = W, top = 0;
      if (hero) {
        // Fit the whole cover and title together, independent of texture resolution.
        const title = p.minutes == null ? p.name : `${p.name} ● ${p.minutes} min`;
        const aspect = art?.width && art.height ? art.width / art.height : 1;
        const lineH = size * 1.25;
        let strip = lineH + 2 * INNER, w, lines, scale = 1;
        for (;;) {
          w = Math.min(W, (H - strip) * aspect);
          lines = heroTitleLines(g, title, w / scale - 2 * INNER, size);
          const needed = (lines.length * lineH + 2 * INNER) * scale;
          if (needed <= strip) break;
          // Avoid an ever narrower cover forcing another line on long titles.
          if (needed > H / 2) scale *= .9;
          else strip = needed;
        }
        const h = w / aspect, x = (W - w) / 2, y = (H - strip - h) / 2;
        right = x + w; top = y;
        // Clip the fitted card, not just its larger tile. Keep the art/caption seam square.
        const radius = Math.min(18, w / 5);
        rr(g, x, y, w, h + strip, radius); g.clip();
        if (art && w > 0) coverRect(g, art, x, y, w, h, radius, { top: y + 44, bottom: strip + y + 6 }, 0, strip);
        else offlineCover(g, x, y, w, h);
        g.fillStyle = sc.strip; g.fillRect(x, y + h, w, strip);
        g.save(); g.translate(x, y + h); g.scale(scale, scale);
        lines.forEach((line, i) => text(g, line, INNER, INNER + size + i * lineH, { size, color: sc.text }));
        g.restore();
      } else {
        g.fillStyle = palette.rowFill; g.fillRect(0, 0, W, H);
        const strip = thumbnail ? 0 : Math.max(44, TEXT_MIN * 2 + 8);
        if (art) coverRect(g, art, 0, 0, W, H, art.coverTexture ? Math.min(18, W / 5) : 14,
          focused ? undefined : { top: 44, bottom: thumbnail ? 22 : strip + 6 }, strip);
        else offlineCover(g, 0, 0, W, H - strip);
        if (!thumbnail) {
          g.fillStyle = sc.strip; g.fillRect(0, H - strip, W, strip);
          text(g, clipped(g, p.name, W - 24, size), 12, H - strip / 2 + size * .36, { size, color: sc.text });
        }
      }
      // Missing history is not an uncompleted playlist. Only known booleans paint a ring.
      if (typeof p.completed === 'boolean') {
        const cx = right - 22, cy = top + 22;
        g.beginPath(); g.arc(cx, cy, 15, 0, Math.PI * 2); g.fillStyle = sc.fill; g.globalAlpha = sc.alpha; g.fill(); g.globalAlpha = 1;
        g.beginPath(); g.arc(cx, cy, 11, 0, Math.PI * 2); g.strokeStyle = p.completed ? sc.check : sc.checkOff; g.lineWidth = stroke(2.4); g.stroke();
        if (p.completed) { g.beginPath(); g.moveTo(cx - 6, cy); g.lineTo(cx - 1.5, cy + 5); g.lineTo(cx + 7, cy - 6); g.stroke(); }
      }
      if (focused) { const sw = stroke(3); rr(g, sw / 2, sw / 2, W - sw, H - sw, Math.min(16, W / 5)); g.strokeStyle = palette.highlight; g.lineWidth = sw; g.stroke(); }
      g.restore();
    }
    const cardValues = (p, hero = false) => [p.id, p.name, p.minutes, hero ? p.heroArtwork ?? p.artwork : p.artwork, p.completed, p.disabled];
    function tile(name, x, y, w, h, read, panel, options = {}) {
      const it = kit.add({ ...plate, name, x, y, w, h, depth: 1.7,
        // Keep clipped cards above Workouts, even when their centres fall on a side panel.
        panel: options.thumbnail ? panel : undefined,
        // Paint the complete tile; the mover clips/fades overlays with the artwork.
        draw: (g, W, H) => drawPlaylistTile(g, W, H, read(), { ...options, focused: options.focused?.() }),
        onSelect: (part, input) => { const p = read(); if (!p.disabled) invoke(actions.openPlaylist, p.id, part, input); } });
      it.playlist = read(); it.readPlaylist = read; it.hoverPanel = panel; hoverCards.add(it);
      return bind(it, () => cardValues(read(), options.hero || options.focused?.()));
    }
    let statsPanel, nextTwinkle = 0;
    function stats(x, W) {
      const cx = W / 2, wide = W > 400, short = BAND_H < 620;
      const gap = 12, tileW = (W - 2 * INNER - gap) / 2;
      const baseMarkY = short ? 297 : 356;
      const rowsSpace = BAND_H - (baseMarkY + 54) - gap - (short ? 12 : INNER);
      const tileH = Math.min(m.id === 'vr' ? 130 : 111, Math.floor(rowsSpace / 2));
      // Spend only unused space below the tiles. Keep the ring round and its top fixed.
      const diameter = 2 * (92 + 7); // radius plus half the track stroke
      const extra = Math.max(0, Math.min(rowsSpace - 2 * tileH, W - 2 * INNER - diameter, diameter));
      const markY = baseMarkY + extra, gridTop = markY + 54;
      const days = wide ? ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] : ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
      function drawProgress(g) {
        const p = snapshot.progress, done = p.completedDays, goal = p.goalDays;
        text(g, 'My Goal', cx, short ? 36 : 54, { size: H2, align: 'center' });
        const scale = 1 + extra / diameter;
        g.save();
        g.translate(cx, (short ? 146 : 176) + extra / 2);
        g.scale(scale, scale);
        drawGoalRing(g, m, 0, 0, done, goal);
        g.restore();
        const half = Math.max(...days.map(d => labelWidth(d, TEXT_MIN))) / 2, mark = Math.max(half, 16 + stroke(2) / 2) + 2;
        days.forEach((day, i) => {
          const dx = INNER + mark + i * (W - 2 * (INNER + mark)) / 6;
          text(g, day, dx, markY - (short ? 27 : 40), { size: TEXT_MIN, color: palette.mutedText, align: 'center' });
          if (p.days[i] == null) text(g, '—', dx, markY + 7, { size: TEXT_MIN, color: palette.mutedText, align: 'center' });
          else check(g, dx, markY, p.days[i], 16, m);
        });
      }

      function stat(label, field, column, row, format = n => statNumber.format(n).toLowerCase()) {
        const read = () => snapshot.progress[field];
        bind(kit.add({ name: `v2-${label.toLowerCase()}`, ...plate, depth: 1.7,
          x: x + (column - .5) * (tileW + gap), y: BAND_TOP + gridTop + tileH / 2 + row * (tileH + gap),
          w: tileW, h: tileH,
          draw(g, w, h) {
            const value = read(), max = w - 12;
            const display = Number.isFinite(value) && value >= 0 ? format(value) : '—';
            text(g, label, w / 2, h * .32, { size: TEXT_MIN, color: palette.mutedText, align: 'center', max });
            text(g, display, w / 2, h * .78, { size: fitSize(display, max, H2), align: 'center', max });
          } }), () => [read()]);
      }
      stat('LEVEL', 'level', 0, 0);
      stat('POINTS', 'points', 1, 0);
      stat('TIME', 'lifetimeWorkoutMinutes', 0, 1, workoutTime);
      stat('CALORIES', 'lifetimeEstimatedCalories', 1, 1, n => Math.round(n).toLocaleString('en-US'));
      statsPanel = bind(part(kit, 'v2-stats', x, bandMid(), W, BAND_H, drawProgress, undefined, phone ? { ...plate, depth: 1.75 } : {}),
        () => { const p = snapshot.progress; return [p.goalDays, p.completedDays, ...p.days]; });
    }
    function feedState(name, x, width, read, retry = false, mid = bandMid()) {
      bind(part(kit, name, x, mid - 60, width, 300, (g, W) => {
        const f = read();
        const title = f.title || { loading: 'Finding your next workout…', empty: 'Your next workout starts here', error: 'Workouts could not load', unavailable: 'Unavailable' }[f.status];
        const sub = f.detail || (f.status === 'empty' ? 'Explore Search or build your Library.' : f.status === 'loading' ? 'This will only take a moment.' : 'Please try again.');
        wrapped(g, title, W / 2, 110, W - 80, H2);
        wrapped(g, sub, W / 2, 110 + H2 * 1.25 * Math.min(2, wrapLines(g, title, W - 80, { size: H2, weight: 700 }).length) + BODY * 0.6, W - 80, BODY, { color: palette.text, weight: 400 });
      }, undefined, { ...plate, depth: 1.75 }), () => [read().title, read().detail]);
      if (retry) retryButton(x, mid + 90 + TARGET_MIN / 2, 320);
    }
    function retryButton(x, y, width, size = BODY) {
      const busy = snapshot.offline?.retrying;
      const label = busy ? 'Retrying…' : snapshot.offline ? 'Retry' : 'Try again';
      const it = button(kit, 'v2-retry', x, y, width, TARGET_MIN, label,
        (part, input) => { if (!busy) invoke(actions.retry, part, input); }, false, false,
        { labelSize: fitSize(label, width - 24, size), cropInShader: phone });
      it.label = label;
      disableTarget(menu, it, Boolean(busy) || !actions.retry);
    }
    function workouts(width) {
      const panel = pagePanel ?? part(kit, 'v2-workouts', 800, bandMid(), width, BAND_H);
      const heading = snapshot.offline?.kind === 'downloads' ? 'Recent downloads' : snapshot.offline?.kind === 'unavailable' ? 'Today’s workout' : '';
      const baseline = phone || BAND_H >= 620 ? 54 : 36;
      let inset = heading ? baseline : 0;
      if (snapshot.offline?.kind === 'downloads') {
        const w = Math.max(TARGET_MIN, Math.ceil(labelWidth('Retrying…', TEXT_MIN)) + 32);
        const inline = labelWidth(heading, H2) + 2 * (w + INNER + TARGET_GAP) <= width;
        const y = inline ? Math.max(TARGET_MIN / 2 + 4, baseline - H2 / 3) : baseline + TARGET_GAP + TARGET_MIN / 2;
        retryButton(inline ? 800 + width / 2 - INNER - w / 2 : 800, BAND_TOP + y, w, TEXT_MIN);
        inset = Math.max(inset, y + TARGET_MIN / 2);
      }
      if (heading) part(kit, 'v2-offline-heading', 800, BAND_TOP + (baseline + INNER) / 2, width, baseline + INNER,
        (g, W) => text(g, heading, W / 2, baseline, { size: H2, align: 'center' }), undefined, { ...plate, depth: 1.75 });
      const unavailable = snapshot.offline?.kind === 'unavailable';
      const archiveStrip = unavailable && snapshot.rows.some(row => row.cards.length) && !compactHomeTitle(L, width, menu.xr.active);
      if (snapshot.feed.status !== 'ready' && !archiveStrip) {
        feedState('v2-feed-state', 800, width, () => snapshot.feed, snapshot.feed.status === 'error'); return;
      }
      // Flatten only the presentation: keep every supplied occurrence and its native ID.
      const cards = snapshot.rows.flatMap((row, r) => row.cards.map((_, i) => ({ r, i })));
      if (!cards.length) { feedState('v2-feed-state', 800, width, () => ({ ...snapshot.feed, status: 'empty' })); return; }
      const readAt = index => { const { r, i } = cards[index]; return snapshot.rows[r].cards[i]; };
      const innerW = width - 2 * INNER, innerH = BAND_H - 2 * INNER - inset;
      const left = 800 - innerW / 2, top = BAND_TOP + INNER + inset, bottom = top + innerH;
      const axis = portrait ? 'y' : 'x';
      // Freeze the original nine-slot geometry before spending only the strip's
      // former arrow-row space. The Hero must not move or shrink as tiles grow.
      const baselineLength = portrait ? innerH - TARGET_MIN - TARGET_GAP : innerW;
      const baselineSide = Math.max(TARGET_MIN, (baselineLength - 8 * CARD_GAP) / 9);
      const stripW = portrait ? Math.max(baselineSide, 2 * TARGET_MIN + TARGET_GAP) : innerW;
      const stripX = portrait ? left + innerW - stripW / 2 : 800;
      workoutWidth = width;
      titleSize = portrait ? 0 : compactHomeTitle(L, width, menu.xr.active);
      const compact = titleSize > 0;
      const endSpace = phone || compact ? 0 : TARGET_MIN + TARGET_GAP;
      const available = (portrait ? innerH : innerW) - 2 * endSpace;
      // Three whole targets plus two decorative half covers and four gaps.
      const baselineTop = bottom - TARGET_MIN - TARGET_GAP - baselineSide;
      const titleH = Math.ceil(titleSize * 1.35);
      const coverH = Math.max(TARGET_MIN, innerH - titleH - CARD_GAP);
      // Keep focus centred. Fit another whole pair only if covers retain 85% of height.
      const pairs = Math.floor(((available + CARD_GAP) / (.85 * coverH + CARD_GAP) - 1) / 2);
      const count = cards.length === 2 ? 2 : Math.max(1, 1 + 2 * pairs);
      const side = compact ? Math.min(coverH, (available + CARD_GAP) / count - CARD_GAP)
        : Math.max(TARGET_MIN, Math.min(portrait ? stripW : bottom - baselineTop, available / 4 - CARD_GAP));
      const stripTop = compact ? top + (coverH - side) / 2 : portrait ? top : narrow ? bottom - side : baselineTop;
      const heroW = portrait ? innerW - stripW - TARGET_GAP : innerW;
      const heroH = portrait ? innerH : stripTop - TARGET_GAP - top;
      const heroX = portrait ? left + heroW / 2 : 800, heroY = top + heroH / 2;
      const stride = side + CARD_GAP, visible = Math.min(compact ? count : 3, cards.length);
      const stripLength = visible * stride - CARD_GAP;
      const spare = (available - stripLength) / 2;
      const peek = compact ? (spare > CARD_GAP + side * .15 ? spare : 0)
        : Math.max(0, Math.min(CARD_GAP + side / 2, spare));
      const center = portrait ? bandMid() + inset / 2 : 800;
      const viewport = [{ x: portrait ? stripX - side / 2 : center - stripLength / 2,
        y: portrait ? center - stripLength / 2 : stripTop,
        w: portrait ? side : stripLength, h: portrait ? stripLength : side }];
      // Wrap neighbors around the selected cover without duplicating targets.
      const cardIndex = value => ((value % cards.length) + cards.length) % cards.length;
      const distanceFromCenter = (index, value) => {
        const delta = index - value;
        return cards.length < 3 ? index - (visible - 1) / 2 : delta - cards.length * Math.round(delta / cards.length);
      };
      let selected = cards.findIndex((_, i) => readAt(i).id === ui.heroId);
      if (selected < 0) selected = ui.carouselIndex == null ? 0
        : Math.max(0, Math.min(cards.length - 1, Math.round(ui.carouselIndex)));
      const initial = selected;
      ui.heroId = readAt(selected).id; ui.carouselIndex = initial;
      panel.columns = visible; panel.carouselAxis = axis;
      const readHero = () => readAt(selected);
      const title = compact && bind(kit.add({ ...plate, name: 'v2-focus-title', x: center, y: bottom - titleH / 2,
        w: innerW, h: titleH, depth: 1.7, draw: (g, W, H) => text(g, clipped(g, readHero().name, W, titleSize),
          W / 2, H / 2 + titleSize * .36, { size: titleSize, align: 'center', color: palette.cover.text }) }), () => [readHero().name]);
      if (archiveStrip) feedState('v2-feed-state', heroX, heroW, () => snapshot.feed, true, heroY);
      const hero = !archiveStrip && !compact && tile('v2-hero', heroX, heroY, heroW, heroH, readHero, panel, { hero: true });
      const heroPlace = hero && kitMovingPart(ctx, hero, phone ? page : [{ x: left, y: top, w: heroW, h: heroH }], scrollParts);
      const placeHero = () => {
        if (!hero) return;
        heroPlace(heroX, heroY - pageOffset, pageBusy);
        if (!actions.openPlaylist || readHero().disabled) disableTarget(menu, hero, true);
      };
      const moving = [];
      const promote = value => {
        if (dead || removed) return;
        const previous = selected;
        selected = cardIndex(Math.round(value));
        ui.heroId = readAt(selected).id; ui.carouselIndex = selected;
        if (previous !== selected && title) {
          bindings.find(b => b.it === title).previous = [readHero().name];
          title.redraw();
        }
        if (previous !== selected && hero) {
          hero.playlist = readHero();
          bindings.find(b => b.it === hero).previous = cardValues(hero.playlist, true);
          hero.redraw();
        }
        placeHero();
        moving[previous]?.it.redraw(); if (previous !== selected) moving[selected]?.it.redraw();
        notifyHero();
      };
      const motion = scrollMotion(initial, cards.length - 1, value => { ui.carouselIndex = value; }, (value, busy) => {
        moving.forEach(({ it, place }, index) => {
          const distance = distanceFromCenter(index, value);
          place(portrait ? stripX : center + distance * stride, portrait ? center + distance * stride : stripTop + side / 2, busy);
          // VR slides stay on the masked cockpit plane; flat keeps its roulette pose.
          it.inner.setLocalEulerAngles(0, m.id === 'vr' ? 0 : Math.max(-55, Math.min(55, -distance * 12)), 0);
        });
        placeHero();
      }, { axis, viewports: phone ? () => {
        const y = stripTop - pageOffset;
        return y >= page.y && y + side <= page.y + page.h ? [{ ...viewport[0], y }] : [];
      } : compact ? [{ ...viewport[0], x: left, w: innerW }] : viewport, pixelsPerUnit: stride, owner: panel, depth: 1.7, snap: true, wrap: cards.length >= 3, onSettled: promote });
      cards.forEach(({ r, i }, index) => {
        const read = () => snapshot.rows[r].cards[i];
        const it = tile(`v2-card-${r}-${i}`, portrait ? stripX : center + distanceFromCenter(index, initial) * stride,
          portrait ? center + distanceFromCenter(index, initial) * stride : stripTop + side / 2, side, side, read, panel,
          { thumbnail: true, focused: () => selected === index });
        it.scrollList = 0;
        // The ring continues beyond both peeks, so neither side is a list endpoint.
        const place = peekMover(it, viewport, peek, () => ({ axis, offset: stride,
          contentSize: stripLength + 2 * stride, edge: Math.max(0, peek - CARD_GAP) }), () => read().disabled);
        moving.push({ it, place });
      });
      const arrowsY = stripTop + side / 2;
      if (phone) repaintStrip = motion.paint;
      else if (!compact) motion.arrows = [chevron('v2-carousel-prev', portrait ? stripX : left + TARGET_MIN / 2,
        portrait ? top + TARGET_MIN / 2 : arrowsY, portrait ? 'up' : 'left', false, () => motion.move(-1)),
      chevron('v2-carousel-next', portrait ? stripX : left + innerW - TARGET_MIN / 2,
        portrait ? bottom - TARGET_MIN / 2 : arrowsY, portrait ? 'down' : 'right', false, () => motion.move(1))];
      motion.paint();
    }
    function activityEntry(room) {
      const build = (nameRow, tileH) => {
        const textH = Math.max(TARGET_MIN, Math.round(BODY * 1.25 * 2)), tileTop = nameRow ? 84 : 12;
        const textY = tileTop + tileH + TARGET_GAP + textH / 2, reactY = textY + textH / 2 + TARGET_GAP + TARGET_MIN / 2;
        return { nameRow, tileTop, tileH, textY, reactY, h: reactY + TARGET_MIN / 2 + (nameRow ? INNER : 12) };
      };
      const full = build(true, 120);
      return full.h <= room ? full : build(false, Math.max(64, Math.min(120, Math.floor(room - build(false, 0).h))));
    }
    function communityView(nf, na, narrow) {
      const bottom = BAND_TOP + BAND_H, arrowsY = rouletteArrowY(bottom, m);
      const peekAt = top => Math.max(0, Math.min(18, top - (262 + dy + TARGET_MIN / 2) - 1));
      const scrollRoom = (top, peek = peekAt(top)) => arrowsY - TARGET_MIN / 2 - TARGET_GAP - peek - top;
      const list = (top, n, rowH, pitch, peek = peekAt(top)) => {
        const all = n * pitch - (pitch - rowH);
        if (all <= bottom - INNER - top + 0.5) return { top, h: Math.max(rowH, all), visible: n, peek: 0 };
        const visible = Math.max(1, Math.floor((scrollRoom(top, peek) + pitch - rowH + 0.5) / pitch));
        return { top, h: visible * pitch - (pitch - rowH), visible, peek };
      };
      const top = 312 + dy, entry = activityEntry(phone ? Infinity : scrollRoom(top));
      // Friends ends on a complete card; only Activity retains decorative vertical peeks.
      return { friends: list(316 + dy, nf, 114, 122, 0), activity: { ...list(top, na, entry.h, entry.h + (narrow ? 8 : 14)), entry }, arrowsY };
    }
    function community(x, W) {
      const rowW = W - INNER * 2, wide = rowW < 400;
      const panel = pagePanel ?? part(kit, 'v2-community', x, bandMid(), W, BAND_H);
      const view = communityView(snapshot.friends.items.length, snapshot.activity.items.length, !wide), tabW = (rowW - TARGET_GAP) / 2;
      for (const [i, tab] of ['friends', 'activity'].entries()) button(kit, `v2-community-${tab}`, x + (i ? 1 : -1) * (tabW + TARGET_GAP) / 2, 262 + dy, tabW, TARGET_MIN,
        tab === 'friends' ? 'Friends' : 'Activity', (part, input) => {
          if (dead || removed || ui.community === tab) return;
          ui.community = tab; invoke(actions.selectCommunity, tab, part, input);
          if (!dead && !removed) install(current.model, true);
        }, ui.community === tab, true, { labelSize: fitSize('Activity', tabW - 18, H3), cropInShader: phone });
      part(kit, 'v2-community-divider', x, 262 + dy, TARGET_GAP, H3, (g, W, H) => {
        const width = stroke(2);
        g.fillStyle = palette.mutedText;
        g.fillRect((W - width) / 2, 0, width, H);
      }, undefined, { ...plate, depth: 1.75 });
      const source = () => ui.community === 'friends' ? snapshot.friends : snapshot.activity;
      if (source().status !== 'ready' || !source().items.length) {
        // The host supplies honest guest/privacy/offline/empty/unavailable copy.
        const f = source();
        const read = () => ({ ...source(), status: source().status === 'ready' ? 'empty' : source().status,
          title: source().title || (ui.community === 'friends' ? 'Find your workout crew' : source().status === 'unavailable' ? '' : 'No activity yet'),
          detail: source().detail || (ui.community === 'friends' ? 'Add friends to get started.' : '') });
        if (ui.community === 'friends' && (f.status === 'empty' || f.status === 'ready')) {
          bind(part(kit, 'v2-friends-empty', x, 450 + dy, rowW, 240, (g, PW) => {
            wrapped(g, read().title, PW / 2, 80, PW - 20, wide ? 34 : H3);
            wrapped(g, read().detail, PW / 2, wide ? 180 : 150, PW - 20, 30);
          }, actions.openFriends ? (part, input) => invoke(actions.openFriends, part, input) : undefined,
          { ...plate, depth: 1.75 }), () => [read().title, read().detail]);
        } else feedState(ui.community === 'friends' ? 'v2-friends-empty' : 'v2-activity-empty', x, rowW, read);
        return;
      }
      if (ui.community === 'friends') {
        const friends = snapshot.friends.items, rowH = 114, pitch = 122, { top, h, visible, peek } = view.friends, joinW = 84;
        const limit = Math.max(0, friends.length - visible), offset = Math.max(0, Math.min(limit, ui.friendsOffset));
        ui.friendsOffset = offset;
        const moving = [], viewport = [{ x: x - rowW / 2, y: top, w: rowW, h }], rowY = (i, value) => top + rowH / 2 + (i - value) * pitch;
        const motion = phone ? null : scrollMotion(offset, limit, n => { ui.friendsOffset = n; }, (value, busy) => moving.forEach(({ place, i, dx = 0 }) => place(x + dx, rowY(i, value), busy)),
          { axis: 'y', viewports: viewport, pixelsPerUnit: pitch, owner: panel, depth: 1.75 });
        const joinDX = rowW / 2 - INNER - joinW / 2;
        friends.forEach((p, i) => {
          const read = () => snapshot.friends.items[i], y = rowY(i, offset);
          const friend = bind(part(kit, `v2-friend-${p.id}`, x, y, rowW, rowH, (g, RW, RH) => {
            const p = read(); rowBackground(g, RW, RH);
            const max = (p.online ? RW - INNER - joinW - 12 : RW - INNER) - 76;
            communityAvatar(g, p, 44, RH / 2, Math.max(20, TEXT_MIN));
            text(g, clipped(g, p.name, max, 30), 76, 50, { size: 30 });
            text(g, clipped(g, p.status, max, TEXT_MIN), 76, 83, { size: TEXT_MIN, color: palette.mutedText });
            g.beginPath(); g.arc(58, RH / 2 + 15, 6, 0, Math.PI * 2); g.fillStyle = p.online ? palette.highlight : palette.disabled; g.fill();
          }, undefined, { ...plate, depth: 1.75 }), () => [read().name, read().profileIconId, read().status, read().online]);
          const feed = () => ({ axis: 'y', offset: motion.value * pitch, contentSize: friends.length * pitch - (pitch - rowH) });
          // The row is informational by default. The independent Join keeps its native target.
          moving.push({ place: peekMover(friend, viewport, peek, feed), i });
          if (p.online) {
            const join = bind(part(kit, `v2-join-${p.id}`, x + joinDX, y, joinW, TARGET_MIN, (g, JW, JH) => {
              rr(g, 1.5, (JH - 46) / 2, JW - 3, 46, 23); g.fillStyle = palette.rowFill; g.fill();
              g.strokeStyle = palette.highlight; g.lineWidth = stroke(3); g.stroke();
              text(g, read().joinLabel, JW / 2, JH / 2 + 9, { size: TEXT_MIN, align: 'center', color: palette.highlight, max: JW - 14 });
            }, (part, input) => { if (read().joinEnabled) invoke(actions.joinFriend, read().id, part, input); },
            { ...plate, depth: 1.69 }), () => [read().joinLabel, read().joinEnabled]);
            moving.push({ place: peekMover(join, viewport, peek, feed, () => !actions.joinFriend || !read().joinEnabled), i, dx: joinDX });
          }
        });
        if (!motion) return;
        motion.arrows = [chevron('v2-friends-up', x - (TARGET_MIN + TARGET_GAP) / 2, view.arrowsY, 'up', false, () => motion.move(-1)), chevron('v2-friends-down', x + (TARGET_MIN + TARGET_GAP) / 2, view.arrowsY, 'down', false, () => motion.move(1))];
        motion.paint();
      } else {
        const activities = snapshot.activity.items, { top, h, visible, peek, entry: E } = view.activity, entryH = E.h, pitch = entryH + (wide ? 14 : 8);
        const limit = Math.max(0, activities.length - visible), offset = Math.max(0, Math.min(limit, ui.activityOffset)); ui.activityOffset = offset;
        const moving = [], viewport = [{ x: x - rowW / 2, y: top, w: rowW, h }], entryY = (i, value) => top + entryH / 2 + (i - value) * pitch;
        const motion = phone ? null : scrollMotion(offset, limit, n => { ui.activityOffset = n; }, (value, busy) => moving.forEach(({ place, i, dx = 0, dy = 0 }) => place(x + dx, entryY(i, value) + dy, busy)),
          { axis: 'y', viewports: viewport, pixelsPerUnit: pitch, owner: panel, depth: 1.75 });
        const feed = () => ({ axis: 'y', offset: motion.value * pitch, contentSize: activities.length * pitch - (pitch - entryH) });
        const tileSide = Math.min(rowW - INNER * 2, E.tileH), tileDY = E.tileTop + E.tileH / 2 - entryH / 2;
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
            if (E.nameRow) { communityAvatar(g, a, 42, 48, Math.max(18, TEXT_MIN)); text(g, clipped(g, a.name, EW - INNER - 70, 30), 70, 58, { size: 30 }); }
            const lh = Math.round(size * 1.25);
            lines.forEach((l, n) => text(g, l, textCx, E.textY + size * 0.36 + (n - (lines.length - 1) / 2) * lh, { size, align: 'center', max: room }));
          }, undefined, { ...plate, depth: 1.75 }), () => [read().name, read().profileIconId, read().event]);
          moving.push({ place: peekMover(entry, viewport, peek, feed), i });
          if (a.playlist) {
            const it = tile(`v2-activity-cover-${i}`, x, y + tileDY, tileSide, tileSide, () => read().playlist, panel); it.activityTile = true;
            moving.push({ place: peekMover(it, viewport, peek, feed, () => !actions.openPlaylist || read().playlist.disabled), i, dy: tileDY });
          }
          if (earned) {
            const starDX = -layoutText().group / 2 + TARGET_MIN / 2, starDY = E.textY - entryH / 2;
            const star = part(kit, `v2-activity-achievement-${i}`, x + starDX, y + starDY, TARGET_MIN, TARGET_MIN, (g, W, H) => {
              rr(g, 0, 0, W, H, 14); g.fillStyle = palette.avatarFill; g.fill(); reactionIcon(g, '★', W / 2, H / 2, palette.highlight);
            }, (part, input) => invoke(actions.openAchievement, read().achievementId, part, input), { ...plate, depth: 1.7 });
            moving.push({ place: peekMover(star, viewport, peek, feed, () => !actions.openAchievement), i, dx: starDX, dy: starDY });
          }
          ['heart', 'applause', 'fire'].forEach((type, k) => {
            const { glyph, tip } = KUDOS[type];
            const reaction = bind(part(kit, `v2-react-${i}-${type}`, x + reactX(k), y + reactY, TARGET_MIN, TARGET_MIN, (g, W, H) => {
              const r = read().reactions[type], ink = r.selected ? palette.highlight : palette.text;
              reactionIcon(g, glyph, W / 2 - 16, H / 2, type === 'heart' ? palette.heart : ink);
              text(g, unknown(r.count), W / 2 + 2, H / 2 + 9, { size: TEXT_MIN, color: ink });
            }, (part, input) => { if (read().reactions[type].enabled) invoke(actions.react, read().id, type, part, input); },
            { ...plate, depth: 1.69 }), () => { const r = read().reactions[type]; return [r.count, r.selected, r.enabled]; });
            hoverTip(kit, reaction, tip);
            moving.push({ place: peekMover(reaction, viewport, peek, feed, () => !actions.react || !read().reactions[type].enabled), i, dx: reactX(k), dy: reactY });
          });
        });
        if (!motion) return;
        motion.arrows = [chevron('v2-activity-up', x - (TARGET_MIN + TARGET_GAP) / 2, view.arrowsY, 'up', false, () => motion.move(-1)), chevron('v2-activity-down', x + (TARGET_MIN + TARGET_GAP) / 2, view.arrowsY, 'down', false, () => motion.move(1))];
        motion.paint();
      }
    }
    function phoneHome() {
      const { x, w } = L.centre;
      // Both builds use document coordinates and the same vertical scroll owner.
      if (communityOnly) {
        pagePanel = parentPage.owner;
        BAND_TOP = parentPage.top;
        dy = BAND_TOP - 198;
        const friends = ui.community === 'friends', source = friends ? snapshot.friends : snapshot.activity;
        const count = source.status === 'ready' ? source.items.length : 0;
        const pitch = friends ? 122 : activityEntry(Infinity).h + 8;
        BAND_H = count ? 118 + count * pitch + INNER : 480;
        community(x, w);
      } else {
        pagePanel = part(kit, 'v2-workouts', x, bandMid(), w, page.h);
        BAND_H = (snapshot.feed.status === 'ready' || snapshot.offline) && snapshot.rows.some(r => r.cards.length)
          ? Math.min(page.h, w + 200 + (TARGET_MIN + TARGET_GAP) / 2) : 440;
        workouts(w);
        BAND_TOP += BAND_H + TARGET_GAP;
        BAND_H = 660;
        stats(x, w);
        BAND_TOP += BAND_H + TARGET_GAP;
      }

      const moving = [];
      for (const it of kit.items) {
        if (before.has(it) || it.keep || it === pagePanel || scrollParts.has(it)) continue;
        const guard = pageGuards.get(it);
        const disabled = it.disabled;
        moving.push({ place: kitMovingPart(ctx, it, page, scrollParts), x: it.x, y: it.y, guard, disabled });
      }
      function placeRows(value, busy) {
        for (const row of moving) row.place(row.x, row.y - value, busy || (row.guard ? row.guard() : row.disabled));
      }
      if (communityOnly) {
        phoneSection = { height: BAND_H, placeRows };
        return;
      }
      let section;
      const limit = () => Math.max(0, BAND_TOP + section.height - pageBottom);
      const motion = scrollMotion(ui.homeOffset, limit, value => { ui.homeOffset = value; }, (value, busy) => {
        pageOffset = value; pageBusy = busy;
        placeRows(value, busy);
        section.placeRows(value, busy);
        repaintStrip?.();
      }, { axis: 'y', viewports: [page], pixelsPerUnit: 1, owner: pagePanel });
      phonePage = { owner: pagePanel, top: BAND_TOP, attach(next) {
        section = next;
        motion.reset(ui.homeOffset); // Clamp only when the new feed is shorter.
      } };
    }
    let lastHoverAt = null;
    // Structural comparison uses only layout/content identities, never image serialization.
    function structure(s) {
      return [m.id, isPortrait(), L.width, L.height, L.centre.top, L.centre.bottom, L.centre.w, ui.panel, s.feed.status, s.offline?.kind, Boolean(s.offline?.retrying),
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
      if (statsPanel?.show >= .9 && now >= nextTwinkle && goalMet(snapshot.progress.completedDays, snapshot.progress.goalDays)) {
        nextTwinkle = now + 80; statsPanel.redraw();
      }
      playlistCard?.tick(lastHoverAt === null ? 0 : (now - lastHoverAt) / 1000);
      lastHoverAt = now;
    };
    function remove() {
      if (dead) return; dead = true;
      menu.app.off('update', tick);
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      motions.clear(); scrollParts.clear(); hoverCards.clear(); bindings.length = 0;
    }
    try {
      const slots = narrow ? null : L.columns([360, m.id === 'vr' ? 760 : Math.max(760, L.width - 2 * L.inset - 2 * L.columnGutter - 720), 360]);
      if (phone) phoneHome();
      else if (communityOnly) {
        const slot = slots ? slots[2] : L.centre;
        community(slot.x, slot.w);
      } else if (!slots) {
        panelSwitcher(ctx, { id: 'v2', selected: ui.panel,
          tabs: [{ key: 'stats', label: 'Progress' }, { key: 'workouts', label: 'Workouts' }, { key: 'community', label: 'Community' }],
          onSelect: tab => { if (!dead && !removed && ui.panel !== tab) { ui.panel = tab; invoke(actions.selectPanel, tab); refresh(); } } });
        if (ui.panel === 'stats') stats(L.centre.x, L.centre.w);
        else if (ui.panel !== 'community') workouts(L.centre.w);
      } else {
        stats(slots[0].x, slots[0].w); workouts(slots[1].w);
      }
      if (hoverCards.size) playlistCard = createPlaylistHover({ kit, menu, hoverCards });
      // hoverTip's keep:true singleton is kit-owned, shared with persistent bars.
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      menu.app.on('update', tick);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned, phonePage, phoneSection, get model() { return snapshot; },
      matches(next) {
        const nextShape = structure(next), live = kit.layout;
        return Boolean(kit.metrics.phonePortrait) === phone && kit.metrics.id === m.id && live.width === L.width && live.height === L.height && live.centre.top === L.centre.top && live.centre.bottom === L.centre.bottom && live.centre.w === L.centre.w
          && (workoutWidth == null || titleSize === compactHomeTitle(live, workoutWidth, menu.xr.active))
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
      remove };
  }
  // Some hosts supply today's daily separately from the archive.
  function withToday(next) {
    if (next.offline) {
      const { offline } = next;
      const archive = next.rows.filter(row => row.id !== 'daily');
      if (offline.kind === 'downloads' && offline.items.length) return { ...next,
        rows: [{ id: 'recent', label: 'Recent downloads', cards: offline.items }, ...archive], feed: { status: 'ready' } };
      return { ...next, offline: { kind: 'unavailable', retrying: offline.retrying }, rows: archive,
        feed: { status: 'error', title: 'You’re offline', detail: 'No downloads yet. Check your connection.' } };
    }
    // Daily failed; the host is still checking local workouts.
    if (next.feed.status === 'empty' || (next.feed.status === 'error' && !next.feed.retryable)) return { ...next, feed: { status: 'loading' } };
    const { today, rows } = next;
    if (!today || rows.some(row => row.cards.some(card => card.id === today.id))) return next;
    const [first, ...rest] = rows;
    return { ...next, rows: [{ ...(first ?? { id: today.id }), cards: [today, ...(first?.cards ?? [])] }, ...rest] };
  }
  install(withToday(model));
  return {
    get parts() { return social ? current.parts.concat(social.parts) : current.parts; },
    reveal(options) { if (!removed) { kit.reveal(this.parts, options); revealed = true; revealOptions = options; } },
    update(input) {
      if (removed) return;
      const next = withToday(input);
      if (!current.matches(next)) install(next);
      else { current.update(next); social?.update(next); }
    },
    remove() { if (!removed) { removed = true; current.remove(); social?.remove(); } },
  };
}
