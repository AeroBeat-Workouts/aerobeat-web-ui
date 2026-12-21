export const names = ['Page One', 'First Rays', 'New Leaf', 'Wish Crane', 'Peak Promise', 'Golden Goal'];

export function paint(g,i) {
  const ink='#201644', white='#fffde9', gold='#ffdb39', coral='#ff4269';
  function fade(a,b) {
    const f=g.createLinearGradient(-6,-28,6,31);
    f.addColorStop(0,a); f.addColorStop(1,b); return f;
  }
  function draw(p,fill,width,color=ink) {
    if (fill) { g.fillStyle=fill; g.fill(p); }
    if (width) { g.strokeStyle=color; g.lineWidth=width; g.stroke(p); }
    return p;
  }
  const shape=(d,...args)=>draw(new Path2D(d),...args);
  function dot(x,y,r,...args) {
    const p=new Path2D(); p.arc(x,y,r,0,Math.PI*2); return draw(p,...args);
  }
  g.save(); g.lineJoin=g.lineCap='round';
  const sky=[['#3c52d4','#68ffff'],['#fb488a','#ffcd58'],['#058ec3','#95ffe9'],
    ['#371d8e','#f54891'],['#272280','#ff7155'],['#241355','#009fbc']][i];
  g.clip(dot(0,0,40,fade(...sky)));
  if (i===0) {
    shape('M-25 -19 H25 V17 L16 26 H-25Z',white,3);
    shape('M16 26 V17 H25Z','#69cfed',2);
    shape('M-25 -20 H25 V-8 H-25Z',coral,3);
    shape('M-13 -26 V-15 M13 -26 V-15',null,5);
    shape('M-8 2 L0 -4 H4 V14 H10 V20 H-9 V14 H-3 V5 L-6 7Z',ink);
  } else if (i===1) {
    for (let j=0;j<7;j++) {
      g.save(); g.translate(0,7); g.rotate((j-3)*Math.PI/7);
      shape('M0 -25 V-34',null,4,white); g.restore();
    }
    dot(0,7,20,fade(white,gold),3);
    shape('M-43 8 H43 V42 H-43Z',fade('#72ffeb','#0478c2'),3);
    shape('M-14 14 H14 M-8 21 H8 M-4 28 H4',null,4,white);
  } else if (i===2) {
    shape('M0 21 Q4 -5 -12 -11',null,5);
    shape('M-2 1 Q-26 6 -30 -19 Q-4 -23 -2 1Z','#bbff50',3);
    shape('M0 -3 Q-1 -29 27 -27 Q26 1 0 -3Z',fade('#ebff65','#10dc76'),3);
    shape('M-23 10 H23 L17 28 H-17Z',coral,3);
    shape('M-26 7 H26 V15 H-26Z',gold,3);
  } else if (i===3) {
    shape('M-8 10 L-9 -25 L14 4 L31 -5 L11 15Z','#ffaf31',3);
    shape('M-34 -8 L-20 -18 L-6 4 L30 -5 L8 21 L-15 11 L-21 -9Z',white,3);
    shape('M-10 4 L20 -25 L8 21Z',fade(white,'#62eaff'),3);
    shape('M-10 4 L8 21 L-15 11Z','#5698d7',2);
  } else if (i===4) {
    dot(0,-7,19,gold,3);
    shape('M-45 24 L-24 -3 L-15 7 L3 -17 L19 7 L26 0 L44 25 V44 H-45Z',fade('#69efff','#3830aa'),3);
    shape('M-15 7 L3 -17 L19 7 L7 3 L2 9 L-5 3Z',white,2);
    shape('M-8 38 Q23 24 -2 13 Q38 28 6 40Z',gold);
  } else {
    dot(0,1,27,gold,3); dot(0,1,21,coral,2); dot(0,1,14,white,2); dot(0,1,7,coral);
    const check='M-14 0 L-4 11 L18 -12';
    shape(check,null,10); shape(check,null,5,'#57ffc8');
  }
  if (i>=3) {
    shape('M-21 -29 L-19 -23 L-13 -21 L-19 -19 L-21 -13 L-23 -19 L-29 -21 L-23 -23Z',white);
    shape('M25 11 L27 17 L33 19 L27 21 L25 27 L23 21 L17 19 L23 17Z',white);
  }
  g.restore();
}
