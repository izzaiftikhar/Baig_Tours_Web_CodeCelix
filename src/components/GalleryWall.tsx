'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useState } from 'react';
import type { getGallery } from '@/lib/api';

type Item = Awaited<ReturnType<typeof getGallery>>[number];
const HEIGHTS = ['h0', 'h1', 'h2', 'h3', 'h4'];

export default function GalleryWall({ items }: { items: Item[] }) {
  const photos = items.filter((g) => g.media_url && g.media_type !== 'video');
  const [open, setOpen] = useState<number | null>(null);

  const step = useCallback(
    (d: number) => setOpen((i) => (i === null ? i : (i + d + photos.length) % photos.length)),
    [photos.length],
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, step]);

  const current = open !== null ? photos[open] : null;

  return (
    <>
      <div className="bt-wall">
        {items.map((g, i) => {
          const isVideo = g.media_type === 'video';
          if (g.media_url && isVideo) {
            return (
              <figure key={g.id} className="bt-tile static">
                <video src={g.media_url} controls preload="metadata" />
                <figcaption><b>{g.title}</b><small>{g.category}</small></figcaption>
              </figure>
            );
          }
          if (g.media_url) {
            const idx = photos.findIndex((p) => p.id === g.id);
            return (
              <button key={g.id} type="button" className="bt-tile" onClick={() => setOpen(idx)} aria-label={`Open ${g.title || 'photo'}`}>
                <img src={g.media_url} alt={g.title || 'Gallery photo'} loading="lazy" />
                <span className="bt-tile-cap"><b>{g.title}</b><small>{g.category}</small></span>
              </button>
            );
          }
          return (
            <div key={g.id} className={`bt-tile static ph ${HEIGHTS[i % HEIGHTS.length]}`} aria-hidden="true">
              <span className="bt-tile-cap"><b>{g.title}</b><small>{g.category}</small></span>
            </div>
          );
        })}
      </div>

      {current && (
        <div className="bt-lb" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={() => setOpen(null)}>
          <button type="button" className="bt-lb-x" aria-label="Close" onClick={() => setOpen(null)}>&times;</button>
          {photos.length > 1 && (
            <>
              <button type="button" className="bt-lb-n prev" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); step(-1); }}>&lsaquo;</button>
              <button type="button" className="bt-lb-n next" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); step(1); }}>&rsaquo;</button>
            </>
          )}
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={current.media_url} alt={current.title || 'Gallery photo'} />
            <figcaption><b>{current.title}</b><small>{current.category}</small></figcaption>
          </figure>
        </div>
      )}
    </>
  );
}