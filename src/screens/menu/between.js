// @ts-check
// Between-song BODY: host phase/copy/capabilities, native presentation only.
import { part, T, FONT, rr, glyph, coverDisc, wrapLines, palette, disableTarget,
  movingPart, scrollMotion, attachScrollTicker, homeV2Chevron } from '../../menu-kit/index.js';

const PAD = 25, INK = 20;
const ICONS = { retry: 'restart', skipSong: 'skip', exitWorkout: 'quit' };
const NAMES = { retry: 'between-retry', skipSong: 'between-skip', exitWorkout: 'between-exit' };
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

/**
 * @param {{kit:object,menu?:object}} context Existing host kit/runtime only.
 * @param {{model:import('./between-contracts.js').BetweenModel,actions:import('./between-contracts.js').BetweenActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createBetweenScreen({ kit, menu = kit.menu }, { model, actions }) {
  let current, removed = false, revealed = false, revealOptions, offset = 0;
  const measure = document.createElement('canvas').getContext('2d');
  const widthOf = (value, size, weight = 700) => { measure.font = `${weight} ${size}px ${FONT}`; return measure.measureText(value ?? '').width; };
  // wrapLines handles words; the small second pass keeps an unbroken host token
  // readable at its live role rather than silently clipping it or lowering a floor.
  function lines(value, width, size, weight = 400) {
    if (value == null || value === '') return [];
    const out = [];
    for (const line of wrapLines(measure, value, width, { size, weight })) {
      let chunk = '';
      for (const char of Array.from(line)) {
        if (chunk && widthOf(chunk + char, size, weight) > width) { out.push(chunk); chunk = ''; }
        chunk += char;
      }
      if (chunk) out.push(chunk);
    }
    return out;
  }
  function geometry(s) {
    const m = kit.metrics, L = kit.layout, c = L.centre, mobile = m.id === 'mobile';
    const w = mobile ? c.w : Math.min(900, L.width - 2 * L.inset, m.id === 'vr' ? c.w : 900);
    const inner = w - PAD * 2, secondary = Math.round((m.BODY + m.TEXT_MIN) / 2), nodes = [], footer = [];
    function ink(value, x, baseline, width, size, weight = 400, tone = 'text', align = 'left') {
      return lines(value, width, size, weight).map((text, i) => ({ text, x, y: baseline + i * size * 1.3, size, weight, tone, align }));
    }
    const bottomInk = copy => Math.max(0, ...copy.map(line => line.y + line.size * .3));
    // The heading may use the width the position label leaves free (300 floor), and
    // never less than its two-line width, so a long status heading wraps to at most 2 lines.
    const labelW = s.positionLabel ? widthOf(s.positionLabel, secondary, 400) + 30 : 0;
    const words = s.heading ? String(s.heading).split(/\s+/) : [];
    const twoLineW = Math.min(...words.map((_, i) => Math.max(widthOf(words.slice(0, i).join(' '), m.H3), widthOf(words.slice(i).join(' '), m.H3))));
    const headingW = s.heading ? Math.min(widthOf(s.heading, m.H3), inner - INK * 2, Math.max(300, inner - INK * 2 - labelW, twoLineW + 1)) : 0;
    const headerLines = [...ink(s.heading, INK, 47, Math.max(m.H3, headingW), m.H3, 700),
      ...ink(s.positionLabel, inner - INK, 47, inner - INK * 2 - headingW - (headingW ? 30 : 0), secondary, 400, 'muted', 'right')];
    const headerH = Math.max(65, bottomInk(headerLines) + 12);
    nodes.push({ key: 'between-header', x: c.x, top: 25, w: inner, h: headerH, lines: headerLines });
    const songTop = Math.max(95, 25 + headerH + 5);
    const title = ink(s.song.title, 108, 54, inner - 128, m.H2, 700);
    const subtitleBase = 94 + Math.max(0, title.length - 1) * m.H2 * 1.3;
    const songLines = [...title, ...ink(s.song.subtitle, 108, subtitleBase, inner - 128, secondary, 400, 'muted')];
    const songH = Math.max(130, bottomInk(songLines) + 24);
    nodes.push({ key: 'between-song', x: c.x, top: songTop, w: inner, h: songH, fill: true, disc: true, artwork: s.song.artwork, lines: songLines });
    const error = s.phase === 'error', shift = error ? 50 : 0, progressTop = Math.max(250, songTop + songH + 25);
    const percentW = s.status.percent == null ? 0 : Math.min(160, (inner - shift - 40) * .3);
    const label = ink(s.status.label, INK + shift, 43, inner - shift - 40 - percentW - (percentW ? 20 : 0), m.BODY, 700, error ? 'error' : 'text');
    const percent = ink(s.status.percent, inner - INK, 43, percentW || 1, m.BODY, 700, error ? 'muted' : 'highlight', 'right');
    const trackY = Math.max(64, bottomInk([...label, ...percent]) + 8);
    // The queued hint (queue position and wait) is key copy: BODY on every surface.
    const hintSize = m.id === 'vr' || s.phase === 'queued' ? m.BODY : m.TEXT_MIN;
    const hintBaseline = m.id === 'vr' ? trackY + 16 + m.TARGET_GAP + hintSize : 118 + trackY - 64;
    const hint = ink(s.status.hint, INK + shift, hintBaseline, inner - shift - 40, hintSize, 400, 'muted');
    const progressH = Math.max(130, bottomInk([...label, ...percent, ...hint]) + 4, trackY + 16);
    nodes.push({ key: 'between-progress', x: c.x, top: progressTop, w: inner, h: progressH,
      lines: [...label, ...percent, ...hint], error, track: s.phase === 'queued' ? undefined : { x: INK + shift, y: trackY, w: inner - shift - 40, value: s.status.progress } });
    let contentEnd = progressTop + progressH;
    if (s.lastSong != null) {
      const statsTop = Math.max(395, contentEnd + 15), groupW = s.lastSong.group ? Math.min(200, inner * .4) : 0;
      const statsHeading = [...ink(s.lastSong.heading, INK, Math.max(22, m.TEXT_MIN * .95), inner - 40 - groupW - (groupW ? 20 : 0), m.TEXT_MIN, 700, 'muted'),
        ...ink(s.lastSong.group, inner - INK, Math.max(22, m.TEXT_MIN * .95), groupW || 1, m.TEXT_MIN, 400, 'muted', 'right')];
      const statsHeaderH = Math.max(38, bottomInk(statsHeading) + 8);
      nodes.push({ key: 'between-stats-heading', x: c.x, top: statsTop, w: inner, h: statsHeaderH, lines: statsHeading, divider: true });
      const cols = mobile ? 1 : 3, cellW = (inner - 40) / cols;
      let rowTop = statsTop + statsHeaderH;
      for (let start = 0; start < s.lastSong.stats.length; start += cols) {
        const row = s.lastSong.stats.slice(start, start + cols).map((stat, i) => {
          const labels = ink(stat.label, 0, 36, cellW - 16, m.TEXT_MIN, 400, 'muted');
          const valueBase = Math.max(78, bottomInk(labels) + m.BODY * .95 + 8);
          const copy = [...labels, ...ink(stat.value, 0, valueBase, cellW - 16, m.BODY, 700, stat.emphasis === true ? 'highlight' : 'text')];
          return { key: `between-stat-${stat.id}`, x: c.x - inner / 2 + INK + cellW * (i + .5), top: rowTop, w: cellW, h: Math.max(82, bottomInk(copy) + 8), lines: copy };
        });
        const rowH = Math.max(...row.map(node => node.h));
        row.forEach(node => { node.h = rowH; nodes.push(node); });
        rowTop += rowH + (mobile ? m.TARGET_GAP : 0);
      }
      contentEnd = Math.max(statsTop + statsHeaderH, rowTop - (mobile && s.lastSong.stats.length ? m.TARGET_GAP : 0));
    }
    // A not-yet-converted song offers Skip + Exit; the host keeps polling meanwhile.
    // A host leaves Skip out (null) where it would break lock step (Radio, lobbies).
    const keys = (error ? ['retry', 'skipSong', 'exitWorkout'] : s.phase === 'queued' ? ['skipSong', 'exitWorkout'] : ['exitWorkout'])
      .filter(key => key === 'exitWorkout' || s.controls[key]);
    let size = m.BODY;
    const widthFor = key => Math.max(m.TARGET_MIN, Math.ceil(widthOf(s.controls[key]?.label, size)) + 100);
    if (error) while (size > m.TEXT_MIN && keys.reduce((sum, key) => sum + widthFor(key), 0) + (keys.length - 1) * m.TARGET_GAP > inner) size--;
    const measured = keys.map(widthFor), measuredTotal = measured.reduce((a, b) => a + b, 0) + (keys.length - 1) * m.TARGET_GAP;
    const phone = m.phonePortrait;
    const vertical = phone || (error && measuredTotal > inner);
    const widths = vertical ? keys.map(() => inner) : error ? measured : keys.map(() => (inner - PAD) / 2);
    if (vertical) size = m.BODY;
    const controls = keys.map((key, i) => {
      const copy = lines(s.controls[key]?.label, widths[i] - 96, size, 700);
      return { key, w: widths[i], size, copy, h: Math.max(m.TARGET_MIN, copy.length * size * 1.3 + 24), primary: key === 'retry' };
    });
    const footerH = vertical ? controls.reduce((sum, control) => sum + control.h, 0) + (keys.length - 1) * m.TARGET_GAP : Math.max(...controls.map(control => control.h));
    // VR body roles can exceed the authored flat budget without being oversized
    // for the actual centre. Reserve the measured footer before deciding to page.
    const h = phone ? L.height - 2 * L.inset : Math.min(c.h, m.id === 'vr' ? Math.max(650, contentEnd + m.TARGET_GAP + footerH + PAD) : 650);
    const y = phone ? L.top + L.height / 2 : Math.max(c.top + h / 2, Math.min(523, c.bottom - h / 2));
    const footerTop = phone || m.id === 'vr' ? h - PAD - footerH : Math.min(550, h - PAD - footerH);
    // A lone loading/ready Exit stays centred under the body.
    const rowW = error ? measuredTotal : widths.reduce((a, b) => a + b, 0) + (keys.length - 1) * PAD;
    let left = c.x - (vertical ? inner : rowW) / 2, controlY = footerTop;
    controls.forEach(control => {
      footer.push({ ...control, x: vertical ? c.x : left + control.w / 2, top: vertical ? controlY : footerTop, h: vertical ? control.h : footerH });
      if (vertical) controlY += control.h + m.TARGET_GAP; else left += control.w + (error ? m.TARGET_GAP : PAD);
    });
    const start = 25, room = footerTop - m.TARGET_GAP - start, scroll = !phone && contentEnd - start > room;
    const viewH = Math.max(m.TARGET_MIN, Math.min(contentEnd - start, room - (scroll ? m.TARGET_MIN + m.TARGET_GAP : 0)));
    const limit = Math.max(0, contentEnd - start - viewH), stops = [0];
    for (const node of nodes) for (let at = node.top - start; at < node.top + node.h - start; at += Math.max(m.TARGET_MIN, viewH - m.TARGET_GAP)) {
      const next = Math.min(limit, at); if (next > stops[stops.length - 1]) stops.push(next);
    }
    if (limit > stops[stops.length - 1]) stops.push(limit);
    const shape = JSON.stringify([s.playlistId, s.song.id, Object.values(m), c, w, h, y, scroll, viewH,
      nodes.map(node => [node.key, node.x, node.top, node.w, node.h]), footer.map(control => [control.key, control.x, control.top, control.w, control.h, control.size])]);
    return { m, x: c.x, y, top: y - h / 2, w, h, nodes, footer, footerTop, start, viewH, scroll, stops, shape };
  }
  function install(next, geo = geometry(next)) {
    const saved = offset; let candidate;
    try { candidate = buildBody(next, geo); if (revealed) candidate.reveal(revealOptions); }
    catch (error) { candidate?.remove(); offset = saved; throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function buildBody(initial, initialGeo) {
    let snapshot = initial, geo = initialGeo, dead = false, stopTick, motion;
    const before = new Set(kit.items), owned = [], bindings = [], motions = new Set(), moving = new Set(), m = geo.m;
    // Full-height phone Between intersects the ocean at normal menu depth (as Pause did).
    // Bring every layer and hit plane forward together; the kit scales pixels by depth.
    const bodyKit = m.phonePortrait ? { ...kit, add: spec => kit.add({ ...spec, depth: (spec.depth ?? 1.8) * .75 }) } : kit;
    const viewport = { x: geo.x - geo.w / 2 + PAD, y: geo.top + geo.start, w: geo.w - PAD * 2, h: geo.viewH };
    let fill = initial.status.progress, from = fill, started = performance.now();
    function retarget(next) {
      const target = next.status.progress;
      if (next.phase !== 'loading' || target == null || target < snapshot.status.progress || kit.reducedMotion) {
        from = fill = target;
      } else {
        if (target === snapshot.status.progress && next.status.progressLimit === snapshot.status.progressLimit) return;
        from = next.status.progressLimit == null ? Math.min(fill ?? 0, target) : fill ?? 0;
      }
      started = performance.now();
    }
    const blocked = key => {
      const control = snapshot.controls[key];
      return snapshot.busy !== false || snapshot.disabled !== false || !['loading', 'ready', 'error', 'queued'].includes(snapshot.phase)
        || control?.enabled !== true || control?.disabled !== false || !actions[key];
    };
    function remove() {
      if (dead) return; dead = true; stopTick?.();
      for (const it of owned) { disableTarget(menu, it, true); kit.remove(it); }
      motions.clear(); moving.clear(); bindings.length = 0;
    }
    function paintLines(g, copy) {
      for (const line of copy) T(g, line.text, line.x, line.y,
        { size: line.size, weight: line.weight, align: line.align, color: line.tone === 'muted' ? palette.mutedText : line.tone === 'error' ? palette.error : line.tone === 'highlight' ? palette.highlightText : palette.text });
    }
    try {
      const panel = part(bodyKit, 'between-panel', geo.x, geo.y, geo.w, geo.h, undefined, undefined, { v2Centre: true });
      geo.nodes.forEach((initialNode, index) => {
        const read = () => geo.nodes[index];
        const signature = () => [JSON.stringify({ ...read(), artwork: undefined }), read().artwork];
        const it = bodyKit.add({ kind: 'plate', noMat: true, panel, name: initialNode.key, x: initialNode.x,
          y: geo.top + initialNode.top + initialNode.h / 2, w: initialNode.w, h: initialNode.h, depth: 1.7,
          paintOnShow: true, // movingPart below does the first paint.
          draw: (g, W, H) => {
            const node = read();
            if (node.fill) { rr(g, 0, 0, W, H, 16); g.fillStyle = palette.rowFill; g.fill(); }
            if (node.disc && node.artwork != null) coverDisc(g, node.artwork, 54, 52, 34);
            if (node.error) glyph(g, 'warning', 38, 30, 18, palette.ctaText);
            if (node.track) {
              const track = node.track; rr(g, track.x, track.y, track.w, 16, 8); g.fillStyle = palette.progressTrack; g.fill();
              if (fill > 0) {
                g.save(); rr(g, track.x, track.y, track.w, 16, 8); g.clip();
                rr(g, track.x, track.y, track.w * fill, 16, 8); g.fillStyle = node.error ? palette.disabled : palette.highlight; g.fill(); g.restore();
              }
            }
            if (node.divider) { g.fillStyle = palette.divider; g.fillRect(INK, H - 1.5, W - INK * 2, 1.5); }
            paintLines(g, node.lines);
          } });
        if (initialNode.track) motions.add({ owner: it, tick(now) {
          const { progress: target, progressLimit: limit, percent } = snapshot.status;
          if (snapshot.phase !== 'loading' || target == null) return;
          const elapsed = Math.max(0, now - started);
          // Several host stages can finish together. Cap catch-up at half a bar per second.
          const duration = Math.max(240, (target - from) * 4000);
          const t = Math.min(1, elapsed / duration);
          let value = target;
          if (!kit.reducedMotion) {
            // Catch up to observations, then approach (never reach) the next checkpoint.
            if (t < 1) value = from + (Math.max(from, target) - from) * t * (2 - t);
            else if (percent == null && limit > target && limit <= 1) {
              const base = Math.max(from, target), wait = elapsed - duration;
              value = base + (limit - base) * (wait / (45000 + wait));
              if (Math.abs(value - fill) * initialNode.track.w < 0.25) return;
            }
            // Import can block rendering for hundreds of milliseconds. Don't spend
            // that whole interval on the first frame back.
            if (limit != null) value = Math.min(value, (fill ?? 0) + 0.04);
          }
          if (value === fill) return;
          fill = value; it.redraw();
        } });
        it.scrollViewports = [viewport]; it.betweenPhase = snapshot.phase;
        bindings.push({ it, read: signature, previous: signature(), node: index, move: movingPart({ kit: bodyKit, menu }, it, viewport, moving) });
      });
      geo.footer.forEach((initialControl, index) => {
        const read = () => geo.footer[index], signature = () => [JSON.stringify(read()), blocked(read().key)];
        const it = bodyKit.add({ kind: 'plate', noMat: true, panel, name: NAMES[initialControl.key], label: snapshot.controls[initialControl.key]?.label ?? '',
          x: initialControl.x, y: geo.top + initialControl.top + initialControl.h / 2, w: initialControl.w, h: initialControl.h, depth: 1.69,
          disabled: blocked(initialControl.key), onSelect: (actual, input) => {
            const key = read().key;
            if (!dead && !removed && !actual.disabled && !blocked(key)) actions[key]?.(snapshot.playlistId, snapshot.song.id, actual, input);
          }, draw: (g, W, H, item) => {
            const control = read(), color = item.disabled ? palette.disabled : control.primary ? palette.ctaText : palette.text;
            if (control.primary) item.fade = item.disabled ? 1 / .45 : 1;
            rr(g, 0, 0, W, H, Math.min(20, H / 2)); g.fillStyle = control.primary && !item.disabled ? palette.cta : palette.rowFill; g.fill();
            glyph(g, ICONS[control.key], 34, H / 2, 10, color);
            const first = (H - control.copy.length * control.size * 1.3) / 2 + control.size;
            control.copy.forEach((line, i) => T(g, line, W / 2 + 14, first + i * control.size * 1.3,
              { size: control.size, align: 'center', color }));
          } });
        disableTarget(menu, it, blocked(initialControl.key));
        bindings.push({ it, read: signature, previous: signature(), control: index });
      });
      const apply = (value, busy) => {
        const at = Math.floor(value), last = geo.stops.length - 1;
        const position = at >= last ? geo.stops[last] : geo.stops[at] + (geo.stops[at + 1] - geo.stops[at]) * (value - at);
        for (const b of bindings) if (b.move) { const node = geo.nodes[b.node]; b.move(node.x, geo.top + node.top + node.h / 2 - position, busy); }
      };
      motion = scrollMotion(menu, offset, geo.stops.length - 1, value => { offset = value; }, apply, motions, panel, { axis: 'y', viewports: [viewport], stops: geo.stops, owner: panel, depth: bindings.find(b => b.move)?.it.depth });
      if (geo.scroll) {
        const y = viewport.y + viewport.h + m.TARGET_GAP + m.TARGET_MIN / 2, stride = m.TARGET_MIN + m.TARGET_GAP;
        motion.arrows = [homeV2Chevron({ kit: bodyKit, menu }, 'between-body-up', geo.x - stride / 2, y, 'up', false, () => { if (!dead && !removed) motion.move(-1); }),
          homeV2Chevron({ kit: bodyKit, menu }, 'between-body-down', geo.x + stride / 2, y, 'down', false, () => { if (!dead && !removed) motion.move(1); })];
        motion.arrows.forEach(it => { it.panel = panel; moving.add(it); });
      }
      motion.reset(offset);
      for (const it of kit.items) if (!before.has(it) && !it.keep) owned.push(it);
      stopTick = attachScrollTicker(menu, motions, moving);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) owned.push(it);
      remove(); throw error;
    }
    return { parts: owned, matches(nextGeo) { return geo.shape === nextGeo.shape; },
      update(next, nextGeo) {
        retarget(next);
        const disabled = bindings.map(b => b.it.disabled); snapshot = next; geo = nextGeo; motion.paint();
        bindings.forEach((b, i) => {
          b.it.betweenPhase = snapshot.phase;
          if (b.control != null) { const key = geo.footer[b.control].key; disableTarget(menu, b.it, blocked(key)); b.it.label = snapshot.controls[key]?.label ?? ''; }
          const signature = b.read();
          if (!same(signature, b.previous) || disabled[i] !== b.it.disabled) { b.previous = signature; b.it.redraw(); }
        });
      }, reveal(options) { if (!dead) kit.reveal(owned, options); }, remove };
  }
  function update(next) {
    if (removed) return;
    const geo = geometry(next);
    if (current.matches(geo)) current.update(next, geo); else install(next, geo);
    model = next;
  }
  // Rotation can change the phone frame while the host stays on the same snapshot.
  function resize() {
    if (!removed && !menu.xr?.active) {
      const geo = geometry(model);
      if (!current.matches(geo)) install(model, geo);
    }
  }
  install(model);
  const phoneWindow = menu.xr?.active ? null : globalThis.window;
  phoneWindow?.addEventListener('resize', resize);
  return { get parts() { return current.parts; },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update,
    remove() { if (!removed) { removed = true; phoneWindow?.removeEventListener('resize', resize); current.remove(); } } };
}
