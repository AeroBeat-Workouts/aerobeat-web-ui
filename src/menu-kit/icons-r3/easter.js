export const names = ['Zigzag Egg', 'Peep Hatch', 'Carrot Crunch', 'Truffle Hop', 'Pastel Haul', 'Jewel Yolk'];

export function paint(g,i) {
  const ink='#30163f', white='#fff9e8', pink='#ff629d', gold='#ffcf39', mint='#49ffd0';
  function gradient(...colors) {
    const fill=g.createLinearGradient(-8,-30,8,30);
    colors.forEach((color,j)=>fill.addColorStop(j/(colors.length-1),color));
    return fill;
  }
  function draw(p,fill,width) {
    if (fill) { g.fillStyle=fill; g.fill(p); }
    if (width) { g.lineWidth=width; g.stroke(p); }
    return p;
  }
  const shape=(d,...args)=>draw(new Path2D(d),...args);
  function oval(x,y,w,h,...args) {
    const p=new Path2D(); p.ellipse(x,y,w,h,0,0,Math.PI*2);
    return draw(p,...args);
  }
  const skies=[['#087cb2',mint],['#9650ee','#ffa6dd'],['#0e86a4','#95ffc4'],
    ['#b82078','#ffb85c'],['#4836bb','#77efff'],['#281361','#b647ff','#ff9f9f']];
  g.save(); g.lineJoin=g.lineCap='round'; g.strokeStyle=ink;
  g.clip(oval(0,0,40,40,gradient(...skies[i])));
  if (i===0 || i===5) {
    const shell=shape('M0 -30 C-13 -30 -23 -7 -23 6 C-23 37 23 37 23 6 C23 -7 13 -30 0 -30Z',
      i===0 ? gradient('#ffb9dd',pink,'#cb286d') : gradient(white,gold,'#ed7014'),3);
    g.save(); g.clip(shell);
    if (i===0) {
      shape('M-26 -13 H26 V14 H-26Z',white);
      shape('M-25 -9 L-12 0 L0 -9 L12 0 L25 -9 V1 L12 10 L0 1 L-12 10 L-25 1Z',mint,2);
      for (const x of [-7,7]) for (const y of [-19,20]) oval(x,y,3,3,gold);
    } else {
      shape('M-25 -14 Q0 0 25 -14 V17 Q0 5 -25 17Z','#6926a8',2);
      shape('M0 -17 L15 0 L0 19 L-15 0Z',white,2);
      shape('M0 -12 L10 0 L0 14 L-10 0Z','#00afcb');
      shape('M0 -12 V0 H-10Z M0 0 H10 L0 14Z',mint);
    }
    g.restore(); draw(shell,null,3);
  } else if (i===1) {
    oval(0,1,23,23,gradient('#fff98f',gold,'#ff8118'),3);
    shape('M-5 -20 Q-11 -34 0 -26 Q10 -36 6 -20',gold,3);
    for (const x of [-10,10]) oval(x,-4,3.5,4.5,ink);
    shape('M-6 3 L0 0 L6 3 L0 8Z','#ff781f',2);
    shape('M-25 4 L-14 14 L-7 9 L1 16 L10 9 L16 14 L25 4 Q24 30 0 30 Q-24 30 -25 4Z',white,3);
  } else if (i===2) {
    shape('M4 -10 Q-4 -34 8 -29 L12 -18 Q20 -36 25 -23 L18 -14 Q36 -18 28 -7 L12 -3Z','#78ed39',3);
    shape('M-23 23 Q-14 -21 4 -16 Q20 -12 17 3 Q14 15 -19 28 Q-25 30 -23 23Z',gradient('#fff17c','#ff8b1f','#f34520'),3);
    shape('M-10 -7 L-3 -2 M11 11 L4 6 M-19 12 L-12 17',null,3);
  } else if (i===3) {
    const cocoa=gradient('#f6b577','#a74a28','#54213a');
    shape('M-16 -4 C-35 -39 -9 -45 -4 -9 H4 C9 -45 35 -39 16 -4 C36 20 15 27 0 27 C-15 27 -36 20 -16 -4Z',cocoa,3);
    for (const x of [-10,10]) {
      oval(x,6,4,5,ink); oval(x-1,4,1.5,1.5,white);
    }
    shape('M-4 11 H4 L0 15Z',pink);
    shape('M0 24 L-13 18 V32 L0 27 L13 32 V18Z',pink,2);
    oval(0,25,5,5,gold,2);
    shape('M-17 -23 Q-17 -15 -13 -11 M17 -23 Q17 -15 13 -11',null,3);
  } else {
    shape('M-24 6 C-24 -40 24 -40 24 6',null,9);
    g.strokeStyle=gold; shape('M-24 6 C-24 -40 24 -40 24 6',null,4); g.strokeStyle=ink;
    for (const [x,y,color] of [[-16,1,pink],[16,1,mint],[0,-5,'#c78aff']]) {
      oval(x,y,10,14,color,3); oval(x-3,y-5,2,3,white);
    }
    shape('M-27 7 H27 L20 24 Q0 31 -20 24Z',gradient(gold,'#ec7618'),3);
    shape('M-9 10 L-6 24 M9 10 L6 24 M-21 18 H21',null,2);
    shape('M-29 3 H29 V11 H-29Z',gold,3);
  }
  if (i>=3) for (const [x,y] of [[-28,-14],[28,-11],[24,20]]) {
    g.save(); g.translate(x,y); shape('M0 -7 L2 -2 L6 0 L2 2 L0 7 L-2 2 L-6 0 L-2 -2Z',white); g.restore();
  }
  g.restore();
}
