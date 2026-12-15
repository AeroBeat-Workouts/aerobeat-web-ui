import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

function figure(file, title, description) {
  // Keep full resolution while fitting all eleven views in a small offline page.
  const data = execFileSync('python3', ['-c',
    `from PIL import Image; import sys; Image.open(sys.argv[1]).save(sys.stdout.buffer,'WEBP',quality=89)`,
    fileURLToPath(new URL(file, import.meta.url))]).toString('base64');
  return `<figure>
    <figcaption><strong>${title}</strong> ${description}</figcaption>
    <img alt="${title}: ${description}" src="data:image/webp;base64,${data}">
  </figure>`;
}

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>AeroBeat · Icon and Avatar design review</title>
<style>
  * { box-sizing: border-box }
  body { margin: 0; background: #0b0f1b; color: #f4f6ff; font: 1rem/1.5 system-ui, sans-serif }
  main { width: min(94%, 1440px); margin: auto; padding: 2rem 0 4rem }
  header, section { border-bottom: 1px solid #303950; padding-bottom: 1.5rem }
  section { padding-top: 1.5rem }
  h1, h2, p, figure { margin: 0 }
  h1 { font-size: clamp(2rem, 4vw, 3.25rem); letter-spacing: -.045em; line-height: 1.2 }
  h2 { font-size: 1.4rem; letter-spacing: -.02em }
  small, span { color: #69ebd8; font-size: .8rem; font-weight: 750; letter-spacing: .12em; text-transform: uppercase }
  span { margin-right: .75rem }
  p, figcaption { color: #bcc7dd }
  p { margin-top: .5rem; max-width: 85ch }
  aside { margin-top: 1rem; padding: .8rem 1rem; background: #171f34; border-left: 3px solid #69ebd8 }
  .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.25rem; margin-top: 1rem }
  .phones { grid-template-columns: repeat(auto-fit, minmax(min(100%, 285px), 390px)); justify-content: center }
  figure { display: flex; flex-direction: column; break-inside: avoid }
  figcaption { padding-bottom: .6rem; font-size: .9rem; flex: 1 }
  strong { display: block; font-size: 1rem; color: #fff }
  img { display: block; width: 100%; height: auto; border-radius: 12px; outline: 1px solid #36405a }
  @media (max-width: 1050px) { .grid:not(.phones) { grid-template-columns: 1fr } }
</style>
</head>
<body>
<main>
<header>
  <small>AeroBeat · Settings / Design review</small>
  <h1>Icon &amp; Avatar</h1>
  <p>Static mockups for approval. Both VR views are projections, not headset captures.</p>
</header>
<section>
  <h2><span>01</span>Choose a profile icon</h2>
  <aside><small>Design note · Selection</small>
    <p>Tap an available icon to apply it immediately. The selection marker moves to the new choice without refreshing the other panels. There’s no Save step.</p>
  </aside>
  <div class="grid">
    ${figure('desktop-free.png', 'Desktop · Free', 'The initial choice in the Free collection.')}
    ${figure('desktop-next.png', 'Desktop · Second Free choice', 'Compare the selection marker and the surrounding panels after one tap.')}
    ${figure('desktop-premium.png', 'Desktop · Premium', 'A Premium athlete can select the Husky.')}
    ${figure('vr.png', 'Projected VR · Icon', 'Icon categories and choices in the projected menu.')}
  </div>
</section>
<section>
  <h2><span>02</span>Browse icons on a phone</h2>
  <div class="grid phones">
    ${figure('phone360.png', '360 × 780 · Free', 'Available icons on the narrower screen.')}
    ${figure('phone390.png', '390 × 844 · Premium', 'Premium choices are available on this account.')}
    ${figure('categories.png', '360 × 780 · Categories', 'The scrollable list for switching collections.')}
  </div>
</section>
<section>
  <h2><span>03</span>Preview your avatar</h2>
  <aside><small>Design note · Avatar</small>
    <p>Icon moves to its own page. Avatar keeps Style A/B, Your Avatar and the profile. Switching styles changes the model and selection only. No color controls or Save.</p>
    <p>In the proposed interaction, drag the 3D model to rotate it. Choose Flow or Boxing to loop that stance in the preview. These stills show the layout only.</p>
  </aside>
  <div class="grid">
    ${figure('avatar-desktop.png', 'Desktop · Avatar', 'Style choices alongside the 3D preview.')}
    ${figure('avatar-vr.png', 'Projected VR · Avatar', 'Style and stance controls in the projected menu.')}
  </div>
  <div class="grid phones">
    ${figure('avatar360.png', '360 × 780 · Avatar', 'Style and preview controls at the narrow phone width.')}
    ${figure('avatar390.png', '390 × 844 · Avatar', 'The same controls with more room for the preview.')}
  </div>
</section>
</main>
</body>
</html>`;

writeFileSync(new URL('index.html', import.meta.url), html);
