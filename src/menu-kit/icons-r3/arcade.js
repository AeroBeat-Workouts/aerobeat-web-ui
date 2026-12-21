export const names = ['Extra Life', 'Volt Token', 'Brick Pop', 'Neon Racer', 'Prize Claw', 'Night Shift'];

export function paint(g, i) {
  const ink = '#160f39', white = '#fffbe4', gold = '#ffda46', pink = '#ff4088', ice = '#58ffee';
  const [top, bottom] = [
    ['#29227d', '#07bcca'], ['#7316ae', '#ed4376'], ['#122360', '#6e34c1'],
    ['#351074', '#ff5668'], ['#004079', '#16dfc3'], ['#31145b', '#a725ca'],
  ][i];
  const bg = g.createLinearGradient(0, -40, 0, 40);
  bg.addColorStop(0, top); bg.addColorStop(1, bottom);
  const box = (x, y, w, h, color) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
  const shape = (d, color) => { g.fillStyle = color; g.fill(new Path2D(d)); };
  function spark(x, y) {
    box(x - 5, y - 1.5, 10, 3, white);
    box(x - 1.5, y - 5, 3, 10, white);
  }
  g.save();
  const disc = new Path2D();
  disc.arc(0, 0, 40, 0, Math.PI * 2);
  g.clip(disc);
  box(-40, -40, 80, 80, bg);
  if (i === 0) {
    const colors = { X: ink, W: white, H: '#ff96ad', R: '#ff395d', S: '#be145c' };
    const rows = [
      '..XXX...XXX..', '.XHHHXXXHHHX.', 'XHWWRHXHRRRRX', 'XHWRRRRRRRRSX',
      'XRRRRRRRRRRSX', 'XRRRRRRRRRSSX', '.XRRRRRRRSSX.', '..XRRRRRSSX..',
      '...XRRRSSX...', '....XRSSX....', '.....XSX.....', '......X......',
    ];
    rows.forEach((row, y) => [...row].forEach((c, x) => {
      if (c !== '.') box(x * 5 - 32.5, y * 5 - 28, 5, 5, colors[c]);
    }));
    spark(23, 14);
  } else if (i === 1) {
    const rim = 'M-12 -29H12L27 -14V12L12 27H-12L-27 12V-14Z';
    g.translate(0, 5); shape(rim, ink);
    g.translate(0, -5); shape(rim, gold);
    shape('M-12 -29H12L6 -23H-10L-21 -12V1L-27 7V-14Z', white);
    shape('M-9 -20H9L19 -10V9L9 19H-9L-19 9V-10Z', '#ab391c');
    shape('M1 -16H12L3 -4H12L-7 16L-3 3H-12Z', gold);
    spark(22, -19);
  } else if (i === 2) {
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        if (row === 2 && col !== 0) continue;
        const x = col * 19 - 27, y = row * 10 - 23;
        box(x, y, 16, 8, [pink, gold, ice][row]);
        box(x, y, 16, 2, '#ffffff88');
      }
    }
    shape('M-6 22L9 1L15 6Z', '#ff9a54');
    box(8, 0, 9, 9, white);
    box(-24, 21, 36, 7, pink); box(-18, 21, 24, 7, ice);
    box(22, -1, 5, 5, ice); box(0, 3, 4, 4, ice);
  } else if (i === 3) {
    shape('M-21 -11A21 21 0 0 1 21 -11Z', gold);
    box(-20, -8, 40, 4, '#ff9e40');
    box(-40, 0, 80, 40, ink);
    shape('M-12 0H12L40 40H-40Z', '#544098');
    shape('M-11 0H-14L-38 30H-30ZM11 0H14L38 30H30Z', ice);
    box(-21, 19, 10, 10, ink); box(11, 19, 10, 10, ink);
    shape('M-26 8L-18 4L-11 -8H11L18 4L26 8V23H-26Z', pink);
    shape('M-14 4L-9 -4H9L14 4Z', ink);
    box(-23, 10, 46, 9, ink);
    for (const x of [-20, 7]) box(x, 12, 13, 5, gold);
    box(-6, 21, 12, 4, ice);
  } else if (i === 4) {
    box(-5, -40, 10, 24, ink);
    for (const side of [-1, 1]) {
      g.save(); g.scale(side, 1);
      shape('M3 -23H15L30 -6V7L16 19L20 3V-3L6 -13Z', ink);
      shape('M8 -19H14L26 -5V5L22 9V-4Z', white);
      g.restore();
    }
    box(-10, -28, 20, 17, gold); box(-5, -23, 10, 7, ink);
    shape('M-17 10L-9 0H9L17 10L0 32Z', ink);
    shape('M-13 10L-7 3H7L13 10L0 26Z', pink);
    shape('M-13 10L-7 3H7L13 10Z', '#ffadce');
    shape('M-5 10L0 3L5 10L0 26Z', white);
    spark(-20, 21);
  } else {
    shape('M-21 -31H21V-18L18 -14V4L25 12V18H19V32H-19V18H-25V12L-18 4V-14L-21 -18Z', ice);
    box(-18, -28, 36, 8, pink);
    for (const x of [-12, -3, 6]) shape(`M${x} -22l5 -4h6l-5 4Z`, white);
    box(-15, -17, 30, 22, ink);
    shape('M-10 1L0 -13L10 1L0 -3Z', gold);
    shape('M-17 7H17L21 13H-21Z', '#6561ce');
    box(-12, 4, 4, 8, ink); box(-14, 1, 8, 6, pink);
    box(3, 9, 5, 3, gold); box(11, 9, 5, 3, pink);
    box(-16, 18, 32, 14, ink); box(-6, 20, 12, 9, pink); box(-2, 21, 4, 6, ink);
    spark(-29, -9); spark(29, 0);
  }
  g.restore();
}
