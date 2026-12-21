export const names = ['Food Drive', 'Shared Roots', 'Book Share', 'Helping Hand', 'Unity Circle', 'Dream Block'];

export function paint(g,i) {
  const ink='#241739', milk='#fff8dd', gold='#ffce46', coral='#ff556c', mint='#39efbe';
  function blend(a,b) {
    const f=g.createLinearGradient(-8,-32,8,32);
    f.addColorStop(0,a); f.addColorStop(1,b); return f;
  }
  function path(d,fill,w=3) {
    const p=new Path2D(d);
    if (fill) { g.fillStyle=fill; g.fill(p); }
    if (w) { g.lineWidth=w; g.stroke(p); }
  }
  function heart(x,y,s,fill) {
    g.save(); g.translate(x,y); g.scale(s,s);
    path('M0 11 C-22 -3 -8 -16 0 -7 C8 -16 22 -3 0 11Z',fill,2.6/s);
    g.restore();
  }
  const skies=[['#2476bc','#74ffdc'],['#ffe661','#ff7763'],['#9f62ff','#ffafca'],
    ['#531195','#ff8255'],['#042452','#038f9d'],['#6419af','#ff5875']];
  g.save(); g.lineJoin=g.lineCap='round'; g.strokeStyle=ink;
  g.fillStyle=blend(...skies[i]); g.fillRect(-40,-40,80,80);
  if (i>=3) {
    for (let j=0;j<12;j++) {
      path('M0 0 L-4 -40 H4Z','#ffffff20',0); g.rotate(Math.PI/6);
    }
  }
  if (i===0) {
    path('M-19 2 L-24 -19 C-26 -32 -11 -34 -8 -23 L-2 2Z',gold);
    path('M-22 -16 l6 -4 M-20 -8 l6 -4');
    path('M9 -17 Q10 -29 23 -27 Q22 -16 9 -17Z',mint);
    path('M9 -14 C-7 -22 -11 -4 2 5 H18 C31 -7 24 -23 9 -14Z',coral);
    path('M-25 -3 H25 L20 24 H-20Z',blend(milk,'#ff9a32'));
    heart(0,10,.91,coral);
  } else if (i===1) {
    path('M0 8 V-14 M0 -5 Q-24 -3 -25 -23 Q-3 -24 0 -5Z','#1ace94');
    path('M0 -12 Q0 -30 23 -30 Q22 -12 0 -12Z',mint);
    path('M-21 5 H21 L16 26 H-16Z','#cb5042');
    path('M-24 1 H24 V10 H-24Z',milk);
    heart(0,17,.65,gold);
  } else if (i===2) {
    path('M-28 -10 H28 V22 H6 Q0 29 -6 22 H-28Z',mint);
    path('M0 -6 Q-9 -16 -24 -14 V16 Q-10 15 0 21 Q10 15 24 16 V-14 Q9 -16 0 -6 V21',milk);
    path('M-17 -3 l10 3 M-17 5 l10 3 M17 -3 l-10 3 M17 5 l-10 3');
    heart(0,-20,1,coral);
  } else if (i===3) {
    heart(3,-13,1.5,gold);
    path('M-24 10 Q-14 0 -3 5 L8 8 Q14 10 10 15 L23 6 C29 2 34 10 27 15 L6 27 L-22 22Z',milk);
    path('M10 15 L-3 14');
    path('M-31 6 L-19 4 L-16 25 L-27 27Z',mint);
    path('M-25 -15 h7 M-21.5 -18.5 v7 M23 -22 l4 -5');
  } else if (i===4) {
    for (const color of [gold,coral,mint,'#bc96ff']) {
      path('M-24 -15 Q0 -24 24 -15 L19 -7 Q0 -13 -19 -7Z',color);
      path('M-7 -26 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0',color);
      g.rotate(Math.PI/2);
    }
    heart(0,0,.84,milk);
  } else {
    path('M-31 20 V1 L-18 -10 L-5 1 V20Z',mint);
    path('M31 20 V1 L18 -10 L5 1 V20Z',gold);
    path('M-15 26 V-3 L0 -17 L15 -3 V26Z',milk);
    path('M-20 -3 L0 -22 L20 -3 L15 2 L0 -12 L-15 2Z',coral);
    heart(0,10,1,coral);
    path('M-26 7 h5 v7 h-5Z M21 7 h5 v7 h-5Z',ink,0);
  }
  g.restore();
}
