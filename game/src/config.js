// config.js — the whole harbour on one page: 18 species, 3 spots, 4 baits,
// 3 market orders, 4 upgrades. Every other file reads these tables, so the
// balance of TideLedger can be tuned here without touching the engine.

// depth: 1 surface .. 4 bottom. bait: index into BAITS the species prefers.
// rarity: spawn weight (higher = commoner). strength: how hard it fights.
export const SPECIES = [
  { name: 'Glass Sardine',    spot: 0, depth: 1, bait: 0, rarity: 30, kg: [0.08, 0.35], price: 26,  strength: 0.35, shape: 'slim',  pattern: 'stripe', colors: ['#9fd8e8', '#eef7f2', '#3f7f9e'] },
  { name: 'Pier Mullet',      spot: 0, depth: 1, bait: 1, rarity: 24, kg: [0.3, 1.1],   price: 34,  strength: 0.5,  shape: 'round', pattern: 'stripe', colors: ['#7fa6b8', '#dfe9e4', '#466b7a'] },
  { name: 'Silver Bream',     spot: 0, depth: 2, bait: 0, rarity: 20, kg: [0.4, 1.8],   price: 52,  strength: 0.6,  shape: 'round', pattern: 'plain',  colors: ['#c7d3d9', '#f4f6ee', '#7d929e'] },
  { name: 'Blue Runner',      spot: 0, depth: 2, bait: 2, rarity: 13, kg: [0.6, 2.6],   price: 68,  strength: 0.95, shape: 'slim',  pattern: 'stripe', colors: ['#2f7fc4', '#cfe9f7', '#174e7d'] },
  { name: 'Painted Wrasse',   spot: 0, depth: 3, bait: 3, rarity: 9,  kg: [0.3, 1.2],   price: 95,  strength: 0.55, shape: 'round', pattern: 'spots',  colors: ['#e2703a', '#f7d08a', '#8c3b1d'] },
  { name: 'Golden Trevally',  spot: 0, depth: 3, bait: 2, rarity: 5,  kg: [1.5, 5.5],   price: 88,  strength: 1.35, shape: 'round', pattern: 'stripe', colors: ['#e8b93c', '#f9ecc0', '#9a7414'] },
  { name: 'Archerfish',       spot: 1, depth: 1, bait: 3, rarity: 18, kg: [0.2, 0.8],   price: 61,  strength: 0.5,  shape: 'round', pattern: 'bands',  colors: ['#d9d2b8', '#f6f1dc', '#4a4433'] },
  { name: 'Spotted Grunter',  spot: 1, depth: 2, bait: 0, rarity: 18, kg: [0.5, 2.0],   price: 57,  strength: 0.7,  shape: 'round', pattern: 'spots',  colors: ['#a8a06a', '#e8e2c2', '#5d5732'] },
  { name: 'Mangrove Snapper', spot: 1, depth: 2, bait: 2, rarity: 14, kg: [0.7, 3.2],   price: 82,  strength: 1.0,  shape: 'round', pattern: 'plain',  colors: ['#b8574a', '#f0c9a8', '#6e2f26'] },
  { name: 'Jade Catfish',     spot: 1, depth: 4, bait: 1, rarity: 11, kg: [0.8, 3.8],   price: 64,  strength: 0.9,  shape: 'cat',   pattern: 'plain',  colors: ['#4d7a63', '#cfe0cd', '#2b4a3a'] },
  { name: 'Ribbon Eel',       spot: 1, depth: 3, bait: 3, rarity: 6,  kg: [0.4, 1.6],   price: 130, strength: 0.8,  shape: 'eel',   pattern: 'stripe', colors: ['#2e8f86', '#bfe8dd', '#155e57'] },
  { name: 'King Threadfin',   spot: 1, depth: 3, bait: 2, rarity: 4,  kg: [2.0, 7.0],   price: 118, strength: 1.5,  shape: 'slim',  pattern: 'plain',  colors: ['#c9a86a', '#f2e4c4', '#7d6132'] },
  { name: 'Rock Cod',         spot: 2, depth: 4, bait: 1, rarity: 16, kg: [0.6, 2.8],   price: 73,  strength: 0.85, shape: 'round', pattern: 'spots',  colors: ['#8a5a44', '#e0c4a8', '#4f3222'] },
  { name: 'Crimson Emperor',  spot: 2, depth: 3, bait: 0, rarity: 10, kg: [0.8, 3.4],   price: 104, strength: 1.05, shape: 'round', pattern: 'bands',  colors: ['#c23b4e', '#f6cdd2', '#701c2a'] },
  { name: 'Sunburst Parrotfish', spot: 2, depth: 2, bait: 3, rarity: 8, kg: [0.5, 2.2], price: 99,  strength: 0.75, shape: 'round', pattern: 'spots',  colors: ['#3aa655', '#f2d06b', '#1d5c33'] },
  { name: 'Crowned Mackerel', spot: 2, depth: 1, bait: 2, rarity: 7,  kg: [1.2, 4.6],   price: 92,  strength: 1.45, shape: 'slim',  pattern: 'stripe', colors: ['#3d6e8f', '#d7e8ee', '#1e3f54'] },
  { name: 'Midnight Grouper', spot: 2, depth: 4, bait: 1, rarity: 4,  kg: [2.5, 9.0],   price: 126, strength: 1.6,  shape: 'round', pattern: 'spots',  colors: ['#3a3f5e', '#9aa3c4', '#1d2036'] },
  { name: 'Old Man Snapper',  spot: 2, depth: 4, bait: 2, rarity: 1.6, kg: [4.0, 12.0], price: 210, strength: 2.1,  shape: 'round', pattern: 'bands',  colors: ['#d98a3d', '#f7e0b8', '#7a4416'] },
];

