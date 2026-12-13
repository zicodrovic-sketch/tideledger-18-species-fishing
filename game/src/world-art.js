// world-art.js — the harbour itself: sky that warms toward evening, three
// spot backdrops (pier crates, mangrove roots, breakwater lighthouse), the
// cross-section water with its four depth bands, and the fisher with a rod
// that bends under load. Pure drawing; all state lives in game-state.js.

import { SPOTS } from './config.js';
import { clamp, lerp } from './rng.js';

export const W = 1280, H = 800;
export const PIER_X = 292;            // deck edge the fisher stands on
export const FISHER = { x: 228, y: 300 };

function gradient(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [t, c] of stops) g.addColorStop(t, c);
  return g;
}

export function drawSky(ctx, state) {
  const spot = SPOTS[state.spot];
  const dayT = clamp((state.clock - 360) / 720, 0, 1);      // 06:00 -> 18:00
  ctx.fillStyle = gradient(ctx, 0, 0, 0, state.surfaceY, [[0, spot.sky[0]], [1, spot.sky[1]]]);
  ctx.fillRect(0, 0, W, state.surfaceY + 2);
  // sun travels the arc and fattens toward the market bell
  const sunX = lerp(180, 1120, dayT), sunY = 250 - Math.sin(dayT * Math.PI) * 165;
  const sunR = lerp(34, 52, Math.abs(dayT - 0.5) * 2);
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, sunR * 3.4);
  glow.addColorStop(0, 'rgba(255,214,120,0.85)'); glow.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = glow; ctx.fillRect(sunX - sunR * 3.4, sunY - sunR * 3.4, sunR * 6.8, sunR * 6.8);
  ctx.fillStyle = '#ffd873';
  ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(sunX, sunY, sunR * 0.78, 0, Math.PI * 2); ctx.fill();
  // drifting clouds
  ctx.fillStyle = 'rgba(255,252,244,0.88)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 317 + state.time * (6 + i * 2)) % (W + 260)) - 130;
    const cy = 66 + (i % 3) * 42, s = 0.8 + (i % 3) * 0.28;
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [8, -14, 26]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx * s, cy + dy * s, r * s * 1.5, r * s * 0.62, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  // gulls
  ctx.strokeStyle = 'rgba(40,60,80,0.75)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const gx = ((i * 401 + state.time * 22) % (W + 120)) - 60;
    const gy = 96 + i * 30 + Math.sin(state.time * 1.6 + i * 2) * 7;
    const flap = Math.sin(state.time * 7 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(gx - 13, gy + flap); ctx.quadraticCurveTo(gx - 4, gy - 5, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 5, gx + 13, gy + flap);
    ctx.stroke();
  }
  drawBackdrop(ctx, state);
}

