'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Tour } from '@/lib/types';
import { money } from '@/lib/format';

export default function TourCarousel({ tours }: { tours: Tour[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    Array.from(el.children).forEach((child, i) => {
      const c = child as HTMLElement;
      const dist = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
      if (dist < bestDist) { bestDist = dist; best = i; }
    });
    setActive(best);
  }, []);

  useEffect(() => {
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [update]);

  const go = (dir: number) => {
    const el = track.current;
    if (!el) return;
    const first = el.children[0] as HTMLElement | undefined;
    const step = first ? first.offsetWidth + 18 : 300;
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <div className="bt-car">
      <div className="bt-track" ref={track} onScroll={update}>
        {tours.map((t, i) => (
          <Link
            key={t.id}
            href={`/tours/${t.slug}`}
            className={`bt-tc t${i % 4}${i === active ? ' on' : ''}`}
            style={t.featured_image ? ({ '--img': `url("${t.featured_image}")` } as CSSProperties) : undefined}
          >
            <span className="bt-tc-price">{money(t.discount_price ?? t.price)}</span>
            <span className="bt-tc-body">
              <small>{t.destination_name}</small>
              <b>{t.title}</b>
              <em>{t.duration} &middot; {t.tour_type}</em>
              <span className="bt-tc-btn">Explore</span>
            </span>
          </Link>
        ))}
      </div>
      <div className="bt-car-ctl">
        <button type="button" onClick={() => go(-1)} aria-label="Previous tour">&larr;</button>
        <Link href="/tours">View more tours</Link>
        <button type="button" onClick={() => go(1)} aria-label="Next tour">&rarr;</button>
      </div>
    </div>
  );
}