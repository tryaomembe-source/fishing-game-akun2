// species-and-gear.js — the cove's fish, baits, spots, quests and shop.
// Every species has its own body plan, pattern, depth band, favourite bait,
// active day phase and fight style, so reading the water is the core skill.

export const DAY_SECONDS = 180;
export const WIN_COINS = 900;
export const PHASES = ["Dawn", "Noon", "Dusk", "Lantern Night"];
export const WEATHERS = ["Clear", "Breeze", "Rain shower"];

export const SPOTS = [
  { id: "reeds", name: "Reed Shallows", hint: "small, eager fish", depth: 0.25, x: 0.52 },
  { id: "wreck", name: "Sunken Wreck", hint: "mid fish, snags", depth: 0.55, x: 0.72 },
  { id: "deep", name: "Lantern Deep", hint: "rare giants lurk", depth: 0.85, x: 0.9 },
];

export const BAITS = [
  { id: "crumb", name: "Crumb", key: "1", cost: 0, color: "#e8c877", blurb: "panfish love it" },
  { id: "worm", name: "Garden Worm", key: "2", cost: 4, color: "#c96f5a", blurb: "bass/catfish" },
  { id: "shrimp", name: "Glow Shrimp", key: "3", cost: 10, color: "#7fe7d2", blurb: "night fish" },
  { id: "ember", name: "Ember Lure", key: "4", cost: 22, color: "#ff9a3c", blurb: "calls Monarch" },
];

// shape: body plan drawn by angler-and-fish-art.js
// pattern: spots | stripes | bands | plain | glow
export const SPECIES = [
  { id: "minnow", name: "Silver Minnow", shape: "slim", pattern: "plain", body: "#cfe3ee", fin: "#8fb6cc", belly: "#f4fafc", size: 0.45, kg: [0.1, 0.4], coins: 6, bait: "crumb", spot: "reeds", phase: 0, fight: 0.25, rarity: 1 },
  { id: "perch", name: "Amber Perch", shape: "deep", pattern: "bands", body: "#e0a83e", fin: "#b96a2c", belly: "#f7e3ae", size: 0.6, kg: [0.4, 1.1], coins: 14, bait: "crumb", spot: "reeds", phase: 1, fight: 0.4, rarity: 1 },
  { id: "dace", name: "Reed Dace", shape: "slim", pattern: "stripes", body: "#9fc46a", fin: "#5f8f3e", belly: "#eef3cf", size: 0.55, kg: [0.3, 0.9], coins: 16, bait: "worm", spot: "reeds", phase: 0, fight: 0.45, rarity: 1 },
  { id: "trout", name: "Glass Trout", shape: "slim", pattern: "spots", body: "#7fb8c9", fin: "#e58aa5", belly: "#eaf6f4", size: 0.8, kg: [0.9, 2.4], coins: 34, bait: "worm", spot: "wreck", phase: 0, fight: 0.65, rarity: 2 },
  { id: "bass", name: "Wreck Bass", shape: "deep", pattern: "stripes", body: "#5d8f5a", fin: "#33502f", belly: "#e6efc8", size: 0.95, kg: [1.4, 3.6], coins: 48, bait: "worm", spot: "wreck", phase: 2, fight: 0.75, rarity: 2 },
  { id: "koi", name: "Paper Koi", shape: "long", pattern: "spots", body: "#f2ede2", fin: "#e2703a", belly: "#ffffff", size: 1.0, kg: [1.8, 4.2], coins: 72, bait: "crumb", spot: "wreck", phase: 1, fight: 0.55, rarity: 3 },
  { id: "pike", name: "Lantern Pike", shape: "long", pattern: "spots", body: "#4e7d6b", fin: "#d8b84a", belly: "#dcebc9", size: 1.25, kg: [2.6, 6.0], coins: 95, bait: "shrimp", spot: "deep", phase: 2, fight: 0.9, rarity: 3 },
  { id: "catfish", name: "Mudwhisker", shape: "cat", pattern: "plain", body: "#6b5a78", fin: "#463a52", belly: "#cbbfd4", size: 1.3, kg: [3.2, 7.5], coins: 110, bait: "worm", spot: "deep", phase: 3, fight: 0.85, rarity: 3 },
  { id: "eel", name: "Moon Eel", shape: "eel", pattern: "glow", body: "#3c5a8a", fin: "#9fd8ff", belly: "#bcd9f2", size: 1.35, kg: [2.2, 5.4], coins: 130, bait: "shrimp", spot: "deep", phase: 3, fight: 1.0, rarity: 4 },
  { id: "sturgeon", name: "Old Sturgeon", shape: "long", pattern: "bands", body: "#8a7f6a", fin: "#5c5342", belly: "#e3dcc8", size: 1.6, kg: [6, 13], coins: 180, bait: "shrimp", spot: "deep", phase: 1, fight: 1.05, rarity: 4 },
  { id: "sailfin", name: "Sailfin Royal", shape: "deep", pattern: "glow", body: "#7a4fa3", fin: "#ffb84d", belly: "#e8d9f7", size: 1.45, kg: [4, 9], coins: 220, bait: "ember", spot: "wreck", phase: 2, fight: 1.1, rarity: 5 },
  { id: "monarch", name: "Emberfin Monarch", shape: "deep", pattern: "glow", body: "#c94f2e", fin: "#ffd23c", belly: "#ffe3ae", size: 1.9, kg: [9, 18], coins: 420, bait: "ember", spot: "deep", phase: 3, fight: 1.35, rarity: 6, boss: true },
];

export const QUESTS = [
  { id: "variety", name: "Ledger of Five", text: "Log 5 different species", target: 5, reward: 90 },
  { id: "heavy", name: "Heavy Hands", text: "Land one fish over 4 kg", target: 1, reward: 80 },
  { id: "combo", name: "Unbroken Line", text: "Reach a x2.0 combo", target: 1, reward: 70 },
];

export const UPGRADES = [
  { id: "rod", name: "Willow Rod", blurb: "+cast reach, softer tension", costs: [60, 140, 260] },
  { id: "reel", name: "Brass Reel", blurb: "+reel speed, less slip", costs: [55, 130, 240] },
  { id: "lure", name: "Scented Lures", blurb: "faster, surer bites", costs: [50, 120, 220] },
  { id: "lantern", name: "Bright Lantern", blurb: "rare fish at night", costs: [65, 150, 280] },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

// Weighted pick: bait match, spot match, phase match and weather all matter.
export function pickSpecies(rng, baitId, spotId, phase, weather, lanternLevel) {
  let total = 0;
  const weights = SPECIES.map((s) => {
    let w = 10 / s.rarity;
    if (s.bait === baitId) w *= 4.2;
    if (s.spot === spotId) w *= 3.4;
    if (s.phase === phase) w *= 2.6;
    if (weather === 2 && s.spot !== "reeds") w *= 1.5; // rain wakes the deep
    if (phase === 3) w *= 1 + lanternLevel * 0.45 * (s.rarity - 1);
    if (s.boss && !(baitId === "ember" && spotId === "deep")) w *= 0.02;
    total += w;
    return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}
