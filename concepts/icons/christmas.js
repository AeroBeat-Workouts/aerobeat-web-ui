export const names = ['Mint Hook', 'Jolly Sock', 'Ginger Snap', 'Velvet Gift', 'Disco Bauble', 'Sleigh Ride'];

export function paint(g,i) {
  const ink='#1d163e', snow='#fffdf0', red='#ff284f', mint='#4cffbc', gold='#ffcd37';
  function blend(a,b) {
    const f=g.createLinearGradient(-10,-25,10,26);
    f.addColorStop(0,a); f.addColorStop(1,b); return f;
  }
  function draw(p,fill,w,c=ink) {
    if (fill) { g.fillStyle=fill; g.fill(p); }
    if (w) { g.strokeStyle=c; g.lineWidth=w; g.stroke(p); }
    return p;
  }
  const shape=(d,...args)=>draw(new Path2D(d),...args);
  function dot(x,y,r,...args) {
    const p=new Path2D(); p.arc(x,y,r,0,Math.PI*2); return draw(p,...args);
  }
  function glint(x,y) {
    g.save(); g.translate(x,y);
    shape('M0 -8 L2 -2 L7 0 L2 2 L0 8 L-2 2 L-7 0 L-2 -2Z',snow); g.restore();
  }
  const skies=[['#012e55','#0cdb94'],['#37257c','#87dfff'],['#8a1545','#ff7991'],
    ['#09265a','#06c69e'],['#300055','#ec3387'],['#150f51','#735ce1']];
  g.save(); g.lineJoin=g.lineCap='round'; g.clip(dot(0,0,40,blend(...skies[i])));
  if (i===0) {
    const cane='M-16 24 L2 -16 C10 -34 34 -20 21 -3';
    shape(cane,null,18); shape(cane,null,12,snow);
    g.save(); g.lineCap='butt'; g.setLineDash([9,10]); shape(cane,null,12,red); g.restore();
    shape('M-11 -14 Q-27 -9 -26 -25 Q-12 -28 -11 -14Z',mint,2);
    dot(-14,-12,5,red,2); dot(-22,-8,5,red,2);
  } else if (i===1) {
    shape('M-17 -19 H9 V5 Q26 0 27 13 Q28 25 13 26 H-6 Q-20 26 -20 12Z',blend(red,'#b60045'),3);
    shape('M-20 8 Q-4 9 -5 26 Q-22 26 -20 8Z M19 5 Q35 12 20 24 Q8 15 19 5Z',snow,2.5);
    shape('M-19 -26 H10 Q17 -26 15 -13 Q15 -9 9 -9 H-19 Q-25 -9 -23 -22 Q-23 -26 -19 -26Z',snow,3);
    shape('M-16 -2 L-10 4 L-4 -2 L2 4 L8 -2',null,4,mint);
  } else if (i===2) {
    shape('M-11 -8 A15 15 0 1 1 11 -8 L23 -10 C35 -11 34 5 23 6 L14 7 L21 19 C27 30 12 36 7 27 L0 17 L-7 27 C-12 36 -27 30 -21 19 L-14 7 L-23 6 C-34 5 -35 -11 -23 -10Z',blend('#ffc16c','#ab4915'),3);
    for (const s of [-1,1]) {
      dot(6*s,-20,2.6,ink);
      g.save(); g.scale(s,1); shape('M20 -6 L21 2 M10 21 L17 16',null,3,snow); g.restore();
    }
    shape('M-5 -14 Q0 -9 5 -14',null,3,snow);
    dot(0,0,4,red,1.5); dot(0,10,4,mint,1.5);
  } else if (i===3) {
    shape('M-22 -8 H22 V24 H-22Z',blend('#ff5a57','#9e003e'),3);
    shape('M-26 -12 H26 V-1 H-26Z',red,3);
    shape('M-6 -12 H6 V24 H-6Z',blend(snow,gold),2);
    for (const s of [-1,1]) {
      g.save(); g.scale(s,1);
      shape('M0 -12 Q10 -38 21 -26 Q30 -9 0 -12Z',gold,3);
      shape('M8 -16 Q17 -26 18 -20 Q19 -16 8 -16Z','#b44b10'); g.restore();
    }
    dot(0,-15,7,gold,2.5); glint(-16,7); glint(22,-19);
  } else if (i===4) {
    dot(0,-30,6,null,3,gold);
    shape('M-8 -28 H8 V-16 H-8Z',gold,3);
    g.save(); g.clip(dot(0,5,26,blend('#9effff','#56288e')));
    g.translate(0,5); g.rotate(-.35);
    const colors=[snow,'#00e4ff','#a279ff','#ff78d8',mint,gold];
    for (let y=-3;y<3;y++) for (let x=-3;x<3;x++) {
      g.fillStyle=colors[(x+2*y+12)%6]; g.fillRect(x*9,y*9,7.5,7.5);
    }
    g.restore(); dot(0,5,26,null,3); glint(-17,-11); glint(22,16); glint(26,-20);
  } else {
    glint(-24,-16); glint(18,-25);
    g.rotate(-.25);
    shape('M-20 8 L-15 21 M11 9 L15 21 M-26 21 H20 Q32 21 31 11',null,7);
    shape('M-20 8 L-15 21 M11 9 L15 21 M-26 21 H20 Q32 21 31 11',null,4,gold);
    shape('M-16 -20 H2 V0 H-16Z',mint,2.5); shape('M-7 -20 V-2',null,4,gold);
    shape('M1 -13 H15 V2 H1Z',gold,2.5); shape('M8 -13 V0',null,4,red);
    shape('M-31 -12 Q-22 -16 -13 -4 Q-5 4 16 -2 Q15 -14 26 -10 Q35 -5 23 3 L15 12 H-19Z',blend('#ff6671','#c10039'),3);
    shape('M-25 -6 Q-10 13 20 4',null,3,gold);
  }
  g.restore();
}
