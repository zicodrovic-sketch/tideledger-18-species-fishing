// fish-art.js — procedural fish portraits. Each of the 18 species is drawn
// from its config row: body shape (slim / round / cat / eel), pattern
// (stripe / spots / bands / plain) and its three colours, so a Golden
// Trevally never looks like a Jade Catfish. Used for swimming shadows, the
// hooked fighter, the catch card and the log/shop rows.

// Draw one fish centred at (x, y), `size` px long, facing `dir` (+1 right).
// `wiggle` bends the tail; `alpha` fades distant shadows.
export function drawFish(ctx, species, x, y, size, dir = 1, wiggle = 0, alpha = 1) {
  const [body, belly, fin] = species.colors;
  const L = size, H = size * (species.shape === 'round' ? 0.52 : species.shape === 'eel' ? 0.2 : 0.38);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = alpha;
  const bend = Math.sin(wiggle) * L * 0.06;

  // tail fin
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.36, 0);
  ctx.lineTo(-L * 0.58, -H * 0.62 + bend);
  ctx.lineTo(-L * 0.52, bend * 0.6);
  ctx.lineTo(-L * 0.58, H * 0.62 + bend);
  ctx.closePath(); ctx.fill();

  // dorsal fin
  ctx.beginPath();
  ctx.moveTo(-L * 0.18, -H * 0.42);
  ctx.quadraticCurveTo(L * 0.02, -H * 0.95, L * 0.24, -H * 0.4);
  ctx.closePath(); ctx.fill();

  // body
  const grad = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
  grad.addColorStop(0, body); grad.addColorStop(0.62, body); grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  if (species.shape === 'eel') {
    ctx.moveTo(-L * 0.5, bend);
    ctx.quadraticCurveTo(0, -H * 1.1 + bend * 0.4, L * 0.5, 0);
    ctx.quadraticCurveTo(0, H * 1.1, -L * 0.5, bend);
  } else {
    ctx.moveTo(-L * 0.42, 0);
    ctx.quadraticCurveTo(-L * 0.05, -H * 0.72, L * 0.34, -H * 0.3);
    ctx.quadraticCurveTo(L * 0.54, 0, L * 0.34, H * 0.3);
    ctx.quadraticCurveTo(-L * 0.05, H * 0.72, -L * 0.42, 0);
  }
  ctx.closePath(); ctx.fill();
  ctx.clip();

  // pattern, clipped to the body
  ctx.fillStyle = fin;
  ctx.globalAlpha = alpha * 0.55;
  if (species.pattern === 'stripe') {
    ctx.fillRect(-L * 0.5, -H * 0.16, L, H * 0.3);
  } else if (species.pattern === 'bands') {
    for (const bx of [-0.26, -0.02, 0.22]) ctx.fillRect(L * bx, -H * 0.7, L * 0.11, H * 1.4);
  } else if (species.pattern === 'spots') {
    const spots = [[-0.3, -0.18], [-0.12, 0.14], [0.02, -0.24], [0.16, 0.1], [-0.2, 0.3], [0.28, -0.12]];
    for (const [sx, sy] of spots) {
      ctx.beginPath(); ctx.arc(L * sx, H * sy, L * 0.055, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = alpha;

  // gill curve + pectoral fin
  ctx.strokeStyle = fin; ctx.lineWidth = Math.max(1.5, L * 0.02);
  ctx.beginPath(); ctx.arc(L * 0.22, 0, H * 0.42, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(L * 0.08, H * 0.18);
  ctx.quadraticCurveTo(-L * 0.08, H * 0.62 + bend * 0.5, L * 0.2, H * 0.44);
  ctx.closePath(); ctx.fill();

  // catfish whiskers
  if (species.shape === 'cat') {
    ctx.strokeStyle = belly; ctx.lineWidth = Math.max(1.5, L * 0.018);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(L * 0.46, H * 0.12 * s);
      ctx.quadraticCurveTo(L * 0.72, H * 0.3 * s, L * 0.86, H * 0.12 * s);
      ctx.stroke();
    }
  }

  // eye + mouth
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(L * 0.34, -H * 0.14, L * 0.055, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14202a';
  ctx.beginPath(); ctx.arc(L * 0.36, -H * 0.14, L * 0.03, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,32,42,0.65)'; ctx.lineWidth = Math.max(1.5, L * 0.016);
  ctx.beginPath(); ctx.arc(L * 0.47, H * 0.08, L * 0.05, 0.4, 2.4); ctx.stroke();
  ctx.restore();
}

// A soft silhouette for fish still deciding whether your bait is worth it.
export function drawFishShadow(ctx, species, x, y, size, dir, wiggle) {
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  drawFish(ctx, { ...species, colors: ['#0d3049', '#0d3049', '#0d3049'], pattern: 'plain' },
    x, y, size, dir, wiggle, 0.5);
  ctx.restore();
}
