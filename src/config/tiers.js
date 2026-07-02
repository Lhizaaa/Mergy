// Tier / merge-chain definition.
// Data-driven: change this array (or swap the THEME) to reskin the whole game.
// Each tier: { id, name, radius (logical units), color, glow, score }
// - radius grows each tier
// - color is the base orb color; glow is used for particles / halo
// - score is awarded when a merge PRODUCES this tier

// ---- THEME: FRUIT (default) ---------------------------------------------
// Small berry -> ... -> big melon.
export const FRUIT_TIERS = [
  { id: 0,  name: 'Berry',      radius: 14, color: 0xff5b7f, glow: 0xff9fb4, score: 1 },
  { id: 1,  name: 'Cherry',     radius: 19, color: 0xff3b5c, glow: 0xff8aa0, score: 3 },
  { id: 2,  name: 'Grape',      radius: 26, color: 0x9b5de5, glow: 0xc9a6ff, score: 6 },
  { id: 3,  name: 'Tangerine',  radius: 33, color: 0xff9e3d, glow: 0xffc98a, score: 10 },
  { id: 4,  name: 'Lemon',      radius: 41, color: 0xffd23f, glow: 0xffe98a, score: 15 },
  { id: 5,  name: 'Apple',      radius: 50, color: 0x4ade80, glow: 0x9df5be, score: 21 },
  { id: 6,  name: 'Peach',      radius: 60, color: 0xff8fab, glow: 0xffc2d4, score: 28 },
  { id: 7,  name: 'Orange',     radius: 71, color: 0xff7a1a, glow: 0xffb26b, score: 36 },
  { id: 8,  name: 'Melon',      radius: 83, color: 0x2dd4bf, glow: 0x8ff0e4, score: 45 },
  { id: 9,  name: 'Pineapple',  radius: 96, color: 0xfacc15, glow: 0xffe066, score: 55 },
  { id: 10, name: 'Watermelon', radius: 112, color: 0x22c55e, glow: 0x86efac, score: 66 },
];

// ---- THEME: PLANETS / GEMS (alternative, ready to switch) ----------------
export const PLANET_TIERS = [
  { id: 0,  name: 'Spark',    radius: 14, color: 0x7dd3fc, glow: 0xbae6fd, score: 1 },
  { id: 1,  name: 'Comet',    radius: 19, color: 0x38bdf8, glow: 0x7dd3fc, score: 3 },
  { id: 2,  name: 'Moon',     radius: 26, color: 0xcbd5e1, glow: 0xf1f5f9, score: 6 },
  { id: 3,  name: 'Mars',     radius: 33, color: 0xf97316, glow: 0xfdba74, score: 10 },
  { id: 4,  name: 'Venus',    radius: 41, color: 0xfacc15, glow: 0xfde68a, score: 15 },
  { id: 5,  name: 'Earth',    radius: 50, color: 0x3b82f6, glow: 0x93c5fd, score: 21 },
  { id: 6,  name: 'Neptune',  radius: 60, color: 0x6366f1, glow: 0xa5b4fc, score: 28 },
  { id: 7,  name: 'Saturn',   radius: 71, color: 0xeab308, glow: 0xfde047, score: 36 },
  { id: 8,  name: 'Jupiter',  radius: 83, color: 0xf59e0b, glow: 0xfcd34d, score: 45 },
  { id: 9,  name: 'Nebula',   radius: 96, color: 0xa855f7, glow: 0xd8b4fe, score: 55 },
  { id: 10, name: 'Star',     radius: 112, color: 0xf43f5e, glow: 0xfda4af, score: 66 },
];

// Active theme. Swap to PLANET_TIERS to reskin instantly.
export const TIERS = FRUIT_TIERS;

// Only spawn these low tiers from the dropper (big pieces only exist by merging).
export const SPAWNABLE_TIERS = [0, 1, 2, 3, 4];

export const MAX_TIER = TIERS.length - 1;

export function getTier(id) {
  return TIERS[Phaser_clamp(id, 0, MAX_TIER)];
}

// tiny local clamp to avoid importing Phaser just for this
function Phaser_clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

// Texture key for a given tier's pre-rendered orb.
export function tierTextureKey(id) {
  return `orb_${id}`;
}
