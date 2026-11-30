import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Bell, PhoneCall } from 'lucide-react';
import { z } from 'zod';
import { C, display, silk, text } from './theme';
import { APP_W, K, PHONE_OUTER_W, type CtaMode, Phone, Pic, Qr, Sfx, Tap, type Cam } from './components';
import { BRAND, DEMO_URL, copy } from './copy';

/*
 * The 60 s launch film: hook → tease → reveal on the drop → feature montage → end card. No narration: the music leads
 * and every cut sits on its beat grid.
 *
 * Track: "Let's Move" (Michael Ramir C., mixkit.co, Mixkit Stock Music Free License), 120 bpm, measured: beat = 0.5 s,
 * first downbeat at 0.00 s, quiet build until the drop at 16.00 s. The film starts the track at 4 s (TRACK_OFFSET), so
 * film frame f plays track frame f + 120 and the drop lands on film frame 360 (12 s). Cuts are in frames on that grid:
 * one beat = 15 frames, one bar = 60.
 */

export const LAUNCH_FPS = 30;
export const LAUNCH_FRAMES = 1800;
const BEAT = 15;
const BAR = 60;
const TRACK_OFFSET = 4 * LAUNCH_FPS;
const DROP = 360;
const END = 1560; // end card (track 56 s, a 4-bar boundary)

export const ASPECTS = { '9x16': [1080, 1920], '16x9': [1920, 1080], '1x1': [1080, 1080] } as const;
export const launchSchema = z.object({
  aspect: z.enum(['9x16', '16x9', '1x1']),
  /** Shown on the end card and encoded in the QR code; empty = the demo's address. */
  ctaUrl: z.string(),
  /** The ending: 'bio' ("Lien en bio", for Instagram/TikTok) or 'qr' (QR code and address, to show in person). */
  cta: z.enum(['bio', 'qr']).default('bio'),
});
type Aspect = keyof typeof ASPECTS;

/* ---------- words (French) ---------- */
const W = {
  hook1: 'Le téléphone sonne.',
  hook2: 'En plein brushing.',
  hook3: 'Encore.',
  missed: (n: number) => `${n} appel${n > 1 ? 's' : ''} manqué${n > 1 ? 's' : ''}`,
  lost: '= 3 clientes perdues',
  tease: ['Et si vos clientes…', '…réservaient sans appeler ?'],
  revealEyebrow: 'Votre salon en ligne',
  noApp: 'Sans application, sans compte',
  bio: 'Lien en bio',
  tagline: 'La réceptionniste qui ne dort jamais.',
  clientSide: 'Côté cliente',
  salonSide: 'Côté salon',
  agenda: 'L’agenda',
  settings: 'Réglages',
  services: 'Ses prestations.',
  stylist: 'Sa coiffeuse.',
  time: 'Une heure libre.',
  booked: 'Réservé.',
  notified: 'Vous êtes prévenue.',
  confirm: 'Rien n’est confirmé sans vous.',
  whatsapp: 'Le message WhatsApp est prêt.',
  herLanguage: 'Dans sa langue.',
  waName: 'Rania',
  waFr: 'Bonjour Rania, votre rendez-vous du vendredi 27 novembre à 14:00 (Manucure & Vernis) chez Élégance est confirmé. À bientôt !',
  waAr: 'مرحباً رانية، تم تأكيد موعدكِ يوم الجمعة 27 نوفمبر على الساعة 14:00 (مانيكير وطلاء الأظافر) في صالون Élégance. نراكِ قريباً!',
  languages: 'En français. بالعربية.',
  columns: 'Tout votre salon sur un écran.',
  add: 'Ajouter.',
  move: 'Déplacer.',
  cancel: 'Annuler.',
  phone: 'Tout, depuis votre téléphone.',
  settingsLine: 'Prix, horaires, promos.',
  statsEyebrow: 'Statistiques',
  numbers: 'Vos chiffres, en un coup d’œil.',
  // Only what the product does: no reminders exist, so no "zéro oubli".
  hits: ['Moins d’appels.', 'Zéro double réservation.', 'Des réservations à minuit.', 'Et le dimanche.'],
  endEyebrow: 'Réservation en ligne pour salons de beauté',
  freeBig: '1 mois offert',
  freeSmall: 'sans engagement',
  cta: 'Essayez la démo',
};

