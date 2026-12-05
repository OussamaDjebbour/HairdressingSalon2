import React from 'react';
import QRCode from 'qrcode';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { C, display, silk, text } from './theme';

/**
 * Scenes are written in their own time ("scene frames"). The short cut plays them faster: SpeedCtx says how many
 * scene frames pass per video frame. Always read the frame with useF(), never useCurrentFrame(), inside scenes.
 */
export const SpeedCtx = React.createContext(1);
/** How the video ends: 'bio' for Instagram/TikTok ("link in bio", nobody can scan their own phone), 'qr' to show in person. */
export type CtaMode = 'bio' | 'qr';
export const CtaCtx = React.createContext<CtaMode>('bio');
export function useF() {
  return useCurrentFrame() * React.useContext(SpeedCtx);
}

/** 0 → 1 over `dur` frames starting at `at`, on the silk curve. */
export function prog(frame: number, at: number, dur = 18) {
  return interpolate(frame, [at, at + dur], [0, 1], { easing: silk, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
}

/** Piecewise keyframes [[frame, value], …] with silk easing between each pair. */
export function kf(frame: number, pts: [number, number][]) {
  if (frame <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [f0, v0] = pts[i - 1];
    const [f1, v1] = pts[i];
    if (frame <= f1) return f1 === f0 ? v1 : v0 + (v1 - v0) * silk((frame - f0) / (f1 - f0));
  }
  return pts[pts.length - 1][1];
}

/** Standard enter: rise + fade. Same everywhere so the piece feels like one object. */
export function enter(frame: number, at: number, dur = 18, dist = 40): React.CSSProperties {
  const p = prog(frame, at, dur);
  return { opacity: p, transform: `translateY(${(1 - p) * dist}px)` };
}

const isArabic = (s: string) => /[؀-ۿ]/.test(s);

/* ---------- sound ---------- */

export type SfxName = 'tap' | 'pop' | 'ring' | 'clash' | 'whoosh' | 'chime' | 'success' | 'sparkle';

/** A sound effect at scene frame `at` (converted to video frames when the scene plays faster). */
export const Sfx: React.FC<{ name: SfxName; at: number; volume?: number }> = ({ name, at, volume = 0.5 }) => {
  const speed = React.useContext(SpeedCtx);
  const from = Math.max(0, Math.round(at / speed));
  return (
    <Sequence from={from} durationInFrames={60} layout="none" name={`sfx ${name}`}>
      <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
    </Sequence>
  );
};

/* ---------- the phone ---------- */

// The app is 390 CSS px wide; screenshots are 3× (1170 px). Everything inside the phone is placed in app CSS px × K.
export const APP_W = 390;
export const APP_H = 844;
export const PHONE_W = 520;
export const K = PHONE_W / APP_W;
export const PHONE_H = Math.round(APP_H * K);
const BEZEL = 16;
export const PHONE_OUTER_W = PHONE_W + BEZEL * 2;

export type Cam = { s: number; x: number; y: number };

/**
 * The phone. It always floats a little (bob + tilt). An optional camera zooms the screen's content towards a point
 * (x, y in app CSS px).
 */
export const Phone: React.FC<{
  children: React.ReactNode;
  top?: number;
  left?: number;
  scale?: number;
  rotate?: number;
  cam?: Cam;
  phase?: number;
  still?: boolean;
  style?: React.CSSProperties;
}> = ({ children, top = 330, left, scale = 1, rotate = 0, cam, phase = 0, still, style }) => {
  const frame = useF();
  const t = (frame + phase) / 30;
  const bob = still ? 0 : Math.sin(t * 1.3) * 9;
  const tilt = still ? 0 : Math.sin(t * 0.9 + 1) * 3.2;
  const roll = still ? 0 : Math.sin(t * 0.7) * 0.6;
  const c = cam ?? { s: 1, x: APP_W / 2, y: APP_H / 2 };
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: left ?? (1080 - PHONE_OUTER_W) / 2,
        width: PHONE_OUTER_W,
        height: PHONE_H + BEZEL * 2,
        transform: `scale(${scale}) rotate(${rotate}deg)`,
        transformOrigin: 'center top',
        direction: 'ltr',
        ...style,
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          transform: `translateY(${bob}px) perspective(2400px) rotateY(${tilt}deg) rotate(${roll}deg)`,
          padding: BEZEL,
          borderRadius: 72,
          background: '#1A0D11',
          boxShadow: `0 ${40 + bob}px 90px rgba(42,18,25,0.35), 0 0 0 2px rgba(255,255,255,0.06) inset`,
        }}
      >
        <div style={{ position: 'relative', width: PHONE_W, height: PHONE_H, borderRadius: 56, overflow: 'hidden', background: C.pearl }}>
          <div style={{ position: 'absolute', inset: 0, transform: `scale(${c.s})`, transformOrigin: `${c.x * K}px ${c.y * K}px` }}>{children}</div>
        </div>
      </div>
    </div>
  );
};

