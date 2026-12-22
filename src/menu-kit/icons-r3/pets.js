export const names = ['Bombay', 'Labrador', 'Persian', 'Dalmatian', 'Bengal', 'Papillon'];

export function paint(g,i) {
  const ink='#17142e', white='#fffdf5', pink='#ff829c';
  function fade(a,b) {
    const f=g.createLinearGradient(-8,-27,8,30);
    f.addColorStop(0,a); f.addColorStop(1,b); return f;
  }
  function draw(p,fill,width) {
    if (fill) { g.fillStyle=fill; g.fill(p); }
    if (width) { g.lineWidth=width; g.stroke(p); }
    return p;
  }
  const shape=(d,...args)=>draw(new Path2D(d),...args);
  function oval(x,y,w,h,...args) {
    const p=new Path2D(); p.ellipse(x,y,w,h,0,0,2*Math.PI);
    return draw(p,...args);
  }
  function pair(fn) {
    fn(); g.save(); g.scale(-1,1); fn(); g.restore();
  }
  g.save(); g.lineJoin=g.lineCap='round'; g.strokeStyle=ink;
  const sky=[['#ff7667','#ffef79'],['#26bad7','#aaffce'],['#db408f','#ffc595'],
    ['#4426a7','#30dbff'],['#00567e','#45ffc5'],['#841da0','#ff6975']][i];
  g.clip(oval(0,0,40,40,fade(...sky)));
  if (i>=3) shape('M0 -37 L2 -31 L8 -29 L2 -27 L0 -21 L-2 -27 L-8 -29 L-2 -31Z','#fff27a');
  if (i===0) { // Jet black, rounded ears and copper eyes
    shape('M-24 -7 Q-29 -35 -18 -27 L-8 -18 Q0 -20 8 -18 L18 -27 Q29 -35 24 -7 C37 35 -37 35 -24 -7Z',fade('#454262','#121124'),3);
    pair(()=>shape('M21 -22 L13 -15 L21 -10Z','#bc718b'));
  } else if (i===1) { // Chocolate retriever
    pair(()=>shape('M9 -17 Q35 -23 34 7 Q32 19 22 13Z','#532738',3));
    oval(0,2,24,26,fade('#b96542','#632937'),3);
    pair(()=>shape('M7 -8 Q12 -14 17 -10',null,3));
  } else if (i===2) { // White Persian with a full ruff and short muzzle
    pair(()=>shape('M10 -17 Q24 -34 25 -8Z',pink,3));
    shape('M-23 -10 Q-17 -23 0 -21 Q17 -23 23 -10 Q33 -7 29 2 L34 7 L28 10 Q30 21 18 21 Q13 30 0 27 Q-13 30 -18 21 Q-30 21 -28 10 L-34 7 L-29 2 Q-33 -7 -23 -10Z',fade(white,'#d4eaff'),3);
  } else if (i===3) { // Black spots on white
    pair(()=>shape('M12 -15 Q37 -19 34 13 Q27 26 19 15Z',ink,3));
    oval(0,3,23,26,white,3);
    oval(-12,0,10,12,ink); oval(7,-14,5,4,ink); oval(19,10,3,4,ink);
    oval(-4,-17,3,3,ink);
  } else if (i===4) { // Golden rosettes
    shape('M-25 -3 Q-30 -34 -18 -26 L-8 -17 H8 L18 -26 Q30 -34 25 -3 L29 10 Q0 45 -29 10Z',fade('#dc8124','#ffed89'),3);
    pair(()=>{
      shape('M20 -22 L13 -15 L22 -10Z M2 -16 L9 -16 L4 -6Z',ink);
      oval(22,6,3,4,'#ab5223',2); oval(18,14,2,2,ink); oval(16,-9,3,2,ink);
    });
  } else { // Sable butterfly ears and white blaze
    const sable=fade('#571b35','#e36945');
    pair(()=>{
      shape('M3 -10 Q22 -34 28 -23 Q35 -15 30 -5 L35 0 L28 2 L32 8 L15 12Z',sable,3);
      shape('M11 -7 L25 -20 L23 -6 L28 -3 L14 3Z',pink);
    });
    oval(0,5,21,22,sable,3);
    shape('M-3 -15 H3 Q1 7 17 14 Q0 36 -17 14 Q-1 7 -3 -15Z',white);
  }
  const cat=i%2===0, muzzle=i===0?'#534e6d':i===1?'#d69068':white;
  pair(()=>{
    const x=i===5?10:12;
    oval(x,1,6.5,7,['#ffab32','#ecad67','#4acaff','#72eaff','#80ff8a','#ffcb49'][i],2.5);
    oval(x,1,3.5,5,ink); oval(x-2,-1,2,2,white);
  });
  if (i===2) g.translate(0,-4);
  if (!cat) oval(0,20,5,6,pink,2);
  pair(()=>{
    oval(5,13,8,6,muzzle);
    if (cat) {
      g.strokeStyle=i===0?white:ink;
      shape('M16 11 L29 8 M16 14 L27 18',null,2);
      g.strokeStyle=ink;
    }
  });
  shape('M-8 15 Q-5 21 0 15 Q5 21 8 15 M0 15 V11',null,2.5);
  shape('M-5 9 Q0 6 5 9 Q5 12 0 14 Q-5 12 -5 9Z',cat?pink:ink,2);
  g.restore();
}
