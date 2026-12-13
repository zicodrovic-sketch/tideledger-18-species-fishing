// audio.js — every sound is synthesized with WebAudio on the first user
// gesture: cast whoosh, splash, nibble ticks, the true-bite alarm, reel
// clicks under tension, and the market bell. No audio files, no network.

let ctx = null;

export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain = 0.1, cutoff = 900, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = cutoff;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  cast()   { noiseBurst(0.35, 0.06, 1600); tone(700, 0.3, 'sine', 0.03, 240); },
  splash() { noiseBurst(0.28, 0.14, 700); tone(320, 0.18, 'sine', 0.05, 120); },
  nibble() { tone(1150, 0.06, 'triangle', 0.05); },
  bite()   { tone(880, 0.14, 'square', 0.07); tone(1320, 0.2, 'square', 0.07, null, 0.12); noiseBurst(0.2, 0.1, 900); },
  hook()   { tone(520, 0.12, 'triangle', 0.1, 980); },
  reelClick(tension) { tone(1500 + tension * 9, 0.03, 'square', 0.025); },
  snap()   { noiseBurst(0.12, 0.16, 3000); tone(1400, 0.25, 'sawtooth', 0.06, 200); },
  catchJingle(rare) {
    [523, 659, 784].forEach((f, i) => tone(f, 0.22, 'triangle', 0.1, null, i * 0.11));
    if (rare) [1046, 1318].forEach((f, i) => tone(f, 0.3, 'triangle', 0.1, null, 0.36 + i * 0.13));
  },
  coin()   { tone(1568, 0.09, 'square', 0.05); tone(2093, 0.16, 'square', 0.05, null, 0.07); },
  bell()   { tone(659, 1.1, 'sine', 0.14); tone(988, 0.9, 'sine', 0.06); tone(659, 1.1, 'sine', 0.12, null, 0.55); },
  deny()   { tone(196, 0.18, 'square', 0.06); },
};
