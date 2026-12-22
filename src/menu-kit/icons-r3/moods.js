export const names = ['Giggles', 'Blue', 'Cheeky', 'Fired Up', 'Smitten', 'Starstruck'];

export function paint(g, i) {
  const ink = '#271738';
  const [sky, shade, light, base] = [
    ['#ff7564', '#98204e', '#fff992', '#ffac23'],
    ['#7760cd', '#202058', '#a2faff', '#429eff'],
    ['#27cdbc', '#075065', '#eaff81', '#60de82'],
    ['#622454', '#190f33', '#ffef76', '#ff4428'],
    ['#ff9771', '#9e1765', '#ffebf6', '#ff72ac'],
    ['#27e4ff', '#35228e', '#7850ca', '#20174b'],
  ][i];
  function fade(a, b) {
    const color = g.createLinearGradient(-8, -30, 8, 30);
    color.addColorStop(0, a);
    color.addColorStop(1, b);
    return color;
  }
  function fill(d, color = ink) {
    g.fillStyle = color;
    g.fill(new Path2D(d));
  }
  function line(d, width = 4, color = ink) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke(new Path2D(d));
  }
  function oval(x, y, w, h, color = ink) {
    g.beginPath();
    g.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    g.fillStyle = color;
    g.fill();
  }
  g.save();
  g.lineCap = g.lineJoin = 'round';
  oval(0, 0, 40, 40, fade(sky, shade));
  g.clip();
  const skin = fade(light, base);
  if (i === 0) {
    g.rotate(-0.15);
    oval(0, 1, 30, 28, skin);
    line('M-20 -5 Q-14 -17 -7 -5 M7 -5 Q14 -17 20 -5');
    for (const x of [-22, 22]) oval(x, 3, 5, 3, '#ff8050');
    fill('M-16 3 Q0 7 16 3 C13 28 -13 28 -16 3');
    fill('M-9 16 Q0 8 9 16 Q0 24 -9 16', '#ff6279');
  } else if (i === 1) {
    fill('M0 -34 C-6 -22 -28 -9 -28 6 C-28 40 28 40 28 6 C28 -9 6 -22 0 -34', skin);
    line('M-19 0 Q-11 0 -7 -6 M7 -6 Q11 0 19 0 M-7 18 Q0 10 7 18');
    fill('M-15 3 C-32 23 -1 23 -15 3', '#efffff');
  } else if (i === 2) {
    g.rotate(0.18);
    fill('M-29 1 Q-29 -25 -6 -25 L10 -25 Q30 -24 29 3 Q29 29 0 29 Q-30 29 -29 1', skin);
    oval(-13, -6, 5, 8);
    oval(-14, -9, 2, 2, 'white');
    line('M7 -10 L19 -6 L8 -3 M-16 6 Q-3 18 17 4');
    fill('M0 13 L13 7 C21 25 4 29 0 13', '#ff4679');
    line('M7 11 L9 15', 2, '#b92459');
  } else if (i === 3) {
    fill('M-27 3 L-31 -17 L-18 -9 Q-20 -23 -3 -36 Q-4 -25 9 -15 L17 -28 Q29 -16 28 4 C28 40 -31 41 -27 3', skin);
    fill('M-21 -6 L-4 2 Q-20 15 -21 -6 M21 -6 L4 2 Q20 15 21 -6');
    line('M-22 -7 L-5 1 M22 -7 L5 1 M-9 18 Q0 8 9 18');
  } else if (i === 4) {
    fill('M0 32 C-60 -4 -21 -44 0 -20 C21 -44 60 -4 0 32', skin);
    line('M-21 -7 Q-15 4 -8 -7 M8 -7 Q15 4 21 -7 M-6 7 Q0 15 6 7');
    for (const x of [-17, 17]) oval(x, 4, 5, 3, '#fa3977');
    fill('M21 -25 L24 -34 L27 -25 L34 -23 L27 -20 L24 -12 L21 -20 L14 -23', '#fffba4');
  } else {
    oval(0, 0, 30, 30, skin);
    for (const x of [-14, 14]) {
      g.save();
      g.translate(x, -6);
      fill('M0 -14 L4 -5 L14 -4 L6 3 L9 13 L0 8 L-9 13 L-6 3 L-14 -4 L-4 -5', '#ffdf53');
      fill('M0 -8 L2 -2 L7 0 L2 2 L0 7 L-2 2 L-7 0 L-2 -2', 'white');
      g.restore();
    }
    oval(0, 16, 6, 8, '#a6ffff');
    oval(0, 17, 3, 5);
    line('M-8 -25 L-11 -31 M0 -26 V-35 M8 -25 L11 -31', 3, '#fff');
  }
  g.restore();
}
