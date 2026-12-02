import { thumbPath } from '../lib/thumbPath';

export { thumbPath };

/** Public Supabase Storage bucket holding owner-uploaded photos (`<salon>/uploads/<uuid>.jpg`). */
export const PHOTO_BUCKET = 'salon-photos';

/** Width asked of Pexels for a thumbnail: La carte shows service photos at most 144 CSS px wide. */
export const PEXELS_THUMB_WIDTH = 360;

/** Turns a stored image value into a URL the browser can load: '' stays '', absolute URLs pass through, paths become public storage URLs. */
export function photoUrl(image: string, base: string = import.meta.env.VITE_SUPABASE_URL): string {
  if (!image) return '';
  if (/^https?:\/\//i.test(image)) return image;
  return `${(base ?? '').replace(/\/$/, '')}/storage/v1/object/public/${PHOTO_BUCKET}/${image}`;
}

/**
 * A URL for a small copy of a service photo, for La carte's rows and headers: the thumbnail of a photo
 * in our bucket (an owner upload, or a launch-script photo, which is stored as its full public URL), a
 * narrower Pexels image, otherwise the photo itself. Show it with the full photoUrl as the fallback
 * (photos from before thumbnails have none).
 */
export function photoThumbUrl(image: string, base: string = import.meta.env.VITE_SUPABASE_URL): string {
  const prefix = `${(base ?? '').replace(/\/$/, '')}/storage/v1/object/public/${PHOTO_BUCKET}/`;
  const path = base && image.startsWith(prefix) ? image.slice(prefix.length) : image;
  const thumb = /^https?:\/\//i.test(path) ? null : thumbPath(path);
  if (thumb) return photoUrl(thumb, base);
  if (/^https:\/\/images\.pexels\.com\//i.test(image)) {
    try {
      const url = new URL(image);
      url.searchParams.set('w', String(PEXELS_THUMB_WIDTH));
      return url.toString();
    } catch {
      return image;
    }
  }
  return photoUrl(image, base);
}
