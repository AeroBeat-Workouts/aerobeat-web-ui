export const animals = ['Miso', 'Biscuit', 'Chirp', 'Gummy', 'Saffron', 'Sonar'];

export function animal(g,i) {
  const ink = '#082341', white = '#fffef2';
  function gradient(...colors) {
    const fill = g.createLinearGradient(-8,-32,8,33);
    colors.forEach((color,j) => fill.addColorStop(j/(colors.length-1),color));
    return fill;
  }
  function draw(path,fill,width=0,color=ink) {
    if (fill) { g.fillStyle=fill; g.fill(path); }
    if (width) { g.strokeStyle=color; g.lineWidth=width; g.stroke(path); }
    return path;
  }
  const shape = (d,...args) => draw(new Path2D(d),...args);
  function oval(x,y,w,h,...args) {
    const path = new Path2D(); path.ellipse(x,y,w,h,0,0,Math.PI*2);
    return draw(path,...args);
  }
  function pair(paint) {
    paint(); g.save(); g.scale(-1,1); paint(); g.restore();
  }
  function eye(x,y,r,iris) {
    oval(x,y,r,r+1,iris,2.5);
    oval(x,y-1,r*.68,r*.85,ink);
    oval(x-1.5,y-2.5,2,2,white);
  }
  g.save(); g.lineJoin=g.lineCap='round';
  const sky = [['#ff668a','#ffdf79'],['#00afa7','#93ffda'],['#5236cc','#68eafa'],
    ['#2f167e','#0de2ed'],['#61116b','#ff5880'],['#ff6591','#ffdf75']][i];
  g.clip(oval(0,0,40,40,gradient(...sky)));
  if (i>=3) {
    pair(() => shape('M24 -26 Q25 -20 30 -19 Q25 -18 24 -12 Q23 -18 18 -19 Q23 -20 24 -26',white));
  }
  if (i===0) { // Midnight kitten
    shape('M-27 0 L-24 -28 Q-23 -31 -9 -18 Q0 -21 9 -18 Q23 -31 24 -28 L27 0 C38 34 -38 34 -27 0Z',gradient('#886aff','#433798',ink),3);
    pair(() => {
      shape('M16 -15 L21 -22 L22 -10Z','#ff96be');
      shape('M19 10 L34 7 M19 14 L32 18',null,2.4,white);
    });
    eye(-12,2,8,'#5affde'); eye(12,2,8,'#ffd34d');
    shape('M-4 9 Q0 7 4 9 L0 13Z','#ff97b4');
    shape('M-7 14 Q-4 18 0 13 Q4 18 7 14',null,2.4,white);
  } else if (i===1) { // Floppy ears and a heart-shaped blaze
    g.rotate(-.14);
    pair(() => shape('M10 -18 C31 -34 42 11 30 13 Q17 15 10 -18Z',gradient('#b8582d','#572342'),3));
    oval(0,1,25,26,gradient('#ffe08b','#f78c3d'),3);
    shape('M0 -16 C-11 -24 -11 -11 -5 -6 L-7 4 C-31 10 -12 26 0 25 C12 26 31 10 7 4 L5 -6 C11 -11 11 -24 0 -16Z',white);
    eye(-12,-2,5,'#99512b'); eye(12,-2,5,'#99512b');
    shape('M-6 14 V21 C-6 31 6 31 6 21 V14Z','#ff6487',2.5);
    shape('M-11 12 Q-6 19 0 12 Q6 19 11 12 M0 12 V7',null,2.6);
    shape('M-7 6 C-7 1 7 1 7 6 Q0 17 -7 6',ink);
    oval(-2,5,2,1,white);
  } else if (i===2) { // Cockatiel
    shape('M-22 35 Q-19 21 -24 14 C-33 -2 -22 -18 -11 -19 Q-18 -29 -22 -29 Q-7 -32 0 -23 Q-2 -31 -9 -36 Q9 -34 12 -17 Q32 -9 24 14 Q19 23 23 35Z',gradient('#ffb230','#fff993',white),3);
    pair(() => oval(18,10,7,6,'#ff6539'));
    eye(-11,-1,5.5,'#966544'); eye(11,-1,5.5,'#966544');
    shape('M-8 9 Q0 -4 8 9 L0 18Z','#ff9a22',2.6);
    shape('M-6 10 Q0 7 6 10',null,2);
  } else if (i===3) { // Axolotl, branching coral gills
    const coral = gradient('#ffba86','#ff2677','#bc168d');
    pair(() => {
      shape('M15 10 Q40 28 34 10 L27 5 Q40 3 36 -9 L24 -5 Q34 -27 19 -21 L12 -7Z',coral,2.6);
      shape('M17 1 L23 -13 M18 3 L32 -2 M17 5 L30 13',null,2,'#ffadbc');
    });
    oval(0,25,15,20,coral,3);
    shape('M-24 8 C-24 -26 24 -26 24 8 C24 28 -24 28 -24 8Z',gradient(white,'#ffcee9','#ff76b6'),3);
    pair(() => oval(16,11,4,2.5,'#ff477c'));
    eye(-13,2,5.5,'#8658ff'); eye(13,2,5.5,'#8658ff');
    shape('M-7 8 Q0 17 7 8',null,3);
    oval(0,-10,2,2,white);
  } else if (i===4) { // Sun tiger
    const gold = gradient('#fff073','#ff9422','#ec4124');
    pair(() => { oval(19,-16,10,10,gold,3); oval(19,-16,6,6,ink); });
    oval(0,2,29,26,gold,3);
    pair(() => {
      shape('M7 -22 L13 -20 L7 -11Z M28 -6 L19 0 L29 0Z M28 6 L18 9 L26 12Z',ink);
      shape('M4 0 Q10 -12 21 -8 L15 -1Z',white);
      oval(7,15,11,9,white);
    });
    shape('M-4 -24 H4 L0 -10Z',ink);
    eye(-11,3,5.5,'#00facc'); eye(11,3,5.5,'#00facc');
    pair(() => shape('M4 1 L18 -5',null,3.5));
    shape('M-6 10 Q0 7 6 10 L0 16Z',ink);
    shape('M-8 17 Q-4 21 0 16 Q4 21 8 17',null,2.5);
  } else { // Breaching orca
    shape('M-35 31 Q-31 10 -21 -3 Q-19 -19 -10 -29 Q-4 -24 -6 -14 C12 -27 37 -7 30 10 Q26 23 3 25 L-8 40Z',gradient('#4666bd',ink,'#081033'),3);
    shape('M-10 -2 Q-9 -15 7 -12 Q5 -4 -10 -2 M-8 37 Q-1 15 12 15 Q23 15 29 9 Q25 22 2 24Z',white);
    eye(12,3,6,'#55f9fa');
    shape('M-7 10 Q-17 11 -27 24 Q-8 26 -3 16',gradient('#3f9dfe',ink),2.5);
    shape('M-40 21 Q-18 37 7 26 Q22 20 25 29 L18 28 Q26 36 40 24 V42 H-40Z',gradient(white,'#91ffff','#047aca'),3,white);
    oval(-29,-8,3,3,white); oval(-24,-15,2,2,white);
  }
  g.restore();
}
