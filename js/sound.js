// Bruitages chiptune, synthétisés à la volée (Web Audio) : aucun fichier audio.
// Sons originaux dans l'esprit des bornes d'arcade : ondes carrées, triangles, bruit blanc.
// Le navigateur n'autorise le son qu'après un geste du joueur : le contexte audio naît au premier play().
let ctx = null, master = null, enabled = true;

export const setSoundEnabled = on => { enabled = !!on; };
export const isSoundEnabled = () => enabled;

function audio() {
  if (!ctx) {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

// Note : fréquence (Hz), durée (s), forme d'onde, glissando éventuel, départ différé (s).
function tone(freq, dur, { type = "square", vol = 0.5, to = null, at = 0 } = {}) {
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

// Bruit blanc filtré (explosions, chocs).
function noise(dur, { vol = 0.5, at = 0, freq = 1200 } = {}) {
  const t0 = ctx.currentTime + at, len = Math.ceil(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = buf; f.type = "lowpass"; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t0);
}

const notes = (list, step, opts) => list.forEach((f, k) => tone(f, step * 1.1, { ...opts, at: k * step }));

const SOUNDS = {
  tick:    () => tone(1200, 0.03, { vol: 0.25 }),
  cross:   () => tone(880, 0.045, { vol: 0.3, to: 990 }),
  erase:   () => tone(660, 0.05, { vol: 0.28, to: 440 }),
  deny:    () => tone(140, 0.09, { type: "sawtooth", vol: 0.3 }),
  found:   () => notes([523, 659, 784, 1047], 0.045, { vol: 0.35 }),
  error:   () => { tone(220, 0.28, { type: "sawtooth", vol: 0.4, to: 70 }); noise(0.12, { vol: 0.25, freq: 600 }); },
  hint:    () => { tone(587, 0.07, { type: "triangle", vol: 0.5 }); tone(880, 0.1, { type: "triangle", vol: 0.5, at: 0.07 }); },
  applied: () => notes([784, 988, 1175, 1568], 0.06, { type: "triangle", vol: 0.5 }),
  start:   () => notes([262, 330, 392, 523, 392, 523], 0.07, { vol: 0.3 }),
  reveal:  () => tone(200, 0.35, { type: "triangle", vol: 0.35, to: 900 }),
  boom:    () => { noise(0.35, { vol: 0.6, freq: 1800 }); tone(160, 0.3, { vol: 0.3, to: 40 }); },
  win:     () => notes([523, 523, 659, 784, 659, 784, 1047, 1047], 0.09, { vol: 0.32 }),
  lose:    () => [392, 370, 349, 330].forEach((f, k) => tone(f, 0.3, { type: "sawtooth", vol: 0.3, to: f * 0.94, at: k * 0.28 })),
};

export function play(name) {
  if (!enabled || !SOUNDS[name]) return;
  try { if (audio()) SOUNDS[name](); } catch { /* audio indisponible : on joue sans son */ }
}

export const SOUND_NAMES = Object.keys(SOUNDS);
