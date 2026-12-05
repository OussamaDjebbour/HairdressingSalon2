import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { C, text } from './theme';
import { SCENES } from './scenes';
import { CtaCtx, SpeedCtx, type CtaMode } from './components';
import { buildShort, buildTimeline, XFADE, type Lang, type Timeline } from './timeline';

export const explainerSchema = z.object({
  lang: z.enum(['fr', 'en', 'ar']),
  /** Shown under "Try the demo" and encoded in the QR code; empty = the demo's address. */
  ctaUrl: z.string(),
  /** The music bed (a key of TRACKS). */
  music: z.enum(['house-02', 'see-line-funk', 'majestic', 'synth']).default('majestic'),
  /** The ending: 'bio' ("link in bio", for Instagram/TikTok) or 'qr' (QR code and address, to show in person). */
  cta: z.enum(['bio', 'qr']).default('bio'),
});
export type ExplainerProps = z.infer<typeof explainerSchema>;

/** Burned-in captions, driven by the same chunks as the narration so they never drift. */
const Captions: React.FC<{ tl: Timeline; lang: Lang }> = ({ tl, lang }) => {
  const frame = useCurrentFrame();
  for (const s of tl.scenes) {
    for (let i = 0; i < s.chunks.length; i++) {
      const c = s.chunks[i];
      const from = s.start + c.from;
      const next = i + 1 < s.chunks.length ? s.start + s.chunks[i + 1].from : s.start + s.dur;
      const to = Math.min(next - 2, from + c.dur + 18);
      if (frame >= from - 2 && frame < to) {
        const o = interpolate(frame, [from - 2, from + 3, to - 4, to], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        return (
          <div style={{ position: 'absolute', left: 70, right: 70, bottom: 110, display: 'flex', justifyContent: 'center', opacity: o, zIndex: 100 }}>
            <div
              dir={lang === 'ar' ? 'rtl' : 'ltr'}
              style={{
                maxWidth: 900,
                padding: '18px 30px',
                borderRadius: 6,
                background: 'rgba(26,13,17,0.86)',
                color: C.pearl,
                fontFamily: text,
                fontSize: lang === 'ar' ? 46 : 44,
                lineHeight: lang === 'ar' ? 1.45 : 1.3,
                textAlign: 'center',
              }}
            >
              {c.text}
            </div>
          </div>
        );
      }
    }
  }
  return null;
};

/**
 * The music beds. `gain` evens out their loudness (measured, so every track sits at the same level under the voice).
 * The three tracks are from mixkit.co (Mixkit Stock Music Free License); `synth` is the bed made by scripts/sfx.mjs.
 */
const TRACKS = {
  'house-02': { src: 'music/house-02.mp3', gain: 1 }, // Lily J: soft house, 123 bpm
  'see-line-funk': { src: 'music/see-line-funk.mp3', gain: 0.84 }, // Alejandro Magaña: chill funk, 99 bpm
  majestic: { src: 'music/majestic.mp3', gain: 1.12 }, // Diego Nava: lounge, 86 bpm
  synth: { src: 'sfx/music.wav', gain: 3.3 },
} as const;
type Track = keyof typeof TRACKS;
/** Music level with no voice, and under the voice (about 10 dB and 18 dB below the narration). */
const MUSIC_OPEN = 0.14;
const MUSIC_UNDER = 0.056;
/** The narration is recorded low; this brings it up without clipping. */
const VOICE_GAIN = 1.3;

/** The music bed: dips under the voice, fades in and out. */
const Music: React.FC<{ tl: Timeline; track: Track }> = ({ tl, track }) => {
  const spans = tl.scenes.flatMap((s) => s.chunks.map((c) => [s.start + c.from, s.start + c.from + c.dur] as const));
  const volume = (f: number) => {
    let duck = 0;
    for (const [a, b] of spans) {
      const v = interpolate(f, [a - 8, a, b, b + 12], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
      duck = Math.max(duck, v);
    }
    const edges = interpolate(f, [0, 15, tl.total - 45, tl.total - 2], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    return (MUSIC_OPEN - (MUSIC_OPEN - MUSIC_UNDER) * duck) * edges * TRACKS[track].gain;
  };
  return <Audio src={staticFile(TRACKS[track].src)} volume={volume} />;
};

const Film: React.FC<{ tl: Timeline; lang: Lang; ctaUrl: string; music: Track; cta: CtaMode }> = ({ tl, lang, ctaUrl, music, cta }) => (
  <CtaCtx.Provider value={cta}>
  <AbsoluteFill style={{ background: C.plumDeep, direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
    {tl.scenes.map((s, i) => {
      const Scene = SCENES[s.id];
      const last = i === tl.scenes.length - 1;
      return (
        <Sequence key={s.id} from={s.start} durationInFrames={s.dur + (last ? 0 : XFADE)} name={s.id}>
          <SpeedCtx.Provider value={s.speed ?? 1}>
            <Scene scene={s.source ?? s} lang={lang} first={i === 0} ctaUrl={ctaUrl} />
          </SpeedCtx.Provider>
        </Sequence>
      );
    })}
    {tl.scenes.flatMap((s) =>
      s.chunks.map((c) => (
        <Sequence key={c.src} from={s.start + c.from} durationInFrames={c.dur + 6} name={`vo ${c.src}`}>
          <Audio src={staticFile(c.src)} volume={VOICE_GAIN} />
        </Sequence>
      )),
    )}
    <Music tl={tl} track={music} />
    <Captions tl={tl} lang={lang} />
  </AbsoluteFill>
  </CtaCtx.Provider>
);

export const Explainer: React.FC<ExplainerProps> = ({ lang, ctaUrl, music, cta }) => <Film tl={buildTimeline(lang)} lang={lang} ctaUrl={ctaUrl} music={music} cta={cta} />;
export const Short: React.FC<ExplainerProps> = ({ lang, ctaUrl, music, cta }) => <Film tl={buildShort(lang)} lang={lang} ctaUrl={ctaUrl} music={music} cta={cta} />;
