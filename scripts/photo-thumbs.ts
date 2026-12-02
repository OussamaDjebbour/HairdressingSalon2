/**
 * pnpm photo-thumbs [--dry-run]
 *
 * One-off catch-up for owner uploads made before thumbnails existed: for every salon's
 * `<salon>/uploads/<uuid>.jpg|webp` it makes the missing `<salon>/uploads/thumbs/<uuid>.jpg` (long side
 * 480px, JPEG) and moves uploads and thumbnails from Supabase's one-hour cache to one year (they never
 * change: a new photo gets a new name). Safe to run again: it only does what is missing.
 * La carte falls back to the full photo while a thumbnail is missing, so nothing breaks before it runs.
 * Secrets come from the git-ignored .env.admin.
 */
import sharp from 'sharp';
import type { SupabaseClient } from '@supabase/supabase-js';
import { env, fail, info, loadEnv, ok, StepFailed, supabaseClient } from './lib/admin';
import { LONG_CACHE, planThumbs, type StoredFile } from './lib/thumbs';
import { THUMB_LONG_SIDE, thumbPath } from '../src/lib/thumbPath';

const BUCKET = 'salon-photos';
const PAGE = 100;

/** Every entry of a folder (list() pages at most PAGE at a time). */
async function listAll(supabase: SupabaseClient, folder: string): Promise<StoredFile[]> {
  const all: StoredFile[] = [];
  for (let offset = 0; ; offset += PAGE) {
    const { data, error } = await supabase.storage.from(BUCKET).list(folder, { limit: PAGE, offset, sortBy: { column: 'name', order: 'asc' } });
    if (error) fail(`Listing ${folder || 'the bucket'} failed: ${error.message}`);
    all.push(...(data as StoredFile[]));
    if (data.length < PAGE) return all;
  }
}

async function download(supabase: SupabaseClient, path: string): Promise<Buffer> {
  const { data, error } = await supabase.storage.from(BUCKET).download(path);
  if (error || !data) fail(`Downloading ${path} failed: ${error?.message ?? 'no data'}`);
  return Buffer.from(await data.arrayBuffer());
}

async function put(supabase: SupabaseClient, path: string, bytes: Buffer, contentType: string) {
  const { error } = await supabase.storage.from(BUCKET).upload(path, bytes, { contentType, upsert: true, cacheControl: LONG_CACHE });
  if (error) fail(`Uploading ${path} failed: ${error.message}`);
}

/** Same steps as the browser's preparePhoto: upright, white behind transparency, long side 480, JPEG. */
function makeThumb(photo: Buffer): Promise<Buffer> {
  return sharp(photo)
    .rotate()
    .resize({ width: THUMB_LONG_SIDE, height: THUMB_LONG_SIDE, fit: 'inside', withoutEnlargement: true })
    .flatten({ background: '#ffffff' })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  loadEnv(true);
  const supabase = supabaseClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'));

  const salons = (await listAll(supabase, '')).filter((e) => !e.id).map((e) => e.name);
  let made = 0;
  let recached = 0;
  for (const salon of salons) {
    const uploads = await listAll(supabase, `${salon}/uploads`);
    if (!uploads.length) continue;
    const plan = planThumbs(salon, uploads, await listAll(supabase, `${salon}/uploads/thumbs`));
    info(`${salon}: ${plan.makeThumbs.length} thumbnail(s) to make, ${plan.recache.length} file(s) to cache for a year`);
    if (dryRun) continue;

    const typeOf = new Map(uploads.map((f) => [`${salon}/uploads/${f.name}`, f.metadata?.mimetype ?? 'image/jpeg']));
    for (const path of plan.makeThumbs) {
      const thumb = thumbPath(path)!;
      await put(supabase, thumb, await makeThumb(await download(supabase, path)), 'image/jpeg');
      ok(`${thumb}`);
      made++;
    }
    // Same bytes, new cache (thumbnails made above are already long-cached and not in this list).
    for (const path of plan.recache) {
      await put(supabase, path, await download(supabase, path), typeOf.get(path) ?? 'image/jpeg');
      ok(`${path} cached for a year`);
      recached++;
    }
  }
  if (dryRun) ok('Dry run: nothing changed');
  else ok(`Done: ${made} thumbnail(s) made, ${recached} file(s) re-cached`);
}

main().catch((e) => {
  if (!(e instanceof StepFailed)) console.error(`✗ ${(e as Error).stack ?? e}`);
  process.exitCode = 1;
});
