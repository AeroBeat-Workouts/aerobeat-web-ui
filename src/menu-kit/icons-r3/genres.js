export const names = ['Rock', 'Pop', 'Hip Hop', 'Jazz', 'Disco', 'Synthwave'];

export function paint(g, i) {
  const ink = '#191333', white = '#fffbe4';
  const skies = [
    ['#ffce49', '#ee3949'], ['#ffa5de', '#9037cd'], ['#92ffd3', '#0798ae'],
    ['#46309b', '#101533'], ['#fa47ab', '#45169c'], ['#22125e', '#ec268b'],
  ];
  function blend(a, b) {
    const grad = g.createLinearGradient(0, -40, 0, 40);
    grad.addColorStop(0, a);
    grad.addColorStop(1, b);
    return grad;
  }
  function draw(p, fill, width) {
    g.fillStyle = fill;
    g.fill(p);
    if (width) {
      g.strokeStyle = ink;
      g.lineWidth = width;
      g.stroke(p);
    }
    return p;
  }
  const shape = (d, fill, width) => draw(new Path2D(d), fill, width);
  function oval(x, y, rx, ry, fill, width) {
    const p = new Path2D();
    p.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    return draw(p, fill, width);
  }
  function line(d, color, width) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke(new Path2D(d));
  }
  function glint(x, y, r) {
    g.save();
    g.translate(x, y);
    g.scale(r, r);
    shape('M0 -1 Q.1 -.1 .85 0 Q.1 .1 0 1 Q-.1 .1 -.85 0 Q-.1 -.1 0 -1', white);
    g.restore();
  }

  g.save();
  g.lineJoin = g.lineCap = 'round';
  g.clip(oval(0, 0, 40, 40, blend(...skies[i])));
  if (i === 0) {
    shape('M-26 -13 L-10 -26 L-13 -16 L-2 -20 L-21 -3 L-18 -14Z', white);
    g.rotate(Math.PI / 4);
    shape('M-5 1 Q-17 -12 -15 3 C-12 15 -24 13 -19 26 Q-15 35 0 33 Q21 34 19 19 C18 12 9 14 15 -1 Q10 4 5 4Z', '#42e6ec', 3.5);
    shape('M-4 12 V-23 L-7 -31 L5 -35 L4 12Z', '#633663', 3);
    line('M0 -26 V20', white, 2);
    line('M-7 20 H7 M-5 12 H5', ink, 4);
    oval(11, 25, 2, 2, ink);
  } else if (i === 1) {
    glint(-21, -13, 10);
    glint(20, 14, 7);
    g.rotate(.63);
    shape('M-10 -4 L-5 30 Q0 34 5 30 L10 -4Z', '#4de8ff', 3.5);
    oval(0, -14, 16, 16, blend(white, '#ffa02d'), 3.5);
    line('M-15 -14 H15 M0 9 V14', ink, 4);
    line('M-9 -21 Q-6 -25 -2 -25', white, 3);
    line('M-5 -8 H5', '#ed673b', 2.5);
  } else if (i === 2) {
    g.rotate(-.12);
    line('M-15 -15 V-25 H15 V-15', ink, 5);
    shape('M-30 -15 H30 V18 H-30Z', '#ffe24a', 3.5);
    for (const x of [-17, 17]) {
      oval(x, 3, 10, 10, '#4b3868', 3);
      oval(x, 3, 4, 4, '#ff5880', 2);
    }
    shape('M-8 -12 H8 V-4 H-8Z', ink);
    line('M-4 -8 H3', '#68ffde', 3);
    line('M-3 5 H3 M-3 11 H3', ink, 2.5);
  } else if (i === 3) {
    glint(8, -24, 7);
    glint(-26, 6, 5);
    shape('M-28 -20 Q-13 -34 -5 -18 L-3 10 Q-1 21 6 12 L8 4 Q8 -4 3 -10 L29 -4 Q21 1 20 9 C16 37 -14 35 -16 13 L-14 -15 Q-16 -23 -25 -16Z', blend('#fff7a3', '#ff8c17'), 3.5);
    g.rotate(.23);
    oval(14, -10, 14, 5, '#aa402d', 3);
    line('M3 -12 H24', '#fffbb3', 2);
    g.rotate(-.23);
    for (const y of [-9, 0, 9]) oval(-11, y, 3.5, 3.5, white, 2);
    line('M-6 21 Q2 27 10 18', '#fffab2', 3);
  } else if (i === 4) {
    line('M0 -40 V-22', white, 3);
    g.save();
    g.clip(oval(0, 3, 26, 26, blend('#f9ffff', '#42b9ff'), 4));
    shape('M-27 2 H-8 V14 H-27 M8 -10 H25 V2 H8 M-8 14 H8 V30 H-8', '#9874fe');
    shape('M-8 -10 H8 V2 H-8 M8 14 H24 V26 H8', '#ffb8fc');
    line('M-27 2 H27 M-25 -12 Q0 -7 25 -12 M-25 16 Q0 11 25 16 M-3 -24 Q-14 2 -3 30 M3 -24 Q14 2 3 30 M-9 -23 Q-30 2 -9 29 M9 -23 Q30 2 9 29', '#493586', 2);
    g.restore();
    glint(-19, -14, 12);
    glint(23, 15, 9);
    glint(23, -21, 5);
  } else {
    oval(0, -10, 21, 21, blend('#fff33b', '#ff266e'));
    line('M-22 -12 H22 M-22 -5 H22 M-22 2 H22', '#672071', 3);
    glint(-25, -20, 5);
    glint(25, -16, 4);
    g.rotate(-.13);
    shape('M-27 -4 H27 L31 19 H-31Z', '#64fffc', 3.5);
    shape('M-26 1 H26 L29 17 H-29Z', white, 2);
    for (const x of [-20, -12, -4, 4, 12, 20]) {
      line(`M${x} 2 v15`, ink, 1.8);
      if (x !== -4) line(`M${x} 2 v7`, ink, 5);
    }
    line('M-24 25 H24 M-13 31 H13', '#ff92da', 2.5);
  }
  g.restore();
}
