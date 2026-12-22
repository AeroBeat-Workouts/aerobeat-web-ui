import { animals, animal } from './animals.js';
import { workout, sport } from './workout.js';

import * as breeds from './breeds.js';
import * as friends from './friends.js';
import * as entertainment from './entertainment.js';
import * as food from './food.js';
import * as flags from './flags.js';
import * as winter from './winter.js';
import * as newyear from './newyear.js';
import * as aqua from './aqua.js';
import * as pets from './pets.js';
import * as dayone from './dayone.js';
import * as mlk from './mlk.js';
import * as valentine from './valentine.js';
import * as presidents from './presidents.js';
import * as patrick from './patrick.js';
import * as easter from './easter.js';
import * as memorial from './memorial.js';
import * as independence from './independence.js';
import * as labor from './labor.js';
import * as halloween from './halloween.js';
import * as veterans from './veterans.js';
import * as thanksgiving from './thanksgiving.js';
import * as christmas from './christmas.js';
import * as genres from './genres.js';
import * as moods from './moods.js';
import * as sports from './sports.js';
import * as space from './space.js';
import * as arcade from './arcade.js';
import * as weather from './weather.js';
import * as milestones from './milestones.js';
import * as birds from './birds.js';
import * as marine from './marine.js';

const illustratedSets = {
  breeds, friends, entertainment, food, flags, winter, newyear, aqua,
  pets, dayone, mlk, valentine, presidents, patrick, easter, memorial,
  independence, labor, halloween, veterans, thanksgiving, christmas,
  genres, moods, sports, space, arcade, weather, milestones,
  birds, marine,
};
export const collections = {
  ...Object.fromEntries(Object.entries(illustratedSets).map(([key, set]) => [key, set.names])),
  male: ['Ace', 'Sprint', 'Bass', 'Afterburn', 'Titan', 'Champion'],
  female: ['Skye', 'Breeze', 'Melody', 'Neon', 'Vega', 'Reign'],
  workout, animals,
  tide: ['Breakwater', 'Daybreak', 'Alpine', 'Aurora', 'Eclipse', 'Starfall'],
  orbit: ['Pip', 'Kick', 'Loop', 'Vox', 'Glitch', 'Tempo'],
  // Proposed picker rows (czdn4): new art beside the existing animals they join, 3 Free then 3 Premium.
  birdsRow: ['Chirp', 'Hoot', 'Zip', 'Flurry', 'Plume', 'Summit'],
  marineRow: ['Shelly', 'Reef', 'Inky', 'Sonar', 'Fin', 'Splash'],
};

