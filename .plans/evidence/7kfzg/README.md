# Theme locks (7kfzg / rm17m) local captures

Real local integration build (assembly 1c969086f plus a scratch host patch that forwards
`lock`/`proLocked`/`viewAchievement` and injects synthetic lock states), UI **3abdfac**.
Offline, synthetic data, no accounts. Phone 412x915 touch, desktop 1600x1000 mouse,
VR = IWER emulated Quest (left eye; `-stereo` = both eyes). Source-only/local-built, not installed.

States: earned, achievement-locked, achievement-locked-tap (row tap: notice, no apply),
achievement-pro (padlock left of crown), pro-only, date-notice (+ -viewed after View
achievement), guest-notice (+ -viewed), desktop hover tooltip.

Known: on 3abdfac the VR notice sat right of the Theme list and covered the preview.
Fixed in ad17e43 (notice placed on the list panel); ad17e43 VR captures are still pending
(builds frozen on Pico).
