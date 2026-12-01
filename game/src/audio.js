// Kebun Pusaka — audio.js
// Suara sintesis WebAudio — tanpa file audio, tanpa network.
// Siram (gemericik), panen (petik), koin (denting), tanam (duk), hujan,
// festival (fanfare kecil). M = bisu.

export function newAudio() {
  return { ctx: null, muted: false, rainNode: null };
}

function ensure(audio) {
  if (audio.ctx) return audio.ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    audio.ctx = new AC();
  } catch {
    audio.ctx = null;
  }
  return audio.ctx;
}

function tone(audio, freq, dur, type, vol, when) {
  const ctx = ensure(audio);
  if (!ctx || audio.muted) return;
  const t0 = ctx.currentTime + (when || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(audio, dur, vol, lowpass) {
  const ctx = ensure(audio);
  if (!ctx || audio.muted) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass || 1200;
  const gain = ctx.createGain();
  gain.gain.value = vol || 0.15;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start();
}

export function playSound(audio, name) {
  if (!audio || audio.muted) return;
  if (name === 'water') { noiseBurst(audio, 0.35, 0.2, 900); tone(audio, 320, 0.15, 'sine', 0.05, 0.05); }
  else if (name === 'plant') { tone(audio, 180, 0.12, 'triangle', 0.14); }
  else if (name === 'harvest') { tone(audio, 520, 0.1, 'triangle', 0.12); tone(audio, 780, 0.14, 'triangle', 0.1, 0.08); }
  else if (name === 'coin') { tone(audio, 880, 0.09, 'sine', 0.12); tone(audio, 1320, 0.16, 'sine', 0.1, 0.07); }
  else if (name === 'hoe') { noiseBurst(audio, 0.12, 0.18, 500); }
  else if (name === 'error') { tone(audio, 140, 0.18, 'square', 0.07); }
  else if (name === 'sleep') { tone(audio, 392, 0.3, 'sine', 0.08); tone(audio, 330, 0.4, 'sine', 0.08, 0.2); }
  else if (name === 'festival') {
    [523, 659, 784, 1047].forEach((f, i) => tone(audio, f, 0.22, 'triangle', 0.12, i * 0.12));
  } else if (name === 'click') { tone(audio, 660, 0.05, 'sine', 0.06); }
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  return audio.muted;
}

// Bisukan juga derau hujan bila sedang berbunyi.
export function muteAll(audio) {
  if (!audio.muted) toggleMute(audio);
  if (audio.rainNode) setRain(audio, false);
}

// Hujan: derau lembut berulang selama hujan turun di layar.
export function setRain(audio, on) {
  if (!audio) return;
  if (on && !audio.rainNode) {
    const ctx = ensure(audio);
    if (!ctx || audio.muted) return;
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * 0.25;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1400;
    const gain = ctx.createGain();
    gain.gain.value = 0.05;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
    audio.rainNode = { src, gain };
  } else if (!on && audio.rainNode) {
    try { audio.rainNode.src.stop(); } catch { /* sudah berhenti */ }
    audio.rainNode = null;
  }
}
