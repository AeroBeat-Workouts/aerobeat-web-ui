export const names = ['Melon Pop', 'Avo', 'Berry Blend', 'Orbit Glaze', 'Royal Pine', 'Aurora Swirl'];

export function paint(g,i) {
  const ink = '#23183e', cream = '#fff9db';
  function fade(...colors) {
    const fill = g.createLinearGradient(-6,-26,6,28);
    colors.forEach((c,j) => fill.addColorStop(j/(colors.length-1),c));
    return fill;
  }
  function draw(p,fill,width=0,line=ink) {
    if (fill) { g.fillStyle=fill; g.fill(p,'evenodd'); }
    if (width) { g.strokeStyle=line; g.lineWidth=width; g.stroke(p); }
    return p;
  }
  const shape = (d,...style) => draw(new Path2D(d),...style);
  function oval(x,y,w,h,...style) {
    const p = new Path2D(); p.ellipse(x,y,w,h,0,0,Math.PI*2);
    return draw(p,...style);
  }
  function smile(y) {
    for (const x of [-9,9]) oval(x,y,2.6,3.4,ink);
    shape(`M-4 ${y+2} q4 6 8 0`,null,2.5);
  }
  g.save(); g.lineCap=g.lineJoin='round';
  const sky = [['#00b7cd','#aaffbf'],['#ff8647','#ffef89'],['#6055dc','#ffabc9'],
    ['#201157','#705aff'],['#63105a','#ff546e'],['#00427e','#07edbe']][i];
  g.clip(oval(0,0,40,40,fade(...sky)));
  if (i>=3) {
    for (const x of [-26,26]) shape(`M${x} -24 l2 6 5 2 -5 2 -2 6 -2 -6 -5 -2 5 -2Z`,cream);
  }
  if (i===0) {
    g.rotate(-.22);
    shape('M-32 0 L0 -25 32 0 A32 32 0 0 1 -32 0Z','#29ce72',3);
    shape('M-27 -3 L0 -25 27 -3 C25 34 -25 34 -27 -3Z',cream);
    shape('M-25 -5 L0 -25 25 -5 C22 29 -22 29 -25 -5Z',fade('#ff9480','#ff174d'));
    for (const [x,y] of [[0,-14],[-17,5],[17,5],[-7,12],[7,12]]) oval(x,y,1.6,2.7,ink);
    smile(-3);
  } else if (i===1) {
    g.rotate(.23);
    shape('M0 -30 C16 -30 16 -12 22 1 C39 40 -39 40 -22 1 C-16 -12 -16 -30 0 -30Z','#00975e',3);
    shape('M0 -26 C12 -26 12 -10 18 2 C31 34 -31 34 -18 2 C-12 -10 -12 -26 0 -26Z',fade('#bafa4c',cream));
    oval(0,12,11,10,fade('#ffda73','#a13f2a'),2.5);
    oval(-4,9,3,2,'#ffd693'); smile(-10);
  } else if (i===2) {
    shape('M4 -10 L12 -29 23 -26',null,8);
    shape('M4 -10 L12 -29 23 -26',null,3.5,'#57ffde');
    shape('M-19 -12 H19 L14 26 Q0 31 -14 26Z',fade('#ffdb88','#ff588d','#9821bb'),3);
    shape('M-19 -12 Q-18 -25 -7 -22 Q4 -29 11 -20 Q18 -21 19 -12Z',cream,3);
    oval(-12,-22,6,6,'#fc345d',2.5);
    shape('M-22 -13 H22 V-7 H-22Z','#adfff2',3);
    smile(5); shape('M-10 20 Q0 23 10 20',null,3,cream);
  } else if (i===3) {
    g.rotate(-.35);
    oval(0,0,25,25,fade('#ffe780','#df6726'),3);
    shape('M-23 -2 C-26 -26 16 -33 22 -9 Q27 6 18 5 Q15 17 8 10 Q1 23 -6 12 Q-18 21 -17 7 Q-24 7 -23 -2Z',fade('#ffbeed','#ff41ae','#862cff'),2.5);
    oval(0,0,7,7,'#492899',3);
    shape('M-13 -9 l4 -4 M4 -16 l5 2 M12 -5 l3 3',null,3,'#84fffd');
    shape('M-24 -8 C-58 9 55 9 24 -8',null,4,'#ffe76b');
    oval(29,0,5,5,'#4afffe',2);
  } else if (i===4) {
    shape('M-10 -9 L-19 -27 -6 -20 0 -35 7 -20 19 -27 10 -9Z',fade('#40ffbb','#018259'),3);
    oval(0,7,21,23,fade('#fffc88','#ffc52b','#ff7824'),3);
    shape('M-17 16 L-4 26 M-8 14 L6 26 M3 14 L14 22 M17 16 L4 26 M8 14 L-6 26 M-3 14 L-14 22',null,2,'#c46320');
    shape('M-15 -12 L-18 -22 -7 -17 0 -25 7 -17 18 -22 15 -12Z','#ffe953',2.5);
    oval(0,-17,3,3,'#ff3075'); smile(2);
  } else if (i===5) {
    shape('M-17 6 H17 L2 32 H-2Z',fade(cream,'#ff9c36'),3);
    shape('M-9 15 L4 24 M9 15 L-4 24',null,2,'#b95729');
    const swirl = fade('#fff999','#ff8bcc','#70ffff','#6a51ff');
    shape('M-14 -12 Q-18 -21 -6 -23 Q3 -25 0 -33 Q18 -27 13 -16 Q24 -11 18 -3 Q31 10 12 11 H-13 Q-30 10 -19 -3 Q-23 -9 -14 -12Z',swirl,3);
    shape('M-14 -12 Q4 -11 13 -16 M-19 -3 Q0 1 18 -3',null,2.5,'#772d96');
    shape('M-9 -18 L-4 -20 M-13 4 L-6 5',null,3,cream);
  }
  g.restore();
}
