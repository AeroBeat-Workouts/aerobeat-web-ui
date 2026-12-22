export const names = ['Hoot', 'Zip', 'Plume', 'Summit'];

export function paint(g,i) {
  const ink = '#211a40', cream = '#fff9e9', pink = '#ff7696', gold = '#ffc42e';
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
  function at(x,y,a,s,fn) {
    g.save(); g.translate(x,y); g.rotate(a); g.scale(s,s); fn(); g.restore();
  }
  const twinkle = (x,y,s,fill) =>
    at(x,y,0,s,() => shape('M0 -6 Q1 -1 6 0 Q1 1 0 6 Q-1 1 -6 0 Q-1 -1 0 -6Z',fill));
  const sky = [['#120d4f','#5b4bd6'],['#6a3fd8','#ffb6d8'],
    ['#3a0f7a','#ff8fc8'],['#2f7ae5','#ffd59a']][i];
  g.save(); g.lineJoin=g.lineCap='round'; g.strokeStyle=ink;
  g.clip(oval(0,0,40,40,blend(...sky)));
  if (i===0) { // Owl
    oval(-28,-18,7,7,'#fff1a8');
    oval(-25,-20,6,6,blend(...sky));
    twinkle(28,-23,.8,cream); twinkle(32,-6,.5,cream); twinkle(-31,4,.45,cream);
    shape('M-40 29 Q0 23 40 30 V40 H-40Z',blend('#a8673e','#5b2e22'),3);
    const fur = blend('#c88a57','#6e3b2b');
    pair(() => shape('M21 -4 Q36 12 22 27 Q16 12 21 -4Z','#7b4430',3));
    shape('M-24 0 Q-26 -24 -19 -32 L-9 -21 Q0 -24 9 -21 L19 -32 Q26 -24 24 0 Q24 29 0 30 Q-24 29 -24 0Z',fur,3);
    oval(0,19,12,10,blend('#ffe6c2','#f2ac72'));
    shape('M-6 15 L-3 18 L0 15 L3 18 L6 15 M-4 21 L-1 24 M4 21 L1 24',null,2);
    shape('M0 -12 C-9 -24 -27 -17 -23 -4 C-21 7 -7 9 0 4 C7 9 21 7 23 -4 C27 -17 9 -24 0 -12Z',cream);
    for (const cx of [-10,10]) {
      oval(cx,-5,8.5,8.5,'#ffcb3a',2.5);
      oval(cx,-5,5.5,5.5,ink);
      oval(cx-2,-7.5,2.2,2.2,'white');
    }
    pair(() => oval(18,6,3.5,2.2,pink));
    shape('M-4 3 Q0 1 4 3 L0 11Z','#ff9a22',2);
    pair(() => { oval(7,29,3,3,'#ffb523',2); oval(13,29,3,3,'#ffb523',2); });
  } else if (i===1) { // Hummingbird
    g.strokeStyle='#ffffff';
    shape('M14 -36 Q30 -30 34 -14 M20 -38 Q36 -32 39 -18',null,2.2);
    g.strokeStyle=ink;
    for (const [a,alpha] of [[-1.35,.3],[-1.05,.45]]) {
      g.save(); g.globalAlpha=alpha;
      at(4,-9,a,1,() => oval(17,0,18,7,'#e9fff8'));
      g.restore();
    }
    at(4,-9,-.75,1,() => oval(16,0,17,7,blend('#e9fff8','#7fe8d0'),2.6));
    shape('M15 6 L35 17 L27 20 L33 29 L19 20Z',blend('#1fc7a8','#0a5f6a'),3);
    shape('M-8 -21 C4 -21 5 -9 15 2 L22 13 Q18 19 12 17 C2 15 -12 8 -16 -1 C-20 -10 -17 -21 -8 -21Z',
      blend('#5dffb4','#008a86'),3);
    shape('M-15 -2 C-11 5 -4 8 1 9 C0 3 -5 -2 -10 -3Z','#ff3c8e');
    shape('M-3 10 C3 13 9 15 13 15 C9 11 4 9 -1 8Z',cream);
    shape('M-17 -12 L-32 8 L-15 -7Z',ink,1.6);
    oval(-9,-11,4.5,5,ink);
    oval(-10.5,-13,1.6,1.6,'white');
    oval(-3,-5,3,2,pink);
    g.strokeStyle='#2f9e4c';
    shape('M-25 26 Q-22 34 -14 40',null,3.2);
    g.strokeStyle=ink;
    oval(-16,32,5,2.5,'#58d16c',1.8);
    for (let k=0; k<5; k++) at(-25,20,k*1.2566,1,() => oval(0,-6,4,6,blend('#ffe066','#ff5a3c'),2));
    oval(-25,20,3.5,3.5,'#ffd23f',2);
  } else if (i===2) { // Peacock
    for (const [count,len,spot] of [[11,46,35],[8,33,24]]) {
      for (let k=0; k<count; k++) {
        const a = (k-(count-1)/2)*(count===11 ? .29 : .36);
        at(0,12,a,1,() => {
          shape(`M0 0 Q-${len*.27} -${len*.6} 0 -${len} Q${len*.27} -${len*.6} 0 0Z`,
            blend('#5ff59a','#0f8a6a'),2.2);
          oval(0,-spot,6.5,7.5,gold,1.8);
          oval(0,-spot,4.4,5.2,'#18b3b8');
          oval(0,-spot+.5,2.4,2.8,'#1c2a8f');
        });
      }
    }
    twinkle(-30,-20,.7,'#fff3a0'); twinkle(31,-17,.55,'#fff3a0');
    const blue = blend('#4cc3ff','#1b3cb6');
    shape('M-11 4 Q-18 20 -15 40 H15 Q18 20 11 4Z',blue,3);
    shape('M-5 22 L0 27 L5 22 M-7 31 L0 36 L7 31',null,2);
    g.strokeStyle=ink;
    for (const x of [-6,0,6]) {
      shape(`M0 -14 L${x} -25`,null,2);
      oval(x*1.15,-26,2.7,2.7,'#3fd6ff',1.6);
    }
    oval(0,-3,13,12,blue,3);
    pair(() => shape('M6 -9 Q12 -12 13 -5 Q10 -7 6 -9Z',cream));
    for (const cx of [-5.5,5.5]) {
      oval(cx,-3,3.4,4,ink);
      oval(cx-1,-4.5,1.3,1.3,'white');
    }
    pair(() => oval(9,4,2.8,1.8,pink));
    shape('M-3.5 1 Q0 -.5 3.5 1 L0 6Z',gold,1.8);
    g.strokeStyle=gold;
    oval(0,0,38.5,38.5,null,3);
  } else { // Bald eagle
    oval(22,-16,9,9,'#fff1a8');
    shape('M-40 22 L-23 -3 L-15 7 L3 -19 L22 7 L30 -1 L40 12 V40 H-40Z',blend('#c8d2ff','#5b4fb0'));
    shape('M-23 -3 L-28 4 L-24 2 L-21 5Z M3 -19 L-4 -9 L1 -11 L4 -7 L8 -11 L11 -7Z',cream);
    const brown = blend('#a8653a','#4a2416');
    shape('M-38 40 Q-36 16 -16 11 Q0 15 16 11 Q36 16 38 40Z',brown,3);
    pair(() => shape('M16 22 Q22 27 26 24 M10 30 Q17 35 22 31 M24 33 Q29 37 32 33',null,2));
    shape('M-17 12 Q-22 -8 -14 -20 Q0 -31 14 -20 Q22 -8 17 12 Q0 18 -17 12Z',blend('#ffffff','#e3e8ff'),3);
    shape('M-17 11 L-12 17 L-7 12 L-2 18 L2 12 L7 18 L12 12 L17 16',blend('#ffffff','#e3e8ff'),2.5);
    eyes(8,-6);
    pair(() => shape('M3 -13 L14 -16',null,3));
    pair(() => oval(13,4,3.5,2.2,pink));
    shape('M-7 0 Q0 -4 7 0 Q9 9 0 17 Q-9 9 -7 0Z',gold,2.5);
    shape('M-3 12 Q0 15 3 12',null,1.8);
    g.strokeStyle=gold;
    oval(0,0,38.5,38.5,null,3);
  }
  g.restore();
}
