export const names = ['Site Crew', 'Lunch Pail', 'Fresh Coat', 'Golden Shift', 'Night Builder', 'Steam Break'];

export function paint(g,i) {
  const ink='#171939', white='#fffde7', gold='#ffc537', teal='#27efcf', coral='#ff5055';
  function blend(a,b) {
    const f=g.createLinearGradient(-8,-26,8,26);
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
  function shine(x,y) {
    g.save(); g.translate(x,y); path('M0 -7 L2 -2 L7 0 L2 2 L0 7 L-2 2 L-7 0 L-2 -2Z',white); g.restore();
  }
  const skies=[['#214bb8','#32efde'],['#01757e','#92ff9b'],['#5624ad','#ff7ba6'],
    ['#321063','#f44361'],['#0e1047','#7d44ce'],['#096692','#0c2546']];
  g.save(); g.lineCap=g.lineJoin='round';
  g.clip(dot(0,0,40,blend(...skies[i])));
  if (i===0) {
    path('M-26 8 Q-26 -22 0 -22 T26 8Z',blend('#fff655','#ff8419'),3);
    path('M-5 0 L-7 -22 Q0 -27 7 -22 L5 0',gold,3);
    path('M-18 1 L-20 -8 M18 1 L20 -8',null,4,'#b85310');
    path('M-28 6 Q0 2 28 6 Q36 12 27 16 Q0 23 -27 16 Q-36 12 -28 6Z',gold,3);
    path('M-23 10 H4',null,3,white);
  } else if (i===1) {
    path('M-12 -11 V-20 Q-12 -24 -8 -24 H8 Q12 -24 12 -20 V-11',null,9);
    path('M-10 -17 V-21 H10 V-17',null,4,white);
    path('M-26 -8 Q-26 -15 -19 -15 H19 Q26 -15 26 -8 V17 Q26 22 21 22 H-21 Q-26 22 -26 17Z',blend('#ff9562','#d11d49'),3);
    path('M-25 -1 H25',null,4);
    for (const x of [-14,14]) {
      g.save(); g.translate(x,0); path('M-4 -6 H4 V6 H-4Z',gold,2); g.restore();
    }
    path('M0 15 C-15 6 -4 1 0 6 C4 1 15 6 0 15Z',white);
  } else if (i===2) {
    g.rotate(-.3);
    path('M15 -14 H26 V0 L-4 7 V17',null,7);
    path('M15 -14 H26 V0 L-4 7 V17',null,3,white);
    path('M-23 -23 H15 Q20 -23 20 -18 V-9 Q20 -5 15 -5 H-21 Q-26 -5 -26 -10 V-18 Q-26 -23 -23 -23Z',teal,3);
    path('M-20 -8 V3 Q-16 9 -13 3 V-8',teal,3);
    path('M-19 -16 H9',null,3,white);
    path('M-10 12 H2 V27 Q-4 34 -10 27Z',gold,3);
    dot(-17,12,3,teal);
  } else if (i===3) {
    for (let j=0;j<8;j++) {
      g.rotate(Math.PI/4); path('M-7 -20 L-6 -32 H6 L7 -20Z',gold,3);
    }
    dot(0,0,25,blend('#fff989','#ff910a'),3); dot(0,0,19,ink,2);
    for (let j=0;j<4;j++) { g.rotate(Math.PI/2); dot(0,-15,1.8,teal); }
    path('M-9 -7 L0 0 L9 -10',null,4,white); dot(0,0,4,coral);
    shine(-20,-20); shine(22,16);
  } else if (i===4) {
    dot(14,-18,11,gold); dot(19,-22,10,'#241655');
    path('M-40 22 H-30 V10 H-16 V25 H-1 V14 H12 V21 H40 V42 H-40Z',ink);
    path('M-18 30 V-24 H-9 V34 M-18 -16 L-9 -5 L-18 6 L-9 17 L-18 28',null,4,gold);
    path('M-28 -16 L-14 -30 L25 -16Z',null,3,gold);
    path('M-29 -16 H27 V-9 H-29Z',gold,2);
    path('M12 -9 V0 L3 8 M12 0 L21 8',null,3,white);
    path('M0 7 H25 V21 H0Z',coral,3); path('M7 12 V16 M13 12 V16 M19 12 V16',null,2,white);
    shine(-1,-24); shine(31,0);
  } else {
    for (const x of [-13,0,13]) {
      g.save(); g.translate(x,-14); path('M0 0 C7 -6 -7 -9 0 -15',null,3,teal); g.restore();
    }
    path('M14 -4 C37 -9 35 17 15 16',null,10);
    path('M14 -4 C37 -9 35 17 15 16',null,5,gold);
    path('M-25 -6 H17 V13 Q17 26 4 26 H-12 Q-25 26 -25 13Z',blend('#fff975','#ff8527'),3);
    path('M-25 -6 C-25 -14 17 -14 17 -6 S-25 2 -25 -6Z','#632036',3);
    path('M-4 21 C-27 8 -11 0 -4 8 C3 0 19 8 -4 21Z','#c81949',2);
    shine(-30,-12); shine(25,-17);
  }
  g.restore();
}
