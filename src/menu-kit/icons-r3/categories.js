import { collections, paintAvatarIcon } from './art.js';

// Picker order and tier split are shared by the Game and Demo hosts.
// Each category lists icon IDs (`<set>-<art lowercased>`). IDs and Free/Premium
// tiers never change when an icon moves category, so saved choices still resolve.
const groups = [
  ["Tide",
    ["tide-breakwater", "tide-daybreak", "tide-alpine"],
    ["tide-aurora", "tide-eclipse", "tide-starfall"]],
  ["Orbit",
    ["orbit-pip", "orbit-kick", "orbit-loop"],
    ["orbit-vox", "orbit-glitch", "orbit-tempo"]],
  ["Athletes",
    ["male-ace", "male-sprint", "male-bass", "female-skye", "female-breeze", "female-melody"],
    ["male-afterburn", "male-titan", "male-champion", "female-neon", "female-vega", "female-reign"]],
  ["Flow & Boxing",
    ["workout-slipstream", "workout-jab", "workout-dash"],
    ["workout-prism x", "workout-gold rush", "workout-sky step"]],
  ["Cats",
    ["animals-miso", "breeds-siamese", "breeds-scottish fold", "pets-bombay", "pets-persian"],
    ["breeds-maine coon", "pets-bengal"]],
  ["Dogs",
    ["animals-biscuit", "breeds-beagle", "pets-labrador"],
    ["breeds-husky", "breeds-poodle", "pets-dalmatian", "pets-papillon"]],
  ["Wild Animals",
    ["friends-clover", "friends-russet", "friends-bao"],
    ["animals-saffron", "friends-prince", "friends-scallop", "animals-gummy"]],
  ["Birds",
    ["animals-chirp", "birds-hoot", "birds-zip"],
    ["friends-flurry", "birds-plume", "birds-summit"]],
  ["Marine",
    ["marine-shelly", "marine-reef", "marine-inky"],
    ["animals-sonar", "marine-fin", "marine-splash"]],
  ["Team & Ball Sports",
    ["sports-kickoff", "sports-tipoff", "sports-touchdown"],
    ["sports-fireball", "sports-orbit ace", "sports-royal strike"]],
  ["Wins & Milestones",
    ["flags-checkered", "flags-pennant", "flags-bunting", "milestones-peak flag", "milestones-pulse medal", "milestones-sun cup"],
    ["flags-finish line", "flags-jetstream", "flags-podium", "milestones-winged gem", "milestones-ember torch", "milestones-aurora crown"]],
  ["Music & Stage",
    ["entertainment-rimshot", "entertainment-bassline", "entertainment-strum", "genres-rock", "genres-pop", "genres-hip hop"],
    ["entertainment-premiere", "entertainment-encore", "genres-jazz", "genres-disco", "genres-synthwave"]],
  ["Retro Arcade",
    ["arcade-extra life", "arcade-volt token", "arcade-brick pop"],
    ["arcade-neon racer", "arcade-prize claw", "arcade-night shift", "entertainment-turbo pad"]],
  ["Moods",
    ["moods-giggles", "moods-blue", "moods-cheeky"],
    ["moods-fired up", "moods-smitten", "moods-starstruck"]],
  ["Food",
    ["food-melon pop", "food-avo", "food-berry blend"],
    ["food-orbit glaze", "food-royal pine", "food-aurora swirl"]],
  ["Aqua / Aero",
    ["aqua-fizz", "aqua-zephyr", "aqua-kite"],
    ["aqua-pearlwing", "aqua-trade winds", "aqua-hibiscus"]],
  ["Weather",
    ["weather-sunbeam", "weather-drizzle", "weather-gust"],
    ["weather-volt", "weather-prism", "weather-cyclone"]],
  ["Space",
    ["space-moon chip", "space-peach rings", "space-lift off"],
    ["space-solar relay", "space-void tide", "space-nova bloom"]],
  ["New Year",
    ["newyear-party hat", "newyear-confetti", "newyear-float", "dayone-page one", "dayone-first rays", "dayone-new leaf"],
    ["newyear-mirrorball", "newyear-midnight", "newyear-sky bloom", "dayone-wish crane", "dayone-peak promise", "dayone-golden goal"]],
  ["MLK Day",
    ["mlk-food drive", "mlk-shared roots", "mlk-book share"],
    ["mlk-helping hand", "mlk-unity circle", "mlk-dream block"]],
  ["Valentine’s Day",
    ["valentine-love post", "valentine-berry dip", "valentine-blush rose"],
    ["valentine-wingbeat", "valentine-velvet lock", "valentine-prism crush"]],
  ["Presidents’ Day",
    ["presidents-town hall", "presidents-bronze toll", "presidents-clock tower"],
    ["presidents-golden quill", "presidents-moon rotunda", "presidents-civic seal"]],
  ["St. Patrick’s Day",
    ["patrick-lucky leaf", "patrick-jig hat", "patrick-golden shoe"],
    ["patrick-rainbow cache", "patrick-emerald cut", "patrick-honey harp"]],
  ["Easter",
    ["easter-zigzag egg", "easter-peep hatch", "easter-carrot crunch"],
    ["easter-truffle hop", "easter-pastel haul", "easter-jewel yolk"]],
  ["Memorial Day",
    ["memorial-field poppy", "memorial-still light", "memorial-white tulip"],
    ["memorial-dusk vigil", "memorial-memory spray", "memorial-ever flame"]],
  ["Independence Day",
    ["independence-july pop", "independence-parade drum", "independence-picnic slice"],
    ["independence-bronze ring", "independence-july finale", "independence-regatta"]],
  ["Labor Day",
    ["labor-site crew", "labor-lunch pail", "labor-fresh coat"],
    ["labor-golden shift", "labor-night builder", "labor-steam break"]],
  ["Halloween",
    ["halloween-boo buddy", "halloween-candy peak", "halloween-grin gourd"],
    ["halloween-moon swoop", "halloween-velvet web", "halloween-fizz flask"]],
  ["Veterans Day",
    ["veterans-yellow loop", "veterans-kind note", "veterans-honor pin"],
    ["veterans-golden salute", "veterans-service seal", "veterans-laurel heart"]],
  ["Thanksgiving",
    ["thanksgiving-pie slice", "thanksgiving-sweet corn", "thanksgiving-cider sip"],
    ["thanksgiving-fan tail", "thanksgiving-harvest gold", "thanksgiving-berry basket"]],
  ["Christmas & Winter",
    ["christmas-mint hook", "christmas-jolly sock", "christmas-ginger snap", "winter-star fir", "winter-snowcap", "winter-glow string"],
    ["christmas-velvet gift", "christmas-disco bauble", "christmas-sleigh ride", "winter-aurora lodge", "winter-ruby wreath", "winter-frost prism"]],
];

const art = new Map(Object.entries(collections).flatMap(([key, names]) =>
  names.map(name => [`${key}-${name.toLowerCase()}`, name])));
const icon = id => {
  const name = art.get(id);
  if (!name) throw new Error(`Unknown avatar icon ${id}`);
  return { id, draw: (g, x, y, r) => paintAvatarIcon(g, { art: name }, x, y, r) };
};

export const avatarIconCategories = groups.map(([label, free, premium]) =>
  ({ label, free: free.map(icon), premium: premium.map(icon) }));

const byId = icons => new Map(icons.map(icon => [icon.id, icon]));
const free = byId(avatarIconCategories.flatMap(category => category.free));
const paid = byId(avatarIconCategories.flatMap(category => category.premium));

// Resolve saved IDs against today's catalogue and entitlement, not stored tier flags.
export function profileIcon(id, premium) {
  return free.get(id) ?? (premium ? paid.get(id) : null) ?? avatarIconCategories[0].free[0];
}
