// @ts-check
import { T, fitText, palette, rr } from '../../menu-kit/index.js';
import { thresholds, workoutGrade } from './workout-grade.js';
import { drawFeverArc, pulse, rainbow } from './workout-pulse.js';

const scoreFormat = new Intl.NumberFormat('en-US');
const percent = value => `${(Math.floor(value * 10) / 10).toFixed(1)}%`;
const clamp = n => Math.max(0, Math.min(1, n));
const turn = accuracy => {
  const i = thresholds.findLastIndex(min => accuracy >= min);
  return i === 6 ? i : i + (accuracy - thresholds[i]) / (thresholds[i + 1] - thresholds[i]);
};

// Give even the narrow A and A+ bands a visible full revolution.
function sequence(songs) {
  let sum = 0, score = 0, time = 0;
  return songs.map((song, index) => {
    const from = sum / songs.length, points = score, start = time;
    sum += song.accuracy; score += song.score;
    const to = sum / songs.length;
    const scroll = index >= 4 ? .36 : 0;
    time += scroll + .52 + .62 * (turn(to) - turn(from));
    return { song, from, to, points, start, scroll, end: time };
  });
}

export function animateWorkout(it, motions, progress, node) {
  let previous = -Infinity;
  const animation = { owner: it, tick(now) {
    if (it.show < .99 || now - previous < 1000 / 30) return;
    progress.start ??= now;
    previous = now;
    progress.seconds = (now - progress.start) / 1000;
    progress.value = Math.min(1, progress.seconds / node.duration);
    it.redraw();
    if (progress.value === 1 && !node.pulsing) motions.delete(animation);
  } };
  motions.add(animation);
}

function ring(g, x, y, size, workout, steps, accuracy, done, seconds) {
  const fever = done && workout.allFever;
  const grade = done ? workout.grade : workoutGrade(accuracy);
  const position = turn(accuracy), lap = Math.min(5, Math.floor(position));
  const fill = position - lap, radius = size * (.415 + (fever ? .018 * pulse(seconds) : 0));
  const width = size * .065, start = -Math.PI / 2;
  g.save();
  g.lineWidth = width;
  g.beginPath(); g.arc(x, y, radius, 0, 2 * Math.PI);
  g.strokeStyle = palette.progressTrack; g.stroke();
  if (fever) {
    drawFeverArc(g, { cx:x, cy:y, radius, width, start:0, end:1, seconds });
  } else {
    g.beginPath(); g.arc(x, y, radius, start, start + 2 * Math.PI * fill);
    g.strokeStyle = palette.highlight; g.stroke();
    // Intersect the current grade band with each song's playable Fever stretches.
    for (const { song, from, to } of steps) {
      if (from >= accuracy) break;
      if (to <= thresholds[lap]) continue;
      const at = t => turn(from + t * (to - from)) - lap;
      for (const [a,b] of song.feverIntervals) {
        drawFeverArc(g, { cx:x, cy:y, radius, width, start:Math.max(0, at(a)), end:Math.min(fill, at(b)), seconds });
      }
    }
  }
  const letter = size * (grade === 'A+' ? .32 : .42) * (fever ? 1 + .07 * pulse(seconds) : 1);
  T(g, grade, x, y + letter * .22, { size:letter, align:'center',
    color:fever ? rainbow(g, x - letter * .37, y, letter * .74) : palette.highlight });
  T(g, percent(accuracy), x, y + size * .25, { size:size * .108, align:'center', color:palette.text });
  g.restore();
}

