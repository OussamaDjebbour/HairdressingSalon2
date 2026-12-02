/** A thumbnail's long side: La carte shows service photos at most 144 CSS px wide (3:4), sharp on a 3x phone, ~30 KB. */
export const THUMB_LONG_SIDE = 480;

/** An owner upload, as admin_set_service_photo stores it (`<salon>/uploads/<uuid>.jpg|webp`). */
const UPLOAD_PATH = /^([^/]+\/uploads)\/([0-9a-f-]{36})\.(jpg|webp)$/;

/**
 * Where the small copy of an owner upload lives (`<salon>/uploads/thumbs/<uuid>.jpg`, always JPEG),
 * or null for anything that is not an owner upload. The browser writes both when the owner picks a
 * photo (src/data/salonSettings.ts); `pnpm photo-thumbs` makes the ones older uploads lack.
 * Dependency-free: the scripts use it too.
 */
export function thumbPath(image: string): string | null {
  const m = UPLOAD_PATH.exec(image);
  return m ? `${m[1]}/thumbs/${m[2]}.jpg` : null;
}
