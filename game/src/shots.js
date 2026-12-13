// shots.js — deterministic staging for the four dossier screenshots, reached
// with ?shot=1..4&seed=N. Each stage is a real game state (same recordCatch,
// same renderer) posed at the moment that shows the game best: the fight,
// the true bite, the counted catch, and the market ledger.

import { SPECIES } from './config.js';
import { recordCatch } from './game-state.js';
import { depthY } from './world-art.js';

const byName = (name) => SPECIES.find((s) => s.name === name);

function seedLog(state, catches) {
  for (const [name, kg] of catches) recordCatch(state, byName(name), kg);
}

function addSwimmers(state, names) {
  state.swimmers = names.map((name, i) => {
    const species = byName(name);
    return {
      species, x: 560 + i * 150, y: depthY(state, species.depth) + (i % 2 ? 26 : -18),
      size: 74 + (i % 3) * 26, dir: i % 2 ? -1 : 1, speed: 12, phase: i * 1.7,
    };
  });
}

export function stageShot(state, shot) {
  state.frozen = true;
  state.time = 14.25;
  if (shot === '1') {
    // COVER: a Golden Trevally surging at the surface, line near-red.
    state.spot = 0; state.bait = 2; state.depth = 3; state.clock = 16 * 60 + 20;
    state.surfaceY = 338; state.coins = 214; state.casts = 11;
    seedLog(state, [['Silver Bream', 1.2], ['Pier Mullet', 0.8], ['Silver Bream', 0.9],
      ['Blue Runner', 1.7], ['Silver Bream', 1.4], ['Painted Wrasse', 0.7]]);
    state.mode = 'reel';
    state.hooked = { species: byName('Golden Trevally'), kg: 4.6, x: 806, y: 372, size: 196, dir: 1 };
    state.tension = 74; state.surge = 0.6; state.reelDist = 18; state.lean = 0.5; state.rodAim = -0.42;
    state.message = 'GOLDEN TREVALLY — 4.6 kg of fight!'; state.messageUntil = 99;
    addSwimmers(state, ['Glass Sardine', 'Silver Bream', 'Blue Runner', 'Painted Wrasse']);
  } else if (shot === '2') {
    // The true bite in the mangroves: bobber plunged, fish on the bait.
    state.spot = 1; state.bait = 2; state.depth = 2; state.clock = 9 * 60 + 40;
    state.surfaceY = 332; state.coins = 132;
    seedLog(state, [['Archerfish', 0.5], ['Spotted Grunter', 1.1], ['Mangrove Snapper', 1.9]]);
    state.mode = 'bite';
    state.bobber = { x: 872, y: 332 };
    state.pendingSpecies = byName('Mangrove Snapper');
    state.swimmers = [{
      species: byName('Mangrove Snapper'), x: 806, y: depthY(state, 2) + 8,
      size: 128, dir: 1, speed: 0, phase: 0.6,
    }, {
      species: byName('Ribbon Eel'), x: 1080, y: depthY(state, 3), size: 150, dir: -1, speed: 0, phase: 2.1,
    }, {
      species: byName('Archerfish'), x: 620, y: depthY(state, 1), size: 76, dir: 1, speed: 0, phase: 4.0,
    }];
    state.ripples = [{ x: 872, age: 0.25, life: 1.1 }, { x: 872, age: 0.6, life: 1.1 }];
  } else if (shot === '3') {
    // The counted catch at the breakwater, order bonus and all.
    state.spot = 2; state.bait = 0; state.depth = 3; state.clock = 12 * 60 + 35;
    state.surfaceY = 312; state.coins = 286;
    seedLog(state, [['Rock Cod', 1.4], ['Crowned Mackerel', 2.2], ['Sunburst Parrotfish', 1.1],
      ['Rock Cod', 0.9], ['Crimson Emperor', 1.6], ['Midnight Grouper', 4.4], ['Rock Cod', 2.0]]);
    const { entry } = recordCatch(state, byName('Crimson Emperor'), 3.1);
    state.lastCatch = entry;
    state.mode = 'catch';
    addSwimmers(state, ['Crowned Mackerel', 'Sunburst Parrotfish', 'Rock Cod']);
  } else if (shot === '4') {
    // The market ledger: log, day worth, and gear that changes the cast.
    state.spot = 0; state.bait = 1; state.depth = 4; state.clock = 17 * 60 + 5;
    state.surfaceY = 338; state.coins = 342;
    seedLog(state, [['Silver Bream', 1.2], ['Silver Bream', 0.9], ['Silver Bream', 1.5],
      ['Golden Trevally', 3.8], ['Painted Wrasse', 0.8], ['Blue Runner', 2.1], ['Pier Mullet', 1.0]]);
    state.upgrades.rod = true;
    state.mode = 'shop';
    addSwimmers(state, ['Glass Sardine', 'Blue Runner']);
  }
  return state;
}
