// Small synthesized sound effects (no audio files). Respects the iPhone silent switch
// where the browser allows it, and can be turned off in Ajustes.
const KEY = 'racha.sound';
let ctx = null;

export const soundOn = () => localStorage.getItem(KEY) !== 'off';
export const setSoundOn = (on) => localStorage.setItem(KEY, on ? 'on' : 'off');

function ac() {
  if (!ctx) {
    try {
      // 'ambient' = stays quiet when the phone is on silent (Safari 16.4+)
      if (navigator.audioSession) navigator.audioSession.type = 'ambient';
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// One note: frequency glide, short envelope
function note(c, { f, f2 = f, at = 0, dur = 0.12, type = 'sine', vol = 0.18 }) {
  const t = c.currentTime + at;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

// A filtered noise burst, for fizz and pours
function fizz(c, { at = 0, dur = 0.35, vol = 0.08, hz = 4000 }) {
  const t = c.currentTime + at;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  const f = c.createBiquadFilter();
  const g = c.createGain();
  src.buffer = buf;
  f.type = 'bandpass';
  f.frequency.value = hz;
  g.gain.value = vol;
  src.connect(f).connect(g).connect(c.destination);
  src.start(t);
}

const SOUNDS = {
  tick: (c) => note(c, { f: 1400, dur: 0.03, type: 'triangle', vol: 0.05 }),
  tap: (c) => note(c, { f: 520, f2: 780, dur: 0.09, type: 'triangle', vol: 0.14 }),
  down: (c) => note(c, { f: 600, f2: 380, dur: 0.09, type: 'triangle', vol: 0.12 }),
  water: (c) => { note(c, { f: 380, f2: 980, dur: 0.12, vol: 0.2 }); note(c, { f: 900, f2: 1300, at: 0.07, dur: 0.06, vol: 0.08 }); },
  yes: (c) => { note(c, { f: 660, dur: 0.1, vol: 0.16 }); note(c, { f: 990, at: 0.09, dur: 0.16, vol: 0.16 }); },
  no: (c) => note(c, { f: 300, f2: 240, dur: 0.14, type: 'triangle', vol: 0.12 }),
  start: (c) => { note(c, { f: 440, dur: 0.08, type: 'square', vol: 0.06 }); note(c, { f: 660, at: 0.08, dur: 0.12, type: 'square', vol: 0.06 }); },
  stop: (c) => { note(c, { f: 660, dur: 0.08, type: 'square', vol: 0.06 }); note(c, { f: 440, at: 0.08, dur: 0.14, type: 'square', vol: 0.06 }); },
  reset: (c) => { note(c, { f: 520, f2: 200, dur: 0.45, type: 'sawtooth', vol: 0.05 }); },
  begin: (c) => { fizz(c, { dur: 0.4 }); note(c, { f: 523, at: 0.05, dur: 0.12 }); note(c, { f: 784, at: 0.15, dur: 0.18 }); },
  goal: (c) => [523, 659, 784, 1047].forEach((f, i) => note(c, { f, at: i * 0.09, dur: 0.22, vol: 0.14 })),
};

export function play(name) {
  if (!soundOn()) return;
  const c = ac();
  if (!c || !SOUNDS[name]) return;
  try { SOUNDS[name](c); } catch { /* audio is a nice-to-have */ }
}