export function paintAvatarIcon(g, icon, cx, cy, r) {
  g.save(); g.translate(cx,cy); g.scale(r/40,r/40);
  g.lineJoin = g.lineCap = 'round';
  const ink = '#082341', white = '#fffef2';
  function gradient(...colors) {
    const fill = g.createLinearGradient(-8,-32,8,33);
    colors.forEach((color,i) => fill.addColorStop(i/(colors.length-1), color));
    return fill;
  }
  function draw(path, fill, width=0, color=ink) {
    if (fill) { g.fillStyle=fill; g.fill(path); }
    if (width) { g.strokeStyle=color; g.lineWidth=width; g.stroke(path); }
    return path;
  }
  const shape = (d,...args) => draw(new Path2D(d),...args);
  function dot(x,y,r,...args) {
    const p = new Path2D(); p.arc(x,y,r,0,Math.PI*2); return draw(p,...args);
  }
  function box(x,y,w,h,corner,...args) {
    const p = new Path2D(); p.roundRect(x,y,w,h,corner); return draw(p,...args);
  }
  function star(x,y,s) {
    g.save(); g.translate(x,y); g.scale(s,s);
    shape('M0 -8 Q1 -1 7 0 Q1 1 0 8 Q-1 1 -7 0 Q-1 -1 0 -8',white); g.restore();
  }
  for (const set of Object.values(illustratedSets)) {
    const index = set.names.indexOf(icon.art);
    if (index < 0) continue;
    g.clip(dot(0,0,40));
    set.paint(g,index);
    g.restore(); return;
  }
  const a = animals.indexOf(icon.art), w = workout.indexOf(icon.art);
  const female = collections.female.includes(icon.art);
  const n = (female ? collections.female : collections.male).indexOf(icon.art);
  if (a >= 0 || w >= 0 || n >= 0) {
    g.clip(dot(0,0,40));
    if (a >= 0) animal(g,a);
    else if (w >= 0) sport(g,w);
    else portrait();
    g.restore(); return;
  }

  // Meshy ghost: cool pearl skin, a swept fringe or crop, raglan jersey and aqua piping.
  function portrait() {
    const accent = ['#24fff1','#fcfc83','#ffa6ed','#ff623e','#31f3ff','#ffc131'][n];
    const sky = (female ? ['#8353ff','#ff664a','#1264d6','#f01591','#3d2493','#ac1949'] :
      ['#0063bf','#ed461e','#8337c9','#302682','#02496d','#612692'])[n];
    const hair = gradient(female?'#70499c':'#355f98',ink,ink);
    const skin = gradient('#fff','#cfeeff','#8099de');
    const alloy = gradient(white,'#99cfed',white,'#448dae');
    dot(0,0,39,gradient(sky,sky,accent),2,ink);
    g.clip(dot(0,0,36,null,2,n>=3?'#ffdf76':white));
    if (n===1 || n===3) shape('M-40 11 L40 -29 M-40 22 L40 -18',null,4,accent);
    if (n===2) g.rotate(female?-.23:.23);
    if (female) {
      shape('M-11 -21 C-30 -41 -28 4 -39 6 Q-22 12 -15 -6 L-12 10 L5 -14Z',hair,3);
      shape('M-29 3 Q-23 -1 -22 -12',null,3,accent);
    }
    shape(female?'M-26 42 Q-25 23 -9 19 H9 Q25 23 26 42Z':'M-36 42 Q-34 21 -10 18 H10 Q34 21 36 42Z',ink,2);
    shape('M-17 24 L-11 20 H11 L17 24 L13 40 H-13Z',white,3,accent);
    shape('M-9 10 V21 L0 28 L9 21 V10', '#7090c6',3);
    if (n===1) {
      if (female) g.scale(-1,1);
      shape('M-12 20 L-13 4 Q-27 -23 0 -24 Q17 -26 17 -6 L23 2 L18 4 L16 13 Q14 18 4 16 L0 23',skin,3);
      shape('M-15 8 Q-27 -9 -18 -19 L-24 -21 Q6 -38 18 -20 L20 -13 L5 -16 L-7 -4 L-12 -6Z',hair,3);
      shape('M-21 -11 L16 -17',null,6,accent);
      shape('M6 -7 L14 -5 M10 9 L16 8',null,2.5); dot(12,-1,2.5,ink); return;
    }
    g.scale(female?.9:1,1);
    dot(-18,1,5,skin,2); dot(18,1,5,skin,2);
    shape(female?'M-19 -7 Q-19 -26 0 -26 Q19 -26 19 -7 L17 6 Q14 15 0 20 Q-14 15 -17 6Z':'M-19 -10 Q-19 -25 0 -25 Q19 -25 19 -10 L17 10 L7 19 H-7 L-17 10Z',skin,3);
    shape(female?'M-19 11 Q-33 -26 -5 -27 Q18 -36 22 -9 L18 10 Q17 -8 7 -16 Q-2 -6 -15 -5Z':'M-18 1 L-23 -15 L-17 -13 L-20 -24 L-12 -21 Q-3 -33 19 -25 L15 -21 L22 -22 L18 1 L12 -12 Q0 -8 -14 -11Z',hair,3);
    shape(female?'M-16 -12 Q-10 -21 1 -22':'M-8 -18 L6 -23 L2 -18',null,3,'#80b6fa');
    if (n===3) {
      shape('M-23 -6 Q0 -9 23 -6 L18 6 H6 L0 2 L-6 6 H-18Z',gradient('#ff334e','#ff9c23','#ffe683'),3);
      shape('M-15 1 L-10 -4 M8 2 L14 -4',null,3,white);
    } else if (n===2) {
      shape('M-24 0 C-26 -40 26 -40 24 0',null,6,ink);
      shape('M-24 0 C-26 -40 26 -40 24 0',null,3,accent);
      for (const x of [-24,16]) box(x,-7,9,18,4,accent,3);
      shape('M-13 1 Q-9 -6 -5 1 M5 1 Q9 -6 13 1',null,3);
    } else {
      for (const x of [-8,8]) {
        dot(x,1,3.6,ink); dot(x-1,0,1.3,white);
        if (female) shape(`M${x} 0 l${Math.sign(x)*5} -2`,null,2);
      }
      if (!female) shape('M-13 -6 L-5 -4 M13 -6 L5 -4',null,3);
    }
    shape(n===2?'M-7 7 H7 Q0 21 -7 7Z':'M-5 9 Q0 13 6 8',white,2.4);
    if (n===4) {
      shape('M-24 -1 Q-29 -31 0 -31 Q29 -31 24 -1 L15 -7 H-15Z',alloy,3);
      shape('M-22 -20 L-8 -15 H8 L22 -20 M0 -28 V-15',null,4,'#08718f');
      box(-8,-20,16,12,4,ink); shape('M-4 -12 L0 -16 L4 -12',null,2,accent);
      for (const x of [-21,21]) { dot(x,1,8,alloy,3); dot(x,1,4,accent,2); }
    }
    if (n===5) {
      shape('M-15 -12 L-22 -28 L-8 -22 L0 -34 L8 -22 L22 -28 L15 -12Z',gradient('#fff595','#ffab15','#ffc341'),3);
      dot(0,-20,4,sky,2); star(-26,-6,.8); star(24,10,1);
    }
  }
  const i = collections.tide.indexOf(icon.art);
  if (i !== -1) {
    const metal = i<3 ? gradient(white,'#79c4df',white,'#3386ad') : gradient('#fffac7','#ffae39','#fff8c7','#dc702f');
    dot(0,0,38,metal,3);
    const sky = [['#0396e5','#76f7ef',white],['#ff475f','#ffae58','#ffeaa3'],['#1b7ed2','#76eaea',white],
      ['#160e5c','#414cc8','#04edca'],['#390955','#e32377','#ffc33e'],['#00185b','#6842e2','#ff9adb']][i];
    g.save(); g.clip(dot(0,0,33,gradient(...sky),2));
    if (i===0) {
      dot(15,-14,8,'#ffffc5');
      shape('M-39 5 Q-20 -34 4 -14 Q12 -7 6 -2 C-6 -9 -6 19 36 3 V37 H-40Z',gradient('#b6ffff','#02c2da','#003d9d'),3,white);
      shape('M-34 15 Q-22 -11 -8 -11 Q-17 10 20 24 Q-13 24 -18 6Z','#006ab7');
      shape('M-32 21 Q-21 15 -8 23 T32 20',null,3,'#8fffee'); dot(-5,-22,2,white);
    } else if (i===1) {
      dot(4,-4,18,'#fff9c1');
      shape('M-36 -6 L-14 3 L-7 10 L26 -3 L37 -2 V36 H-36Z','#963764');
      shape('M-36 6 H36 V36 H-36Z',gradient('#ffb163','#ff6953','#9e2866'));
      shape('M-9 8 H17 M-5 14 H11 M-2 20 H7 M1 26 H4',null,3,'#fff7ad');
      shape('M-34 11 L-15 18 L-7 33 H-36Z M36 14 L18 22 L13 32 H36Z',ink);
    } else if (i===2) {
      dot(-17,-13,8,white);
      shape('M-37 18 L-19 -4 L-11 2 L4 -24 L35 15 V36 H-36Z','#174990');
      shape('M-22 19 L4 -24 L6 1 L14 13 L3 9 L-6 21Z','#49bce9');
      shape('M-11 1 L4 -24 L22 0 L10 -6 L6 0 L1 -8Z',white);
      shape('M-34 7 Q-10 27 34 7 L34 35 H-34Z','#0b365d');
      shape('M-24 25 Q-1 13 28 16 Q3 19 -6 34Z','#40eedc');
    } else if (i===3) {
      shape('M-38 -27 Q-19 13 -4 -15 T39 -23 L35 -5 Q16 -19 5 -1 T-34 -4Z',gradient('#0ab7c9','#96ff9f','#07fbe6'));
      shape('M-36 -20 Q-20 13 -3 -11 T37 -17',null,3,'#edffac');
      star(-13,-18,.75); star(16,1,.6);
      shape('M-35 21 L-21 2 L-7 16 L4 3 L17 12 L31 3 L35 36 H-36Z',ink);
      shape('M-23 25 Q-3 14 29 20 Q10 20 1 33Z','#56fada');
    } else if (i===4) {
      dot(0,-4,19,'#ff931e',7,'#ff7044'); dot(0,-4,18,'#270e46',4,'#fffac1'); star(-14,-17,1.35);
      shape('M-38 12 Q-23 4 -6 18 Q17 7 35 13 V35 H-38Z','#581654');
      shape('M-36 10 Q-7 27 37 15 L37 37 H-36Z',ink);
      shape('M-16 16 Q3 23 27 17',null,2,'#ff9459');
    } else {
      star(-15,-16,.74); star(21,2,.66); star(2,-24,.4);
      shape('M-20 6 Q-8 -9 30 -26 Q9 -4 -9 15Z','#ff6d99');
      shape('M-17 7 Q0 -11 25 -21 L-10 11Z','#ffe878'); dot(-13,8,7,white); star(-13,8,1.65);
      shape('M-36 22 Q-23 14 0 20 Q18 5 34 14 V36 H-36Z','#352777');
      shape('M-29 28 Q-4 12 33 25 V36 H-29Z',ink);
    }
    g.restore(); shape('M-31 -15 Q-23 -31 -7 -34',null,2.5,white);
  } else {
    const n=collections.orbit.indexOf(icon.art);
    const [light,mid,dark] = [['#bafffc','#20e9dc','#0187b9'],['#fff6ac','#ffaf31','#f55231'],['#f4edff','#ac96ff','#6642d6'],
      ['#fff7e4','#ff7393','#ca1269'],['#faff9d','#aee831','#0f9f7d'],['#d0efff','#4cbcff','#553ce1']][n];
    const coat = gradient(light,mid,dark), glass=gradient('#4592a5','#14214c','#050f2c');
    g.rotate([-.12,.12,-.1,.1,-.09,.12][n]);
    if (n===0) {
      shape('M0 -17 L-6 -30',null,5); dot(-7,-30,6,'#ffbf40',3);
      shape('M-26 6 H-37 L-32 22 L-19 18 M26 6 H37 L32 22 L19 18',coat,3);
    } else if (n===1) {
      shape('M-23 3 V-7 A23 23 0 0 1 23 -7 V3',null,10); shape('M-23 3 V-7 A23 23 0 0 1 23 -7 V3',null,4,mid);
      for (const x of [-37,23]) box(x,-8,14,28,6,coat,3);
    } else if (n===2) {
      for(const side of [-1,1]) {
        g.save(); g.scale(side,1); shape('M4 -12 Q11 -39 22 -35 Q33 -32 18 -7Z',coat,3);
        shape('M13 -14 L21 -28',null,4,dark); g.restore();
      }
    } else if (n===3) {
      shape('M-29 3 L-33 -29 Q-32 -34 -26 -31 L-6 -16 H6 L26 -31 Q32 -34 33 -29 L29 3Z',coat,3);
      shape('M-26 -23 L-14 -14 L-24 -9Z M26 -23 L14 -14 L24 -9Z','#802156');
    } else if (n===4) {
      shape('M-14 -12 L-5 -34 H12 L4 -24 H22 L-3 -6Z',coat,3);
      shape('M-25 0 L-39 -9 L-31 15 L-18 17 M25 0 L39 -9 L31 15 L18 17',coat,3);
    } else {
      shape('M-21 -10 L-25 -31 L-10 -23 L0 -36 L10 -23 L25 -31 L21 -10Z',gradient(white,'#ffc53e','#f54d43'),3);
      for (const x of [-29,29]) { dot(x,5,10,coat,3); dot(x,5,4,light); }
    }
    const top = [-17,-19,-14,-17,-15,-15][n];
    box(-28,top,56,31-top,n===4?9:20,coat,3.5);
    box(-23,top+6,46,33,n===4?6:16,glass,2.5);
    shape(`M-16 ${top+13} q5 -5 17 -4`,null,2,'#ffffff55');
    g.translate(0,top+22);
    if(n===0) {
      for (const x of [-10,10]) box(x-3,-6,6,12,3,mid);
      shape('M-4 6 Q0 11 4 6',null,2,white);
    } else if(n===1) {
      shape('M-16 -4 L-7 0 L-16 4 M16 -4 L7 0 L16 4',null,4,'#ffdb59');
      shape('M-5 5 H5 Q0 16 -5 5',white);
    } else if(n===2) {
      for (const x of [-10,10]) { dot(x,0,6,'#a8fbff'); dot(x,1,3,ink); }
      dot(0,7,2.5,'#ffae86');
    } else if(n===3) {
      shape('M-16 -2 Q-12 -6 -8 -2 M8 -2 Q12 -6 16 -2 M-6 4 Q-4 10 0 5 Q4 10 6 4',null,3.2,'#ffbbd3');
      shape('M-17 5 h3 M14 5 h3',null,3,mid);
    } else if(n===4) {
      shape('M-15 -5 L-6 4 M-15 4 L-6 -5 M6 -2 H16 M-4 8 Q4 10 8 4',null,3.5,mid);
    } else {
      [6,14,9,20,12,16,6].forEach((h,k) => box(k*5-16.5,-h/2,3.5,h,2,k===3?'#ffda61':'#62ffef'));
    }
    shape('M-6 20 H6',null,2.5,light);
  }
  g.restore();
}
