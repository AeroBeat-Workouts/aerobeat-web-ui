export const names = ['Sunbeam', 'Drizzle', 'Gust', 'Volt', 'Prism', 'Cyclone'];

const skies = [
  ['#ef395e', '#ff983c'], ['#18479e', '#107fa9'], ['#07575c', '#21ae89'],
  ['#17143f', '#9339ce'], ['#34217b', '#2778c5'], ['#071833', '#124c86'],
];

export function paint(g, i) {
  function gradient(a, b, top = -40, bottom = 40) {
    const color = g.createLinearGradient(0, top, 0, bottom);
    color.addColorStop(0, a);
    color.addColorStop(1, b);
    return color;
  }
  function fill(d, color) {
    g.fillStyle = color;
    g.fill(new Path2D(d));
  }
  function line(d, color, width) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke(new Path2D(d));
  }
  function dot(x, y, r, color) {
    const p = new Path2D();
    p.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = color;
    g.fill(p);
    return p;
  }

  g.save();
  g.lineCap = g.lineJoin = 'round';
  g.clip(dot(0, 0, 40, gradient(...skies[i])));
  if (i === 0) {
    for (let j = 0; j < 8; j++) {
      line('M0 -24V-31', '#fff7ad', 6);
      g.rotate(Math.PI / 4);
    }
    dot(0, 0, 18, gradient('#fffed2', '#ffcf28', -18, 18));
    line('M-12 -3Q-10 -10 -4 -12', '#fff', 4);
  } else if (i === 1) {
    fill('M-18 4C-34 4 -34 -17 -18 -17C-12 -34 12 -32 15 -17C32 -19 34 4 18 4Z',
      gradient('#fff', '#b1eaff', -16, 4));
    line('M-13 12L-18 22M2 12L-5 27M17 12L12 22', '#69ffff', 6);
  } else if (i === 2) {
    line('M-24 -7H-6C10 -7 4 -29 -7 -22Q-10 -20 -10 -18M-29 4H17C34 4 30 -19 17 -13L14 -10', '#edfff9', 6);
    line('M-14 15H5C17 15 13 31 3 25', '#baff92', 6);
  } else if (i === 3) {
    line('M-30 0L-22 -4M21 10L29 6M-20 18L-24 24M21 -16L26 -22', '#ff94ef', 4);
    const bolt = 'M2 -30H17L5 -7H21L-11 31L-5 6H-20Z';
    line(bolt, '#ff52ac', 6);
    fill(bolt, gradient('#fffcba', '#ffbb21', -18, 18));
    fill('M2 -30H10L-8 0L-20 6Z', '#fffde7');
  } else if (i === 4) {
    ['#ff597c', '#ffd34b', '#46ffd7', '#94aaff'].forEach((color, j) => {
      const r = 29 - j * 5;
      line(`M${-r} 11a${r} ${r} 0 0 1 ${2 * r} 0`, color, 5.5);
    });
    for (const x of [-21, 21]) {
      dot(x, 12, 10, '#fff');
      dot(x - 7, 16, 6, '#fff');
      dot(x + 7, 16, 6, '#fff');
    }
    fill('M0 -34L3 -29L9 -27L3 -25L0 -20L-3 -25L-9 -27L-3 -29Z', '#fff');
  } else if (i === 5) {
    for (const color of ['#65ffe2', '#7ccaff']) {
      fill('M29 -20C12 -38 -23 -28 -23 -3C-23 13 -10 20 3 16C-13 13 -15 -5 -4 -12C5 -19 20 -13 29 -20Z',
        gradient(color, '#fff', -27, 15));
      line('M-30 6Q-32 -9 -25 -17', color, 3);
      g.rotate(Math.PI);
    }
    dot(0, 0, 6, '#fff3ac');
  }
  g.restore();
}