export const SPOTS = [
  { name: 'Harbour Pier',     key: '1', blurb: 'Calm water, steady buyers', water: ['#2e7fa8', '#14425e'], sky: ['#f7c873', '#f2e3b8'] },
  { name: 'Mangrove Channel', key: '2', blurb: 'Roots, shade, shy rarities', water: ['#2f8f7a', '#12473c'], sky: ['#bfe3c8', '#eef3d2'] },
  { name: 'Breakwater Rocks', key: '3', blurb: 'Deep drop, heavy fighters', water: ['#2b6ea8', '#0d2f52'], sky: ['#f2a56b', '#f7ddba'] },
];

export const BAITS = [
  { name: 'Bread Crust',  note: 'surface nibblers' },
  { name: 'Worm Bunch',   note: 'bottom feeders' },
  { name: 'Live Shrimp',  note: 'hunters chase it' },
  { name: 'Crab Flake',   note: 'reef pickers' },
];

// The market bell rings at 18:00. Orders pay a bonus on top of the fish price.
export const ORDERS = [
  { buyer: 'Harbour Café', want: '3 Silver Bream', species: 'Silver Bream', count: 3, minKg: 0, bonus: 90 },
  { buyer: 'Night Market', want: '2 Mangrove Snapper', species: 'Mangrove Snapper', count: 2, minKg: 0, bonus: 130 },
  { buyer: 'Festival Stall', want: '1 fish of 4 kg or more', species: null, count: 1, minKg: 4, bonus: 170 },
];

export const UPGRADES = [
  { id: 'rod',   name: 'Braided Line',   cost: 140, note: '+35% tension headroom' },
  { id: 'reel',  name: 'Fast Reel',      cost: 160, note: '+30% reel-in speed' },
  { id: 'scent', name: 'Scented Bait',   cost: 110, note: 'bites come sooner' },
  { id: 'creel', name: 'Iced Creel',     cost: 120, note: '+25% on every sale' },
];

export const TIDES = [
  { name: 'LOW TIDE',    from: 6,  surface: 356, drift: -6,  note: 'bottom fish feed' },
  { name: 'RISING TIDE', from: 9,  surface: 332, drift: 14,  note: 'hunters move in' },
  { name: 'HIGH TIDE',   from: 12, surface: 312, drift: 6,   note: 'deep water, big fish' },
  { name: 'FALLING TIDE', from: 15, surface: 338, drift: -16, note: 'last light rush' },
];

export const DEPTH_NAMES = ['SURFACE', 'MID-WATER', 'DEEP', 'BOTTOM'];
export const DAY_START = 6 * 60;   // 06:00 in minutes
export const DAY_END = 18 * 60;    // market bell 18:00
