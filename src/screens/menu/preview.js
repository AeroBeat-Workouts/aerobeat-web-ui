// @ts-check
import { drawPlaylistAward, turn } from './results-playlist.js';
import { rouletteArrowY } from './roulette-layout.js';
// Native Preview body; the supplied host kit, services and persistent bars outlive it.
import { part, text, FONT, wrapLines, rr, glyph, coverRect, rowBackground, palette, toggle,
  panelSwitcher, hoverTip, disableTarget, movingPart, scrollMotion, profileIcon,
  homeV2Chevron, strokeWidth, lockBadgeLayout, crownBadge, PANEL_FRAME_OUTSET } from '../../menu-kit/index.js';
import { createPreviewContent } from './preview-content.js';
import { drawPreviewModeIcon, modeDurations } from './preview-mode-icons.js';
import { workoutGrade } from './workout-grade.js';

const modeIcon = choice => {
  const kind = String(choice.icon ?? choice.label).toLowerCase();
  return kind === 'mixed' ? 'mix' : ['flow', 'boxing', 'mix'].includes(kind) ? kind : null;
};
const hasTheme = theme => Boolean(theme && theme.available !== false && theme.name?.trim());
const selectedMix = choices => choices.some(choice => choice.selected && modeIcon(choice) === 'mix');
// Mix highlights both signs, but leaving Mix for either individual mode is a new selection too.
const modeStarted = (choices, prior, choice) => selectedMix(choices) ? !selectedMix(prior)
  : choice.selected && !prior.some(c => c.id === choice.id && c.selected);
// Coupled highlights/art are presentation only; supplied host selected flags stay untouched.
const presentedModeSelected = (choices, choice) => Boolean(choice.selected ||
  (selectedMix(choices) && ['flow', 'boxing'].includes(modeIcon(choice))));

const TABS = [{ key: 'results', label: 'Scoreboard' }, { key: 'workout', label: 'Settings' }, { key: 'playlist', label: 'Playlist' }];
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
const SPAWNS = ['off', 'half', 'full'];
const spawnLabel = value => value[0].toUpperCase() + value.slice(1);
const MODIFIER_COPY = {
  video: { title: 'Video', tip: 'Show videos during your workout' },
  'one-handed': { title: 'One-handed' },
  'early-spawn': { title: 'Early Spawn' },
  'lane-changes': { title: 'Lane Changes' },
  obstacles: { title: 'No Obstacles', tip: 'Removes dodge obstacles to make an easier workout' },
  'no-bombs': { title: 'No Bombs', tip: 'No bombs to avoid in your workout' },
  'knee-strikes': { title: 'Knee Strikes', tip: 'Reach up to grab the rings, then SMASH your knee on the incoming strike target' },
  'playback-speed': { title: 'Playback Speed', tip: 'Change the song speed for an extra fast or slower workout' },
};
const isSeated = c => /^seated(?:\s+mode)?$/i.test(c.label?.trim() ?? '');
const modifierTitle = c => isSeated(c) ? 'Seated' : MODIFIER_COPY[c.kind]?.title ?? c.label;
const modifierTip = c => isSeated(c) ? 'Adjusts the workout for playing in a seated position'
  : c.kind === 'one-handed' ? HANDS.find(hand => hand.value === c.hand)?.tip ?? c.reason ?? ''
  : c.kind === 'lane-changes' ? LANES.find(option => option.value === c.lane)?.tip ?? c.reason ?? ''
    : MODIFIER_COPY[c.kind]?.tip ?? c.reason ?? c.detail ?? c.label;
const DIFFICULTIES = ['Auto', 'Easy', 'Medium', 'Hard', 'Expert', 'Expert+'];
const skippedTip = 'Skipped for BeatSaver song charts';
/** k5kbp (Derrick, Jan 1): a mapper chart plays in Flow, so its tip names only the current
 * choices it turns off: the mode, then lanes, then knee strikes. Other modifiers still apply. */
function flowTurnsOff(view) {
  const mode = view.modes?.find(c => c.selected)?.id;
  const lane = view.modifiers?.find(c => c.kind === 'lane-changes')?.lane;
  return [mode === 'boxing' && 'Boxing mode', mode === 'mixed' && 'Mix mode',
    ['90', '360'].includes(lane) && `${lane}° Lane Changes`,
    view.modifiers?.find(c => c.kind === 'knee-strikes')?.selected === true && 'Knee Strikes'].filter(Boolean);
}
/** Provider-neutral: any chart provider other than AeroBeat plays its own chart in Flow. */
function difficultyTip(provider, level, view, song) {
  const name = DIFFICULTIES[level], p = chartLabel(provider);
  if (provider === 'aerobeat') {
    if (!level) return 'Match songs to your skill level using generated AeroBeat charts.';
    return song ? null : `Set every song in this playlist to an AeroBeat ${name} generated chart`;
  }
  const off = flowTurnsOff(view), turnsOff = off.length ? ` Turns off: ${off.join(', ')}.` : '';
  if (song) return off.length ? `Play this song's ${p} ${name} chart in Flow.${turnsOff}` : `Play this song's ${p} ${name} chart.`;
  return `Set every song to ${p} ${name} if available, otherwise use AeroBeat ${name}.${off.length ? ` ${p} songs play in Flow.${turnsOff}` : ''}`;
}
const chartLabel = value => ({ aerobeat: 'AeroBeat', beatsaver: 'BeatSaver' })[value];
const PERIODS = [['weekly', 'Weekly'], ['allTime', 'All-time']];
const formatPoints = points => Number.isFinite(points) ? points.toLocaleString('en-US') : '—';

/**
 * @param {{kit:object,menu?:object}} context Existing native kit/runtime only.
 * @param {{model:import('./preview-contracts.js').PreviewModel,actions:import('./preview-contracts.js').PreviewActions}} options
 * @returns {{readonly parts:object[],reveal:Function,update:Function,remove:Function}}
 */
