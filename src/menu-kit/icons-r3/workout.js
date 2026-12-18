export const workout = ['Slipstream', 'Jab', 'Dash', 'Prism X', 'Gold Rush', 'Sky Step'];

export function sport(g,i) {
  const ink = '#082341', white = '#fffef2', cyan = '#31faff', pink = '#ff408e';
  function gradient(...colors) {
    const fill = g.createLinearGradient(-8,-29,8,30);
    colors.forEach((color,j) => fill.addColorStop(j/(colors.length-1),color));
    return fill;
  }
  function draw(path,fill,width=0,color=ink) {
    if (fill) { g.fillStyle=fill; g.fill(path); }
    if (width) { g.strokeStyle=color; g.lineWidth=width; g.stroke(path); }
    return path;
  }
  const shape = (d,...args) => draw(new Path2D(d),...args);
  function dot(x,y,r,...args) {
    const p = new Path2D(); p.arc(x,y,r,0,Math.PI*2); return draw(p,...args);
  }
  function star(x,y,s) {
    g.save(); g.translate(x,y); g.scale(s,s);
    shape('M0 -10 Q1 -1 8 0 Q1 1 0 10 Q-1 1 -8 0 Q-1 -1 0 -10',white);
    g.restore();
  }
  function saber(angle,color) {
    g.save(); g.rotate(angle);
    shape('M0 12 V-29',null,15,color+'44');
    shape('M0 12 V-29',null,9,color);
    shape('M0 12 V-29',null,4,white);
    shape('M-5 13 H5 V30 Q0 34 -5 30Z',gradient(white,'#4976bc',white),2.5);
    shape('M-5 19 L5 22 M-5 24 L5 27',null,2.5);
    shape('M-8 10 H8 L5 16 H-5Z',color,2.5);
    g.restore();
  }
  function glove(x,y,s,angle,leather) {
    g.save(); g.translate(x,y); g.rotate(angle); g.scale(s,Math.abs(s));
    shape('M-13 16 C-23 5 -24 -18 -13 -24 Q-5 -29 8 -26 Q21 -24 16 -6 C28 -9 27 9 12 16Z',leather,3.5);
    shape('M16 -6 Q9 -5 8 4 Q2 3 -1 8',null,3);
    shape('M-14 -10 Q-14 -21 -2 -21',null,4,white);
    shape('M-14 14 H13 V27 Q0 31 -14 27Z',white,3);
    shape('M-13 20 H-4 L0 24 L5 19 H12',null,3);
    g.restore();
  }

  g.save(); g.lineJoin=g.lineCap='round';
  const deluxe = i>=3;
  const rim = deluxe ? gradient('#fffdd0','#ffae36','#fff6a7','#e57422') : gradient(white,'#70ccee',white,'#3687bc');
  const sky = [['#084abc','#0a174f'],['#fff480','#ff892d'],['#048ba4','#073157'],
    ['#7027c6','#110b40'],['#451054','#dd2360'],['#241c83','#fa436f']][i];
  g.clip(dot(0,0,40)); dot(0,0,38,rim,3);
  g.clip(dot(0,0,34,gradient(...sky),2));
  if (i===0) {
    shape('M-34 15 C-31 -22 -3 -39 23 -20 Q-13 -24 -34 15',gradient(cyan,'#2170ff'));
    shape('M-8 9 Q23 18 34 -15 Q29 26 -17 18Z',gradient(pink,'#ff895b'));
    saber(.79,cyan); star(-21,-15,.7);
  } else if (i===1) {
    shape('M-37 -15 L-9 -8 L-21 -35 L1 -14 L18 -35 L13 -10 L38 -12 L18 3 L34 24 L0 10 L-33 24 L-17 2Z',white);
    glove(0,0,1,.31,gradient('#ff9884','#ff2549','#9b1255'));
  } else if (i===2) {
    shape('M-36 -13 H-14 L-18 -9 H-36 M-35 -3 H-10 L-14 2 H-35 M-34 8 H-19 L-23 12 H-34',cyan);
    shape('M-5 4 L-14 18 L-28 15 M-19 -2 L-9 -12 L4 -10',null,7,'#a3ff57');
    shape('M10 26 L13 12 L-5 5 L4 -10 L15 0 L26 -9',null,8,white);
    dot(11,-22,6.5,gradient(white,cyan));
  } else if (i===3) {
    shape('M-36 6 Q-30 -25 0 -29 Q-23 -19 -25 10Z',pink);
    shape('M36 6 Q30 -25 0 -29 Q23 -19 25 10Z',cyan);
    saber(-.76,pink); saber(.76,cyan); star(0,0,1.2); star(0,-20,.55);
  } else if (i===4) {
    shape('M-31 26 L-19 -1 L-25 -25 L-9 -11 L0 -32 L9 -11 L25 -25 L19 -1 L31 26Z','#ff8d39');
    const gold = gradient('#fffde4','#ffc12c','#e75b21');
    glove(-15,2,-.68,.38,gold); glove(15,2,.68,-.38,gold);
    star(0,-18,.95); star(0,20,.6);
  } else {
    shape('M-40 15 Q-6 24 29 -25 Q12 21 -40 29Z',gradient(cyan,'#277aff'));
    shape('M-23 -14 Q-11 -5 1 -6 Q12 -7 20 -22 M1 -6 L-3 7 L-23 18 M-3 7 L14 4 L21 17',null,8,ink);
    shape('M-23 -14 Q-11 -5 1 -6 Q12 -7 20 -22 M1 -6 L-3 7 L-23 18 M-3 7 L14 4 L21 17',null,6,white);
    dot(-2,-19,6.5,'#fff485',2); star(-22,-20,.65); star(26,0,.7);
  }
  g.restore();
}
