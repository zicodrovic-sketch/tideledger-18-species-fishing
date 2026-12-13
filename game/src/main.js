// main.js — the TideLedger engine: cast with charged power, read nibbles
// against the true bite, hook on the plunge, then fight the fish on a
// tension line (hold to reel, ease on the surge, lean A/D to follow it).
// Keyboard and mouse both play; the clock, tide and market bell keep time.

import { SPECIES } from './config.js';
import { sfx, unlockAudio } from './audio.js';
import {
  advanceClock, buyUpgrade, chooseSpecies, createGame, nextDay,
  recordCatch, rollWeight, sellCreel, tideAt, weatherAt,
} from './game-state.js';
import { drawFrame, getButtons } from './render.js';
import { clamp, makeRng } from './rng.js';
import { stageShot } from './shots.js';
import { PIER_X, depthY } from './world-art.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const state = createGame(makeRng(Number(params.get('seed')) || 20261213));
if (params.get('shot')) stageShot(state, params.get('shot'));
window.__tideledger = state;   // play-test handle

const held = { action: false, left: false, right: false };
let castAnim = null, clickTimer = 0;

function say(message, seconds = 2.6) {
  state.message = message;
  state.messageUntil = state.time + seconds;
}

function splash(x, y, n = 16, color = '#eaf7ff') {
  for (let i = 0; i < n; i++) {
    state.particles.push({
      x, y, vx: (state.rng() - 0.5) * 190, vy: -60 - state.rng() * 170,
      r: 2 + state.rng() * 3.4, age: 0, life: 0.55 + state.rng() * 0.4, color,
    });
  }
  state.ripples.push({ x, age: 0, life: 1.15 });
}

function spawnSwimmers() {
  const pool = SPECIES.filter((s) => s.spot === state.spot);
  while (state.swimmers.length < 7) {
    const species = pool[Math.floor(state.rng() * pool.length)];
    const dir = state.rng() < 0.5 ? 1 : -1;
    state.swimmers.push({
      species, dir, x: dir > 0 ? 330 : 1240,
      y: depthY(state, species.depth) + (state.rng() - 0.5) * 52,
      size: 58 + state.rng() * 72, speed: 16 + state.rng() * 30, phase: state.rng() * 9,
    });
  }
}

function startCast() {
  const power = clamp(state.charge, 0.08, 1);
  const landX = clamp(state.aimX + (power - 0.62) * 430, 420, 1235);
  castAnim = { t: 0, fromX: 486, fromY: 158, toX: landX, toY: state.surfaceY };
  state.bobber = { x: castAnim.fromX, y: castAnim.fromY };
  state.mode = 'cast'; state.casts += 1; state.charge = 0; state.charging = false;
  sfx.cast();
}

function landBobber() {
  state.mode = 'wait';
  state.pendingSpecies = chooseSpecies(state);
  const scent = state.upgrades.scent ? 0.62 : 1;
  const weather = 1 - weatherAt(state.clock).biteBonus;
  const wait = (2.6 + state.rng() * 3.6) * scent * weather;
  state.biteAt = state.time + wait;
  state.nibbleAt = state.time + wait * (0.35 + state.rng() * 0.3);
  state.nibbling = false;
  splash(state.bobber.x, state.surfaceY, 18);
  sfx.splash();
  advanceClock(state, 4);
}

function hookSet() {
  if (state.mode === 'wait') {
    // Struck at a nibble (or at nothing): the fish is gone.
    state.escaped += 1;
    say(state.nibbling ? 'Too soon — that was only a nibble!' : 'Nothing there yet. Patience…');
    sfx.deny();
    endCast();
    return;
  }
  if (state.mode !== 'bite') return;
  const quality = clamp((state.biteEnds - state.time) / 0.9, 0, 1);
  const species = state.pendingSpecies;
  const kg = rollWeight(state, species, quality);
  const size = clamp(92 + kg * 26, 104, 232);
  state.hooked = {
    species, kg, size, dir: 1,
    x: state.bobber.x, y: depthY(state, species.depth),
  };
  state.reelDist = Math.max(6, (state.bobber.x - PIER_X) / 27);
  state.tension = 34 + species.strength * 10;
  state.surge = 0; state.surgeAt = state.time + 1.1 + state.rng() * 1.2;
  state.mode = 'reel';
  say(quality > 0.72 ? `PERFECT HOOK! ${species.name}!` : `Hooked: ${species.name}!`);
  sfx.hook(); splash(state.bobber.x, state.surfaceY, 22);
}

function endCast() {
  state.bobber = null; state.hooked = null; state.nibbling = false;
  state.tension = 0; state.charge = 0;
  if (advanceClock(state, 5)) return ringBell();
  state.mode = 'aim';
}

