// @ts-check
// Native Preview body; the supplied host kit, services and persistent bars outlive it.
import { part, text, fitText, FONT, wrapLines, rr, glyph, coverRect, rowBackground, palette, toggle,
  panelSwitcher, hoverTip, disableTarget, movingPart, scrollMotion,
  homeV2Chevron, strokeWidth, lockBadgeLayout, crownBadge, PANEL_FRAME_OUTSET } from '../../menu-kit/index.js';

const TABS = [{ key: 'modifiers', label: 'Modifiers' }, { key: 'workout', label: 'Settings' }, { key: 'playlist', label: 'Playlist' }];
const HANDS = [{ value: 'off', label: 'Off', tip: 'Two Handed (default)' },
  { value: 'left', label: 'Left', tip: 'Left Handed Mode' }, { value: 'right', label: 'Right', tip: 'Right Handed Mode' }];
const LANES = [{ value: 'off', label: 'Off', tip: 'Only the center lane appears in front of you' },
  { value: '90', label: '90°', tip: 'VR Only: An enhanced workout where notes appear to your sides' },
  { value: '360', label: '360°', tip: 'VR Only: An immersive workout where notes appear around you' }];
const nextLane = c => {
  const at = LANES.findIndex(option => option.value === c.lane);
  return at < 0 ? null : LANES[(at + 1) % LANES.length].value;
};
const laneBlocked = c => {
  const next = nextLane(c);
  return next == null || !c.options?.some(option => option.value === next && option.disabled === false);
};
const RATES = [1, 1.25, 0.75];
const MODIFIER_COPY = {
  'one-handed': { title: 'One-handed' },
  'lane-changes': { title: 'Lane Changes' },
  obstacles: { title: 'Obstacles', tip: 'Adds walls to dodge for an extra bit of workout' },
  'no-bombs': { title: 'No Bombs', tip: 'No bombs to avoid in your workout' },
  'knee-strikes': { title: 'Knee Strikes', tip: 'Reach up to grab the rings, then SMASH your knee on the incoming strike target' },
  'playback-speed': { title: 'Playback Speed', tip: 'Speeds up the song for an extra fast workout' },
};
const modifierTitle = c => MODIFIER_COPY[c.kind]?.title ?? c.label;
const modifierTip = c => c.kind === 'one-handed' ? HANDS.find(hand => hand.value === c.hand)?.tip ?? c.reason ?? ''
  : c.kind === 'lane-changes' ? LANES.find(option => option.value === c.lane)?.tip ?? c.reason ?? ''
    : MODIFIER_COPY[c.kind]?.tip ?? c.reason ?? c.detail ?? c.label;
const DIFFICULTIES = ['Auto', 'Easy', 'Medium', 'Hard', 'Expert', 'Expert+'];
const CHARTS = ['aerobeat', 'beatsaver'];
const chartLabel = value => ({ aerobeat: 'AeroBeat', beatsaver: 'BeatSaver' })[value];
const nextDifficulty = value => value === 'auto' ? 1 : value === 5 ? 'auto' : value + 1;

