// @ts-check
// Native Preview body; the supplied host kit, services and persistent bars outlive it.
import { part, text, fitText, FONT, wrapLines, rr, coverRect, rowBackground, palette, toggle,
  panelSwitcher, hoverTip, disableTarget, movingPart, scrollMotion,
  homeV2Chevron, strokeWidth, lockBadgeLayout } from '../../menu-kit/index.js';

const TABS = [{ key: 'modifiers', label: 'Modifiers' }, { key: 'workout', label: 'Workout' }, { key: 'playlist', label: 'Playlist' }];
const DIFFICULTIES = ['Auto', 'Easy', 'Medium', 'Hard', 'Expert', 'Expert+'];
const CHARTS = ['auto', 'aerobeat', 'beatsaver'];
const chartLabel = value => ({ auto: 'Auto', aerobeat: 'AeroBeat', beatsaver: 'BeatSaver' })[value];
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
  const modeDetail = s => s.modes.find(choice => choice.id === s.mode)?.detail ?? '';
  function modeLayout(s, width, m) {
    const lines = modeDetail(s) ? wrapLines(measure, modeDetail(s), width, { size: m.TEXT_MIN, weight: 400 }) : [];
    const row = Math.max(m.TARGET_MIN, m.TEXT_MIN * 2 + 28);
    return { lines, row, h: row + (lines.length ? m.TARGET_GAP + lines.length * m.TEXT_MIN * 1.3 : 0) };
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
    const narrow = m.id === 'mobile', top = L.centre.top + (narrow ? 104 + TARGET_GAP : 0);
    const bottom = L.centre.bottom, height = bottom - top, rowH = Math.max(TARGET_MIN, TEXT_MIN * 2 + 28);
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
        text(g, title(), 24, 48, { size: H2, max: W - 48 });
        text(g, detail(), 24, 48 + TEXT_MIN + 10, { size: TEXT_MIN, weight: 400, color: palette.mutedText, max: W - 48 });
      }), read);
    }
    // Only the mode composite and structured progress need measured heights.
    // Other rows retain their existing uniform allocation and paging stride.
    function list(name, x, w, start, specs, itemH = rowH) {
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
        for (let at = tops[i]; at < tops[i] + h; at += Math.max(TARGET_MIN, viewport.h - TARGET_GAP)) {
          const next = Math.min(limit, at); if (next > stops[stops.length - 1]) stops.push(next);
        }
      });
      if (limit > stops[stops.length - 1]) stops.push(limit);
      const entries = specs.map((spec, i) => {
        const y = start + tops[i] + heights[i] / 2;
        const group = (typeof spec === 'function' ? spec : spec.make)(x, y, inner, heights[i]);
        return group.map(it => {
          it.scrollViewports = [viewport];
          const binding = bindings.find(b => b.it === it); if (binding) binding.moving = true;
          return { it, binding, dx: it.x - x, dy: it.y - y, move: movingPart(ctx, it, viewport, moving) };
        });
      });
      const motion = scrollMotion(menu, ui.offsets[name] ?? 0, stops.length - 1, n => { ui.offsets[name] = n; }, (value, busy) => {
        const at = Math.floor(value), offset = at >= stops.length - 1 ? stops[stops.length - 1] : stops[at] + (stops[at + 1] - stops[at]) * (value - at);
        entries.forEach((group, i) => group.forEach(({ it, binding, dx, dy, move }) => {
          move(x + dx, start + tops[i] + heights[i] / 2 + dy - offset, busy);
          if (binding?.disabled()) disableTarget(menu, it, true);
        }));
      }, motions);
      const step = specs.every(spec => typeof spec === 'function') ? Math.max(1, visible) : 1;
      if (!allFit) motion.arrows = [homeV2Chevron(ctx, `${name}-up`, x - (TARGET_MIN + TARGET_GAP) / 2, arrowY, 'up', true, () => motion.move(-step)),
        homeV2Chevron(ctx, `${name}-down`, x + (TARGET_MIN + TARGET_GAP) / 2, arrowY, 'down', false, () => motion.move(step))];
      motion.reset(ui.offsets[name] ?? 0);
    }
    function setting(name, read, action, charts = false) {
      return (x, y, w, h) => {
        const locked = () => charts && (read().chartsLocked || view.mode === 'boxing');
        const values = () => charts ? [read().charts, locked(), view.busy] : [read().difficulty, view.busy];
        const it = plate(name, x, y, w, h, (g, W, H) => {
          rowBackground(g, W, H);
          const settings = read();
          text(g, charts ? 'Charts' : 'Difficulty', 20, TEXT_MIN + 6, { size: TEXT_MIN, max: W / 2 - 24 });
          const value = charts ? chartLabel(locked() ? 'aerobeat' : settings.charts) : DIFFICULTIES[settings.difficulty === 'auto' ? 0 : settings.difficulty];
          text(g, value, W - 20, TEXT_MIN + 6, { size: TEXT_MIN, align: 'right', max: W / 2 - 24 });
          if (charts) text(g, 'Auto / AeroBeat / BeatSaver', W / 2, H - 16, { size: TEXT_MIN, weight: 400, align: 'center', max: W - 40, color: palette.mutedText });
          else for (let k = 0; k < 5; k++) {
            g.beginPath(); g.arc(W / 2 + (k - 2) * 26, H - 21, 9, 0, Math.PI * 2);
            g.strokeStyle = palette.disabled; g.lineWidth = strokeWidth(2, m); g.stroke();
            if (settings.difficulty !== 'auto' && k < settings.difficulty) { g.fillStyle = palette.highlight; g.fill(); }
          }
        }, (p, input) => {
          if (p.disabled || locked()) return;
          invoke(action, charts ? CHARTS[(CHARTS.indexOf(read().charts) + 1) % CHARTS.length] : nextDifficulty(read().difficulty), p, input);
        }, values, () => view.busy || !action);
        if (charts) hoverTip(kit, it, () => locked() ? 'Boxing uses AeroBeat charts' : 'Choose charts', { width: 460 });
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
        const read = () => view.modifiers[i];
        return (x, y, W, H) => {
          const it = plate(`preview-mod-${read().id}`, x, y, W, H, (g, W, H) => {
            rowBackground(g, W, H); const c = read();
            text(g, c.label, 20, H / 2 - 3, { size: TEXT_MIN, max: W - 114 });
            text(g, c.detail ?? '', 20, H / 2 + TEXT_MIN + 5, { size: TEXT_MIN, weight: 400, color: palette.mutedText, max: W - 40 });
            if (!c.locked) toggle(g, W - 74, 12, c.selected);
          }, (p, input) => { if (!p.disabled && !read().disabled) invoke(actions.selectModifier, read().id, p, input); },
          () => Object.values(read()), () => view.busy || !actions.selectModifier,
          () => [{ locked: read().locked, greyed: read().disabled, baseFade: read().disabled ? .5 : 1 }]);
          hoverTip(kit, it, () => read().reason ?? read().detail ?? read().label); return [it];
        };
      }));
    }
    function workout(x, w) {
      panel('preview-workout', x, w, () => 'Workout', () => view.message ?? '', () => [view.message]);
      const modes = (x, y, W, H) => {
        const layout = modeLayout(view, W, m), controlY = y - H / 2 + rowH / 2;
        const parts = view.modes.map((_, i) => {
          const read = () => view.modes[i], width = (W - TARGET_GAP * (view.modes.length - 1)) / view.modes.length;
          const it = plate(`preview-mode-${read().id}`, x - W / 2 + width / 2 + i * (width + TARGET_GAP), controlY, width, rowH, (g, W, H) => {
            const c = read(); rr(g, 0, 0, W, H, H / 2); g.fillStyle = c.selected ? palette.text : palette.rowFill; g.fill();
            const right = c.locked ? lockBadgeLayout(W, H, m).left - 12 : W - 12;
            fitText(g, c.label, (12 + right) / 2, H / 2 + BODY * .36, { size: BODY, align: 'center', color: c.selected ? palette.panelFill : palette.text, max: right - 12 });
          }, (p, input) => { if (!p.disabled) invoke(actions.selectMode, read().id, p, input); },
          () => Object.values(read()), () => view.busy || read().disabled || !actions.selectMode, () => [{ locked: read().locked }]);
          hoverTip(kit, it, () => read().reason ?? read().detail ?? read().label);
          return it;
        });
        if (layout.lines.length) {
          const detailH = layout.h - rowH - TARGET_GAP;
          parts.push(plate('preview-mode-detail', x, y - H / 2 + rowH + TARGET_GAP + detailH / 2, W, detailH, (g, width) => {
            modeLayout(view, width, m).lines.forEach((line, i) => text(g, line, 0, TEXT_MIN * (.95 + i * 1.3),
              { size: TEXT_MIN, weight: 400, color: palette.mutedText, max: width }));
          }, undefined, () => [modeDetail(view)]));
        }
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
      list('preview-workout', x, w, top + 98, [{ make: modes, height: modeLayout(view, inner, m).h },
        setting('preview-difficulty', () => view.settings, actions.setDifficulty),
        setting('preview-charts', () => view.settings, actions.setCharts, true), theme,
        view.progress.kind === 'scores' ? { make: scores, height: scoreLayout(view.progress, inner, m).h }
          : simple('preview-progress', () => view.progress.label, () => view.progress.detail, null, () => progressValues(view.progress))]);
    }
    function editor(x, w) {
      panel('preview-song-editor', x, w, () => song().title, () => song().unavailableReason ?? song().artist,
        () => [song().title, song().artist, song().unavailableReason]);
      const id = songId;
      const playSkip = (x, y, W, H) => [false, true].map((skip, i) => {
        const width = (W - TARGET_GAP) / 2;
        return plate(`preview-song-${skip ? 'skip' : 'play'}`, x + (i ? 1 : -1) * (width + TARGET_GAP) / 2, y, width, H, (g, W, H) => {
          rowBackground(g, W, H); text(g, skip ? 'Skip song' : 'Play song', W / 2, H / 2 + TEXT_MIN * .36,
            { size: TEXT_MIN, align: 'center', max: W - 32, color: song().skipped === skip ? palette.highlight : palette.text });
        }, (p, input) => { if (!p.disabled) invoke(actions.setSongSkipped, id, skip, p, input); },
        () => [song().skipped, song().playEnabled], () => view.busy || !actions.setSongSkipped || (!skip && !song().playEnabled));
      });
      list('preview-editor', x, w, top + 98, [playSkip,
        setting('preview-song-difficulty', () => song().settings, actions.setSongDifficulty && ((value, p, input) => actions.setSongDifficulty(id, value, p, input))),
        setting('preview-song-charts', () => song().settings, actions.setSongCharts && ((value, p, input) => actions.setSongCharts(id, value, p, input)), true),
        simple('preview-song-reset', () => 'Use playlist settings', () => '', actions.usePlaylistSettings && ((p, input) => actions.usePlaylistSettings(id, p, input)),
          () => [song().overridden], () => view.busy || !actions.usePlaylistSettings),
        (x, y, W, H) => [plate('preview-song-close', x, y, W, H, (g, W, H) => { rowBackground(g, W, H); copy(g, 'Back to playlist', '', W, H); },
          () => selectPresentation({ song: null }))]]);
    }
    function playlist(x, w) {
      if (songId) { editor(x, w); return; }
      const p = () => view.playlist;
      const inner = w - 48, titleMax = inner - TARGET_MIN - 16;
      bind(part(kit, 'preview-playlist', x, (top + bottom) / 2, w, height, (g, W) => {
        text(g, p().name, 24, 74, { size: H2, max: titleMax });
        text(g, p().summary, 24, 104, { size: TEXT_MIN, weight: 400, color: palette.mutedText, max: W - 48 });
        text(g, `${p().unavailableSkippedCount} songs unavailable / skipped`, 24, 132,
          { size: TEXT_MIN, weight: 400, color: palette.mutedText, max: W - 48 });
      }), () => [p().name, p().summary, p().unavailableSkippedCount]);
      const songH = Math.max(rowH, TEXT_MIN * 3 + 28), y = top + 146 + TARGET_MIN / 2;
      plate('preview-cover', x - inner / 2 + TARGET_MIN / 2, y, TARGET_MIN, TARGET_MIN,
        (g, W, H) => coverRect(g, p().artwork, 0, 0, W, H, 12), undefined, () => [p().artwork]);
      const ctaW = inner - TARGET_MIN - TARGET_GAP;
      const cta = plate('preview-workout-cta', x + inner / 2 - ctaW / 2, y, ctaW, TARGET_MIN, (g, W, H) => {
        rr(g, 0, 0, W, H, H / 2); g.fillStyle = palette.cta; g.fill();
        text(g, view.start.label, W / 2, H / 2 + BODY * .36, { size: BODY, align: 'center', color: palette.ctaText, max: W - 32 });
      }, (part, input) => { if (!part.disabled) invoke(actions.start, p().id, part, input); },
      () => [view.start.label, view.start.enabled, view.busy], () => view.busy || !view.start.enabled || !actions.start);
      hoverTip(kit, cta, () => view.start.reason ?? view.start.label);
      const bookmark = plate('preview-bookmark', x + inner / 2 - TARGET_MIN / 2, top + 61.5, TARGET_MIN, TARGET_MIN, (g, W, H) => {
        const cx = W / 2, cy = H / 2;
        g.beginPath(); g.moveTo(cx - 10, cy - 14); g.lineTo(cx + 10, cy - 14);
        g.lineTo(cx + 10, cy + 14); g.lineTo(cx, cy + 6); g.lineTo(cx - 10, cy + 14); g.closePath();
        g.lineJoin = 'round'; g.lineWidth = strokeWidth(2.5, m); g.strokeStyle = p().saved ? palette.highlight : palette.text; g.stroke();
        if (p().saved) { g.fillStyle = palette.highlight; g.fill(); }
      }, (part, input) => { if (!part.disabled) invoke(actions.setSaved, p().id, !p().saved, part, input); },
      () => [p().saved], () => view.busy || !actions.setSaved);
      hoverTip(kit, bookmark, () => p().saved ? 'Remove bookmark' : 'Bookmark', { width: 300, height: 76 });
      const specs = p().songs.map((_, i) => (x, y, W, H) => {
        const read = () => view.playlist.songs[i];
        const it = plate(`preview-song-${read().id}`, x, y, W, H, (g, W, H) => {
          const s = read(); rowBackground(g, W, H);
          text(g, `${s.overridden ? '• ' : ''}${s.title}`, 16, TEXT_MIN + 6, { size: TEXT_MIN, max: W - 106 });
          text(g, s.length ?? '—', W - 16, TEXT_MIN + 6, { size: TEXT_MIN, align: 'right', max: 80 });
          text(g, s.artist, 16, TEXT_MIN * 2 + 12, { size: TEXT_MIN, weight: 400, color: palette.mutedText, max: W - 32 });
          const source = s.source, logo = source.kind === 'provider' && source.logo;
          if (logo) coverRect(g, logo, 16, H - TEXT_MIN - 9, TEXT_MIN, TEXT_MIN, 0);
          text(g, source.kind === 'aerobeat' ? 'AeroBeat' : `${source.label}${source.mapper ? ` · ${source.mapper}` : ''}`,
            logo ? 24 + TEXT_MIN : 16, H - 10, { size: TEXT_MIN, max: W - (logo ? TEXT_MIN + 40 : 32), color: palette.mutedText });
        }, (part) => { if (!part.disabled) selectPresentation({ song: read().id }); },
        () => { const s = read(); return [s.title, s.artist, s.length, s.skipped, s.overridden, ...Object.values(s.source)]; },
        () => false, () => [{ baseFade: read().skipped ? .5 : 1, greyed: read().skipped }]);
        hoverTip(kit, it, 'Click to change'); return [it];
      });
      list('preview-songs', x, w, top + 248, specs, songH);
    }
    const structure = s => [s.playlist.id, ...s.modes.map(c => c.id), '|', ...s.modifiers.map(c => c.id), '|', ...s.playlist.songs.map(c => c.id),
      '|', modeLayout(s, workoutInner, m).h, s.progress.kind === 'scores' ? 'scores' : 'copy',
      s.progress.kind === 'scores' ? scoreLayout(s.progress, workoutInner, m).h : rowH];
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
      panelSwitcher(ctx, { id: 'preview', tabs: TABS, selected: tab, onSelect: key => selectPresentation({ tab: key }) });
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
