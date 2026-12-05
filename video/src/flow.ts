// Where things are in the captured screens, per capture set. All positions are app CSS px (390 wide), measured with
// getBoundingClientRect while capturing. Booking-section captures (b*, s*, t*, c*) start at the section's top;
// admin captures (a*, p*, n*, e*, g*) are whole 390×844 screens.
import type { Lang } from './timeline';

type Pt = [number, number];
type Rect = [number, number, number, number];

export type Flow = {
  dir: string; // folder of the state captures under public/
  hero: string; // hero screen (with the site's header), public path
  heroCta: Pt; // "Prendre rendez-vous"
  svc: { s1: number; coupe: Pt; s2: number; ongles: Pt; mani: Pt; s3: number; cont: Pt };
  sty: { amina: Pt; sara: Pt; cont: Pt };
  day: Pt;
  slots: { scroll: number; box: Rect; ten: Pt; planScroll: number; cont: Pt };
  form: { scroll: number; nameTop: number; phoneTop: number; confY: number; name: string; nameRtl: boolean };
  admin: { badge: Pt; pendConf: Pt; wa: Pt; cols: [number, number]; add: Pt; bookingTap: Pt; move: Rect; cancel: Rect; svc: Pt; promo: Rect };
  /** The first WhatsApp message (the client just confirmed), before the bubble flips to an Arabic one. */
  waFirst: { name: string; text: string };
};

const fr: Flow = {
  dir: 'flow',
  hero: 'shots/01-hero.png',
  heroCta: [124, 626],
  svc: { s1: 330, coupe: [195, 516], s2: 560, ongles: [195, 795], mani: [195, 860], s3: 800, cont: [195, 1088] },
  sty: { amina: [239, 445], sara: [233, 537], cont: [195, 609] },
  day: [217, 435],
  slots: { scroll: 300, box: [41, 548, 308, 492], ten: [301, 572], planScroll: 700, cont: [195, 1229] },
  form: { scroll: 420, nameTop: 588, phoneTop: 680, confY: 780, name: 'Yasmine B.', nameRtl: false },
  admin: {
    badge: [156, 148],
    pendConf: [141, 344],
    wa: [282, 236],
    cols: [120, 314],
    add: [301, 148],
    bookingTap: [314, 792],
    move: [114, 766, 162, 46],
    cancel: [86, 708, 218, 44],
    svc: [195, 181],
    promo: [30, 292, 182, 24],
  },
  waFirst: {
    name: 'Lamia',
    text: 'Bonjour Lamia, votre rendez-vous du Mardi 1 décembre à 14:00 (Maquillage Professionnel) chez Élégance est confirmé. À bientôt !',
  },
};

const ar: Flow = {
  dir: 'flow/ar',
  hero: 'flow/ar/hero.png',
  heroCta: [303, 710],
  svc: { s1: 330, coupe: [195, 496], s2: 560, ongles: [195, 775], mani: [195, 841], s3: 780, cont: [195, 1068] },
  sty: { amina: [180, 445], sara: [186, 537], cont: [195, 609] },
  day: [173, 435],
  slots: { scroll: 300, box: [41, 548, 308, 385], ten: [89, 572], planScroll: 640, cont: [195, 1116] },
  form: { scroll: 420, nameTop: 588, phoneTop: 680, confY: 780, name: 'ياسمين ب.', nameRtl: true },
  admin: {
    badge: [141, 148],
    pendConf: [238, 304],
    wa: [94, 394],
    cols: [270, 75],
    add: [60, 148],
    bookingTap: [172, 784],
    move: [123, 766, 144, 46],
    cancel: [20, 706, 350, 46],
    svc: [195, 181],
    promo: [130, 292, 231, 24],
  },
  waFirst: {
    name: 'Soumia',
    text: 'Bonjour Soumia, votre rendez-vous du Jeudi 3 décembre à 13:00 (Manucure & Vernis) chez Élégance est confirmé. À bientôt !',
  },
};

/** English uses the French captures: the app has no English. */
export const FLOW: Record<Lang, Flow> = { fr, en: fr, ar };

export const WA_ARABIC = {
  name: 'Rania',
  text: 'مرحباً Rania، تم تأكيد موعدكِ يوم الجمعة 27 نوفمبر على الساعة 14:00 (مانيكير وطلاء الأظافر) في صالون Élégance. نراكِ قريباً!',
};
