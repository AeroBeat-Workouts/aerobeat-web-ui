export const names = ['Fizz', 'Zephyr', 'Kite', 'Pearlwing', 'Trade Winds', 'Hibiscus'];

export function paint(g,i) {
  const ink = '#063467', white = '#fff';
  function wash(...colors) {
    const fill = g.createLinearGradient(0,-36,0,36);
    colors.forEach((color,j) => fill.addColorStop(j/(colors.length-1),color));
    return fill;
  }
  function draw(path,fill,width=0,edge=ink) {
    if (fill) { g.fillStyle=fill; g.fill(path); }
    if (width) { g.lineWidth=width; g.strokeStyle=edge; g.stroke(path); }
  }
  const shape = (d,...style) => draw(new Path2D(d),...style);
  function dot(x,y,r,...style) {
    const p = new Path2D(); p.arc(x,y,r,0,Math.PI*2); draw(p,...style);
  }
  function bubble(x,y,r,tint='#38ebff') {
    const fill = g.createRadialGradient(x-r*.2,y-r*.3,0,x,y,r);
    fill.addColorStop(0,'#ffffff55'); fill.addColorStop(.64,'#007cd655');
    fill.addColorStop(.88,tint); fill.addColorStop(1,'#edffff');
    dot(x,y,r,fill,1.5,white);
    g.save(); g.translate(x,y); g.scale(r/20,r/20);
    shape('M-15 -5 Q-13 -13 -5 -15',null,4,white);
    shape('M5 15 Q12 13 15 6',null,2.5,'#fff9bd');
    dot(1,-16,1.7,white); g.restore();
  }
  function glint(x,y) {
    g.save(); g.translate(x,y);
    shape('M0 -9 Q1 -1 7 0 Q1 1 0 9 Q-1 1 -7 0 Q-1 -1 0 -9',white);
    g.restore();
  }
  g.save(); g.lineCap=g.lineJoin='round';
  dot(0,0,40,i===0 || i===3 ? wash('#51ffd7','#008fcd','#202879') : wash('#126aec','#54dfff','#fffcc2'));
  if (i===0) {
    shape('M-30 -33 L-15 32 L10 -40 Z M17 -40 L-4 39 L33 -26 Z','#ffffff28');
    bubble(19,-20,10,'#ceff72'); bubble(-7,4,23); bubble(19,18,12,'#ff99ec');
    glint(-21,-15);
  } else if (i===1) {
    shape('M-37 3 H12 C34 3 30 -25 14 -21 Q6 -19 8 -12 M-29 15 H5 C22 15 18 32 8 29 M-35 -9 H-6',null,5,white);
    shape('M-24 -16 Q-19 -35 5 -28 Q-3 -9 -24 -16Z',wash('#efff64','#12c94a'),2.5);
    shape('M-24 -16 L-8 -23',null,2,'#008768');
    bubble(27,11,7);
  } else if (i===2) {
    shape('M-44 23 Q-30 6 -21 16 Q-6 12 -2 26 Q20 18 41 24 V41 H-44Z',white);
    shape('M3 9 C24 29 -26 13 -15 34',null,3,ink);
    shape('M-20 18 L-7 24 L-6 14 L-20 26Z','#ff376c',2);
    shape('M-20 -12 L9 -30 L28 -7 L3 13Z','#ff4268',3);
    shape('M-20 -12 L6 -9 L9 -30Z M6 -9 L28 -7 L3 13Z','#ffec53');
    shape('M9 -29 L3 12 M-19 -12 L27 -7',null,2,ink);
    bubble(-26,4,6);
  } else if (i===3) {
    bubble(-23,-17,8); bubble(20,-22,6);
    shape('M-8 23 Q-40 4 -25 -8 Q-27 -22 -11 -20 Q0 -35 11 -20 Q27 -22 25 -8 Q40 4 8 23 L13 29 H-13Z',wash('#fffabc','#ff99df','#9451fb'),3);
    shape('M-24 -7 L0 22 L24 -7 M-11 -19 L0 22 L11 -19',null,3,'#ad3c9e');
    shape('M-26 10 Q0 -2 26 10 Q0 37 -26 10Z','#792589',3);
    bubble(0,2,15,'#ffe7ff');
    shape('M-27 10 Q0 25 27 10 Q0 45 -27 10Z',wash('#ff90da','#ffe47c'),2.5);
    glint(13,-9); glint(-25,13);
  } else if (i===4) {
    dot(-16,-15,12,'#fff471');
    shape('M-42 11 H42 V41 H-42Z',wash('#bffff5','#03d6bd','#0059bf'));
    shape('M-34 19 H-20 M-9 29 H12 M21 23 H31',null,3,white);
    shape('M-17 13 L-2 -32 Q21 -18 24 5Z','#ff5260',3);
    shape('M-10 -2 L13 -10 L19 -3 L-14 7Z','#ffed42');
    shape('M-2 -30 L-1 9 L-16 12Z',white,2);
    shape('M-30 15 L29 8 Q23 20 -16 21Z','#cdff34',3);
    bubble(23,-19,7); glint(-22,6);
  } else {
    shape('M-41 9 H41 V41 H-41Z',wash('#affff4','#00cebf','#056cc4'));
    bubble(0,0,32); bubble(26,-21,7);
    shape('M-5 9 Q-20 2 -33 19 Q-16 27 -5 9 M0 8 Q23 5 24 29 Q2 29 0 8','#72ef4b',2.5);
    for (let j=0;j<5;j++) {
      g.save(); g.rotate(j*Math.PI*2/5);
      shape('M0 4 C-24 -14 -9 -30 0 -23 C12 -30 19 -11 0 4',wash('#ffb576','#ff245f','#ac0054'),2,'#aa174a');
      shape('M0 0 L-4 -15 L3 -4','#ff945b'); g.restore();
    }
    dot(0,0,6,'#ffd23c'); shape('M0 0 Q6 -9 16 -10',null,3,'#fff78a');
    dot(16,-10,4,'#ffdf31',1.5,'#ad2432'); glint(-23,-18); glint(23,17);
  }
  g.restore();
}
