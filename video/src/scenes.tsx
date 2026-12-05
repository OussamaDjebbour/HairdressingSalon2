import React from 'react';
import { interpolate } from 'remotion';
import { Bell, CalendarPlus, MessageCircle, Moon, MoveHorizontal, Phone as PhoneIcon, PhoneMissed, X } from 'lucide-react';
import { C, arabic, display, silk, text } from './theme';
import {
  CtaCtx,
  Chip,
  ClientPage,
  Highlight,
  Phone,
  PHONE_H,
  PHONE_OUTER_W,
  Pic,
  PushIn,
  Qr,
  SceneFrame,
  SheetUp,
  Sfx,
  Tap,
  Title,
  Typing,
  enter,
  kf,
  prog,
  swaps,
  useF,
} from './components';
import { BRAND, copy, DEMO_URL } from './copy';
import { FLOW, WA_ARABIC } from './flow';
import type { Lang, Scene } from './timeline';

type P = { scene: Scene; lang: Lang; first?: boolean; ctaUrl: string };
const at = (s: Scene, i: number) => s.chunks[i]?.from ?? 0;
const H = 65; // the client site's sticky header (app px)

/* 1 — Problem: calls and messages pile up. */
export const Problem: React.FC<P> = ({ scene, lang, first }) => {
  const frame = useF();
  const t = copy[lang];
  const c1 = at(scene, 1);
  const cards = [
    { icon: 'call', label: t.call, sub: '0661 •• •• 12', at: 6 },
    { icon: 'wa', label: 'WhatsApp', sub: t.wa1, at: c1 },
    { icon: 'wa', label: 'WhatsApp', sub: t.wa2, at: c1 + 14 },
    { icon: 'call', label: t.call, sub: '0770 •• •• 48', at: c1 + 26 },
    { icon: 'wa', label: 'WhatsApp', sub: t.wa3, at: c1 + 38 },
  ];
  const shake = (f: number) => (frame > f && frame < f + 14 ? Math.sin((frame - f) * 2.2) * 6 : 0);
  return (
    <SceneFrame bg={C.plumDeep} first={first}>
      <Title color={C.pearl} top={150}>{t.problemTitle}</Title>
      <div style={{ position: 'absolute', top: 470, left: 120, right: 120 }}>
        {cards.map((c, i) => {
          const p = prog(frame, c.at, 14);
          const drift = Math.sin((frame + i * 17) / 14) * 5;
          const ring = c.icon === 'call' ? Math.sin((frame - c.at) * 1.6) * 12 * Math.max(0, 1 - (frame - c.at) / 40) : 0;
          return (
            <React.Fragment key={i}>
              <Sfx name={c.icon === 'call' ? 'ring' : 'pop'} at={c.at} volume={c.icon === 'call' ? 0.28 : 0.5} />
              {frame < c.at ? null : (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 26,
                    marginBottom: 22,
                    padding: '24px 30px',
                    borderRadius: 22,
                    background: 'rgba(251,249,248,0.97)',
                    transform: `translateY(${(1 - p) * -40 + drift}px) scale(${0.88 + 0.12 * p}) rotate(${(i % 2 ? 1 : -1) * 1.2 + shake(c.at)}deg)`,
                    opacity: p,
                    boxShadow: '0 18px 40px rgba(0,0,0,0.3)',
                  }}
                >
                  <div style={{ width: 76, height: 76, borderRadius: 999, flex: 'none', display: 'grid', placeItems: 'center', background: c.icon === 'call' ? C.rust : C.green, transform: `rotate(${ring}deg)` }}>
                    {c.icon === 'call' ? <PhoneIcon size={38} color="#fff" /> : <MessageCircle size={38} color="#fff" />}
                  </div>
                  <div style={{ fontFamily: text, color: C.ink }}>
                    <div style={{ fontSize: 34, fontWeight: 500 }}>{c.label}</div>
                    <div style={{ fontSize: 32, color: C.muted }}>{c.sub}</div>
                  </div>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </SceneFrame>
  );
};

/* 2 — Stakes: missed calls are lost clients; a slip books two at the same time. */
export const Stakes: React.FC<P> = ({ scene, lang }) => {
  const frame = useF();
  const t = copy[lang];
  const n = Math.round(interpolate(frame, [at(scene, 0), at(scene, 0) + 24], [0, 3], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const beat = 1 + Math.max(0, Math.sin(frame / 7)) * 0.04;
  const c1 = at(scene, 1);
  const slide = prog(frame, c1 + 6, 20);
  const hit = frame > c1 + 24 && frame < c1 + 40 ? Math.sin((frame - c1 - 24) * 2.4) * 10 : 0;
  return (
    <SceneFrame bg={C.pearl}>
      <Sfx name="clash" at={c1 + 24} volume={0.6} />
      <div style={{ position: 'absolute', top: 260, left: 0, right: 0, textAlign: 'center', ...enter(frame, 0) }}>
        <div style={{ transform: `rotate(${Math.sin(frame / 3) * 6}deg)`, display: 'inline-block' }}>
          <PhoneMissed size={110} color={C.rust} />
        </div>
        <div style={{ fontFamily: display, fontSize: 260, color: C.rust, lineHeight: 1, transform: `scale(${beat})` }}>{n}</div>
        <div style={{ fontFamily: text, fontSize: 46, color: C.ink }}>{t.missed}</div>
        <div style={{ fontFamily: text, fontSize: 46, color: C.rust, marginTop: 14, ...enter(frame, at(scene, 0) + 30) }}>{t.lost}</div>
      </div>
      <div style={{ position: 'absolute', top: 1000, left: 110, right: 110, height: 420, ...enter(frame, c1 - 4) }}>
        <div style={{ position: 'absolute', inset: 0, background: '#F5EEDC', borderRadius: 8, backgroundImage: 'repeating-linear-gradient(transparent 0 62px, rgba(120,90,60,0.18) 62px 63px)', transform: `translateY(${Math.sin(frame / 12) * 4}px)` }} />
        {[t.clashA, t.clashB].map((name, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: 120,
              left: 60,
              right: 60,
              textAlign: 'center',
              fontFamily: text,
              fontStyle: lang === 'ar' ? 'normal' : 'italic',
              fontSize: 52,
              color: frame > c1 + 24 ? C.rust : '#4A3A2E',
              transform: `translateX(${(i ? 1 : -1) * (1 - slide) * 300 + hit}px) translateY(${i * 78 - 50 + (1 - slide) * (i ? 40 : -40)}px)`,
            }}
          >
            {name}
          </div>
        ))}
        <div style={{ position: 'absolute', top: 290, left: 0, right: 0, textAlign: 'center' }}>
          <Chip at={c1 + 28} bg={C.rust} color={C.white}>{t.sameTime}</Chip>
        </div>
      </div>
    </SceneFrame>
  );
};

/* 3 — Solution: the salon's own site, open all night; a tap on "Prendre rendez-vous" scrolls to booking. */
export const Solution: React.FC<P> = ({ scene, lang }) => {
  const frame = useF();
  const t = copy[lang];
  const f = FLOW[lang];
  const c1 = at(scene, 1);
  const end = scene.dur;
  const rise = prog(frame, c1 - 8, 26);
  const settle = prog(frame, end - 44, 18); // the phone moves to where the booking scene has it
  const tapAt = end - 26;
  const sc = prog(frame, tapAt + 4, 18); // the page scrolls from the hero to the booking section
  return (
    <SceneFrame bg={C.plum}>
      <Sfx name="whoosh" at={c1 - 8} volume={0.25} />
      <Sfx name="whoosh" at={tapAt + 4} volume={0.22} />
      <div style={{ opacity: 1 - settle }}>
        <div style={{ position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center', ...enter(frame, 4) }}>
          <div style={{ display: 'inline-block', transform: `rotate(${Math.sin(frame / 20) * 10}deg)` }}>
            <Moon size={64} color={C.gold} />
          </div>
        </div>
        <Title color={C.pearl} top={210} at={10}>{t.solutionTitle}</Title>
        <div style={{ position: 'absolute', top: 395, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 20, zIndex: 30 }}>
          <Chip at={c1 + 16} style={{ fontSize: 32 }}>{t.yourSite}</Chip>
          <Chip at={c1 + 28} style={{ fontSize: 32 }}>{t.open247}</Chip>
        </div>
      </div>
      <Phone top={interpolate(settle, [0, 1], [500, 300]) + (1 - rise) * 1400} scale={interpolate(settle, [0, 1], [0.92, 1])}>
        <div style={{ position: 'absolute', inset: 0, transform: `translateY(${-sc * PHONE_H}px)` }}>
          <Pic src={f.hero} />
          <Tap x={f.heroCta[0]} y={f.heroCta[1]} at={tapAt} />
        </div>
        <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - sc) * PHONE_H}px)` }}>
          <ClientPage states={[{ src: `${f.dir}/b0.png`, o: 1 }]} scroll={0} header={`${f.dir}/header.png`} />
        </div>
      </Phone>
    </SceneFrame>
  );
};

/* 4 — Client side, really clicked through: services → stylist → date → time → plan. */
export const Client: React.FC<P> = ({ scene, lang }) => {
  const frame = useF();
  const t = copy[lang];
  const f = FLOW[lang];
  const d = f.dir;
  const S = Math.max(at(scene, 1), 88); // stylist step
  const T = Math.max(at(scene, 2), S + 56); // slots
  const { svc, sty, slots } = f;

  const scroll = kf(frame, [
    [0, 0], [6, 0], [18, svc.s1], [28, svc.s1], [38, svc.s2], [60, svc.s2], [72, svc.s3], [83, svc.s3],
    [84, 0], [T, 0], [T + 14, slots.scroll], [T + 60, slots.scroll], [T + 76, slots.planScroll], [T + 89, slots.planScroll],
    [T + 90, 0], [T + 94, 0], [T + 108, f.form.scroll],
  ]);
  const states = swaps(frame, [
    [0, `${d}/b0.png`],
    [24, `${d}/b1.png`],
    [44, `${d}/b2.png`],
    [56, `${d}/b3.png`],
    [84, `${d}/s0.png`],
    [S + 8, `${d}/s1.png`],
    [S + 20, `${d}/s2.png`],
    [S + 34, `${d}/t0.png`],
    [S + 48, `${d}/t1.png`],
    [T + 50, `${d}/t2.png`],
    [T + 90, `${d}/c0.png`],
  ]);
  const cam = {
    s: kf(frame, [[0, 1], [14, 1.1], [80, 1.1], [90, 1], [S, 1], [S + 10, 1.12], [S + 40, 1.12], [S + 50, 1], [T + 46, 1], [T + 56, 1.1], [T + 88, 1.1], [T + 96, 1]]),
    x: 195,
    y: kf(frame, [[0, 380], [80, 380], [S, 540], [S + 40, 540], [T + 46, 420], [T + 88, 460]]),
  };
  const step = frame < S - 2 ? 0 : frame < S + 34 ? 1 : 2;
  const stepStart = [0, S - 2, S + 34];
  const steps = [t.step1, t.step2, t.step3];
  return (
    <SceneFrame bg={C.pearl100}>
      <Sfx name="whoosh" at={84} volume={0.15} />
      <Sfx name="whoosh" at={S + 34} volume={0.15} />
      <Phone top={300}>
        <ClientPage states={states} scroll={scroll} header={`${d}/header.png`} cam={cam}>
          {/* services */}
          <Tap x={svc.coupe[0]} y={svc.coupe[1] - svc.s1 + H} at={22} />
          <Tap x={svc.ongles[0]} y={svc.ongles[1] - svc.s2 + H} at={42} />
          <Tap x={svc.mani[0]} y={svc.mani[1] - svc.s2 + H} at={54} />
          <Tap x={svc.cont[0]} y={svc.cont[1] - svc.s3 + H} at={80} />
          {/* stylists */}
          <Tap x={sty.amina[0]} y={sty.amina[1] + H} at={S + 6} />
          <Tap x={sty.sara[0]} y={sty.sara[1] + H} at={S + 18} />
          <Tap x={sty.cont[0]} y={sty.cont[1] + H} at={S + 30} />
          {/* date, time */}
          <Tap x={f.day[0]} y={f.day[1] + H} at={S + 46} />
          <Highlight x={slots.box[0]} y={slots.box[1] - slots.scroll + H} w={slots.box[2]} h={slots.box[3]} at={T + 16} until={T + 44} />
          <Tap x={slots.ten[0]} y={slots.ten[1] - slots.scroll + H} at={T + 48} />
          <Tap x={slots.cont[0]} y={slots.cont[1] - slots.planScroll + H} at={T + 86} />
        </ClientPage>
      </Phone>
      <div style={{ position: 'absolute', top: 150, left: 60, right: 60, display: 'flex', justifyContent: 'center', gap: 18, zIndex: 30 }}>
        {steps.map((s, i) => {
          const active = i === step;
          const done = i < step;
          const pop = active ? 1 + 0.08 * (1 - prog(frame, stepStart[i], 12)) : 1;
          return (
            <div
              key={s}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '14px 24px',
                borderRadius: 6,
                fontFamily: text,
                fontSize: 36,
                background: active ? C.plum : C.pearl100,
                color: active ? C.pearl : done ? C.plum : C.muted,
                border: `2px solid ${active || done ? C.plum : C.pearl200}`,
                opacity: prog(frame, 2 + i * 4, 16),
                transform: `scale(${pop})`,
              }}
            >
              <span style={{ fontFamily: display, fontSize: 40 }}>{done ? '✓' : i + 1}</span> {s}
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', top: 1500, left: 0, right: 0, textAlign: 'center', zIndex: 30, opacity: 1 - prog(frame, T + 80, 10) }}>
        <Chip at={T + 18}>{t.onlyFree}</Chip>
      </div>
    </SceneFrame>
  );
};

/* 5 — She types her name and number and sends; the owner's phone lights up. */
export const Notify: React.FC<P> = ({ scene, lang }) => {
  const frame = useF();
  const t = copy[lang];
  const f = FLOW[lang];
  const { form } = f;
  const c1 = at(scene, 1);
  const SC = form.scroll;
  const lock = prog(frame, c1 - 10, 12);
  const banner = prog(frame, c1 + 6, 16);
  const buzz = frame > c1 + 8 && frame < c1 + 26 ? Math.sin((frame - c1) * 3.1) * 7 : 0;
  const states = swaps(frame, [[0, `${f.dir}/c0.png`], [46, `${f.dir}/c1.png`]], 3);
  const bannerPop = interpolate(frame - c1 - 6, [0, 10, 18], [0.9, 1.03, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const bellSwing = Math.sin((frame - c1) * 1.2) * 14 * Math.max(0, 1 - Math.abs(frame - c1 - 20) / 30);
  return (
    <SceneFrame bg={C.plum}>
      <Sfx name="whoosh" at={56} volume={0.2} />
      <Sfx name="chime" at={c1 + 6} volume={0.6} />
      <Title color={C.pearl} top={140} at={c1 - 4}>{t.notifyTitle}</Title>
      <div style={{ position: 'absolute', inset: 0, transform: `translateX(${buzz}px)` }}>
        <Phone top={300}>
          <ClientPage states={states} scroll={SC} header={`${f.dir}/header.png`} cam={{ s: kf(frame, [[0, 1], [8, 1.12], [56, 1.12], [70, 1]]), x: 195, y: 330 }}>
            <Tap x={195} y={form.nameTop - SC + H + 25} at={2} />
            <Typing text={form.name} at={4} x={form.nameRtl ? 333 : 57} y={form.nameTop - SC + H + 13} until={46} rtl={form.nameRtl} />
            <Tap x={195} y={form.phoneTop - SC + H + 25} at={22} />
            <Typing text="0550 12 34 56" at={24} perChar={1.5} x={57} y={form.phoneTop - SC + H + 13} until={46} />
            <Tap x={195} y={form.confY - SC + H} at={52} />
          </ClientPage>
          {/* Lock screen */}
          <div dir={lang === 'ar' ? 'rtl' : 'ltr'} style={{ position: 'absolute', inset: 0, opacity: lock, background: `linear-gradient(170deg, ${C.plumSoft}, ${C.plumDeep})`, zIndex: 40 }}>
            <div style={{ marginTop: 150, textAlign: 'center', fontFamily: text, color: C.pearl }}>
              <div style={{ fontSize: 30, opacity: 0.85 }}>{t.lockDate}</div>
              <div style={{ fontSize: 150, fontWeight: 300, lineHeight: 1.05 }}>21:47</div>
            </div>
            <div
              style={{
                position: 'absolute',
                left: 22,
                right: 22,
                top: 470,
                padding: '24px 26px',
                borderRadius: 30,
                background: 'rgba(251,249,248,0.95)',
                fontFamily: text,
                color: C.ink,
                opacity: banner,
                transform: `translateY(${(1 - banner) * -160}px) scale(${bannerPop})`,
                boxShadow: '0 20px 40px rgba(0,0,0,0.25)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 24, color: C.muted, marginBottom: 10 }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: C.plum, display: 'grid', placeItems: 'center', transform: `rotate(${bellSwing}deg)` }}>
                  <Bell size={24} color={C.gold} />
                </div>
                <span style={{ flex: 1 }}>Élégance</span>
                <span>{t.now}</span>
              </div>
              <div style={{ fontSize: 28, fontWeight: 500 }}>{t.pushTitle}</div>
              <div style={{ fontSize: 26, lineHeight: 1.35 }}>{t.pushBody1}</div>
              <div style={{ fontSize: 26, lineHeight: 1.35, color: C.muted }}>{t.pushBody2}</div>
            </div>
          </div>
        </Phone>
      </div>
    </SceneFrame>
  );
};

/* 6 — The waiting list slides up; one tap confirms; the WhatsApp message is ready, in the client's language. */
export const Confirm: React.FC<P> = ({ scene, lang }) => {
  const frame = useF();
  const t = copy[lang];
  const f = FLOW[lang];
  const { admin } = f;
  const c1 = at(scene, 1);
  const c2 = at(scene, 2);
  const tapConfirm = Math.max(at(scene, 0) + 14, 36);
  const bubble = prog(frame, c1 + 14, 18);
  const flip = prog(frame, c2 - 2, 16); // 0 = the confirmed client's French message, 1 = another client's, in Arabic
  const angle = flip * 180;
  const second = angle > 90;
  const msg = second ? WA_ARABIC : f.waFirst;
  return (
    <SceneFrame bg={C.pearl100}>
      <Sfx name="success" at={tapConfirm + 3} volume={0.45} />
      <Sfx name="pop" at={c1 + 14} volume={0.5} />
      <Sfx name="whoosh" at={c2 - 2} volume={0.2} />
      <Title top={140}>{t.confirmTitle}</Title>
      <Phone top={330} cam={{ s: kf(frame, [[0, 1], [20, 1], [32, 1.14], [c1 + 10, 1.14], [c1 + 22, 1]]), x: 195, y: 290 }}>
        <Pic src={`${f.dir}/a0.png`} />
        <SheetUp src={`${f.dir}/p0.png`} top={68} at={12} />
        {frame >= tapConfirm + 3 ? <Pic src={`${f.dir}/p1.png`} style={{ opacity: prog(frame, tapConfirm + 3, 5) }} /> : null}
        <Tap x={admin.badge[0]} y={admin.badge[1]} at={8} />
        <Tap x={admin.pendConf[0]} y={admin.pendConf[1]} at={tapConfirm} />
        <Tap x={admin.wa[0]} y={admin.wa[1]} at={c1 + 6} />
      </Phone>
      {/* The pre-written message, as WhatsApp opens it; it flips to another client's, in Arabic. */}
      <div
        style={{
          position: 'absolute',
          left: 90,
          right: 90,
          top: 900,
          opacity: bubble,
          transform: `translateY(${(1 - bubble) * 80 + Math.sin(frame / 16) * 6}px) perspective(2000px) rotateY(${second ? angle - 180 : angle}deg)`,
          borderRadius: 26,
          overflow: 'hidden',
          boxShadow: '0 30px 70px rgba(42,18,25,0.35)',
          zIndex: 40,
          direction: 'ltr',
        }}
      >
        <div style={{ background: C.green, color: '#fff', fontFamily: text, fontSize: 32, padding: '20px 30px', display: 'flex', alignItems: 'center', gap: 16 }}>
          <MessageCircle size={34} /> {msg.name}
        </div>
        <div style={{ background: '#EFE7DD', padding: 28 }}>
          <div
            dir={second ? 'rtl' : 'ltr'}
            style={{
              marginInlineStart: 60,
              background: '#DCF8C6',
              borderRadius: 18,
              padding: '20px 26px',
              fontFamily: second ? arabic : text,
              fontSize: second ? 34 : 33,
              lineHeight: second ? 1.6 : 1.4,
              color: '#1b1b1b',
              textAlign: 'start',
            }}
          >
            {msg.text}
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1515, left: 0, right: 0, textAlign: 'center', zIndex: 40 }}>
        <Chip at={c2 + 4}>{t.herLanguage}</Chip>
      </div>
    </SceneFrame>
  );
};

/* 7 — The agenda: the camera runs along the stylists' columns; add a booking, open one to move or cancel it. */
export const Agenda: React.FC<P> = ({ scene, lang }) => {
  const frame = useF();
  const t = copy[lang];
  const f = FLOW[lang];
  const { admin } = f;
  const c1 = at(scene, 1);
  const openE = c1 + 40;
  const cam = {
    s: kf(frame, [[0, 1], [14, 1.45], [c1 - 14, 1.45], [c1 - 2, 1], [openE + 10, 1], [openE + 24, 1.12]]),
    x: kf(frame, [[0, admin.cols[0]], [14, admin.cols[0]], [c1 - 20, admin.cols[1]], [c1 - 2, 195]]),
    y: kf(frame, [[0, 330], [c1 - 2, 330], [openE + 10, 330], [openE + 24, 700]]),
  };
  const actions = [
    { label: t.add, icon: <CalendarPlus size={34} />, at: c1 },
    { label: t.move, icon: <MoveHorizontal size={34} />, at: openE + 16 },
    { label: t.cancel, icon: <X size={34} />, at: openE + 26 },
  ];
  return (
    <SceneFrame bg={C.pearl}>
      <Title top={140}>{t.agendaTitle}</Title>
      <Phone top={330} cam={cam}>
        <Pic src={`${f.dir}/a1.png`} />
        <Tap x={admin.add[0]} y={admin.add[1]} at={c1 + 2} />
        <SheetUp src={`${f.dir}/n0.png`} top={155} at={c1 + 6} out={c1 + 28} />
        <Tap x={admin.bookingTap[0]} y={admin.bookingTap[1]} at={openE - 4} />
        <SheetUp src={`${f.dir}/e0.png`} top={166} at={openE} />
        <Highlight x={admin.move[0]} y={admin.move[1]} w={admin.move[2]} h={admin.move[3]} at={openE + 18} until={openE + 28} />
        <Highlight x={admin.cancel[0]} y={admin.cancel[1]} w={admin.cancel[2]} h={admin.cancel[3]} at={openE + 28} />
      </Phone>
      <div style={{ position: 'absolute', top: 1515, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 22, zIndex: 30 }}>
        {actions.map((a) => (
          <Chip key={a.label} at={a.at} bg={C.plum} color={C.pearl}>
            {a.icon}
            {a.label}
          </Chip>
        ))}
      </div>
    </SceneFrame>
  );
};

/* 8 — Settings (into "Prestations & prix", the promotion), then last month's numbers scrolling by. */
export const Manage: React.FC<P> = ({ scene, lang }) => {
  const frame = useF();
  const t = copy[lang];
  const f = FLOW[lang];
  const c1 = at(scene, 1);
  const n = Math.round(interpolate(frame, [c1 + 14, c1 + 44], [0, 358500], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: silk }));
  const card = prog(frame, c1 + 10, 18);
  const stScroll = kf(frame, [[c1 + 16, 0], [scene.dur, 560]]);
  const rtl = lang === 'ar';
  return (
    <SceneFrame bg={C.pearl100}>
      <Title top={140}>{t.manageTitle}</Title>
      <Phone top={330} cam={{ s: kf(frame, [[0, 1], [20, 1], [30, 1.12], [c1 - 6, 1.12], [c1 + 4, 1]]), x: 195, y: 300 }}>
        <Pic src={`${f.dir}/g0.png`} />
        <Tap x={f.admin.svc[0]} y={f.admin.svc[1]} at={10} />
        <PushIn at={14} rtl={rtl}>
          <Pic src={`${f.dir}/g1.png`} />
          <Highlight x={f.admin.promo[0]} y={f.admin.promo[1]} w={f.admin.promo[2]} h={f.admin.promo[3]} at={36} until={c1 - 4} />
        </PushIn>
        <PushIn at={c1} rtl={rtl}>
          <div style={{ position: 'absolute', inset: 0, background: C.pearl }}>
            <Pic src={`${f.dir}/st.png`} y={-stScroll} h={1700} />
          </div>
        </PushIn>
      </Phone>
      <div style={{ position: 'absolute', top: 1515, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 22, opacity: 1 - prog(frame, c1, 10), zIndex: 30 }}>
        <Chip at={at(scene, 0) + 4}>{t.prices}</Chip>
        <Chip at={at(scene, 0) + 18}>{t.hours}</Chip>
        <Chip at={36}>{t.promos}</Chip>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 110,
          right: 110,
          top: 1230,
          padding: '30px 40px',
          borderRadius: 10,
          background: C.plum,
          color: C.pearl,
          textAlign: 'center',
          opacity: card,
          transform: `translateY(${(1 - card) * 50 + Math.sin(frame / 15) * 5}px)`,
          boxShadow: '0 30px 70px rgba(42,18,25,0.35)',
          zIndex: 30,
        }}
      >
        <div style={{ fontFamily: text, fontSize: 34, color: C.gold }}>{t.revenue}</div>
        <div style={{ fontFamily: display, fontSize: 104, lineHeight: 1.1, direction: 'ltr' }}>{n.toLocaleString('fr-FR').replace(/ | /g, ' ')} DA</div>
        <div style={{ fontFamily: text, fontSize: 32, color: '#A8D5A8', opacity: prog(frame, c1 + 44, 12) }}>↗ {t.growth}</div>
      </div>
    </SceneFrame>
  );
};

/* The sign-up offer: a gold seal that spins in, with rays turning behind it. */
export const FreeMonthSeal: React.FC<{ at: number; lang: Lang; top?: number; D?: number }> = ({ at: a, lang, top = 760, D = 360 }) => {
  const frame = useF();
  const t = copy[lang];
  const p = prog(frame, a, 20);
  const pop = interpolate(frame - a, [0, 10, 18], [0.3, 1.12, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const wobble = Math.sin((frame - a) / 12) * 3;
  const k = D / 360;
  return (
    <>
      <Sfx name="sparkle" at={a + 4} volume={0.55} />
      {frame < a - 2 ? null : (
        <div style={{ position: 'absolute', left: 540 - D / 2, top, width: D, height: D, zIndex: 50, opacity: p }}>
          <div
            style={{
              position: 'absolute',
              inset: -110 * k,
              borderRadius: 999,
              background: `repeating-conic-gradient(from ${(frame - a) * 1.5}deg, rgba(233,213,179,0.28) 0deg 8deg, transparent 8deg 22deg)`,
              maskImage: 'radial-gradient(circle, black 35%, transparent 70%)',
              WebkitMaskImage: 'radial-gradient(circle, black 35%, transparent 70%)',
              transform: `scale(${p})`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 999,
              background: `radial-gradient(circle at 35% 30%, #F6E9CF, ${C.gold} 55%, #D9BE8E)`,
              border: `${6 * k}px solid ${C.goldDeep}`,
              boxShadow: '0 30px 80px rgba(0,0,0,0.45), inset 0 0 0 10px rgba(255,255,255,0.35)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: C.plum,
              textAlign: 'center',
              transform: `scale(${pop}) rotate(${-10 + (1 - p) * -200 + wobble}deg)`,
            }}
          >
            <div style={{ fontFamily: display, fontSize: (lang === 'ar' ? 62 : 86) * k, lineHeight: 1.1 }}>{t.freeBig}</div>
            <div style={{ fontFamily: display, fontStyle: lang === 'ar' ? 'normal' : 'italic', fontSize: 64 * k, lineHeight: 1.1 }}>{t.freeWord}</div>
            <div style={{ fontFamily: text, fontSize: 30 * k, marginTop: 10 * k, color: C.plumSoft }}>{t.freeSmall}</div>
          </div>
        </div>
      )}
    </>
  );
};

