export const names = ['Checkered', 'Pennant', 'Bunting', 'Finish Line', 'Jetstream', 'Podium'];

export function paint(g,i) {
  const navy='#062344', ice='#f6ffff', mint='#28fff0', gold='#ffcf35', red='#ff4661';
  function gradient(a,b) {
    const c=g.createLinearGradient(-15,-30,16,32); c.addColorStop(0,a); c.addColorStop(1,b); return c;
  }
  function path(d,fill,width=0,color=navy) {
    const p=new Path2D(d);
    if(fill){g.fillStyle=fill;g.fill(p);}
    if(width){g.strokeStyle=color;g.lineWidth=width;g.stroke(p);}
    return p;
  }
  function pole(x,top,bottom) {
    const d=`M${x} ${top} V${bottom}`; path(d,null,7); path(d,null,3,ice);
  }
  const skies=[[mint,'#1390f8'],['#fff277','#ff763a'],['#0087de','#51ffd6'],['#44178e','#eb3377'],['#064bc3','#130e51'],['#fe5679','#7113ba']];
  g.fillStyle=gradient(...skies[i]); g.fillRect(-40,-40,80,80);
  if(i===0 || i===1 || i===4) {
    g.rotate(i===1?.25:-.24);
    pole(-20,-28,25);
    const d=i===1?'M-18 -23 L32 -6 L-18 10Z':'M-18 -23 Q-7 -28 4 -22 T28 -21 V9 Q18 15 4 9 T-18 9Z';
    g.save();g.clip(path(d,[ice,red,null,null,gradient(mint,'#008acc')][i]));
    if(i===0) {
      g.fillStyle=navy;
      for(let r=0;r<5;r++) for(let c=0;c<6;c++) if((r+c)%2===0) g.fillRect(-20+9*c,-26+9*r+(c>2?4:0),9.3,9.3);
    } else if(i===1) path('M-18 -26 L-6 -6 L-18 14 M-6 -26 L6 -6 L-6 14',null,5,ice);
    else path('M-15 3 Q-4 -16 21 -12 L11 4 L7 -5Z',ice,2);
    g.restore();path(d,null,3);
    if(i===4) path('M-35 -12 H-27 M-38 -3 H-30 M-32 6 H-26',null,3,mint);
  } else if(i===2) {
    g.rotate(-.32);
    for(const [x,y,c] of [[-27,-14,red],[0,-9,gold],[27,-14,mint]]) {
      path(`M${x-13} ${y} l13 30 13 -30Z`,c,3);
      path(`M${x-6} ${y+6} h12`,null,3,ice);
    }
    path('M-44 -21 Q0 0 44 -21',null,6);path('M-44 -21 Q0 0 44 -21',null,2,ice);
  } else if(i===3) {
    path('M-36 32 L-7 -4 H7 L36 32Z',navy);
    path('M-19 30 L-4 -1 M19 30 L4 -1',null,3,mint);
    for(const x of [-24,24]) pole(x,-23,13);
    path('M-24 -21 H24 V-5 H-24Z',ice,3);
    g.fillStyle=navy;
    for(let c=0;c<6;c++) g.fillRect(-24+c*8,-21+c%2*8,8,8);
    path('M-27 12 Q0 21 27 12',null,7,red);
  } else {
    for(const sign of [-1,1]) {
      g.save();g.scale(sign,1);g.rotate(-.58);pole(-6,-21,25);
      path('M-8 -20 L-31 -10 L-8 0Z',sign===1?mint:gold,3);g.restore();
    }
    path('M0 -17 L6 -5 L20 -4 L10 6 L13 20 L0 13 L-13 20 L-10 6 L-20 -4 L-6 -5Z',gradient(ice,gold),3);
  }
}
