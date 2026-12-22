export const names = ['Shelly', 'Reef', 'Inky', 'Fin', 'Splash'];

export function paint(g,i) {
  const ink = '#211a40', cream = '#fff9e9', pink = '#ff7696';
  function blend(top,bottom) {
    const fill = g.createLinearGradient(0,-30,0,32);
    fill.addColorStop(0,top); fill.addColorStop(1,bottom);
    return fill;
  }
  function draw(path,fill,width) {
    if (fill) { g.fillStyle=fill; g.fill(path); }
    if (width) { g.lineWidth=width; g.stroke(path); }
    return path;
  }
  const shape = (d,fill,width) => draw(new Path2D(d),fill,width);
  function oval(x,y,w,h,fill,width) {
    const p = new Path2D();
    p.ellipse(x,y,w,h,0,0,Math.PI*2);
    return draw(p,fill,width);
  }
  function pair(fn) {
    fn(); g.save(); g.scale(-1,1); fn(); g.restore();
  }
  function eyes(x,y) {
    for (const cx of [-x,x]) {
      oval(cx,y,5,6,ink);
      oval(cx-1.5,y-2,2,2,'white');
    }
  }
  function bubble(x,y,r) {
    oval(x,y,r,r,'rgba(255,255,255,.3)');
    oval(x-r*.35,y-r*.35,r*.3,r*.3,'white');
  }
  function sparkle(x,y,r) {
    const s = r*.25;
    shape(`M${x} ${y-r} Q${x+s} ${y-s} ${x+r} ${y} Q${x+s} ${y+s} ${x} ${y+r} Q${x-s} ${y+s} ${x-r} ${y} Q${x-s} ${y-s} ${x} ${y-r}Z`,cream);
  }
  function tube(d,color,outer,inner) {
    shape(d,null,outer);
    g.strokeStyle=color; shape(d,null,inner); g.strokeStyle=ink;
  }
  const sky = [['#0a6fc2','#5ff0e0'],['#0b3f9a','#3fd3ff'],['#2a2b9e','#45e0ff'],
    ['#06164a','#1f86e0'],['#ffa142','#d8407c']][i];
  g.save(); g.lineJoin=g.lineCap='round'; g.strokeStyle=ink;
  g.clip(oval(0,0,40,40,blend(...sky)));
  if (i===0) { // Sea turtle
    const skin = blend('#c8f57a','#5cc46a');
    bubble(-27,-22,4); bubble(-20,-31,2.5);
    pair(() => {
      shape('M17 0 Q33 -14 37 -4 Q32 7 20 10Z',skin,3);
      shape('M14 21 Q27 30 20 34 Q11 33 9 25Z',skin,3);
    });
    oval(0,11,25,19,blend('#3fbf5a','#14714a'),3);
    shape('M-7 3 L7 3 L11 11 L7 19 L-7 19 L-11 11Z',blend('#a8ef6a','#4cbf4e'),2.5);
    shape('M-7 3 L-12 -6 M7 3 L12 -6 M11 11 L25 11 M-11 11 L-25 11 M-7 19 L-11 28 M7 19 L11 28',null,2.5);
    pair(() => oval(17,4,3,3,'#a8ef6a'));
    oval(0,-17,15,13,skin,3);
    pair(() => oval(10,-11,3,2,pink));
    eyes(6.5,-19);
    shape('M-4 -10 Q0 -6 4 -10',null,2.2);
  } else if (i===1) { // Clownfish beside an anemone
    for (let x=-36; x<=36; x+=9) {
      tube(`M${x} 44 Q${x-5} 32 ${x+2} 23`,'#ff5fb4',9,5);
      oval(x+2,23,3.5,3.5,'#ffd0ee');
    }
    bubble(24,-26,4); bubble(30,-16,2.5);
    const orange = blend('#ffb13d','#ff5a14');
    shape('M-18 -4 L-34 -17 Q-29 -4 -34 9Z',orange,3);
    shape('M-8 -17 Q2 -31 14 -17Z',orange,3);
    shape('M2 7 Q4 18 -6 17 Q-4 12 -4 8Z',orange,3);
    const body = oval(2,-4,24,16,orange);
    g.save(); g.clip(body);
    shape('M-15 -24 Q-8 -4 -15 16 H-7 Q0 -4 -7 -24Z',cream,2.5);
    shape('M4 -24 Q12 -4 4 16 H11 Q18 -4 11 -24Z',cream,2.5);
    g.restore();
    draw(body,null,3);
    oval(17,-7,5,6,ink);
    oval(15.5,-9,2,2,'white');
    oval(18,3,3,2,pink);
    shape('M19 -0 Q22 3 25 -1',null,2.2);
  } else if (i===2) { // Octopus
    const arm = '#e35bc4';
    bubble(-28,-22,3.5); bubble(29,-27,2.5);
    pair(() => {
      tube('M14 2 Q25 14 32 5 Q35 0 30 -2',arm,11,6);
      tube('M7 6 Q9 26 21 28 Q28 28 26 21',arm,11,6);
      tube('M2 8 Q1 28 9 36',arm,11,6);
      oval(20,25,1.8,1.8,'#ffd2f2'); oval(28,7,1.8,1.8,'#ffd2f2');
    });
    oval(0,-9,23,22,blend('#d98cff','#b02fa6'),3);
    oval(-11,-23,3.5,2.5,'rgba(255,255,255,.35)');
    oval(11,-24,2.5,2,'rgba(255,255,255,.35)');
    pair(() => oval(9,-7,8,9,cream,2.5));
    eyes(9,-6);
    pair(() => oval(16,4,3.5,2,pink));
    shape('M-5 5 Q0 10 5 5',null,2.4);
  } else if (i===3) { // Shark, cool shades and a golden glint
    g.fillStyle='rgba(160,230,255,.13)';
    g.fill(new Path2D('M-30 -40 L-16 -40 L2 40 L-20 40Z M6 -40 L16 -40 L34 40 L16 40Z'));
    bubble(-27,-10,3.5); bubble(-31,-20,2.2); bubble(29,-14,2.8);
    const grey = blend('#c3d3e8','#5b6f8f');
    shape('M-8 -14 Q0 -42 15 -35 Q8 -24 10 -13Z',grey,3);
    pair(() => shape('M21 9 Q38 15 36 27 Q28 23 19 20Z',grey,3));
    const body = oval(0,6,28,24,grey);
    g.save(); g.clip(body);
    shape('M-30 12 Q0 3 30 12 V34 H-30Z',cream);
    g.restore();
    draw(body,null,3);
    pair(() => shape('M21 -2 Q23 2 21 6 M24 0 Q26 4 24 8',null,2));
    shape('M-14 13 Q0 28 14 13 Q0 17 -14 13Z',ink,2);
    shape('M-10 14.6 L-7.5 19 L-5 15.8 M5 15.8 L7.5 19 L10 14.6',cream);
    pair(() => oval(19,13,3.5,2.2,pink));
    pair(() => shape('M2 -8 H21 Q22 5 11 6 Q2 5 2 -8Z',ink,2));
    shape('M-3 -6 Q0 -8 3 -6',null,3);
    g.strokeStyle='#7ff3ff';
    pair(() => shape('M15 -5 L9 2',null,2));
    g.strokeStyle=ink;
    sparkle(16,-26,6); sparkle(-22,-25,4); sparkle(28,-4,3);
  } else { // Dolphin rising from a sunset sea with a splash
    const blue = blend('#5cc0ff','#1f4fc0');
    shape('M-17 -3 Q-25 -5 -27 -11 Q-20 -12 -15 -9Z',blue,2.5);
    const body = shape('M-16 30 C-20 6 -16 -26 4 -28 C16 -29 20 -20 22 -15 Q30 -14 32 -9 Q31 -4 22 -4 C17 -3 16 4 12 30Z',blue);
    g.save(); g.clip(body);
    shape('M10 -6 Q24 -7 34 -5 V34 H6 C6 14 8 2 10 -6Z',blend('#eefcff','#a9dcff'));
    g.restore();
    draw(body,null,3);
    oval(-4,-21,4.5,2.5,'rgba(255,255,255,.35)');
    shape('M4 6 Q0 16 7 19 Q10 12 9 5Z',blue,2.5);
    oval(10,-16,5,6,ink);
    oval(8.5,-18,2,2,'white');
    shape('M17 -11 Q19 -6 24 -6.5 Q28 -7 30.5 -8.5',null,2.2);
    oval(11,-6,3.5,2.2,pink);
    shape('M-40 25 Q-28 19 -18 25 Q-6 31 4 25 Q16 19 28 25 Q34 28 40 25 V42 H-40Z',blend('#9ff7ff','#1a8fe0'),3);
    shape('M-38 28 Q-42 14 -34 18 Q-33 8 -27 16 Q-24 6 -18 18 Q-14 14 -13 27Z',blend('white','#a8f1ff'),2.5);
    oval(-36,8,2.5,3,cream,2); oval(-24,3,2,2.5,cream,2); oval(22,17,2,2.5,cream,2);
    sparkle(-22,-25,7); sparkle(27,4,4.5); sparkle(24,-28,3);
  }
  g.restore();
}