/** A capture placed at app-px offset `y` (its full width is the screen width). */
export const Pic: React.FC<{ src: string; y?: number; h?: number; style?: React.CSSProperties }> = ({ src, y = 0, h = APP_H, style }) => (
  <Img src={staticFile(src)} style={{ position: 'absolute', left: 0, top: y * K, width: PHONE_W, height: h * K, ...style }} />
);

/** Which state images show at `frame`: each swap fades in over `fade` frames on top of the previous one. */
export function swaps(frame: number, list: [number, string][], fade = 5) {
  const out: { src: string; o: number }[] = [];
  list.forEach(([at, src], i) => {
    if (i > 0 && frame < at) return;
    out.push({ src, o: i === 0 ? 1 : interpolate(frame, [at, at + fade], [0, 1], { extrapolateRight: 'clamp' }) });
  });
  return out.slice(-2);
}

/**
 * The client site: the booking section scrolled by `scroll` app px under the fixed top bar. The camera (and the
 * children: taps, highlights, in screen app px) zoom under the bar, which stays put like the real sticky header.
 */
export const ClientPage: React.FC<{
  states: { src: string; o: number }[];
  scroll: number;
  header: string;
  h?: number;
  cam?: Cam;
  children?: React.ReactNode;
}> = ({ states, scroll, header, h = 1600, cam, children }) => {
  const HEADER = 65;
  const c = cam ?? { s: 1, x: APP_W / 2, y: APP_H / 2 };
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, clipPath: `inset(${HEADER * K}px 0 0 0)`, background: C.pearl100 }}>
        <div style={{ position: 'absolute', inset: 0, transform: `scale(${c.s})`, transformOrigin: `${c.x * K}px ${c.y * K}px` }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: HEADER * K, bottom: 0, overflow: 'hidden' }}>
            {states.map((st) => (
              <Pic key={st.src} src={st.src} y={-scroll} h={h} style={{ opacity: st.o }} />
            ))}
          </div>
          {children}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: HEADER * K, overflow: 'hidden', boxShadow: '0 1px 0 rgba(42,18,25,0.08)', zIndex: 25 }}>
        <Pic src={header} h={1600} />
      </div>
    </>
  );
};

