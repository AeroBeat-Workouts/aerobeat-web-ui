export const names = ['Rimshot', 'Bassline', 'Strum', 'Turbo Pad', 'Premiere', 'Encore'];

export function paint(g,i) {
  const ink='#121639', white='#fffde8', mint='#59ffde', pink='#ff4385';
  function gradient(...colors) {
    const fill=g.createLinearGradient(-10,-29,10,28);
    colors.forEach((color,j)=>fill.addColorStop(j/(colors.length-1),color));
    return fill;
  }
  function draw(path,fill,width=0,color=ink) {
    if (fill) { g.fillStyle=fill; g.fill(path); }
    if (width) { g.lineWidth=width; g.strokeStyle=color; g.stroke(path); }
    return path;
  }
  const shape=(d,...args)=>draw(new Path2D(d),...args);
  function oval(x,y,w,h,...args) {
    const p=new Path2D(); p.ellipse(x,y,w,h,0,0,2*Math.PI);
    return draw(p,...args);
  }
  function box(x,y,w,h,r,...args) {
    const p=new Path2D(); p.roundRect(x,y,w,h,r);
    draw(p,...args);
  }
  const gold=gradient(white,'#ffdf55','#ff841b');
  const sky=[['#28baca','#aaffce'],['#fa5484','#ffe486'],['#5040cc','#55f0fa'],
    ['#211056','#a530ef'],['#650d59','#ff504e'],['#102077','#00b6bd']][i];
  g.save(); g.lineJoin=g.lineCap='round';
  g.clip(oval(0,0,40,40,gradient(...sky)));
  if (i>=3) {
    for (let j=0;j<12;j++) {
      shape('M0 0 L-5 -41 H5 Z','#ffffff18');
      g.rotate(Math.PI/6);
    }
    for (const [x,y] of [[-21,-23],[23,21],[17,-27],[-28,13]]) {
      shape(`M${x} ${y-7} l2 5 4 2 -4 2 -2 5 -2 -5 -4 -2 4 -2Z`,white);
    }
  }
  if (i===0) { // Parade drum
    shape('M-26 -2 V17 C-26 31 26 31 26 17 V-2Z',gradient('#ffbc49',pink,'#c21646'),4);
    shape('M-24 2 L-16 21 -8 7 0 24 8 7 16 21 24 2',null,3.5,gold);
    oval(0,-2,26,10,white,4);
    for (const side of [-1,1]) {
      g.save(); g.scale(side,1);
      const stick='M-7 -3 L-20 -25';
      shape(stick,null,8); shape(stick,null,3.5,gold);
      oval(-7,-3,4,4,gold,2.5); g.restore();
    }
  } else if (i===1) { // Headphones and level meter
    const band='M-25 9 V-3 A25 25 0 0 1 25 -3 V9';
    shape(band,null,11); shape(band,null,5,mint);
    for (const x of [-24,10]) {
      box(x,-4,14,28,6,gradient(white,mint,'#1685eb'),4);
      box(x+4,1,4,12,2,white);
    }
    shape('M-5 7 V13 M0 1 V19 M5 5 V15',null,3,ink);
  } else if (i===2) { // Sunburst acoustic
    g.rotate(.73);
    shape('M0 -7 C-10 -15 -19 -6 -14 4 C-29 16 -17 33 0 33 C17 33 29 16 14 4 C19 -6 10 -15 0 -7Z',gold,3.5);
    box(-4,-28,8,32,2,'#ab4b43',3);
    shape('M-8 -31 H8 M-8 -25 H8',null,3);
    box(-5,-35,10,13,3,gold,3);
    oval(0,8,8,8,ink,2,white);
    shape('M-8 21 H8',null,4);
  } else if (i===3) { // Neon arcade pad
    shape('M-15 -17 Q-24 -19 -28 -6 L-33 11 C-35 24 -25 28 -17 19 L-10 11 H10 L17 19 C25 28 35 24 33 11 L28 -6 Q24 -19 15 -17 Q0 -13 -15 -17Z',gradient(white,mint,'#3972ff'),4);
    shape('M-22 -2 H-8 M-15 -9 V5',null,5);
    oval(12,1,4,4,pink,2.5);
    oval(21,-6,4,4,gold,2.5);
    shape('M-3 -8 H3 L-1 -2 H4 L-4 7 -2 0 H-6Z',ink);
  } else if (i===4) { // Open cinema slate
    box(-25,-8,50,31,5,gradient('#704097',ink),3.5,ink);
    box(-25,-9,50,9,2,gold,3);
    shape('M-18 -8 L-12 -1 H-5 L-11 -8Z M-2 -8 L4 -1 H11 L5 -8Z M14 -8 L20 -1 H25 L20 -8Z',ink);
    g.translate(-24,-11); g.rotate(-.32);
    box(0,-9,50,9,2,white,3);
    shape('M4 -1 L10 -8 H17 L11 -1Z M20 -1 L26 -8 H33 L27 -1Z M36 -1 L42 -8 H49 L43 -1Z',ink);
    g.rotate(.32); g.translate(24,11);
    shape('M0 1 L3 7 11 8 5 13 7 20 0 16 -7 20 -5 13 -11 8 -3 7Z',gold);
  } else { // Gilded stage microphone
    g.rotate(.63);
    shape('M-10 -4 H10 L6 29 Q0 34 -6 29Z',gradient(pink,'#a034bc',ink),3.5);
    oval(0,-14,17,17,gold,4);
    shape('M-15 -18 H15 M-15 -11 H15 M-5 -28 Q-10 -14 -5 -2 M5 -28 Q10 -14 5 -2',null,2.5);
    box(-12,-2,24,7,3,gold,3);
    box(-2,9,4,9,2,mint);
  }
  g.restore();
}
