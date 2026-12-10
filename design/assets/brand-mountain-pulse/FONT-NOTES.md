# Local font studies — candidates only

The reference is the top-left typography in Derrick's lightsaber turnaround render, inspected directly on December 9, 2026. It shows a wide, forward-leaning AEROBEAT wordmark, cyan tracked italic FLOW, and lighter upright tracked LIGHTSABER / TURNAROUND captions. These are closest practical open-font approximations, not identification of the original lettering or a brand choice.

## Four candidates per role

| Role | Candidates | Main comparison |
| --- | --- | --- |
| AEROBEAT | Michroma Regular with explicit -12° CSS skew; Audiowide Regular with explicit -12° CSS skew; Exo 2 SemiBold Italic; Racing Sans One Regular | Michroma approaches the wide squared skeleton; Audiowide is more rounded sci-fi; Exo 2 supplies native italic; Racing supplies stronger athletic weight. |
| FLOW | Exo 2 SemiBold Italic; Chakra Petch SemiBold Italic; Barlow SemiBold Italic; Michroma Regular with explicit -12° CSS skew | Technical italic, angular italic, clean athletic italic and wider squared reference proportions, respectively. Parent's rendered comparison replaced the heavier Racing FLOW option with already-bundled Michroma; Racing remains a wordmark candidate. |
| LIGHTSABER / TURNAROUND | Barlow Light; Exo 2 Light; Rajdhani Light; Chakra Petch Light | Neutral airy caps, subtle technical caps, condensed equipment lettering and more angular caps, respectively. |

None reproduces the reference's custom barless A or cyan arc/swoosh. Those are custom graphics, absent from most unmodified fonts; no glyphs were edited and no barless-A substitution is being passed off as native lettering. The source's exact spacing, width and optical corrections also remain custom. Tracking and cyan color belong to the parent comparison board, not the font files. No palette is adopted here.

## Native versus simulated slant

Exo 2, Chakra Petch and Barlow italic samples use real italic font binaries. Michroma and Audiowide have only upright faces here: their wordmark records expose `style: normal` and `skew: -12` for an explicitly labeled CSS `skewX(-12deg)`, never browser-generated italic. Racing Sans One has naturally forward-slanted outlines but its upstream Regular face is correctly declared `style: normal`, weight 400; no transform is required. Subtitle faces are native upright weight 300.

Use `font-synthesis: none` on board samples. Apply each candidate's exact family, style and weight. Apply its optional skew to a separately labeled inline-block sample rather than changing `font-style`. Disable skew when comparing upright native shapes. No horizontal stretching or outline modification is included.

## Actual local assets and attribution

All files were acquired from the official Google Fonts repository. Font binaries and metadata are unchanged. Each family folder contains the complete upstream `OFL.txt`, including its copyright notice, plus `METADATA.pb` for attribution/style context. The actual staged publication check caught upstream license formatting: one trailing space on template line21 in each license, plus CRLF endings in Racing Sans One. Only that whitespace is normalized for this repository; every copyright, grant and condition remains unchanged, checked against the staged originals. No license or font is omitted and no whitespace rule is relaxed. The 10 full TrueType binaries are not subsetted or converted. Exo 2 has separate upright and italic variable fonts covering weights 100–900; the other faces are static.

| Family / folder | Acquired font files | Upstream copyright holder / attribution | Official source |
| --- | --- | --- | --- |
| `fonts/michroma/` | `Michroma-Regular.ttf` | 2011 The Michroma Project Authors; designer Vernon Adams | https://github.com/google/fonts/tree/main/ofl/michroma |
| `fonts/audiowide/` | `Audiowide-Regular.ttf` | 2012 Brian J. Bonislawsky DBA Astigmatic; Reserved Font Name Audiowide | https://github.com/google/fonts/tree/main/ofl/audiowide |
| `fonts/racingsansone/` | `RacingSansOne-Regular.ttf` | 2012 Pablo Impallari and Rodrigo Fuenzalida; Reserved Font Name Racing Sans | https://github.com/google/fonts/tree/main/ofl/racingsansone |
| `fonts/exo2/` | `Exo2[wght].ttf`, `Exo2-Italic[wght].ttf` | 2013 The Exo 2 Project Authors; designer Natanael Gama | https://github.com/google/fonts/tree/main/ofl/exo2 |
| `fonts/chakrapetch/` | `ChakraPetch-Light.ttf`, `ChakraPetch-SemiBoldItalic.ttf` | 2018 The Chakra Petch Project Authors; designer Cadson Demak | https://github.com/google/fonts/tree/main/ofl/chakrapetch |
| `fonts/barlow/` | `Barlow-Light.ttf`, `Barlow-SemiBoldItalic.ttf` | 2017 The Barlow Project Authors; designer Jeremy Tribby | https://github.com/google/fonts/tree/main/ofl/barlow |
| `fonts/rajdhani/` | `Rajdhani-Light.ttf` | 2014 Indian Type Foundry | https://github.com/google/fonts/tree/main/ofl/rajdhani |

Download basis: `https://raw.githubusercontent.com/google/fonts/main/ofl/<folder>/<filename>`; full family metadata and license remain beside the fonts. Discovery included the official [Michroma](https://fonts.google.com/specimen/Michroma), [Audiowide](https://fonts.google.com/specimen/Audiowide) and [Racing Sans One](https://fonts.google.com/specimen/Racing+Sans+One) specimen pages and official repository license information. Sources were checked at acquisition; the bundled files work without a Google Fonts request.

## Commercial use and web embedding basis

All seven actual license texts were read. Each is SIL Open Font License 1.1. Its Permission & Conditions explicitly grants free use, copying, embedding, redistribution and sale of modified or unmodified copies under its conditions. The preamble explicitly permits bundling, embedding and selling with software. Therefore commercial product use and self-hosted web embedding are allowed; there is no personal-use restriction or paid-font dependency here.

Keep each complete copyright notice and OFL license with redistributed fonts. Do not sell the font files by themselves. Fonts remain under OFL, not the repository's code license; the document/artwork made using them does not have to use OFL. Honor Reserved Font Names if making modified font software in future. These files are unmodified; `AB ...` names are CSS-only aliases and do not rename internal font metadata. Copyright holders do not endorse this study. Font permission does not grant AeroBeat trademark rights.

## Board contract and remaining check

Load `fonts.css` and then `font-candidates.js` alongside the board. The latter exposes `window.AEROBEAT_FONT_STUDIES` with exactly four candidates for each role. Font URLs are local relative to the CSS. Candidate `licensePath` values are relative to the board folder. All samples use the bundled local faces; no `local()` override or remote font service is used.

Actual source validation passed: 10 TrueType binaries (1,645,372 bytes total) had valid sfnt headers, bounded table directories, required font tables, expected static weight or variable weight range, and unrestricted embedding flags (`OS/2.fsType = 0`). Seven complete copyright-bearing OFL texts passed grant/completeness checks after being read. All 10 CSS faces resolve to local files; all 12 candidates match an available CSS family/style/weight and existing license path. Each of the three roles has exactly four candidates. `node --check font-candidates.js` and `git diff --check` passed (new assets remain untracked). This is asset integrity, not browser acceptance. Parent must check actual `document.fonts.load` results, no font decode/network errors, correct native/simulated slant labels, offline loading and rendered appearance against the reference. No system installation, product adoption, native suite, browser capture or font-match verdict is claimed by the asset supplier.
