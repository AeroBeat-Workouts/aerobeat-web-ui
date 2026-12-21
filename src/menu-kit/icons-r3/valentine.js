export const names = ['Love Post', 'Berry Dip', 'Blush Rose', 'Wingbeat', 'Velvet Lock', 'Prism Crush'];

export function paint(g,i) {
  const ink='#401436', cream='#fff9df', red='#ff235a', gold='#ffce4d';
  function blend(a,b) {
    const f=g.createLinearGradient(-8,-30,8,30);
    f.addColorStop(0,a); f.addColorStop(1,b); return f;
  }
  function shape(d,fill,width=0,color=ink) {
    const p=new Path2D(d);
    if (fill) { g.fillStyle=fill; g.fill(p); }
    if (width) { g.strokeStyle=color; g.lineWidth=width; g.stroke(p); }
  }
  function heart(s,fill) {
    g.save(); g.scale(s,s);
    shape('M0 24 C-8 16 -28 5 -27 -10 C-26 -25 -9 -28 0 -16 C9 -28 26 -25 27 -10 C28 5 8 16 0 24Z',fill,3/s);
    shape('M-20 -10 Q-19 -16 -13 -16',null,4,cream);
    g.restore();
  }
  const sky=[['#ba206c','#ffaf87'],['#6e39c2','#ffa7df'],['#ff935f','#fff4a4'],
    ['#4720ad','#59e6ff'],['#881053','#f77b96'],['#230a61','#de44ba']][i];
  g.save(); g.lineJoin=g.lineCap='round';
  const disk=new Path2D(); disk.arc(0,0,40,0,Math.PI*2);
  g.clip(disk); g.fillStyle=blend(...sky); g.fillRect(-40,-40,80,80);
  if (i>=3) shape('M-23 -29L-21 -22L-15 -20L-21 -18L-23 -11L-25 -18L-31 -20L-25 -22Z M22 10L25 18L32 20L25 22L22 30L20 22L13 20L20 18Z',cream);
  if (i===0) {
    g.rotate(-.18);
    shape('M-27 -18H27V19H-27Z',blend(cream,'#ffbcbe'),3);
    shape('M-27 18L0 -2L27 18 M-27 -18L0 4L27 -18',null,3);
    heart(.44,red);
  } else if (i===1) {
    g.rotate(.25);
    shape('M0 29C-13 28 -35 -12 -16 -18Q0 -25 16 -18C35 -12 13 28 0 29Z',red,3);
    shape('M-18 -25L-5 -22L0 -31L6 -22L18 -25L10 -15L15 -9L0 -14L-15 -9L-10 -16Z','#74ed76',3);
    shape('M-13 -4l1 2 M-3 -7v2 M9 -6l-1 2',null,3,cream);
    shape('M-21 3Q-14 8 -6 3T21 1Q11 30 0 30Q-11 29 -21 3Z',blend('#ad6241',ink),3);
    shape('M-12 11L9 15L-5 19',null,2.5,cream);
  } else if (i===2) {
    g.rotate(.24);
    shape('M0 1V30 M0 25Q-19 25 -23 9Q-4 8 0 25 M0 20Q3 6 21 5Q18 21 0 20Z','#39cc80',4);
    shape('M-21 -20Q0 -37 21 -20Q22 6 0 7Q-22 6 -21 -20Z','#ff93a3',3);
    shape('M6 -10C-19 -7 -10 -27 6 -19Q13 -16 6 -10Z',red,3);
    shape('M-23 -18Q4 -13 10 5Q-20 13 -23 -18Z M-12 5Q-5 -13 23 -18Q22 15 -12 5Z',blend(red,'#bf0047'),3);
  } else if (i===3) {
    for (const side of [-1,1]) {
      g.save(); g.scale(side,1);
      shape('M10 -6Q24 -8 35 -17Q38 -7 29 -2L35 -3Q35 5 25 7L30 9Q25 17 10 12Z',blend(cream,'#94eaff'),3);
      g.restore();
    }
    heart(.72,blend('#ff9aaf',red));
    shape('M-11 1H-5L-2 -6L2 7L5 1H11',null,3,cream);
  } else if (i===4) {
    shape('M-13 -4V-15A13 13 0 0 1 13 -15V-4',null,11);
    shape('M-13 -4V-15A13 13 0 0 1 13 -15V-4',null,5,cream);
    g.translate(0,9); heart(.88,blend('#fff690','#ff8c18'));
    shape('M-3 0A6 6 0 1 1 3 0L5 9H-5Z',ink);
  } else {
    shape('M0 -14L10 -24L24 -19L30 -4L0 28L-30 -4L-24 -19L-10 -24Z',gold,3);
    shape('M0 -10L11 -20L21 -16L26 -4L0 23L-26 -4L-21 -16L-11 -20Z','#ff95ed');
    shape('M-26 -4H26L0 23Z','#ad0063');
    shape('M-12 -4L0 -10L12 -4L0 23Z',red);
    shape('M-26 -4L-11 -20L-12 -4Z M12 -4L21 -16L26 -4Z',cream);
  }
  g.restore();
}
