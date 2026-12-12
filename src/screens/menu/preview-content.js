// @ts-check
// Private native content only. The owning Preview controls scope, state and lifetime.
import { text, rr, glyph, coverRect, rowBackground, palette, hoverTip, strokeWidth } from '../../menu-kit/index.js';

export function createPreviewContent({ kit, menu, frame: nativeFrame, plate, list, setting, simple, invoke, view, song,
  selectPresentation, closeSong, wholeLines, titleLayout, actions = {}, ui = {} }) {
  const m = kit.metrics, { TARGET_MIN: target, TARGET_GAP: gap, TEXT_MIN: size, BODY } = m;
  const pitch = size * 1.3, rowH = Math.max(target, size * 2 + 28);
  const playlistRecord = () => view().playlist;
  const busy = () => view().busy;
  const callable = key => typeof actions[key] === 'function';
  const lines = (value, width, weight = 400) => wholeLines(value, Math.max(1, width), size, weight);
  const paintLines = (g, copy, x, top, width, weight = 400, color = palette.text) => copy.forEach((line, i) =>
    text(g, line, x, top + size * .95 + i * pitch, { size, weight, color, max: width }));
  const sourceText = source => source ? `${source.kind === 'aerobeat' ? 'AeroBeat' : source.label ?? ''}${source.mapper ? ` · ${source.mapper}` : ''}` : '';
  const sourceValues = source => [source?.kind, source?.label, source?.mapper, source?.logo];
  function sourcePaint(g, source, x, top, width) {
    const logo = source?.logo;
    if (logo) coverRect(g, logo, x, top, size, size, 0);
    const reserve = logo ? size + 8 : 0;
    paintLines(g, lines(sourceText(source), width - reserve), x + reserve, top, width - reserve, 400, palette.mutedText);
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
      g.beginPath(); g.moveTo(cx - 10, cy - 14); g.lineTo(cx + 10, cy - 14);
      g.lineTo(cx + 10, cy + 14); g.lineTo(cx, cy + 6); g.lineTo(cx - 10, cy + 14); g.closePath();
      g.stroke(); if (selected) g.fill();
    } else if (kind === 'share') {
      g.beginPath(); g.moveTo(cx, cy + 5); g.lineTo(cx, cy - 15); g.moveTo(cx - 8, cy - 7);
      g.lineTo(cx, cy - 15); g.lineTo(cx + 8, cy - 7); g.moveTo(cx - 14, cy);
      g.lineTo(cx - 14, cy + 15); g.lineTo(cx + 14, cy + 15); g.lineTo(cx + 14, cy); g.stroke();
    } else if (kind === 'report') text(g, '!', cx, cy + size * .36, { size, align: 'center' });
    else if (kind === 'stop') { rr(g, cx - r * .65, cy - r * .65, r * 1.3, r * 1.3, 3); g.fill(); }
    else if (kind === 'play') { g.beginPath(); g.moveTo(cx - r * .6, cy - r); g.lineTo(cx + r, cy); g.lineTo(cx - r * .6, cy + r); g.closePath(); g.fill(); }
    else glyph(g, kind, cx, cy, r, '#fff');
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
  function toolbar(kind, read, x, right, top, columns) {
    const isPlaylist = kind === 'playlist', items = isPlaylist ? ['bookmark', 'share', 'report'] : ['share', 'report'];
    return items.map((type, i) => {
      const column = i % columns, row = Math.floor(i / columns), count = Math.min(columns, items.length - row * columns);
      const bx = right - (count - column - .5) * target - (count - column - 1) * gap;
      const by = top + row * (target + gap) + target / 2;
      const callback = `${type === 'share' ? 'share' : 'report'}${isPlaylist ? 'Playlist' : 'Song'}`;
      const blocked = () => !read()?.id || (type === 'bookmark' ? !callable('setSaved') || typeof read().saved !== 'boolean'
        : type === 'report' ? !reportAvailable(read, callback) : !callable(callback));
      const action = (p, input) => {
        if (blocked()) return;
        if (type === 'bookmark') invoke(actions.setSaved, read().id, !read().saved, p, input);
        else if (type === 'share') invoke(actions[callback], read().id, p, input);
        else selectPresentation({ overlay: { kind: `${kind}-report` } });
      };
      return icon(`preview-${isPlaylist ? '' : 'song-'}${type}`, type, type === 'bookmark' ? 'Bookmark' : type === 'share' ? 'Share' : 'Report',
        bx, by, read, action, blocked, () => type === 'bookmark' && read().saved === true, () => [read().id, read().saved]);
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
  function headerLayout(record, width, isPlaylist) {
    const art = 2 * target, adjacent = width - art - gap, count = isPlaylist ? 3 : 2;
    const compact = m.id === 'vr' || adjacent < count * target + (count - 1) * gap;
    // VR keeps the independent action column even after its panels widen.
    // A wrapped action band must not push identity below the cover. In compact
    // headers the native actions form their own far-right column; text starts
    // at the cover top. Its two non-interactive gutters each use half the gap;
    // native action targets still retain the full profile gap between rows.
    const columns = compact ? 1 : count, textX = art + (compact ? gap / 2 : gap);
    const beside = width - textX - (compact ? target + gap / 2 : 0);
    const band = Math.ceil(count / columns) * (target + gap) - gap;
    const title = titleLayout(isPlaylist ? record.name : record.title, beside, m);
    const metadata = isPlaylist ? [record.creator, record.length] : [record.artist, sourceText(record.source), record.length, record.unavailableReason];
    const metadataLines = metadata.flatMap((value, index) => value == null || value === '' ? [] :
      lines(value, beside - (!isPlaylist && index === 1 && record.source?.logo ? size + 8 : 0)));
    const titleH = Math.max(title.size * 1.3, title.lines.length * title.size * 1.3);
    const textTop = compact ? 0 : band + gap, metaTop = textTop + titleH + 8;
    const h = Math.max(art, band, metaTop + metadataLines.length * pitch);
    return { art, beside, columns, band, title, textX, textTop, metaTop, metadataLines, h };
  }
  function header(kind, read, width) {
    const isPlaylist = kind === 'playlist', layout = headerLayout(read(), width, isPlaylist);
    return { height: layout.h, make: (x, y, W, H) => {
      const top = y - H / 2, left = x - W / 2, tx = layout.textX;
      const words = plate(`preview-${isPlaylist ? 'playlist' : 'song-editor'}-header`, x, y, W, H, g => {
        const record = read(), live = headerLayout(record, W, isPlaylist);
        live.title.lines.forEach((line, i) => text(g, line, tx, live.textTop + live.title.size * (.95 + i * 1.3),
          { size: live.title.size, color: palette.text, max: live.beside }));
        if (isPlaylist) paintLines(g, live.metadataLines, tx, live.metaTop, live.beside);
        else {
          let at = live.metaTop;
          const metadata = [record.artist, sourceText(record.source), record.length, record.unavailableReason];
          for (const [index, value] of metadata.entries()) {
            if (value == null || value === '') continue;
            const logo = index === 1 && record.source?.logo;
            const reserve = logo ? size + 8 : 0, copy = lines(value, live.beside - reserve);
            if (logo) coverRect(g, logo, tx, at, size, size, 0);
            paintLines(g, copy, tx + reserve, at, live.beside - reserve);
            at += copy.length * pitch;
          }
        }
      }, undefined, () => { const r = read(); return [r.name, r.title, r.creator, r.artist, r.length, r.unavailableReason, ...sourceValues(r.source)]; });
      const cover = plate(isPlaylist ? 'preview-cover' : 'preview-song-cover', left + layout.art / 2, top + layout.art / 2,
        layout.art, layout.art, (g, W, H) => {
          const r = read(); coverRect(g, r.artwork, 0, 0, W, H, 12);
          historyCircle(g, W, 0, isPlaylist ? r.completed : r.playedBefore);
        }, undefined, () => [read().artwork, isPlaylist ? read().completed : read().playedBefore]);
      const parts = [words, cover, ...toolbar(kind, read, x, left + W, top, layout.columns)];
      return parts;
    } };
  }
  function descriptionSpec(kind, read, width) {
    if (!read().description) return null;
    const copy = lines(read().description, width), h = Math.max(target, 24 + Math.min(2, copy.length) * pitch);
    return { height: h, make: (x, y, W, H) => {
      const it = plate(`preview-${kind}-description`, x, y, W, H, (g, W) => {
        const all = lines(read().description, W), shown = all.slice(0, 2);
        if (all.length > 2) shown[1] = `${lines(shown[1], W - size * 2)[0] ?? ''}...`;
        paintLines(g, shown, 0, 12, W);
      }, p => { if (!p.disabled) selectPresentation({ overlay: { kind: `${kind}-description` } }); },
      () => [read().description], busy);
      hoverTip(kit, it, 'Read More'); return [it];
    } };
  }
  function rowLayout(record, width) {
    // Keep at least a native target-width copy column beside the cover. Narrow
    // hosts place Preview below the copy instead of squeezing text or hit floors.
    const audio = record.audioPreview != null, stacked = audio && width < 3 * target + 2 * gap + 32;
    const editW = audio && !stacked ? width - target - gap : width;
    const art = target, textW = Math.max(1, editW - art - gap - 32);
    const title = lines(`${record.overridden ? '• ' : ''}${record.title ?? ''}`, textW, 700);
    const detail = lines([record.artist, record.length].filter(value => value != null && value !== '').join(' · '), textW);
    const source = lines(sourceText(record.source), textW - (record.source?.logo ? size + 8 : 0));
    const copyH = Math.max(target + 24, 24 + (title.length + detail.length + source.length) * pitch);
    return { art, textW, title, detail, audio, stacked, editW, copyH, h: copyH + (stacked ? target + gap : 0) };
  }
  function songRow(index, width) {
    const read = () => playlistRecord().songs[index], layout = rowLayout(read(), width);
    return { height: layout.h, make: (x, y, W, H, viewport) => {
      const split = layout.copyH > viewport.h, left = x - W / 2;
      const editX = left + layout.editW / 2, editY = y - H / 2 + layout.copyH / 2;
      const select = (p, input) => { if (!p.disabled) selectPresentation({ song: read().id, overlay: null }, p, input); }
      const it = plate(`preview-song-${read().id}${split ? '-copy' : ''}`, editX, editY, layout.editW, layout.copyH, (g, W, H) => {
        const r = read(), tx = 16 + layout.art + gap;
        // The measured copy uses the reserved edit width, never the audio target.
        rowBackground(g, W, H); coverRect(g, r.artwork, 16, 12, layout.art, layout.art, 12);
        historyCircle(g, 16 + layout.art, 12, r.playedBefore);
        const title = lines(`${r.overridden ? '• ' : ''}${r.title ?? ''}`, layout.textW, 700);
        const detail = lines([r.artist, r.length].filter(value => value != null && value !== '').join(' · '), layout.textW);
        paintLines(g, title, tx, 12, layout.textW, 700);
        const at = 12 + title.length * pitch;
        paintLines(g, detail, tx, at, layout.textW, 400, palette.mutedText);
        sourcePaint(g, r.source, tx, at + detail.length * pitch, layout.textW);
      }, split ? undefined : select, () => { const r = read(); return [r.title, r.artist, r.length, r.artwork, r.skipped, r.overridden, r.playedBefore, ...sourceValues(r.source)]; },
      () => false, () => [{ baseFade: read().skipped ? .5 : 1, greyed: read().skipped }]);
      const parts = [it], control = split ? plate(`preview-song-${read().id}`, editX, editY, layout.editW, target, () => {}, select) : it;
      if (split) parts.push(control);
      hoverTip(kit, control, () => `${typeof read().playedBefore === 'boolean' ? read().playedBefore ? 'Played before · ' : 'Not played before · ' : ''}Click to change`);
      if (layout.audio) parts.push(audioButton(`preview-song-row-preview-${read().id}`, read,
        layout.stacked ? x : left + W - target / 2,
        layout.stacked ? y + H / 2 - target / 2 : y, target, target));
      return parts;
    } };
  }
  function skippedCountSpec(read, width) {
    const copy = () => Number.isFinite(read().unavailableSkippedCount) ? `${read().unavailableSkippedCount} songs unavailable / skipped` : null;
    if (copy() === null) return null;
    return { height: lines(copy(), width).length * pitch, make: (x, y, W, H) => [
      plate('preview-unavailable-count', x, y, W, H,
        g => paintLines(g, lines(copy(), W), 0, 0, W, 400, palette.mutedText), undefined, () => [copy()])
    ] };
  }
  function playlist(x, w, top, bottom) {
    frame('preview-playlist', x, w, top, bottom);
    const width = w - 48, specs = [header('playlist', playlistRecord, width)];
    const description = descriptionSpec('playlist', playlistRecord, width); if (description) specs.push(description);
    specs.push({ height: rowH, make: (x, y, W, H) => {
      const it = plate('preview-workout-cta', x, y, W, H, (g, W, H) => {
        rr(g, 0, 0, W, H, H / 2); g.fillStyle = palette.cta; g.fill();
        text(g, view().start.label, W / 2, H / 2 + BODY * .36, { size: BODY, align: 'center', color: palette.ctaText, max: W - 32 });
      }, (p, input) => { if (!p.disabled) invoke(actions.start, playlistRecord().id, p, input); },
      () => [view().start.label], () => busy() || !view().start.enabled || !callable('start'));
      hoverTip(kit, it, () => view().start.reason ?? view().start.label); return [it];
    } });
    if (callable('shuffle') || playlistRecord().shuffled != null) specs.push({ height: target, make: (x, y, W) => [
      icon('preview-shuffle', 'shuffle', 'Shuffle Playlist', x + W / 2 - target / 2, y, playlistRecord,
        (p, input) => invoke(actions.shuffle, playlistRecord().id, p, input), () => !callable('shuffle'),
        () => playlistRecord().shuffled === true) ] });
    const songs = playlistRecord().songs.map((_, i) => songRow(i, width));
    const count = skippedCountSpec(playlistRecord, width), rows = count ? [count, ...songs] : songs;
    const fixedHeight = specs.reduce((height, spec) => height + spec.height, 0) + Math.max(0, specs.length - 1) * gap;
    const start = top + 24 + fixedHeight + gap, firstSongTop = start + (count ? count.height + gap : 0);
    if (firstSongTop + (songs[0]?.height ?? rowH) <= bottom - 24 - target - gap) {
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
  function previewControl() {
    return { height: target, make: (x, y, W, H) => [audioButton('preview-song-preview', song, x, y, W, H)] };
  }
  function editor(x, w, top, bottom) {
    frame('preview-song-editor', x, w, top, bottom);
    const width = w - 48, id = song().id, specs = [header('song', song, width)];
    if (song().audioPreview != null) specs.push(previewControl());
    const description = descriptionSpec('song', song, width); if (description) specs.push(description);
    specs.push((x, y, W, H) => [false, true].map((skip, i) => {
      const half = (W - gap) / 2;
      return plate(`preview-song-${skip ? 'skip' : 'play'}`, x + (i ? 1 : -1) * (half + gap) / 2, y, half, H, (g, W, H) => {
        rowBackground(g, W, H); text(g, skip ? 'Skip Song' : 'Play Song', W / 2, H / 2 + size * .36,
          { size, align: 'center', max: W - 24, color: song().skipped === skip ? palette.highlight : palette.text });
      }, (p, input) => { if (!p.disabled) invoke(actions.setSongSkipped, id, skip, p, input); },
      () => [song().skipped, song().playEnabled], () => busy() || !callable('setSongSkipped') || (!skip && !song().playEnabled));
    }), setting('preview-song-difficulty', () => song().settings,
      callable('setSongDifficulty') ? (value, p, input) => actions.setSongDifficulty(id, value, p, input) : undefined),
    setting('preview-song-charts', () => song().settings,
      callable('setSongCharts') ? (value, p, input) => actions.setSongCharts(id, value, p, input) : undefined, true));
    const resetLines = lines('Reset to playlist settings', width - 40, 700);
    specs.push({ height: Math.max(rowH, 32 + resetLines.length * pitch), make: (x, y, W, H) => [
      plate('preview-song-reset', x, y, W, H, g => { rowBackground(g, W, H); paintLines(g, resetLines, 20, (H - resetLines.length * pitch) / 2, W - 40, 700); },
        (p, input) => { if (!p.disabled) invoke(actions.usePlaylistSettings, id, p, input); },
        () => [song().overridden], () => busy() || !callable('usePlaylistSettings')) ] });
    const closeTop = bottom - 24 - target;
    list('preview-editor', x, w, top + 24, specs, rowH, 'preview-song-editor', { bottom: bottom - target - gap });
    // Parent list reserves its arrows; the close is independently reachable at the bottom.
    plate('preview-song-close', x, closeTop + target / 2, width, target, (g, W, H) => {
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
    const copy = lines(overlayRecord()?.description, w - 48);
    const specs = [{ height: Math.max(pitch, copy.length * pitch), make: (x, y, W, H) => [
      plate('preview-description-copy-text', x, y, W, H, g => paintLines(g, lines(overlayRecord()?.description, W), 0, 0, W),
        undefined, () => [overlayRecord()?.description]) ] }];
    list('preview-description-copy', x, w, top + 24, specs, pitch, 'preview-description', { bottom: bottom - target - gap });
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
  const descriptionShape = (record, width) => record?.description ? Math.min(2, lines(record.description, width).length) : 0;
  function playlistShape(snapshot, innerWidth) {
    const r = snapshot.playlist;
    return [headerLayout(r, innerWidth, true).h, descriptionShape(r, innerWidth), skippedCountSpec(() => r, innerWidth)?.height ?? 0, callable('shuffle') || r.shuffled != null,
      ...r.songs.flatMap(record => [rowLayout(record, innerWidth).h, record.audioPreview != null])];
  }
  function editorShape(snapshotSong, innerWidth) {
    if (!snapshotSong) return [];
    return [headerLayout(snapshotSong, innerWidth, false).h, descriptionShape(snapshotSong, innerWidth), snapshotSong.audioPreview != null,
      lines('Reset to playlist settings', innerWidth - 40, 700).length];
  }
  return { playlist, editor, description, report, playlistShape, editorShape };
}
