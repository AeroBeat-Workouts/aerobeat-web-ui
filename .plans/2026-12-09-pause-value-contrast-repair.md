# Restore Pause audio value contrast — jkb

## Observed failure

813 reported nearly invisible Music/Sound Effects values after actual shared Pause adoption. Root personally viewed workout-probe2/shots/186-home-v2-pause-flat.jpg (1600x1000) and186-home-v2-pause-vr.jpg (1280x800). Values8/6 use dark ink against the dark audio rows, unlike adjacent light labels and controls. This is an observed normal-use readability defect, not a hypothetical design addition.

## Expected behavior and execution path

Pause's supplied audio values must use the existing light text token on the dark row. pause.js149–152 allocates a value plate and calls fitText with size/alignment/width but no color. The native T default at kit.js31 is C.ink, appropriate for light buttons but wrong here. fitText preserves that default. The host supplies the correct literal values; the painter chooses the wrong implicit color.

## Cause and alternatives

Confirmed omission: the value's local draw options lack palette.text. The screenshots and call site agree. Missing host data is contradicted by visible8/6 and snapshot.channels[i].value. Native opacity, lighting and font-size problems would not explain why only the numbers are dark; no global shader, text default, size or material change is warranted.

## Previous attempts and unknowns

No source fix has been attempted for jkb. Existing source checks did not assert this value's actual painted color.813 reports the other workout behaviour probes largely passing, with its separate390 probe-scrolling failure; do not label that remaining test failure a producer defect or overall acceptance PASS. Corrected actual capture, token parity/diff metric/residual, installed and physical results remain pending.

## Minimal reproduction and proposed verification

Open an adopted Pause with known supplied audio values. Inspect either value canvas in flat/VR; before repair its value glyph uses the dark default while its row label uses palette.text. The SAME existing native Pause fixture should inspect uploaded value text paint color across its existing profiles, without changing values, actions, dimensions, guards or retention assertions. Parent builds the genuine affected public entries after the change;813 retakes only the affected actual pause state on the published pin. No new runner or matrix.

## Smallest corrective action

Add color:palette.text only to the value fitText options. Preserve null suppression, literal values, font/size, whole targets, geometry, retained identity, callbacks, audio service ownership and the global T default. No new API or helper.

Problem: supplied Pause audio values are nearly invisible.
Observed symptom: dark8/6 on dark rows in actual186flat/VR.
Root cause: missing local color option falls back to C.ink.
Evidence: root viewed both actual captures; pause149–152; native T31.
Failed approaches: none; prior checks missed the local color.
Corrective action: explicit existing palette.text token on the value only.
Verification test: same native uploaded-value-color assertion, genuine public build, actual813 affected retake.
Related files: pause.js, existing Pause fixture; readonly actual captures.
Remaining uncertainty: actual corrected host/fidelity/installed/human/physical results.
