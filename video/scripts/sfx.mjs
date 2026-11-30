// Synthesizes the soundtrack from scratch (no samples, no licences): a soft music bed and the UI sound effects.
// Output: public/sfx/*.wav (44.1 kHz, 16-bit). Deterministic: the same files every run.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SR = 44100;
const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'sfx');
mkdirSync(out, { recursive: true });

function wav(name, ch /* Float32Array[] */) {
  const n = ch[0].length;
  const nc = ch.length;
  const buf = Buffer.alloc(44 + n * nc * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * nc * 2, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(nc, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * nc * 2, 28); buf.writeUInt16LE(nc * 2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * nc * 2, 40);
  let peak = 0;
  for (const c of ch) for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(c[i]));
  const g = peak > 0.98 ? 0.98 / peak : 1;
  for (let i = 0; i < n; i++) for (let k = 0; k < nc; k++) buf.writeInt16LE(Math.round(ch[k][i] * g * 32767), 44 + (i * nc + k) * 2);
  writeFileSync(join(out, `${name}.wav`), buf);
}

// Small deterministic noise source.
let seed = 12345;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const env = (t, a, d) => (t < 0 ? 0 : t < a ? t / a : Math.exp(-(t - a) / d));

/* ---------- sound effects ---------- */
function make(seconds, fn) {
  const n = Math.round(seconds * SR);
  const a = new Float32Array(n);
  for (let i = 0; i < n; i++) a[i] = fn(i / SR, i);
  return a;
}

// Tap: a soft, short wooden click.
wav('tap', [make(0.09, (t) => (Math.sin(2 * Math.PI * 1900 * t) * 0.5 + rnd() * 0.25) * env(t, 0.001, 0.012))]);

// Pop: a rounded bubble for a message arriving.
wav('pop', [make(0.18, (t) => Math.sin(2 * Math.PI * (520 + 900 * Math.exp(-t / 0.03)) * t) * env(t, 0.003, 0.05) * 0.8)]);

// Ring: two short bursts of a classic dual-tone phone ring.
wav('ring', [
  make(0.9, (t) => {
    const on = (t % 0.45) < 0.32 ? 1 : 0;
    const trem = 0.6 + 0.4 * Math.sin(2 * Math.PI * 20 * t);
    return (Math.sin(2 * Math.PI * 440 * t) + Math.sin(2 * Math.PI * 480 * t)) * 0.3 * on * trem * Math.min(1, t / 0.01);
  }),
]);

// Clash: a low, dull "wrong" double knock.
wav('clash', [
  make(0.5, (t) => {
    const k = (tt) => Math.sin(2 * Math.PI * 160 * tt) * env(tt, 0.002, 0.07) + Math.sin(2 * Math.PI * 171 * tt) * env(tt, 0.002, 0.07);
    return (k(t) + k(t - 0.16)) * 0.4;
  }),
]);

// Whoosh: filtered noise swelling and fading (sheets sliding, page pushes).
{
  let lp = 0;
  wav('whoosh', [
    make(0.45, (t) => {
      const cut = 0.04 + 0.25 * Math.sin(Math.PI * Math.min(1, t / 0.45));
      lp += cut * (rnd() - lp);
      return lp * Math.sin(Math.PI * Math.min(1, t / 0.45)) * 1.6;
    }),
  ]);
}

// Chime: the notification, two bell notes (C6 then E6) with soft partials.
const bell = (t, f) => (Math.sin(2 * Math.PI * f * t) + 0.4 * Math.sin(2 * Math.PI * f * 2.76 * t) * Math.exp(-t / 0.15)) * env(t, 0.002, 0.45);
wav('chime', [make(1.4, (t) => (bell(t, mtof(84)) + bell(t - 0.14, mtof(88))) * 0.35)]);

// Success: a bright rising third for "confirmed".
wav('success', [make(0.8, (t) => (bell(t, mtof(79)) * 0.6 + bell(t - 0.09, mtof(83)) * 0.6 + bell(t - 0.18, mtof(86)) * 0.5) * 0.4)]);

