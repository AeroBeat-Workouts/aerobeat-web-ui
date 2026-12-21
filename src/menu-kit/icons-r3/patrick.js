export const names = ['Lucky Leaf', 'Jig Hat', 'Golden Shoe', 'Rainbow Cache', 'Emerald Cut', 'Honey Harp'];

export function paint(g,i) {
  const ink='#092d39', gold='#ffcf37', sun='#fff9b5', grass='#00bf63';
  function blend(a,b) {
    const f=g.createLinearGradient(-5,-30,5,30);
    f.addColorStop(0,a); f.addColorStop(1,b); return f;
  }
  function shape(d,fill,width=0,color=ink) {
    const p=new Path2D(d);
    if (fill) { g.fillStyle=fill; g.fill(p); }
    if (width) { g.strokeStyle=color; g.lineWidth=width; g.stroke(p); }
  }
  function circle(x,y,r,fill) {
    g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fillStyle=fill; g.fill();
  }
  const sky=[['#ffa32e','#fffda6'],['#61dcf4','#e6ffba'],['#016658','#6bf796'],
    ['#4632a6','#ff98a2'],['#09264c','#038f83'],['#004038','#0eb565']][i];
  g.save(); g.lineJoin=g.lineCap='round';
  circle(0,0,40,blend(...sky)); g.clip();
  if (i>=3) {
    for (const [x,y] of [[-27,-14],[23,-20],[25,16],[-23,19]]) {
      g.save(); g.translate(x,y); shape('M0 -7L2 -2L6 0L2 2L0 7L-2 2L-6 0L-2 -2Z',sun); g.restore();
    }
  }
  if (i===0) {
    g.rotate(-.24);
    shape('M0 0Q0 19 11 28',null,6,ink);
    shape('M0 0Q0 19 11 28',null,3,grass);
    for (const angle of [0,1.93,-1.93]) {
      g.save(); g.rotate(angle);
      shape('M0 0C-27 -16 -11 -38 0 -24C11 -38 27 -16 0 0Z',blend('#afff58','#009957'),3);
      shape('M0 -3V-16',null,2.5,'#007b4a'); g.restore();
    }
    circle(0,0,4,sun);
  } else if (i===1) {
    g.rotate(.22);
    shape('M-22 -22Q0 -29 22 -22L17 14H-17Z',blend('#8aef43','#00885a'),3);
    shape('M-19 -4H19V11H-19Z',ink);
    shape('M-30 10Q0 15 30 10Q29 24 0 24T-30 10Z',grass,3);
    shape('M-8 -4H8V10H-8Z',null,5,gold);
  } else if (i===2) {
    g.rotate(-.22);
    const shoe='M-19 -21C-39 32 39 32 19 -21';
    shape(shoe,null,19); shape(shoe,null,13,blend(sun,'#ffac0a'));
    shape('M-27 -22L-11 -19 M11 -19L27 -22',null,7,gold);
    for (const s of [-1,1]) {
      circle(s*21,-8,2.5,ink); circle(s*18,5,2.5,ink); circle(s*9,14,2.5,ink);
    }
  } else if (i===3) {
    ['#ff4863',gold,'#59f874','#6aeaff'].forEach((c,k)=>shape(`M-47 ${5+k*6}Q-9 ${-65+k*6} 20 ${5+k*6}`,null,7,c));
    shape('M-20 1C-40 34 40 34 20 1Z',blend('#644581',ink),3);
    for (const [x,y] of [[-14,-5],[14,-5],[1,-12],[-4,-4],[6,-4]]) {
      circle(x,y,7,'#ac5413'); circle(x,y,5.5,gold); circle(x-1,y-2,2,sun);
    }
    shape('M-24 1H24',null,6); shape('M-14 8Q-13 14 -7 16',null,4,'#c497ff');
  } else if (i===4) {
    shape('M-27 -6L-14 -22H14L27 -6L0 26Z',gold,4,gold);
    shape('M-27 -6L-14 -22H14L27 -6L0 26Z','#00fa9b');
    shape('M-27 -6H27L0 26Z','#007352');
    shape('M-12 -6L0 -22L12 -6L0 26Z',blend('#bcff9e',grass));
    shape('M-27 -6L-14 -22L-12 -6Z M12 -6L14 -22L27 -6Z',sun);
    shape('M-12 -6H12L0 26Z',grass);
  } else {
    shape('M-12 -22V4 M-5 -20V12 M2 -16V16 M9 -14V20',null,2.5,sun);
    const frame='M-19 -20Q-23 9 15 24L20 -16Q12 -9 0 -18Q-15 -30 -19 -20Z';
    shape(frame,null,11); shape(frame,null,7,blend(sun,'#ffaa14'));
    shape('M5 25H23',null,7,gold);
    circle(20,-16,7,gold); circle(20,-16,3,grass);
  }
  g.restore();
}
