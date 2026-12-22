import fs from 'fs';
const src = JSON.parse(fs.readFileSync('collections.json','utf8'));
const labels = { birds:'(new art)', marine:'(new art)', tide:'Tide', orbit:'Orbit', male:'Style A', female:'Style B', workout:'Flow & Boxing', animals:'Animals', breeds:'Cats & Dogs', friends:'Animal Friends', entertainment:'Entertainment', food:'Food', flags:'Race Flags', winter:'Winter Holiday', newyear:'New Year’s Eve', aqua:'Aqua / Aero', pets:'More Cats & Dogs', dayone:'New Year’s Day', mlk:'MLK Day', valentine:'Valentine’s Day', presidents:'Presidents’ Day', patrick:'St. Patrick’s Day', easter:'Easter', memorial:'Memorial Day', independence:'Independence Day', labor:'Labor Day', halloween:'Halloween', veterans:'Veterans Day', thanksgiving:'Thanksgiving', christmas:'Christmas', genres:'Music Genres', moods:'Moods', sports:'Team & Ball Sports', space:'Space', arcade:'Retro Arcade', weather:'Weather', milestones:'Milestones' };
const id = (k,a) => `${k}-${a.toLowerCase()}`;
const tierOf = {}; const all = [];
for (const k of Object.keys(labels).filter(k => src[k])) src[k].forEach((a,i) => { const x = id(k,a); tierOf[x] = i < 3 ? 'free' : 'premium'; all.push({ id:x, key:k, art:a }); });
const whole = k => src[k].map(a => id(k,a));
// New art (placeholders until drawn). Tier is explicit; ids follow <set>-<name>.
const NEW = [
  ['birds','Hoot','free','Owl','🦉'], ['birds','Zip','free','Hummingbird','🐦'], ['birds','Plume','premium','Peacock','🦚'], ['birds','Summit','premium','Eagle','🦅'],
  ['marine','Shelly','free','Sea turtle','🐢'], ['marine','Reef','free','Clownfish','🐠'], ['marine','Inky','free','Octopus','🐙'], ['marine','Fin','premium','Shark','🦈'], ['marine','Splash','premium','Dolphin','🐬'],
];
const used = new Set(Object.values(src).flat().map(n => n.toLowerCase()));
for (const [k,a,t,species,emoji] of NEW) { if (used.has(a.toLowerCase()) || src[k]) throw new Error('name/key clash '+a); const x = id(k,a); tierOf[x] = t; all.push({ id:x, key:k, art:a, isNew:true, species, emoji }); }
const fresh = (...names) => names.map(n => id(NEW.find(e => e[1]===n)[0], n));
const pick = (k, ...names) => names.map(n => { if (!src[k].includes(n)) throw new Error(k+n); return id(k,n); });
const proposed = [
  ['Tide', whole('tide')], ['Orbit', whole('orbit')],
  ['Athletes', [...whole('male'), ...whole('female')]],
  ['Flow & Boxing', whole('workout')],
  ['Cats', [...pick('animals','Miso'), ...pick('breeds','Siamese','Scottish Fold','Maine Coon'), ...pick('pets','Bombay','Persian','Bengal')]],
  ['Dogs', [...pick('animals','Biscuit'), ...pick('breeds','Beagle','Husky','Poodle'), ...pick('pets','Labrador','Dalmatian','Papillon')]],
  ['Wild Animals', [...pick('friends','Clover','Russet','Bao'), ...pick('animals','Saffron'), ...pick('friends','Prince','Scallop'), ...pick('animals','Gummy')]],
  ['Birds', [...pick('animals','Chirp'), ...fresh('Hoot','Zip'), ...pick('friends','Flurry'), ...fresh('Plume','Summit')]],
  ['Marine', [...fresh('Shelly','Reef','Inky'), ...pick('animals','Sonar'), ...fresh('Fin','Splash')]],
  ['Team & Ball Sports', whole('sports')],
  ['Wins & Milestones', [...whole('flags'), ...whole('milestones')]],
  ['Music & Stage', [...pick('entertainment','Rimshot','Bassline','Strum','Premiere','Encore'), ...whole('genres')]],
  ['Retro Arcade', [...whole('arcade'), ...pick('entertainment','Turbo Pad')]],
  ['Moods', whole('moods')], ['Food', whole('food')], ['Aqua / Aero', whole('aqua')], ['Weather', whole('weather')], ['Space', whole('space')],
  ['New Year', [...whole('newyear'), ...whole('dayone')]],
  ['MLK Day', whole('mlk')], ['Valentine’s Day', whole('valentine')], ['Presidents’ Day', whole('presidents')], ['St. Patrick’s Day', whole('patrick')],
  ['Easter', whole('easter')], ['Memorial Day', whole('memorial')], ['Independence Day', whole('independence')], ['Labor Day', whole('labor')],
  ['Halloween', whole('halloween')], ['Veterans Day', whole('veterans')], ['Thanksgiving', whole('thanksgiving')],
  ['Christmas & Winter', [...whole('christmas'), ...whole('winter')]],
].map(([label, ids]) => ({ label, free: ids.filter(x => tierOf[x]==='free'), premium: ids.filter(x => tierOf[x]==='premium') }));
// checks
const seen = proposed.flatMap(c => [...c.free, ...c.premium]);
const dup = seen.filter((x,i) => seen.indexOf(x) !== i), lost = all.map(a=>a.id).filter(x => !seen.includes(x)), extra = seen.filter(x => !tierOf[x]);
for (const c of proposed) if (c.free.length > 6 || c.premium.length > 6) throw new Error('over capacity '+c.label);
if (dup.length || lost.length || extra.length) throw new Error(JSON.stringify({dup,lost,extra}));
const current = Object.entries(labels).filter(([k]) => src[k]).map(([k,label]) => ({ label, key:k, free: whole(k).slice(0,3), premium: whole(k).slice(3) }));
const where = {}; proposed.forEach(c => [...c.free,...c.premium].forEach(x => where[x] = c.label));
const out = { bead:'aerobeat-web-assembly-czdn4', source:'aerobeat-web-ui origin/main efdc030 src/menu-kit/icons-r3 (same catalogue as Latest UI a2555a4) plus 9 new placeholder icons (isNew)', rule:'IDs and Free/Premium tiers unchanged; category is display grouping only', default:'tide-breakwater', totals:{ icons: all.length, existingIcons: all.filter(a=>!a.isNew).length, newIcons: all.filter(a=>a.isNew).length, currentCategories: current.length, proposedCategories: proposed.length }, current, proposed, iconToCategory: Object.fromEntries(all.map(a => [a.id, { art:a.art, tier:tierOf[a.id], from:labels[a.key], to:where[a.id], ...(a.isNew ? { isNew:true, species:a.species, placeholder:a.emoji } : {}) }])) };
fs.writeFileSync('mapping.json', JSON.stringify(out, null, 1));
console.log('OK', all.length, 'icons', current.length, '->', proposed.length, 'dup', dup.length, 'lost', lost.length);
proposed.forEach(c => console.log(c.label, c.free.length+c.premium.length, `${c.free.length}/${c.premium.length}`));
