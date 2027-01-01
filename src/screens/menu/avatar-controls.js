import { part, hoverTip, palette, rr, text, toggle, strokeWidth, disableTarget } from '../../menu-kit/index.js';

const groups = ['Body shape', 'Equipment', 'Colors', 'Effects'];
const hues = ['#ff0000', '#ffbf00', '#80ff00', '#00ff40', '#00ffff', '#0040ff', '#8000ff', '#ff00bf'];
const tau = 2 * Math.PI;

function icon(g, index, size, ink) {
  g.save();
  g.scale(size / 40, size / 40);
  g.fillStyle = g.strokeStyle = ink;
  g.lineWidth = 3; g.lineCap = g.lineJoin = 'round';
  if (index === 0) {
    g.beginPath(); g.arc(0, -13, 5, 0, tau); g.fill();
    g.fill(new Path2D('M-17 -5 H17 V1 L7 4 L5 18 H-5 L-7 4 L-17 1 Z'));
  } else if (index === 1) {
    g.stroke(new Path2D('M-17 5 V0 A17 17 0 0 1 17 0 V5 H-17 Z M-12 6 V14 L-5 17 V6 M0 -16 V-5'));
  } else if (index === 2) {
    hues.forEach((color, i) => {
      g.strokeStyle = color; g.lineWidth = 10; g.lineCap = 'butt';
      g.beginPath(); g.arc(0, 0, 14, i * tau / 8, (i + 1) * tau / 8 + .02); g.stroke();
    });
  } else {
    g.fill(new Path2D('M-4 -16 Q-2 -2 12 1 Q-2 4 -4 19 Q-7 4 -20 1 Q-7 -2 -4 -16 M12 -20 L14 -14 L20 -12 L14 -10 L12 -4 L10 -10 L4 -12 L10 -14 Z'));
  }
  g.restore();
}

