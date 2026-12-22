// Builds review-birds-marine.html with embedded stills (run after capture-czdn4.mjs).
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const here = name => fileURLToPath(new URL(name, import.meta.url));
const head = (await readFile(here('review-index.html'), 'utf8')).split('<b>AeroBeat')[0].replace('Athlete icon concepts', 'Birds and Marine icon art');
const img = async f => `data:image/png;base64,${(await readFile(here(`czdn4-shots/${f}`))).toString('base64')}`;
const section = async (key, title, free, premium, file) => `<section><h2><a href="panel.html?${key}">${title}</a></h2>
<a href="panel.html?${key}">Try ${title} →</a><a href="czdn4-shots/${file}"><img src="${await img(file)}" alt="${title} in the Icon tab"></a>
<p><b>Free</b> · ${free}<br><b>Premium</b> · ${premium}</p><a href="czdn4-shots/${file}">Full-size PNG</a></section>`;
await writeFile(here('review-birds-marine.html'), `${head}<b>AeroBeat &nbsp; / &nbsp; Settings → Icon</b>
<h1>Birds and Marine</h1>
Nine new icons (bold names), shown in their proposed picker rows next to the existing animals they join. Open a panel and pick any icon to see it on Avery’s sample profile. Nothing is saved or purchased.
<main>
${await section('birdsRow', 'Birds', 'Chirp (cockatiel), <b>Hoot</b> (owl), <b>Zip</b> (hummingbird)', 'Flurry (penguin), <b>Plume</b> (peacock), <b>Summit</b> (eagle)', 'panel-birds.png')}
${await section('marineRow', 'Marine', '<b>Shelly</b> (sea turtle), <b>Reef</b> (clownfish), <b>Inky</b> (octopus)', 'Sonar (orca), <b>Fin</b> (shark), <b>Splash</b> (dolphin)', 'panel-marine.png')}
<section><h2><a href="birds-marine-sheet.html">Style check: 50 px and 160 px beside Animal Friends</a></h2>
<a href="czdn4-shots/sheet-full.png"><img src="${await img('sheet-full.png')}" alt="Birds and Marine beside Animal Friends"></a>
<p>The Animal Friends set (bunny, fox, panda, penguin, otter, frog) is the style reference.</p><a href="czdn4-shots/sheet-full.png">Full-size PNG</a></section>
</main></html>\n`);
console.log('wrote review-birds-marine.html');