function drawBackdrop(ctx, state) {
  const base = state.surfaceY;
  if (state.spot === 0) {
    // harbour skyline + moored boats + market awnings
    ctx.fillStyle = 'rgba(96,74,88,0.55)';
    const towers = [[560, 120], [640, 168], [730, 96], [820, 150], [930, 112], [1030, 176], [1140, 128]];
    for (const [x, h] of towers) ctx.fillRect(x, base - h, 62, h);
    ctx.fillStyle = 'rgba(255,226,150,0.8)';
    for (let i = 0; i < 26; i++) ctx.fillRect(575 + (i * 53) % 620, base - 40 - (i * 37) % 120, 7, 9);
    for (const [x, c] of [[700, '#c2543a'], [880, '#2f7f7a'], [1060, '#d9a441']]) {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.moveTo(x, base - 4); ctx.lineTo(x + 92, base - 4);
      ctx.lineTo(x + 76, base + 14); ctx.lineTo(x + 16, base + 14); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(70,50,40,0.8)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x + 46, base - 4); ctx.lineTo(x + 46, base - 74); ctx.stroke();
      ctx.fillStyle = 'rgba(255,250,235,0.92)';
      ctx.beginPath(); ctx.moveTo(x + 49, base - 72); ctx.lineTo(x + 49, base - 10); ctx.lineTo(x + 82, base - 10); ctx.closePath(); ctx.fill();
    }
  } else if (state.spot === 1) {
    // mangrove canopy + arching roots
    for (let i = 0; i < 7; i++) {
      const x = 430 + i * 138;
      ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, base + 26); ctx.quadraticCurveTo(x + 14, base - 90, x + 4, base - 168); ctx.stroke();
      ctx.lineWidth = 5;
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(x, base + 30);
        ctx.quadraticCurveTo(x + s * 44, base - 16, x + s * 20, base - 74); ctx.stroke();
      }
      ctx.fillStyle = i % 2 ? 'rgba(46,110,66,0.92)' : 'rgba(62,132,76,0.92)';
      for (const [dx, dy, r] of [[0, -196, 58], [-46, -168, 42], [48, -172, 44]]) {
        ctx.beginPath(); ctx.ellipse(x + dx, base + dy, r * 1.25, r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else {
    // breakwater rocks + striped lighthouse
    ctx.fillStyle = '#5d6672';
    for (let i = 0; i < 9; i++) {
      const x = 640 + i * 76, h = 34 + ((i * 37) % 44);
      ctx.beginPath(); ctx.moveTo(x, base + 8); ctx.lineTo(x + 34, base - h); ctx.lineTo(x + 78, base + 8); ctx.closePath(); ctx.fill();
    }
    const lx = 1152;
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#f4efe2' : '#c23b4e';
      const wdt = 54 - i * 4;
      ctx.fillRect(lx - wdt / 2, base - 42 - i * 32, wdt, 32);
    }
    ctx.fillStyle = '#2c3542'; ctx.fillRect(lx - 20, base - 232, 40, 30);
    ctx.fillStyle = '#ffe9a3'; ctx.beginPath(); ctx.arc(lx, base - 217, 11, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(lx - 26, base - 232); ctx.lineTo(lx, base - 260); ctx.lineTo(lx + 26, base - 232); ctx.closePath(); ctx.fill();
  }
}

export function drawWater(ctx, state) {
  const spot = SPOTS[state.spot];
  const top = state.surfaceY;
  ctx.fillStyle = gradient(ctx, 0, top, 0, H, [[0, spot.water[0]], [0.55, spot.water[1]], [1, '#081f33']]);
  ctx.fillRect(0, top, W, H - top);
  // sun glitter path
  ctx.fillStyle = 'rgba(255,220,140,0.16)';
  for (let i = 0; i < 34; i++) {
    const gx = 480 + ((i * 97 + Math.sin(state.time * 2 + i) * 26) % 680);
    const gy = top + 8 + (i * 23) % 120;
    ctx.fillRect(gx, gy, 22 + (i % 4) * 9, 3);
  }
  // depth bands the player fishes through
  ctx.font = '700 13px system-ui, sans-serif'; ctx.textAlign = 'left';
  for (let d = 1; d <= 4; d++) {
    const y = depthY(state, d);
    ctx.strokeStyle = state.depth === d ? 'rgba(255,232,150,0.5)' : 'rgba(255,255,255,0.13)';
    ctx.lineWidth = state.depth === d ? 2 : 1;
    ctx.setLineDash([7, 9]);
    ctx.beginPath(); ctx.moveTo(PIER_X + 8, y); ctx.lineTo(W - 14, y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = state.depth === d ? '#ffe896' : 'rgba(220,240,250,0.55)';
    ctx.fillText(['', 'SURFACE', 'MID-WATER', 'DEEP', 'BOTTOM'][d], W - 118, y - 7);
  }
  // light rays + rising bubbles
  ctx.fillStyle = 'rgba(190,230,250,0.07)';
  for (let i = 0; i < 5; i++) {
    const x = 420 + i * 180 + Math.sin(state.time * 0.4 + i) * 18;
    ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + 54, top); ctx.lineTo(x + 150, H); ctx.lineTo(x + 60, H); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(220,245,255,0.5)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 22; i++) {
    const bx = 340 + ((i * 173) % 900);
    const by = H - ((state.time * (14 + i % 5 * 4) + i * 61) % (H - top - 30));
    ctx.beginPath(); ctx.arc(bx, by, 2 + (i % 3), 0, Math.PI * 2); ctx.stroke();
  }
  drawSeabed(ctx, state);
  // animated surface line
  ctx.strokeStyle = 'rgba(240,252,255,0.9)'; ctx.lineWidth = 3; ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = top + Math.sin(x * 0.03 + state.time * 2.6) * 3.2;
    x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function drawSeabed(ctx, state) {
  ctx.fillStyle = state.spot === 1 ? '#3d4a33' : '#c9b183';
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 64) ctx.lineTo(x, 742 + Math.sin(x * 0.012 + state.spot * 2) * 13);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  // kelp / reeds swaying
  for (let i = 0; i < 16; i++) {
    const x = 330 + i * 60 + (i % 3) * 17;
    const hgt = 52 + (i * 29) % 74;
    ctx.strokeStyle = i % 3 ? 'rgba(46,140,96,0.85)' : 'rgba(214,120,90,0.9)';
    ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, 756);
    ctx.quadraticCurveTo(x + Math.sin(state.time * 1.4 + i) * 13, 756 - hgt * 0.6,
      x + Math.sin(state.time * 1.4 + i + 0.7) * 20, 756 - hgt);
    ctx.stroke();
  }
  // rocks + shells + a sunken crate with the day's spare bait
  ctx.fillStyle = '#6d7680';
  for (const [x, r] of [[430, 30], [760, 40], [1080, 34]]) {
    ctx.beginPath(); ctx.ellipse(x, 752, r * 1.5, r * 0.62, 0, Math.PI, 0); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,240,220,0.9)';
  for (let i = 0; i < 9; i++) {
    ctx.beginPath(); ctx.arc(380 + i * 105, 768 + (i % 3) * 8, 6, Math.PI, 0); ctx.fill();
  }
}

