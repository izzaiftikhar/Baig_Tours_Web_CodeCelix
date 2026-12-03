'use client';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import type { Category, Destination } from '@/lib/types';

export default function TourFilters({ destinations, categories }: { destinations: Destination[]; categories: Category[] }) {
  const router = useRouter(), path = usePathname(), params = useSearchParams();
  const set = (key: string, value: string) => {
    const p = new URLSearchParams(params.toString());
    if (value) p.set(key, value); else p.delete(key);
    p.delete('page');
    router.push(`${path}?${p.toString()}`);
  };
  const v = (k: string) => params.get(k) ?? '';
  return (
    <div className="filters">
      <input defaultValue={v('search')} placeholder="Search tours" aria-label="Search tours" onKeyDown={(e) => { if (e.key === 'Enter') set('search', e.currentTarget.value); }} onBlur={(e) => { if (e.currentTarget.value !== v('search')) set('search', e.currentTarget.value); }} />
      <select value={v('destination')} onChange={(e) => set('destination', e.target.value)} aria-label="Destination">
        <option value="">All destinations</option>{destinations.map((d) => <option key={d.id} value={d.slug}>{d.name}</option>)}
      </select>
      <select value={v('category')} onChange={(e) => set('category', e.target.value)} aria-label="Category">
        <option value="">All categories</option>{categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
      </select>
      <select value={v('tour_type')} onChange={(e) => set('tour_type', e.target.value)} aria-label="Tour type">
        <option value="">All tour types</option>{['Group', 'Private', 'Family', 'Honeymoon'].map((t) => <option key={t}>{t}</option>)}
      </select>
      <select value={v('max_price')} onChange={(e) => set('max_price', e.target.value)} aria-label="Maximum price">
        <option value="">Any price</option><option value="50000">Up to PKR 50,000</option><option value="100000">Up to PKR 100,000</option><option value="250000">Up to PKR 250,000</option>
      </select>
      <select value={v('sort')} onChange={(e) => set('sort', e.target.value)} aria-label="Sort">
        <option value="">Sort: default</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option><option value="date">Soonest departure</option>
      </select>
    </div>
  );
}
