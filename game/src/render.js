// render.js — one frame of TideLedger: harbour, water, swimmers, the line
// and whatever is on the end of it, then the interface that stays out of the
// water — clock/tide/orders up top, spot/bait/depth at the side, tension
// where your eyes already are. Catch card, shop ledger and day-end bell
// are drawn here too; buttons are declared once and shared with input.

import { BAITS, DEPTH_NAMES, SPOTS, UPGRADES } from './config.js';
import { drawFish, drawFishShadow } from './fish-art.js';
import { dayWorth, rarityLabel, tideAt, weatherAt } from './game-state.js';
import { clamp, formatClock, formatKg } from './rng.js';
import { H, W, depthY, drawBobber, drawLine, drawPierAndFisher, drawRain, drawSky, drawWater } from './world-art.js';

const INK = '#17303f', PAPER = 'rgba(252,248,236,0.94)', GOLD = '#d9a441', TEAL = '#2f7f7a', RED = '#c23b2e';

function panel(ctx, x, y, w, h, r = 14) {
  ctx.fillStyle = PAPER;
  ctx.strokeStyle = 'rgba(23,48,63,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); ctx.stroke();
}
function text(ctx, str, x, y, size = 17, color = INK, weight = 700, align = 'left') {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

// Clickable regions, rebuilt from state each frame; main.js hit-tests these.
export function getButtons(state) {
  const b = [];
  if (state.mode === 'aim' || state.mode === 'wait') {
    SPOTS.forEach((s, i) => b.push({ id: `spot${i}`, x: 18, y: 118 + i * 44, w: 224, h: 38 }));
    b.push({ id: 'bait', x: 18, y: 262, w: 224, h: 38 });
    b.push({ id: 'shop', x: 1046, y: 724, w: 216, h: 52 });
  }
  if (state.mode === 'catch') b.push({ id: 'keep', x: 742, y: 520, w: 300, h: 56 });
  if (state.mode === 'shop') {
    b.push({ id: 'sell', x: 120, y: 656, w: 340, h: 58 });
    b.push({ id: 'closeShop', x: 492, y: 656, w: 220, h: 58 });
    UPGRADES.forEach((u, i) => b.push({ id: `buy:${u.id}`, x: 770, y: 238 + i * 96, w: 390, h: 84 }));
  }
  if (state.mode === 'dayend') b.push({ id: 'nextDay', x: 490, y: 640, w: 300, h: 60 });
  return b;
}

function drawButton(ctx, x, y, w, h, label, sub, active, disabled) {
  ctx.fillStyle = disabled ? 'rgba(160,160,150,0.85)' : active ? TEAL : 'rgba(252,248,236,0.95)';
  ctx.strokeStyle = 'rgba(23,48,63,0.4)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 11); ctx.fill(); ctx.stroke();
  text(ctx, label, x + 14, y + (sub ? 24 : h / 2 + 7), 17, active ? '#ffffff' : INK, 800);
  if (sub) text(ctx, sub, x + 14, y + h - 9, 13.5, active ? '#d8f0ea' : '#5a6b74', 600);
}

export function drawFrame(ctx, state) {
  drawSky(ctx, state);
  drawWater(ctx, state);
  // curious swimmers under the surface
  for (const s of state.swimmers) {
    drawFishShadow(ctx, s.species, s.x, s.y, s.size, s.dir, state.time * 6 + s.phase);
  }
  const tip = drawPierAndFisher(ctx, state);
  drawLineAndCatch(ctx, state, tip);
  drawParticles(ctx, state);
  if (weatherAt(state.clock).rain) drawRain(ctx, state);
  drawHud(ctx, state);
  if (state.mode === 'catch') drawCatchCard(ctx, state);
  if (state.mode === 'shop') drawShop(ctx, state);
  if (state.mode === 'dayend') drawDayEnd(ctx, state);
}

function drawLineAndCatch(ctx, state, tip) {
  const b = state.bobber;
  if (state.mode === 'aim') {
    // aim ring on the water + dotted cast arc preview
    const tx = state.aimX, ty = state.surfaceY;
    ctx.strokeStyle = 'rgba(255,240,180,0.95)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(tx, ty + 4, 34 + Math.sin(state.time * 4) * 4, 10, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffe896'; ctx.beginPath(); ctx.arc(tx, ty + 4, 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.setLineDash([4, 9]); ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + tx) / 2, Math.min(tip.y, ty) - 130 - state.charge * 90, tx, ty);
    ctx.stroke(); ctx.setLineDash([]);
    drawLine(ctx, tip, tip.x + 6, tip.y + 34, 0, state.time);
    drawBobber(ctx, tip.x + 6, tip.y + 44);
    if (state.charging || state.charge > 0.02) {
      panel(ctx, 470, 676, 340, 46);
      text(ctx, 'CAST POWER', 488, 705, 15, INK, 800);
      ctx.fillStyle = '#e3dcc8'; ctx.beginPath(); ctx.roundRect(606, 688, 186, 20, 9); ctx.fill();
      ctx.fillStyle = state.charge > 0.85 ? RED : GOLD;
      ctx.beginPath(); ctx.roundRect(606, 688, 186 * clamp(state.charge, 0, 1), 20, 9); ctx.fill();
    }
  }
  if (b && (state.mode === 'cast' || state.mode === 'wait' || state.mode === 'bite')) {
    const hookY = state.mode === 'cast' ? b.y + 16 : depthY(state, state.depth);
    drawLine(ctx, tip, b.x, b.y, state.mode === 'bite' ? 55 : 8, state.time);
    if (state.mode !== 'cast') {
      ctx.strokeStyle = 'rgba(248,252,255,0.75)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + Math.sin(state.time * 2) * 5, hookY); ctx.stroke();
      // bait on the hook
      ctx.fillStyle = ['#f2e3b8', '#b8574a', '#f0a868', '#d98a6a'][state.bait];
      ctx.beginPath(); ctx.arc(b.x + Math.sin(state.time * 2) * 5, hookY + 6, 7, 0, Math.PI * 2); ctx.fill();
    }
    const dip = state.mode === 'bite' ? 15 : state.nibbling ? 6 + Math.sin(state.time * 26) * 3 : Math.sin(state.time * 3) * 2;
    drawBobber(ctx, b.x, b.y, dip);
    for (const r of state.ripples) {
      ctx.strokeStyle = `rgba(240,252,255,${0.75 * (1 - r.age / r.life)})`; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(r.x, state.surfaceY + 4, 12 + r.age * 62, 4 + r.age * 15, 0, 0, Math.PI * 2); ctx.stroke();
    }
    if (state.mode === 'bite') {
      const pulse = 1 + Math.sin(state.time * 16) * 0.14;
      ctx.save(); ctx.translate(b.x, b.y - 66); ctx.scale(pulse, pulse);
      ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.4; ctx.stroke();
      text(ctx, '!', 0, 13, 38, '#ffffff', 900, 'center');
      ctx.restore();
      ctx.fillStyle = 'rgba(160,32,24,0.92)';
      ctx.beginPath(); ctx.roundRect(b.x - 148, b.y - 132, 296, 36, 18); ctx.fill();
      text(ctx, 'TRUE BITE — HOOK IT!', b.x, b.y - 107, 21, '#ffffff', 900, 'center');
    } else if (state.nibbling) {
      text(ctx, 'nibble… wait for the plunge', b.x, b.y - 44, 16, '#ffffff', 800, 'center');
    }
  }
  if (state.mode === 'reel' && state.hooked) {
    const f = state.hooked;
    drawLine(ctx, tip, f.x + f.dir * f.size * 0.42, f.y - 4, state.tension, state.time);
    drawFish(ctx, f.species, f.x, f.y, f.size, f.dir, state.time * 13, 1);
    // spray where the fighter breaks the surface
    if (f.y < state.surfaceY + 46) {
      ctx.fillStyle = 'rgba(245,253,255,0.9)';
      for (let i = 0; i < 9; i++) {
        const px = f.x + Math.sin(i * 2.4 + state.time * 9) * f.size * 0.4;
        ctx.beginPath(); ctx.arc(px, state.surfaceY + 2 - Math.abs(Math.sin(i + state.time * 7)) * 22, 3.4, 0, Math.PI * 2); ctx.fill();
      }
    }
    drawTensionMeter(ctx, state, f);
  }
  if (state.mode === 'catch' && state.lastCatch) {
    // the landed fish, held up beside the pier, still dripping
    const e = state.lastCatch;
    drawLine(ctx, tip, 430, 300, 22, state.time);
    drawFish(ctx, e.species, 430, 348, 190, 1, state.time * 5, 1);
  }
}