/* ---------- layout per aspect ---------- */
type Layout = {
  W: number;
  H: number;
  /** Phone: horizontal centre, top, scale. */
  phone: { cx: number; top: number; scale: number };
  /** Words: a box and a type size. */
  words: { left: number; top: number; width: number; height: number; size: number; align: 'center' | 'start' };
};
function layoutOf(aspect: Aspect): Layout {
  const [w, h] = ASPECTS[aspect];
  if (aspect === '9x16')
    // Keep clear of the top ~12% and bottom ~18% (platform UI).
    return { W: w, H: h, phone: { cx: 540, top: 560, scale: 0.88 }, words: { left: 80, top: 235, width: 920, height: 300, size: 96, align: 'center' } };
  if (aspect === '16x9')
    return { W: w, H: h, phone: { cx: 1390, top: 80, scale: 0.78 }, words: { left: 170, top: 140, width: 820, height: 800, size: 108, align: 'start' } };
  return { W: w, H: h, phone: { cx: 800, top: 120, scale: 0.7 }, words: { left: 70, top: 120, width: 470, height: 840, size: 70, align: 'start' } };
}
const LayoutCtx = React.createContext<Layout>(layoutOf('9x16'));
const useLayout = () => React.useContext(LayoutCtx);

/* ---------- building blocks ---------- */

