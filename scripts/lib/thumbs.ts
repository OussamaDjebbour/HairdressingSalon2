/** What `pnpm photo-thumbs` has to do in one salon's uploads folder (pure, tested). */
import { thumbPath } from '../../src/lib/thumbPath';

/** The cache the browser sets on uploads (src/data/salonSettings.ts UPLOAD_CACHE_SECONDS). */
export const LONG_CACHE = '31536000';

/** A file as storage's list() describes it (folders have no id). */
export interface StoredFile {
  name: string;
  id: string | null;
  metadata?: { cacheControl?: string; mimetype?: string } | null;
}

export interface ThumbPlan {
  /** Uploads (full paths) that have no thumbnail yet. */
  makeThumbs: string[];
  /** Uploads and thumbnails (full paths) still on Supabase's one-hour cache. */
  recache: string[];
}

const longCached = (f: StoredFile) => f.metadata?.cacheControl === `max-age=${LONG_CACHE}`;

/**
 * `uploads`: the entries of `<salon>/uploads`; `thumbs`: those of `<salon>/uploads/thumbs`.
 * Only owner uploads (`<uuid>.jpg|webp`) count; anything else in the folder is left alone.
 */
export function planThumbs(salonId: string, uploads: StoredFile[], thumbs: StoredFile[]): ThumbPlan {
  const folder = `${salonId}/uploads`;
  const thumbNames = new Set(thumbs.filter((f) => f.id).map((f) => `${folder}/thumbs/${f.name}`));
  const plan: ThumbPlan = { makeThumbs: [], recache: [] };
  for (const f of uploads) {
    if (!f.id) continue;
    const path = `${folder}/${f.name}`;
    const thumb = thumbPath(path);
    if (!thumb) continue;
    if (!thumbNames.has(thumb)) plan.makeThumbs.push(path);
    if (!longCached(f)) plan.recache.push(path);
  }
  for (const f of thumbs) {
    if (f.id && !longCached(f)) plan.recache.push(`${folder}/thumbs/${f.name}`);
  }
  return plan;
}