function landFish() {
  const { species, kg } = state.hooked;
  const { entry, orderNote } = recordCatch(state, species, kg);
  state.lastCatch = entry;
  state.mode = 'catch'; state.tension = 0; state.bobber = null;
  splash(430, state.surfaceY, 30, '#ffe9a3');
  sfx.catchJingle(species.rarity < 7);
  if (orderNote) say(orderNote, 3.4);
  advanceClock(state, 10);
}

function ringBell() {
  state.mode = 'dayend'; state.bobber = null; state.hooked = null;
  sfx.bell();
}

function update(dt) {
  if (state.frozen) return;
  state.time += dt;
  state.surfaceY += (tideAt(state.clock).surface - state.surfaceY) * dt * 0.8;
  spawnSwimmers();
  for (const s of state.swimmers) {
    s.x += s.dir * s.speed * dt;
    s.y += Math.sin(state.time * 1.8 + s.phase) * 9 * dt;
  }
  state.swimmers = state.swimmers.filter((s) => s.x > 300 && s.x < 1280);
  for (const p of state.particles) {
    p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt;
  }
  state.particles = state.particles.filter((p) => p.age < p.life);
  for (const r of state.ripples) r.age += dt;
  state.ripples = state.ripples.filter((r) => r.age < r.life);

  const fishing = ['aim', 'cast', 'wait', 'bite', 'reel'].includes(state.mode);
  if (fishing && advanceClock(state, dt * 1.35) && state.mode !== 'reel') return ringBell();

  if (state.mode === 'aim') {
    if (state.charging) state.charge = clamp(state.charge + dt / 1.05, 0, 1);
    state.rodAim = -0.95 + clamp((state.aimX - 430) / 800, 0, 1) * 0.55;
    state.lean *= 0.9;
  } else if (state.mode === 'cast' && castAnim) {
    castAnim.t += dt / 0.85;
    const t = clamp(castAnim.t, 0, 1);
    state.bobber.x = castAnim.fromX + (castAnim.toX - castAnim.fromX) * t;
    state.bobber.y = castAnim.fromY + (castAnim.toY - castAnim.fromY) * t - Math.sin(t * Math.PI) * 150;
    if (castAnim.t >= 1) { castAnim = null; landBobber(); }
  } else if (state.mode === 'wait') {
    state.bobber.y = state.surfaceY;
    state.bobber.x = clamp(state.bobber.x + tideAt(state.clock).drift * dt, 400, 1240);
    const nibbleWindow = state.time > state.nibbleAt && state.time < state.nibbleAt + 0.85;
    if (nibbleWindow && !state.nibbling) { sfx.nibble(); state.ripples.push({ x: state.bobber.x, age: 0, life: 0.9 }); }
    state.nibbling = nibbleWindow;
    if (state.time >= state.biteAt) {
      state.mode = 'bite'; state.nibbling = false;
      state.biteEnds = state.time + (state.pendingSpecies.rarity < 6 ? 0.72 : 0.95);
      splash(state.bobber.x, state.surfaceY, 14);
      sfx.bite();
    }
  } else if (state.mode === 'bite') {
    state.bobber.y = state.surfaceY + 12;
    if (state.time > state.biteEnds) {
      state.escaped += 1;
      say('It spat the hook — strike on the plunge!');
      endCast();
    }
  } else if (state.mode === 'reel' && state.hooked) {
    updateReel(dt);
  }
}

function updateReel(dt) {
  const f = state.hooked;
  const strength = f.species.strength * (0.72 + f.kg / 9);
  if (state.time >= state.surgeAt) {
    state.surge = 0.65 + state.rng() * 0.35;
    state.surgeAt = state.time + 1.7 + state.rng() * 1.5;
    f.dir = state.rng() < 0.72 ? 1 : -1;
    splash(f.x, state.surfaceY, 10);
  }
  state.surge = Math.max(0, state.surge - dt);
  const leanTarget = (held.right ? 1 : 0) - (held.left ? 1 : 0);
  state.lean += (leanTarget - state.lean) * dt * 7;
  const following = Math.sign(state.lean) === f.dir && Math.abs(state.lean) > 0.4;
  const headroom = state.upgrades.rod ? 1.35 : 1;
  if (held.action) {
    const reelSpeed = (2.5 * (state.upgrades.reel ? 1.3 : 1)) / (0.65 + strength * 0.55);
    state.reelDist -= reelSpeed * dt * (state.surge > 0 ? 0.35 : 1);
    state.tension += ((state.surge > 0 ? 46 : 19) * strength / headroom - (following ? 13 : 0)) * dt;
    clickTimer -= dt;
    if (clickTimer <= 0) { sfx.reelClick(state.tension); clickTimer = 0.14; }
  } else {
    state.tension -= 42 * dt;
    state.reelDist += (state.surge > 0 ? 1.5 * strength : 0.32) * dt;
  }
  state.tension = clamp(state.tension, 4, 104);
  state.reelDist = clamp(state.reelDist, 0, 34);
  f.x = PIER_X + 90 + state.reelDist * 27;
  const targetY = state.surfaceY + 34 + clamp(state.reelDist / 30, 0, 1) * (depthY(state, f.species.depth) - state.surfaceY - 60);
  f.y += (targetY + Math.sin(state.time * 6.5) * 13 - f.y) * dt * 3.2;
  state.rodAim = -0.5 + state.lean * 0.22;
  if (state.tension >= 100) {
    state.escaped += 1;
    say('SNAP! The line gave way — ease off on surges.');
    sfx.snap(); splash(f.x, state.surfaceY, 24);
    endCast();
  } else if (state.reelDist <= 1.1) {
    landFish();
  }
}

