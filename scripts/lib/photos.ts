/**
 * How `pnpm new-salon` stores a salon's photos: each one shrunk to a JPEG (like the owner's uploads,
 * src/lib/photo.ts), named after its content so browsers may cache it for a year, plus a small copy
 * for La carte in `<salon>/thumbs/` (src/lib/thumbPath.ts).
 */
import { createHash } from 'node:crypto';
import { posix } from 'node:path';
import sharp from 'sharp';
import { THUMB_LONG_SIDE, thumbPath } from '../../src/lib/thumbPath';

/** Service and stylist photos: what the owner's uploads get. */
export const PHOTO_LONG_SIDE = 1600;
/** The hero fills the screen: room for a wide desktop at 2x. */
export const HERO_LONG_SIDE = 2400;
export const JPEG_QUALITY = 82;

/** Upright, white behind transparency, at most `longSide` on the long side (never enlarged), JPEG. */
export function shrink(photo: Buffer, longSide: number): Promise<Buffer> {
  return sharp(photo)
    .rotate()
    .resize({ width: longSide, height: longSide, fit: 'inside', withoutEnlargement: true })
    .flatten({ background: '#ffffff' })
    .jpeg({ quality: JPEG_QUALITY, mozjpeg: true })
    .toBuffer();
}

/** `<salon>/<ref without its extension>-<10 hex of the content>.jpg`: a changed photo gets a new name. */
export function contentPath(salonId: string, ref: string, jpeg: Buffer): string {
  const base = ref.slice(0, ref.length - posix.extname(ref).length);
  const hash = createHash('sha256').update(jpeg).digest('hex').slice(0, 10);
  return `${salonId}/${base}-${hash}.jpg`;
}

export interface PreparedPhoto {
  /** Where the photo goes in the bucket. */
  path: string;
  photo: Buffer;
  /** Where its thumbnail goes (thumbPath of `path`). */
  thumbPath: string;
  thumb: Buffer;
}

/** Shrinks a local photo and makes its thumbnail; `hero` gets the larger size. */
export async function preparePhoto(salonId: string, ref: string, original: Buffer, hero: boolean): Promise<PreparedPhoto> {
  const photo = await shrink(original, hero ? HERO_LONG_SIDE : PHOTO_LONG_SIDE);
  const path = contentPath(salonId, ref, photo);
  const thumb = thumbPath(path);
  if (!thumb) throw new Error(`No thumbnail path for ${path}`);
  return { path, photo, thumbPath: thumb, thumb: await shrink(photo, THUMB_LONG_SIDE) };
}