/* The call to action: QR code + "Try the demo" + the address. */
export const CtaBlock: React.FC<{ at: number; lang: Lang; url: string; top: number; scale?: number }> = ({ at: a, lang, url, top, scale = 1 }) => {
  const frame = useF();
  const t = copy[lang];
  const shine = interpolate((((frame - a - 10) % 60) + 60) % 60, [0, 24], [-40, 140], { extrapolateRight: 'clamp' });
  const qr = prog(frame, a + 6, 16);
  const mode = React.useContext(CtaCtx);
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 28 * scale,
        zIndex: 30,
      }}
    >
      {mode === 'bio' ? null : (
      <div
        style={{
          padding: 10 * scale,
          borderRadius: 14 * scale,
          background: '#fff',
          boxShadow: '0 20px 50px rgba(0,0,0,0.35)',
          opacity: qr,
          transform: `scale(${0.8 + 0.2 * qr}) rotate(${(1 - qr) * -8}deg)`,
          textAlign: 'center',
        }}
      >
        <Qr value={`https://${url}`} size={170 * scale} />
        <div style={{ fontFamily: text, fontSize: 18 * scale, color: C.plum, marginTop: 4 }}>{t.scan}</div>
      </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 * scale }}>
        <Chip at={a} pulse style={{ fontSize: 48 * scale, padding: `${20 * scale}px ${44 * scale}px`, position: 'relative', overflow: 'hidden' }}>
          {t.cta}
          {frame > a + 10 ? (
            <span style={{ position: 'absolute', top: 0, bottom: 0, left: `${shine}%`, width: '30%', background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.55), transparent)' }} />
          ) : null}
        </Chip>
        <div style={{ fontFamily: text, fontSize: (mode === 'bio' ? 44 : 36) * scale, color: C.pearl, direction: mode === 'bio' ? undefined : 'ltr', letterSpacing: 0.5, ...enter(frame, a + 10) }}>{mode === 'bio' ? t.bio : url}</div>
      </div>
    </div>
  );
};

