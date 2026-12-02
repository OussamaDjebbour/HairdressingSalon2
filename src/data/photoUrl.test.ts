import { describe, it, expect, vi, afterEach } from 'vitest';
import { photoThumbUrl, photoUrl, thumbPath } from './photoUrl';

describe('photoUrl', () => {
  it('returns an empty string for no photo', () => {
    expect(photoUrl('', 'https://x.supabase.co')).toBe('');
  });

  it('keeps an absolute URL unchanged', () => {
    expect(photoUrl('https://images.pexels.com/a.jpg', 'https://x.supabase.co')).toBe('https://images.pexels.com/a.jpg');
  });

  it('turns a stored path into a public storage URL', () => {
    expect(photoUrl('elegance/uploads/abc.jpg', 'https://x.supabase.co/')).toBe(
      'https://x.supabase.co/storage/v1/object/public/salon-photos/elegance/uploads/abc.jpg',
    );
  });

  it('treats the http/https prefix case-insensitively', () => {
    expect(photoUrl('HTTPS://images.pexels.com/a.jpg', 'https://x.supabase.co')).toBe('HTTPS://images.pexels.com/a.jpg');
  });

  it('never throws when the base URL is missing', () => {
    expect(() => photoUrl('elegance/uploads/abc.jpg', undefined as unknown as string)).not.toThrow();
    expect(() => photoUrl('elegance/uploads/abc.jpg', null as unknown as string)).not.toThrow();
  });

  describe('with VITE_SUPABASE_URL unset', () => {
    afterEach(() => vi.unstubAllEnvs());

    it('does not throw when called without a base', () => {
      vi.stubEnv('VITE_SUPABASE_URL', undefined as unknown as string);
      expect(() => photoUrl('elegance/uploads/abc.jpg')).not.toThrow();
    });
  });
});

describe('thumbPath', () => {
  it('puts an owner upload\'s thumbnail in thumbs/, always as jpg', () => {
    expect(thumbPath('elegance/uploads/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa.jpg')).toBe(
      'elegance/uploads/thumbs/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa.jpg',
    );
    expect(thumbPath('elegance/uploads/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa.webp')).toBe(
      'elegance/uploads/thumbs/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa.jpg',
    );
  });

  it('has none for anything else', () => {
    expect(thumbPath('')).toBeNull();
    expect(thumbPath('elegance/coupe.jpg')).toBeNull();
    expect(thumbPath('elegance/uploads/photo.jpg')).toBeNull();
    expect(thumbPath('elegance/uploads/thumbs/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa.jpg')).toBeNull();
    expect(thumbPath('https://images.pexels.com/a.jpg')).toBeNull();
  });
});

describe('photoThumbUrl', () => {
  const base = 'https://x.supabase.co';

  it('points an owner upload at its thumbnail', () => {
    expect(photoThumbUrl('elegance/uploads/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa.jpg', base)).toBe(
      'https://x.supabase.co/storage/v1/object/public/salon-photos/elegance/uploads/thumbs/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa.jpg',
    );
  });

  it('asks Pexels for a narrow image, keeping its other settings', () => {
    expect(photoThumbUrl('https://images.pexels.com/photos/1/p.jpeg?auto=compress&cs=tinysrgb&w=600', base)).toBe(
      'https://images.pexels.com/photos/1/p.jpeg?auto=compress&cs=tinysrgb&w=360',
    );
    expect(photoThumbUrl('https://images.pexels.com/photos/1/p.jpeg', base)).toBe('https://images.pexels.com/photos/1/p.jpeg?w=360');
  });

  it('keeps any other photo as it is', () => {
    expect(photoThumbUrl('', base)).toBe('');
    expect(photoThumbUrl('https://img.example/a.jpg', base)).toBe('https://img.example/a.jpg');
    expect(photoThumbUrl('elegance/coupe.jpg', base)).toBe('https://x.supabase.co/storage/v1/object/public/salon-photos/elegance/coupe.jpg');
  });
});
