export const names = ['Star Fir', 'Snowcap', 'Glow String', 'Aurora Lodge', 'Ruby Wreath', 'Frost Prism'];

export function paint(g,i) {
  const ink='#112047', snow='#fffef5', gold='#ffda45', red='#ff385e', mint='#45ffb0';
  function gradient(...colors) {
    const fill=g.createLinearGradient(-8,-32,8,32);
    colors.forEach((color,j)=>fill.addColorStop(j/(colors.length-1),color));
    return fill;
  }
  function draw(p,fill,width=0,color=ink) {
    if (fill) { g.fillStyle=fill; g.fill(p); }
    if (width) { g.lineWidth=width; g.strokeStyle=color; g.stroke(p); }
    return p;
  }
  const shape=(d,...args)=>draw(new Path2D(d),...args);
  function dot(x,y,r,...args) {
    const p=new Path2D(); p.arc(x,y,r,0,Math.PI*2);
    return draw(p,...args);
  }
  function sparkle(x,y,r) {
    g.save(); g.translate(x,y); g.scale(r,r);
    shape('M0 -1 Q.12 -.12 1 0 Q.12 .12 0 1 Q-.12 .12 -1 0 Q-.12 -.12 0 -1',snow);
    g.restore();
  }
  const skies=[['#41208c','#ff83a8'],['#1558b7','#5df4ee'],['#121541','#78369d'],
    ['#241060','#117ca8','#ff91c9'],['#770040','#ff8051'],['#16124e','#6932d6','#f055cc']];
  g.save(); g.lineJoin=g.lineCap='round';
  g.clip(dot(0,0,40,gradient(...skies[i])));
  if (i<2 || i===3) {
    for (const [x,y] of [[-28,-13],[26,-19],[31,6],[-19,-26],[-32,12],[14,-30]]) dot(x,y,2,snow);
    shape('M-42 21 Q-18 14 4 22 T42 16 V42 H-42Z',gradient(snow,snow,'#89d8ff'));
  }
  if (i===0) {
    shape('M-5 13 H5 V28 H-5Z','#a65236',3);
    shape('M0 -26 L16 -5 H10 L22 8 H15 L28 22 Q0 27 -28 22 L-15 8 H-22 L-10 -5 H-16Z',gradient(mint,'#00bb78','#00634f'),3);
    shape('M-12 -5 Q0 2 12 -5 M-18 8 Q0 17 18 8',null,3,gold);
    for (const [x,y,c] of [[-7,0,red],[7,4,'#63efff'],[-14,14,'#63efff'],[1,17,red],[16,15,gold]]) dot(x,y,3.5,c,1.6);
    shape('M0 -35 L3 -29 L11 -28 L5 -22 L7 -15 L0 -19 L-7 -15 L-5 -22 L-11 -28 L-3 -29Z',gold,2);
  } else if (i===1) {
    dot(0,33,24,snow,3);
    dot(0,1,21,gradient(snow,snow,'#81dfff'),3);
    shape('M-19 13 Q0 22 19 13 Q27 18 21 23 L27 34 L15 37 L10 26 Q-7 29 -21 23 Q-26 17 -19 13Z',red,3);
    shape('M-21 -10 Q-18 -35 10 -28 L21 -11Z',red,3);
    dot(12,-28,7,snow,2.5);
    shape('M-20 -14 Q0 -18 20 -14 Q27 -10 21 -5 Q0 -8 -21 -5 Q-27 -9 -20 -14Z',snow,3);
    for (const x of [-10,10]) { dot(x,1,3.4,ink); dot(x,8,3,'#ff90a0'); }
    shape('M-3 3 L8 7 L-3 10Z','#ff9023',1.5);
  } else if (i===2) {
    shape('M-42 -30 Q0 13 42 -30',null,5,ink);
    for (const [x,y,a,c] of [[-22,-14,.42,red],[0,-8,0,gold],[22,-14,-.42,mint]]) {
      g.save(); g.translate(x,y); g.rotate(a);
      const halo=g.createRadialGradient(0,17,5,0,17,23);
      halo.addColorStop(0,c); halo.addColorStop(1,c+'00'); dot(0,17,23,halo);
      shape('M-5 -2 H5 V10 H-5Z','#849aba',3);
      shape('M-5 6 H5 C15 15 7 31 0 31 S-15 15 -5 6Z',c,3);
      shape('M-4 13 L-4 18',null,3,snow); g.restore();
    }
    sparkle(-9,-23,6); sparkle(12,24,5);
  } else if (i===3) {
    shape('M-40 -10 Q-23 -34 -7 -27 T34 -38 Q12 -10 -7 -17 T-40 2Z',gradient(mint,'#39dcff'));
    dot(16,-21,8,'#fff6ad');
    shape('M-19 23 V-1 L0 -17 L19 -1 V23Z',gradient('#ffbb42','#cb4a36','#751944'),3);
    shape('M-26 1 L-3 -20 Q0 -23 3 -20 L26 1 Q28 9 20 7 L0 -10 L-20 7 Q-28 9 -26 1Z',snow,3);
    shape('M-9 22 V5 Q0 -4 9 5 V22Z',gold,3);
    shape('M0 2 V22 M-9 12 H9',null,2.5,'#9d3823');
    for (const x of [-26,26]) {
      g.save(); g.translate(x,0);
      shape('M0 -7 L9 10 H5 L12 23 H-12 L-5 10 H-9Z','#009e80',2.5);
      shape('M-6 5 L0 -7 L6 5 L0 2Z',snow); g.restore();
    }
    shape('M-40 26 Q-18 19 0 24 T40 22 V35 Q12 24 -40 32Z',snow);
    sparkle(-22,-17,6); sparkle(7,-30,4);
  } else if (i===4) {
    dot(0,0,22,null,22,ink);
    dot(0,0,22,null,17,gradient(mint,'#00a973','#005553'));
    for (let j=0;j<12;j++) {
      g.rotate(Math.PI/6);
      shape('M-10 -21 Q-9 -32 5 -32 Q4 -21 -10 -21Z',j%2?mint:'#11ce84',1.6);
      dot(1,-20,4.6,j%2?gold:red,1.8); dot(0,-22,1.5,snow);
    }
    shape('M0 19 Q-24 0 -19 28 Q-14 34 0 24 Q14 34 19 28 Q24 0 0 19Z',red,3);
    dot(0,21,6,gold,2); sparkle(-16,-20,7); sparkle(23,0,6);
  } else {
    for (let j=0;j<6;j++) {
      g.rotate(Math.PI/3);
      shape('M0 -35 L5 -26 L3 -18 L12 -23 L10 -15 L3 -10 L0 0 L-3 -10 L-10 -15 L-12 -23 L-3 -18 L-5 -26Z',j%2?'#76faff':snow,2);
      shape('M0 -32 L3 -26 L0 -13Z','#459afa');
    }
    shape('M0 -13 L12 -7 V7 L0 13 L-12 7 V-7Z','#4ffaff',3);
    shape('M0 -13 L12 -7 L0 0 L-12 -7Z',snow);
    shape('M0 0 L12 -7 V7 L0 13Z','#238bfb');
    sparkle(-17,-26,6); sparkle(18,25,7); sparkle(31,-2,5);
  }
  g.restore();
}
