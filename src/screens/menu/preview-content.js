// @ts-check
import { drawBookmark } from './bookmark-icon.js';
// Private native content only. The owning Preview controls scope, state and lifetime.
import { homeV2Chevron, text, rr, glyph, coverRect, rowBackground, palette, hoverTip, strokeWidth, lockBadgeLayout } from '../../menu-kit/index.js';

export function createPreviewContent({ kit, menu, frame: nativeFrame, plate, list, setting, invoke, view, song,
  selectPresentation, closeSong, wholeLines, titleLayout, actions = {}, ui = {} }) {
  const m = kit.metrics, { TARGET_MIN: target, TARGET_GAP: gap, BODY } = m;
  const size = m.id === 'vr' ? BODY : m.TEXT_MIN;
  const pitch = size * 1.3, rowH = Math.max(target, size * 2 + 28);
  const TAP_TIP_MS = 3000;
  let tapTip = null;
  const playlistRecord = () => view().playlist;
  const busy = () => view().busy;
  const callable = key => typeof actions[key] === 'function';
  const lines = (value, width, weight = 400) => wholeLines(value, Math.max(1, width), size, weight);
  const paintLines = (g, copy, x, top, width, weight = 400, color = palette.text) => copy.forEach((line, i) =>
    text(g, line, x, top + size * .95 + i * pitch, { size, weight, color, max: width }));
  const sourceText = source => source ? `${source.kind === 'aerobeat' ? 'AeroBeat' : source.label ?? ''}${source.mapper ? ` · ${source.mapper}` : ''}` : '';
  const sourceValues = source => [source?.kind, source?.label, source?.mapper, source?.logo];
  // cd1v7: a non-AeroBeat chart shows its author, then the provider logo and name beneath it.
  // AeroBeat keeps one combined author/provider line.
  const chartAuthor = source => source?.kind !== 'aerobeat' && source?.mapper ? source.mapper : null;
  const providerText = source => source ? source.kind === 'aerobeat' ? sourceText(source) : chartAuthor(source) ? source.label ?? '' : sourceText(source) : '';
  function rowCopy(record, width) {
    const title = lines(`${record.overridden ? '• ' : ''}${record.title ?? ''}`, width, 700);
    const artist = lines([record.artist, record.length].filter(Boolean).join(' ● '), width);
    const logo = record.source?.logo, reserve = logo ? size + 8 : 0;
    const author = chartAuthor(record.source) ? lines(chartAuthor(record.source), width) : [];
    const creator = lines(providerText(record.source), width - reserve);
    return { title, artist, author, creator, logo, reserve };
  }
  function frame(name, x, w, top, bottom) {
    return nativeFrame(name, x, (top + bottom) / 2, w, bottom - top);
  }
  function iconPaint(g, kind, W, H, selected = false) {
    rowBackground(g, W, H);
    const cx = W / 2, cy = H / 2, r = m.ICON / 2;
    if (kind === 'shuffle' && selected) {
      const stroke = strokeWidth(2, m);
      rr(g, stroke / 2, stroke / 2, W - stroke, H - stroke, 14);
      g.strokeStyle = palette.highlight; g.lineWidth = stroke; g.stroke();
    }
    g.strokeStyle = selected ? palette.highlight : palette.text;
    g.fillStyle = g.strokeStyle; g.lineWidth = strokeWidth(2.5, m); g.lineJoin = 'round'; g.lineCap = 'round';
    if (kind === 'bookmark') {
      drawBookmark(g, cx, cy, selected);
    } else if (kind === 'share') {
      g.beginPath(); g.moveTo(cx, cy + 5); g.lineTo(cx, cy - 15); g.moveTo(cx - 8, cy - 7);
      g.lineTo(cx, cy - 15); g.lineTo(cx + 8, cy - 7); g.moveTo(cx - 14, cy);
      g.lineTo(cx - 14, cy + 15); g.lineTo(cx + 14, cy + 15); g.lineTo(cx + 14, cy); g.stroke();
    } else if (kind === 'report') text(g, '!', cx, cy + 14, { size: 39, align: 'center' });
    else if (kind === 'stop') { rr(g, cx - r * .65, cy - r * .65, r * 1.3, r * 1.3, 3); g.fill(); }
    else if (kind === 'play') { g.beginPath(); g.moveTo(cx - r * .6, cy - r); g.lineTo(cx + r, cy); g.lineTo(cx - r * .6, cy + r); g.closePath(); g.fill(); }
    else glyph(g, kind, cx, cy, r, palette.text);
  }
  function icon(name, kind, label, x, y, read, action, blocked, selected = () => false, values = () => []) {
    const it = plate(name, x, y, target, target, (g, W, H) => iconPaint(g, kind, W, H, selected()),
      (p, input) => { if (!p.disabled && !blocked()) invoke(action, p, input); },
      () => [...values(), selected()], () => busy() || blocked());
    it.label = label; hoverTip(kit, it, label); return it;
  }
  function reportAvailable(read, callback) {
    return callable(callback) && read()?.reportOptions?.some(option => option?.id && option.label && !option.disabled);
  }
  function toolbar(kind, read, x, y, width) {
    // e47l: a song the host can bookmark (saved is a boolean or null) gets the playlist's Bookmark too.
    const isPlaylist = kind === 'playlist', items = isPlaylist || songBookmark(read()) ? ['bookmark', 'share', 'report'] : ['share', 'report'];
    const first = isPlaylist ? x + width / 2 - target / 2 - (items.length - 1) * (target + gap) : x - (items.length - 1) * (target + gap) / 2;
    return items.map((type, i) => {
      const bx = first + i * (target + gap);
      const callback = `${type === 'share' ? 'share' : 'report'}${isPlaylist ? 'Playlist' : 'Song'}`;
      const save = isPlaylist ? 'setSaved' : 'setSongSaved';
      const blocked = () => !read()?.id || (type === 'bookmark' ? !callable(save) || typeof read().saved !== 'boolean'
        : type === 'report' ? !reportAvailable(read, callback) : !callable(callback));
      const action = (p, input) => {
        if (blocked()) return;
        if (type === 'bookmark') invoke(actions[save], read().id, !read().saved, p, input);
        else if (type === 'share') invoke(actions[callback], read().id, p, input);
        else selectPresentation({ overlay: { kind: `${kind}-report` } });
      };
      return icon(`preview-${isPlaylist ? '' : 'song-'}${type}`, type, type === 'bookmark' ? 'Bookmark' : type === 'share' ? 'Share' : 'Report',
        bx, y, read, action, blocked, () => type === 'bookmark' && read().saved === true, () => [read().id, read().saved]);
    });
  }
  // Same supplied-history mark for playlist completion and per-song history;
  // callers choose the fact, never infer one from the other or from playback.
  function historyCircle(g, right, top, value) {
    if (typeof value !== 'boolean') return;
    const cx = right - 20, cy = top + 20;
    g.beginPath(); g.arc(cx, cy, 16, 0, Math.PI * 2); g.fillStyle = palette.panelFill; g.fill();
    g.beginPath(); g.arc(cx, cy, 11, 0, Math.PI * 2); g.strokeStyle = value ? palette.highlight : palette.mutedText;
    g.lineWidth = strokeWidth(2.4, m); g.stroke();
    if (value) { g.beginPath(); g.moveTo(cx - 6, cy); g.lineTo(cx - 1.5, cy + 5); g.lineTo(cx + 7, cy - 6); g.stroke(); }
  }
  function detail(name, length) {
    const duration = length?.trim();
    return [name, /^\d+(?::\d{2})?$/.test(duration) ? `${duration} min` : duration].filter(Boolean).join(' • ');
  }
  const songDetail = r => detail(r.artist, r.length);
  // A song whose level or chart provider differs from the playlist names its own choice in highlight text.
  const LEVELS = ['Auto', 'Easy', 'Medium', 'Hard', 'Expert', 'Expert+'];
  const differs = r => { const p = view().settings; return Boolean(r.settings && p && (r.settings.difficulty !== p.difficulty || r.settings.charts !== p.charts)); };
  const levelLine = r => `${LEVELS[r.settings.difficulty === 'auto' ? 0 : r.settings.difficulty] ?? ''} • ${r.settings.charts === 'beatsaver' ? 'BeatSaver' : 'AeroBeat'}`;
  const songMetadata = r => [songDetail(r), chartAuthor(r.source), providerText(r.source), r.unavailableReason];
  function headerLayout(record, width, isPlaylist) {
    const art = 2 * target, textX = art + gap, beside = width - textX;
    const title = titleLayout(isPlaylist ? record.name : record.title, beside, m);
    const metadata = isPlaylist ? [detail(record.creator, record.length)] : songMetadata(record);
    const metadataLines = metadata.flatMap((value, index) => value == null || value === '' ? [] :
      lines(value, beside - (!isPlaylist && index === 2 && record.source?.logo ? size + 8 : 0)));
    const titleH = Math.max(title.size * 1.3, title.lines.length * title.size * 1.3);
    const metaTop = titleH + 8;
    const h = Math.max(art, metaTop + metadataLines.length * pitch);
    return { art, beside, title, textX, metaTop, metadataLines, h };
  }
  const headerArt = record => record.largeArtwork?.() ?? record.artwork;
  function header(kind, read, width, prefix = 'preview') {
    const isPlaylist = kind === 'playlist', layout = headerLayout(read(), width, isPlaylist);
    return { height: layout.h, make: (x, y, W, H) => {
      const top = y - H / 2, left = x - W / 2, tx = layout.textX;
      const words = plate(`${prefix}-${isPlaylist ? 'playlist' : 'song-editor'}-header`, x, y, W, H, g => {
        const record = read(), live = headerLayout(record, W, isPlaylist);
        live.title.lines.forEach((line, i) => text(g, line, tx, live.title.size * (.95 + i * 1.3),
          { size: live.title.size, color: palette.text, max: live.beside }));
        if (isPlaylist) paintLines(g, live.metadataLines, tx, live.metaTop, live.beside);
        else {
          let at = live.metaTop;
          for (const [index, value] of songMetadata(record).entries()) {
            if (value == null || value === '') continue;
            const logo = index === 2 && record.source?.logo;
            const reserve = logo ? size + 8 : 0, copy = lines(value, live.beside - reserve);
            if (logo) coverRect(g, logo, tx, at, size, size, 0);
            paintLines(g, copy, tx + reserve, at, live.beside - reserve);
            at += copy.length * pitch;
          }
        }
      }, undefined, () => { const r = read(); return [r.name, r.title, r.creator, r.artist, r.length, r.unavailableReason, ...sourceValues(r.source)]; });
      const cover = plate(isPlaylist ? `${prefix}-cover` : `${prefix}-song-cover`, left + layout.art / 2, top + layout.art / 2,
        layout.art, layout.art, (g, W, H) => {
          const r = read(); coverRect(g, headerArt(r), 0, 0, W, H, 12, { top: isPlaylist ? 1 : 42, bottom: 1 });
          if (!isPlaylist) historyCircle(g, W, 0, r.playedBefore);
        }, undefined, () => [headerArt(read()), isPlaylist ? read().completed : read().playedBefore]);
      return [words, cover];
    } };
  }
  function descriptionSpec(kind, read, width) {
    if (!read().description) return null;
    const copy = lines(read().description, width), h = Math.max(target, 24 + Math.min(3, copy.length) * pitch);
    return { height: h, make: (x, y, W, H) => {
      const it = plate(`preview-${kind}-description`, x, y, W, H, (g, W) => {
        const all = lines(read().description, W), shown = all.slice(0, 2);
        if (all.length > 2) shown[1] = `${lines(shown[1], W - size * 2)[0] ?? ''}...`;
        paintLines(g, shown, 0, 12, W);
        if (all.length > 2) paintLines(g, ['Read More'], 0, 12 + 2 * pitch, W, 700, palette.highlightText);
      }, copy.length > 2 ? p => { if (!p.disabled) selectPresentation({ overlay: { kind: `${kind}-description` } }); } : undefined,
      () => [read().description], busy);
      if (copy.length > 2) { it.label = 'Read More'; hoverTip(kit, it, it.label); }
      return [it];
    } };
  }
  // 5adly: the host's providerFallback says a song asked for BeatSaver but plays the AeroBeat chart.
  const fallbackOf = r => !view().station && r.providerFallback ? r.providerFallback : null;
  const levelName = level => LEVELS[level === 'auto' ? 0 : level] ?? '';
  const fallbackTip = f => `BeatSaver chart not available for ${levelName(f.level)}. Playing the AeroBeat chart instead.`;
  // One highlight line under the row copy: a station's playing song, a chart fallback, else a differing choice.
  const note = r => view().station ? r.nowPlaying ? 'Now playing' : ''
    : fallbackOf(r) ? `${levelName(fallbackOf(r).level)} • AeroBeat \u21BA` : differs(r) ? levelLine(r) : '';
  // A row that turns into a fallback while shown flips its tag over SWAP_MS (the old tag squashes to
  // nothing, the new one grows back) with a brief highlight pulse. A row that first appears in fallback
  // (opening Preview, a tab switch or scrolling in) and Reduce Motion paint the tag at once. Remembered per song for this Preview:
  // the new source line usually changes the row height, so the row is rebuilt and revealed again;
  // the flip waits until that new row is fully shown.
  const SWAP_MS = 250, swaps = ui.providerSwaps ??= new Map(), animating = new Set();
  function swapFor(r, it) {
    const fallback = Boolean(fallbackOf(r)), shown = note(r), last = swaps.get(r.id);
    const swap = last ?? { fallback, shown, from: '', startedAt: -Infinity, waiting: false };
    // Flip only from a tag the athlete was shown: the row that painted it is still alive (repainted,
    // or fading out behind its rebuilt replacement). A row rebuilt later (narrow tab switch) is new.
    if (last && fallback && !last.fallback && !kit.reducedMotion && last.part?.alive) Object.assign(swap, { from: last.shown, waiting: true });
    // A revealed row outside the list window first shows its new tag when it scrolls in: no flip.
    const revealed = it && it.show >= .99, outside = revealed && it.hidden;
    if (!fallback || kit.reducedMotion || outside) Object.assign(swap, { waiting: false, ...(outside && { startedAt: -Infinity }) });
    else if (swap.waiting && revealed) Object.assign(swap, { waiting: false, startedAt: performance.now() });
    Object.assign(swap, { fallback, shown, part: it ?? swap.part }); swaps.set(r.id, swap); return swap;
  }
  const swapPhase = swap => kit.reducedMotion ? 1 : swap.waiting ? 0 : Math.max(0, Math.min(1, (performance.now() - swap.startedAt) / SWAP_MS));
  // Repaint each engine frame while flipping: the menu update also runs in immersive VR, where window
  // requestAnimationFrame does not.
  function stepSwaps() {
    for (const it of animating) if (it.alive && !it.removing) it.redraw(); else animating.delete(it);
    if (!animating.size) menu.app.off('update', stepSwaps);
  }
  function animate(it, running) {
    if (!it) return;
    if (!running) { animating.delete(it); return; }
    if (!animating.size) menu.app.on('update', stepSwaps);
    animating.add(it);
  }
  function paintNote(g, it, swap, x, top, width) {
    const t = swapPhase(swap);
    const paint = (value, squash = 1) => {
      if (!value || squash <= 0) return;
      const copy = () => paintLines(g, lines(value, width, 700), x, top, width, 700, palette.highlightText);
      if (squash >= 1) { copy(); return; }
      const cy = top + size * .6;
      g.save(); g.translate(0, cy); g.scale(1, squash); g.translate(0, -cy); copy(); g.restore();
    };
    // The old tag squashes to nothing, then the new one grows back.
    if (t >= 1 || !swap.fallback) paint(swap.shown); else if (t < .5) paint(swap.from, 1 - 2 * t); else paint(swap.shown, 2 * t - 1);
    animate(it, swap.fallback && t < 1);
  }
  function paintPulse(g, swap, W, H) {
    const t = swapPhase(swap);
    if (!swap.fallback || !(t > 0 && t < 1)) return;
    g.save(); g.globalAlpha *= .28 * Math.sin(Math.PI * t); rr(g, 0, 0, W, H, 14); g.fillStyle = palette.highlight; g.fill(); g.restore();
  }
  function rowLayout(record, width) {
    // Keep at least a native target-width copy column beside the cover. Narrow
    // hosts place Preview below the copy instead of squeezing text or hit floors.
    const art = 3 * pitch;
    const audio = record.audioPreview != null, stacked = audio && width < art + 2 * target + 2 * gap + 32;
    const editW = audio && !stacked ? width - target - gap : width;
    const textW = Math.max(1, editW - art - gap - 32);
    const { title, artist, author, creator } = rowCopy(record, textW);
    const copyH = Math.max(target, 24 + (title.length + Math.max(1, artist.length) + author.length + Math.max(1, creator.length) + (note(record) ? lines(note(record), textW, 700).length : 0)) * pitch);
    return { art, textW, audio, stacked, editW, copyH, h: copyH + (stacked ? target + gap : 0) };
  }
  function songRow(index, width) {
    const read = () => playlistRecord().songs[index], layout = rowLayout(read(), width);
    return { height: layout.h, make: (x, y, W, H, viewport) => {
      // Station rows are read-only: no target, editor or history.
      const station = Boolean(view().station);
      const split = !station && layout.copyH > viewport.h, left = x - W / 2;
      const editX = left + layout.editW / 2, editY = y - H / 2 + layout.copyH / 2;
      const select = (p, input) => { if (!p.disabled) selectPresentation({ song: read().id, overlay: null }, p, input); }
      // Touch has no hover: the first tap on a fallback row shows its tip for TAP_TIP_MS, a tap while
      // it shows opens the editor. Hovered input (mouse, ray, webcam) already shows the tip and opens at once.
      const choose = (p, input) => {
        if (tapTip && tapTip !== p) tapTip.tipUntil = 0;
        tapTip = p;
        if (fallbackOf(read()) && !p.target?.hover && !(p.tipUntil > performance.now())) { p.tipUntil = performance.now() + TAP_TIP_MS; return; }
        p.tipUntil = 0; select(p, input);
      };
      const it = plate(`preview-song-${read().id}${split ? '-copy' : ''}`, editX, editY, layout.editW, layout.copyH, (g, W, H, part) => {
        const r = read(), tx = 16 + layout.art + gap, swap = swapFor(r, part);
        // The measured copy uses the reserved edit width, never the audio target.
        // Between the rounded left edge and history badge, every column is identical.
        rowBackground(g, W, H); paintPulse(g, swap, W, H); coverRect(g, r.artwork, 16, 12, layout.art, layout.art, 12,
          { left: 16 + 18, right: W - (16 + layout.art) + (typeof r.playedBefore === 'boolean' ? 42 : 18) });
        historyCircle(g, 16 + layout.art, 12, r.playedBefore);
        const { title, artist, author, creator, logo, reserve } = rowCopy(r, layout.textW);
        paintLines(g, title, tx, 12, layout.textW, 700);
        const at = 12 + title.length * pitch;
        paintLines(g, artist, tx, at, layout.textW, 400, palette.mutedText);
        const authorTop = at + Math.max(1, artist.length) * pitch;
        paintLines(g, author, tx, authorTop, layout.textW, 400, palette.mutedText);
        const creatorTop = authorTop + author.length * pitch;
        if (logo) coverRect(g, logo, tx, creatorTop, size, size, 0);
        paintLines(g, creator, tx + reserve, creatorTop, layout.textW - reserve, 400, palette.mutedText);
        paintNote(g, part, swap, tx, creatorTop + Math.max(1, creator.length) * pitch, layout.textW);
      }, station || split ? undefined : choose, () => { const r = read(), p = view().settings; return [r.title, r.artist, r.length, r.artwork, r.skipped, r.overridden, r.playedBefore, r.settings?.difficulty, r.settings?.charts, p?.difficulty, p?.charts, r.nowPlaying, r.providerFallback?.level, ...sourceValues(r.source)]; },
      () => false, () => [{ baseFade: read().skipped ? .5 : 1, greyed: read().skipped }]);
      // A station row is read-only, but plays the same song Preview as a playlist row.
      const audio = () => audioButton(`preview-song-row-preview-${read().id}`, read,
        layout.stacked ? x : left + W - target / 2,
        layout.stacked ? y + H / 2 - target / 2 : y, target, target);
      if (station) return layout.audio ? [it, audio()] : [it];
      const parts = [it], control = split ? plate(`preview-song-${read().id}`, editX, editY, layout.editW, target, () => {}, choose) : it;
      if (split) parts.push(control);
      hoverTip(kit, control, () => {
        const fallback = fallbackOf(read()); if (fallback) return fallbackTip(fallback);
        const { playedBefore, settingsLimited } = read();
        const history = typeof playedBefore === 'boolean' ? playedBefore ? 'Played before · ' : 'Not played before · ' : '';
        return `${history}Click to change${settingsLimited === true ? '\nShort song - some settings disabled.' : ''}`;
      });
      if (layout.audio) parts.push(audio());
      return parts;
    } };
  }
  const startHeld = () => !view().start.enabled && typeof view().start.reason === 'string' && view().start.reason.trim() !== '';
  function playlist(x, w, top, bottom) {
    if (!kit.metrics.phonePortrait) frame('preview-playlist', x, w, top, bottom);
    const width = w - 48, specs = [header('playlist', playlistRecord, width)];
    const description = descriptionSpec('playlist', playlistRecord, width); if (description) specs.push(description);
    const station = view().station;
    if (station?.proRequired) specs.push({ height: rowH, make: (x, y, W, H) => {
      // Same locked-part Premium notice as Library For You; nothing is selected.
      const it = plate('preview-station-pro', x, y, W, H, (g, W, H) => {
        rr(g, 0, 0, W, H, H / 2); g.fillStyle = palette.cta; g.fill();
        const max = Math.max(1, 2 * lockBadgeLayout(W, H, m).left - W - 16);
        const { size } = titleLayout('Tune in with Pro', max, { ...m, H2: BODY });
        text(g, 'Tune in with Pro', W / 2, H / 2 + size * .36, { size, align: 'center', color: palette.ctaText, max });
      }, () => {}, () => [], busy, () => [{ locked: true }]);
      it.label = 'Tune in with Pro'; return [it];
    } });
    else specs.push({ height: rowH, make: (x, y, W, H) => {
      const action = station ? 'onTuneIn' : 'start';
      const it = plate('preview-workout-cta', x, y, W, H, (g, W, H) => {
        rr(g, 0, 0, W, H, H / 2); g.fillStyle = palette.cta; g.fill();
        text(g, view().start.label, W / 2, H / 2 + BODY * .36, { size: BODY, align: 'center', color: palette.ctaText, max: W - 32 });
      }, (p, input) => { if (!p.disabled && !p.selectionDisabled) invoke(actions[action], station ? view().station.id : playlistRecord().id, p, input); },
      () => [view().start.label], () => busy() || !callable(action) || (!view().start.enabled && !startHeld()),
      // A host reason keeps the unavailable Workout hoverable (greyed, not selectable) so its tooltip explains why.
      () => [{ selectionDisabled: startHeld(), greyed: startHeld(), baseFade: startHeld() ? .5 : 1 }]);
      hoverTip(kit, it, () => view().start.reason ?? (station ? 'Tune in' : 'Start Workout')); return [it];
    } });
    // A station has no bookmark, share, report or shuffle.
    if (!station) specs.unshift({ height: target, make: (x, y, W) => {
      const parts = toolbar('playlist', playlistRecord, x, y, W);
      if (callable('shuffle') || playlistRecord().shuffled != null) parts.push(
        icon('preview-shuffle', 'shuffle', 'Shuffle Playlist', x - W / 2 + target / 2, y, playlistRecord,
          (p, input) => invoke(actions.shuffle, playlistRecord().id, p, input), () => !callable('shuffle'),
          () => playlistRecord().shuffled === true));
      return parts;
    } });
    const rows = playlistRecord().songs.map((_, i) => songRow(i, width));
    if (kit.metrics.phonePortrait) return [...specs, ...rows];
    const fixedHeight = specs.reduce((height, spec) => height + spec.height, 0) + Math.max(0, specs.length - 1) * gap;
    const start = top + 24 + fixedHeight + gap;
    if (start + (rows[0]?.height ?? rowH) <= bottom - 24 - target - gap) {
      let at = top + 24;
      for (const spec of specs) { spec.make(x, at + spec.height / 2, width, spec.height); at += spec.height + gap; }
      list('preview-songs', x, w, start, rows, rowH, 'preview-playlist', { peek: true });
    } else list('preview-songs', x, w, top + 24, [...specs, ...rows], rowH, 'preview-playlist', { peek: true });
  }
  function audioButton(name, read, x, y, W, H) {
    const blocked = () => busy() || !read()?.id || !callable('setSongPreview') || read().audioPreview?.enabled !== true || typeof read().audioPreview?.playing !== 'boolean';
    const it = plate(name, x, y, W, H, (g, W, H) => {
      rowBackground(g, W, H); const playing = read().audioPreview?.playing === true;
      const labelled = W >= target + size * 4.5 + 40;
      g.save(); g.translate(labelled ? 12 : (W - target) / 2, 0); iconPaint(g, playing ? 'stop' : 'play', target, H); g.restore();
      if (labelled) text(g, 'Preview', target + 24, H / 2 + size * .36, { size, max: W - target - 40 });
    }, (p, input) => { if (!p.disabled && !blocked()) invoke(actions.setSongPreview, read().id, !read().audioPreview.playing, p, input); },
    () => [read().id, read().audioPreview?.playing, read().audioPreview?.enabled],
    // Known unavailable audio retains native hover, like a disabled Lane choice.
    // Busy/unknown/missing actions and native motion/visibility still mute the target.
    () => busy() || !read()?.id || !callable('setSongPreview') || typeof read().audioPreview?.enabled !== 'boolean'
      || typeof read().audioPreview?.playing !== 'boolean',
    () => [{ selectionDisabled: blocked(), greyed: blocked(), baseFade: blocked() ? .5 : 1 }]);
    it.label = 'Preview'; hoverTip(kit, it, () => {
      const audio = read().audioPreview;
      return audio?.enabled === false && typeof audio.reason === 'string' && audio.reason.trim()
        ? audio.reason : audio?.playing === true ? 'Stop Preview' : 'Preview';
    }); return it;
  }
  function editorControls(x, y, W) {
    const n = songBookmark(song()) ? 3 : 2;
    const parts = toolbar('song', song, x + W / 2 - (n * target + (n - 1) * gap) / 2, y, W);
    const wide = W - n * (target + gap);
    if (song().audioPreview != null && wide >= target)
      parts.unshift(audioButton('preview-song-preview', song, x - W / 2 + wide / 2, y, wide, target));
    return parts;
  }
  /** @param {{saved?: boolean | null} | undefined} r */
  function songBookmark(r) { return r?.saved !== undefined; }
  function compactHeaderFits(r, width) {
    const beside = width - 2 * target - gap;
    return m.id === 'mobile' && width >= 3 * target + 2 * gap && !r.unavailableReason &&
      wholeLines(r.title, beside, 34).length <= 1 && wholeLines(songDetail(r), beside, 24, 400).length <= 1 &&
      wholeLines(sourceText(r.source), beside - (r.source?.logo ? 56 : 20), size).length <= 1;
  }
  function compactHeader(x, y, width) {
    const art = 2 * target, beside = width - art - gap;
    plate('preview-song-cover', x - (width - art) / 2, y, art, art, (g, W, H) => {
      coverRect(g, headerArt(song()), 0, 0, W, H, 12); historyCircle(g, W, 0, song().playedBefore);
    }, undefined, () => [headerArt(song()), song().playedBefore]);
    plate('preview-song-editor-header', x + (art + gap) / 2, y, beside, art, (g, W) => {
      const r = song(), label = sourceText(r.source), logo = r.source?.logo;
      text(g, r.title, 0, 34, { size: 34, max: W });
      text(g, songDetail(r), 0, 72, { size: 24, weight: 400, max: W });
      if (!label && !logo) return;
      const inset = logo ? 48 : 12, badge = label === 'AeroBeat' ? 164 : W;
      rr(g, 0, 91, badge, 44, 16); g.fillStyle = palette.text; g.fill();
      if (logo) coverRect(g, logo, 10, 98, 30, 30, 0);
      text(g, label, inset, 121, { size, color: palette.panelFill, max: badge - inset - 8 });
    }, undefined, () => { const r = song(); return [r.title, r.artist, r.length, ...sourceValues(r.source)]; });
  }
  function editor(x, w, top, bottom) {
    frame('preview-song-editor', x, w, top, bottom);
    const width = w - 48, id = song().id, specs = [];
    const description = descriptionSpec('song', song, width); if (description) specs.push(description);
    specs.push((x, y, W, H) => [false, true].map((skip, i) => {
      const half = (W - gap) / 2;
      return plate(`preview-song-${skip ? 'skip' : 'play'}`, x + (i ? 1 : -1) * (half + gap) / 2, y, half, H, (g, W, H) => {
        rowBackground(g, W, H); text(g, skip ? 'Skip Song' : 'Play Song', W / 2, H / 2 + size * .36,
          { size, align: 'center', max: W - 24, color: song().skipped === skip ? palette.highlightText : palette.text });
      }, (p, input) => { if (!p.disabled) invoke(actions.setSongSkipped, id, skip, p, input); },
      () => [song().skipped, song().playEnabled], () => busy() || !callable('setSongSkipped') || (!skip && !song().playEnabled));
    }), setting('preview-song-difficulty', () => song().settings,
      actions.setSongChoice));
    const footer = bottom - 24 - target / 2, audio = song().audioPreview != null;
    const heights = specs.map(spec => typeof spec === 'function' ? rowH : spec.height);
    const availableGap = (bottom - top - 48 - 4 * target - heights.reduce((a, b) => a + b, 0)) / (specs.length + 2);
    const compact = availableGap >= gap && compactHeaderFits(song(), width);
    const wide = width - 2 * (target + gap), left = x - width / 2, right = x + width / 2;
    if (compact) {
      compactHeader(x, top + 24 + target, width);
      // Pack phone options at the native gap; spare height stays above the footer.
      const controls = top + 24 + 2.5 * target + gap;
      editorControls(x, controls, width);
      let at = controls + target / 2 + gap;
      specs.forEach((spec, i) => {
        const h = heights[i];
        (typeof spec === 'function' ? spec : spec.make)(x, at + h / 2, width, h);
        at += h + gap;
      });
      homeV2Chevron({ kit, menu }, 'preview-editor-up', left + target / 2, footer, 'up', true, () => {});
      homeV2Chevron({ kit, menu }, 'preview-editor-down', left + 1.5 * target + gap, footer, 'down', true, () => {});
    } else {
      specs.unshift({ height: target, make: editorControls });
      if (audio && width - (songBookmark(song()) ? 3 : 2) * (target + gap) < target) specs.unshift({ height: target, make: (x, y, W, H) => [
        audioButton('preview-song-preview', song, x, y, W, H)] });
      specs.unshift(header('song', song, width));
      list('preview-editor', x, w, top + 24, specs, rowH, 'preview-song-editor', { peek:true, bottom: bottom - target - gap });
    }
    plate('preview-song-close', compact ? right - wide / 2 : x, footer, compact ? wide : width, target, (g, W, H) => {
      rowBackground(g, W, H); text(g, 'Close', W / 2, H / 2 + size * .36, { size, align: 'center' });
    }, (p, input) => { if (!p.disabled) closeSong(p, input); }, () => [], busy);
  }
  function overlayRecord() { return ui.overlay?.kind?.startsWith('song-') ? song() : playlistRecord(); }
  function overlayClose(x, w, bottom) {
    plate('preview-overlay-close', x, bottom - 24 - target / 2, w - 48, target, (g, W, H) => {
      rowBackground(g, W, H); text(g, 'Close', W / 2, H / 2 + size * .36, { size, align: 'center' });
    }, () => selectPresentation({ overlay: null }));
  }
  function description(x, w, top, bottom) {
    frame('preview-description', x, w, top, bottom);
    const font = m.id === 'vr' ? m.H2 : BODY, lineH = font * 1.3;
    const copy = wholeLines(overlayRecord()?.description, w - 48, font, 400);
    const kind = ui.overlay.kind === 'song-description' ? 'song' : 'playlist';
    const specs = [header(kind, overlayRecord, w - 48, 'preview-description')];
    specs.push({ height: Math.max(1, copy.length) * lineH, make: (x, y, W, H) => [
      plate('preview-description-copy-text', x, y, W, H, g => copy.forEach((line, i) =>
        text(g, line, 0, font * .95 + i * lineH, { size: font, weight: 400, color: palette.text, max: W }))) ] });
    list('preview-description-copy', x, w, top + 24, specs, lineH, 'preview-description',
      { bottom: bottom - target - gap, peek: true });
    overlayClose(x, w, bottom);
  }
  function report(x, w, top, bottom) {
    frame('preview-report', x, w, top, bottom);
    const isSong = ui.overlay?.kind === 'song-report', callback = isSong ? 'reportSong' : 'reportPlaylist';
    const specs = (overlayRecord()?.reportOptions ?? []).map((option, i) => {
      const read = () => overlayRecord()?.reportOptions?.[i], copy = lines(option.label, w - 88, 700);
      return { height: Math.max(rowH, 32 + copy.length * pitch), make: (x, y, W, H) => [
        plate(`preview-report-option-${option.id}`, x, y, W, H, g => { rowBackground(g, W, H); paintLines(g, lines(read()?.label, W - 40, 700), 20, 16, W - 40, 700); },
          (p, input) => { const r = read(); if (!p.disabled && r?.id && !r.disabled && callable(callback)) invoke(actions[callback], overlayRecord().id, r.id, p, input); },
          () => [read()?.label, read()?.disabled], () => busy() || !read()?.id || !read()?.label || !!read()?.disabled || !callable(callback)) ] };
    });
    list('preview-report-options', x, w, top + 24, specs, rowH, 'preview-report', { bottom: bottom - target - gap });
    overlayClose(x, w, bottom);
  }
  const descriptionShape = (record, width) => record?.description ? Math.min(3, lines(record.description, width).length) : 0;
  function playlistShape(snapshot, innerWidth) {
    const r = snapshot.playlist;
    return [...(snapshot.station ? [snapshot.station.proRequired, ...r.songs.map(song => song.id)] : []),
      headerLayout(r, innerWidth, true).h, typeof r.completed === 'boolean', descriptionShape(r, innerWidth), callable('shuffle') || r.shuffled != null,
      ...r.songs.flatMap(record => [rowLayout(record, innerWidth).h, record.audioPreview != null])];
  }
  function editorShape(snapshotSong, innerWidth) {
    if (!snapshotSong) return [];
    return [compactHeaderFits(snapshotSong, innerWidth), headerLayout(snapshotSong, innerWidth, false).h, descriptionShape(snapshotSong, innerWidth), snapshotSong.audioPreview != null, songBookmark(snapshotSong)];
  }
  function descriptionShapeKey(record, width, isPlaylist) {
    return record ? [record.description, headerLayout(record, width, isPlaylist).h] : [undefined];
  }
  return { playlist, editor, description, report, playlistShape, editorShape, descriptionShapeKey };
}