export function createPreviewScreen({ kit, menu = kit.menu }, { model, actions }) {
  let removed = false, revealed = false, revealOptions, current;
  const initialSong = model.station ? undefined : model.playlist.songs.find(s => s.id === model.initialSongId);
  let audience = 'personal', period = 'weekly';
  const ui = { tab: initialSong ? 'playlist' : model.initialPanel ?? 'results', song: initialSong?.id ?? null, overlay: null, offsets: {} };
  const measure = document.createElement('canvas').getContext('2d');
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
  function modifierLayout(choice, width, m) {
    const size = m.TEXT_MIN, pitch = size * 1.3, row = Math.max(m.TARGET_MIN, size * 2 + 28);
    const lane = choice.kind === 'lane-changes', hand = choice.kind === 'one-handed' || lane, speed = choice.kind === 'playback-speed' || choice.kind === 'early-spawn';
    // Reserve the native badge even while unlocked: value/state changes must not
    // move or replace compatible targets, and a locked value cannot hit its crown.
    const controlX = lockBadgeLayout(width, row, m).left - 12 - 27;
    measure.font = `700 ${size}px ${FONT}`;
    const valueLabels = hand ? (lane ? LANES : HANDS).map(option => option.label) : RATES.map(rate => `${rate}×`);
    const valueW = speed || hand ? Math.max(...valueLabels.map(value => measure.measureText(value).width)) : 0;
    const valueLeft = controlX - valueW / 2;
    const side = (speed || hand) && valueLeft - m.TARGET_GAP - 20 >= m.TARGET_MIN;
    const stacked = (speed || hand) && !side;
    const titleW = speed || hand ? side ? valueLeft - m.TARGET_GAP - 20 : controlX + 27 - 20 : controlX - 27 - m.TARGET_GAP - 20;
    const titles = wholeLines(modifierTitle(choice), titleW, size), titleH = titles.length * pitch;
    const h = Math.max(row, 40 + titleH + (stacked ? m.TARGET_GAP + pitch : 0));
    const valueTop = side ? (h - pitch) / 2 : h - 20 - pitch;
    return { titles, h, titleTop: (h - titleH - (stacked ? m.TARGET_GAP + pitch : 0)) / 2,
      controlX, valueTop, controlTop: valueTop + (pitch - m.TARGET_HAND) / 2, controlH: m.TARGET_HAND };
  }
  function themeLayout(width, m) {
    const controlX = modifierLayout({ kind: 'theme', label: 'Use Theme' }, width, m).controlX;
    const textW = controlX - 27 - 12 - 120, pitch = m.TEXT_MIN * 1.3;
    const lines = wholeLines('Use Theme', textW, m.TEXT_MIN);
    return { controlX, textW, lines, pitch, h: Math.max(m.TARGET_MIN, m.TEXT_MIN * 2 + 28, lines.length * pitch + 24) };
  }
  const accessibility = choice => choice.kind === 'one-handed' || isSeated(choice);
  function modeLayout(choices, width, m) {
    const order = choices.map((_, i) => i), rank = { flow: 0, mix: 1, boxing: 2 };
    if (order.length === 3 && order.every(i => modeIcon(choices[i]))) order.sort((a, b) => rank[modeIcon(choices[a])] - rank[modeIcon(choices[b])]);
    measure.font = `700 ${m.BODY}px ${FONT}`;
    const words = choices.map(choice => Math.ceil(Math.max(0, ...choice.label.split(/\s+/).map(word => measure.measureText(word).width))) + 1);
    // Fit whole bound-font words, art and crowns INSIDE the common center panel.
    // If one line cannot fit, keep Flow/Boxing together and center smaller Mix below.
    const records = order.map(i => {
      const choice = choices[i], kind = modeIcon(choice), small = kind === 'mix';
      const art = kind && !small ? 72 : 0, gap = art ? 8 : 0;
      const crown = choice.locked ? 128 - lockBadgeLayout(128, 128, m).left : 0;
      return { i, kind, small, art, gap, crown, min: Math.max(m.TARGET_MIN, 24 + art + gap + crown + words[i]) };
    });
    const mix = records.find(record => record.small);
    if (mix) for (const record of records) if (!record.small) record.min = Math.max(record.min, mix.min + m.TARGET_GAP);
    const required = row => Math.max(0, row.length - 1) * m.TARGET_GAP + row.reduce((sum, record) => sum + record.min, 0);
    let rows = [records];
    if (required(records) > width + .001) {
      const majors = records.filter(record => !record.small);
      rows = mix && records.length === 3 && majors.length === 2 && required(majors) <= width + .001
        ? [majors, [mix]] : records.map(record => [record]);
    }
    let top = 0;
    return rows.flatMap(row => {
      const extra = Math.max(0, width - required(row)), weights = row.reduce((sum, record) => sum + (record.small ? .8 : 1), 0);
      const plainMix = row.length === 1 && row[0].small;
      const laid = row.map(record => {
        const w = plainMix ? Math.min(width, Math.max(record.min, width * .38))
          : row.length === 1 ? width : record.min + extra * (record.small ? .8 : 1) / weights;
        const textX = 12 + record.art + record.gap, textW = w - 12 - record.crown - textX;
        const lines = record.kind ? wrapLines(measure, choices[record.i].label, textW, { size: m.BODY, weight: 700 })
          : wholeLines(choices[record.i].label, textW, m.BODY);
        return { ...record, w, textX, textW, lines, copyH: lines.length * m.BODY * 1.3 };
      });
      const rowH = Math.max(plainMix ? m.TARGET_MIN : Math.max(m.TARGET_MIN + 32, 128),
        ...laid.map(record => (Math.max(record.art, record.copyH) + 24) / (record.small && !plainMix ? .84 : 1)));
      let left = plainMix ? (width - laid[0].w) / 2 : 0;
      const positioned = laid.map(record => {
        const h = Math.max(m.TARGET_MIN, record.small && !plainMix ? rowH * .84 : rowH);
        const result = { ...record, h, x: left + record.w / 2, y: top + rowH / 2 };
        left += record.w + m.TARGET_GAP;
        return result;
      });
      top += rowH + m.TARGET_GAP;
      return positioned;
    });
  }
  function install(next) {
    const saved = { tab: ui.tab, song: ui.song, overlay: ui.overlay, offsets: { ...ui.offsets } };
    let candidate;
    try {
      if (ui.song && !next.playlist.songs.some(song => song.id === ui.song)) {
        ui.song = null;
        if (ui.overlay?.kind?.startsWith('song-')) ui.overlay = null;
        if (!ui.overlay && kit.metrics.id === 'mobile') ui.tab = 'workout';
      }
      candidate = buildBody(next); if (revealed) candidate.reveal(revealOptions);
    } catch (error) { candidate?.remove(); Object.assign(ui, saved); throw error; }
    const prior = current; current = candidate; prior?.remove();
  }
  function selectPresentation(patch, part, input) {
    if (Object.hasOwn(patch, 'song') && ui.song != null && patch.song !== ui.song && typeof actions.setSongPreview === 'function') {
      actions.setSongPreview(ui.song, false, part, input);
    }
    current.present(patch);
  }
  function buildBody(initial) {
    let view = initial, dead = false;
    const before = new Set(kit.items), owned = [], scopes = new Set(), modeAnimations = new Map();
    const reducedMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
    const makeScope = () => {
      const scope = { parts: [], bindings: [], motions: new Set(), moving: new Set(), hidden: null, dead: false };
      scopes.add(scope); return scope;
    };
    let baseScope = makeScope();
    const settingsScope = makeScope();
    let overlayScope = null, activeScope = baseScope;
    let bindings = baseScope.bindings, motions = baseScope.motions, moving = baseScope.moving;
    function inScope(scope, build) {
      const prior = activeScope, existing = new Set(kit.items);
      activeScope = scope; ({ bindings, motions, moving } = scope);
      try { return build(); }
      finally {
        for (const it of kit.items) if (!existing.has(it) && !it.keep) {
          scope.parts.push(it); if (!owned.includes(it)) owned.push(it);
        }
        activeScope = prior; ({ bindings, motions, moving } = prior);
      }
    }
    function suspend(scope, hidden) {
      if (hidden === !!scope.hidden) return;
      if (hidden) {
        // The mobile switcher still owns navigation while the body shows a song.
        const body = scope.parts.filter(it => !scope.switcher?.includes(it));
        scope.hidden = new Map(body.map(it => [it, { hidden: it.hidden, disabled: it.disabled }]));
        for (const it of body) { it.hidden = true; disableTarget(menu, it, true); }
      } else {
        for (const [it, state] of scope.hidden) { it.hidden = state.hidden; disableTarget(menu, it, state.disabled); }
        scope.hidden = null;
      }
    }
    function removeScope(scope) {
      if (!scope || scope.dead) return;
      scope.dead = true;
      for (const it of scope.parts) { disableTarget(menu, it, true); kit.remove(it); const at = owned.indexOf(it); if (at >= 0) owned.splice(at, 1); }
      scope.parts.length = 0; scope.bindings.length = 0; scope.motions.clear(); scope.moving.clear(); scope.hidden?.clear(); scope.hidden = null; scopes.delete(scope);
    }
    const ctx = { kit, menu }, m = kit.metrics, L = kit.layout;
    const { TEXT_MIN, BODY, H2, TARGET_MIN, TARGET_GAP } = m;
    const phone = Boolean(m.phonePortrait), narrow = m.id === 'mobile';
    const bottom = phone ? L.bottom - L.inset : L.centre.bottom, rowH = Math.max(TARGET_MIN, TEXT_MIN * 2 + 28);
    let top = L.centre.top, height = bottom - top;
    const slots = narrow ? [L.centre] : L.columns([420, 620, 420]);
    const workoutInner = (narrow ? slots[0].w : slots[1].w) - 48;
    function modePresentation(snapshot) {
      const records = modeLayout(snapshot.modes, workoutInner, m);
      return { records, h: Math.max(TARGET_MIN, ...records.map(record => record.y + record.h / 2)) };
    }
    const modeGeometry = modePresentation(view);
    let modesTop = L.centre.top;
    let tab = ui.tab;
    const song = () => view.playlist.songs.find(s => s.id === ui.song);
    function invoke(fn, ...args) { if (!dead && !removed && !view.busy) fn?.(...args); }
    const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
    function bind(it, read, disabled = () => false, state = () => []) {
      // plate() passes the first state into the part, so its first paint already has it.
      // Later state changes go through it.set() in refresh().
      bindings.push({ it, read, disabled, state, moving: false, previous: read(), previousState: state() });
      disableTarget(menu, it, disabled()); return it;
    }
    // Plates made for a scroll list skip their add() paint; the list paints them once.
    let listRows = null;
    function plate(name, x, y, w, h, draw, onSelect, read = () => [], disabled = () => false, state = () => [], extra = {}) {
      const scope = activeScope;
      const select = onSelect && ((p, input) => {
        if (!scope.dead && !scope.hidden && !dead && !removed && p.alive && !p.removing && !p.hidden && !p.disabled) onSelect(p, input);
      });
      const it = bind(part(kit, name, x, y, w, h, draw, select, { kind: 'plate', noMat: true, depth: 1.7, cropInShader: phone, paintOnShow: !!listRows, ...state()[0], ...extra }), read, disabled, state);
      listRows?.push(it); return it;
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
    function list(name, x, w, start, specs, itemH = rowH, ownerName = name, { peek = false, bottom: listBottom = bottom } = {}) {
      if (!specs.length) return;
      const inner = w - 48, arrowY = rouletteArrowY(listBottom, m);
      const heights = specs.map(spec => typeof spec === 'function' ? itemH : spec.height);
      let total = 0;
      const tops = heights.map((h, i) => { if (i) total += TARGET_GAP; const at = total; total += h; return at; });
      const allFit = total <= listBottom - 24 - start;
      const room = (allFit ? listBottom - 24 : arrowY - TARGET_MIN / 2 - TARGET_GAP) - start;
      let visible = 0, whole = 0;
      heights.forEach((h, i) => { if (tops[i] + h <= room) { visible++; whole = tops[i] + h; } });
      const viewport = { x: x - inner / 2, y: start, w: inner, h: Math.max(1, peek ? room : whole || room) };
      const limit = Math.max(0, total - viewport.h), stops = [0];
      heights.forEach((h, i) => {
        // Long informational copy can span windows; native controls remain whole
        // whenever enabled by movingPart's actual viewport/full-target guard.
        for (let at = tops[i]; at < tops[i] + h; at += Math.max(TARGET_MIN, viewport.h - Math.max(TARGET_GAP, H2 * 1.3, BODY * 1.3))) {
          const next = Math.min(limit, at); if (next > stops[stops.length - 1]) stops.push(next);
          if (h <= viewport.h) break; // A fitting row needs no intermediate stop between selectable songs.
        }
      });
      if (limit > stops[stops.length - 1]) stops.push(limit);
      const made = [];
      const entries = specs.map((spec, i) => {
        const y = start + tops[i] + heights[i] / 2;
        // Scrolling rows paint on their first move, with their clip and offset; not twice.
        const outer = listRows; listRows = made;
        let group;
        try { group = (typeof spec === 'function' ? spec : spec.make)(x, y, inner, heights[i], viewport); }
        finally { listRows = outer; }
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
        owner: [...kit.items].reverse().find(p => !before.has(p) && p.alive && !p.removing && p.name === ownerName), depth: 1.7 });
      const step = specs.every(spec => typeof spec === 'function') ? Math.max(1, visible) : 1;
      if (!allFit) motion.arrows = [homeV2Chevron(ctx, `${name}-up`, x - (TARGET_MIN + TARGET_GAP) / 2, arrowY, 'up', true, () => motion.move(-step)),
        homeV2Chevron(ctx, `${name}-down`, x + (TARGET_MIN + TARGET_GAP) / 2, arrowY, 'down', false, () => motion.move(step))];
      motion.reset(ui.offsets[name] ?? 0);
      // Rows outside the window still paint once now, as they did on add; deferred ones paint later.
      for (const it of made) if (it.alive && !it.tex && !it.pendingPaint && !it.queued) it.redraw();
    }
    function setting(name, read, action) {
      return (x,y,w,h) => [plate(name,x,y,w,h,(g,W,H) => {
        rowBackground(g,W,H);
        const {difficulty:d}=read(), y=H/2+TEXT_MIN*.36;
        text(g,'Difficulty',16,y,{size:TEXT_MIN,max:W/2-77});
        text(g,`${DIFFICULTIES[d==='auto'?0:d]} ● ${chartLabel(read().charts)??'AeroBeat'}`,W-16,y,{size:TEXT_MIN,align:'right',max:W*.56-77});
        for(let k=0;k<5;k++) {
          g.beginPath(); g.arc(W*.44+(k-2)*24,H/2,8,0,Math.PI*2);
          g.strokeStyle=palette.disabled; g.lineWidth=strokeWidth(2,m); g.stroke();
          if(k<d){g.fillStyle=palette.highlight;g.fill();}
        }
      },(p,input)=>selectPresentation({overlay:{kind:'difficulty'}},p,input),()=>[read().difficulty,read().charts],()=>view.busy||!action)];
    }
    function chooseDifficulty(x,w) {
      const track=song();
      const settings = () => song()?.settings ?? view.settings;
      // 2ggmz: the playlist picker honors the host's level mask too; only a song picker also needs beatsaverAvailable.
      const masked = level => settings().beatsaverDifficulties !== undefined && !settings().beatsaverDifficulties.includes(level);
      const blocked = (provider, level) => view.busy || typeof (track ? actions.setSongChoice : actions.setChoice) !== 'function'
        || (provider === 'beatsaver' && ((track && settings().beatsaverAvailable !== true) || masked(level)));
      const picker = panel('difficulty',x,w,()=>track?'Song difficulty':'Difficulty');
      const W=w-48, gap=TARGET_GAP, h=TARGET_MIN;
      const specs=[];
      // Station charts are always AeroBeat: BeatSaver is not offered there.
      for(const provider of view.station ? ['aerobeat'] : ['aerobeat','beatsaver']) {
        const logo=()=>view.playlist.providerIcons?.[provider];
        specs.push({height:Math.max(TARGET_MIN,Math.ceil(H2*1.6)),make:(x,y,W,H)=>{
          const label=plate('provider-'+provider,x,y,W,H,g=>{
            // Preserve the shared provider asset's dark-ink backing and white mark.
            coverRect(g,logo(),0,(H-H2*1.12)/2,H2*1.12,H2*1.12,0);
            text(g,chartLabel(provider),H2*1.5,H/2+H2*.35,{size:H2,max:W-H2*1.5});
          },undefined,()=>[logo()]);
          hoverTip(kit,label,()=>provider==='aerobeat'?"Generated charts for all difficulties. Choose 'Auto' to balance to your skill level"
            : [2,3,4,5].every(masked) ? (track ? `No ${chartLabel(provider)} chart for this song yet` : 'No song in this playlist has a BeatSaver chart yet')
            : [2,3,4,5].some(masked) ? `Charts hand curated by the BeatSaver community. Levels with no BeatSaver chart ${track ? 'for this song' : 'in this playlist'} are disabled`
            : "Charts hand curated by the BeatSaver community",{width:440});
          return [label];
        }});
        const levels=provider==='aerobeat'?[0,1,2,3,4,5]:[2,3,4,5];
        // AeroBeat's six levels take two rows of three so BeatSaver's Expert+ fits without scrolling in flat.
        const per=provider==='aerobeat'?3:2, cw=(W-gap*(per-1))/per;
        for(let row=0;row<levels.length;row+=per) specs.push({height:h,make:(x,y)=>levels.slice(row,row+per).map((level,j)=>{
          const value=level||'auto';
          const selected=()=>settings().charts===provider&&settings().difficulty===value;
          const option = plate(`${provider}-${level}`,x+(j-(per-1)/2)*(cw+gap),y,cw,h,(g,W,H,it)=>{
            rowBackground(g,W,H);
            if (it.tipFocused) {
              const line = strokeWidth(3, m);
              rr(g, line/2, line/2, W-line, H-line, 13);
              g.strokeStyle = palette.focus;
              g.lineWidth = line; g.stroke();
            }
            text(g,DIFFICULTIES[level],W/2,H/2+BODY*.36,{size:BODY,align:'center',max:W-16,color:blocked(provider, level)?palette.disabled:selected()?palette.highlightText:palette.text});
          },(p,input)=>{
            if (p.disabled || blocked(provider, level)) return;
            selectPresentation({ overlay: null }, p, input);
            if (track) invoke(actions.setSongChoice, track.id, value, provider, p, input);
            else invoke(actions.setChoice, value, provider, p, input);
          }, () => [blocked(provider, level),selected()], () => blocked(provider, level));
          // k5kbp: the song picker explains its mapper levels too; its AeroBeat levels keep no tip.
          if (!view.station && (!track || provider !== 'aerobeat')) {
            // VR clears the whole panel. The last desktop row has a 72px slot before Back.
            const placement = m.id === 'vr' ? { anchor: picker, width: 1000, gap: 8 }
              : narrow ? { width: Math.min(520, W) }
              : { anchor: back, width: 716, side: 'above', gap: 8, paddingY: 5 };
            hoverTip(kit, option, () => difficultyTip(provider, level, view, Boolean(track)), { ...placement, focusOutline: true });
          }
          return option;
        })});
      }
      // Native floors and gaps take priority over squeezing all rows into a short panel.
      const back = plate('difficulty-back',x,bottom-24-h/2,W,h,(g,W,H)=>{rowBackground(g,W,H);text(g,'Back',W/2,H/2+BODY*.36,{size:BODY,align:'center'});},(p,input)=>selectPresentation({overlay:null},p,input));
      list('preview-difficulty-options',x,w,top+78,specs,h,'difficulty',{bottom:bottom-h-gap});
    }
    function theme(x, y, W, H) {
      const it = plate('preview-theme', x, y, W, H, (g, W, H) => {
        rowBackground(g, W, H); const t = view.theme, on = t.enabled && !t.locked;
        g.save(); if (!on) g.filter = 'grayscale(1)'; coverRect(g, t.artwork, 16, 12, 88, H - 24, 10); g.restore();
        const layout = themeLayout(W, m), textTop = (H - layout.lines.length * layout.pitch) / 2;
        layout.lines.forEach((line, i) => text(g, line, 120, textTop + TEXT_MIN * .95 + i * layout.pitch,
          { size: TEXT_MIN, max: layout.textW }));
        toggle(g, layout.controlX - 27, (H - 30) / 2, on, { locked: t.locked });
      }, (p, input) => { if (!p.disabled && !view.theme.locked) invoke(actions.setUseTheme, !view.theme.enabled, p, input); },
      () => Object.values(view.theme), () => view.busy || view.theme.disabled || !actions.setUseTheme, () => [{ locked: view.theme.locked }]);
      it.label = 'Use Theme';
      hoverTip(kit, it, () => `Use the theme for this playlist : ${view.theme.name}`);
      return [it];
    }
    function results(x, w, boardTop = top, boardBottom = bottom) {
      const top = boardTop, bottom = boardBottom;
      const title = () => view.progress.boardTitle?.trim();
      const titled = Boolean(title()), cycle = titled && view.progress.boardCanCycle === true;
      const inner = w - 48, step = (inner + TARGET_GAP) / 3;
      const header = cycle ? Math.max(80, TARGET_MIN + TARGET_GAP + 8) : 80;
      const start = top + header, mid = cycle ? (header - TARGET_GAP + 8) / 2 : 40;
      if (!titled && !phone) panel('preview-results', x, w, () => 'Scoreboard');
      else {
        const titleW = cycle ? w - 2 * (12 + TARGET_MIN + 8) : inner;
        const drawTitle = (g, W) => {
          const { size, lines } = titleLayout(title() || 'Scoreboard', titleW, m);
          const count = Math.min(lines.length, Math.max(1, Math.floor((header - 8) / (size * 1.3))));
          for (let i = 0; i < count; i++) {
            const line = i === count - 1 && lines.length > count ? lines.slice(i).join(' ') : lines[i];
            text(g, line, W / 2, mid + (i - (count - 1) / 2) * size * 1.3 + size * .36,
              { size, align: 'center', max: titleW });
          }
        };
        if (phone) plate('preview-results', x, top + header / 2, w, header, drawTitle, undefined, () => [title()]);
        else bind(part(kit, 'preview-results', x, (top + bottom) / 2, w, height, drawTitle), () => [title()]);
        if (cycle) for (const [direction, delta] of [['left', -1], ['right', 1]]) {
          const disabled = () => view.busy || typeof actions.onBoardStep !== 'function';
          const arrow = homeV2Chevron(ctx, `preview-results-${direction}`, x + delta * (w / 2 - 12 - TARGET_MIN / 2),
            top + mid, direction, disabled(), () => invoke(actions.onBoardStep, delta));
          bind(arrow, () => [], disabled);
        }
      }
      // A station board keeps room below for its Weekly / All-time switch.
      const periodH = view.station ? TARGET_MIN + TARGET_GAP : 0;
      const bodyTop = start + TARGET_MIN + TARGET_GAP, bodyH = bottom - bodyTop - 24 - periodH;
      const boardDisabled = () => view.busy || Boolean(actions.signIn && audience === 'global');
      // Station boards rank total station points; guests keep the playlist sign-in rules.
      const stationRankings = () => audience === 'personal' || (audience === 'friends' && actions.signIn) ? null
        : view.station.stats?.leaderboards?.[audience]?.[period]?.map(row => [row.name, formatPoints(row.points), row.isSelf, row.rank, undefined, row.profileIconId]);
      const rankings = () => view.station ? stationRankings() : audience === 'global' ? view.progress.global
        : audience === 'friends' && !actions.signIn ? view.progress.friends : null;
      const tabFace = (g, W, H, label, active) => {
        if (active) rowBackground(g, W, H);
        text(g, label, W / 2, H / 2 + TEXT_MIN * .36, { size: TEXT_MIN, align: 'center',
          color: active ? palette.highlightText : palette.text, max: W - 4 });
        if (active) { g.fillStyle = palette.highlight; g.fillRect(12, H - m.STROKE_MIN, W - 24, m.STROKE_MIN); }
      };
      const periods = [];
      // A titled board keeps ten stable slots, so a date always tracks its painted score.
      function rowLayout(count) {
        const gap = Math.max(0, Math.min(TARGET_GAP / 2, bodyH / count - TEXT_MIN * 1.25));
        return { gap, h: Math.min(rowH, (bodyH + gap) / count - gap) };
      }
      const slots = rowLayout(10), tips = [];
      const tabs = ['Personal', 'Friends', 'Global'].map((label, i) => {
        const key = label.toLowerCase();
        const tab = plate(`preview-results-${key}`, x + (i - 1) * step, start + TARGET_MIN / 2,
          step - TARGET_GAP, TARGET_MIN, (g, W, H) => tabFace(g, W, H, label, key === audience), () => {
            audience = key;
            actions.onBoardAudience?.(key);
            for (const tip of tips) disableTarget(menu, tip.part, tip.disabled());
            disableTarget(menu, board, boardDisabled());
            // Global is read-only for guests, not unavailable. Keep its text at full opacity.
            board.fade = actions.signIn && audience === 'global' ? 1 / .45 : 1;
            tabs.forEach(t => t.redraw());
            board.redraw();
            for (const item of periods) { disableTarget(menu, item.it, item.disabled()); item.it.redraw(); }
          });
        tab.label = label;
        return tab;
      });
      const board = plate('preview-results-board', x, bodyTop + bodyH / 2, inner, bodyH, (g, W, H) => {
        const progress = view.progress;
        // Station boards are the top ten, plus the athlete when outside it.
        const rows = view.station ? rankings()?.slice(0, 11) : titled || audience === 'global' ? rankings()?.slice(0, 10) : rankings();
        if (view.station && !rows?.length) {
          stationStats(g, W, Math.min(H, TEXT_MIN * 18));
          return;
        }
        if (!rows?.length) {
          const h = Math.min(H, TEXT_MIN * 18);
          rowBackground(g, W, h);
          const center = (label, y, size, color) => text(g, label, W / 2, y * h, { size, color, align: 'center', max: W - 24 });
          const personal = audience === 'personal';
          const hasScore = personal && progress.best?.value != null;
          const copy = !hasScore && (progress.audienceCopy?.[audience] ?? (progress.kind !== 'scores' && !progress.empty ? progress : null));
          // Only legacy playlist snapshots may fall back to the playlist cover.
          const state = progress.completionState;
          const done = state == null && (!titled || progress.playlistBoard) ? view.playlist.completed
            : state === 'completed' ? true : state === 'not-completed' ? false : null;
          const showRing = personal && typeof done === 'boolean';
          const award = personal && progress.award;
          if (award?.grade) {
            const ring = Math.min(W * .82, h * .37);
            g.save(); g.translate(0, h * .205 - ring / 2);
            drawPlaylistAward(g, W, ring, Number.isFinite(award.accuracy) ? turn(award.accuracy) : null,
              award.feverKept === true, 0, award.grade);
            g.restore();
          } else if (showRing) {
            const scale = h * .011;
            g.save(); g.translate(W / 2, h * .205); g.scale(scale, scale);
            g.beginPath(); g.arc(0, 0, 16, 0, Math.PI * 2); g.fillStyle = palette.panelFill; g.fill();
            g.beginPath(); g.arc(0, 0, 11, 0, Math.PI * 2); g.strokeStyle = done ? palette.highlight : palette.mutedText; g.lineWidth = 2.4; g.stroke();
            if (done) {
              g.fillStyle = palette.highlight; g.fill(); g.strokeStyle = palette.panelFill;
              g.beginPath(); g.moveTo(-6, 0); g.lineTo(-1.5, 5); g.lineTo(7, -6); g.stroke();
            }
            g.restore();
          }
          if (copy && !copy.empty) {
            const title = wholeLines(copy.label, W - 24, BODY);
            const detail = wholeLines(copy.detail, W - 24, TEXT_MIN);
            const titleH = title.length * BODY * 1.3, detailH = detail.length * TEXT_MIN * 1.3;
            const copyTop = Math.max(showRing ? h * .42 : 12, (h - titleH - (detail.length ? TARGET_GAP : 0) - detailH) / 2);
            title.forEach((line, i) => text(g, line, W / 2, copyTop + BODY + i * BODY * 1.3,
              { size: BODY, color: palette.text, align: 'center' }));
            detail.forEach((line, i) => text(g, line, W / 2, copyTop + titleH + TARGET_GAP + TEXT_MIN + i * TEXT_MIN * 1.3,
              { size: TEXT_MIN, color: palette.mutedText, align: 'center' }));
          } else if (personal) {
            const completed = hasScore || done;
            center('Personal Best', completed ? .49 : .45, BODY, palette.text);
            if (completed) {
              text(g, progress.best?.value ?? 'Completed', W / 2, .685 * h, { size: m.H1, color: palette.highlightText, align: 'center', max: W - 24, score: true });
              const playlistDate = done && (!titled || progress.playlistBoard) ? view.playlist.completedOn : null;
              center(progress.best?.detail ?? playlistDate ?? '', .79, TEXT_MIN, palette.mutedText);
              center(progress.completions ?? '', .92, BODY, palette.text);
            } else {
              center('No results yet', .65, H2, palette.text);
              if (done === false) center(titled && !progress.playlistBoard ? 'Finish this song to score.' : 'Finish this playlist to score.', .8, TEXT_MIN, palette.mutedText);
            }
          }
          return;
        }
        const { gap, h } = titled ? slots : rowLayout(rows.length);
        rows.forEach(([name, score, self, rank, , iconId], i) => {
          g.save(); g.translate(0, i * (h + gap)); rowBackground(g, W, h);
          const color = self ? palette.highlightText : palette.text, y = h / 2 + TEXT_MIN * .36;
          g.font = `700 ${TEXT_MIN}px ${FONT}`;
          const scoreWidth = Math.min(g.measureText(score).width, W / 2 - 16);
          const labelWidth = W - 32 - scoreWidth - 8, position = String(rank ?? i + 1);
          const rankWidth = g.measureText(position).width, radius = Math.min(h * .4, TEXT_MIN * .65);
          const nameOffset = rankWidth + 2 * radius + 16;
          // Song, playlist and station boards: the athlete icon sits left of the name
          // (the catalogue default when the athlete has not chosen one).
          if (labelWidth - nameOffset >= TEXT_MIN) {
            text(g, position, 16, y, { size: TEXT_MIN, color });
            profileIcon(iconId, true).draw(g, 16 + rankWidth + 8 + radius, h / 2, radius);
            text(g, name, 16 + nameOffset, y, { size: TEXT_MIN, color, max: labelWidth - nameOffset });
          } else {
            text(g, `${position}   ${name}`, 16, y, { size: TEXT_MIN, color, max: labelWidth });
          }
          text(g, score, W - 16, y, { size: TEXT_MIN, align: 'right', color, max: W / 2 - 16, score: true });
          g.restore();
        });
      }, actions.signIn ? (p, input) => invoke(actions.signIn, p, input) : undefined,
      () => [view.progress, view.playlist.completed, view.playlist.completedOn, view.busy, view.station?.stats], boardDisabled);
      if (actions.signIn && audience === 'global') board.fade = 1 / .45;
      // Personal station record in the playlist Personal layout: grade ring first,
      // then Accuracy and Points on one row. Other tabs stay blank without rows.
      function stationStats(g, W, h) {
        const stats = view.station.stats;
        rowBackground(g, W, h);
        const at = (label, x, y, size, color, max = W - 24) => text(g, label, x, y, { size, color, align: 'center', max });
        if (audience !== 'personal' || !stats) return;
        const graded = Number.isFinite(stats.accuracy);
        if (graded) {
          // The playlist Personal grade ring; kept Fever paints its Fever ring.
          const ring = Math.min(W * .82, h * .37);
          g.save(); g.translate(0, h * .205 - ring / 2);
          drawPlaylistAward(g, W, ring, turn(stats.accuracy), stats.feverKept === true, 0, stats.grade ?? workoutGrade(stats.accuracy));
          g.restore();
        } else at('—', W / 2, h * .205 + m.H1 * .36, m.H1, palette.highlightText);
        for (const [label, value, x] of [['Accuracy', graded ? `${Math.round(stats.accuracy)}%` : '—', W * .27],
          ['Points', formatPoints(stats.points), W * .73]]) {
          at(label, x, .49 * h, BODY, palette.text, W * .46 - 8);
          text(g, value, x, .685 * h, { size: m.H1, color: palette.highlightText, align: 'center', max: W * .46 - 8, score: label === 'Points' });
        }
      }
      if (view.station) for (const [i, [key, label]] of PERIODS.entries()) {
        // Friends and Global only; on Personal the switch is unpainted and inert.
        const disabled = () => view.busy || audience === 'personal';
        const it = plate(`preview-results-${key}`, x + (i - .5) * step, bottom - 24 - TARGET_MIN / 2,
          step - TARGET_GAP, TARGET_MIN, (g, W, H) => { if (audience !== 'personal') tabFace(g, W, H, label, key === period); }, () => {
            period = key;
            board.redraw();
            for (const item of periods) item.it.redraw();
          }, () => [view.busy], disabled);
        it.label = label;
        periods.push({ it, disabled });
      }
      if (!titled) return;
      // Informational plates use the kit's hover-only path, not selectable buttons.
      function dateTip(id, cx, cy, width, height, date) {
        const disabled = () => view.busy || !date()?.trim();
        const part = plate(`preview-results-date-${id}`, cx, bodyTop + cy, width, height,
          undefined, undefined, () => [], disabled);
        hoverTip(kit, part, date);
        disableTarget(menu, part, disabled());
        tips.push({ part, disabled });
      }
      for (let i = 0; i < 10; i++) {
        dateTip(i, x + inner / 4, i * (slots.h + slots.gap) + slots.h / 2, inner / 2, slots.h,
          () => rankings()?.[i]?.[4]);
      }
    }
    function modifierRows(w, group) {
      const specs = view.modifiers.map((_, i) => {
        const read = () => view.modifiers[i], layout = modifierLayout(read(), w - 48, m);
        const unavailable = (hoverTarget = false) => {
          const c = read();
          if (c.kind === 'lane-changes') return view.busy || !c.id || typeof actions.setLane !== 'function'
            || (!hoverTarget && (c.disabled || laneBlocked(c)));
          return view.busy || c.disabled || !c.id || (c.kind === 'one-handed'
            ? !HANDS.some(hand => hand.value === c.hand) || typeof actions.setOneHanded !== 'function'
            : c.kind === 'early-spawn' ? !SPAWNS.includes(c.spawn) || typeof actions.setEarlySpawn !== 'function'
            : c.kind === 'playback-speed' ? !RATES.includes(c.rate) || typeof actions.setPlaybackRate !== 'function'
              : typeof actions.selectModifier !== 'function');
        };
        const values = () => { const c = read(); return [c.kind, modifierTitle(c),
          c.kind === 'one-handed' ? c.hand : c.kind === 'lane-changes' ? c.lane : c.kind === 'playback-speed' ? c.rate : c.kind === 'early-spawn' ? c.spawn : c.selected,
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
              const next = view.mouseWorkout === true && c.hand === 'right' ? 'left' : HANDS[(at + 1) % HANDS.length].value;
              invoke(actions.setOneHanded, c.id, next, p, input);
            } else if (c.kind === 'lane-changes') {
              invoke(actions.setLane, c.id, nextLane(c), p, input);
            } else if (c.kind === 'early-spawn') {
              const at = SPAWNS.indexOf(c.spawn);
              if (at >= 0) invoke(actions.setEarlySpawn, c.id, SPAWNS[(at + 1) % SPAWNS.length], p, input);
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
            rowBackground(g, W, H);
            const c = read();
            const value = c.kind === 'one-handed' ? HANDS.find(v => v.value === c.hand)?.label ?? '—'
              : c.kind === 'lane-changes' ? LANES.find(v => v.value === c.lane)?.label ?? '—'
              : c.kind === 'early-spawn' ? (SPAWNS.includes(c.spawn) ? spawnLabel(c.spawn) : '—')
              : c.kind === 'playback-speed' ? (RATES.includes(c.rate) ? `${c.rate}×` : '—') : null;
            text(g, modifierTitle(c), W / 2, H * .37, { size: TEXT_MIN, align: 'center', max: W - 18 });
            if (value) text(g, value, W / 2, H * .81, { size: TEXT_MIN, color: palette.highlightText, align: 'center', max: W - 16 });
            else toggle(g, W / 2 - 27, H * .7 - 15, c.selected, { locked: c.locked });
            if (c.locked && c.kind === 'lane-changes') crownBadge(g, W - 23, H * .7, 16);
          }, split ? undefined : select, values, () => unavailable(true), state);
          if (!split) target = it;
          else {
            const hit = Math.max(TARGET_MIN, m.TARGET_HAND), control = modifierLayout(read(), W, m);
            const dy = read().kind === 'one-handed' || read().kind === 'lane-changes' ? -H / 2 + control.controlTop + control.controlH / 2 : 0;
            target = plate(`preview-mod-${read().id}`, x, y + dy, W, hit, () => {}, select, () => [], () => unavailable(true),
              () => [{ ...state()[0], locked: read().kind !== 'lane-changes' && read().locked }]);
          }
          // On phones the tabs occupy the space above the panel. Use the empty end of its heading.
          // VR (gtj6w.3): every tip sits directly above its own control, so Seated does not anchor to the panel.
          hoverTip(kit, target, () => {
            const c = read();
            if (c.kind === 'lane-changes' && !menu.xr?.active) return 'Available only in VR and AR';
            return [modifierTip(c), !view.station && ['lane-changes', 'knee-strikes'].includes(c.kind) && skippedTip,
              c.scoreLine].filter(Boolean).join('\n');
          }, isSeated(read()) && m.id !== 'vr'
            ? { anchor: group, width: 332, insideTopRight: narrow, gap: narrow ? 8 : m.TARGET_GAP } : undefined);
          return split ? [it, target] : [it];
        };
        return layout.h === rowH ? make : { height: layout.h, make };
      });
      const heading={height:H2*1.4,make:(x,y,W,H)=>[plate('preview-modifiers',x,y,W,H,g=>text(g,'Modifiers',0,H2,{size:H2,max:W}))]};
      const order=[...specs.keys()].sort((i,j)=>Number(accessibility(view.modifiers[j]))-Number(accessibility(view.modifiers[i])));
      const rows=[heading];
      for (let i = 0; i < order.length; i += 2) {
        const pair = order.slice(i, i + 2);
        rows.push({ height: Math.max(rowH, TEXT_MIN * 2.7 + 36), make: (x, y, W, H, viewport) => pair.flatMap((idx, j) => {
          const width = (W - TARGET_GAP) / 2, spec = specs[idx];
          return (spec.make ?? spec)(x + (j - .5) * (width + TARGET_GAP), y, width, H, viewport);
        }) });
      }
      if(hasTheme(view.theme))rows.push({make:theme,height:themeLayout(w-48,m).h});
      return rows;
    }
    // One native builder/painter/intent path, always inside Settings.
    function modes(x, y, W, H) {
        return modeLayout(view.modes, W, m).map(({ i, w: width, h, x: dx, y: dy }) => {
          const read = () => view.modes[i];
          const kind = modeIcon(read());
          const duration = kind === 'flow' || kind === 'boxing' ? modeDurations[kind] : 0;
          const priorModes = current?.snapshot().modes ?? [];
          const play = duration && modeStarted(view.modes, priorModes, read());
          const motion = { duration, phase: play && !kit.reducedMotion && !reducedMotion?.matches ? 0 : 1, it: null, scope: activeScope };
          const it = plate(`preview-mode-${read().id}`, x - W / 2 + dx, y - H / 2 + dy, width, h, (g, W, H) => {
            const c = read(), kind = modeIcon(c);
            rr(g, 0, 0, W, H, Math.min(28, H / 2)); g.fillStyle = palette.panelFill; g.fill();
            if (presentedModeSelected(view.modes, c)) {
              const line = strokeWidth(3, m); rr(g, line / 2, line / 2, W - line, H - line, Math.min(28, H / 2));
              g.strokeStyle = palette.highlight; g.lineWidth = line; g.stroke();
            }
            const layout = modePresentation(view).records.find(record => record.i === i);
            if (layout.art) drawPreviewModeIcon(g, kind, 12 + layout.art / 2, H / 2, layout.art, motion.phase, m.STROKE_MIN);
            const textTop = (H - layout.copyH) / 2;
            layout.lines.forEach((line, j) => text(g, line, kind === 'mix' ? (W - layout.crown) / 2 : layout.textX, textTop + BODY * .95 + j * BODY * 1.3,
              { size: BODY, align: kind === 'mix' ? 'center' : 'left', inkCenter: kind === 'mix' && !c.locked, color: palette.text, max: layout.textW }));
          }, (p, input) => {
            if (!p.disabled) {
              const reselect = read().selected;
              invoke(actions.selectMode, read().id, p, input);
              // New selections already start on host publication, even when synchronous.
              if (reselect && !dead && !removed && it.alive && !it.removing && read().selected && !read().locked && !kit.reducedMotion && !reducedMotion?.matches) {
                const coupled = modeIcon(read()) === 'mix';
                for (const choice of view.modes) {
                  if (modeIcon(choice) === 'mix') continue; // Plain Mix has no decorative artwork to replay.
                  if (choice.id !== read().id && !(coupled && ['flow', 'boxing'].includes(modeIcon(choice)))) continue;
                  const replay = modeAnimations.get(choice.id);
                  if (replay?.duration && replay.it.alive && !replay.it.removing) { replay.phase = 0; replay.it.redraw(); }
                }
              }
            }
          }, () => [...Object.values(read()), presentedModeSelected(view.modes, read())], () => view.busy || read().disabled || !actions.selectMode, () => [{ locked: read().locked }],
          // The Flow and Boxing icons repaint every frame while they animate.
          { reuseTexture: duration > 0 });
          it.label = read().label; motion.it = it; modeAnimations.set(read().id, motion);
          hoverTip(kit, it, () => [read().reason ?? read().detail ?? read().label,
            !view.station && kind === 'mix' && skippedTip,
            view.playlist.songs.find(s => s.id === (ui.song ?? view.selectedSongId))?.modeScoreLines?.[read().id]].filter(Boolean).join('\n'));
          return it;
        });
    }
    function workout(x, w) {
      const group = panel('preview-workout', x, w, () => 'Settings', () => view.message ?? '', () => [view.message]);
      list('preview-workout', x, w, top + 98, [{ make: modes, height: modeGeometry.h },
        setting('preview-difficulty', () => view.settings, actions.setChoice),
        ...modifierRows(w, group)], rowH, 'preview-workout', { peek: true });
    }
    function closeSong(p, input) {
      selectPresentation({ song: null, overlay: null }, p, input);
    }
    const content = createPreviewContent({ kit, menu, actions, ui, plate, list, setting, invoke,
      frame: (name, x, y, w, h) => bind(part(kit, name, x, y, w, h), () => []),
      view: () => view, song, selectPresentation, closeSong, wholeLines, titleLayout });
    const playlistInner = (narrow ? slots[0].w : slots[2].w) - 48;
    const structure = s => [s.playlist.id, Boolean(s.progress.boardTitle?.trim()), s.progress.boardCanCycle === true, ...s.modes.map(c => c.id), ...s.modes.map(modeIcon), hasTheme(s.theme), '|', ...s.modifiers.map(c => c.id),
      '|', ...s.modifiers.map(c => c.kind), ...s.modifiers.map(accessibility), '|',
      // Station songs move on live: only the playlist panel rebuilds (see playlistShape).
      ...(s.station ? ['station', s.station.id] : s.playlist.songs.map(c => c.id)),
      '|', modePresentation(s).above, ...modePresentation(s).records.flatMap(record => [record.w, record.h, record.art, record.textW]),
      '|', ...s.modifiers.map(c => modifierLayout(c, workoutInner, m).h)];
    const shape = structure(view);
    let playlistShape = content.playlistShape(view, playlistInner);
    function refresh(outgoingBase = null) {
      for (const scope of scopes) {
        // Keep the old base available for rollback, but never paint the new
        // playlist into its previous row geometry during staged replacement.
        if (scope === outgoingBase || scope.dead || scope.hidden) continue;
        const changes = scope.bindings.map(b => {
          const values = b.read(), state = b.state(), disabled = b.it.disabled;
          let changed = !same(values, b.previous);
          if (state.length && JSON.stringify(state) !== JSON.stringify(b.previousState)) { b.it.set(state[0]); b.previousState = state; changed = true; }
          if (!b.moving && disableTarget(menu, b.it, b.disabled())) changed = true;
          return { b, values, disabled, changed };
        });
        for (const motion of scope.motions) motion.paint();
        for (const { b, values, disabled, changed } of changes) if (changed || b.it.disabled !== disabled) {
          b.previous = values; b.it.redraw();
        }
      }
    }
    const overlayStructure = snapshot => {
      const selected = snapshot.playlist.songs.find(s => s.id === ui.song), kind = ui.overlay?.kind ?? (selected ? 'song' : '');
      const subject = kind.startsWith('playlist-') ? snapshot.playlist : selected;
      return [kind, selected?.id, ...(kind === 'song' ? content.editorShape(selected, workoutInner) : []),
        ...(kind.endsWith('-description') ? content.descriptionShapeKey(subject, workoutInner, kind === 'playlist-description') : []),
        ...(kind.endsWith('-report') ? (subject?.reportOptions ?? []).flatMap(option => [option.id, option.label]) : [])];
    };
    let overlayShape = [];
    function renderOverlay(outgoingBase = null) {
      const nextShape = overlayStructure(view), kind = nextShape[0];
      let candidate = null;
      if (kind) {
        candidate = makeScope();
        try {
          inScope(candidate, () => {
            const x = narrow ? slots[0].x : slots[1].x, w = narrow ? slots[0].w : slots[1].w;
            if (kind==='difficulty') chooseDifficulty(x,w);
            else if (kind.endsWith('-description')) content.description(x, w, top, bottom);
            else if (kind.endsWith('-report')) content.report(x, w, top, bottom);
            else content.editor(x, w, top, bottom);
          });
          if (revealed) kit.reveal(candidate.parts, revealOptions);
        } catch (error) { removeScope(candidate); throw error; }
      }
      removeScope(overlayScope); overlayScope = candidate; overlayShape = nextShape;
      suspend(settingsScope, !!candidate || (narrow && ui.tab !== 'workout'));
      suspend(baseScope, narrow && !!candidate);
      refresh(outgoingBase);
    }
    function phonePage() {
      const { x, w, left } = L.centre;
      const page = { x: left, y: top, w, h: height, reuseTexture: true };
      const owner = part(kit, 'preview-playlist', x, top + height / 2, w, height);
      let y = top + 24;
      function rows(specs) {
        for (const spec of specs) {
          const h = spec.height ?? rowH;
          (spec.make ?? spec)(x, y + h / 2, w - 48, h, page);
          y += h + TARGET_GAP;
        }
      }
      rows(content.playlist(x, w, top, bottom));
      const heading = plate('preview-workout', x, y + 49, w, 98, (g, W) => {
        text(g, 'Settings', 24, 48, { size: H2, max: W - 48 });
        text(g, view.message ?? '', 24, 58 + TEXT_MIN, { size: TEXT_MIN, weight: 400, color: palette.mutedText, max: W - 48 });
      }, undefined, () => [view.message]);
      y += 98;
      rows([{ make: modes, height: modeGeometry.h }, setting('preview-difficulty', () => view.settings, actions.setChoice),
        ...modifierRows(w, heading)]);
      const end = y + 720;
      results(x, w, y, end);
      const entries = bindings.map(binding => {
        const { it } = binding;
        binding.moving = true;
        it.scrollViewports = [page];
        return { binding, x: it.x, y: it.y, move: movingPart(ctx, it, page, moving) };
      });
      scrollMotion(menu, ui.offsets.page ?? 0, Math.max(0, end - bottom), n => { ui.offsets.page = n; }, (offset, busy) => {
        for (const entry of entries) entry.move(entry.x, entry.y - offset, busy || entry.binding.disabled());
      }, motions, undefined, { axis: 'y', viewports: [page], pixelsPerUnit: 1, owner }).paint();
    }
    function buildBase(scope) {
      inScope(scope, () => {
        if (phone) return phonePage();
        const switcher = panelSwitcher(ctx, { id: 'preview', tabs: TABS, selected: ui.tab,
          onSelect: key => { if (!scope.dead) selectPresentation({ tab: key }); } });
        if (narrow) {
          scope.switcher = switcher;
          const section = switcher[0];
          modesTop = section.y + section.h / 2 + L.gap + 2 * PANEL_FRAME_OUTSET;
        }
        top = modesTop; height = bottom - top;
        if (narrow && ui.tab === 'results') results(slots[0].x, slots[0].w);
        if (!narrow || ui.tab === 'playlist') content.playlist(narrow ? slots[0].x : slots[2].x, narrow ? slots[0].w : slots[2].w, top, bottom);
      });
    }
    function present(patch, rebuildBase = false) {
      const saved = { tab: ui.tab, song: ui.song, overlay: ui.overlay, offsets: { ...ui.offsets } };
      Object.assign(ui, patch);
      if (patch.overlay?.kind.endsWith('-description')) delete ui.offsets['preview-description-copy'];
      if (Object.hasOwn(patch, 'tab')) { ui.song = null; ui.overlay = null; }
      else if (Object.hasOwn(patch, 'song') && !Object.hasOwn(patch, 'overlay')) ui.overlay = null;
      if (ui.song && !song()) ui.song = null;
      if (!Object.hasOwn(patch, 'tab') && narrow && !ui.song && !ui.overlay && (saved.song || saved.overlay)) ui.tab = 'workout';
      let candidate = null;
      try {
        if (ui.tab !== tab || (rebuildBase && (phone || !narrow || ui.tab === 'playlist'))) { candidate = makeScope(); buildBase(candidate); if (revealed) kit.reveal(candidate.parts, revealOptions); }
        const outgoingBase = candidate ? baseScope : null;
        if (!rebuildBase || !same(overlayShape, overlayStructure(view))) renderOverlay(outgoingBase);
        else refresh(outgoingBase);
        if (candidate) {
          removeScope(baseScope); baseScope = candidate; tab = ui.tab; activeScope = baseScope;
          ({ bindings, motions, moving } = baseScope);
          suspend(baseScope, narrow && !!overlayScope);
        }
      } catch (error) { removeScope(candidate); Object.assign(ui, saved); throw error; }
    }
    function buildLaterPanel(scope, build) {
      if (m.id !== 'vr' || kit.reducedMotion || reducedMotion?.matches) return inScope(scope, build);
      kit.deferInitialPaint(() => inScope(scope, build));
    }
    let priorTick = performance.now();
    const tick = () => {
      if (dead) return;
      const now = performance.now(), elapsed = Math.max(0, now - priorTick); priorTick = now;
      for (const motion of modeAnimations.values()) {
        if (motion.scope.dead || motion.scope.hidden || !motion.it.alive || motion.it.hidden || motion.phase === 1) continue;
        if (kit.motionPaused && !kit.reducedMotion) continue;
        motion.phase = kit.reducedMotion || reducedMotion?.matches ? 1 : Math.min(1, motion.phase + elapsed / motion.duration);
        motion.it.redraw();
      }
      for (const scope of scopes) if (!scope.hidden && !scope.dead) {
        for (const motion of scope.motions) motion.tick(now);
        for (const it of scope.moving) if (it.alive && it.show >= .99) it.root.setPosition(it.base);
      }
    };
    function remove() {
      if (dead) return; dead = true;
      menu.app.off('update', tick);
      for (const scope of scopes) removeScope(scope);
      modeAnimations.clear();
    }
    try {
      buildBase(baseScope);
      if (!narrow) buildLaterPanel(makeScope(), () => results(slots[0].x, slots[0].w));
      if (!phone) buildLaterPanel(settingsScope, () => workout(narrow ? slots[0].x : slots[1].x, narrow ? slots[0].w : slots[1].w));
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) { owned.push(it); baseScope.parts.push(it); }
      renderOverlay();
      menu.app.on('update', tick);
    } catch (error) {
      for (const it of kit.items) if (!before.has(it) && !it.keep && !owned.includes(it)) { owned.push(it); baseScope.parts.push(it); }
      remove(); throw error;
    }
    return { parts: owned, snapshot: () => view, present,
      selections() {
        return {
          modes: view.modes.map(({ id, selected }) => ({ id, selected })),
          modifiers: view.modifiers.map(({ id, kind, selected, hand, lane, rate, spawn }) => ({
            id, kind: kind ?? null, selected,
            ...(hand !== undefined && { hand }),
            ...(lane !== undefined && { lane }),
            ...(rate !== undefined && { rate }),
            ...(spawn !== undefined && { spawn }),
          })),
          modal: overlayShape[0] || null,
          songId: overlayShape[1] ?? null,
        };
      },
      matches(next) {
        const live = kit.layout;
        return same(shape, structure(next)) && tab === ui.tab
          && m.id === kit.metrics.id && live.width === L.width && live.height === L.height
          && live.centre.w === L.centre.w && live.centre.top === L.centre.top && live.centre.bottom === L.centre.bottom;
      },
      update(next) {
        const prior = view; view = next;
        try {
          for (const choice of next.modes) {
            const motion = modeAnimations.get(choice.id);
            if (!motion?.duration) continue;
            if (!presentedModeSelected(next.modes, choice)) motion.phase = 1;
            else if (modeStarted(next.modes, prior.modes, choice))
              motion.phase = kit.reducedMotion || reducedMotion?.matches ? 1 : 0;
          }
          const nextPlaylistShape = content.playlistShape(next, playlistInner);
          if (!same(playlistShape, nextPlaylistShape)) { present({}, true); playlistShape = nextPlaylistShape; }
          else if (!same(overlayShape, overlayStructure(next))) renderOverlay();
          else refresh();
        } catch (error) { view = prior; throw error; }
      },
      reveal(options) {
        if (dead) return;
        // Phone panels overlap. Keep each scope's children with its own panel
        // so replacing a tab cannot retire the persistent Settings controls.
        if (narrow) for (const scope of scopes) kit.reveal(scope.parts, options);
        else kit.reveal(owned, options);
      }, remove };
  }
  // Normalize once per host snapshot so the label, hover and reported hand agree.
  function workoutView(snapshot) {
    if (snapshot.mouseWorkout !== true) return snapshot;
    return { ...snapshot, modifiers: snapshot.modifiers.map(c =>
      c.kind === 'one-handed' && c.hand !== 'left' ? { ...c, hand: 'right' } : c) };
  }
  install(workoutView(model));
  return { get parts() { return current.parts; },
    snapshot() { return removed ? null : current.selections(); },
    reveal(options) { if (!removed) { current.reveal(options); revealed = true; revealOptions = options; } },
    update(snapshot) {
      if (removed) return;
      const next = workoutView(snapshot);
      if (current.matches(next)) current.update(next); else install(next);
    },
    remove() { if (!removed) { removed = true; current.remove(); } } };
}