/* 9 — Payoff + CTA + offer. */
export const Payoff: React.FC<P> = ({ scene, lang, ctaUrl }) => {
  const frame = useF();
  const t = copy[lang];
  const f = FLOW[lang];
  const c1 = at(scene, 1);
  const c2 = at(scene, 2);
  const phones = prog(frame, c1 - 6, 26);
  return (
    <SceneFrame bg={C.plum}>
      <div style={{ position: 'absolute', top: 120, left: 60, right: 60, textAlign: 'center', fontFamily: text, fontSize: 56, color: C.pearl, zIndex: 30 }}>
        <div style={enter(frame, at(scene, 0))}>{t.payoff1}</div>
        <div style={enter(frame, at(scene, 0) + Math.round(scene.chunks[0].dur * 0.45))}>{t.payoff2}</div>
      </div>
      <div style={{ position: 'absolute', top: 290, left: 0, right: 0, textAlign: 'center', fontFamily: display, fontSize: 104, whiteSpace: 'nowrap', color: C.gold, direction: 'ltr', zIndex: 30, ...enter(frame, c1) }}>{BRAND}</div>
      <Title color={C.pearl} top={440} at={c1 + 8} size={46} italic>{t.payoff3}</Title>
      <div style={{ opacity: phones, transform: `translateY(${(1 - phones) * 260}px)` }}>
        <Phone top={560} left={40} scale={0.62} rotate={-4} phase={0}>
          <Pic src={f.hero} />
        </Phone>
        <Phone top={560} left={1080 - 40 - PHONE_OUTER_W} scale={0.62} rotate={4} phase={40}>
          <Pic src={`${f.dir}/a1.png`} />
        </Phone>
        <div style={{ position: 'absolute', top: 1300, left: 150, width: 330, textAlign: 'center', fontFamily: text, fontSize: 34, color: C.gold }}>{t.clientSide}</div>
        <div style={{ position: 'absolute', top: 1300, right: 150, width: 330, textAlign: 'center', fontFamily: text, fontSize: 34, color: C.gold }}>{t.salonSide}</div>
      </div>
      <FreeMonthSeal at={c2} lang={lang} />
      <CtaBlock at={at(scene, 3)} lang={lang} url={ctaUrl || DEMO_URL} top={1370} scale={0.9} />
    </SceneFrame>
  );
};

