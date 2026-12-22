# Settings › Icon — natural category regroup (proposal)

Status: **proposal only, awaiting Derrick's choice.** The live picker is unchanged.
Bead: `aerobeat-web-assembly-czdn4`. Lead: pico/session-e30cd9c9-7e93-43c5-af2a-7ace02e6a3b2, reporting to AeroBeat Coordinator pico/session-bb753827-0df8-4e8c-ab91-f9a08e21b1d1.

Derrick, 2:30 PM ET Dec 22: "For the Settings > Icon, I noticed we have a number of similar categories (multiple animal categories), lets have a task lead suggest a redesign of the categories to make the split more natural (cats, dogs, birds, fish, etc) instead of animals generically."

## What exists today

The categories come from `src/menu-kit/icons-r3/categories.js`. This branch is `origin/main` efdc030 and has the same catalogue as Latest UI a2555a4. The Game host appends Classics, Nature and Achievements. The picker hides those three from browsing (Bead `aerobeat-web-assembly-pmkxy`) but still draws them for old saved choices.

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

## Proposed: 30 categories

Each icon keeps its own tier: a Free icon stays Free and a Premium icon stays Premium. Every category fits the existing grid of up to 6 Free and 6 Premium tiles, so the picker layout does not change.

| Proposed | Icons | Free / Premium | Comes from |
|---|---|---|---|
| Tide | 6 | 3 / 3 | unchanged |
| Orbit | 6 | 3 / 3 | unchanged |
| **Athletes** | 12 | 6 / 6 | Style A + Style B |
| Flow & Boxing | 6 | 3 / 3 | unchanged |
| **Cats** | 7 | 5 / 2 | kitten (Miso), Siamese, Scottish Fold, Maine Coon, Bombay, Persian, Bengal |
| **Dogs** | 7 | 3 / 4 | dog (Biscuit), Beagle, Husky, Poodle, Labrador, Dalmatian, Papillon |
| **Wild Animals** | 5 | 3 / 2 | bunny, fox, panda (Animal Friends); tiger (Animals); tree frog (Animal Friends) |
| **Birds & Water Animals** | 5 | 1 / 4 | cockatiel, axolotl, orca (Animals); penguin, otter (Animal Friends) |
| Team & Ball Sports | 6 | 3 / 3 | unchanged |
| **Wins & Milestones** | 12 | 6 / 6 | Race Flags + Milestones |
| **Music & Stage** | 11 | 6 / 5 | Music Genres + Entertainment (all except Turbo Pad) |
| Retro Arcade | 7 | 3 / 4 | Retro Arcade + Turbo Pad (a neon arcade pad) |
| Moods, Food, Aqua / Aero, Weather, Space | 6 each | 3 / 3 | unchanged |
| **New Year** | 12 | 6 / 6 | New Year's Eve + New Year's Day |
| MLK Day, Valentine's Day, Presidents' Day, St. Patrick's Day, Easter, Memorial Day, Independence Day, Labor Day, Halloween, Veterans Day, Thanksgiving | 6 each | 3 / 3 | unchanged |
| **Christmas & Winter** | 12 | 6 / 6 | Christmas + Winter Holiday |

The complete per-icon mapping is in `2026-12-22-icon-category-regroup.mapping.json`, which gives each icon ID's tier and its from/to category. The generator `.review/icon-categories-czdn4/map.mjs` (input: `collections.json` beside it, dumped from `art.js`) checked the mapping: 210 icons, none lost, none duplicated, and every category has at most 6 icons per tier.

## Size notes and how they are handled

- **No fish, and only two birds** (cockatiel and penguin). Separate Birds and Fish rows would hold 2 and 0 icons. Instead the two birds join the orca, axolotl and otter in one **Birds & Water Animals** row. The chick (Easter), turkey (Thanksgiving) and crane (New Year's Day) stay in their holiday rows. Real Birds and Fish rows would need new art; see the follow-up below.
- **Small rows:** Wild Animals (5) and Birds & Water Animals (5) have one empty tile. Birds & Water Animals has only 1 Free icon, because 4 of its 5 icons were Premium in their old sets. We accept this rather than change any tier.
- **Uneven tiers:** Cats is 5 Free / 2 Premium and Dogs is 3 Free / 4 Premium. Both come straight from the existing tiers.
- **Full rows:** Athletes, Wins & Milestones, New Year, and Christmas & Winter are exactly 12 (6 + 6), which is the grid maximum. Music & Stage has 11.
- **Kept on purpose:** the 11 single-day holiday categories stay separate. Each one is a clear theme, and merging them would give oversized rows.

## Data and ID impact

None for saved choices. Icon IDs stay `<set>-<name>`, for example `breeds-siamese`. `profileIcon()` looks up saved IDs by ID and tier, never by category label. Account `prefs.profileIconId`, Friends and leaderboard projections, and guest local saves all keep working. The implementation would add a display-only grouping in `categories.js` and leave `collections` and the IDs as they are.

Two code dependencies:

- `scripts/validate-menu-kit-api.js` (about lines 4407–4411) asserts exactly 35 categories with 3 Free + 3 Premium each. The implementation must update it to the new 30-category shape and keep the 210-unique-ID check.
- The Game host (`aerobeat-web-assembly` `src/integration/settings-v2.js`) does not reference any category label it would lose.

And one rule to keep: the picker hides `Classics`, `Nature` and `Achievements` by label. The new labels must not reuse those three names.

## Optional visible change (needs Derrick's yes; described only)

Section headers in the category list ("Animals", "Holidays", "Themes") would group the long list of 30 rows. This adds a new visible element, so it is not part of the default proposal.

## Recommendation

Approve the 30-category set as written. It replaces the four overlapping animal rows with Cats, Dogs, Wild Animals, and Birds & Water Animals, and merges four other near-duplicate pairs. It changes nothing for saved icons or entitlement, and it fits the current grid. Possible follow-up: if Derrick wants real Birds and Fish rows, commission a few bird and fish icons first.

## Review

An independent reviewer checked the mapping against the source (all 210 IDs once, tiers correct), the species against the drawing comments, the counts, and `profileIcon()`. Fixed from its feedback: the penguin is a bird, the row was renamed from "Sea Life" (the axolotl is freshwater), and the test-assertion dependency was added.

## Preview

The static mock at `.review/icon-categories-czdn4/index.html` uses the real icon artwork. It switches between the Proposed and Current views and shows each icon's old or new category. It is not the live picker. A Node check painted all 210 icons without errors. Browser screenshots were not taken.
