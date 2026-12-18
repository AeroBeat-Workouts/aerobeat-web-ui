export const names = ['Clover', 'Russet', 'Bao', 'Flurry', 'Scallop', 'Prince'];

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
  const sky = [['#8c43ed','#ffa8d9'],['#04abb0','#acffda'],['#ff8153','#ffe885'],
    ['#593ada','#40eaff'],['#0254a2','#14e8c3'],['#ac2389','#ffb476']][i];
  g.save(); g.lineJoin=g.lineCap='round'; g.strokeStyle=ink;
  g.clip(oval(0,0,40,40,blend(...sky)));
  if (i===0) { // Bunny
    g.rotate(-.13);
    pair(() => {
      shape('M5 -6 C1 -43 24 -43 19 -19 L16 -5Z',cream,3);
      oval(12,-19,3.5,10,pink);
    });
    oval(0,9,27,21,blend('white','#ffe3de'),3);
    pair(() => oval(18,15,5,3,pink));
    eyes(12,7);
    shape('M-4 12 Q0 10 4 12 L0 16Z','#d94271');
    shape('M-6 17 Q-3 21 0 16 Q3 21 6 17',null,2.4);
  } else if (i===1) { // Fox
    const fur = blend('#ffbd3b','#f34a29');
    pair(() => {
      shape('M6 -13 Q24 -35 25 -25 L26 1Z',fur,3);
      shape('M13 -11 L21 -21 L22 -5Z',ink);
    });
    shape('M-32 5 Q0 -39 32 5 Q28 20 0 28 Q-28 20 -32 5Z',fur,3);
    shape('M-30 5 Q-15 1 0 17 Q15 1 30 5 Q26 19 0 26 Q-26 19 -30 5',cream);
    eyes(12,2);
    shape('M-6 13 Q0 10 6 13 Q0 25 -6 13',ink);
  } else if (i===2) { // Panda
    g.rotate(.12);
    pair(() => oval(19,-18,10,10,ink));
    oval(0,3,29,25,blend('white','#cdeaff'),3);
    pair(() => {
      shape('M5 2 C6 -15 23 -7 22 6 C21 17 4 13 5 2', '#453d68');
      oval(20,14,4,2.5,pink);
    });
    eyes(12,2);
    oval(0,10,4,3,ink);
    shape('M-5 15 Q0 21 5 15',null,2.5);
  } else if (i===3) { // Penguin in striped winter wool
    oval(0,5,28,29,blend('#4753a9',ink),3);
    shape('M0 0 C-17 -18 -35 19 -8 26 H8 C35 19 17 -18 0 0',cream);
    eyes(11,8);
    shape('M-7 15 Q0 7 7 15 L0 21Z','#ffb523',2);
    shape('M-24 -11 Q-20 -34 4 -29 Q17 -28 23 -10Z',blend('#ff5876','#ab0853'),3);
    oval(9,-29,7,7,cream,2.5);
    shape('M-25 -8 Q0 -18 25 -8 M-19 24 Q0 32 19 24',null,12);
    g.strokeStyle='#ff4362';
    shape('M-25 -8 Q0 -18 25 -8 M-19 24 Q0 32 19 24',null,7);
    g.strokeStyle=cream;
    pair(() => shape('M13 -14 L11 -9 M11 25 L13 30',null,4));
  } else if (i===4) { // Otter clutching a pink shell
    const fur = blend('#ffca72','#9b432e');
    pair(() => oval(22,-14,7,7,fur,3));
    oval(0,-3,27,22,fur,3);
    pair(() => {
      oval(6,7,10,8,cream);
      shape('M14 5 L32 2 M15 9 L30 13',null,2.3);
    });
    eyes(12,-6);
    oval(0,2,6,4,ink);
    shape('M-6 8 Q-3 12 0 7 Q3 12 6 8 M0 7 V4',null,2.2);
    shape('M-5 34 L-16 22 Q-17 14 -8 17 Q0 8 8 17 Q17 14 16 22 L5 34Z',blend('white','#ff6194'),2.6);
    pair(() => {
      shape('M3 31 L7 19',null,2);
      oval(16,23,6,7,fur,2.5);
    });
  } else { // Crowned tree frog
    const lime = blend('#d6ff63','#1cd88b');
    oval(0,10,30,20,lime,3);
    pair(() => {
      oval(16,-7,13,14,lime,3);
      oval(16,-7,9,10,cream);
      oval(21,12,5,3,pink);
    });
    eyes(15,-6);
    shape('M-13 10 Q0 14 13 10 Q0 34 -13 10Z',ink);
    oval(0,18,5,2.5,pink);
    shape('M-9 -13 L-14 -29 L-5 -24 L0 -36 L5 -24 L14 -29 L9 -13Z',blend('#fff587','#ff8c14'),2.5);
    oval(0,-20,3,3,'#e72771');
  }
  g.restore();
}
