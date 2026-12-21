export const names = ['Yellow Loop', 'Kind Note', 'Honor Pin', 'Golden Salute', 'Service Seal', 'Laurel Heart'];

export function paint(g,i) {
  const ink='#172045', cream='#fffae5', gold='#ffcf45', rose='#ff5066';
  function blend(a,b) {
    const f=g.createLinearGradient(-8,-30,8,30);
    f.addColorStop(0,a); f.addColorStop(1,b); return f;
  }
  function draw(p,fill,w=0,color=ink) {
    if (fill) { g.fillStyle=fill; g.fill(p); }
    if (w) { g.lineWidth=w; g.strokeStyle=color; g.stroke(p); }
    return p;
  }
  const shape=(d,...args)=>draw(new Path2D(d),...args);
  function dot(x,y,r,...args) {
    const p=new Path2D(); p.arc(x,y,r,0,Math.PI*2); return draw(p,...args);
  }
  function heart(y,s,fill) {
    g.save(); g.translate(0,y); g.scale(s,s);
    shape('M0 19 C-36 -3 -13 -26 0 -12 C13 -26 36 -3 0 19Z',fill,3);
    shape('M-13 -6 Q-12 -10 -8 -10',null,3,cream); g.restore();
  }
  function star(y,s,fill) {
    g.save(); g.translate(0,y); g.scale(s,s);
    shape('M0 -20 L6 -7 L21 -6 L10 4 L13 19 L0 12 L-13 19 L-10 4 L-21 -6 L-6 -7Z',fill,3);
    g.restore();
  }
  const skies=[['#254385','#329ea8'],['#69509f','#ffac83'],['#168b9d','#89efc5'],
    ['#442575','#e8676b'],['#113960','#4aa7ce'],['#142452','#297679']];
  g.save(); g.lineJoin=g.lineCap='round';
  g.clip(dot(0,0,40,blend(...skies[i])));
  if (i===0) {
    shape('M-15 -15 Q-12 -33 0 -32 Q13 -33 15 -15 Q0 -25 -15 -15Z','#ed9827',3);
    shape('M10 -27 Q14 -15 3 -5 L-24 20 L-14 21 L-12 32 L13 1 Q25 -15 10 -27Z',gold,3);
    shape('M-10 -27 Q-14 -15 -3 -5 L24 20 L14 21 L12 32 L-13 1 Q-25 -15 -10 -27Z',blend(cream,gold),3);
  } else if (i===1) {
    g.rotate(-.13);
    shape('M-27 -8 L0 -29 L27 -8 V21 H-27Z','#ffb44c',3);
    shape('M-21 -21 H21 V15 H-21Z',cream,3);
    heart(-7,.6,rose);
    shape('M-27 -7 L0 9 L27 -7 V22 H-27Z',gold,3);
    shape('M-26 21 L-6 6 M26 21 L6 6',null,2.5);
  } else if (i===2) {
    g.rotate(-.12);
    shape('M-20 -27 H20 V-9 L0 7 L-20 -9Z','#4657be',3);
    shape('M-6 -25 H6 V0 H-6Z',cream);
    dot(0,11,21,blend(cream,'#f6a628'),3);
    dot(0,11,15,ink); star(10,.58,gold);
  } else if (i===3) {
    for (const side of [-1,1]) {
      g.save(); g.scale(side,1);
      shape('M4 -11 L34 -16 Q34 -7 26 -5 L31 -4 Q28 4 21 5 L25 7 Q22 14 7 15Z',blend(cream,gold),3);
      shape('M15 -3 L26 -5 M14 6 L21 5',null,2.5); g.restore();
    }
    dot(0,0,19,ink,3,gold); star(0,.78,gold);
    shape('M0 -15 V0 L-15 -4 L-4 -5Z',cream);
    for (const y of [-29,29]) dot(0,y,3,cream);
  } else if (i===4) {
    shape('M-16 2 L-24 26 L-13 23 L-7 33 L0 12 L7 33 L13 23 L24 26 L16 2Z',rose,3);
    g.save(); g.translate(0,-7);
    for (let j=0;j<12;j++) {
      g.rotate(Math.PI/6); dot(0,-20,7,j%2?gold:cream,2);
    }
    dot(0,0,20,'#20428f',3); dot(0,0,16,null,2,gold);
    heart(0,.69,rose); g.restore();
  } else {
    for (const side of [-1,1]) {
      g.save(); g.scale(side,1);
      shape('M-5 30 Q28 22 27 -11',null,4,gold);
      for (const [x,y,a] of [[6,26,1.35],[16,20,1],[24,11,.55],[27,0,.14],[27,-10,-.38]]) {
        g.save(); g.translate(x,y); g.rotate(a);
        shape('M0 2 Q-10 -7 0 -16 Q10 -7 0 2Z',gold,2); g.restore();
      }
      g.restore();
    }
    heart(-1,1.02,blend('#ff9a84','#ee2456')); star(-27,.38,cream);
  }
  g.restore();
}
