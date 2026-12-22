export const names = ['Pie Slice', 'Sweet Corn', 'Cider Sip', 'Fan Tail', 'Harvest Gold', 'Berry Basket'];

export function paint(g,i) {
  const ink='#361632', cream='#fff6d6', gold='#ffcf38', red='#f53351';
  function blend(a,b) {
    const f=g.createLinearGradient(0,-30,0,30);
    f.addColorStop(0,a); f.addColorStop(1,b); return f;
  }
  function draw(p,fill,w) {
    if (fill) { g.fillStyle=fill; g.fill(p); }
    if (w) { g.lineWidth=w; g.stroke(p); }
    return p;
  }
  const shape=(d,...args)=>draw(new Path2D(d),...args);
  function oval(x,y,a,b,...args) {
    const p=new Path2D(); p.ellipse(x,y,a,b,0,0,Math.PI*2); return draw(p,...args);
  }
  const skies=[['#492073','#ff7791'],['#094570','#41ecd3'],['#911746','#ffb136'],
    ['#18205a','#35cccc'],['#471453','#c03477'],['#16386f','#78f4be']];
  g.save(); g.strokeStyle=ink; g.lineJoin=g.lineCap='round';
  g.clip(oval(0,0,40,40,blend(...skies[i])));
  if (i===0) {
    oval(0,18,31,9,'#82f4f3',3);
    shape('M-27 2 L24 -12 V19 H-27Z',gold,3);
    shape('M-26 3 H21 V14 H-26Z','#de5924',2);
    shape('M-27 2 L17 -17 L25 2Z','#ff9737',3);
    shape('M15 -16 Q16 -25 23 -19 Q31 -17 27 -10 Q35 -1 24 4Z',gold,3);
    shape('M-9 -4 Q-12 -10 -5 -13 Q-6 -18 3 -24 Q2 -18 10 -15 Q19 -9 12 -4 Q1 1 -9 -4Z',cream,3);
  } else if (i===1) {
    g.rotate(.42);
    oval(0,-4,15,28,gold,3);
    for (let j=-2;j<=2;j++) for (let k=-1;k<=1;k++) {
      oval(k*8,j*8-6,3.6,3.6,(j+k)%3?'#ff9e16':cream);
    }
    shape('M2 32 Q-23 25 -24 -11 Q2 0 2 32Z','#92e344',3);
    shape('M-5 32 Q-7 5 23 -16 Q26 22 -5 32Z',blend('#9fff57','#079457'),3);
  } else if (i===2) {
    shape('M11 -8 C39 -15 36 19 11 16',null,12);
    g.strokeStyle=cream; shape('M11 -8 C39 -15 36 19 11 16',null,6); g.strokeStyle=ink;
    shape('M-25 -11 H15 V14 Q15 25 4 25 H-14 Q-25 25 -25 14Z',blend('#89fff4','#00a6a4'),3);
    oval(-5,-11,20,6,'#ae4120',3);
    shape('M-13 -22 Q-19 -27 -12 -32 M-1 -22 Q5 -27 0 -33',null,4);
    g.strokeStyle=cream; shape('M-13 -22 Q-19 -27 -12 -32 M-1 -22 Q5 -27 0 -33',null,4);
    shape('M-5 17 C-31 0 -9 -4 -5 3 C0 -4 19 0 -5 17Z',red,2);
  } else if (i===3) {
    for (let j=-3;j<=3;j++) {
      g.save(); g.translate(0,5); g.rotate(j*.48);
      oval(0,-19,9,19,j%2?'#ff7827':gold,2.5);
      oval(0,-24,5,8,j%2?cream:red); g.restore();
    }
    oval(0,15,19,17,blend('#ed9340','#852439'),3);
    oval(0,-3,14,14,'#c36c39',3);
    for (const x of [-6,6]) { oval(x,-5,5,6,cream); oval(x,-4,2.6,3,ink); }
    oval(5,9,5,8,red,2);
    shape('M-8 2 Q0 -4 8 2 L0 10Z',gold,2);
  } else if (i===4) {
    shape('M-5 -9 Q0 -18 -8 -27 L1 -31 Q11 -21 6 -8Z','#89cf44',3);
    shape('M3 -16 Q6 -32 25 -26 Q20 -10 3 -16Z','#5cffab',3);
    for (const x of [-17,17,-9,9,0]) {
      oval(x,5,13,22-Math.abs(x)*.29,blend(x?gold:cream,x?'#ef6313':'#ffaf06'),2.5);
    }
    for (const [x,y] of [[-24,-18],[18,18],[-9,2]]) {
      g.save(); g.translate(x,y); shape('M0 -9 L2 -2 L8 0 L2 2 L0 9 L-2 2 L-8 0 L-2 -2Z',cream); g.restore();
    }
  } else {
    shape('M-22 3 C-22 -43 22 -43 22 3',null,10);
    g.strokeStyle=gold; shape('M-22 3 C-22 -43 22 -43 22 3',null,5); g.strokeStyle=ink;
    shape('M0 -5 Q-20 -5 -27 -23 Q-9 -25 0 -5 Q8 -24 29 -19 Q21 -2 0 -5Z','#70e735',2.5);
    for (const [x,y] of [[0,-13],[-18,-4],[17,-4],[-7,1],[7,2]]) {
      oval(x,y,9,9,blend('#ff6577','#ae003c'),2); oval(x-3,y-3,2.5,2,cream);
    }
    shape('M-26 6 H26 L18 26 H-18Z',blend(gold,'#d56522'),3);
    shape('M-12 7 L-9 25 M0 7 V25 M12 7 L9 25 M-21 17 H21',null,2.5);
    shape('M-26 3 H26 Q33 7 26 11 H-26 Q-33 7 -26 3Z',gold,3);
  }
  g.restore();
}
