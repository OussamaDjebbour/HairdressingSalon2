import { Easing } from 'remotion';
import { loadFont as loadBodoni } from '@remotion/google-fonts/BodoniModa';
import { loadFont as loadJost } from '@remotion/google-fonts/Jost';
import { loadFont as loadCairo } from '@remotion/google-fonts/Cairo';
import { loadFont as loadAmiri } from '@remotion/google-fonts/Amiri';

const bodoni = loadBodoni('normal', { weights: ['400'], subsets: ['latin', 'latin-ext'] }).fontFamily;
const jost = loadJost('normal', { weights: ['300', '400', '500'], subsets: ['latin', 'latin-ext'] }).fontFamily;
const cairo = loadCairo('normal', { weights: ['400', '600'], subsets: ['arabic', 'latin'] }).fontFamily;
const amiri = loadAmiri('normal', { weights: ['400'], subsets: ['arabic'] }).fontFamily;

// Like the client site: Bodoni / Jost for Latin; Arabic glyphs fall through to Amiri (display) and Cairo (text).
export const display = `${bodoni}, ${amiri}, serif`;
export const text = `${jost}, ${cairo}, sans-serif`;
export const arabic = `${cairo}, sans-serif`;

// Color = meaning, never reassigned:
//   plum  = the product / the salon brand      gold = "look here" highlight
//   rust  = the problem (missed calls, clashes) green = WhatsApp only
export const C = {
  plum: '#43202A',
  plumDeep: '#2A1219',
  plumSoft: '#62303D',
  pearl: '#FBF9F8',
  pearl100: '#F4EFEC',
  pearl200: '#E7DFDA',
  gold: '#E9D5B3',
  goldDeep: '#A8895A',
  rust: '#C25E47',
  rustSoft: '#F9E5DF',
  green: '#1F7A4D',
  greenSoft: '#DCF8C6', // a sent WhatsApp bubble
  ink: '#2A1219',
  muted: '#7A5A62',
  white: '#FFFFFF',
};

/** The one easing curve used everywhere (the site's ease-silk). */
export const silk = Easing.bezier(0.22, 1, 0.36, 1);
