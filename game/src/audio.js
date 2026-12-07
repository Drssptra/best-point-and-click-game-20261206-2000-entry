// Tiny synthesized sound: rain, footsteps, pours, purrs and a ferry horn.
// No audio files — everything is WebAudio, started on the first click.
let ctx = null;
let muted = false;
let rainGain = null;

export function setMuted(value) {
  muted = value;
  if (rainGain) rainGain.gain.value = muted ? 0 : 0.035;
}
export function isMuted() { return muted; }

export function startAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const len = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; data[i] = last * 3.2; }
    const src = ctx.createBufferSource();
    src.buffer = buffer; src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 900;
    rainGain = ctx.createGain(); rainGain.gain.value = muted ? 0 : 0.035;
    src.connect(filter).connect(rainGain).connect(ctx.destination);
    src.start();
  } catch { ctx = null; }
}

function tone(freq, dur, type = 'sine', vol = 0.12, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

export function playSfx(name) {
  if (!ctx || muted) return;
  switch (name) {
    case 'step': tone(90 + Math.random() * 30, 0.07, 'triangle', 0.05); break;
    case 'look': tone(660, 0.09, 'sine', 0.06); break;
    case 'talk': tone(300, 0.08, 'triangle', 0.07, 380); tone(340, 0.08, 'triangle', 0.06, 300, 0.09); break;
    case 'pickup': tone(520, 0.1, 'triangle', 0.1, 780); break;
    case 'unlock': tone(240, 0.08, 'square', 0.05); tone(720, 0.14, 'triangle', 0.1, null, 0.09); break;
    case 'pour': tone(400, 0.5, 'sine', 0.07, 180); tone(900, 0.3, 'sine', 0.03, 500, 0.1); break;
    case 'snip': tone(1400, 0.05, 'square', 0.05, 700); tone(1400, 0.05, 'square', 0.05, 700, 0.14); break;
    case 'sputter': tone(200, 0.25, 'sawtooth', 0.05, 70); break;
    case 'ignite': tone(180, 0.4, 'sawtooth', 0.06, 620); tone(880, 0.5, 'sine', 0.08, 1180, 0.15); break;
    case 'purr': for (let i = 0; i < 6; i++) tone(55, 0.12, 'triangle', 0.14, 48, i * 0.16); break;
    case 'clunk': tone(120, 0.18, 'square', 0.12, 60); tone(540, 0.12, 'triangle', 0.08, null, 0.05); break;
    case 'creak': tone(140, 0.5, 'sawtooth', 0.04, 220); break;
    case 'page': tone(1000, 0.12, 'sine', 0.04, 600); break;
    case 'radio': tone(1200, 0.07, 'square', 0.04); tone(1200, 0.07, 'square', 0.04, null, 0.12); break;
    case 'nope': tone(220, 0.14, 'triangle', 0.08, 180); break;
    case 'success': [523, 659, 784].forEach((f, i) => tone(f, 0.22, 'triangle', 0.1, null, i * 0.11)); break;
    case 'horn': tone(174, 1.1, 'sawtooth', 0.13); tone(261, 1.1, 'sawtooth', 0.08); tone(174, 0.9, 'sawtooth', 0.11, null, 1.25); break;
    default: break;
  }
}
