/* Candidate studies, not adopted branding. CSS aliases map to unchanged local fonts.
   Optional skew is a visible CSS skewX in degrees, NOT a native italic face.
   Apply font-synthesis: none on samples; label slant and any transform explicitly. */
window.AEROBEAT_FONT_STUDIES = [
  {
    "role": "wordmark", "label": "AEROBEAT", "sample": "AEROBEAT",
    "candidates": [
      {"id":"wordmark-michroma","name":"Michroma Regular + simulated slant","family":"AB Michroma","style":"normal","weight":400,"skew":-12,"slant":"Upright native face; explicitly simulated CSS skewX(-12deg), not native italic.","license":"SIL OFL 1.1","licensePath":"fonts/michroma/OFL.txt","source":"https://github.com/google/fonts/tree/main/ofl/michroma","rationale":"Closest wide, low, squared-futuristic skeleton; simulated lean approaches the reference. Native A retains a crossbar."},
      {"id":"wordmark-audiowide","name":"Audiowide Regular + simulated slant","family":"AB Audiowide","style":"normal","weight":400,"skew":-12,"slant":"Upright native face; explicitly simulated CSS skewX(-12deg), not native italic.","license":"SIL OFL 1.1","licensePath":"fonts/audiowide/OFL.txt","source":"https://github.com/google/fonts/tree/main/ofl/audiowide","rationale":"Wide rounded-square bowls and connected sci-fi character; heavier and more stylized than the reference."},
      {"id":"wordmark-exo2","name":"Exo 2 SemiBold Italic","family":"AB Exo 2","style":"italic","weight":600,"slant":"Native italic outlines, variable weight set to 600; no simulated slant.","license":"SIL OFL 1.1","licensePath":"fonts/exo2/OFL.txt","source":"https://github.com/google/fonts/tree/main/ofl/exo2","rationale":"Balanced technical geometry and authentic forward motion; narrower and less extended than the reference."},
      {"id":"wordmark-racing","name":"Racing Sans One Regular","family":"AB Racing Sans One","style":"normal","weight":400,"slant":"Native forward-slanted drawing in the Regular face; upstream style is normal, not a separate italic. No CSS skew.","license":"SIL OFL 1.1","licensePath":"fonts/racingsansone/OFL.txt","source":"https://github.com/google/fonts/tree/main/ofl/racingsansone","rationale":"Strong athletic speed and broad caps; substantially heavier, softer and less technical than the reference."}
    ]
  },
  {
    "role": "flow", "label": "FLOW", "sample": "FLOW",
    "candidates": [
      {"id":"flow-exo2","name":"Exo 2 SemiBold Italic","family":"AB Exo 2","style":"italic","weight":600,"slant":"Native italic outlines, variable weight set to 600; no simulated slant.","license":"SIL OFL 1.1","licensePath":"fonts/exo2/OFL.txt","source":"https://github.com/google/fonts/tree/main/ofl/exo2","rationale":"Closest overall technical italic rhythm; added tracking supplies the open FLOW spacing without modifying glyphs."},
      {"id":"flow-chakra","name":"Chakra Petch SemiBold Italic","family":"AB Chakra Petch","style":"italic","weight":600,"slant":"Native italic face; no simulated slant.","license":"SIL OFL 1.1","licensePath":"fonts/chakrapetch/OFL.txt","source":"https://github.com/google/fonts/tree/main/ofl/chakrapetch","rationale":"Angular, squared O and technical terminals echo the reference; more clipped and narrower in detail."},
      {"id":"flow-barlow","name":"Barlow SemiBold Italic","family":"AB Barlow","style":"italic","weight":600,"slant":"Native italic face; no simulated slant.","license":"SIL OFL 1.1","licensePath":"fonts/barlow/OFL.txt","source":"https://github.com/google/fonts/tree/main/ofl/barlow","rationale":"Clean athletic italic with open counters; rounder and less futuristic, useful as the restrained comparison."},
      {"id":"flow-michroma","name":"Michroma Regular + simulated slant","family":"AB Michroma","style":"normal","weight":400,"skew":-12,"slant":"Upright native face; explicitly simulated CSS skewX(-12deg), not native italic.","license":"SIL OFL 1.1","licensePath":"fonts/michroma/OFL.txt","source":"https://github.com/google/fonts/tree/main/ofl/michroma","rationale":"Wide squared O and extended caps approach the reference FLOW proportions; explicit simulated slant, not native italic."}
    ]
  },
  {
    "role": "subtitle", "label": "LIGHTSABER / TURNAROUND", "sample": "LIGHTSABER / TURNAROUND",
    "candidates": [
      {"id":"subtitle-barlow","name":"Barlow Light","family":"AB Barlow","style":"normal","weight":300,"slant":"Native upright Light face; no simulated slant.","license":"SIL OFL 1.1","licensePath":"fonts/barlow/OFL.txt","source":"https://github.com/google/fonts/tree/main/ofl/barlow","rationale":"Closest clean, restrained upright subtitle texture; use tracking to approximate the airy caps."},
      {"id":"subtitle-exo2","name":"Exo 2 Light","family":"AB Exo 2","style":"normal","weight":300,"slant":"Native upright variable face at weight 300; no simulated slant.","license":"SIL OFL 1.1","licensePath":"fonts/exo2/OFL.txt","source":"https://github.com/google/fonts/tree/main/ofl/exo2","rationale":"Subtle squared technical forms tie the subtitle to FLOW without making it an italic wordmark."},
      {"id":"subtitle-rajdhani","name":"Rajdhani Light","family":"AB Rajdhani","style":"normal","weight":300,"slant":"Native upright Light face; no simulated slant.","license":"SIL OFL 1.1","licensePath":"fonts/rajdhani/OFL.txt","source":"https://github.com/google/fonts/tree/main/ofl/rajdhani","rationale":"Light squared caps suggest equipment labels; more condensed than the reference and needs generous tracking."},
      {"id":"subtitle-chakra","name":"Chakra Petch Light","family":"AB Chakra Petch","style":"normal","weight":300,"slant":"Native upright Light face; no simulated slant.","license":"SIL OFL 1.1","licensePath":"fonts/chakrapetch/OFL.txt","source":"https://github.com/google/fonts/tree/main/ofl/chakrapetch","rationale":"Angular technical alternative with a light stroke; more visibly futuristic than the source's neutral subtitle."}
    ]
  }
];