export function depthY(state, depth) {
  return state.surfaceY + 46 + (depth - 1) * 104;
}

// The pier, crates, bucket of caught fish, and the fisher. Returns rod tip.
export function drawPierAndFisher(ctx, state) {
  const deckY = 302;
  // posts + deck planks
  ctx.fillStyle = '#5e4630';
  for (const x of [26, 118, 210, 272]) ctx.fillRect(x, deckY, 16, 210);
  ctx.fillStyle = '#8a6844'; ctx.fillRect(0, deckY - 14, PIER_X + 22, 16);
  ctx.fillStyle = '#77572f';
  for (let x = 4; x < PIER_X + 18; x += 34) ctx.fillRect(x, deckY - 14, 3, 16);
  // crates, coiled rope, bait bucket, catch bucket
  ctx.fillStyle = '#a97c4c'; ctx.fillRect(28, deckY - 58, 52, 44); ctx.fillRect(88, deckY - 44, 42, 30);
  ctx.strokeStyle = '#7d5a33'; ctx.lineWidth = 3;
  ctx.strokeRect(28, deckY - 58, 52, 44); ctx.strokeRect(88, deckY - 44, 42, 30);
  ctx.strokeStyle = '#d9c49a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(158, deckY - 20, 24, 8, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(158, deckY - 26, 17, 6, 0, 0, Math.PI * 2); ctx.stroke();
  // catch bucket with tails poking out, count grows with the log
  ctx.fillStyle = '#2f7f7a';
  ctx.beginPath(); ctx.moveTo(262, deckY - 46); ctx.lineTo(304, deckY - 46);
  ctx.lineTo(298, deckY - 14); ctx.lineTo(268, deckY - 14); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#bfe3ea'; ctx.fillRect(262, deckY - 50, 42, 7);
  const tails = Math.min(4, state.log.length);
  for (let i = 0; i < tails; i++) {
    ctx.fillStyle = ['#e8b93c', '#7fa6b8', '#c23b4e', '#3aa655'][i];
    const tx = 270 + i * 9;
    ctx.beginPath(); ctx.moveTo(tx, deckY - 48); ctx.lineTo(tx - 5, deckY - 66);
    ctx.lineTo(tx + 7, deckY - 64); ctx.closePath(); ctx.fill();
  }

  const f = FISHER, lean = state.lean || 0;
  const hipY = deckY - 58, shoulderY = deckY - 112;
  ctx.lineCap = 'round';
  // legs + boots
  ctx.strokeStyle = '#33475c'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(f.x, hipY); ctx.lineTo(f.x - 16, deckY - 16); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(f.x + 4, hipY); ctx.lineTo(f.x + 26, deckY - 16); ctx.stroke();
  ctx.fillStyle = '#22303f';
  ctx.fillRect(f.x - 28, deckY - 20, 24, 9); ctx.fillRect(f.x + 16, deckY - 20, 26, 9);
  // jacket torso leaning into the fight
  ctx.strokeStyle = '#c2543a'; ctx.lineWidth = 24;
  ctx.beginPath(); ctx.moveTo(f.x, hipY); ctx.lineTo(f.x + 8 + lean * 14, shoulderY); ctx.stroke();
  ctx.strokeStyle = '#e8dcc2'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(f.x + 3 + lean * 8, hipY - 8); ctx.lineTo(f.x + 10 + lean * 14, shoulderY + 6); ctx.stroke();
  // head + wide hat + scarf
  const hx = f.x + 12 + lean * 16, hy = shoulderY - 24;
  ctx.fillStyle = '#e8b58c'; ctx.beginPath(); ctx.arc(hx, hy, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath(); ctx.ellipse(hx, hy - 9, 27, 7, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(hx, hy - 15, 15, 10, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#2f7f7a'; ctx.fillRect(hx - 13, hy + 10, 26, 9);
  ctx.fillStyle = '#22303f'; ctx.beginPath(); ctx.arc(hx + 7, hy - 1, 2.4, 0, Math.PI * 2); ctx.fill();

  // rod: grip at hands, tip bends with tension / cast charge
  const grip = { x: f.x + 34 + lean * 12, y: shoulderY + 26 };
  const bend = (state.tension || 0) / 100 * 46 + (state.charge || 0) * 26;
  const aim = state.rodAim ?? -0.62;                       // radians, up-right
  const rodLen = 252;
  const tip = {
    x: grip.x + Math.cos(aim) * rodLen - bend * 0.55,
    y: grip.y + Math.sin(aim) * rodLen + bend,
  };
  ctx.strokeStyle = '#c2543a'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(f.x + 8 + lean * 14, shoulderY + 8); ctx.lineTo(grip.x, grip.y); ctx.stroke();
  ctx.strokeStyle = '#4a3421'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(grip.x - 22, grip.y + 16);
  ctx.quadraticCurveTo(grip.x + Math.cos(aim) * rodLen * 0.55, grip.y + Math.sin(aim) * rodLen * 0.55 + bend * 0.3, tip.x, tip.y);
  ctx.stroke();
  // reel spool
  ctx.fillStyle = '#d9a441'; ctx.beginPath(); ctx.arc(grip.x + 8, grip.y + 13, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6420'; ctx.beginPath(); ctx.arc(grip.x + 8, grip.y + 13, 4, 0, Math.PI * 2); ctx.fill();
  return tip;
}

// Fishing line from rod tip to a point, sagging when slack, straight + red
// when the tension is about to snap it.
export function drawLine(ctx, tip, x, y, tension = 0, time = 0) {
  const sag = Math.max(0, 70 - tension * 0.85);
  const mx = (tip.x + x) / 2, my = Math.max(tip.y, y) + sag * 0.4;
  ctx.strokeStyle = tension > 82 ? '#ff5a4e' : 'rgba(248,252,255,0.92)';
  ctx.lineWidth = tension > 82 ? 2.6 : 1.8;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(mx + Math.sin(time * 3) * (sag * 0.05), my, x, y);
  ctx.stroke();
}

export function drawBobber(ctx, x, y, dip = 0) {
  ctx.save(); ctx.translate(x, y + dip);
  ctx.fillStyle = '#f4efe2'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#d63a2e'; ctx.beginPath(); ctx.arc(0, 0, 10, Math.PI, 0); ctx.fill();
  ctx.fillRect(-2, -19, 4, 11);
  ctx.fillStyle = '#ffd873'; ctx.beginPath(); ctx.arc(0, -20, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawRain(ctx, state) {
  ctx.strokeStyle = 'rgba(210,235,250,0.55)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const x = (i * 149 + state.time * 420) % (W + 80) - 40;
    const y = (i * 97 + state.time * 640) % H;
    ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 22);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(70,90,110,0.18)'; ctx.fillRect(0, 0, W, H);
}