// ---- input: mouse and keyboard drive the same verbs ----
function pressAction() {
  unlockAudio();
  if (state.mode === 'aim') { state.charging = true; state.charge = 0; }
  else if (state.mode === 'wait' || state.mode === 'bite') hookSet();
  held.action = true;
}
function releaseAction() {
  held.action = false;
  if (state.mode === 'aim' && state.charging) startCast();
}

function activateButton(id) {
  unlockAudio();
  if (id.startsWith('spot')) { state.spot = Number(id.slice(4)); state.swimmers = []; sfx.nibble(); }
  else if (id === 'bait') { state.bait = (state.bait + 1) % 4; sfx.nibble(); }
  else if (id === 'shop') { state.shopFrom = state.mode; state.mode = 'shop'; state.bobber = null; }
  else if (id === 'closeShop') state.mode = 'aim';
  else if (id === 'sell') {
    const gained = sellCreel(state);
    if (gained > 0) { say(`Sold the creel: +${gained} coins`); sfx.coin(); }
  } else if (id.startsWith('buy:')) {
    if (buyUpgrade(state, id.slice(4))) { say('Gear fitted — feel the difference'); sfx.coin(); }
    else sfx.deny();
  } else if (id === 'keep') {
    state.lastCatch = null;
    if (state.clock >= 18 * 60) ringBell(); else state.mode = 'aim';
  } else if (id === 'nextDay') {
    sellCreel(state); nextDay(state);
    say(`Day ${state.day} — the tide is low and the market is hungry`, 3.4);
  }
}

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener('mousemove', (event) => {
  const p = canvasPos(event);
  state.aimX = clamp(p.x, 430, 1225);
});
canvas.addEventListener('mousedown', (event) => {
  const p = canvasPos(event);
  const hit = getButtons(state).find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (hit) { activateButton(hit.id); return; }
  pressAction();
});
window.addEventListener('mouseup', releaseAction);

window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === ' ' || key === 'enter') {
    event.preventDefault();
    if (state.mode === 'catch') activateButton('keep');
    else if (state.mode === 'dayend') activateButton('nextDay');
    else pressAction();
  }
  else if (key === 'a' || key === 'arrowleft') held.left = true;
  else if (key === 'd' || key === 'arrowright') held.right = true;
  else if (['1', '2', '3'].includes(key) && state.mode === 'aim') activateButton(`spot${Number(key) - 1}`);
  else if (key === 'q' && state.mode === 'aim') activateButton('bait');
  else if (key === 'w' || key === 'arrowup') state.depth = clamp(state.depth - 1, 1, 4);
  else if (key === 's' || key === 'arrowdown') state.depth = clamp(state.depth + 1, 1, 4);
  else if (key === 'b') {
    if (state.mode === 'aim' || state.mode === 'wait') activateButton('shop');
    else if (state.mode === 'shop') activateButton('closeShop');
  }
  else if (key === 'escape' && state.mode === 'shop') activateButton('closeShop');
});
window.addEventListener('keyup', (event) => {
  const key = event.key.toLowerCase();
  if (key === ' ' || key === 'enter') releaseAction();
  if (key === 'a' || key === 'arrowleft') held.left = false;
  if (key === 'd' || key === 'arrowright') held.right = false;
});
canvas.addEventListener('wheel', (event) => {
  event.preventDefault();
  state.depth = clamp(state.depth + (event.deltaY > 0 ? 1 : -1), 1, 4);
}, { passive: false });

let last = performance.now();
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.05);
  last = now;
  update(dt);
  drawFrame(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