/** Hard-cut entrance: the word drops 30 px into place in 9 frames (no fade-through, so cuts stay crisp). */
function snap(local: number, at = 0, dist = 30) {
  const p = interpolate(local, [at, at + 9], [0, 1], { easing: silk, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return { opacity: interpolate(local, [at, at + 4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), transform: `translateY(${(1 - p) * dist}px)` };
}

/** The slow glow behind everything, driven by the film's frame so it flows across cuts. */
const Glow: React.FC<{ light?: boolean }> = ({ light }) => {
  const { W: w, H: h } = useLayout();
  const t = useCurrentFrame() / 30;
  const blobs = light
    ? [
        { c: 'rgba(233,213,179,0.6)', r: 0.9, x: 0.2 + Math.sin(t * 0.4) * 0.12, y: 0.25 + Math.cos(t * 0.33) * 0.1 },
        { c: 'rgba(214,170,180,0.4)', r: 1, x: 0.85 + Math.cos(t * 0.3) * 0.12, y: 0.8 + Math.sin(t * 0.37) * 0.1 },
      ]
    : [
        { c: 'rgba(233,213,179,0.12)', r: 0.9, x: 0.2 + Math.sin(t * 0.4) * 0.12, y: 0.25 + Math.cos(t * 0.33) * 0.1 },
        { c: 'rgba(160,74,95,0.38)', r: 1.1, x: 0.85 + Math.cos(t * 0.3) * 0.12, y: 0.8 + Math.sin(t * 0.37) * 0.1 },
      ];
  const m = Math.max(w, h);
  return (
    <AbsoluteFill>
      {blobs.map((b, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: b.x * w - (b.r * m) / 2,
            top: b.y * h - (b.r * m) / 2,
            width: b.r * m,
            height: b.r * m,
            borderRadius: 999,
            background: `radial-gradient(circle, ${b.c} 0%, transparent 68%)`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

/** The words of a shot: an optional small gold eyebrow, then the line in Bodoni. */
const Words: React.FC<{ line: string; eyebrow?: string; color?: string; size?: number; children?: React.ReactNode }> = ({
  line,
  eyebrow,
  color = C.pearl,
  size,
  children,
}) => {
  const L = useLayout().words;
  const f = useCurrentFrame();
  const s = size ?? L.size;
  return (
    <div
      style={{
        position: 'absolute',
        left: L.left,
        top: L.top,
        width: L.width,
        height: L.height,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: L.align === 'center' ? 'center' : 'flex-start',
        textAlign: L.align,
        zIndex: 30,
      }}
    >
      {eyebrow ? (
        <div style={{ fontFamily: text, fontSize: s * 0.34, letterSpacing: '0.04em', color: C.gold, marginBottom: s * 0.22, ...snap(f, 0, 16) }}>{eyebrow}</div>
      ) : null}
      <div style={{ fontFamily: display, fontSize: s, lineHeight: 1.08, color, ...snap(f, 2) }}>{line}</div>
      {children}
    </div>
  );
};

/** The phone in its place for this aspect, with a camera that pushes from `cam` to `camTo` over the shot. */
const PlacedPhone: React.FC<{ cam?: Cam; camTo?: Cam; dur: number; phase: number; punch?: boolean; children: React.ReactNode }> = ({
  cam,
  camTo,
  dur,
  phase,
  punch = true,
  children,
}) => {
  const P = useLayout().phone;
  const f = useCurrentFrame();
  const a = cam ?? { s: 1, x: APP_W / 2, y: 422 };
  const b = camTo ?? a;
  const p = interpolate(f, [0, dur], [0, 1], { extrapolateRight: 'clamp' });
  const c = { s: a.s + (b.s - a.s) * p, x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p };
  // A small punch on the cut: the phone lands 3% big and settles in 6 frames.
  const k = punch ? interpolate(f, [0, 6], [1.03, 1], { easing: silk, extrapolateRight: 'clamp' }) : 1;
  return (
    <Phone top={P.top} left={P.cx - PHONE_OUTER_W / 2} scale={P.scale * k} cam={c} phase={phase}>
      {children}
    </Phone>
  );
};

/** One montage shot: words + phone showing a capture. */
const Shot: React.FC<{
  line: string;
  eyebrow?: string;
  src: string;
  dur: number;
  phase: number;
  cam?: Cam;
  camTo?: Cam;
  children?: React.ReactNode;
  words?: React.ReactNode;
}> = ({ line, eyebrow, src, dur, phase, cam, camTo, children, words }) => (
  <AbsoluteFill>
    <Words line={line} eyebrow={eyebrow}>
      {words}
    </Words>
    <PlacedPhone cam={cam} camTo={camTo} dur={dur} phase={phase}>
      <Pic src={src} />
      {children}
    </PlacedPhone>
  </AbsoluteFill>
);

/** A full-bleed, blurred-to-sharp close-up of a capture (app px point x, y), pushing in; for the tease. */
const CloseUp: React.FC<{ src: string; x: number; y: number; zoom: number; dur: number; line: string }> = ({ src, x, y, zoom, dur, line }) => {
  const { W: w, H: h } = useLayout();
  const f = useCurrentFrame();
  // px per app px: big enough to fill the frame, pushing in 10% over the shot.
  const z = (Math.max(w, h) / APP_W) * 0.55 * zoom * interpolate(f, [0, dur], [1, 1.1]);
  const blur = interpolate(f, [0, 10], [18, 6], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: C.pearl }}>
      <Img
        src={staticFile(src)}
        style={{ position: 'absolute', width: APP_W * z, height: 844 * z, left: w / 2 - x * z, top: h / 2 - y * z, filter: `blur(${blur}px)` }}
      />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(42,18,25,0.68) 0%, rgba(42,18,25,0.92) 75%)` }} />
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 80 }}>
        <div style={{ fontFamily: display, fontSize: Math.min(w, h) * 0.12, color: C.pearl, textAlign: 'center', lineHeight: 1.08, ...snap(f, 2) }}>{line}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** A push notification banner sliding down over the top of the phone screen. */
const PushBanner: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 10], [0, 1], { easing: silk, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const t = copy.fr;
  return (
    <>
      <Sfx name="chime" at={at} volume={0.5} />
      <div
        style={{
          position: 'absolute',
          left: 14 * K,
          right: 14 * K,
          top: 12 * K,
          padding: `${12 * K}px ${14 * K}px`,
          borderRadius: 18 * K,
          background: 'rgba(255,255,255,0.97)',
          boxShadow: '0 18px 40px rgba(42,18,25,0.35)',
          transform: `translateY(${(p - 1) * 140 * K}px)`,
          opacity: p,
          display: 'flex',
          gap: 10 * K,
          zIndex: 30,
          fontFamily: text,
        }}
      >
        <div style={{ width: 30 * K, height: 30 * K, borderRadius: 8 * K, background: C.plum, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Bell color={C.gold} size={17 * K} />
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 12.5 * K, fontWeight: 500, color: C.ink }}>{t.pushTitle}</div>
          <div style={{ fontSize: 11.5 * K, color: C.ink, marginTop: 2 * K }}>{t.pushBody1}</div>
          <div style={{ fontSize: 11 * K, color: C.muted, marginTop: 1 * K }}>{t.pushBody2}</div>
        </div>
      </div>
    </>
  );
};

/* ---------- the beats ---------- */

/** 0–4 s: the problem, on the quiet build. */
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const { W: w, H: h } = useLayout();
  const lines = [W.hook1, W.hook2, W.hook3];
  const idx = f < 30 ? 0 : f < 60 ? 1 : 2;
  const missed = f < 60 ? 0 : f < 75 ? 1 : f < 90 ? 2 : 3;
  const shake = f < 60 ? Math.sin(f * 1.9) * 9 * (f % 30 < 18 ? 1 : 0.2) : 0;
  const m = Math.min(w, h);
  return (
    <AbsoluteFill style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: m * 0.06 }}>
      <Sfx name="ring" at={0} volume={0.35} />
      {[60, 75, 90].map((a) => (
        <Sfx key={a} name="pop" at={a} volume={0.45} />
      ))}
      <div
        style={{
          width: m * 0.2,
          height: m * 0.2,
          borderRadius: 999,
          background: C.rust,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `rotate(${shake}deg) scale(${f >= 60 ? interpolate(f, [60, 66], [1.12, 1], { extrapolateRight: 'clamp' }) : 1})`,
          boxShadow: `0 0 0 ${interpolate(f % 30, [0, 30], [0, m * 0.05])}px rgba(194,94,71,${interpolate(f % 30, [0, 30], [0.4, 0])})`,
        }}
      >
        <PhoneCall color={C.pearl} size={m * 0.09} strokeWidth={1.6} />
      </div>
      <div key={idx} style={{ fontFamily: display, fontSize: idx === 2 ? m * 0.16 : m * 0.095, color: C.pearl, textAlign: 'center', lineHeight: 1.05, padding: '0 60px', ...snap(f, idx * 30) }}>
        {lines[idx]}
      </div>
      <div style={{ height: m * 0.08, display: 'flex', alignItems: 'center' }}>
        {missed > 0 ? (
          <div
            key={missed}
            style={{
              fontFamily: text,
              fontSize: m * 0.038,
              fontWeight: 500,
              color: C.pearl,
              background: C.rust,
              padding: `${m * 0.012}px ${m * 0.03}px`,
              borderRadius: 6,
              transform: `scale(${interpolate(f, [45 + missed * 15, 51 + missed * 15], [1.2, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})`,
            }}
          >
            {W.missed(missed)}
          </div>
        ) : null}
        {f >= 105 ? (
          <div style={{ fontFamily: display, fontSize: m * 0.05, color: C.rustSoft, marginInlineStart: m * 0.03, ...snap(f, 105, 14) }}>{W.lost}</div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

/** 12 s: the drop. A pearl flash, the site snaps in, the tagline lands on the next beats. */
const Reveal: React.FC = () => {
  const f = useCurrentFrame();
  const P = useLayout().phone;
  const L = useLayout().words;
  const snapIn = interpolate(f, [0, 6], [1.18, 1], { easing: silk, extrapolateRight: 'clamp' });
  const words = W.tagline.split(' ');
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: L.left,
          top: L.top,
          width: L.width,
          height: L.height,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: L.align === 'center' ? 'center' : 'flex-start',
          textAlign: L.align,
          zIndex: 30,
        }}
      >
        <div style={{ fontFamily: text, fontSize: L.size * 0.34, letterSpacing: '0.04em', color: C.gold, marginBottom: L.size * 0.22, ...snap(f, 0, 16) }}>{W.revealEyebrow}</div>
        <div style={{ fontFamily: display, fontSize: L.size * 1.15, lineHeight: 1.02, color: C.gold, marginBottom: L.size * 0.18 }}>{BRAND}</div>
        <div style={{ fontFamily: display, fontSize: L.size * 0.52, lineHeight: 1.12, color: C.pearl }}>
          {words.map((wd, i) => (
            // One word per half beat, starting on the beat after the drop.
            <span key={i} style={{ display: 'inline-block', marginInlineEnd: '0.24em', ...snap(f, BEAT + i * 7, 26) }}>
              {wd}
            </span>
          ))}
        </div>
      </div>
      <Phone top={P.top} left={P.cx - PHONE_OUTER_W / 2} scale={P.scale * snapIn} phase={DROP}>
        <Pic src="shots/01-hero.png" />
      </Phone>
      <AbsoluteFill style={{ background: C.pearl, opacity: interpolate(f, [0, 8], [0.92, 0], { extrapolateRight: 'clamp' }), zIndex: 90 }} />
    </AbsoluteFill>
  );
};

/** Statistics without figures: three bars rise on the beats (the demo's real screen shows a month down, so no numbers). */
const NumbersCard: React.FC = () => {
  const f = useCurrentFrame();
  const { W: w, H: h } = useLayout();
  const m = Math.min(w, h);
  const bars = [0.45, 0.7, 1];
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: m * 0.08 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: m * 0.035, height: m * 0.26, marginBottom: m * 0.06 }}>
        {bars.map((v, i) => {
          const p = interpolate(f, [i * BEAT, i * BEAT + 10], [0, 1], { easing: silk, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
          return <div key={i} style={{ width: m * 0.07, height: m * 0.26 * v * p, background: i === 2 ? C.gold : C.plumSoft, borderRadius: 4 }} />;
        })}
      </div>
      <div style={{ fontFamily: text, fontSize: m * 0.036, color: C.gold, letterSpacing: '0.03em', ...snap(f, 0, 16) }}>{W.statsEyebrow}</div>
      <div style={{ fontFamily: display, fontSize: m * 0.085, lineHeight: 1.08, color: C.pearl, marginTop: m * 0.02, ...snap(f, 2) }}>{W.numbers}</div>
    </AbsoluteFill>
  );
};

/** The confirmation message as the client gets it, in a WhatsApp chat (inside the phone screen, app px × K). */
const WhatsAppChat: React.FC<{ ar: boolean; at: number }> = ({ ar, at }) => {
  const f = useCurrentFrame();
  const up = interpolate(f, [at, at + 8], [1, 0], { easing: silk, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const pop = interpolate(f, [at + 3, at + 9, at + 13], [0.6, 1.05, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  if (f < at) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, background: C.pearl100, transform: `translateY(${up * 100}%)`, zIndex: 40, fontFamily: text }}>
      <Sfx name="pop" at={at + 3} volume={0.45} />
      <div style={{ height: 92 * K, background: C.green, display: 'flex', alignItems: 'flex-end', padding: `0 ${16 * K}px ${12 * K}px`, gap: 10 * K }}>
        <div style={{ width: 34 * K, height: 34 * K, borderRadius: 999, background: C.pearl200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.green, fontSize: 15 * K, fontWeight: 500 }}>R</div>
        <div style={{ color: C.white, fontSize: 17 * K, fontWeight: 500, paddingBottom: 6 * K }}>{W.waName}</div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', padding: `${36 * K}px ${12 * K}px` }}>
        <div
          dir={ar ? 'rtl' : 'ltr'}
          style={{
            maxWidth: 340 * K,
            padding: `${10 * K}px ${12 * K}px`,
            borderRadius: 12 * K,
            background: C.greenSoft,
            color: C.ink,
            fontSize: (ar ? 20 : 19) * K,
            lineHeight: ar ? 1.6 : 1.4,
            boxShadow: '0 1px 2px rgba(0,0,0,0.12)',
            transform: `scale(${pop})`,
            transformOrigin: 'right bottom',
          }}
        >
          {ar ? W.waAr : W.waFr}
          <div style={{ textAlign: 'end', fontSize: 11 * K, color: C.muted, marginTop: 4 * K }}>14:02 ✓✓</div>
        </div>
      </div>
    </div>
  );
};

/** Full-screen word hits, one every two beats. */
const Hit: React.FC<{ line: string }> = ({ line }) => {
  const f = useCurrentFrame();
  const { W: w, H: h } = useLayout();
  const s = interpolate(f, [0, 5], [1.14, 1], { easing: silk, extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: Math.min(w, h) * 0.08 }}>
      <div style={{ fontFamily: display, fontSize: Math.min(w, h) * (line.length > 18 ? 0.105 : 0.13), lineHeight: 1.05, color: C.pearl, textAlign: 'center', transform: `scale(${s})` }}>
        {line}
      </div>
    </AbsoluteFill>
  );
};

/** The last 8 s: tagline, the free month, the call to action. Settles, then holds still. */
const EndCard: React.FC<{ url: string; mode: CtaMode }> = ({ url, mode }) => {
  const f = useCurrentFrame();
  const { W: w, H: h } = useLayout();
  const portrait = h > w;
  const landscape = w > h;
  const m = Math.min(w, h);
  const sealD = portrait ? 330 : landscape ? 300 : 230;
  const qr = portrait ? 230 : landscape ? 210 : 170;
  const sealPop = interpolate(f, [BAR / 2, BAR / 2 + 10, BAR / 2 + 18], [0.3, 1.1, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const sealO = interpolate(f, [BAR / 2, BAR / 2 + 6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const tagline = (
    <div style={{ textAlign: landscape ? 'start' : 'center' }}>
      <div style={{ fontFamily: text, fontSize: m * 0.032, color: C.gold, letterSpacing: '0.03em', marginBottom: m * 0.025, ...snap(f, 0, 16) }}>{W.endEyebrow}</div>
      <div style={{ fontFamily: display, fontSize: portrait ? 118 : landscape ? 120 : 88, lineHeight: 1, whiteSpace: 'nowrap', color: C.gold, ...snap(f, 2) }}>{BRAND}</div>
      <div style={{ fontFamily: display, fontSize: portrait ? 54 : landscape ? 54 : 40, lineHeight: 1.1, color: C.pearl, marginTop: m * 0.02, ...snap(f, 6) }}>{W.tagline}</div>
    </div>
  );
  const seal = (
    <div
      style={{
        width: sealD,
        height: sealD,
        borderRadius: 999,
        flexShrink: 0,
        background: `radial-gradient(circle at 35% 30%, #F6E9CF, ${C.gold} 55%, #D9BE8E)`,
        border: `5px solid ${C.goldDeep}`,
        boxShadow: '0 26px 70px rgba(0,0,0,0.45), inset 0 0 0 9px rgba(255,255,255,0.35)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        color: C.plum,
        opacity: sealO,
        transform: `scale(${sealPop}) rotate(-8deg)`,
      }}
    >
      <div style={{ fontFamily: display, fontSize: sealD * 0.2, lineHeight: 1.05, padding: '0 8%' }}>{W.freeBig}</div>
      <div style={{ fontFamily: text, fontSize: sealD * 0.085, marginTop: sealD * 0.03, color: C.plumSoft }}>{W.freeSmall}</div>
    </div>
  );
  const cta = (
    <div style={{ display: 'flex', alignItems: 'center', gap: m * 0.04, flexDirection: portrait ? 'column' : 'row', ...snap(f, BAR, 24) }}>
      {mode === 'bio' ? null : (
        <div style={{ padding: 10, background: '#fff', borderRadius: 8 }}>
          <Qr value={`https://${url}`} size={qr} />
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: portrait || mode === 'bio' ? 'center' : 'flex-start', gap: m * 0.018 }}>
        <div style={{ fontFamily: text, fontWeight: 500, fontSize: m * (portrait ? 0.05 : 0.042), whiteSpace: 'nowrap', color: C.plumDeep, background: C.gold, padding: `${m * 0.018}px ${m * 0.045}px`, borderRadius: 6 }}>
          {W.cta}
        </div>
        <div style={{ fontFamily: text, fontSize: m * (mode === 'bio' ? 0.045 : 0.034), color: C.pearl, opacity: 0.9 }}>{mode === 'bio' ? W.bio : url}</div>
      </div>
    </div>
  );
  return (
    <AbsoluteFill>
      <Sfx name="sparkle" at={BAR / 2 + 3} volume={0.4} />
      {portrait ? (
        <AbsoluteFill style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '260px 80px 0', gap: 70 }}>
          {tagline}
          {seal}
          {cta}
        </AbsoluteFill>
      ) : landscape ? (
        <AbsoluteFill style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', padding: '0 170px', gap: 120 }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 70 }}>
            {tagline}
            {cta}
          </div>
          {seal}
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 70px', gap: 46 }}>
          {tagline}
          <div style={{ display: 'flex', alignItems: 'center', gap: 60 }}>
            {seal}
            {cta}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ---------- the edit ---------- */

type Cut = { from: number; dur: number; el: (from: number, dur: number) => React.ReactNode; light?: boolean };

const AGENDA = 'shots/07-agenda.png';
const SETTINGS = 'shots/11-settings.png';

/** Every cut of the film, in film frames on the beat grid. */
const CUTS: Cut[] = [
  // Hook (0–4 s, quiet build)
  { from: 0, dur: 120, el: () => <Hook /> },
  // Tease (4–12 s): two close-ups of two bars, then half a beat of black before the drop.
  { from: 120, dur: 2 * BAR, el: (_, d) => <CloseUp src="shots/05-time.png" x={300} y={382} zoom={2} dur={d} line={W.tease[0]} /> },
  { from: 240, dur: 105, el: (_, d) => <CloseUp src="shots/06-confirm.png" x={194} y={612} zoom={1.8} dur={d} line={W.tease[1]} /> },
  { from: 345, dur: 15, el: () => null },
  // Reveal on the drop (12 s)
  { from: DROP, dur: 2 * BAR, el: () => <Reveal /> },
  // Montage A: the client books (16–24 s), a cut every bar, the tap on beat 3.
  {
    from: 480,
    dur: BAR,
    el: (fr, d) => (
      <Shot line={W.services} eyebrow={W.noApp} src="shots/03-services-total.png" dur={d} phase={fr} cam={{ s: 1.15, x: 195, y: 300 }} camTo={{ s: 1.3, x: 195, y: 300 }}>
        <Tap x={290} y={300} at={2 * BEAT} />
      </Shot>
    ),
  },
  {
    from: 540,
    dur: BAR,
    el: (fr, d) => (
      <Shot line={W.stylist} eyebrow={W.clientSide} src="shots/04-stylist.png" dur={d} phase={fr} cam={{ s: 1.15, x: 195, y: 420 }} camTo={{ s: 1.3, x: 195, y: 420 }}>
        <Tap x={223} y={445} at={2 * BEAT} />
      </Shot>
    ),
  },
  {
    from: 600,
    dur: BAR,
    el: (fr, d) => (
      <Shot line={W.time} eyebrow={W.clientSide} src="shots/05-time.png" dur={d} phase={fr} cam={{ s: 1.15, x: 195, y: 400 }} camTo={{ s: 1.3, x: 220, y: 400 }}>
        <Tap x={300} y={382} at={2 * BEAT} />
      </Shot>
    ),
  },
  {
    from: 660,
    dur: BAR,
    el: (fr, d) => (
      <Shot line={W.booked} eyebrow={W.clientSide} src="shots/06-confirm.png" dur={d} phase={fr} cam={{ s: 1.1, x: 195, y: 500 }} camTo={{ s: 1.2, x: 195, y: 560 }}>
        <Tap x={194} y={612} at={2 * BEAT} />
        <Sfx name="success" at={2 * BEAT + 3} volume={0.4} />
      </Shot>
    ),
  },
  // Montage B: the salon side (24–32 s).
  {
    from: 720,
    dur: BAR,
    el: (fr, d) => (
      <Shot line={W.notified} eyebrow={W.salonSide} src={AGENDA} dur={d} phase={fr}>
        <PushBanner at={BEAT} />
      </Shot>
    ),
  },
  {
    from: 780,
    dur: BAR,
    el: (fr, d) => <ConfirmShot from={fr} dur={d} />,
  },
  {
    from: 840,
    dur: BAR,
    el: (fr, d) => (
<WhatsAppShot from={fr} dur={d} />
    ),
  },
  {
    from: 900,
    dur: BAR,
    el: (fr, d) => (
      <Shot line={W.herLanguage} eyebrow={W.salonSide} src="shots/09-confirmed.png" dur={d} phase={fr} cam={CHAT_CAM}>
        <WhatsAppChat ar at={0} />
      </Shot>
    ),
  },
  // Montage C: the agenda (32–40 s), faster: a cut every two beats.
  { from: 960, dur: BAR, el: (fr, d) => <Shot line={W.columns} eyebrow={W.agenda} src={AGENDA} dur={d} phase={fr} cam={{ s: 1.2, x: 216, y: 330 }} camTo={{ s: 1.35, x: 216, y: 360 }} /> },
  {
    from: 1020,
    dur: 2 * BEAT,
    el: (fr, d) => (
      <Shot line={W.add} eyebrow={W.agenda} src={AGENDA} dur={d} phase={fr} cam={{ s: 1.7, x: 300, y: 150 }} camTo={{ s: 1.85, x: 300, y: 150 }}>
        <Tap x={300} y={148} at={8} />
      </Shot>
    ),
  },
  { from: 1050, dur: 2 * BEAT, el: (fr, d) => <Shot line={W.move} eyebrow={W.agenda} src={AGENDA} dur={d} phase={fr} cam={{ s: 1.7, x: 118, y: 584 }} camTo={{ s: 1.85, x: 140, y: 584 }} /> },
  { from: 1080, dur: 2 * BEAT, el: (fr, d) => <Shot line={W.cancel} eyebrow={W.agenda} src={AGENDA} dur={d} phase={fr} cam={{ s: 1.7, x: 216, y: 724 }} camTo={{ s: 1.85, x: 216, y: 724 }} /> },
  { from: 1110, dur: 90, el: (fr, d) => <Shot line={W.phone} eyebrow={W.agenda} src={AGENDA} dur={d} phase={fr} cam={{ s: 1.25, x: 195, y: 420 }} camTo={{ s: 1, x: 195, y: 422 }} /> },
  // Montage D: settings, numbers, the two languages (40–48 s).
  { from: 1200, dur: 6 * BEAT, el: (fr, d) => <Shot line={W.settingsLine} eyebrow={W.settings} src={SETTINGS} dur={d} phase={fr} cam={{ s: 1.6, x: 30, y: 180 }} camTo={{ s: 1.6, x: 30, y: 450 }} /> },
  { from: 1290, dur: BAR, el: () => <NumbersCard /> },
  { from: 1350, dur: 6 * BEAT, el: (fr, d) => <LanguagesShot from={fr} dur={d} /> },
  // Payoff hits (48–52 s), one every two beats.
  ...W.hits.map((line, i): Cut => ({ from: 1440 + i * 2 * BEAT, dur: 2 * BEAT, el: () => <Hit line={line} /> })),
  // End card (52–60 s)
  { from: END, dur: LAUNCH_FRAMES - END, el: () => null },
];

/** The chat is shown whole (no zoom): its bubble is sized to read at phone scale. */
const CHAT_CAM: Cam = { s: 1, x: APP_W / 2, y: 422 };

/** Tap the WhatsApp button on beat 2; the chat with the written message slides up on beat 3. */
const WhatsAppShot: React.FC<{ from: number; dur: number }> = ({ from, dur }) => {
  const f = useCurrentFrame();
  const cam: Cam = f < 2 * BEAT ? { s: 1.55, x: 282, y: 434 } : CHAT_CAM;
  return (
    <Shot line={W.whatsapp} eyebrow={W.salonSide} src="shots/09-confirmed.png" dur={dur} phase={from} cam={cam}>
      <Tap x={282} y={434} at={BEAT} />
      <WhatsAppChat ar={false} at={2 * BEAT} />
    </Shot>
  );
};

/** Tap "Confirmer" on beat 3 and the card turns confirmed. */
const ConfirmShot: React.FC<{ from: number; dur: number }> = ({ from, dur }) => {
  const f = useCurrentFrame();
  const after = f >= 2 * BEAT + 3;
  return (
    <Shot line={W.confirm} eyebrow={W.salonSide} src={after ? 'shots/09-confirmed.png' : 'shots/08-pending.png'} dur={dur} phase={from} cam={{ s: 1.35, x: 195, y: 470 }} camTo={{ s: 1.45, x: 195, y: 480 }}>
      <Tap x={152} y={522} at={2 * BEAT} />
      <Sfx name="success" at={2 * BEAT + 3} volume={0.4} />
    </Shot>
  );
};

/** The client site flips between French and Arabic on every beat. */
const LanguagesShot: React.FC<{ from: number; dur: number }> = ({ from, dur }) => {
  const f = useCurrentFrame();
  const ar = Math.floor(f / BEAT) % 2 === 1;
  return <Shot line={W.languages} eyebrow={W.clientSide} src={ar ? 'flow/ar/hero.png' : 'shots/01-hero.png'} dur={dur} phase={from} />;
};

/* ---------- the film ---------- */

const Music: React.FC = () => (
  <Audio
    src={staticFile('music/lets-move.mp3')}
    trimBefore={TRACK_OFFSET}
    volume={(f) => 0.42 * interpolate(f, [LAUNCH_FRAMES - 70, LAUNCH_FRAMES - 4], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
  />
);

export const Launch: React.FC<z.infer<typeof launchSchema>> = ({ aspect, ctaUrl, cta }) => {
  const L = layoutOf(aspect);
  const f = useCurrentFrame();
  const { width } = useVideoConfig();
  const url = ctaUrl || DEMO_URL;
  return (
    <LayoutCtx.Provider value={L}>
      <AbsoluteFill style={{ background: C.plumDeep, width }}>
        <Glow />
        {CUTS.map((c) => (
          <Sequence key={c.from} from={c.from} durationInFrames={c.dur} name={`cut ${(c.from / 30).toFixed(1)}s`}>
            {c.el(c.from, c.dur)}
          </Sequence>
        ))}
        <Sequence from={END} name="end card">
          <EndCard url={url} mode={cta} />
        </Sequence>
        {/* Black half-beat before the drop: nothing but a thin gold line opening. */}
        {f >= 345 && f < DROP ? (
          <AbsoluteFill style={{ background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ height: 2, width: interpolate(f, [345, DROP], [0, L.W * 0.6]), background: C.gold }} />
          </AbsoluteFill>
        ) : null}
        <Music />
      </AbsoluteFill>
    </LayoutCtx.Provider>
  );
};
