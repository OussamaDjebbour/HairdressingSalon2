import { useState } from 'react';

/**
 * A decorative, lazily loaded small photo: `src` (a thumbnail, photoThumbUrl), or `fallback` (the
 * full photo) when the thumbnail fails to load, as it does for an upload from before thumbnails.
 */
export function ThumbImage({ src, fallback, className }: { src: string; fallback: string; className?: string }) {
  const [failed, setFailed] = useState<string | null>(null);
  const shown = failed === src ? fallback : src;
  return (
    <img
      src={shown}
      alt=""
      loading="lazy"
      decoding="async"
      onError={() => {
        if (shown !== fallback) setFailed(src);
      }}
      className={className}
    />
  );
}