/** A tap at app px (x, y) of the screen: a gold dot presses, then a ring spreads; with a click. */
export const Tap: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const frame = useF();
  const local = frame - at;
  const visible = local >= -6 && local <= 16;
  const arrive = interpolate(local, [-6, 0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const press = interpolate(local, [-6, 0, 4, 10], [1.5, 1.1, 0.8, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ring = interpolate(local, [2, 16], [1, 2.4], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const fade = Math.min(arrive, interpolate(local, [9, 16], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  return (
    <>
      <Sfx name="tap" at={at} volume={0.45} />
      {visible ? (
        <div style={{ position: 'absolute', left: x * K, top: y * K, opacity: fade, pointerEvents: 'none', zIndex: 20 }}>
          <div style={{ position: 'absolute', width: 64, height: 64, left: -32, top: -32, borderRadius: 999, background: 'rgba(233,213,179,0.6)', border: `4px solid ${C.goldDeep}`, transform: `scale(${press})` }} />
          <div style={{ position: 'absolute', width: 64, height: 64, left: -32, top: -32, borderRadius: 999, border: `3px solid ${C.goldDeep}`, transform: `scale(${ring})`, opacity: local < 2 ? 0 : 1 - (ring - 1) / 1.5 }} />
        </div>
      ) : null}
    </>
  );
};

/** A gold frame on an area of the screen (app px), dimming the rest. */
export const Highlight: React.FC<{ x: number; y: number; w: number; h: number; at: number; until?: number }> = ({ x, y, w, h, at, until = 99999 }) => {
  const frame = useF();
  const p = prog(frame, at, 14) * (1 - prog(frame, until, 10));
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x * K - 6,
        top: y * K - 6,
        width: w * K + 12,
        height: h * K + 12,
        border: `5px solid ${C.goldDeep}`,
        borderRadius: 10,
        boxShadow: `0 0 0 9999px rgba(42,18,25,${0.3 * p})`,
        opacity: p,
        transform: `scale(${1.05 - 0.05 * p})`,
        zIndex: 15,
      }}
    />
  );
};

/**
 * Text typed into a form field. `x` is the text's start (left edge, or right edge when `rtl`), `y` the top of a
 * 24 px line, in app px. Covers the field's placeholder while typing, as a real field does.
 */
export const Typing: React.FC<{ text: string; at: number; x: number; y: number; perChar?: number; until?: number; rtl?: boolean }> = ({
  text: s,
  at,
  x,
  y,
  perChar = 1.6,
  until = 99999,
  rtl,
}) => {
  const frame = useF();
  if (frame < at || frame >= until) return null;
  const n = Math.min(s.length, Math.floor((frame - at) / perChar) + 1);
  const caretOn = Math.floor(frame / 8) % 2 === 0 || n < s.length;
  const W = 280;
  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      style={{
        position: 'absolute',
        left: (rtl ? x - W : x) * K,
        top: y * K,
        width: W * K,
        height: 24 * K,
        display: 'flex',
        alignItems: 'center',
        fontFamily: text,
        fontSize: 16 * K,
        color: '#2A1219',
        background: C.pearl,
        zIndex: 5,
      }}
    >
      {s.slice(0, n)}
      <span style={{ width: 2, height: 20 * K, background: caretOn ? C.plum : 'transparent', marginInlineStart: 2 }} />
    </div>
  );
};

/** A bottom sheet sliding up over the current screen: the capture's part below `top` slides, the dimmed part above fades. */
export const SheetUp: React.FC<{ src: string; top: number; at: number; out?: number }> = ({ src, top, at, out = 99999 }) => {
  const frame = useF();
  const p = prog(frame, at, 16) * (1 - prog(frame, out, 12));
  return (
    <>
      <Sfx name="whoosh" at={at} volume={0.3} />
      {out < 99999 ? <Sfx name="whoosh" at={out} volume={0.18} /> : null}
      {p > 0 ? (
        <>
          <Pic src={src} style={{ clipPath: `inset(0 0 ${(APP_H - top) * K}px 0)`, opacity: p }} />
          <Pic src={src} style={{ clipPath: `inset(${top * K}px 0 0 0)`, transform: `translateY(${(1 - p) * (APP_H - top) * K}px)` }} />
        </>
      ) : null}
    </>
  );
};

/** A page pushed in from the side (navigating into a section), from the left in RTL. */
export const PushIn: React.FC<{ children: React.ReactNode; at: number; rtl?: boolean }> = ({ children, at, rtl }) => {
  const frame = useF();
  const p = prog(frame, at, 16);
  return (
    <>
      <Sfx name="whoosh" at={at} volume={0.25} />
      {p > 0 ? (
        <div style={{ position: 'absolute', inset: 0, transform: `translateX(${(1 - p) * PHONE_W * (rtl ? -1 : 1)}px)`, boxShadow: '0 0 40px rgba(0,0,0,0.15)' }}>{children}</div>
      ) : null}
    </>
  );
};

/* ---------- type ---------- */

/** Headline whose words rise in one after another (right to left for Arabic). */
export const Title: React.FC<{
  children: string;
  at?: number;
  color?: string;
  size?: number;
  top?: number;
  italic?: boolean;
  style?: React.CSSProperties;
}> = ({ children, at = 0, color = C.ink, size = 72, top = 120, italic, style }) => {
  const frame = useF();
  const ar = isArabic(children);
  const words = children.split(' ');
  return (
    <div
      dir={ar ? 'rtl' : 'ltr'}
      style={{
        position: 'absolute',
        top,
        left: 50,
        right: 50,
        textAlign: 'center',
        fontFamily: display,
        fontStyle: italic && !ar ? 'italic' : 'normal',
        fontSize: ar ? size * 1.02 : size,
        lineHeight: ar ? 1.35 : 1.12,
        color,
        zIndex: 30,
        ...style,
      }}
    >
      {words.map((w, i) => (
        <span key={i} style={{ display: 'inline-block', marginInlineEnd: '0.26em', ...enter(frame, at + i * 3, 16, 28) }}>
          {w}
        </span>
      ))}
    </div>
  );
};

export const Chip: React.FC<{ children: React.ReactNode; at: number; bg?: string; color?: string; style?: React.CSSProperties; pulse?: boolean }> = ({
  children,
  at,
  bg = C.gold,
  color = C.ink,
  style,
  pulse,
}) => {
  const frame = useF();
  const p = prog(frame, at, 14);
  const pop = interpolate(frame - at, [0, 8, 16], [0.8, 1.08, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const beat = pulse ? 1 + Math.max(0, Math.sin((frame - at) / 9)) * 0.03 : 1;
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 14,
        padding: '16px 28px',
        borderRadius: 6,
        background: bg,
        color,
        fontFamily: text,
        fontSize: 38,
        fontWeight: 500,
        opacity: p,
        transform: `translateY(${(1 - p) * 24}px) scale(${pop * beat})`,
        boxShadow: '0 12px 30px rgba(42,18,25,0.18)',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** A QR code drawn as SVG (black on white, quiet zone included). */
export const Qr: React.FC<{ value: string; size: number }> = ({ value, size }) => {
  const qr = React.useMemo(() => QRCode.create(value, { errorCorrectionLevel: 'M' }), [value]);
  const n = qr.modules.size;
  const quiet = 2;
  const cells: string[] = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.modules.data[y * n + x]) cells.push(`M${x + quiet} ${y + quiet}h1v1h-1z`);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${n + quiet * 2} ${n + quiet * 2}`} shapeRendering="crispEdges">
      <rect width="100%" height="100%" fill="#fff" />
      <path d={cells.join('')} fill={C.plumDeep} />
    </svg>
  );
};

/* ---------- scene frame ---------- */

/** Slow-moving soft light behind every scene, so no frame is ever fully still. */
const Backdrop: React.FC<{ dark: boolean }> = ({ dark }) => {
  const frame = useF();
  const t = frame / 30;
  const blobs = dark
    ? [
        { c: 'rgba(233,213,179,0.13)', r: 760, x: 200 + Math.sin(t * 0.4) * 160, y: 380 + Math.cos(t * 0.33) * 140 },
        { c: 'rgba(160,74,95,0.35)', r: 900, x: 900 + Math.cos(t * 0.3) * 160, y: 1450 + Math.sin(t * 0.37) * 160 },
      ]
    : [
        { c: 'rgba(233,213,179,0.55)', r: 760, x: 160 + Math.sin(t * 0.4) * 160, y: 420 + Math.cos(t * 0.33) * 140 },
        { c: 'rgba(214,170,180,0.35)', r: 860, x: 940 + Math.cos(t * 0.3) * 160, y: 1500 + Math.sin(t * 0.37) * 160 },
      ];
  return (
    <AbsoluteFill>
      {blobs.map((b, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: b.x - b.r / 2,
            top: b.y - b.r / 2,
            width: b.r,
            height: b.r,
            borderRadius: 999,
            background: `radial-gradient(circle, ${b.c} 0%, transparent 68%)`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

/** Scene background + the fade (with a slight settle) that lays it over the previous scene's tail; a soft whoosh. */
export const SceneFrame: React.FC<{ bg: string; first?: boolean; children: React.ReactNode }> = ({ bg, first, children }) => {
  const frame = useF();
  const o = first ? 1 : interpolate(frame, [0, 10], [0, 1], { extrapolateRight: 'clamp' });
  const s = first ? 1 : interpolate(frame, [0, 14], [1.03, 1], { easing: silk, extrapolateRight: 'clamp' });
  const dark = bg === C.plum || bg === C.plumDeep;
  return (
    <AbsoluteFill style={{ background: bg, opacity: o, transform: `scale(${s})` }}>
      {first ? null : <Sfx name="whoosh" at={0} volume={0.12} />}
      <Backdrop dark={dark} />
      {children}
    </AbsoluteFill>
  );
};
