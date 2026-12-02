/** A thumbnail's long side: La carte shows service photos at most 144 CSS px wide (3:4), sharp on a 3x phone, ~30 KB. */
export const THUMB_LONG_SIDE = 480;

/** An owner upload, as admin_set_service_photo stores it (`<salon>/uploads/<uuid>.jpg|webp`). */
const UPLOAD_PATH = /^([^/:]+\/uploads)\/([0-9a-f-]{36})\.(jpg|webp)$/;

/**
 * A launch-script photo (`pnpm new-salon`): shrunk to JPEG and named after its content,
 * `<salon>/<name>-<10 hex>.jpg` (the name may sit in sub-folders, never in uploads/ or thumbs/).
 */
const SCRIPT_PATH = /^([^/:]+)\/((?!uploads\/|thumbs\/)[^?#]+-[0-9a-f]{10})\.jpg$/;

/**
 * Where the small copy of a stored photo lives (always JPEG), or null when it has none:
 * - an owner upload: `<salon>/uploads/thumbs/<uuid>.jpg` (the browser writes both when the owner picks
 *   a photo, src/data/salonSettings.ts; `pnpm photo-thumbs` made the ones older uploads lacked);
 * - a launch-script photo: `<salon>/thumbs/<name>-<hash>.jpg` (written by `pnpm new-salon`).
 * Script photos from before content names have no thumbnail and don't match.
 * Dependency-free: the scripts use it too.
 */
export function thumbPath(image: string): string | null {
  const upload = UPLOAD_PATH.exec(image);
  if (upload) return `${upload[1]}/thumbs/${upload[2]}.jpg`;
  const script = SCRIPT_PATH.exec(image);
  return script ? `${script[1]}/thumbs/${script[2]}.jpg` : null;
}
