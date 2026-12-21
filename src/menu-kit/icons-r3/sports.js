export const names = ['Kickoff', 'Tipoff', 'Touchdown', 'Fireball', 'Orbit Ace', 'Royal Strike'];

const skies = [
  ['#acfa64', '#00765b'], ['#68eaff', '#4132ad'], ['#ffda67', '#e74258'],
  ['#712984', '#190f46'], ['#224392', '#100c39'], ['#fe72bf', '#50168d'],
];

export function paint(g, i) {
  const ink = '#121937';
  const white = '#fffef2';
  function gradient(top, bottom) {
    const fill = g.createLinearGradient(-8, -30, 8, 30);
    fill.addColorStop(0, top);
    fill.addColorStop(1, bottom);
    return fill;
  }
  function draw(path, fill, width = 0, color = ink) {
    if (fill) { g.fillStyle = fill; g.fill(path); }
    if (width) { g.lineWidth = width; g.strokeStyle = color; g.stroke(path); }
    return path;
  }
  const shape = (d, ...args) => draw(new Path2D(d), ...args);
  function dot(x, y, r, ...args) {
    const path = new Path2D();
    path.arc(x, y, r, 0, Math.PI * 2);
    return draw(path, ...args);
  }
  g.save();
  g.lineJoin = g.lineCap = 'round';
  g.clip(dot(0, 0, 40, gradient(...skies[i])));

  if (i === 0) {
    g.rotate(-0.21);
    dot(0, 0, 28, gradient(white, '#addcf5'), 4);
    shape('M0 -12 L12 -4 7 10 -7 10 -12 -4Z', ink);
    for (let n = 0; n < 5; n++) {
      shape('M0 -10 V-23', null, 3);
      shape('M0 -19 L-9 -23 -7 -27 Q0 -29 7 -27 L9 -23Z', ink);
      g.rotate(2 * Math.PI / 5);
    }
  } else if (i === 1) {
    g.rotate(0.45);
    dot(0, 0, 28, gradient('#ffdf59', '#ff491e'), 4);
    shape('M-28 0 H28 M0 -28 V28 M-20 -19 Q0 0 -20 19 M20 -19 Q0 0 20 19', null, 3.5);
    shape('M-10 -21 L-6 -23', null, 3, '#fff6af');
  } else if (i === 2) {
    g.rotate(-0.62);
    shape('M-34 0 C-19 -28 19 -28 34 0 C19 28 -19 28 -34 0Z', gradient('#ed9042', '#772432'), 4);
    shape('M-21 -12 Q-16 0 -21 12 M21 -12 Q16 0 21 12', null, 5, white);
    shape('M-11 0 H11 M-7 -5 V5 M0 -5 V5 M7 -5 V5', null, 3.5, white);
  } else if (i === 3) {
    shape('M-28 9 Q-28 -12 1 -32 L-3 -20 Q12 -29 29 -27 Q15 -15 14 -5 L26 -10 Q18 13 -5 25Z', '#ff4b25', 3);
    shape('M-24 11 L-10 -16 -10 -8 15 -21 3 0 13 -2 -6 22Z', '#ffcf32');
    g.translate(-8, 9);
    g.rotate(0.35);
    dot(0, 0, 19, gradient(white, '#ffc89a'), 3);
    for (let side = 0; side < 2; side++) {
      shape('M-11 -15 Q0 0 -11 15 M-12 -8 L-5 -11 M-9 0 H-2 M-12 8 L-5 11', null, 2.6, '#cb2443');
      g.scale(-1, 1);
    }
  } else if (i === 4) {
    shape('M-30 -14 H-20 M-25 -19 V-9 M17 22 H25 M21 18 V26', null, 3, white);
    g.rotate(-0.48);
    shape('M-35 0 C-35 -14 35 -14 35 0', null, 5, '#bf71ff');
    dot(0, 0, 22, gradient('#ffff86', '#73da19'), 3);
    shape('M-15 -14 Q0 -7 -15 14 M15 -14 Q0 -7 15 14', null, 4, white);
    shape('M-35 0 C-35 16 35 16 35 0', null, 8);
    shape('M-35 0 C-35 16 35 16 35 0', null, 4, '#4dfaff');
    dot(26, 8, 5, white, 2);
  } else if (i === 5) {
    shape('M-17 -7 L-22 -26 -9 -20 0 -33 9 -20 22 -26 17 -7Z', gradient('#fff789', '#ff9416'), 3);
    shape('M0 -24 L4 -19 0 -14 -4 -19Z', '#e33165');
    dot(0, 8, 23, gradient('#78f9ff', '#3536bf'), 3.5);
    dot(-9, 3, 4, ink);
    dot(2, -3, 4, ink);
    dot(4, 10, 4.5, ink);
    shape('M-14 16 Q-9 24 0 24', null, 3, '#8af8ff');
    shape('M22 -5 L25 2 32 5 25 8 22 15 19 8 12 5 19 2Z', white);
  }
  g.restore();
}
