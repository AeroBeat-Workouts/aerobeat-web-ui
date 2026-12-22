# Settings › Icon — natural category regroup (proposal)

Status: **proposal only, revision 2 — awaiting Derrick's approval of the art and tiers.** The live picker is unchanged.
Bead: `aerobeat-web-assembly-czdn4`. Lead: pico/session-e30cd9c9-7e93-43c5-af2a-7ace02e6a3b2, reporting to AeroBeat Coordinator pico/session-bb753827-0df8-4e8c-ab91-f9a08e21b1d1.

Derrick, 2:30 PM ET Dec 22: "For the Settings > Icon, I noticed we have a number of similar categories (multiple animal categories), lets have a task lead suggest a redesign of the categories to make the split more natural (cats, dogs, birds, fish, etc) instead of animals generically."

Derrick, 3:32 PM ET Dec 22: "For icons let's add new art for birds and marine as separate categories, I would like to have a peacock 🦚 eagle 🦅 and a shark 🦈 and dolphin 🐬, and whatever else your lead thinks makes for a popular animal choices"

## What exists today

The categories come from `src/menu-kit/icons-r3/categories.js`. This proposal is based on `origin/main` efdc030 and has the same catalogue as Latest UI a2555a4. The Game host appends Classics, Nature and Achievements. The picker hides those three from browsing (Bead `aerobeat-web-assembly-pmkxy`) but still draws them for old saved choices.

There are 35 browsable categories, each with 6 icons (3 Free + 3 Premium), for 210 icons in total. The first three icons in each set are Free.

Animals are spread across four overlapping categories:

| Current category | What is actually in it |
|---|---|
| Animals | kitten, dog, cockatiel, axolotl, tiger, orca |
| Cats & Dogs | Siamese, Beagle, Scottish Fold, Husky, Maine Coon, Poodle |
| More Cats & Dogs | Bombay, Labrador, Persian, Dalmatian, Bengal, Papillon |
| Animal Friends | bunny, fox, panda, penguin, otter, tree frog |

Other overlaps: Race Flags and Milestones (both trophy/finish art), Entertainment and Music Genres (Entertainment is mostly music and stage gear), New Year's Eve and New Year's Day, and Christmas and Winter Holiday.

All 35 current categories, with icon counts: Tide 6, Orbit 6, Style A 6, Style B 6, Flow & Boxing 6, Animals 6, Cats & Dogs 6, Animal Friends 6, Entertainment 6, Food 6, Race Flags 6, Winter Holiday 6, New Year's Eve 6, Aqua / Aero 6, More Cats & Dogs 6, New Year's Day 6, MLK Day 6, Valentine's Day 6, Presidents' Day 6, St. Patrick's Day 6, Easter 6, Memorial Day 6, Independence Day 6, Labor Day 6, Halloween 6, Veterans Day 6, Thanksgiving 6, Christmas 6, Music Genres 6, Moods 6, Team & Ball Sports 6, Space 6, Retro Arcade 6, Weather 6, Milestones 6.

## Proposed: 31 categories

Each existing icon keeps its own tier: a Free icon stays Free and a Premium icon stays Premium. Nine new icons are added for Birds and Marine (see below). Every category fits the existing grid of up to 6 Free and 6 Premium tiles, so the picker layout does not change.

| Proposed | Icons | Free / Premium | Comes from |
|---|---|---|---|
| Tide | 6 | 3 / 3 | unchanged |
| Orbit | 6 | 3 / 3 | unchanged |
| **Athletes** | 12 | 6 / 6 | Style A + Style B |
| Flow & Boxing | 6 | 3 / 3 | unchanged |
| **Cats** | 7 | 5 / 2 | kitten (Miso), Siamese, Scottish Fold, Maine Coon, Bombay, Persian, Bengal |
| **Dogs** | 7 | 3 / 4 | dog (Biscuit), Beagle, Husky, Poodle, Labrador, Dalmatian, Papillon |
| **Wild Animals** | 7 | 3 / 4 | bunny, fox, panda, tree frog, otter (Animal Friends); tiger, axolotl (Animals) |
| **Birds** | 6 | 3 / 3 | cockatiel (Animals), penguin (Animal Friends) + 4 new: owl, hummingbird, peacock, eagle |
| **Marine** | 6 | 3 / 3 | orca (Animals) + 5 new: sea turtle, clownfish, octopus, shark, dolphin |
| Team & Ball Sports | 6 | 3 / 3 | unchanged |
| **Wins & Milestones** | 12 | 6 / 6 | Race Flags + Milestones |
| **Music & Stage** | 11 | 6 / 5 | Music Genres + Entertainment (all except Turbo Pad) |
| Retro Arcade | 7 | 3 / 4 | Retro Arcade + Turbo Pad (a neon arcade pad) |
| Moods, Food, Aqua / Aero, Weather, Space | 6 each | 3 / 3 | unchanged |
| **New Year** | 12 | 6 / 6 | New Year's Eve + New Year's Day |
| MLK Day, Valentine's Day, Presidents' Day, St. Patrick's Day, Easter, Memorial Day, Independence Day, Labor Day, Halloween, Veterans Day, Thanksgiving | 6 each | 3 / 3 | unchanged |
| **Christmas & Winter** | 12 | 6 / 6 | Christmas + Winter Holiday |