function drawWorkout(g, W, H, m, workout, steps, progress) {
  const done = progress.value === 1, seconds = progress.seconds ?? null;
  const time = done ? steps.at(-1).end : seconds ?? 0;
  const index = done ? steps.length - 1 : steps.findIndex(step => step.end > time);
  const current = steps[index], { from, to, start, scroll, end, points, song } = current;
  const elapsed = time - start, move = scroll ? clamp((elapsed - .12) / .24) : 0;
  const t = clamp((elapsed - scroll) / (end - start - scroll));
  // Interpolate in turns rather than raw percent so the last two ranks don't flash by.
  const position = turn(from) + (turn(to) - turn(from)) * t;
  const lap = Math.min(5, Math.floor(position));
  const accuracy = done ? workout.accuracy : position >= 6 ? from + (to - from) * t :
    thresholds[lap] + (position - lap) * (thresholds[lap + 1] - thresholds[lap]);
  const size = Math.min(W * .31, H * .78), left = size + m.TARGET_GAP;
  ring(g, size / 2, size / 2, size, workout, steps, accuracy, done, seconds);
  const total = Math.round(points + song.score * t);
  const duration = Math.round(workout.seconds * progress.value);
  fitText(g, scoreFormat.format(total), size / 2, size + m.BODY, { size:m.BODY * 1.12, max:size, align:'center', color:palette.text });
  fitText(g, `${Math.floor(duration / 60)}:${String(duration % 60).padStart(2, '0')}`, size / 2, size + 2.2 * m.BODY,
    { size:m.BODY, max:size, align:'center', color:palette.mutedText });
  const rowH = H / 4, width = W - left, caption = Math.max(m.TEXT_MIN, m.BODY * .88);
  const first = Math.max(0, index - 4);
  for (let i = first; i <= index; i++) {
    const row = steps[i].song, exiting = index >= 4 && i === first;
    const alpha = exiting ? 1 - clamp(elapsed / .12) : i === index ? clamp((elapsed - scroll) / .2) : 1;
    if (!alpha) continue;
    const y = (i - first - move) * rowH + 5, h = rowH - 10;
    g.save(); g.globalAlpha *= alpha;
    rr(g, left + 4, y, width - 8, h, 16); g.fillStyle = palette.rowFill; g.fill();
    const gradient = row.keptFever && rainbow(g, left, y, width);
    if (gradient) {
      g.strokeStyle = gradient; g.lineWidth = 4 + 4 * pulse(seconds); g.stroke();
      g.save(); g.globalAlpha *= .08 + .18 * pulse(seconds); g.fillStyle = gradient; g.fill(); g.restore();
    }
    const pad = 18, x = left + pad, right = W - pad;
    fitText(g, row.title, x, y + h * .43, { size:m.BODY, max:width - pad * 2, color:palette.text });
    fitText(g, scoreFormat.format(row.score), x, y + h * .85, { size:caption, max:width * .5, color:palette.text });
    fitText(g, percent(row.accuracy), right, y + h * .85, { size:caption, max:width * .4, align:'right', color:palette.highlight });
    g.restore();
  }
}

export function workoutRows(model, m, centre, inner, lines) {
  const { workout } = model, steps = sequence(workout.songs);
  const rows = [], gap = m.TARGET_GAP;
  let top = 0;
  function row(key, h, data, draw) {
    rows.push({ key, x:centre, w:inner, h, top, data, draw });
    top += h;
  }
  function label(key, value, size, color) {
    if (!value) return;
    const ink = lines(value, inner - 8, size, 700);
    row(key, ink.length * size * 1.3, ink, g => ink.forEach((line, i) =>
      T(g, line, 4, size * (1 + i * 1.3), { size, color })));
  }
  label('results-title', workout.name, m.H2, palette.text);
  label('results-playlist', 'Playlist Complete', m.BODY, palette.mutedText);
  top += gap;
  row('results-workout', m.BODY * 13, workout, (g,W,H,progress) => drawWorkout(g,W,H,m,workout,steps,progress));
  Object.assign(rows.at(-1), { duration:steps.at(-1).end, pulsing:workout.songs.some(s => s.keptFever) });
  top += gap;
  const facts = [['Best combo', workout.maxCombo], ['Hits', workout.hits], ['Misses', workout.misses], ['Est. kcal', Number.isFinite(workout.calories) ? Math.round(workout.calories) : null]]
    .filter(([, value]) => Number.isFinite(value));
  const caption = Math.max(m.TEXT_MIN, m.BODY * .86);
  if (facts.length) {
    row('results-workout-stats', (caption + m.BODY) * 1.45, facts, (g,W,H) => {
      const width = W / facts.length;
      rr(g,0,0,W,H,16); g.fillStyle = palette.rowFill; g.fill();
      facts.forEach(([name,value],i) => {
        const x = (i + .5) * width;
        fitText(g,name,x,caption * 1.2,{ size:caption, align:'center', color:palette.text, max:width - 12 });
        fitText(g,scoreFormat.format(value),x,H - m.BODY * .45,{ size:m.BODY, align:'center', color:palette.text, max:width - 12 });
      });
    });
    if (model.status) top += gap;
  }
  label('results-status', model.status, caption, palette.text);
  // The footer already reserves the target gap below the viewport.
  return { rows, height:top };
}
