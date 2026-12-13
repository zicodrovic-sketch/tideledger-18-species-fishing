// game-state.js — the rules of a TideLedger day: which fish answers a cast
// (spot + depth + bait + tide + hour), what it weighs and sells for, how the
// three market orders fill, and when the bell ends the day. No drawing here.

import { BAITS, DAY_END, DAY_START, ORDERS, SPECIES, TIDES, UPGRADES } from './config.js';
import { clamp } from './rng.js';

export function createGame(rng) {
  return {
    rng, time: 0, day: 1, clock: DAY_START,
    mode: 'aim',              // aim | cast | wait | bite | reel | catch | shop | dayend
    spot: 0, bait: 2, depth: 2,
    coins: 60, dayEarned: 0, lifetimeEarned: 0, bestKg: 0,
    log: [],                  // every catch today: {species, kg, value, orderBonus}
    orders: ORDERS.map((o) => ({ ...o, got: 0, done: false })),
    upgrades: Object.fromEntries(UPGRADES.map((u) => [u.id, false])),
    // cast / wait / reel working state
    charge: 0, charging: false, aimX: 880,
    bobber: null, hook: null, nibbleAt: 0, biteAt: 0, biteEnds: 0,
    hooked: null, tension: 0, reelDist: 0, fishStamina: 1, surge: 0, surgeAt: 0,
    rodAim: -0.62, lean: 0, message: '', messageUntil: 0,
    lastCatch: null, escaped: 0, casts: 0,
    swimmers: [], particles: [], ripples: [],
    surfaceY: TIDES[0].surface, shopFrom: 'aim',
  };
}

export function tideAt(clock) {
  let tide = TIDES[0];
  for (const t of TIDES) if (clock >= t.from * 60) tide = t;
  return tide;
}

export function weatherAt(clock) {
  if (clock >= 13 * 60 && clock < 14.5 * 60) return { name: 'RAIN SHOWER', rain: true, biteBonus: 0.35 };
  if (clock >= 10 * 60 && clock < 13 * 60) return { name: 'SEA BREEZE', rain: false, biteBonus: 0.1 };
  return { name: 'CLEAR', rain: false, biteBonus: 0 };
}

// Weighted species pick. Matching the depth band and the bait the species
// loves multiplies its chance; the tide favours hunters on the rise and
// bottom feeders at low water; the last hour is the trophy rush.
export function chooseSpecies(state) {
  const tide = tideAt(state.clock);
  const pool = SPECIES.filter((s) => s.spot === state.spot);
  let total = 0;
  const weights = pool.map((s) => {
    let w = s.rarity;
    w *= s.depth === state.depth ? 4.2 : Math.abs(s.depth - state.depth) === 1 ? 1.1 : 0.22;
    w *= s.bait === state.bait ? 3.0 : 0.75;
    if (tide.name === 'RISING TIDE' && s.strength > 0.9) w *= 1.7;
    if (tide.name === 'LOW TIDE' && s.depth === 4) w *= 1.8;
    if (tide.name === 'HIGH TIDE' && s.kg[1] > 4) w *= 1.9;
    if (state.clock > 17 * 60 && s.rarity < 6) w *= 2.2;   // last-light rush
    total += w;
    return w;
  });
  let roll = state.rng() * total;
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

// Weight skews small; a perfect hook-set (fast reaction) lands the big end.
export function rollWeight(state, species, hookQuality) {
  const [lo, hi] = species.kg;
  const t = Math.pow(state.rng(), 1.6 - hookQuality * 0.7);
  return lo + (hi - lo) * clamp(t, 0, 1);
}

export function marketValue(state, species, kg) {
  const rarityBoost = species.rarity < 3 ? 1.6 : species.rarity < 7 ? 1.25 : 1;
  const creel = state.upgrades.creel ? 1.25 : 1;
  return Math.max(2, Math.round(kg * species.price * rarityBoost * creel));
}

export function rarityLabel(species) {
  if (species.rarity < 2.5) return 'LEGENDARY';
  if (species.rarity < 6) return 'RARE';
  if (species.rarity < 12) return 'UNCOMMON';
  return 'COMMON';
}

// Record a landed fish: log it, fill any market order it satisfies, and
// return the order bonus (paid at the bell, shown in the ledger).
export function recordCatch(state, species, kg) {
  const value = marketValue(state, species, kg);
  let orderBonus = 0, orderNote = '';
  for (const order of state.orders) {
    if (order.done) continue;
    const matches = order.species ? species.name === order.species : kg >= order.minKg;
    if (!matches) continue;
    order.got += 1;
    if (order.got >= order.count) {
      order.done = true;
      orderBonus += order.bonus;
      orderNote = `${order.buyer} order filled: +${order.bonus} coins`;
    } else {
      orderNote = `${order.buyer}: ${order.got}/${order.count}`;
    }
  }
  const entry = { species, kg, value, orderBonus, clock: state.clock };
  state.log.push(entry);
  state.bestKg = Math.max(state.bestKg, kg);
  return { entry, orderNote };
}

export function dayWorth(state) {
  const fish = state.log.reduce((sum, e) => sum + e.value, 0);
  const bonuses = state.orders.filter((o) => o.done).reduce((sum, o) => sum + o.bonus, 0);
  return { fish, bonuses, total: fish + bonuses, count: state.log.length };
}

// Sell the whole creel at the shop / bell. Returns coins gained.
export function sellCreel(state) {
  const { total } = dayWorth(state);
  state.coins += total;
  state.dayEarned += total;
  state.lifetimeEarned += total;
  state.log = [];
  state.orders = ORDERS.map((o) => ({ ...o, got: 0, done: false }));
  return total;
}

export function buyUpgrade(state, id) {
  const upgrade = UPGRADES.find((u) => u.id === id);
  if (!upgrade || state.upgrades[id] || state.coins < upgrade.cost) return false;
  state.coins -= upgrade.cost;
  state.upgrades[id] = true;
  return true;
}

// Advance the harbour clock; returns true when the market bell rings.
export function advanceClock(state, minutes) {
  state.clock = Math.min(DAY_END, state.clock + minutes);
  state.surfaceY = tideAt(state.clock).surface;
  return state.clock >= DAY_END;
}

export function nextDay(state) {
  state.day += 1;
  state.clock = DAY_START;
  state.dayEarned = 0;
  state.escaped = 0;
  state.casts = 0;
  state.surfaceY = tideAt(state.clock).surface;
  state.mode = 'aim';
}

export const baitName = (i) => BAITS[i].name;