## New icons (art not made yet)

| Category | Tier | New icon | Name (ID) | Note |
|---|---|---|---|---|
| Birds | Free | Owl | Hoot (`birds-hoot`) | |
| Birds | Free | Hummingbird | Zip (`birds-zip`) | |
| Birds | Premium | Peacock | Plume (`birds-plume`) | Derrick's pick |
| Birds | Premium | Eagle | Summit (`birds-summit`) | Derrick's pick |
| Marine | Free | Sea turtle | Shelly (`marine-shelly`) | |
| Marine | Free | Clownfish | Reef (`marine-reef`) | |
| Marine | Free | Octopus | Inky (`marine-inky`) | |
| Marine | Premium | Shark | Fin (`marine-fin`) | Derrick's pick |
| Marine | Premium | Dolphin | Splash (`marine-splash`) | Derrick's pick |

With the existing icons, the rows are:

- **Birds:** Free = cockatiel (Chirp), owl, hummingbird. Premium = penguin (Flurry), peacock, eagle.
- **Marine:** Free = sea turtle, clownfish, octopus. Premium = orca (Sonar), shark, dolphin.

Why these picks: owl and hummingbird are popular, easy-to-read silhouettes at small sizes. Parrot is left out because the cockatiel already covers it. Whale is left out because the orca already covers it, and a seventh Marine icon would not fit 3 + 3. The four requested animals are Premium because they are the showpieces; this is a pricing choice for Derrick and can be flipped.

Where the five existing animals go: cockatiel → Birds, penguin → Birds, orca → Marine, otter → Wild Animals, axolotl → Wild Animals. The otter and axolotl live in or near fresh water, so they fit Wild Animals better than ocean-focused Marine.

Names are short, unique, and not used by any existing set. The new set keys `birds` and `marine` are also unused.

## How the existing art was made, and how to match it

The icons-r3 art is hand-written Canvas 2D code, not generated images. It came from five concept rounds on Dec 14, with plans `.plans/2026-12-14-icon-concepts.md` and then `2026-12-14-icons-r2.md` through `-r5.md` on branch `icons/concepts-r5`. Coder subagents each drew one or two set modules as vector paths. The Lead drew a few sets itself and integrated them all, and Derrick approved them on review pages.

Each set is one file, for example `src/menu-kit/icons-r3/friends.js`. It exports `names` (the icon names in order) and `paint(g, i)`, which draws icon `i` centred at (0, 0). The fixed style rules from those plans:

- a full gradient background clipped to a radius-40 circle;
- bold, original shapes with gradient colour;
- readable at 50 px;
- no emoji fonts, brands, or copyrighted characters.

The animal faces in `friends.js` (bunny, fox, panda, penguin) are the closest style match for the new animals: dark ink outlines (`#211a40`), cream and pink accents, and gradient fills.

The existing tool is `concepts/icons/build-panel.mjs`, which exists only on branch `icons/concepts-r5`. It bundles `concepts/icons/*.js` through `concepts/icons/art.js` into an offline picker page (`concepts/icons/panel.html`) for review in a browser. It does not run on main, which has no `concepts/` folder. No image generator or paid tool is involved.

Plan for the new art:

1. Make a new art branch from `icons/concepts-r5`. Two coder subagents work there: one writes `concepts/icons/birds.js` (4 icons) and the other writes `concepts/icons/marine.js` (5 icons), each with `names` and `paint(g, i)` following `friends.js`. Each runs `node --check` and an import check.
2. The Lead registers them in `concepts/icons/art.js` and rebuilds the review page with `node concepts/icons/build-panel.mjs`.
3. Capture every new icon in a browser on Spark D (CPU only), at 50 px and full size, next to the friends.js animals. A fresh reviewer checks the style match.
4. Derrick approves the art. Then one implementation pass copies the approved modules into `src/menu-kit/icons-r3/` and ships them together with the regroup. The copy is safe because `friends.js`, `animals.js` and `art.js` are byte-identical in the two places today.

One implementation detail: today `categories.js` treats the first three icons of each set as Free. These two new sets have 4 and 5 icons, and the regroup mixes sets, so the implementation needs an explicit Free/Premium grouping list. That list is exactly the mapping file.

The complete per-icon mapping is in `2026-12-22-icon-category-regroup.mapping.json`, which gives each icon ID's tier and its from/to category. The generator `.review/icon-categories-czdn4/map.mjs` (input: `collections.json` beside it, dumped from `art.js`) checked the mapping: 219 icons (210 existing + 9 new), none lost, none duplicated, and every category has at most 6 icons per tier. New icons are marked `isNew: true`, with their species and a placeholder emoji, which is used only in the preview.

## Size notes and how they are handled

- **Birds and Marine are now full 3 + 3 rows** thanks to the new art. The chick (Easter), turkey (Thanksgiving) and crane (New Year's Day) stay in their holiday rows.
- **Wild Animals** grows to 7 (3 Free / 4 Premium).
- **Uneven tiers:** Cats is 5 Free / 2 Premium and Dogs is 3 Free / 4 Premium. Both come straight from the existing tiers.
- **Full rows:** Athletes, Wins & Milestones, New Year, and Christmas & Winter are exactly 12 (6 + 6), which is the grid maximum. Music & Stage has 11.
- **Kept on purpose:** the 11 single-day holiday categories stay separate. Each one is a clear theme, and merging them would give oversized rows.

## Data and ID impact

None for saved choices. Icon IDs stay `<set>-<name>`, for example `breeds-siamese`. `profileIcon()` looks up saved IDs by ID and tier, never by category label. Account `prefs.profileIconId`, Friends and leaderboard projections, and guest local saves all keep working. The implementation would add a display-only grouping in `categories.js` and leave `collections` and the IDs as they are.

Two code dependencies:

- `scripts/validate-menu-kit-api.js` (about lines 4407–4413) asserts exactly 35 categories with 3 Free + 3 Premium each. The implementation must update it to the new 31-category shape and expect 219 unique IDs.
- The Game host (`aerobeat-web-assembly` `src/integration/settings-v2.js`) does not reference any category label it would lose.

And one rule to keep: the picker hides `Classics`, `Nature` and `Achievements` by label. The new labels must not reuse those three names.

## Optional visible change (needs Derrick's yes; described only)

Section headers in the category list ("Animals", "Holidays", "Themes") would group the long list of 31 rows. This adds a new visible element, so it is not part of the default proposal.

## Recommendation

Approve the 31-category set and the nine new icons. The four overlapping animal rows become Cats, Dogs, Wild Animals, Birds and Marine, and four other near-duplicate pairs merge. Saved icons and entitlement are unaffected, and every row fits the current grid. Then commission the art as described above. Derrick also needs to decide whether the four requested animals should be Premium (as proposed) or Free.

## Review

Revision 1 (30 categories) was reviewed independently: all 210 IDs placed once, tiers correct, species checked against the drawing comments, counts checked, and `profileIcon()` checked.

Revision 2 splits the old Birds & Water Animals row into Birds and Marine and adds 9 placeholder IDs. A fresh reviewer recomputed the mapping from the source: 219 IDs, none duplicated, every existing tier unchanged, and the 28 non-animal categories identical to revision 1. It confirmed that the preview embeds the same mapping. Its wording fixes to the art-workflow section are applied. The new art itself still needs its own review once it is drawn.

## Preview

The static mock at `.review/icon-categories-czdn4/index.html` uses the real icon artwork. It switches between the Proposed and Current views and shows each icon's old or new category. It is not the live picker. New icons appear as dashed placeholder tiles marked NEW ART, with their species named. A Node check rendered all 31 proposed and 35 current rows and painted all 219 tiles (9 placeholders) without errors. Browser screenshots were not taken.
