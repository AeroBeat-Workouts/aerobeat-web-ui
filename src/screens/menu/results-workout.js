// @ts-check
import { T, fitText, palette, rr } from '../../menu-kit/index.js';
import { workoutGrade } from './workout-grade.js';

const scoreFormat = new Intl.NumberFormat('en-US');
const percent = value => `${(Math.floor(value * 10) / 10).toFixed(1)}%`;

// Keep only the small summary plane live during the reveal. Use the same update
// owner as Results scrolling so XR, removal and staged replacement share a clock.
export function animateWorkout(it, motions, progress) {
  let previous = -Infinity;
  const animation = { owner: it, tick(now) {
    if (it.show < .99) return;
    progress.start ??= now;
    const t = Math.min(1, (now - progress.start) / 2200);
    if (t < 1 && now - previous < 1000 / 30) return;
    previous = now;
    progress.value = 1 - (1 - t) ** 2;
    it.redraw();
    if (t === 1) motions.delete(animation);
  } };
  motions.add(animation);
}

function drawSummary(g, W, H, m, workout, fraction) {
  const accuracy = workout.accuracy * fraction;
  const grade = fraction === 1 ? workout.grade : workoutGrade(accuracy);
  const r = H * .45, x = H / 2, y = H / 2;
  const start = -Math.PI / 2;
  g.save();
  g.lineWidth = H * .06;
  g.beginPath(); g.arc(x, y, r, 0, 2 * Math.PI);
  g.strokeStyle = palette.progressTrack; g.stroke();
  if (accuracy > 0) {
    const spectrum = g.createLinearGradient(0, 0, H, 0);
    ['#ff71ce', '#a278ff', '#56e4ff', '#64ff91', '#ffed66', '#ff8a61']
      .forEach((color, i) => spectrum.addColorStop(i / 5, color));
    g.beginPath(); g.arc(x, y, r, start, start + 2 * Math.PI * accuracy / 100);
    g.strokeStyle = spectrum; g.stroke();
  }
  g.restore();
  const size = m.id === 'mobile' ? m.TEXT_MIN : Math.max(m.TEXT_MIN, Math.round(m.BODY * .86));
  fitText(g, 'WORKOUT', x, y - H * .13, { size, align: 'center', max: H * .69, color: palette.text });
  T(g, grade, x, y + H * .24, { size: H * .42, align: 'center', color: palette.highlight });
  const seconds = Math.round(workout.seconds * fraction);
  const facts = [['Score', scoreFormat.format(Math.round(workout.score * fraction))],
    ['Accuracy', percent(accuracy)], ['Time', `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`]];
  const left = H + 18, valueSize = m.BODY;
  facts.forEach(([label, value], i) => {
    const baseline = (i + .5) * H / 3;
    const labelWidth = T(g, label, left, baseline + size * .35, { size, color: palette.text });
    fitText(g, value, W - 4, baseline + valueSize * .35, { size: valueSize, align: 'right',
      max: W - left - labelWidth - 16, color: i ? palette.text : palette.highlight });
    if (i < 2) { g.fillStyle = palette.divider; g.fillRect(left, (i + 1) * H / 3, W - left, m.STROKE_MIN); }
  });
}

// Independent planes keep long playlists clipped and scrollable without a
// playlist-sized texture. Flat phones stack the same rows below the grade.
export function workoutRows(model, m, centre, inner, lines) {
  const { workout } = model, stacked = inner < 1060;
  const left = centre - inner / 2, gap = m.TARGET_GAP;
  const main = stacked ? inner : Math.floor(inner * .55), side = stacked ? inner : inner - main - gap;
  const rows = [];
  let top = 0;
  function row(key, w, h, data, draw) {
    const x = (w === main ? left : left + inner - side) + w / 2;
    rows.push({ key, x, w, h, top, data, draw });
    top += h;
  }
  function label(key, value, w, size, tone, role) {
    if (!value) return;
    const ink = lines(value, w - 8, size, 700);
    row(key, w, ink.length * size * 1.3, ink, g => ink.forEach((line, i) =>
      T(g, line, 4, size * (1 + i * 1.3), { size, color: palette[tone], role })));
  }
  label('results-title', 'Playlist Complete', main, m.H1, 'text', 'mode');
  const { songs, maxCombo, hits, misses, calories, ...summary } = workout;
  const count = songs.length;
  label('results-playlist', `${workout.name}   /   ${count} of ${count} ${count === 1 ? 'song' : 'songs'}`, main, m.BODY, 'mutedText');
  top += gap;
  row('results-workout', main, Math.min(Math.floor(main * .43), m.BODY * 10), summary,
    (g, W, H, progress) => drawSummary(g, W, H, m, summary, progress));
  top += gap;
  const facts = [['Best combo', maxCombo], ['Hits', hits], ['Misses', misses], ['Est. kcal', calories]]
    .filter(([, value]) => Number.isFinite(value));
  const caption = m.id === 'mobile' ? m.TEXT_MIN : Math.max(m.TEXT_MIN, Math.round(m.BODY * .86));
  if (facts.length) {
    row('results-workout-stats', main, (caption + m.BODY) * 1.45, facts, (g, W, H) => {
      const width = W / facts.length;
      rr(g, 0, 0, W, H, 16); g.fillStyle = palette.rowFill; g.fill();
      facts.forEach(([name, value], i) => {
        const x = (i + .5) * width;
        fitText(g, name, x, caption * 1.2, { size: caption, align: 'center', color: palette.text, max: width - 12 });
        fitText(g, scoreFormat.format(value), x, H - m.BODY * .45,
          { size: m.BODY, align: 'center', color: palette.text, max: width - 12 });
      });
    });
    top += gap;
  }
  label('results-status', model.status, main, caption, 'text');
  const summaryBottom = top;
  top = stacked ? top + gap : 0;
  if (songs.length) label('results-song-grades', 'Song grades', side, m.H2, 'text');
  songs.forEach((song, i) => {
    top += 10;
    const size = Math.max(m.TEXT_MIN, Math.round(m.BODY * .86));
    const ink = lines(song.title, side - 8 * size, size, 700);
    row(`results-song-${i}`, side, Math.max(2.4, ink.length * 1.3 + .8) * size, song, (g, W, H) => {
      rr(g, 0, 0, W, H, 16); g.fillStyle = palette.rowFill; g.fill();
      const baseline = H / 2 + size * .35;
      T(g, song.grade, size * 1.1, baseline, { size: m.BODY, align: 'center', color: palette.highlight });
      ink.forEach((line, j) => T(g, line, size * 2.2, baseline + (j - (ink.length - 1) / 2) * size * 1.3,
        { size, color: palette.text }));
      T(g, percent(song.accuracy), W - 16, baseline, { size, align: 'right', color: palette.text });
    });
  });
  return { rows, height: Math.max(summaryBottom, top) + gap };
}
