import timing from './timing.json';
import script from './script.json';

export type Lang = 'fr' | 'en' | 'ar';
export const FPS = 30;
export const TARGET_SECONDS = 60;
/** Frames a scene overlaps the previous one while it fades in. */
export const XFADE = 10;

const LEAD = 8; // frames of picture before the first word of a scene
const GAP = 5; // frames between two lines inside a scene
const TAIL = 12; // frames after the last word of a scene
/** Scenes whose action starts before the voice (the form is typed, then "she sends her request"). */
const LEAD_BY_ID: Record<string, number> = { notify: 46 };
/** Scenes that hold longer after their last word (the end card, so the offer can be read). */
const TAIL_BY_ID: Record<string, number> = { payoff: 70 };
/** Scenes that need room for their on-screen action, whatever the voice length. */
const MIN_BY_ID: Record<string, number> = { problem: 118, client: 270, confirm: 182, agenda: 232 };
/** Earliest frame (in the scene) each line may start, so the voice never runs ahead of the action it describes. */
const CHUNK_MIN_AT: Record<string, number[]> = { client: [0, 80, 140], agenda: [0, 80, 150], confirm: [0, 50, 128] };
/** Who gets the spare time up to TARGET_SECONDS (the "how it works" beats and the end card). */
const SLACK_WEIGHTS: Record<string, number> = { client: 2, confirm: 1, agenda: 1, manage: 1, payoff: 2 };

type Line = { src: string; text: string; seconds: number };
type Timing = Record<Lang, Line[][]> & { short: Record<Lang, Line[]> };
const T = timing as unknown as Timing;

export type Chunk = { src: string; text: string; from: number; dur: number };
/** A scene: `start`/`dur` in video frames; `speed` = scene frames per video frame (1 in the long version). */
export type Scene = { id: string; start: number; dur: number; chunks: Chunk[]; speed?: number; source?: Scene };
export type Timeline = { scenes: Scene[]; total: number };

export function buildTimeline(lang: Lang): Timeline {
  const lines = T[lang];
  const ids = script.scenes.map((s) => s.id);
  // Place each scene's lines (relative to the scene's start), then its natural length.
  const placed = lines.map((chunks, i) => {
    const id = ids[i];
    let at = LEAD_BY_ID[id] ?? LEAD;
    return chunks.map((c, ci) => {
      at = Math.max(at, CHUNK_MIN_AT[id]?.[ci] ?? 0);
      const dur = Math.ceil(c.seconds * FPS);
      const chunk: Chunk = { src: c.src, text: c.text, from: at, dur };
      at += dur + GAP;
      return chunk;
    });
  });
  const base = placed.map((chunks, i) => {
    const last = chunks[chunks.length - 1];
    const natural = last.from + last.dur + (TAIL_BY_ID[ids[i]] ?? TAIL);
    return Math.max(natural, MIN_BY_ID[ids[i]] ?? 0);
  });
  const baseTotal = base.reduce((a, b) => a + b, 0);
  const slack = Math.max(0, TARGET_SECONDS * FPS - baseTotal);
  const weightSum = Object.values(SLACK_WEIGHTS).reduce((a, b) => a + b, 0);

  const scenes: Scene[] = [];
  let f = 0;
  placed.forEach((chunks, i) => {
    const id = ids[i];
    const extra = Math.floor((slack * (SLACK_WEIGHTS[id] ?? 0)) / weightSum);
    const dur = base[i] + extra;
    scenes.push({ id, start: f, dur, chunks });
    f += dur;
  });
  return { scenes, total: f };
}

/**
 * The short cut (~18 s): a few scenes of the long version played faster, one voice line each, then an end card.
 * Each slot's length is its base, stretched if its line needs more room; the scene plays at long length / slot.
 */
const SHORT_BASE: Record<string, number> = { problem: 66, client: 135, notify: 76, confirm: 86, end: 165 };
/** Where the line starts inside the slot (the notify line waits for the notification). */
const SHORT_VO_AT: Record<string, number> = { problem: 4, client: 6, notify: 40, confirm: 4, end: 10 };

export function buildShort(lang: Lang): Timeline {
  const long = buildTimeline(lang);
  const scenes: Scene[] = [];
  let f = 0;
  script.short.forEach((slot, i) => {
    const line = T.short[lang][i];
    const voDur = Math.ceil(line.seconds * FPS);
    const voAt = SHORT_VO_AT[slot.scene] ?? 4;
    const dur = Math.max(SHORT_BASE[slot.scene] ?? 90, voAt + voDur + 10);
    const source = long.scenes.find((s) => s.id === slot.scene);
    scenes.push({
      id: slot.scene,
      start: f,
      dur,
      chunks: [{ src: line.src, text: line.text, from: voAt, dur: voDur }],
      speed: source ? source.dur / dur : 1,
      source: source ? { ...source, start: f } : undefined,
    });
    f += dur;
  });
  return { scenes, total: f };
}