export function createAvatarControls({ kit, menu = kit.menu }, { slot: { x, w, top, bottom }, value, onChange }) {
  const { TARGET_MIN: hit, TARGET_GAP: gap, ICON, BODY } = kit.metrics;
  const pad = 24, inner = w - 2 * pad, pitch = hit + gap;
  const columns = Math.max(1, Math.min(4, Math.floor((inner + gap) / pitch)));
  const start = top + pad + Math.ceil(4 / columns) * pitch;
  const parts = [], tabs = [];
  let active = 0, removed = false, shown = false;
  function plate(name, cx, cy, width, height, draw, select) {
    const p = part(kit, `avatar-${name}`, cx, cy, width, height, draw,
      (item, input) => { if (!removed && item.alive && !item.disabled) select(input); },
      { kind: 'plate', noMat: true, depth: 1.69 });
    if (!onChange && !name.startsWith('tab-')) disableTarget(menu, p, true);
    parts.push(p);
    return p;
  }
  function clear(from) {
    for (const p of parts.splice(from)) kit.remove(p);
  }
  function change(key, next) {
    if (value[key] === next) return;
    value = { ...value, [key]: next };
    for (const p of parts.slice(5)) if (p.optionKey === key) p.redraw();
    onChange({ ...value });
  }
  function row(i, label, key, choice) {
    const equipment = choice === undefined;
    const p = plate(equipment ? key : `${key}-${choice}`, x, start + hit / 2 + i * pitch, inner, hit, (g, W, H) => {
      const selected = !equipment && value[key] === choice;
      rr(g, 1, 1, W - 2, H - 2, 16);
      g.fillStyle = selected ? palette.selectedFill : palette.rowFill; g.fill();
      text(g, label, equipment ? 18 : W / 2, H / 2 + BODY * .36, { size: BODY,
        align: equipment ? 'left' : 'center', color: selected ? palette.highlightText : palette.text, max: W - (equipment ? 106 : 36) });
      if (equipment) toggle(g, W - 72, H / 2 - 15, value[key]);
    }, () => change(key, equipment ? !value[key] : choice));
    p.optionKey = key;
  }
  const diameter = Math.min(inner, bottom - pad - start, 420), cy = start + diameter / 2;
  const radius = diameter / 2 - 12;
  function pickColor(point) {
    if (!onChange || removed || active !== 2) return false;
    const dx = point.x - x, dy = point.y - cy, s = Math.hypot(dx, dy) / radius;
    if (s > 1) return false;
    const hue = (Math.atan2(dx, -dy) / tau + 1) % 1 * 6;
    const channel = n => {
      const k = (hue + n) % 6;
      return Math.round(255 * (1 - s * Math.max(0, Math.min(k, 4-k, 1)))).toString(16).padStart(2,'0');
    };
    change('color', '#' + [5,3,1].map(channel).join(''));
    return true;
  }
  function wheel() {
    const disk = part(kit, 'avatar-wheel', x, cy, diameter, diameter, (g, W, H) => {
      g.save(); g.translate(W/2,H/2);
      const hue = g.createConicGradient(-Math.PI/2, 0, 0);
      for (let i=0; i<=6; i++) hue.addColorStop(i/6, `hsl(${60*i},100%,50%)`);
      g.beginPath(); g.arc(0,0,radius,0,tau); g.fillStyle = hue; g.fill();
      const saturation = g.createRadialGradient(0,0,0,0,0,radius);
      saturation.addColorStop(0,'white'); saturation.addColorStop(1,'rgba(255,255,255,0)');
      g.fillStyle = saturation; g.fill();
      const [r,bg,b] = value.color.slice(1).match(/../g).map(v => parseInt(v,16));
      const delta = 255 - Math.min(r,bg,b);
      const a = !delta ? 0 : tau/6 * (r===255 ? (bg-b)/delta : bg===255 ? 2+(b-r)/delta : 4+(r-bg)/delta);
      g.beginPath(); g.arc(Math.sin(a)*radius*delta/255,-Math.cos(a)*radius*delta/255,9,0,tau);
      g.lineWidth=6; g.strokeStyle='#102032'; g.stroke(); g.lineWidth=3; g.strokeStyle='#fff'; g.stroke(); g.restore();
    }, undefined, { kind: 'plate', noMat: true, depth: 1.69 });
    disk.optionKey = 'color'; parts.push(disk);
    // Keep discrete native ray and dwell targets over the continuous pointer wheel.
    const size = Math.max(hit, Math.floor((diameter - 2 * Math.SQRT2 * gap) / (1 + 2 * Math.SQRT2)));
    [...hues, '#ffffff'].forEach((color, i) => {
      const angle = i * tau / 8, r = i === 8 ? 0 : (diameter - size) / 2;
      plate(`color-${i}`, x + r * Math.sin(angle), cy - r * Math.cos(angle), size, size, () => {}, input => {
        if (input !== 'pointer') change('color', color);
      });
    });
  }
  function options() {
    if (active === 0) { row(0, 'Style A', 'style', 'A'); row(1, 'Style B', 'style', 'B'); }
    if (active === 1) { row(0, 'Helmet', 'helmet'); row(1, 'Shoes', 'shoes'); row(2, 'Knee pads', 'pads'); }
    if (active === 2) wheel();
    if (active === 3) { row(0, 'No Effect', 'effect', 'none'); row(1, 'Dots', 'effect', 'dots'); row(2, 'Wireframe', 'effect', 'wireframe'); }
  }
  function switchGroup(i) {
    if (active === i) return;
    const previous = active, staged = parts.length;
    active = i;
    try {
      options();
      if (shown) kit.reveal(parts.slice(staged));
    } catch (error) {
      active = previous;
      clear(staged);
      throw error;
    }
    for (const p of parts.splice(5, staged - 5)) kit.remove(p);
    tabs[previous].redraw(); tabs[i].redraw();
  }
  try {
    parts.push(part(kit, 'avatar-controls', x, (top + bottom) / 2, w, bottom - top, g => {
      g.fillStyle = palette.divider; g.fillRect(pad, start - top - gap / 2 - 1, inner, 2);
    }));
    groups.forEach((label, i) => {
      const line = Math.floor(i / columns), count = Math.min(columns, 4 - line * columns);
      const step = count > 1 ? (inner - hit) / (count - 1) : 0;
      const cx = x + (i % columns - (count - 1) / 2) * step;
      const tab = plate(`tab-${i}`, cx, top + pad + hit / 2 + line * pitch, hit, hit, (g, W, H) => {
        rr(g, 1, 1, W - 2, H - 2, 16);
        if (active === i) { g.fillStyle = palette.selectedFill; g.fill(); }
        else { g.strokeStyle = palette.divider; g.lineWidth = strokeWidth(2, kit.metrics); g.stroke(); }
        g.save(); g.translate(W / 2, H / 2);
        icon(g, i, ICON, active === i ? palette.highlight : palette.text); g.restore();
      }, () => switchGroup(i));
      tabs.push(tab);
      hoverTip(kit, tab, label, { width: 220, height: hit });
    });
    options();
  } catch (error) { clear(0); throw error; }
  return { parts, pickColor,
    reveal(opts) { if (!removed) { shown = true; kit.reveal(parts, opts); } },
    remove() { if (!removed) { removed = true; clear(0); } },
  };
}
