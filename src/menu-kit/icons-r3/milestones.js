export const names = ['Peak Flag', 'Pulse Medal', 'Sun Cup', 'Winged Gem', 'Ember Torch', 'Aurora Crown'];

const skies = [
  ['#55e4eb', '#2352a4'], ['#ffad78', '#b22261'], ['#59dba5', '#07546b'],
  ['#ad61ee', '#231352'], ['#4654ab', '#180f34'], ['#146689', '#201144'],
];

export function paint(g, i) {
  const ink = '#201835', white = '#fffbea';
  const gradient = (a, b) => {
    const fill = g.createLinearGradient(-10, -32, 10, 32);
    fill.addColorStop(0, a);
    fill.addColorStop(1, b);
    return fill;
  };
  const gold = gradient('#fff8a7', '#ff971c');
  const ice = gradient('#ddffff', '#4cc4f6');
  function draw(path, fill, width = 0, stroke = ink) {
    if (fill) { g.fillStyle = fill; g.fill(path); }
    if (width) { g.lineWidth = width; g.strokeStyle = stroke; g.stroke(path); }
    return path;
  }
  const shape = (d, ...args) => draw(new Path2D(d), ...args);
  function circle(x, y, r, ...args) {
    const p = new Path2D();
    p.arc(x, y, r, 0, Math.PI * 2);
    return draw(p, ...args);
  }
  function mirror(fn) {
    g.save();
    fn();
    g.scale(-1, 1);
    fn();
    g.restore();
  }

  g.save();
  g.lineJoin = g.lineCap = 'round';
  g.clip(circle(0, 0, 40, gradient(...skies[i])));
  if (i === 0) {
    circle(-18, -12, 10, '#fff6ac');
    shape('M-3 -29V0', null, 4);
    shape('M-3 -28L24 -21L-3 -12Z', '#ff5452', 3);
    shape('M-42 34L-3 -9L14 10L21 4L43 31V42H-42Z', ice, 3);
    shape('M-3 -7L-6 18L-20 39H38L20 7L14 14Z', '#3973cc');
    shape('M-19 11L-3 -7L12 10L4 8L0 14L-7 7Z', white);
  } else if (i === 1) {
    mirror(() => shape('M-25 -26H-8L7 0L-7 8Z', '#58eaff', 3));
    circle(0, 9, 21, gold, 3);
    circle(0, 9, 15, '#76264e', 2);
    shape('M-11 10H-6L-2 1L3 17L6 9H11', null, 3.5, white);
  } else if (i === 2) {
    mirror(() => {
      const handle = 'M-16 -16H-29Q-28 2 -12 2';
      shape(handle, null, 9);
      shape(handle, null, 4, gold);
    });
    shape('M-19 -23H19Q19 4 5 8V17L15 20V26H-15V20L-5 17V8Q-19 4 -19 -23Z', gold, 3);
    shape('M-13 -17Q-13 -7 -9 -4', null, 4, white);
    shape('M2 -18L5 -11L11 -9L5 -6L2 1L-1 -6L-7 -9L-1 -11Z', '#ab4526');
  } else if (i === 3) {
    mirror(() => {
      shape('M-8 -7L-33 -16Q-30 7 -12 13L-5 10Z', ice, 3);
      shape('M-28 -3L-16 2M-23 5L-14 8', null, 2.5, '#473287');
    });
    shape('M0 -23L16 -4L0 24L-16 -4Z', '#ff65b2', 3.5);
    shape('M0 -20L-14 -4H-5Z', white);
    shape('M-14 -4H14L0 21Z', '#ab207f');
    shape('M0 -20L6 -4L0 21L-5 -4Z', '#ffadd5');
    shape('M-6 29L0 32L6 29', null, 3, gold);
  } else if (i === 4) {
    shape('M-16 2C-24 -13 -5 -15 -6 -33Q10 -26 8 -13L16 -20Q25 -4 13 5Z', gradient('#ff9861', '#fa164e'), 3);
    shape('M-8 3Q-11 -5 1 -17Q1 -10 7 -6Q11 -1 7 4Z', '#fff498');
    shape('M-15 6H15L7 15L4 30H-4L-7 15Z', gold, 3);
    shape('M-18 2H18V9H-18Z', ice, 3);
    mirror(() => shape('M-24 -9L-28 -15M-24 5L-30 7', null, 3, '#ffda85'));
  } else {
    mirror(() => {
      shape('M-19 -14L-17 -23L-12 -19L-14 -11Z', '#7dffeb');
      circle(-28, -17, 4, gold, 2);
    });
    shape('M-28 -14L-12 -4L0 -26L12 -4L28 -14L20 17L0 23L-20 17Z', gold, 3);
    shape('M-20 9L0 14L20 9L19 16L0 21L-19 16Z', '#c35a28');
    shape('M0 -14L10 0L0 14L-10 0Z', '#21e7ca', 3);
    shape('M0 -11V0H-7Z', white);
    shape('M0 11V0H7Z', '#086995');
    circle(0, -27, 4, white, 2);
  }
  g.restore();
}
