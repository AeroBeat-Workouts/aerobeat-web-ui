// @ts-check
// Playlist Complete. Two panels: the grade panel on the left (angled toward the
// athlete in VR) and the song + modifier list facing the athlete. The host owns
// every fact (scores, grades, Fever share, hazards, modifiers); this file only
// lays them out and animates the ring.
import { part, T, fitText, rr, palette, disableTarget, movingPart, scrollMotion,
  attachScrollTicker, homeV2Chevron, hoverTip, coverRect, FONT, PANEL_FRAME_OUTSET } from '../../menu-kit/index.js';
import { thresholds, workoutGrade } from './workout-grade.js';
import { drawFeverArc, pulse, rainbow } from './workout-pulse.js';

const scoreFormat = new Intl.NumberFormat('en-US');
const fmt = n => scoreFormat.format(Math.round(n));
const percent = v => `${(Math.floor(v * 10 + 1e-9) / 10).toFixed(1)}%`;
const clock = s => { const t = Math.max(0, Math.round(s)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
const times = x => `×${Number(x.toFixed(2))}`;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const known = n => Number.isFinite(n);
export const FEVER_TIP = 'You kept the fever going for at least half the playlist!';
export const CONFETTI_SECONDS = 4.2;
// The Fever pulse repeats every half second. Its tail is at rest, so those ticks share a frame.
const PULSE_TICKS = 15, PULSE_REST = 9;
const pulseFrame = seconds => Math.min(PULSE_REST, Math.floor(seconds * 30 + 1e-6) % PULSE_TICKS);
const artwork = song => song.cover?.coverTexture ?? song.cover ?? null;
const words = ({ cover, ...song }) => JSON.stringify(song);
const clamp = n => Math.max(0, Math.min(1, n));

/** Ring position in letter bands: each band fills one full revolution, so A and A+ stay visible. */
export function turn(accuracy) {
  const a = Math.max(0, Math.min(100, accuracy));
  const i = Math.min(5, thresholds.findLastIndex(min => a >= min));
  return i + (a - thresholds[i]) / (thresholds[i + 1] - thresholds[i]);
}
function fromTurn(position) {
  const i = Math.min(5, Math.floor(position));
  return thresholds[i] + (position - i) * (thresholds[i + 1] - thresholds[i]);
}
// Each song adds its share of the playlist average. Spend equal time per
// revolution even for narrow grades, plus enough time to read each new row.
function sequence(songs) {
  let sum = 0, score = 0, time = 0;
  return songs.map(song => {
    const from = turn(sum / songs.length), start = time, points = score;
    sum += song.accuracy;
    score += song.score;
    const to = turn(sum / songs.length);
    time += .52 + .62 * (to - from);
    return { start, end: time, from, to, points, score: song.score };
  });
}

export function drawPlaylistAward(g, W, ring, position, fever, seconds, grade) {
  if (position != null) drawRing(g, W / 2, ring / 2, ring, position, fever, seconds);
  const size = ring * (grade.length > 1 ? .32 : .42) * (fever ? 1 + .05 * pulse(seconds) : 1);
  T(g, grade, W / 2, ring / 2 + size * .36, { size, align: 'center',
    color: fever ? rainbow(g, W / 2 - size * .4, ring / 2, size * .8) : palette.highlight });
}

function drawRing(g, cx, cy, size, position, fever, seconds) {
  const lap = Math.min(5, Math.floor(position)), fill = position >= 6 ? 1 : position - lap;
  const radius = size * (.42 + (fever ? .012 * pulse(seconds) : 0)), width = size * .065, start = -Math.PI / 2;
  g.save();
  g.lineWidth = width;
  g.beginPath(); g.arc(cx, cy, radius, 0, 2 * Math.PI); g.strokeStyle = palette.progressTrack; g.stroke();
  if (fever) drawFeverArc(g, { cx, cy, radius, width, start: 0, end: 1, seconds });
  else if (fill > 0) {
    g.lineCap = 'round';
    g.beginPath(); g.arc(cx, cy, radius, start, start + 2 * Math.PI * fill);
    g.strokeStyle = palette.highlight; g.stroke();
  }
  g.restore();
}

function smallRing(g, cx, cy, size, song, m) {
  const position = turn(song.accuracy), lap = Math.min(5, Math.floor(position));
  const fill = song.grade === 'S' || position >= 6 ? 1 : position - lap;
  const radius = size / 2 - size * .07, width = size * .1, start = -Math.PI / 2;
  g.save(); g.lineWidth = width; g.lineCap = 'round';
  g.beginPath(); g.arc(cx, cy, radius, 0, 2 * Math.PI); g.strokeStyle = palette.progressTrack; g.stroke();
  if (fill > 0) {
    g.beginPath(); g.arc(cx, cy, radius, start, start + 2 * Math.PI * fill);
    g.strokeStyle = song.keptFever ? rainbow(g, cx - radius, cy, 2 * radius) : palette.highlight; g.stroke();
  }
  g.restore();
  const letter = song.grade ?? workoutGrade(song.accuracy);
  T(g, letter, cx, cy + size * .14, { size: Math.max(m.TEXT_MIN, size * (letter.length > 1 ? .3 : .38)), align: 'center', color: palette.highlight });
}

function strip(g, x, y, W, H, cells, m) {
  rr(g, x, y, W, H, 14); g.fillStyle = palette.rowFill; g.fill();
  const cw = W / cells.length, cap = m.TEXT_MIN, pad = (H - cap * 1.3 - m.BODY * 1.05) / 2;
  cells.forEach(([label, value, warn], i) => {
    const cx = x + (i + .5) * cw;
    if (i) { g.fillStyle = palette.divider; g.fillRect(x + i * cw - 1, y + H * .2, 2, H * .6); }
    fitText(g, label, cx, y + pad + cap, { size: cap, weight: 400, align: 'center', color: palette.mutedText, max: cw - 12 });
    fitText(g, String(value), cx, y + pad + cap * 1.3 + m.BODY * .95, { size: m.BODY, align: 'center', color: warn ? palette.error : palette.text, max: cw - 12 });
  });
}
export const stripHeight = m => m.TEXT_MIN * 1.3 + m.BODY * 1.05 + 1.6 * m.TARGET_GAP;

function homeGlyph(g, cx, cy, u, ink) {
  g.save(); g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = u * .26; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(cx - u, cy - u * .05); g.lineTo(cx, cy - u * .9); g.lineTo(cx + u, cy - u * .05); g.stroke();
  g.beginPath(); g.moveTo(cx - u * .68, cy - u * .1); g.lineTo(cx - u * .68, cy + u * .85); g.lineTo(cx - u * .2, cy + u * .85);
  g.lineTo(cx - u * .2, cy + u * .32); g.lineTo(cx + u * .2, cy + u * .32); g.lineTo(cx + u * .2, cy + u * .85);
  g.lineTo(cx + u * .68, cy + u * .85); g.lineTo(cx + u * .68, cy - u * .1); g.lineTo(cx, cy - u * .72); g.closePath(); g.fill();
  g.restore();
}
function warnGlyph(g, cx, cy, u, ink) {
  g.save(); g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = u * .22; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(cx, cy - u * .85); g.lineTo(cx + u, cy + u * .8); g.lineTo(cx - u, cy + u * .8); g.closePath(); g.stroke();
  g.fillRect(cx - u * .1, cy - u * .3, u * .2, u * .6); g.beginPath(); g.arc(cx, cy + u * .52, u * .12, 0, 2 * Math.PI); g.fill();
  g.restore();
}
function tag(g, text, x, y, size, color, fill, icon) {
  g.save(); g.font = `700 ${size}px ${FONT}`;
  const iconW = icon ? size * 1.1 : 0, w = g.measureText(text).width + iconW + size * 1.1, h = size * 1.5;
  rr(g, x, y - h / 2, w, h, h / 2); g.fillStyle = fill; g.fill(); g.restore();
  if (icon) icon(g, x + size * .55 + iconW / 2 - size * .1, y, size * .42, color);
  T(g, text, x + size * .55 + iconW, y + size * .36, { size, color });
  return w;
}

// Deterministic confetti: every piece is a closed-form function of its age, so a
// rebuilt screen resumes the same burst instead of restarting it.
function confettiPieces() {
  let seed = 7;
  const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const colors = [...Array.from({ length: 7 }, (_, i) => `hsl(${325 - i * 52},98%,69%)`), '#FFD978', '#F6F9FC'];
  const bits = [];
  for (let i = 0; i < 160; i++) {
    const a = -Math.PI / 2 + (rnd() - .5) * Math.PI * .9, sp = 11 + rnd() * 9;
    bits.push({ burst: true, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 3, w: 9 + rnd() * 9, h: 5 + rnd() * 6, r: rnd() * 6.3, vr: (rnd() - .5) * .4, c: colors[i % colors.length] });
  }
  for (let i = 0; i < 90; i++) bits.push({ burst: false, x: rnd(), y: -20 - rnd() * 300, vx: (rnd() - .5) * 2, vy: 1.5 + rnd() * 2, w: 8 + rnd() * 8, h: 5 + rnd() * 5, r: rnd() * 6.3, vr: (rnd() - .5) * .3, c: colors[(i * 5) % colors.length] });
  return bits;
}
const PIECES = confettiPieces(), DRAG = -Math.log(.985), GRAVITY = .32;
function drawConfetti(g, W, H, age, origin, scale) {
  const n = age * 60, decay = (1 - Math.exp(-DRAG * n)) / DRAG;
  g.save(); g.globalAlpha = Math.max(0, Math.min(1, (CONFETTI_SECONDS - age) / .8));
  for (const b of PIECES) {
    const x0 = b.burst ? origin.x : b.x * W, y0 = b.burst ? origin.y : b.y * scale;
    const x = x0 + b.vx * scale * decay;
    const y = y0 + (b.vy - GRAVITY / DRAG) * scale * decay + GRAVITY / DRAG * scale * n;
    if (y > H + 40 || x < -40 || x > W + 40) continue;
    const r = b.r + b.vr * n;
    g.save(); g.translate(x, y); g.rotate(r); g.scale(1, Math.abs(Math.cos(r * 1.7)) * .8 + .2);
    g.fillStyle = b.c; g.fillRect(-b.w * scale / 2, -b.h * scale / 2, b.w * scale, b.h * scale); g.restore();
  }
  g.restore();
}

/**
 * @param {{kit:object,menu?:object}} context
 * @param {{model:import('./results-contracts.js').ResultsModel,actions:import('./results-contracts.js').ResultsActions}} options
 */
export function createPlaylistCompleteScreen({ kit, menu = kit.menu }, { model, actions }) {
  const ctx = { kit, menu };
  const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
  // One clock for the whole screen lifetime so a cover rebuild never replays the ring.
  const steps = sequence(model.workout.songs), SETTLED = steps.at(-1)?.end ?? 0;
  const clock$ = { start: null, seconds: reduced ? SETTLED + CONFETTI_SECONDS : 0 };
  let current, removed = false, shown = false, options, offset = 0;

  function columns(m, L, c) {
    if (m.id !== 'mobile') return L.columns([560, 960]);
    const col = (top, bottom) => ({ ...c, top, bottom, h: bottom - top, y: (top + bottom) / 2 });
    if (m.phonePortrait) {
      const top = L.top + L.inset, split = top + Math.min(660, Math.max(600, L.height * .48));
      return [col(top, split), col(split + m.TARGET_GAP + 2 * PANEL_FRAME_OUTSET, L.bottom - L.inset)];
    }
    const split = Math.round(c.h * .46), gap = m.TARGET_GAP;
    return [col(c.top, c.top + split), col(c.top + split + gap, c.bottom)];
  }

  function build(s) {
    const w = s.workout, m = kit.metrics, L = kit.layout, c = L.centre, gap = m.TARGET_GAP;
    const [left, wide] = columns(m, L, c), single = w.songs.length === 1;
    const before = new Set(kit.items), motions = new Set(), moving = new Set();
    let dead = false, stopTick, confetti = null, settledOnce = false;
    const owned = () => [...kit.items].filter(it => !before.has(it) && !it.keep);
    const blocked = () => s.busy || s.disabled || s.home?.available !== true || s.home?.disabled || !actions.home;

    // ---- Left: grade panel ----
    const P = gap * 1.5, inner = left.w - 2 * P, eyebrow = Math.max(m.TEXT_MIN, m.BODY * .8);
    const headH = P + eyebrow * 1.25 + m.H2 * 1.35 + m.TEXT_MIN * 1.5;
    const hazards = `${w.bombs ?? 0} / ${w.walls ?? 0}`, hit = (w.bombs ?? 0) + (w.walls ?? 0) > 0;
    const facts = [['Time', clock(w.seconds)], ...(single ? [] : [['Best combo', fmt(w.maxCombo)]]),
      ...(known(w.calories) ? [['Est. kcal', fmt(w.calories)]] : []), ['Bombs / walls hit', hazards, hit]];
    const factRows = facts.length > 2 ? 2 : 1, cellH = stripHeight(m);
    const factsH = factRows * cellH + (factRows - 1) * gap * .5;
    const pointsH = m.H1 * 1.6;
    const ring = Math.max(120, Math.min(inner, left.h - headH - pointsH - factsH - 2 * gap - P));
    const leftPanel = part(kit, 'results-grade-panel', left.x, left.y, left.w, left.h, (g, W) => {
      T(g, w.complete === true ? 'PLAYLIST COMPLETE' : 'PARTIAL PLAYLIST', W / 2, P + eyebrow, { size: eyebrow, align: 'center', color: palette.highlight, max: inner });
      fitText(g, w.name, W / 2, P + eyebrow * 1.25 + m.H2 * 1.05, { size: m.H2, align: 'center', color: palette.text, max: inner });
      T(g, plural(w.songs.length, 'song'), W / 2, P + eyebrow * 1.25 + m.H2 * 1.35 + m.TEXT_MIN * 1.05,
        { size: m.TEXT_MIN, weight: 400, align: 'center', color: palette.mutedText, max: inner });
    }, undefined, { v2Centre: true });
    const target = turn(w.accuracy);
    const ringY = left.top + headH + gap + (ring + pointsH) / 2;
    // While the ring climbs, only its sweep and the small numbers change. Fever then
    // takes over the ring and letter together, because both pulse.
    const kept = () => clock$.seconds >= SETTLED && w.feverAward === true;
    const progress = () => {
      const seconds = clock$.seconds, step = steps.find(step => seconds < step.end);
      if (!step) return { position: target, accuracy: w.accuracy, grade: w.grade, score: w.score };
      const t = (seconds - step.start) / (step.end - step.start), position = step.from + (step.to - step.from) * t;
      const accuracy = fromTurn(position);
      return { position, accuracy, grade: workoutGrade(accuracy), score: step.points + step.score * t };
    };
    const ringTop = ringY - (ring + pointsH) / 2, ringMid = ringTop + ring / 2;
    const plate = (name, y, width, height, draw, extra) => {
      const it = kit.add({ kind: 'plate', noMat: true, name, x: left.x, y, w: width, h: height, depth: 1.72, draw, ...extra });
      it.panel = leftPanel; return it;
    };
    const ringPart = plate('results-ring', ringMid, ring, ring, (g, W) => {
      if (kept()) drawPlaylistAward(g, W, ring, target, true, pulseFrame(clock$.seconds) / 30, w.grade);
      else drawRing(g, W / 2, ring / 2, ring, 0, false, 0);
    });
    const sweepPart = plate('results-ring-fill', ringMid, ring, ring, (g, W) => {
      g.beginPath(); g.arc(W / 2, ring / 2, ring * .42, 0, 2 * Math.PI);
      g.lineWidth = ring * .065; g.strokeStyle = palette.highlight; g.stroke();
    }, { sweep: [.42, .0325] });
    const letterH = ring * .5, accuracySize = Math.max(m.TEXT_MIN, ring * .1), accuracyH = accuracySize * 1.5;
    const letterPart = plate('results-grade', ringMid, ring * .7, letterH, (g, W, H) => {
      const { grade } = progress(), size = ring * (grade.length > 1 ? .32 : .42);
      T(g, grade, W / 2, H / 2 + size * .2, { size, align: 'center', color: palette.highlight });
    });
    const accuracyPart = plate('results-accuracy', ringTop + ring * .76 - accuracySize * .35, ring * .6, accuracyH,
      (g, W, H) => T(g, percent(progress().accuracy), W / 2, H / 2 + accuracySize * .35, { size: accuracySize, align: 'center', color: palette.text }));
    const pointsPart = plate('results-points', ringTop + ring + pointsH / 2, ring, pointsH,
      (g, W) => fitText(g, fmt(progress().score), W / 2, pointsH * .72, { size: m.H1 * 1.4, align: 'center', color: palette.text, max: W, score: true }));
    let letter = progress().grade, fevered = false;
    function paintRing() {
      const now = progress();
      if (kept()) {
        if (!fevered) { fevered = true; sweepPart.hidden = letterPart.hidden = true; ringPart.redraw(); }
        else if (!reduced) ringPart.showFrame(pulseFrame(clock$.seconds));
        return;
      }
      sweepPart.nativePlateMat.setParameter('uSweep', now.position >= 6 ? 1 : now.position - Math.min(5, Math.floor(now.position)));
      if (now.grade !== letter) { letter = now.grade; letterPart.redraw(); }
    }
    paintRing();
    const factsPart = kit.add({ kind: 'plate', noMat: true, name: 'results-facts', x: left.x, y: left.bottom - P - factsH / 2 + gap * .5,
      w: inner, h: factsH, depth: 1.72, draw: (g, W) => {
        const perRow = Math.ceil(facts.length / factRows);
        for (let r = 0; r < factRows; r++) strip(g, 0, r * (cellH + gap * .5), W, cellH, facts.slice(r * perRow, (r + 1) * perRow), m);
      } });
    factsPart.panel = leftPanel;

    // ---- Centre: song list, modifiers, Home ----
    const LP = gap * 1.2, listInner = wide.w - 2 * LP, footerH = Math.max(m.TARGET_MIN, m.BODY * 2);
    const rowH = Math.round(m.BODY * 1.3 + m.TEXT_MIN * 2.9 + 2 * gap);
    const statsH = stripHeight(m);
    const tagH = m.TARGET_MIN * 1.2 + gap;
    const songH = m.phonePortrait ? rowH + tagH + 2 * statsH + gap : rowH + statsH + gap * .5;
    const nodes = [];
    w.songs.forEach((song, i) => {
      const cells = [['Hits', fmt(song.hits ?? 0)], ['Misses', fmt(song.misses ?? 0)], ['Best combo', fmt(song.maxCombo ?? 0)],
        ['Bombs', fmt(song.bombs ?? 0), song.bombs > 0], ['Walls', fmt(song.walls ?? 0), song.walls > 0],
        ['Fever', known(song.feverShare) ? `${Math.round(100 * song.feverShare)}%` : '—']];
      nodes.push({ key: `results-song-${i}`, h: songH, draw: (g, W, H) => songRow(g, W, H, s.workout.songs[i], cells) });
    });
    const mods = Array.isArray(w.modifiers) ? w.modifiers : [];
    if (mods.length) {
      const modH = Math.max(m.TARGET_MIN, m.BODY * 1.3 + m.TEXT_MIN * 1.4 + gap * 1.2);
      nodes.push({ key: 'results-mods-title', h: m.H3 * 1.3 + gap, draw: g => T(g, 'Modifiers that affected your score', 4, m.H3 * 1.05 + gap * .5,
        { size: m.H3, color: palette.text, max: listInner }) });
      mods.forEach((mod, i) => nodes.push({ key: `results-mod-${i}`, h: modH, draw: (g, W, H) => modRow(g, W, H, mod.name, mod.note, mod.multiplier, false) }));
      const product = w.multiplier ?? mods.reduce((t, mod) => t * mod.multiplier, 1);
      nodes.push({ key: 'results-mods-total', h: modH, draw: (g, W, H) => modRow(g, W, H, 'Total multiplier', 'Already included in the points above', product, true) });
    }
    let total = 0;
    const tops = nodes.map((node, i) => { if (i) total += gap * .6; const at = total; total += node.h; return at; });
    const room = (m.phonePortrait ? wide.h : c.h) - 2 * LP - footerH - gap;
    const scroll = !m.phonePortrait && total > room + .5;
    const viewH = m.phonePortrait ? room : Math.max(1, Math.min(total, room));
    const panelH = 2 * LP + viewH + gap + footerH;
    const panelTop = wide.top, panelY = panelTop + panelH / 2;
    const railW = scroll ? m.TARGET_MIN : 0;
    const view = { x: wide.x - listInner / 2, y: panelTop + LP, w: listInner - (scroll ? railW + gap * .5 : 0), h: viewH };
    // The list faces the athlete; only the grade panel angles in from the side.
    const listPanel = part(kit, 'results-list-panel', wide.x, panelY, wide.w, panelH, undefined, undefined, { v2Centre: true, frontFacing: true });
    const rows = nodes.map((node, i) => {
      const it = kit.add({ kind: 'plate', noMat: true, name: node.key, x: view.x + view.w / 2, y: view.y + tops[i] + node.h / 2,
        w: view.w, h: node.h, depth: 1.72, draw: node.draw });
      it.panel = listPanel; it.scrollViewports = [view];
      return { it, i, move: movingPart(ctx, it, view, moving) };
    });
    const limit = Math.max(0, total - viewH), stops = [0];
    for (let at = Math.max(m.TARGET_MIN, viewH - gap); at < limit; at += Math.max(m.TARGET_MIN, viewH - gap)) stops.push(at);
    if (limit > 0) stops.push(limit);
    let position = 0, rail;
    const motion = scrollMotion(menu, Math.min(offset, stops.length - 1), stops.length - 1, value => { offset = value; }, (value, busy) => {
      const at = Math.floor(value);
      position = value >= stops.length - 1 ? stops[stops.length - 1] : stops[at] + (stops[at + 1] - stops[at]) * (value - at);
      for (const row of rows) row.move(row.it.x, view.y + tops[row.i] + row.it.h / 2 - position, busy);
      rail?.redraw();
    }, motions, listPanel, { axis: 'y', viewports: [view], stops, owner: listPanel, depth: 1.72 });
    if (scroll) {
      const rx = view.x + view.w + gap * .5 + railW / 2;
      motion.arrows = ['up', 'down'].map((dir, i) => {
        const arrow = homeV2Chevron(ctx, `results-${dir}`, rx, i ? view.y + viewH - m.TARGET_MIN / 2 : view.y + m.TARGET_MIN / 2, dir, false,
          () => { if (!dead && !removed) motion.move(i ? 1 : -1); });
        arrow.panel = listPanel; return arrow;
      });
      const trackH = Math.max(1, viewH - 2 * m.TARGET_MIN - gap);
      rail = kit.add({ kind: 'plate', noMat: true, name: 'results-rail', x: rx, y: view.y + viewH / 2, w: railW, h: trackH, depth: 1.72,
        draw: (g, W, H) => {
          const bar = Math.max(6, W * .14), thumb = Math.max(H * .18, H * viewH / total);
          rr(g, (W - bar) / 2, 0, bar, H, bar / 2); g.fillStyle = palette.progressTrack; g.fill();
          rr(g, (W - bar) / 2, (H - thumb) * (limit ? position / limit : 0), bar, thumb, bar / 2); g.fillStyle = palette.highlight; g.fill();
        } });
      rail.panel = listPanel;
    }
    const buttonW = m.phonePortrait ? listInner : (listInner - gap) / 2, buttonY = panelTop + LP + viewH + gap + footerH / 2;
    const label = s.home?.label ?? 'Home';
    const home = kit.add({ kind: 'plate', noMat: true, name: 'results-home', label, x: m.phonePortrait ? wide.x : wide.x + (buttonW + gap) / 2, y: buttonY,
      w: buttonW, h: footerH, depth: 1.7, draw: (g, W, H, item) => {
        rr(g, 0, 0, W, H, 18); g.fillStyle = item.disabled ? palette.rowFill : palette.cta; g.fill();
        const color = item.disabled ? palette.mutedText : palette.ctaText;
        homeGlyph(g, 24 + m.BODY * .6, H / 2, m.BODY * .5, color);
        T(g, label, W / 2, H / 2 + m.BODY * .36, { size: m.BODY, align: 'center', color, max: W - 4 * m.BODY });
      }, onSelect: (p, input) => {
        if (dead || removed || !p.alive || p.removing || p.hidden || p.disabled || blocked()) return;
        actions.home?.(p, input);
      } });
    home.panel = listPanel;
    disableTarget(menu, home, Boolean(blocked()));

    function songRow(g, W, H, song, cells) {
      rr(g, 0, 0, W, H, 16); g.fillStyle = palette.rowFill; g.fill();
      if (song.keptFever) { g.save(); g.strokeStyle = rainbow(g, 0, 0, W); g.lineWidth = 4; rr(g, 2, 2, W - 4, H - 4, 15); g.stroke(); g.restore(); }
      const pad = gap * .8, cs = rowH - 2 * pad;
      coverRect(g, song.cover ?? null, pad, pad, cs, cs, 12);
      const badge = Math.min(rowH * .62, m.TARGET_MIN * 1.2), scoreW = Math.max(m.BODY * 5.2, W * .16);
      const badgeX = W - pad - scoreW - gap - badge / 2, x = pad + cs + gap;
      const max = (m.phonePortrait ? W - pad : badgeX - badge / 2 - gap) - x;
      const top = pad + (cs - (m.BODY * 1.3 + m.TEXT_MIN * 2.9)) / 2;
      fitText(g, song.title, x, top + m.BODY, { size: m.BODY, color: palette.text, max });
      const sub = [song.artist, known(song.seconds) ? clock(song.seconds) : null].filter(Boolean).join(' · ');
      if (sub) T(g, sub, x, top + m.BODY * 1.3 + m.TEXT_MIN * 1.05, { size: m.TEXT_MIN, weight: 400, color: palette.mutedText, max });
      if (m.phonePortrait) {
        const cy = rowH + tagH / 2, statsTop = rowH + tagH;
        smallRing(g, pad + badge / 2, cy, badge, song, m);
        fitText(g, fmt(song.score), W - pad, cy, { size: m.BODY, align: 'right', color: palette.text, max: scoreW });
        T(g, percent(song.accuracy), W - pad, cy + m.TEXT_MIN * 1.25, { size: m.TEXT_MIN, align: 'right', color: palette.highlight });
        const labels = [];
        if (song.partial) labels.push(`Partial · ${clock(song.playedSeconds ?? 0)} of ${clock(song.seconds ?? 0)}`);
        const hazards = [song.bombs > 0 && plural(song.bombs, 'bomb'), song.walls > 0 && plural(song.walls, 'wall')].filter(Boolean);
        if (hazards.length) labels.push(`Hit ${hazards.join(', ')}`);
        labels.forEach((text, i) => fitText(g, text, pad + badge + gap, cy + (i - (labels.length - 1) / 2) * m.BODY + 8,
          { size: m.TEXT_MIN, color: text.startsWith('Hit') ? palette.error : palette.text, max: W - 2 * pad - badge - scoreW - 2 * gap }));
        strip(g, pad, statsTop, W - 2 * pad, statsH, cells.slice(0, 3), m);
        strip(g, pad, statsTop + statsH + gap * .5, W - 2 * pad, statsH, cells.slice(3), m);
        return;
      }
      let tx = x;
      const ty = top + m.BODY * 1.3 + m.TEXT_MIN * 2.2, small = m.TEXT_MIN;
      if (song.partial) tx += tag(g, `Partial · ${clock(song.playedSeconds ?? 0)} of ${clock(song.seconds ?? 0)}`, tx, ty, small, palette.text, palette.selectedFill) + gap * .5;
      const hits = [song.bombs > 0 && plural(song.bombs, 'bomb'), song.walls > 0 && plural(song.walls, 'wall')].filter(Boolean).join(', ');
      if (hits) tag(g, `Hit ${hits}`, tx, ty, small, palette.error, 'rgba(255,155,145,0.16)', warnGlyph);
      smallRing(g, badgeX, rowH / 2, badge, song, m);
      fitText(g, fmt(song.score), W - pad, rowH / 2 - m.BODY * .05, { size: m.BODY, align: 'right', color: palette.text, max: scoreW, score: true });
      T(g, percent(song.accuracy), W - pad, rowH / 2 + m.TEXT_MIN * 1.25, { size: m.TEXT_MIN, align: 'right', color: palette.highlight, max: scoreW });
      strip(g, pad, rowH, W - 2 * pad, statsH, cells, m);
    }
    function modRow(g, W, H, name, note, x, totalRow) {
      rr(g, 0, 0, W, H, 14); g.fillStyle = totalRow ? palette.selectedFill : palette.rowFill; g.fill();
      const pad = gap * .8, top = (H - m.BODY * 1.3 - m.TEXT_MIN * 1.4) / 2;
      fitText(g, name, pad, top + m.BODY, { size: m.BODY, color: palette.text, max: W * .7 });
      T(g, note, pad, top + m.BODY * 1.3 + m.TEXT_MIN * 1.05, { size: m.TEXT_MIN, weight: 400, color: palette.mutedText, max: W * .72 });
      T(g, times(x), W - pad, H / 2 + m.H3 * .36, { size: m.H3, align: 'right', color: x < 1 ? palette.mutedText : palette.highlight });
    }

    // ---- Ring animation, Fever award, confetti ----
    function settled() {
      if (settledOnce) return; settledOnce = true;
      if (w.feverAward !== true) return;
      hoverTip(kit, ringPart, FEVER_TIP, { width: 460 });
      if (!reduced && clock$.seconds < SETTLED + CONFETTI_SECONDS) {
        const top = L.top + L.inset, right = Math.max(left.right, wide.right) + 40, x0 = Math.min(left.left, wide.left) - 40;
        const cw = right - x0, ch = c.bottom - top;
        const origin = { x: left.x - x0, y: ringY - ring / 2 - pointsH / 2 + ring * .1 - top };
        confetti = kit.add({ kind: 'plate', noMat: true, name: 'results-confetti', x: x0 + cw / 2, y: top + ch / 2, w: cw, h: ch,
          depth: 1.6, order: 400, live: true, overlay: true, panel: false, canvasScale: .5,
          draw: (g, W, H) => drawConfetti(g, W, H, clock$.seconds - SETTLED, origin, Math.max(1, cw / 1080)) });
        if (shown) kit.reveal([confetti], { delay: 0, stagger: 0 });
      }
    }
    // Opacity is a material property: never repaint a song texture to fade it.
    function fadeRows() {
      // Phone rows can exceed the viewport. Leave disabled-hit compensation and edge fades to movingPart.
      if (m.phonePortrait) return;
      for (const { it, i } of rows) it.fade = it.baseFade = clamp((clock$.seconds - (steps[i]?.start ?? SETTLED - .2)) / .2);
    }
    fadeRows();
    let previous = -Infinity, numbersDone = clock$.seconds >= SETTLED;
    const animation = { owner: ringPart, tick(now) {
      if (ringPart.show < .99 || listPanel.show < .99 || now - previous < 1000 / 30) return;
      previous = now;
      clock$.start ??= now - clock$.seconds * 1000;
      clock$.seconds = (now - clock$.start) / 1000;
      if (!settledOnce) fadeRows();
      if (!numbersDone) { accuracyPart.redraw(); pointsPart.redraw(); numbersDone = clock$.seconds >= SETTLED; }
      paintRing();
      if (clock$.seconds >= SETTLED) settled();
      if (confetti) {
        if (clock$.seconds >= SETTLED + CONFETTI_SECONDS) { kit.remove(confetti); confetti = null; }
        else confetti.redraw();
      }
      if (clock$.seconds >= SETTLED && !confetti && w.feverAward !== true) motions.delete(animation);
    } };
    if (!reduced) motions.add(animation);
    if (clock$.seconds >= SETTLED) settled();
    motion.reset(Math.min(offset, stops.length - 1));
    stopTick = attachScrollTicker(menu, motions, moving);
    const parts = owned();
    function remove() {
      if (dead) return; dead = true; stopTick?.();
      for (const it of [...parts, ...(confetti ? [confetti] : [])]) { disableTarget(menu, it, true); kit.remove(it); }
      confetti = null; motions.clear(); moving.clear();
    }
    return { get parts() { return confetti ? [...parts, confetti] : parts; }, remove,
      update(next) {
        const shownSongs = s.workout.songs;
        s = next;
        if (disableTarget(menu, home, Boolean(blocked()))) home.redraw();
        // Usually one late cover: leave every other row, and both panels, alone.
        rows.slice(0, shownSongs.length).forEach(({ it }, i) => {
          const was = shownSongs[i], now = s.workout.songs[i];
          if (it.alive && (artwork(was) !== artwork(now) || words(was) !== words(now))) it.redraw();
        });
      } };
  }
  const shape = s => JSON.stringify([s.workout.songs.length, s.workout.modifiers?.length ?? 0, s.workout.name, s.workout.grade,
    s.workout.feverAward, s.home?.label, kit.metrics.id]);
  function install(next) {
    if (removed) return;
    const previous = current;
    current = build(next); model = next; previous?.remove();
    if (shown) kit.reveal(current.parts, { delay: 0, stagger: 0 });
  }
  install(model);
  return {
    get parts() { return current.parts; },
    reveal(opts) { if (!removed) { shown = true; options = opts; kit.reveal(current.parts, opts); } },
    update(next) { if (removed) return; if (shape(next) === shape(model)) { model = next; current.update(next); } else install(next); },
    remove() { if (!removed) { removed = true; current.remove(); } },
  };
}