function drawTensionMeter(ctx, state, f) {
  const x = 390, y = 700, w = 500;
  panel(ctx, x - 18, y - 44, w + 36, 96);
  text(ctx, `REELING: ${f.species.name.toUpperCase()}`, x, y - 16, 18, INK, 900);
  text(ctx, state.surge > 0 ? 'IT SURGES — EASE OFF!' : 'HOLD to reel · A/D follow it', x + w, y - 16, 15,
    state.surge > 0 ? RED : TEAL, 800, 'right');
  ctx.fillStyle = '#e3dcc8'; ctx.beginPath(); ctx.roundRect(x, y, w, 22, 10); ctx.fill();
  const t = clamp(state.tension, 0, 100) / 100;
  ctx.fillStyle = t > 0.82 ? RED : t > 0.58 ? '#e08a3c' : TEAL;
  ctx.beginPath(); ctx.roundRect(x, y, w * t, 22, 10); ctx.fill();
  ctx.fillStyle = 'rgba(23,48,63,0.55)'; ctx.fillRect(x + w * 0.82, y - 3, 3, 28);
  text(ctx, 'LINE TENSION', x, y + 42, 13, '#5a6b74', 800);
  text(ctx, `${Math.round(state.reelDist)} m to the pier`, x + w, y + 42, 14, INK, 800, 'right');
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    ctx.globalAlpha = clamp(1 - p.age / p.life, 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, state) {
  // top bar: title, clock, tide, weather, coins, counted catch
  ctx.fillStyle = 'rgba(18,42,58,0.92)'; ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = GOLD; ctx.fillRect(0, 64, W, 4);
  text(ctx, 'TIDELEDGER', 20, 42, 30, '#ffe9a3', 900);
  text(ctx, '18 species · 3 tides · 1 market bell', 232, 40, 15.5, '#cfe6ef', 600);
  const tide = tideAt(state.clock), weather = weatherAt(state.clock);
  text(ctx, `DAY ${state.day}  ${formatClock(state.clock)}`, 618, 42, 25, '#ffffff', 900, 'center');
  text(ctx, `${tide.name} · ${weather.name}`, 618, 60, 12.5, '#a9cede', 700, 'center');
  text(ctx, `🪙 ${state.coins}`, 884, 42, 24, '#ffe9a3', 900, 'center');
  text(ctx, `CAUGHT ${state.log.length}`, 1052, 42, 24, '#ffffff', 900, 'center');
  text(ctx, `creel ${dayWorth(state).total} coins`, 1052, 60, 12.5, '#a9cede', 700, 'center');
  text(ctx, 'BELL 18:00', 1216, 42, 17, '#ffb59d', 900, 'center');

  if (['aim','wait','cast','bite'].includes(state.mode)) {
    panel(ctx, 12, 78, 236, 242);
    text(ctx, 'FISHING SPOT', 26, 106, 14, '#5a6b74', 900);
    SPOTS.forEach((s, i) => {
      drawButton(ctx, 18, 118 + i * 44, 224, 38, `${s.key}  ${s.name}`, null, state.spot === i, false);
    });
    text(ctx, 'BAIT  (Q to change)', 26, 256, 14, '#5a6b74', 900);
    drawButton(ctx, 18, 262, 224, 38, `Bait: ${BAITS[state.bait].name}`, null, false, false);
    // depth selector under the panel
    panel(ctx, 12, 330, 236, 118);
    text(ctx, 'HOOK DEPTH  (W/S)', 26, 358, 14, '#5a6b74', 900);
    for (let d = 1; d <= 4; d++) {
      const y = 368 + (d - 1) * 19;
      ctx.fillStyle = state.depth === d ? GOLD : '#d8d2bd';
      ctx.beginPath(); ctx.roundRect(26, y, 120, 13, 6); ctx.fill();
      text(ctx, DEPTH_NAMES[d - 1], 156, y + 12, 12.5, state.depth === d ? INK : '#7a8891', 800);
    }
    // market orders, right side
    panel(ctx, 1012, 78, 256, 196);
    text(ctx, 'MARKET ORDERS', 1028, 106, 16, INK, 900);
    state.orders.forEach((o, i) => {
      const y = 138 + i * 46;
      text(ctx, o.done ? `✓ ${o.buyer}` : o.buyer, 1028, y, 15.5, o.done ? TEAL : INK, 800);
      text(ctx, `+${o.bonus}`, 1252, y, 15.5, GOLD, 900, 'right');
      text(ctx, `${o.want}   ${o.got}/${o.count}`, 1028, y + 20, 13.5, '#5a6b74', 600);
    });
    drawButton(ctx, 1046, 724, 216, 52, 'MARKET & LEDGER (B)', null, false, false);
  }

  // bottom hint strip, always telling the player the next verb
  const hints = {
    aim: 'MOUSE aim · HOLD mouse/Space to charge · RELEASE to cast · 1/2/3 spot · Q bait · W/S depth · B market',
    cast: '…the bobber flies…',
    wait: 'Watch the bobber: small dips are nibbles — only the big plunge with ! is a true bite. W/S changes depth.',
    bite: 'SPACE / CLICK — HOOK IT NOW!',
    reel: 'HOLD Space/mouse to reel · RELEASE when it surges · A/D lean with the fish · red tension snaps the line',
    catch: 'SPACE / click KEEP to log it and cast again',
    shop: 'Sell the creel, buy gear, then back to the water before the 18:00 bell',
    dayend: 'The market bell has rung — see what the day was worth',
  };
  ctx.fillStyle = 'rgba(18,42,58,0.88)'; ctx.fillRect(0, H - 38, W, 38);
  text(ctx, hints[state.mode] || '', W / 2, H - 13, 16, '#eaf4f8', 700, 'center');
  if (state.message && state.time < state.messageUntil) {
    ctx.font = '900 26px system-ui, sans-serif';
    const wdt = ctx.measureText(state.message).width + 44;
    panel(ctx, W / 2 - wdt / 2, 82, wdt, 48);
    text(ctx, state.message, W / 2, 115, 26, INK, 900, 'center');
  }
}

function drawCatchCard(ctx, state) {
  const e = state.lastCatch;
  if (!e) return;
  const x = 700, y = 150, w = 384, h = 452;
  panel(ctx, x, y, w, h, 18);
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.roundRect(x, y, w, 52, 18); ctx.fill();
  ctx.fillRect(x, y + 34, w, 18);
  text(ctx, `✓ CATCH #${state.log.length} COUNTED`, x + w / 2, y + 36, 23, '#ffffff', 900, 'center');
  drawFish(ctx, e.species, x + w / 2, y + 140, 250, 1, state.time * 4, 1);
  text(ctx, e.species.name, x + w / 2, y + 228, 31, INK, 900, 'center');
  text(ctx, `${rarityLabel(e.species)} · ${formatKg(e.kg)}`, x + w / 2, y + 258, 18, TEAL, 800, 'center');
  text(ctx, `Market value  🪙 ${e.value}`, x + w / 2, y + 296, 21, INK, 800, 'center');
  if (e.orderBonus) text(ctx, `Order bonus  +🪙 ${e.orderBonus}`, x + w / 2, y + 326, 18, '#9a7414', 800, 'center');
  text(ctx, `Creel now: ${state.log.length} fish · ${dayWorth(state).total} coins`, x + w / 2, y + 362, 16.5, '#5a6b74', 700, 'center');
  drawButton(ctx, 742, 520, 300, 56, 'KEEP IT — CAST AGAIN', null, true, false);
}

function drawShop(ctx, state) {
  ctx.fillStyle = 'rgba(10,30,44,0.55)'; ctx.fillRect(0, 64, W, H - 64);
  panel(ctx, 84, 96, 1112, 640, 20);
  text(ctx, 'HARBOUR MARKET — CATCH LOG & LEDGER', 120, 146, 29, INK, 900);
  text(ctx, `🪙 ${state.coins} coins in pocket`, 1160, 146, 21, '#9a7414', 900, 'right');
  const worth = dayWorth(state);
  // log rows with little portraits
  if (!state.log.length) text(ctx, 'The creel is empty — the water is waiting.', 120, 210, 19, '#5a6b74', 700);
  state.log.slice(-8).forEach((e, i) => {
    const y = 196 + i * 52;
    ctx.fillStyle = i % 2 ? 'rgba(47,127,122,0.08)' : 'rgba(217,164,65,0.10)';
    ctx.beginPath(); ctx.roundRect(112, y - 30, 600, 46, 10); ctx.fill();
    drawFish(ctx, e.species, 168, y - 7, 82, 1, 1.2, 1);
    text(ctx, `${i + 1}. ${e.species.name}`, 224, y, 18.5, INK, 800);
    text(ctx, formatKg(e.kg), 520, y, 17, '#5a6b74', 700, 'right');
    text(ctx, `🪙 ${e.value}${e.orderBonus ? ` +${e.orderBonus}` : ''}`, 696, y, 18, '#9a7414', 900, 'right');
  });
  text(ctx, `Fish ${worth.fish}  +  order bonuses ${worth.bonuses}  =  DAY WORTH 🪙 ${worth.total}`,
    120, 640, 20, TEAL, 900);
  // upgrades
  text(ctx, 'GEAR THAT CHANGES THE CAST', 770, 196, 17, '#5a6b74', 900);
  UPGRADES.forEach((u, i) => {
    const owned = state.upgrades[u.id];
    drawButton(ctx, 770, 238 + i * 96, 390, 84,
      owned ? `✓ ${u.name}` : `${u.name} — 🪙 ${u.cost}`, u.note, owned, !owned && state.coins < u.cost);
  });
  drawButton(ctx, 120, 656, 340, 58, `SELL CREEL  +🪙 ${worth.total}`, null, true, worth.total === 0);
  drawButton(ctx, 492, 656, 220, 58, 'BACK TO WATER', null, false, false);
}

function drawDayEnd(ctx, state) {
  ctx.fillStyle = 'rgba(10,30,44,0.5)'; ctx.fillRect(0, 64, W, H - 64);
  panel(ctx, 330, 130, 620, 580, 20);
  text(ctx, 'THE MARKET BELL', 640, 196, 34, INK, 900, 'center');
  text(ctx, `Day ${state.day} is sold and settled`, 640, 230, 18, '#5a6b74', 700, 'center');
  const worth = dayWorth(state);
  const rows = [
    ['Fish caught & counted', `${worth.count}`],
    ['Fish sales', `🪙 ${worth.fish}`],
    ['Market order bonuses', `🪙 ${worth.bonuses}`],
    ['Escaped / snapped lines', `${state.escaped}`],
    ['Biggest fish of the day', formatKg(state.bestKg)],
    ['WHAT THE DAY WAS WORTH', `🪙 ${worth.total}`],
  ];
  rows.forEach(([label, value], i) => {
    const y = 292 + i * 52, last = i === rows.length - 1;
    if (last) { ctx.fillStyle = 'rgba(217,164,65,0.18)'; ctx.beginPath(); ctx.roundRect(380, y - 34, 520, 50, 12); ctx.fill(); }
    text(ctx, label, 404, y, last ? 21 : 19, INK, last ? 900 : 700);
    text(ctx, value, 876, y, last ? 25 : 20, last ? '#9a7414' : TEAL, 900, 'right');
  });
  drawButton(ctx, 490, 640, 300, 60, `START DAY ${state.day + 1} →`, null, true, false);
}
