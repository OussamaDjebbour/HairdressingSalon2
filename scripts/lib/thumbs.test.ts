import { describe, expect, it } from 'vitest';
import { planThumbs, type StoredFile } from './thumbs';

const A = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
const B = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
const file = (name: string, cache = 'max-age=3600'): StoredFile => ({ name, id: name, metadata: { cacheControl: cache } });
const folder = (name: string): StoredFile => ({ name, id: null, metadata: null });

describe('planThumbs', () => {
  it('makes the thumbnails uploads lack and long-caches what is still on one hour', () => {
    const plan = planThumbs(
      'elegance',
      [file(`${A}.jpg`), file(`${B}.webp`, 'max-age=31536000'), folder('thumbs')],
      [file(`${B}.jpg`)],
    );
    expect(plan.makeThumbs).toEqual([`elegance/uploads/${A}.jpg`]);
    expect(plan.recache).toEqual([`elegance/uploads/${A}.jpg`, `elegance/uploads/thumbs/${B}.jpg`]);
  });

  it('has nothing to do when every upload has a long-cached thumbnail', () => {
    const long = 'max-age=31536000';
    expect(planThumbs('elegance', [file(`${A}.jpg`, long)], [file(`${A}.jpg`, long)])).toEqual({ makeThumbs: [], recache: [] });
  });

  it('leaves files that are not owner uploads alone', () => {
    expect(planThumbs('elegance', [file('photo.jpg'), file(`${A}.png`)], [])).toEqual({ makeThumbs: [], recache: [] });
  });
});
