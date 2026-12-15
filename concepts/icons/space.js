export const names = ['Moon Chip', 'Peach Rings', 'Lift Off', 'Solar Relay', 'Void Tide', 'Nova Bloom'];

export function paint(g,i) {
  const ink='#100e34', ice='#edffff', gold='#ffda51', cyan='#49faff';
  function gradient(...colors) {
    const fill=g.createLinearGradient(-10,-32,10,32);
    colors.forEach((c,j)=>fill.addColorStop(j/(colors.length-1),c));
    return fill;
  }
  function draw(p,fill,width=0,color=ink) {
    if (fill) { g.fillStyle=fill; g.fill(p); }
    if (width) { g.strokeStyle=color; g.lineWidth=width; g.stroke(p); }
  }
  const shape=(d,...args)=>draw(new Path2D(d),...args);
  function dot(x,y,r,...args) {
    const p=new Path2D(); p.arc(x,y,r,0,Math.PI*2); draw(p,...args);
  }
  g.save();
  g.lineJoin=g.lineCap='round';
  g.fillStyle=gradient(ink,['#525ac9','#752575','#0063a4','#007a82','#6221bc','#ae1958'][i]);
  g.fillRect(-50,-50,100,100);
  for (const [x,y] of [[-26,-17],[8,-32],[29,14],[-12,31]]) dot(x,y,1.4,ice);
  if (i===0) {
    shape('M3 -28 A28 28 0 1 0 27 7 C5 18 -14 -7 3 -28Z',gradient(ice,'#87cfff'),3);
    for (const [x,y,r] of [[-17,-6,5],[-10,13,4],[2,20,2]]) dot(x,y,r,'#637ace');
    shape('M16 -26 L19 -17 28 -14 19 -11 16 -2 13 -11 4 -14 13 -17Z',gold,2);
  } else if (i===1) {
    g.rotate(-.42);
    dot(0,0,24,gradient('#fff995','#ff9858','#e52a68'),3);
    shape('M-18 -12 Q0 -6 18 -12 M-12 16 Q0 20 12 16',null,4,'#ffec9e');
    const ring='M-26 -6 C-65 14 65 14 26 -6';
    shape(ring,null,10); shape(ring,null,6,cyan);
  } else if (i===2) {
    g.rotate(.7);
    shape('M-8 12 Q-9 26 0 36 Q9 26 8 12Z',gold,3);
    shape('M-10 -3 Q-23 4 -22 23 L0 12 22 23 Q23 4 10 -3Z','#ff4266',3);
    shape('M0 -34 Q-19 -16 -11 15 H11 Q19 -16 0 -34Z',gradient(ice,'#87ddff'),3);
    shape('M0 -32 Q-7 -25 -9 -18 H9 Q7 -25 0 -32','#ff4266');
    dot(0,-4,7,cyan,3); dot(-2,-6,2,ice);
  } else if (i===3) {
    g.rotate(-.55);
    shape('M-29 3 H29',null,6,ice);
    for (const x of [-33,13]) {
      g.save(); g.translate(x,3);
      shape('M0 -11 H20 V11 H0Z','#3651de',3,ice);
      shape('M10 -10 V10 M1 0 H19',null,2,cyan);
      g.restore();
    }
    shape('M-9 -9 H9 V17 L0 23 -9 17Z',gold,3);
    shape('M0 -27 V-13',null,3,ice); dot(0,-28,4,'#ff5264');
    shape('M-17 -19 H17 C13 0 -13 0 -17 -19Z',ice,3);
    dot(0,8,4,ink);
  } else if (i===4) {
    g.rotate(-.28);
    dot(0,0,24,'#ff358e'); dot(0,0,19,'#05031c',4,gold);
    shape('M-37 2 Q0 -11 37 2 Q0 20 -37 2Z','#ff4265');
    shape('M-36 2 Q0 -6 36 2 Q0 9 -36 2Z','#fff7bb');
    shape('M-17 -17 Q0 -34 19 -14',null,3,ice);
  } else {
    for (let j=0;j<8;j++) {
      g.rotate(Math.PI/4);
      const tip=j%2 ? 36 : 29;
      shape(`M-7 -9 Q-13 -21 0 -${tip} Q13 -21 7 -9Z`,j%2 ? gold : '#ff67b2',2);
      shape(`M0 -${tip-5} L5 -12 H0Z`,'#ff7637');
    }
    dot(0,0,14,ink,3,ice);
    shape('M0 -14 L4 -4 14 0 4 4 0 14 -4 4 -14 0 -4 -4Z',cyan);
    dot(0,0,4,ice);
  }
  g.restore();
}
