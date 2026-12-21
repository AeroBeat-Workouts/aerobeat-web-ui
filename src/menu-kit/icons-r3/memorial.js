export const names = ['Field Poppy', 'Still Light', 'White Tulip', 'Dusk Vigil', 'Memory Spray', 'Ever Flame'];

export function paint(g,i) {
  const ink='#19203f', ivory='#fffbea', gold='#ffcf52', mint='#66efb4';
  function blend(a,b) {
    const f=g.createLinearGradient(0,-31,0,31);
    f.addColorStop(0,a); f.addColorStop(1,b); return f;
  }
  function draw(p,fill,w=0,color=ink) {
    if (fill) { g.fillStyle=fill; g.fill(p); }
    if (w) { g.strokeStyle=color; g.lineWidth=w; g.stroke(p); }
    return p;
  }
  const shape=(d,...args)=>draw(new Path2D(d),...args);
  function dot(x,y,r,...args) {
    const p=new Path2D(); p.arc(x,y,r,0,Math.PI*2); return draw(p,...args);
  }
  function poppy(x,y,s) {
    g.save(); g.translate(x,y); g.scale(s,s); g.rotate(.23);
    for (let j=0;j<4;j++) {
      g.rotate(Math.PI/2);
      shape('M0 0 C-33 -10 -12 -34 0 -26 C16 -33 28 -9 0 0Z',j%2?'#ff6252':'#e72b49',2.8);
    }
    dot(0,0,10,ink); dot(0,0,4,gold); g.restore();
  }
  const skies=[['#3598a1','#d3ffcc'],['#292357','#ab5796'],['#286090','#45d5bb'],
    ['#37236b','#ff9f6e'],['#22416a','#6cada8'],['#142553','#735697']];
  g.save(); g.lineJoin=g.lineCap='round';
  g.clip(dot(0,0,40,blend(...skies[i])));
  if (i===0) {
    shape('M-2 29 Q7 6 30 8 Q24 31 -2 29Z','#18825f',3);
    poppy(-3,-4,1);
  } else if (i===1) {
    dot(0,-14,21,'#ffb14435');
    shape('M0 -33 C0 -24 -22 -13 0 -5 C18 -6 13 -24 0 -33Z',gold,2.5);
    shape('M0 -20 Q-10 -7 0 -6 Q9 -8 0 -20',ivory);
    shape('M-15 0 H15 V25 Q0 31 -15 25Z',blend(ivory,'#ffbd81'),3);
    shape('M-15 0 Q0 -5 15 0 V7 Q13 13 9 8 V14 Q5 20 2 14 V7 Q-9 10 -15 6Z',ivory,2.5);
    shape('M0 -7 V0 M-22 28 H22',null,4);
  } else if (i===2) {
    shape('M0 0 V30 M0 30 Q-22 30 -27 5 Q-9 7 0 30 Q7 11 26 9 Q19 30 0 30Z',mint,3);
    shape('M-17 -8 Q-10 -27 0 -32 Q14 -25 18 -7Z','#c3deff',3);
    shape('M-21 -25 Q-2 -20 6 0 L0 8 Q-24 6 -21 -25Z',ivory,3);
    shape('M21 -25 Q1 -19 -5 7 Q24 12 21 -25Z',ivory,3);
  } else if (i===3) {
    dot(0,-4,21,blend(ivory,gold));
    for (const [x,y] of [[-23,-17],[19,-25],[28,-9],[-9,-31]]) dot(x,y,2,ivory);
    shape('M-42 4 H42 V41 H-42Z',blend('#6e87d7',ink));
    shape('M-14 9 H14 M-8 16 H8 M-5 24 H5 M-2 31 H2',null,4,gold);
    shape('M-40 -4 Q-17 -4 -10 18 L-40 13Z M40 -1 Q22 -3 14 14 L40 17Z',ink);
  } else if (i===4) {
    shape('M0 32 L-18 -2 M0 32 L18 -2 M0 32 V-20',null,5,ink);
    shape('M0 21 Q-29 24 -32 4 Q-10 3 0 21 Q10 3 32 4 Q29 24 0 21Z',mint,2.5);
    poppy(0,-18,.57); poppy(-16,-3,.55); poppy(16,-3,.55);
    shape('M0 18 Q-24 6 -16 28 L0 22 L16 28 Q24 6 0 18Z',gold,3);
    dot(0,20,5,ivory,2);
  } else {
    dot(0,-7,26,'#ffa84430');
    shape('M0 15 C-28 12 -19 -9 -14 -14 Q-12 -6 -8 -6 Q-13 -21 4 -34 Q2 -20 14 -13 Q18 -16 17 -21 C29 -4 19 14 0 15Z',blend(gold,'#ff592a'),3);
    shape('M0 14 Q-13 10 1 -12 Q17 9 0 14',ivory);
    shape('M-25 11 H25 Q22 21 10 23 L16 30 H-16 L-10 23 Q-22 21 -25 11Z',blend(ivory,'#94bcf0'),3);
    shape('M-11 23 H11',null,3);
  }
  g.restore();
}
