export const names = ['Party Hat', 'Confetti', 'Float', 'Mirrorball', 'Midnight', 'Sky Bloom'];

export function paint(g,i) {
  const ink='#160e46', ivory='#fffde4', mint='#62ffeb', pink='#ff4999', yellow='#ffdf52';
  function gradient(...colors) {
    const fill=g.createLinearGradient(-12,-27,12,28);
    colors.forEach((c,j)=>fill.addColorStop(j/(colors.length-1),c));
    return fill;
  }
  function draw(path,fill,width=0,color=ink) {
    if (fill) { g.fillStyle=fill; g.fill(path); }
    if (width) { g.lineWidth=width; g.strokeStyle=color; g.stroke(path); }
    return path;
  }
  const shape=(d,...args)=>draw(new Path2D(d),...args);
  function dot(x,y,r,...args) {
    const p=new Path2D(); p.arc(x,y,r,0,Math.PI*2);
    return draw(p,...args);
  }
  function sparkle(x,y,r,color=ivory) {
    g.save(); g.translate(x,y); g.scale(r,r);
    shape('M0 -1 Q.14 -.12 .8 0 Q.14 .12 0 1 Q-.14 .12 -.8 0 Q-.14 -.12 0 -1',color);
    g.restore();
  }
  const sky=[['#00bda9','#95fffb'],['#431592','#a544ff'],['#ff685b','#ffdb64'],
    ['#240962','#fc2798'],['#090a42','#3d28ae'],['#08082a','#1849af']][i];
  g.save(); g.lineCap=g.lineJoin='round';
  g.clip(dot(0,0,40,gradient(...sky)));
  const gold=gradient(ivory,yellow,'#ff9226');
  if (i<3) {
    shape('M-27 -16l4 -6 M24 20l6 -3 M16 -26l4 3',null,4,i===0?pink:mint);
    shape('M-31 8l4 4 M28 -7l3 -5 M-11 30l4 1',null,4,i===2?ink:yellow);
  }
  if (i===0) {
    g.rotate(.2);
    const cone=shape('M0 -26 L22 20 Q0 29 -22 20Z',gradient('#ff85ca',pink,'#ae176a'),3);
    g.save(); g.clip(cone);
    shape('M-16 -3L13 -14 M-21 16L21 0',null,8,yellow);
    g.restore();
    shape('M-21 19 Q0 27 21 19',null,10);
    shape('M-21 19 Q0 27 21 19',null,5,ivory);
    dot(0,-25,8,gold,3); dot(-2,-27,2.5,ivory);
  } else if (i===1) {
    shape('M-24 24L-15 -8Q4 -5 8 15Z',gold,3);
    shape('M-18 5Q-8 7 -5 18L2 16Q-3 2 -16 -2Z',pink);
    shape('M-15 -8C-9 -15 15 9 8 15S-21 -2 -15 -8Z',ink);
    shape('M-7 -6Q-13 -28 1 -20',null,4,mint);
    shape('M6 5Q13 -4 18 3T32 1',null,4,yellow);
    shape('M1 -3L11 -14',null,5,pink);
    sparkle(16,-15,10); sparkle(-17,-27,5,yellow);
  } else if (i===2) {
    shape('M0 12C13 24 -12 26 1 39',null,3);
    shape('M0 10L-5 19H5Z',mint,3);
    shape('M0 14C-11 12 -21 1 -20 -11C-19 -36 19 -36 20 -11C21 1 11 12 0 14Z',gradient(mint,'#178bed','#5b20b8'),3);
    shape('M-12 -9Q-12 -17 -5 -20',null,5,ivory);
    sparkle(11,0,8); sparkle(-22,16,7);
  } else if (i===3) {
    shape('M0 -40V-24',null,4,ivory);
    g.rotate(.26);
    dot(0,0,26,gradient(ivory,mint,'#5672ff','#c225ff'),3);
    g.save(); g.clip(dot(0,0,25));
    shape('M-10 -12H0V0H-10Z M10 0H20V11H10Z M-20 11H-10V21H-20Z',ivory);
    shape('M0 -26V26 M-5 -26Q-17 0 -5 26 M5 -26Q17 0 5 26 M-12 -26Q-29 0 -12 26 M12 -26Q29 0 12 26 M-26 0H26 M-26 -14Q0 -8 26 -14 M-26 14Q0 8 26 14 M-26 24Q0 16 26 24 M-26 -24Q0 -16 26 -24',null,2,ink);
    g.restore();
    sparkle(-18,-13,14); sparkle(22,9,11); sparkle(20,-24,6,yellow);
  } else if (i===4) {
    dot(0,0,29,gold,3); dot(0,0,23,gradient('#532686',ink),2);
    g.save();
    for (let j=0;j<12;j++) {
      dot(0,-19,j%3?1.4:2.4,yellow);
      g.rotate(Math.PI/6);
    }
    g.restore();
    shape('M-7 -12L0 0V-18',null,4,ivory);
    dot(0,0,4,pink,2);
    sparkle(-23,-19,11); sparkle(22,20,10); sparkle(29,-13,5,mint);
  } else {
    g.translate(0,-3);
    g.save();
    for (let j=0;j<12;j++) {
      const color=[yellow,pink,mint][j%3];
      shape('M0 -10Q0 -17 3 -22',null,4,color);
      dot(6,-28,2.5,color);
      g.rotate(Math.PI/6);
    }
    g.restore();
    shape('M0 -13L4 -5L13 -4L6 3L8 12L0 8L-8 12L-6 3L-13 -4L-4 -5Z',gold,2);
    sparkle(0,-1,7); sparkle(-21,-16,9); sparkle(22,14,10); sparkle(-11,31,6,mint);
  }
  g.restore();
}
