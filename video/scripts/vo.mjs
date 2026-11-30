// Generates the narration (one WAV per caption line) and writes src/timing.json with each line's duration, so scene
// cuts and captions follow the audio. Engine = "engine" in src/script.json: "edge" (Microsoft neural voices through
// scripts/vo_edge.py, needs `uv` and a connection) or "say" (the Mac's built-in voices, offline). Long version: one WAV per line of each scene.
// Short version: one WAV per slot (script.short).
// To use a real recording instead: drop WAVs at the same paths and run with --measure-only.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const script = JSON.parse(readFileSync(join(root, 'src/script.json'), 'utf8'));
const measureOnly = process.argv.includes('--measure-only');
const langs = ['fr', 'en', 'ar'];
const engine = measureOnly ? 'none' : (script.engine ?? 'say');
// `pnpm vo fr` re-speaks only French (the other languages keep their files and are just measured).
const only = langs.filter((l) => process.argv.includes(l));
const speak = (lang) => only.length === 0 || only.includes(lang);
if (engine === 'edge') {
  execFileSync('uvx', ['--from', 'edge-tts==7.4.1', 'python', join(root, 'scripts/vo_edge.py'), ...only], { stdio: 'inherit' });
}

function duration(file) {
  const out = execFileSync('afinfo', [file], { encoding: 'utf8' });
  const m = out.match(/estimated duration: ([\d.]+) sec/);
  if (!m) throw new Error(`no duration for ${file}`);
  return Number(m[1]);
}

function line(lang, rel, text) {
  const file = join(root, 'public', rel);
  mkdirSync(dirname(file), { recursive: true });
  if (engine === 'say' && speak(lang)) {
    execFileSync('say', ['-v', script.voices[lang], '-r', String(script.rate[lang]), '--file-format=WAVE', '--data-format=LEI16@44100', '-o', file, text]);
  }
  return { src: rel, text, seconds: Math.round(duration(file) * 1000) / 1000 };
}

const timing = { short: {} };
for (const lang of langs) {
  timing[lang] = script.scenes.map((scene, s) => scene[lang].map((text, c) => line(lang, `vo/${lang}/${s}-${c}.wav`, text)));
  timing.short[lang] = script.short.map((slot, i) => line(lang, `vo/${lang}/short-${i}.wav`, slot[lang]));
  const total = timing[lang].flat().reduce((a, c) => a + c.seconds, 0);
  console.log(`${lang}: ${total.toFixed(1)} s of speech (long), ${timing.short[lang].reduce((a, c) => a + c.seconds, 0).toFixed(1)} s (short)`);
}
writeFileSync(join(root, 'src/timing.json'), JSON.stringify(timing, null, 2) + '\n');
