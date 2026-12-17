export const names = ['Siamese', 'Beagle', 'Scottish Fold', 'Husky', 'Maine Coon', 'Poodle'];

export function paint(g,i) {
  const ink='#142039', snow='#fffaf0', pink='#ff809b';
  function fade(top,bottom) {
    const fill=g.createLinearGradient(-6,-30,6,30);
    fill.addColorStop(0,top); fill.addColorStop(1,bottom);
    return fill;
  }
  function draw(path,fill,width=0) {
    if (fill) { g.fillStyle=fill; g.fill(path); }
    if (width) { g.lineWidth=width; g.stroke(path); }
    return path;
  }
  const shape=(d,...args)=>draw(new Path2D(d),...args);
  function oval(x,y,w,h,...args) {
    const path=new Path2D();
    path.ellipse(x,y,w,h,0,0,2*Math.PI);
    return draw(path,...args);
  }
  function pair(fn) {
    fn(); g.save(); g.scale(-1,1); fn(); g.restore();
  }
  g.save(); g.strokeStyle=ink; g.lineJoin=g.lineCap='round';
  const sky=[['#08adbc','#bcffcd'],['#ea4974','#ffdb76'],['#7445dc','#ffaad8'],
    ['#331489','#0cffee'],['#8f154c','#ffb346'],['#3721a9','#f553cf']][i];
  g.clip(oval(0,0,40,40,fade(...sky)));
  if (i>=3) pair(()=>shape('M30 -23 Q31 -17 36 -16 Q31 -15 30 -9 Q29 -15 24 -16 Q29 -17 30 -23',snow));

  if (i===0) { // Seal points and a tapered mask
    pair(()=>shape('M25 0 Q29 -21 22 -30 L6 -15Z',ink,3));
    shape('M-25 0 Q-20 -19 0 -19 Q20 -19 25 0 Q25 13 6 25 Q0 28 -6 25 Q-25 13 -25 0Z',fade(snow,'#efb57d'),3);
    shape('M-21 -7 Q-14 -14 0 -6 Q14 -14 21 -7 Q21 7 6 20 Q0 25 -6 20 Q-21 7 -21 -7',fade('#955b55',ink));
  } else if (i===1) { // Long hound ears and white blaze
    pair(()=>shape('M10 -19 Q36 -21 35 9 Q34 26 19 20Z',fade('#834026','#47213c'),3));
    oval(0,2,23,26,fade('#ed7629','#ffcb6d'),3);
    shape('M-3 -22 Q-2 0 -14 10 Q-19 24 0 26 Q19 24 14 10 Q2 0 3 -22Z',snow);
  } else if (i===2) {
    oval(0,2,29,25,fade('#7289b2','#d9ecff'),3);
    pair(()=>shape('M9 -19 Q28 -28 30 -6 Q21 -4 13 -13',fade('#526a91','#94aed4'),3));
    shape('M-9 -20 L-5 -10 L-2 -21 H2 L5 -10 L9 -20Z','#455579');
  } else if (i===3) {
    shape('M-24 -7 L-20 -30 Q-14 -30 -7 -19 H7 Q14 -30 20 -30 L24 -7 L28 10 Q0 48 -28 10Z',fade(ink,'#4962ad'),3);
    pair(()=>{
      shape('M19 -23 L12 -15 L21 -10Z',pink);
      shape('M0 -13 L5 1 Q19 -17 22 -2 L20 6 L25 8 Q12 24 0 26Z',snow);
    });
  } else if (i===4) { // Lynx tips, striped brow and flared ruff
    shape('M-24 -4 L-19 -32 L-8 -17 H8 L19 -32 L24 -4 L31 5 L25 6 L30 14 L19 15 L21 22 L0 32 L-21 22 L-19 15 L-30 14 L-25 6 L-31 5Z',fade('#e85a20','#ffdb72'),3);
    pair(()=>{
      shape('M18 -23 L12 -13 L21 -8Z','#93302a');
      shape('M3 -16 L10 -15 L4 -6Z M26 4 L17 8 L24 10Z','#aa3823');
      shape('M0 11 L19 13 L13 17 L15 20 L0 29Z',snow);
    });
  } else {
    const curls=fade('#fff1fd','#bb79ed');
    pair(()=>oval(24,8,11,16,curls,3));
    oval(0,6,20,22,fade('#ffafd5','#ffdfdd'),3);
    shape('M-22 -4 C-34 -8 -26 -26 -15 -24 C-12 -36 12 -36 15 -24 C26 -26 34 -8 22 -4 Q13 0 9 -6 Q0 2 -9 -6 Q-13 0 -22 -4Z',curls,3);
    shape('M-10 -20 Q-2 -30 6 -22 Q11 -16 3 -13 Q-2 -12 0 -18',null,2.5);
  }

  const cat=i%2===0;
  pair(()=>{
    const x=i===5?10:12, y=i===5?5:2;
    oval(x,y,6,6.5,['#61edff','#ffa950','#ffda48','#50cbff','#71ffc1','#974bcd'][i],2.5);
    oval(x,y,3,4.5,ink); oval(x-2,y-2,2,2,snow);
    if (cat) shape('M17 12 L29 9 M17 15 L27 18',null,2);
    oval(5,14,8,6,snow);
  });
  if (!cat) oval(0,20,5,6,pink,2);
  shape('M-8 16 Q-4 21 0 15 Q4 21 8 16 M0 15 V12',null,2.5);
  shape('M-5 10 Q0 7 5 10 Q5 13 0 15 Q-5 13 -5 10Z',cat?pink:ink,2);
  g.restore();
}
