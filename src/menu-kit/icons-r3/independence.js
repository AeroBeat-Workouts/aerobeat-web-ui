export const names = ['July Pop', 'Parade Drum', 'Picnic Slice', 'Bronze Ring', 'July Finale', 'Regatta'];

export function paint(g,i) {
  const ink='#141840', white='#fffceb', red='#ff334f', blue='#1879ff', gold='#ffcd39';
  function blend(a,b) {
    const f=g.createLinearGradient(-6,-29,6,30);
    f.addColorStop(0,a); f.addColorStop(1,b); return f;
  }
  function draw(p,c,w=0,line=ink) {
    if (c) { g.fillStyle=c; g.fill(p); }
    if (w) { g.strokeStyle=line; g.lineWidth=w; g.stroke(p); }
    return p;
  }
  const path=(d,...args)=>draw(new Path2D(d),...args);
  function dot(x,y,r,...args) {
    const p=new Path2D(); p.arc(x,y,r,0,2*Math.PI); return draw(p,...args);
  }
  function star(x,y,r,c) {
    g.save(); g.translate(x,y); g.scale(r/10,r/10);
    path('M0 -10 L3 -3 L10 -2 L5 3 L6 10 L0 6 L-6 10 L-5 3 L-10 -2 L-3 -3Z',c);
    g.restore();
  }
  const skies=[['#045cca','#4cf4ef'],['#4b2296','#ff7388'],['#ff7934','#ffe96e'],
    ['#222976','#007dde'],['#081444','#701ead'],['#4830ac','#ff7167']];
  g.save(); g.lineCap=g.lineJoin='round';
  g.clip(dot(0,0,40,blend(...skies[i])));
  if (i===0) {
    g.rotate(.3);
    path('M-5 10 H5 V28 A5 5 0 0 1 -5 28Z','#ffbb62',3);
    const pop=path('M-17 11 V-13 A17 17 0 0 1 17 -13 V11 Q17 16 12 16 H-12 Q-17 16 -17 11Z',white);
    path('M-17 -13 A17 17 0 0 1 17 -13 Q9 -7 0 -12 T-17 -13Z',red);
    path('M-17 1 Q-9 -4 0 1 T17 1 V11 Q17 16 12 16 H-12 Q-17 16 -17 11Z',blue);
    draw(pop,null,3); path('M-10 -16 Q-9 -21 -5 -22',null,4,white);
    star(-26,2,6,white); star(25,-8,6,gold);
  } else if (i===1) {
    g.rotate(-.2);
    path('M-26 -7 H26 V16 Q0 30 -26 16Z',red,3);
    path('M-24 -4 L-12 19 L0 0 L12 19 L24 -4 M-25 14 Q0 25 25 14',null,4,gold);
    path('M-26 -10 C-26 -22 26 -22 26 -10 V-5 C26 7 -26 7 -26 -5Z',blue,3);
    path('M-26 -10 C-26 -22 26 -22 26 -10 S-26 2 -26 -10Z',white,2);
    for (const s of [-1,1]) {
      g.save(); g.scale(s,1); path('M6 -10 L20 -27',null,5,gold); dot(6,-10,4,gold,2); g.restore();
    }
  } else if (i===2) {
    g.rotate(-.25);
    path('M0 -27 L32 0 A32 32 0 0 1 -32 0Z','#03995a',3);
    path('M-30 -2 Q0 51 30 -2 L0 -27Z','#ebffab');
    path('M-27 -5 Q0 43 27 -5 L0 -27Z',red);
    for (const [x,y] of [[0,-13],[-13,-4],[13,-4],[0,7]]) path(`M${x} ${y}v4`,null,4);
    star(-24,-18,6,white); star(23,-19,5,white);
  } else if (i===3) {
    for (const s of [-1,1]) {
      g.save(); g.scale(s,1); path('M24 -15 L30 -20 M27 -6 L35 -7',null,4,white); g.restore();
    }
    g.rotate(.16);
    dot(0,20,9,gold,3); dot(0,-22,8,null,8,ink); dot(0,-22,8,null,4,gold);
    path('M-26 13 C-11 5 -24 -21 0 -21 S11 5 26 13 V19 H-26Z',blend('#fff785','#ed7414'),3);
    path('M-22 12 H22 M6 18 L1 9 L6 4 L2 -3',null,3);
    path('M-11 0 Q-11 -10 -6 -12',null,4,white); star(17,-21,7,gold);
  } else if (i===4) {
    for (let j=0;j<16;j++) {
      g.rotate(Math.PI/8);
      const c=[red,white,'#49dfff',gold][j%4];
      path(j%2?'M0 -12 Q2 -18 0 -23':'M0 -12 Q3 -22 0 -29',null,4,c);
      dot(0,j%2?-29:-35,2,c);
    }
    star(0,0,11,gold); star(-21,-21,6,white); star(22,21,6,white);
  } else {
    dot(0,-6,27,blend('#fff995','#ff903c'));
    path('M-40 12 Q-30 5 -15 12 T15 12 T45 12 V40 H-40Z',blue);
    path('M0 -30 V12',null,4);
    path('M-3 -28 L-27 5 H-3Z',red,3); star(-12,-4,6,white);
    path('M4 -24 Q24 -15 25 5 H4Z',white,3);
    path('M-29 10 H29 L17 24 H-16Z',ink,2);
    path('M-20 14 H20',null,3,gold);
    path('M-36 20 Q-27 14 -18 20 T0 20 T18 20 T36 20 V40 H-36Z','#08bfdc',3,white);
    path('M-12 29 Q-6 25 0 29 T12 29',null,3,white);
    star(-21,-20,5,white); star(17,-24,4,white);
  }
  g.restore();
}
