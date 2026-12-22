export const names = ['Town Hall', 'Bronze Toll', 'Clock Tower', 'Golden Quill', 'Moon Rotunda', 'Civic Seal'];

export function paint(g,i) {
  const ink='#121d40', ivory='#fff7d7', jade='#40e4c0', amber='#ffb434';
  function blend(a,b) {
    const f=g.createLinearGradient(-10,-32,10,32);
    f.addColorStop(0,a); f.addColorStop(1,b); return f;
  }
  function shape(d,fill,w=3) {
    const p=new Path2D(d);
    if (fill) { g.fillStyle=fill; g.fill(p); }
    if (w) { g.lineWidth=w; g.stroke(p); }
  }
  function disk(x,y,r,fill) {
    g.beginPath(); g.arc(x,y,r,0,2*Math.PI); g.fillStyle=fill; g.fill(); g.lineWidth=3; g.stroke();
  }
  const skies=[['#1683d8','#9cffec'],['#53319a','#fe9196'],['#ff855a','#ffeb96'],
    ['#04607f','#4ff0b0'],['#191054','#a65feb'],['#631244','#ff6435']];
  g.save(); g.strokeStyle=ink; g.lineJoin=g.lineCap='round';
  g.fillStyle=blend(...skies[i]); g.fillRect(-40,-40,80,80);
  const gold=blend('#fff9a0','#ff9117');
  if (i===0 || i===4) {
    if (i===4) {
      disk(-17,-19,11,ivory);
      shape('M-4 -17 V-29 H4 V-17Z',gold);
      shape('M-21 -5 A21 18 0 0 1 21 -5Z',jade);
      shape('M-9 -5 Q-9 -23 0 -23 Q9 -23 9 -5',null,2);
      shape('M22 -27 L24 -21 L29 -20 L24 -18 L22 -12 L20 -18 L15 -20 L20 -21Z',ivory,0);
    } else {
      shape('M-29 -7 L0 -26 L29 -7Z',ivory);
      disk(0,-15,4,amber);
    }
    shape('M-22 -4 H22 V20 H-22Z',ink);
    for (const x of [-18,-6,6,18]) {
      g.save(); g.translate(x,0); shape('M-4 -4 H4 V19 H-4Z',ivory,2); g.restore();
    }
    shape('M-26 -7 H26 V-1 H-26Z M-25 18 H25 V24 H-25Z',i===4?gold:ivory);
  } else if (i===1) {
    shape('M-21 -25 H21 V-16 H-21Z','#bb6443');
    disk(0,20,7,amber);
    shape('M-25 18 Q-17 10 -17 -2 C-17 -24 17 -24 17 -2 Q17 10 25 18Z',gold);
    shape('M-19 10 H19 M5 18 L1 7 L5 3 L0 -6');
    shape('M-11 2 Q-12 -8 -7 -9',null,3);
  } else if (i===2) {
    shape('M-16 25 V-12 H16 V25Z','#e86449');
    shape('M-20 -12 L0 -32 L20 -12Z',jade);
    disk(0,2,11,ivory);
    shape('M0 -5 V2 L5 5 M-20 25 H20 M-8 19 H8');
  } else if (i===3) {
    shape('M-26 -12 H11 V24 H-19 Q-26 24 -26 17Z',ivory);
    shape('M-26 -12 Q-26 -19 -19 -19 H9 L2 -8 H-26Z M-21 24 Q-14 24 -14 16 H21 Q21 24 14 24Z',gold);
    shape('M-7 8 Q-5 -22 26 -27 L24 -12 L15 -6 L23 -7 Q18 7 -7 8Z',gold);
    shape('M-12 13 L16 -16');
  } else {
    shape('M-15 9 L-22 29 L-11 26 L-6 34 L0 16 L6 34 L11 26 L22 29 L15 9Z',jade);
    disk(0,-5,25,gold); disk(0,-5,19,'#243575');
    shape('M0 -22 L5 -11 L17 -10 L8 -2 L11 11 L0 4 L-11 11 L-8 -2 L-17 -10 L-5 -11Z',gold,2);
    shape('M-18 -30 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2Z',ivory,0);
  }
  g.restore();
}
