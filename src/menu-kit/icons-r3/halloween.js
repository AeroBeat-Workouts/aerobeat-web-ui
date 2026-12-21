export const names = ['Boo Buddy', 'Candy Peak', 'Grin Gourd', 'Moon Swoop', 'Velvet Web', 'Fizz Flask'];

export function paint(g,i) {
  const ink='#1c1037', white='#fffbea', gold='#ffdb40', lime='#abff42', pink='#ff5799';
  function gradient(...colors) {
    const fill=g.createLinearGradient(-6,-30,6,30);
    colors.forEach((color,j)=>fill.addColorStop(j/(colors.length-1),color));
    return fill;
  }
  function draw(p,fill,width) {
    if (fill) { g.fillStyle=fill; g.fill(p); }
    if (width) { g.lineWidth=width; g.stroke(p); }
    return p;
  }
  const shape=(d,...args)=>draw(new Path2D(d),...args);
  function dot(x,y,r,...args) {
    const p=new Path2D(); p.arc(x,y,r,0,Math.PI*2);
    return draw(p,...args);
  }
  const skies=[['#3f168b','#fe65b5'],['#134881','#2effca'],['#341363','#a44bea'],
    ['#170947','#8931da','#ff739b'],['#940e47','#ff6c22','#ffda57'],['#170e48','#6d1ec4','#ec4bc7']];
  g.save(); g.lineJoin=g.lineCap='round'; g.strokeStyle=ink;
  g.clip(dot(0,0,40,gradient(...skies[i])));
  if (i===0) {
    shape('M-23 26 Q-19 18 -21 9 C-39 -6 -27 -12 -20 -6 C-20 -37 20 -37 20 -6 C32 -16 36 0 21 8 Q20 18 25 24 Q19 30 10 21 Q1 35 -9 22 Q-15 29 -23 26Z',gradient(white,white,'#9fd3ff'),3);
    for (const x of [-9,9]) { dot(x,-7,4,ink); dot(x*1.5,1,3,pink); }
    dot(0,4,5,ink);
  } else if (i===1) {
    const candy=shape('M-25 11 L-8 -24 Q0 -34 8 -24 L25 11 Q32 26 15 26 H-15 Q-32 26 -25 11Z',gradient(white,'#ffdd91'),3);
    g.save(); g.clip(candy);
    shape('M-30 -12 Q0 -6 30 -12 V30 H-30Z','#ff7618');
    shape('M-30 9 Q0 15 30 9 V30 H-30Z',gold);
    g.restore(); draw(candy,null,3);
    for (const x of [-10,10]) dot(x,-1,3,ink);
    shape('M-4 3 Q0 9 4 3',null,2.5);
  } else if (i===2) {
    shape('M-5 -13 L-8 -27 L3 -30 L6 -13Z',lime,3);
    const rind=gradient(gold,'#ff9515','#ff4219');
    for (const x of [-11,11,0]) {
      const p=new Path2D(); p.ellipse(x,5,17,x===0?23:20,0,0,Math.PI*2); draw(p,rind,3);
    }
    shape('M-21 2 L-11 -9 L-5 3Z M21 2 L11 -9 L5 3Z M-19 8 L-8 11 V15 H-2 V11 L19 8 Q0 35 -19 8Z',ink);
  } else if (i===3) {
    dot(0,-6,26,gradient(white,gold,'#ff8426'));
    shape('M0 23 Q-5 13 -16 18 Q-18 7 -32 11 Q-32 -8 -17 -11 L-10 -1 L-11 -16 L-3 -9 H3 L11 -16 L10 -1 L17 -11 Q32 -8 32 11 Q18 7 16 18 Q5 13 0 23Z',ink);
    for (const s of [-1,1]) {
      g.save(); g.scale(s,1); dot(5,1,2.5,lime);
      shape('M11 11 L18 -6 Q26 -1 28 6 Q20 3 11 11Z','#a757ff'); g.restore();
    }
    shape('M-4 7 H4 L2 12 L0 9 L-2 12Z',white);
  } else if (i===4) {
    g.strokeStyle=white;
    for (let j=0;j<8;j++) {
      shape('M0 0 V-42 M0 -30 Q8 -19 21 -21',null,2);
      g.rotate(Math.PI/4);
    }
    g.strokeStyle=ink;
    for (const s of [-1,1]) {
      g.save(); g.scale(s,1);
      shape('M10 -5 L19 -12 L21 -23 M12 0 L25 -5 L30 -13 M12 6 L26 7 L30 16 M10 11 L19 17 L18 26',null,4);
      g.restore();
    }
    dot(0,-7,15,gradient('#cc73ff','#522180'),3);
    dot(0,-12,5,pink); dot(0,8,15,ink);
    for (const x of [-6,6]) { dot(x,6,5,white); dot(x,7,2.7,ink); }
    shape('M-5 14 H5 L3 19 L0 16 L-3 19Z',white);
  } else {
    shape('M-7 -16 H7 V-6 C34 8 24 31 0 31 C-24 31 -34 8 -7 -6Z',gradient(white,'#66ddff','#3383bb'),3);
    shape('M-16 6 Q-7 0 2 5 T16 5 C25 21 3 32 -11 23 Q-21 17 -16 6Z',gradient(white,lime,'#00cb74'),2);
    shape('M-11 -21 H11 V-13 H-11Z',white,3);
    for (const [x,y,r] of [[-5,12,3],[7,18,4],[18,-24,4],[-18,-12,3],[2,-30,5]]) dot(x,y,r,lime,2);
    dot(-12,11,2,white);
  }
  if (i===3 || i===5) for (const [x,y] of [[-26,-17],[27,-10],[-22,23],[18,27]]) {
    g.save(); g.translate(x,y); shape('M0 -6 L2 -1 L5 0 L2 1 L0 6 L-2 1 L-5 0 L-2 -1Z',white); g.restore();
  }
  g.restore();
}