// Sparkle: little high glints for the offer seal.
wav('sparkle', [
  make(1.2, (t) => {
    let s = 0;
    [96, 100, 103, 108, 105].forEach((m, i) => (s += Math.sin(2 * Math.PI * mtof(m) * t) * env(t - i * 0.07, 0.002, 0.12)));
    return s * 0.18;
  }),
]);

/* ---------- music bed (~70 s) ---------- */
// F major, 84 bpm: Fmaj7 – Dm9 – Bbmaj7 – Csus4/C, two bars each. Soft pad + Karplus–Strong arpeggio + bass, light echo.
{
  const BPM = 84;
  const beat = 60 / BPM;
  const bar = beat * 4;
  const seconds = 70;
  const n = Math.round(seconds * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const chords = [
    [53, 57, 60, 64], // Fmaj7
    [50, 53, 57, 60, 64], // Dm9-ish
    [46, 50, 53, 57], // Bbmaj7
    [48, 53, 55, 60], // Csus4
  ];
  const add = (arr, i, v) => { if (i >= 0 && i < n) arr[i] += v; };

  // Pad: each chord 2 bars, slow attack/release, slightly detuned stereo.
  for (let c = 0; c * 2 * bar < seconds; c++) {
    const notes = chords[c % 4];
    const t0 = c * 2 * bar;
    const len = 2 * bar + 1.2;
    for (let i = 0; i < len * SR; i++) {
      const t = i / SR;
      const a = Math.min(1, t / 1.2) * Math.min(1, Math.max(0, (len - t) / 1.2));
      let l = 0, r = 0;
      for (const m of notes) {
        const f = mtof(m + 12);
        l += Math.sin(2 * Math.PI * f * 0.998 * t) + 0.25 * Math.sin(2 * Math.PI * f * 2 * t);
        r += Math.sin(2 * Math.PI * f * 1.002 * t) + 0.25 * Math.sin(2 * Math.PI * f * 2 * t);
      }
      const idx = Math.round((t0 + t) * SR);
      add(L, idx, l * a * 0.045);
      add(R, idx, r * a * 0.045);
    }
    // Bass: root on beats 1 and 3.
    for (let b = 0; b < 8; b += 2) {
      const f = mtof(notes[0] - 12);
      const ts = t0 + b * beat;
      for (let i = 0; i < 1.4 * SR; i++) {
        const t = i / SR;
        const v = Math.sin(2 * Math.PI * f * t) * env(t, 0.01, 0.5) * 0.16;
        add(L, Math.round((ts + t) * SR), v);
        add(R, Math.round((ts + t) * SR), v);
      }
    }
  }

  // Arpeggio: Karplus–Strong plucks on eighth notes, from bar 2 on.
  const pluck = (startSec, f, gain, pan) => {
    const period = Math.round(SR / f);
    const ring = new Float32Array(period);
    for (let i = 0; i < period; i++) ring[i] = rnd();
    let p = 0;
    for (let i = 0; i < 1.6 * SR; i++) {
      const next = 0.5 * (ring[p] + ring[(p + 1) % period]) * 0.996;
      const v = ring[p];
      ring[p] = next;
      p = (p + 1) % period;
      const idx = Math.round(startSec * SR) + i;
      add(L, idx, v * gain * (1 - pan));
      add(R, idx, v * gain * pan);
    }
  };
  const pattern = [0, 2, 1, 3, 2, 1, 3, 2];
  for (let e = 8; e * (beat / 2) < seconds - 2; e++) {
    const t = e * (beat / 2);
    const notes = chords[Math.floor(t / (2 * bar)) % 4];
    const m = notes[pattern[e % 8] % notes.length] + 24;
    pluck(t, mtof(m), e % 2 ? 0.05 : 0.07, 0.35 + 0.3 * ((e % 4) / 3));
  }

  // Echo for space (ping-pong, dotted eighth).
  const d = Math.round(beat * 0.75 * SR);
  for (let i = d; i < n; i++) {
    L[i] += R[i - d] * 0.28;
    R[i] += L[i - d] * 0.28;
  }
  // Fade in / out.
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const g = Math.min(1, t / 1.5) * Math.min(1, (seconds - t) / 3);
    L[i] *= g;
    R[i] *= g;
  }
  wav('music', [L, R]);
}

console.log('sfx written to', out);