/* Short cut's end card: the promise, the offer, the QR. */
export const ShortEnd: React.FC<P> = ({ lang, ctaUrl }) => {
  const frame = useF();
  const t = copy[lang];
  return (
    <SceneFrame bg={C.plum}>
      <div style={{ position: 'absolute', top: 130, left: 0, right: 0, textAlign: 'center', fontFamily: display, fontSize: 110, whiteSpace: 'nowrap', color: C.gold, direction: 'ltr', zIndex: 30, ...enter(frame, 2) }}>{BRAND}</div>
      <Title color={C.pearl} top={290} at={8} size={46} italic>{t.payoff3}</Title>
      <div style={{ position: 'absolute', top: 400, left: 0, right: 0, textAlign: 'center', fontFamily: text, fontSize: 50, color: C.pearl, ...enter(frame, 10) }}>
        {t.payoff1} {t.payoff2}
      </div>
      <FreeMonthSeal at={14} lang={lang} top={560} D={420} />
      <CtaBlock at={34} lang={lang} url={ctaUrl || DEMO_URL} top={1180} scale={1.05} />
    </SceneFrame>
  );
};

export const SCENES: Record<string, React.FC<P>> = {
  problem: Problem,
  stakes: Stakes,
  solution: Solution,
  client: Client,
  notify: Notify,
  confirm: Confirm,
  agenda: Agenda,
  manage: Manage,
  payoff: Payoff,
  end: ShortEnd,
};
