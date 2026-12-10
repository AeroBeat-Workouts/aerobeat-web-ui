# Preview and Between: fid1210 candidate evidence

**Verdict: INVALID for design fidelity.** This is a review packet, not an accepted reference set or a game release. No runtime code changed.

## What was observed

813 supplied one approved live export from Spark D. Its capture build is **fid1210 / consumer tree91161a58 / index-C4bEzVYX.js / SDKd06489f4**. Capture-relevant files match consumer6c02f521; this does **not** relabel its older archived screenshots. Most archived screenshots were captured on SDK19da; only archived291 was d064. Later consumer51cfb8a05f76343ab231118e7feb6f5c95a124bf changes tests only.

Root validated36 original PNG/evidence-JSON pairs,36 context records,36 text-run CSVs containing1460 rows, and95 supplied masked diff artifacts without pair errors. Root independently reproduced the175 Preview VR repeat metric: **0.036%** changed static-UI pixels, max-channel delta≥25. This checks the supplied metric, not a design verdict. Root viewed the new280VR and291VR original PNGs.

Chromium151.0.7922.34 is headless with SwiftShader. Every recorded DPR is1. The VR browser user-agent is an IWER override, not a physical Quest observation. Per-image viewports, profile, font faces, font probes and canvas font strings are retained in the accompanying context and evidence files. Aqua Sans400/700 loaded and measured differently from the fallback probe on those loads.291VR has its controllers parked away from the hint.

## Important distinction: rule checks are not design parity

All1460 text runs pass the supplied checks: Aqua Sans family, membership in the live palette, and size at least the live profile minimum. These CSVs preserve actual observations, but they compare the app with its own live tokens. They do **not** provide the required mapped design-value versus app-value table. Palette membership does not prove the right semantic colour; a minimum-size check does not prove the intended text role. Independent approved expectations and applicable structural/tier review remain open. No table or percentage here is a fidelity pass.

## Artifacts

- `context-live.json`: all36 measured capture contexts.
- `tokens-summary.json` and `tokens/*.csv`: supplied live rule results, not independent design parity.
- `evidence/*.json`: same-load observations supplied by the capture owner.
- `masked-pairs.csv`, `masked-pairs.json`, `masked-table.md`:95 supplied comparisons and their true reference/candidate labels.
- `masks/*.png` and `masked-diffs/*.png`: supplied masks and diff images.
- `header-291/diagnostic.md`: correction of the reported truncation concern using existing data only.

Git normalizes the copied CSV line endings to LF; source CSV records and their contents are unchanged. The first publication attempt stopped at the whitespace check because the supplied CSVs used CRLF. The packet-local `.gitattributes` corrects that formatting issue without changing the capture or rule results.

Original full PNGs are retained outside this Git repository, not committed or converted. Their exact root is:
`/home/derrick/.dsh/projects/aerobeat/.review/fidelity-20261210/live/out/shots/`
Each context record names its PNG. Repeat originals are in the adjacent `live/out/repeat/` directory. The complete owner report, residuals, earlier references and side-by-sides remain at:
`/home/derrick/.dsh/projects/aerobeat/.review/fidelity-20261210/index.md`
Earlier side-by-sides use the archived candidate, not these new live PNGs. Old reference originals are JPEGs; do not represent them as original lossless PNG captures. A complete applicable fidelity artifact set still needs the chosen current reference, independent mapped expectations and a matching current composite.

## Residuals and disposition

- **Stale design reference:** pre-18:49 Preview and pre-fit BetweenVR anchors remain stale. fid1210 is a candidate replacement only; no old reference is removed.258/261/265 still have no published prior reference;291 has no prior reference.
- **Capture issue:**9 of16 VR UI-only mask renders were blank. They are not screenshots of a blank product page. Declared fallbacks use the175VR UI mask for Preview and a card bounding box for Between; the latter includes some water edge pixels. Full scene PNGs remain available. Metrics are advisory and do not silently accept the failed mask renders.
- **Capture issue:** the Between fixture retains a running song index and changes songs/stats between loads. Its repeat drift is recorded, not waived. Pin the fixture before adopting a repeatable Between golden; no extra run was requested.
- **Known open finding:** all12 PreviewVR captures retain the9xo header/bookmark part-union overlap3.6×32. This is not proof of a glyph crossing; it remains unwaived.
- **Readability,25.6:**291's full position string is drawn once by the shared presenter, without ellipsis. The owner's PNG measurement puts the right ink14px inside the card, consistent with the source's45-design-pixel panel inset. This corrects the truncation hypothesis; it does not accept readability. The32px secondary role produces roughly5px lowercase ink in the1280×800 mirror. Nominal palette contrast is5.75:1, not a measurement of effective antialiased glyph contrast or physical headset legibility. Hint/stat readability remains open too.

Reference/tier disposition and the existing434/Derrick human gate remain open. Physical Quest review stays after014P0. Installed/game integration and release authority are unchanged. Native acceptance remains the authoritative live matrix; this report is not a duplicate matrix.
