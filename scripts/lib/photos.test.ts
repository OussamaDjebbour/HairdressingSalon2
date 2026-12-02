// @vitest-environment node
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { contentPath, preparePhoto } from './photos';

const image = (width: number, height: number, alpha = 1, format: 'png' | 'jpeg' = 'png') =>
  sharp({ create: { width, height, channels: 4, background: { r: 200, g: 40, b: 80, alpha } } })[format]().toBuffer();

describe('contentPath', () => {
  it('keeps the name and folders, drops the extension, adds a content hash', () => {
    expect(contentPath('sara', 'team/lina.PNG', Buffer.from('a'))).toMatch(/^sara\/team\/lina-[0-9a-f]{10}\.jpg$/);
    expect(contentPath('sara', 'coupe.jpg', Buffer.from('a'))).toBe(contentPath('sara', 'coupe.jpg', Buffer.from('a')));
    expect(contentPath('sara', 'coupe.jpg', Buffer.from('a'))).not.toBe(contentPath('sara', 'coupe.jpg', Buffer.from('b')));
  });
});

describe('preparePhoto', () => {
  it('shrinks a large service photo to a 1600px JPEG and makes a 480px thumbnail in thumbs/', async () => {
    const p = await preparePhoto('sara', 'coupe.png', await image(3000, 4000, 0.5), false);
    const [photo, thumb] = await Promise.all([sharp(p.photo).metadata(), sharp(p.thumb).metadata()]);
    expect([photo.format, photo.width, photo.height, photo.hasAlpha]).toEqual(['jpeg', 1200, 1600, false]);
    expect([thumb.format, thumb.width, thumb.height]).toEqual(['jpeg', 360, 480]);
    expect(p.path).toMatch(/^sara\/coupe-[0-9a-f]{10}\.jpg$/);
    expect(p.thumbPath).toBe(p.path.replace('sara/', 'sara/thumbs/'));
  });

  it('gives the hero more room and never enlarges a small photo', async () => {
    const hero = await sharp((await preparePhoto('sara', 'hero.jpg', await image(4000, 3000, 1, 'jpeg'), true)).photo).metadata();
    expect([hero.width, hero.height]).toEqual([2400, 1800]);
    const small = await sharp((await preparePhoto('sara', 'x.jpg', await image(800, 600, 1, 'jpeg'), false)).photo).metadata();
    expect([small.width, small.height]).toEqual([800, 600]);
  });

  it('names the same photo the same way on every run', async () => {
    const original = await image(1000, 1000);
    expect((await preparePhoto('sara', 'a.png', original, false)).path).toBe((await preparePhoto('sara', 'a.png', original, false)).path);
  });
});