/**
 * @param {{kit:object,menu?:object}} context Existing native kit/runtime only.
 * @param {{model:import('./preview-contracts.js').PreviewModel,actions:import('./preview-contracts.js').PreviewActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createPreviewScreen({ kit, menu = kit.menu }, { model, actions }) {
  let removed = false, revealed = false, revealOptions, current;
  const ui = { tab: model.initialPanel ?? 'workout', song: null, offsets: {} };
  const measure = document.createElement('canvas').getContext('2d');
  const hasShuffle = s => typeof actions.shuffle === 'function' || s.playlist.shuffled != null;
  function wholeLines(value, width, size, weight = 700) {
    if (value == null || value === '') return [];
    const lines = [];
    for (const line of wrapLines(measure, value, width, { size, weight })) {
      measure.font = `${weight} ${size}px ${FONT}`;
      let chunk = '';
      for (const char of Array.from(line)) {
        if (chunk && measure.measureText(chunk + char).width > width) { lines.push(chunk); chunk = ''; }
        chunk += char;
      }
      if (chunk) lines.push(chunk);
    }
    return lines;
  }
  function titleLayout(value, width, m) {
    let size = m.H2;
    measure.font = `700 ${size}px ${FONT}`;
    while (size > m.TEXT_MIN && measure.measureText(value ?? '').width > width) {
      size = Math.max(m.TEXT_MIN, size - 1); measure.font = `700 ${size}px ${FONT}`;
    }
    const lines = wholeLines(value, width, size);
    return { size, lines, extra: Math.max(0, lines.length - 1) * size * 1.3 };
  }
  function editorHeading(song, width, m) {
    const title = titleLayout(song.title, width, m), first = Math.max(24, title.size * .95);
    const detail = wholeLines(song.unavailableReason ?? song.artist, width, m.TEXT_MIN, 400);
    const detailFirst = Math.max(24 + m.TEXT_MIN + 10, first + title.extra + title.size * .3 + 12 + m.TEXT_MIN * .95);
    const h = detail.length ? detailFirst + (detail.length - 1) * m.TEXT_MIN * 1.3 + m.TEXT_MIN * .3 + 8
      : first + title.extra + title.size * .3 + 8;
    return { ...title, first, detail, detailFirst, h };
  }
  function songLayout(song, width, m) {
    const lines = wholeLines(`${song.overridden ? '• ' : ''}${song.title}`, width - 106, m.TEXT_MIN);
    const extra = Math.max(0, lines.length - 1) * m.TEXT_MIN * 1.3;
    return { lines, extra, h: Math.max(m.TARGET_MIN, m.TEXT_MIN * 3 + 28) + extra };
  }
  function modifierLayout(choice, width, m) {
    const size = m.TEXT_MIN, pitch = size * 1.3, row = Math.max(m.TARGET_MIN, size * 2 + 28);
    const lane = choice.kind === 'lane-changes', hand = choice.kind === 'one-handed' || lane, speed = choice.kind === 'playback-speed';
    // Reserve the native badge even while unlocked: value/state changes must not
    // move or replace compatible targets, and a locked value cannot hit its crown.
    const right = speed || hand ? lockBadgeLayout(width, row, m).left - 12 : width - 20;
    measure.font = `700 ${size}px ${FONT}`;
    const valueLabels = hand ? (lane ? LANES : HANDS).map(option => option.label) : RATES.map(rate => `${rate}×`);
    const valueW = speed || hand ? Math.max(...valueLabels.map(value => measure.measureText(value).width)) : 0;
    const side = (speed || hand) && right - valueW - m.TARGET_GAP - 20 >= m.TARGET_MIN;
    const stacked = (speed || hand) && !side;
    const titleW = speed || hand ? side ? right - valueW - m.TARGET_GAP - 20 : right - 20 : width - 114;
    const titles = wholeLines(modifierTitle(choice), titleW, size), titleH = titles.length * pitch;
    const h = Math.max(row, 40 + titleH + (stacked ? m.TARGET_GAP + pitch : 0));
    const valueTop = side ? (h - pitch) / 2 : h - 20 - pitch;
    return { titles, h, titleTop: (h - titleH - (stacked ? m.TARGET_GAP + pitch : 0)) / 2,
      right, valueTop, controlTop: valueTop + (pitch - m.TARGET_HAND) / 2, controlH: m.TARGET_HAND };
  }
  function scoreLayout(progress, width, m) {
    const cellW = (width - 40 - m.TARGET_GAP) / 2;
    const cells = [progress.last, progress.best].map(cell => {
      if (!cell) return null;
      let size = m.BODY;
      measure.font = `700 ${size}px ${FONT}`;
      while (size > m.TEXT_MIN && measure.measureText(cell.value ?? '').width > cellW) { size--; measure.font = `700 ${size}px ${FONT}`; }
      return { label: wrapLines(measure, cell.label, cellW, { size: m.TEXT_MIN, weight: 700 }),
        detail: cell.detail ? wrapLines(measure, cell.detail, cellW, { size: m.TEXT_MIN, weight: 400 }) : [], size };
    });
    const labelH = Math.max(0, ...cells.map(cell => cell?.label.length ?? 0)) * m.TEXT_MIN * 1.3;
    const hasValue = [progress.last, progress.best].some(cell => cell?.value != null);
    const valueTop = 20 + labelH + (hasValue ? 8 : 0), detailTop = valueTop + (hasValue ? m.BODY * 1.2 : 0) + 6;
    const detailH = Math.max(0, ...cells.map(cell => cell?.detail.length ?? 0)) * m.TEXT_MIN * 1.3;
    return { cells, cellW, valueTop, detailTop, h: Math.max(m.TARGET_MIN, detailTop + detailH + 20) };
  }
  const progressValues = p => p.kind === 'scores' ? ['scores', ...[p.last, p.best].flatMap(cell => [cell?.label, cell?.value, cell?.detail])]
    : [p.kind, p.label, p.detail];
  function install(next) {
    const saved = { tab: ui.tab, song: ui.song, offsets: { ...ui.offsets } };
    let candidate;
    try { candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); Object.assign(ui, saved); throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function selectPresentation(patch) {
    const saved = { tab: ui.tab, song: ui.song };
    Object.assign(ui, patch);
    try { install(current.snapshot()); } catch (error) { Object.assign(ui, saved); throw error; }
  }
  function buildBody(initial) {
    let view = initial, dead = false;
    const before = new Set(kit.items), owned = [], bindings = [], motions = new Set(), moving = new Set();
    const ctx = { kit, menu }, m = kit.metrics, L = kit.layout;
    const { TEXT_MIN, BODY, H2, TARGET_MIN, TARGET_GAP } = m;
    const narrow = m.id === 'mobile', bottom = L.centre.bottom, rowH = Math.max(TARGET_MIN, TEXT_MIN * 2 + 28);
    let top = L.centre.top, height = bottom - top;
    const slots = narrow ? [L.centre] : menu.xr.active
      ? [{ x: 220, w: 420 }, { x: 800, w: 620 }, { x: 1380, w: 420 }]
      : L.columns([420, 620, 420]);
    const workoutInner = (narrow ? slots[0].w : slots[1].w) - 48;
    const songId = view.playlist.songs.some(s => s.id === ui.song) ? ui.song : null;
    const tab = ui.tab;
    const song = () => view.playlist.songs.find(s => s.id === songId);
    function invoke(fn, ...args) { if (!dead && !removed && !view.busy) fn?.(...args); }
    const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
    function bind(it, read, disabled = () => false, state = () => []) {
      bindings.push({ it, read, disabled, state, moving: false, previous: read(), previousState: state() });
      const values = state(); if (values.length) it.set(values[0]);
      disableTarget(menu, it, disabled()); return it;
    }
    function plate(name, x, y, w, h, draw, onSelect, read = () => [], disabled = () => false, state = () => []) {
      return bind(part(kit, name, x, y, w, h, draw, onSelect, { kind: 'plate', noMat: true, depth: 1.7 }), read, disabled, state);
    }
    function copy(g, title, detail, W, H) {
      text(g, title, 20, detail ? H / 2 - 3 : H / 2 + TEXT_MIN * .36, { size: TEXT_MIN, max: W - 40 });
      if (detail) text(g, detail, 20, H / 2 + TEXT_MIN + 5, { size: TEXT_MIN, weight: 400, color: palette.mutedText, max: W - 40 });
    }
    function panel(name, x, w, title, detail = () => '', read = () => []) {
      return bind(part(kit, name, x, (top + bottom) / 2, w, height, (g, W) => {
        const label = title();
        g.save();
        g.font = `700 ${H2}px ${FONT}`; g.textBaseline = 'alphabetic';
        const titleY = Math.max(48, 24 + g.measureText(label).actualBoundingBoxAscent);
        g.restore();
        text(g, label, 24, titleY, { size: H2, max: W - 48 });
        text(g, detail(), 24, 48 + TEXT_MIN + 10, { size: TEXT_MIN, weight: 400, color: palette.mutedText, max: W - 48 });
      }), read);
    }
    // Composite headings, full titles and structured copy use measured heights;
    // existing uniform rows retain their normal paging stride.
    function list(name, x, w, start, specs, itemH = rowH, ownerName = name) {
      if (!specs.length) return;
      const inner = w - 48, arrowY = bottom - 24 - TARGET_MIN / 2;
      const heights = specs.map(spec => typeof spec === 'function' ? itemH : spec.height);
      let total = 0;
      const tops = heights.map((h, i) => { if (i) total += TARGET_GAP; const at = total; total += h; return at; });
      const allFit = total <= bottom - 24 - start;
      const room = (allFit ? bottom - 24 : arrowY - TARGET_MIN / 2 - TARGET_GAP) - start;
      let visible = 0, whole = 0;
      heights.forEach((h, i) => { if (tops[i] + h <= room) { visible++; whole = tops[i] + h; } });
      const viewport = { x: x - inner / 2, y: start, w: inner, h: Math.max(1, whole || room) };
      const limit = Math.max(0, total - viewport.h), stops = [0];
      heights.forEach((h, i) => {
        // Long informational copy can span windows; native controls remain whole
        // whenever enabled by movingPart's actual viewport/full-target guard.
        for (let at = tops[i]; at < tops[i] + h; at += Math.max(TARGET_MIN, viewport.h - Math.max(TARGET_GAP, H2 * 1.3, BODY * 1.3))) {
          const next = Math.min(limit, at); if (next > stops[stops.length - 1]) stops.push(next);
        }
      });
      if (limit > stops[stops.length - 1]) stops.push(limit);
      const entries = specs.map((spec, i) => {
        const y = start + tops[i] + heights[i] / 2;
        const group = (typeof spec === 'function' ? spec : spec.make)(x, y, inner, heights[i], viewport);
        return group.map(it => {
          it.scrollViewports = [viewport];
          const binding = bindings.find(b => b.it === it); if (binding) binding.moving = true;
          return { it, binding, dx: it.x - x, dy: it.y - y, move: movingPart(ctx, it, viewport, moving) };
        });
      });
      entries.forEach((group, i) => {
        if (heights[i] <= viewport.h && group.every(entry => entry.dy === 0)) return;
        for (const { it, dy } of group) if (it.target && it.h <= viewport.h) {
          stops.push(Math.max(0, Math.min(limit, tops[i] + heights[i] / 2 + dy - viewport.h / 2)));
        }
      });
      stops.splice(0, stops.length, ...[...new Set(stops)].sort((a, b) => a - b));
      const motion = scrollMotion(menu, ui.offsets[name] ?? 0, stops.length - 1, n => { ui.offsets[name] = n; }, (value, busy) => {
        const at = Math.floor(value), offset = at >= stops.length - 1 ? stops[stops.length - 1] : stops[at] + (stops[at + 1] - stops[at]) * (value - at);
        entries.forEach((group, i) => group.forEach(({ it, binding, dx, dy, move }) => {
          move(x + dx, start + tops[i] + heights[i] / 2 + dy - offset, busy);
          if (binding?.disabled()) disableTarget(menu, it, true);
        }));
      }, motions, undefined, { axis: 'y', viewports: [viewport], stops,
        owner: [...kit.items].find(p => !before.has(p) && p.name === ownerName), depth: 1.7 });
      const step = specs.every(spec => typeof spec === 'function') ? Math.max(1, visible) : 1;
      if (!allFit) motion.arrows = [homeV2Chevron(ctx, `${name}-up`, x - (TARGET_MIN + TARGET_GAP) / 2, arrowY, 'up', true, () => motion.move(-step)),
        homeV2Chevron(ctx, `${name}-down`, x + (TARGET_MIN + TARGET_GAP) / 2, arrowY, 'down', false, () => motion.move(step))];
      motion.reset(ui.offsets[name] ?? 0);
    }
    function setting(name, read, action, charts = false) {
      return (x, y, w, h) => {
        const locked = () => charts && (read().difficulty === 'auto' || read().chartsLocked);
        const blocked = () => charts && (locked() || !CHARTS.includes(read().charts));
        const values = () => charts ? [read().charts, locked(), view.busy] : [read().difficulty, view.busy];
        const it = plate(name, x, y, w, h, (g, W, H) => {
          rowBackground(g, W, H);
          const settings = read();
          const labelY = H / 2 + TEXT_MIN * .36;
          text(g, charts ? 'Charts' : 'Difficulty', 20, labelY, { size: TEXT_MIN, max: W / 2 - 24 });
          const value = charts ? chartLabel(settings.charts) ?? '—' : DIFFICULTIES[settings.difficulty === 'auto' ? 0 : settings.difficulty];
          text(g, value, W - 20, labelY, { size: TEXT_MIN, align: 'right', max: W / 2 - 24 });
          if (!charts) for (let k = 0; k < 5; k++) {
            g.beginPath(); g.arc(W / 2 + (k - 2) * 26, H - 21, 9, 0, Math.PI * 2);
            g.strokeStyle = palette.disabled; g.lineWidth = strokeWidth(2, m); g.stroke();
            if (settings.difficulty !== 'auto' && k < settings.difficulty) { g.fillStyle = palette.highlight; g.fill(); }
          }
        }, (p, input) => {
          if (p.disabled || locked()) return;
          invoke(action, charts ? CHARTS[(CHARTS.indexOf(read().charts) + 1) % CHARTS.length] : nextDifficulty(read().difficulty), p, input);
        }, values, () => view.busy || !action || blocked());
        if (charts) hoverTip(kit, it, () => locked() ? 'Auto difficulty uses AeroBeat charts' : 'Choose charts', { width: 460 });
        return [it];
      };
    }
    function simple(name, title, detail, action, read, disabled = () => false, state = () => []) {
      return (x, y, w, h) => [plate(name, x, y, w, h, (g, W, H) => { rowBackground(g, W, H); copy(g, title(), detail(), W, H); },
        action ? (p, input) => { if (!p.disabled) invoke(action, p, input); } : undefined, read, disabled, state)];
    }
    function modifiers(x, w) {
      panel('preview-modifiers', x, w, () => 'Modifiers');
      list('preview-modifiers', x, w, top + 98, view.modifiers.map((_, i) => {
        const read = () => view.modifiers[i], layout = modifierLayout(read(), w - 48, m);
        const unavailable = (hoverTarget = false) => {
          const c = read();
          if (c.kind === 'lane-changes') return view.busy || !c.id || typeof actions.setLane !== 'function'
            || (!hoverTarget && (c.disabled || laneBlocked(c)));
          return view.busy || c.disabled || !c.id || (c.kind === 'one-handed'
            ? !HANDS.some(hand => hand.value === c.hand) || typeof actions.setOneHanded !== 'function'
            : c.kind === 'playback-speed' ? !RATES.includes(c.rate) || typeof actions.setPlaybackRate !== 'function'
              : typeof actions.selectModifier !== 'function');
        };
        const values = () => { const c = read(); return [c.kind, modifierTitle(c),
          c.kind === 'one-handed' ? c.hand : c.kind === 'lane-changes' ? c.lane : c.kind === 'playback-speed' ? c.rate : c.selected,
          c.kind === 'lane-changes' ? c.locked : null,
          ...(c.kind === 'lane-changes' ? LANES.map(option => c.options?.find(supplied => supplied.value === option.value)?.disabled) : [])]; };
        const make = (x, y, W, H, viewport) => {
          const split = H > viewport.h;
          let target;
          const select = (p, input) => {
            const c = read();
            if (dead || removed || p !== target || !current?.parts.includes(p) || !p.alive || p.removing || p.hidden || p.disabled
              || p.show < .99 || p.want !== 1 || !p.target || p.target.disabled || (c.locked && c.kind !== 'lane-changes') || unavailable()
              || p.x - p.w / 2 < viewport.x - .01 || p.x + p.w / 2 > viewport.x + viewport.w + .01
              || p.y - p.h / 2 < viewport.y - .01 || p.y + p.h / 2 > viewport.y + viewport.h + .01) return;
            if (c.kind === 'one-handed') {
              const at = HANDS.findIndex(hand => hand.value === c.hand);
              if (at >= 0) invoke(actions.setOneHanded, c.id, HANDS[(at + 1) % HANDS.length].value, p, input);
            } else if (c.kind === 'lane-changes') {
              invoke(actions.setLane, c.id, nextLane(c), p, input);
            } else if (c.kind === 'playback-speed') {
              const at = RATES.indexOf(c.rate);
              if (at >= 0) invoke(actions.setPlaybackRate, c.id, RATES[(at + 1) % RATES.length], p, input);
            } else invoke(actions.selectModifier, c.id, p, input);
          };
          // Lane options, not the decorative crown, authorize the next intent.
          // Keep native locked false so an enabled 360→Off never opens Premium.
          const state = () => {
            const c = read(), lane = c.kind === 'lane-changes', blocked = c.disabled || (lane && laneBlocked(c));
            return [{ locked: !split && !lane && c.locked, greyed: blocked, baseFade: blocked ? .5 : 1,
              selectionDisabled: lane && (blocked || unavailable()) }];
          };
          const it = plate(`preview-mod-${read().id}${split ? '-copy' : ''}`, x, y, W, H, (g, W, H) => {
            rowBackground(g, W, H); const c = read(), copy = modifierLayout(c, W, m), pitch = TEXT_MIN * 1.3;
            copy.titles.forEach((line, j) => text(g, line, 20, copy.titleTop + TEXT_MIN * (.95 + j * 1.3), { size: TEXT_MIN }));
            if (c.kind === 'one-handed' || c.kind === 'lane-changes') {
              const lane = c.kind === 'lane-changes';
              const option = (lane ? LANES : HANDS).find(option => option.value === (lane ? c.lane : c.hand));
              text(g, option?.label ?? '—', copy.right, copy.valueTop + TEXT_MIN * .95,
                { size: TEXT_MIN, align: 'right', color: palette.text });
              if (lane && c.locked) {
                const { cx, cy, r } = lockBadgeLayout(W, H, m);
                crownBadge(g, cx, cy, r);
              }
            } else if (c.kind === 'playback-speed') {
              if (RATES.includes(c.rate)) text(g, `${c.rate}×`, copy.right, copy.valueTop + TEXT_MIN * .95,
                { size: TEXT_MIN, align: 'right', color: palette.text });
            } else if (!c.locked) toggle(g, W - 74, (H - 30) / 2, c.selected);
          }, split ? undefined : select, values, () => unavailable(true), state);
          if (!split) target = it;
          else {
            const hit = Math.max(TARGET_MIN, m.TARGET_HAND), control = modifierLayout(read(), W, m);
            const dy = read().kind === 'one-handed' || read().kind === 'lane-changes' ? -H / 2 + control.controlTop + control.controlH / 2 : 0;
            target = plate(`preview-mod-${read().id}`, x, y + dy, W, hit, () => {}, select, () => [], () => unavailable(true),
              () => [{ ...state()[0], locked: read().kind !== 'lane-changes' && read().locked }]);
          }
          hoverTip(kit, target, () => modifierTip(read())); return split ? [it, target] : [it];
        };
        return layout.h === rowH ? make : { height: layout.h, make };
      }));
    }
    function workout(x, w) {
      panel('preview-workout', x, w, () => 'Settings', () => view.message ?? '', () => [view.message]);
      const modes = (x, y, W, H) => {
        const controlY = y - H / 2 + rowH / 2;
        const parts = view.modes.map((_, i) => {
          const read = () => view.modes[i], width = (W - TARGET_GAP * (view.modes.length - 1)) / view.modes.length;
          const it = plate(`preview-mode-${read().id}`, x - W / 2 + width / 2 + i * (width + TARGET_GAP), controlY, width, rowH, (g, W, H) => {
            const c = read(); rr(g, 0, 0, W, H, H / 2); g.fillStyle = c.selected ? palette.text : palette.rowFill; g.fill();
            const right = c.locked ? lockBadgeLayout(W, H, m).left - 12 : W - 12;
            fitText(g, c.label, (12 + right) / 2, H / 2 + BODY * .36, { size: BODY, role: 'mode', align: 'center', color: c.selected ? palette.panelFill : palette.text, max: right - 12 });
          }, (p, input) => { if (!p.disabled) invoke(actions.selectMode, read().id, p, input); },
          () => Object.values(read()), () => view.busy || read().disabled || !actions.selectMode, () => [{ locked: read().locked }]);
          hoverTip(kit, it, () => read().reason ?? read().detail ?? read().label);
          return it;
        });
        return parts;
      };
      const theme = (x, y, W, H) => {
        const it = plate('preview-theme', x, y, W, H, (g, W, H) => {
          rowBackground(g, W, H); const t = view.theme;
          g.save(); if (!t.enabled) g.filter = 'grayscale(1)'; coverRect(g, t.artwork, 16, 12, 88, H - 24, 10); g.restore();
          const toggleX = t.locked ? lockBadgeLayout(W, H, m).left - 12 - 54 : W - 74;
          text(g, 'Use Theme', 120, H / 2 - 3, { size: TEXT_MIN, max: t.locked ? toggleX - 12 - 120 : W - 220 });
          text(g, t.name, 120, H / 2 + TEXT_MIN + 5, { size: TEXT_MIN, weight: 400, max: t.locked ? toggleX - 12 - 120 : W - 140 });
          toggle(g, toggleX, 12, t.enabled, { locked: t.locked });
        }, (p, input) => { if (!p.disabled) invoke(actions.setUseTheme, !view.theme.enabled, p, input); },
        () => Object.values(view.theme), () => view.busy || view.theme.disabled || !actions.setUseTheme, () => [{ locked: view.theme.locked }]);
        hoverTip(kit, it, () => view.theme.reason ?? view.theme.name);
        return [it];
      };
      const scores = (x, y, W, H) => [plate('preview-progress', x, y, W, H, (g, width, h) => {
        rowBackground(g, width, h);
        const p = view.progress, layout = scoreLayout(p, width, m);
        [p.last, p.best].forEach((cell, i) => {
          if (!cell) return;
          const sx = 20 + i * (layout.cellW + TARGET_GAP), lines = layout.cells[i];
          lines.label.forEach((line, j) => text(g, line, sx, 20 + TEXT_MIN * (.95 + j * 1.3),
            { size: TEXT_MIN, color: palette.mutedText, max: layout.cellW }));
          if (cell.value != null) text(g, cell.value, sx, layout.valueTop + lines.size * .95, { size: lines.size, max: layout.cellW });
          lines.detail.forEach((line, j) => text(g, line, sx, layout.detailTop + TEXT_MIN * (.95 + j * 1.3),
            { size: TEXT_MIN, weight: 400, color: palette.mutedText, max: layout.cellW }));
        });
      }, undefined, () => progressValues(view.progress))];
      const inner = w - 48;
      list('preview-workout', x, w, top + 98, [{ make: modes, height: rowH },
        setting('preview-difficulty', () => view.settings, actions.setDifficulty),
        setting('preview-charts', () => view.settings, actions.setCharts, true), theme,
        view.progress.kind === 'scores' ? { make: scores, height: scoreLayout(view.progress, inner, m).h }
          : simple('preview-progress', () => view.progress.label, () => view.progress.detail, null, () => progressValues(view.progress))]);
    }
    function editor(x, w) {
      bind(part(kit, 'preview-song-editor', x, (top + bottom) / 2, w, height), () => []);
      const heading = { height: editorHeading(song(), w - 48, m).h, make: (x, y, W, H) => [
        plate('preview-song-editor-header', x, y, W, H, (g) => {
          const layout = editorHeading(song(), W, m);
          layout.lines.forEach((line, i) => text(g, line, 0, layout.first + i * layout.size * 1.3, { size: layout.size }));
          layout.detail.forEach((line, i) => text(g, line, 0, layout.detailFirst + i * TEXT_MIN * 1.3,
            { size: TEXT_MIN, weight: 400, color: palette.mutedText }));
        }, undefined, () => [song().title, song().artist, song().unavailableReason]) ] };
      const id = songId;
      const playSkip = (x, y, W, H) => [false, true].map((skip, i) => {
        const width = (W - TARGET_GAP) / 2;
        return plate(`preview-song-${skip ? 'skip' : 'play'}`, x + (i ? 1 : -1) * (width + TARGET_GAP) / 2, y, width, H, (g, W, H) => {
          rowBackground(g, W, H); text(g, skip ? 'Skip song' : 'Play song', W / 2, H / 2 + TEXT_MIN * .36,
            { size: TEXT_MIN, align: 'center', max: W - 32, color: song().skipped === skip ? palette.highlight : palette.text });
        }, (p, input) => { if (!p.disabled) invoke(actions.setSongSkipped, id, skip, p, input); },
        () => [song().skipped, song().playEnabled], () => view.busy || !actions.setSongSkipped || (!skip && !song().playEnabled));
      });
      const specs = [playSkip,
        setting('preview-song-difficulty', () => song().settings, actions.setSongDifficulty && ((value, p, input) => actions.setSongDifficulty(id, value, p, input))),
        setting('preview-song-charts', () => song().settings, actions.setSongCharts && ((value, p, input) => actions.setSongCharts(id, value, p, input)), true),
        simple('preview-song-reset', () => 'Use playlist settings', () => '', actions.usePlaylistSettings && ((p, input) => actions.usePlaylistSettings(id, p, input)),
          () => [song().overridden], () => view.busy || !actions.usePlaylistSettings),
        (x, y, W, H) => [plate('preview-song-close', x, y, W, H, (g, W, H) => { rowBackground(g, W, H); copy(g, 'Back to playlist', '', W, H); },
          () => selectPresentation({ song: null }))]];
      const start = top + 24 + heading.height + TARGET_GAP;
      // Ordinary headings stay fixed. Only a header that cannot leave one whole
      // native control row above the normal arrows joins the existing scroll.
      if (start + rowH <= bottom - 24 - TARGET_MIN - TARGET_GAP) {
        heading.make(x, top + 24 + heading.height / 2, w - 48, heading.height);
        list('preview-editor', x, w, start, specs, rowH, 'preview-song-editor');
      } else list('preview-editor', x, w, top + 24, [heading, ...specs], rowH, 'preview-song-editor');
    }
    function playlist(x, w) {
      if (songId) { editor(x, w); return; }
      const p = () => view.playlist;
      const inner = w - 48, titleMax = inner - TARGET_MIN - 16;
      bind(part(kit, 'preview-playlist', x, (top + bottom) / 2, w, height), () => []);
      const heading = () => titleLayout(p().name, titleMax, m);
      const shuffleBand = hasShuffle(view) ? TARGET_MIN + TARGET_GAP : 0;
      const header = { height: 224 - TARGET_GAP + heading().extra + shuffleBand, make: (x, y, W, H) => {
        const base = y - H / 2;
        const words = plate('preview-playlist-header', x, y, W, H, (g, W) => {
          const layout = heading();
          layout.lines.forEach((line, i) => text(g, line, 0, 50 + i * layout.size * 1.3, { size: layout.size }));
          text(g, p().summary, 0, 80 + layout.extra, { size: TEXT_MIN, weight: 400, color: palette.mutedText, max: W });
          text(g, `${p().unavailableSkippedCount} songs unavailable / skipped`, 0, 108 + layout.extra,
            { size: TEXT_MIN, weight: 400, color: palette.mutedText, max: W });
        }, undefined, () => [p().name, p().summary, p().unavailableSkippedCount]);
        const buttonY = base + 122 + TARGET_MIN / 2 + heading().extra;
        const cover = plate('preview-cover', x - W / 2 + TARGET_MIN / 2, buttonY, TARGET_MIN, TARGET_MIN,
          (g, W, H) => coverRect(g, p().artwork, 0, 0, W, H, 12), undefined, () => [p().artwork]);
        const ctaW = W - TARGET_MIN - TARGET_GAP;
        const cta = plate('preview-workout-cta', x + W / 2 - ctaW / 2, buttonY, ctaW, TARGET_MIN, (g, W, H) => {
          rr(g, 0, 0, W, H, H / 2); g.fillStyle = palette.cta; g.fill();
          text(g, view.start.label, W / 2, H / 2 + BODY * .36, { size: BODY, align: 'center', color: palette.ctaText, max: W - 32 });
        }, (part, input) => { if (!part.disabled) invoke(actions.start, p().id, part, input); },
        () => [view.start.label, view.start.enabled, view.busy], () => view.busy || !view.start.enabled || !actions.start);
        hoverTip(kit, cta, () => view.start.reason ?? view.start.label);
        const bookmark = plate('preview-bookmark', x + W / 2 - TARGET_MIN / 2, base + 37.5, TARGET_MIN, TARGET_MIN, (g, W, H) => {
          const cx = W / 2, cy = H / 2;
          g.beginPath(); g.moveTo(cx - 10, cy - 14); g.lineTo(cx + 10, cy - 14);
          g.lineTo(cx + 10, cy + 14); g.lineTo(cx, cy + 6); g.lineTo(cx - 10, cy + 14); g.closePath();
          g.lineJoin = 'round'; g.lineWidth = strokeWidth(2.5, m); g.strokeStyle = p().saved ? palette.highlight : palette.text; g.stroke();
          if (p().saved) { g.fillStyle = palette.highlight; g.fill(); }
        }, (part, input) => { if (!part.disabled) invoke(actions.setSaved, p().id, !p().saved, part, input); },
        () => [p().saved], () => view.busy || !actions.setSaved);
        hoverTip(kit, bookmark, () => p().saved ? 'Remove bookmark' : 'Bookmark', { width: 300, height: 76 });
        const parts = [words, cover, cta, bookmark];
        if (shuffleBand) {
          const shuffle = plate('preview-shuffle', x + W / 2 - TARGET_MIN / 2, base + H - TARGET_MIN / 2,
            TARGET_MIN, TARGET_MIN, (g, W, H) => {
              rowBackground(g, W, H);
              if (p().shuffled === true) {
                const stroke = strokeWidth(2, m);
                rr(g, stroke / 2, stroke / 2, W - stroke, H - stroke, 14);
                g.lineWidth = stroke; g.strokeStyle = palette.highlight; g.stroke();
              }
              glyph(g, 'shuffle', W / 2, H / 2, m.ICON / 2, '#fff');
            }, (part, input) => {
              if (!dead && !removed && part.alive && !part.removing && !part.hidden && !part.disabled)
                invoke(actions.shuffle, p().id, part, input);
            }, () => [p().shuffled === true], () => view.busy || typeof actions.shuffle !== 'function');
          shuffle.label = 'Shuffle Playlist';
          hoverTip(kit, shuffle, 'Shuffle Playlist');
          parts.push(shuffle);
        }
        return parts;
      } };
      const specs = p().songs.map((s, i) => ({ height: songLayout(s, inner, m).h, make: (x, y, W, H, viewport) => {
        const read = () => view.playlist.songs[i], split = H > viewport.h;
        const select = part => { if (!dead && !removed && !part.disabled) selectPresentation({ song: read().id }); };
        const it = plate(`preview-song-${read().id}${split ? '-copy' : ''}`, x, y, W, H, (g, W, H) => {
          const s = read(), layout = songLayout(s, W, m); rowBackground(g, W, H);
          layout.lines.forEach((line, j) => text(g, line, 16, TEXT_MIN + 6 + j * TEXT_MIN * 1.3, { size: TEXT_MIN }));
          text(g, s.length ?? '—', W - 16, TEXT_MIN + 6, { size: TEXT_MIN, align: 'right', max: 80 });
          text(g, s.artist, 16, TEXT_MIN * 2 + 12 + layout.extra, { size: TEXT_MIN, weight: 400, color: palette.mutedText, max: W - 32 });
          const source = s.source, logo = source.kind === 'provider' && source.logo;
          if (logo) coverRect(g, logo, 16, H - TEXT_MIN - 9, TEXT_MIN, TEXT_MIN, 0);
          text(g, source.kind === 'aerobeat' ? 'AeroBeat' : `${source.label}${source.mapper ? ` · ${source.mapper}` : ''}`,
            logo ? 24 + TEXT_MIN : 16, H - 10, { size: TEXT_MIN, max: W - (logo ? TEXT_MIN + 40 : 32), color: palette.mutedText });
        }, split ? undefined : select,
        () => { const s = read(); return [s.title, s.artist, s.length, s.skipped, s.overridden, ...Object.values(s.source)]; },
        () => false, () => [{ baseFade: read().skipped ? .5 : 1, greyed: read().skipped }]);
        if (split) {
          const target = plate(`preview-song-${read().id}`, x, y, W, TARGET_MIN, () => {}, select);
          hoverTip(kit, target, 'Click to change'); return [it, target];
        }
        hoverTip(kit, it, 'Click to change'); return [it];
      } }));
      const start = top + 24 + header.height + TARGET_GAP;
      const minimumSongH = Math.max(TARGET_MIN, TEXT_MIN * 3 + 28);
      if (start + minimumSongH <= bottom - 24 - TARGET_MIN - TARGET_GAP) {
        header.make(x, top + 24 + header.height / 2, inner, header.height);
        list('preview-songs', x, w, start, specs, rowH, 'preview-playlist');
      } else list('preview-songs', x, w, top + 24, [header, ...specs], rowH, 'preview-playlist');
    }
    const playlistInner = (narrow ? slots[0].w : slots[2].w) - 48;
    const structure = s => [s.playlist.id, ...s.modes.map(c => c.id), '|', ...s.modifiers.map(c => c.id),
      '|', ...s.modifiers.map(c => c.kind), '|', ...s.playlist.songs.map(c => c.id),
      '|', ...s.modifiers.map(c => modifierLayout(c, slots[0].w - 48, m).h),
      '|', s.progress.kind === 'scores' ? 'scores' : 'copy',
      s.progress.kind === 'scores' ? scoreLayout(s.progress, workoutInner, m).h : rowH,
      '|', hasShuffle(s), titleLayout(s.playlist.name, playlistInner - TARGET_MIN - 16, m).extra,
      ...s.playlist.songs.map(c => songLayout(c, playlistInner, m).h),
      songId && s.playlist.songs.some(c => c.id === songId) ? editorHeading(s.playlist.songs.find(c => c.id === songId), playlistInner, m).h : 0];
    const shape = structure(view);
    const tick = () => {
      if (dead) return;
      for (const motion of motions) motion.tick(performance.now());
      for (const it of moving) if (it.alive && it.show >= .99) it.root.setPosition(it.base);
    };
    function remove() {
      if (dead) return; dead = true;
      menu.app.off('update', tick);
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      motions.clear(); moving.clear(); bindings.length = 0;
    }
    try {
      const switcher = panelSwitcher(ctx, { id: 'preview', tabs: TABS, selected: tab, onSelect: key => selectPresentation({ tab: key }) });
      if (narrow) {
        const section = switcher[0];
        top = section.y + section.h / 2 + L.gap + 2 * PANEL_FRAME_OUTSET;
        height = bottom - top;
      }
      if (!narrow || tab === 'modifiers') modifiers(slots[0].x, slots[0].w);
      if (!narrow || tab === 'workout') workout(narrow ? slots[0].x : slots[1].x, narrow ? slots[0].w : slots[1].w);
      if (!narrow || tab === 'playlist') playlist(narrow ? slots[0].x : slots[2].x, narrow ? slots[0].w : slots[2].w);
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      menu.app.on('update', tick);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned, snapshot: () => view,
      matches(next) {
        const live = kit.layout;
        return same(shape, structure(next)) && tab === ui.tab && songId === (next.playlist.songs.some(s => s.id === ui.song) ? ui.song : null)
          && m.id === kit.metrics.id && live.width === L.width && live.height === L.height
          && live.centre.w === L.centre.w && live.centre.top === L.centre.top && live.centre.bottom === L.centre.bottom;
      },
      update(next) {
        view = next;
        const changes = bindings.map(b => {
          const values = b.read(), state = b.state(), disabled = b.it.disabled;
          let changed = !same(values, b.previous);
          if (state.length && JSON.stringify(state) !== JSON.stringify(b.previousState)) { b.it.set(state[0]); b.previousState = state; changed = true; }
          if (!b.moving && disableTarget(menu, b.it, b.disabled())) changed = true;
          return { b, values, disabled, changed };
        });
        // Compare after real clip/domain gating: identical snapshots must not
        // briefly enable and repaint retained off-list or partially clipped parts.
        for (const motion of motions) motion.paint();
        for (const { b, values, disabled, changed } of changes) {
          if (changed || b.it.disabled !== disabled) { b.previous = values; b.it.redraw(); }
        }
      },
      reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  install(model);
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(next) { if (!removed) { if (current.matches(next)) current.update(next); else install(next); } },
    remove() { if (!removed) { removed = true; current.remove(); } } };
}
