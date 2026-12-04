import { Suspense } from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import PageHero from '@/components/PageHero';
import TourCard from '@/components/TourCard';
import TourFilters from '@/components/TourFilters';
import { getCategories, getDestinations, getTours } from '@/lib/api';

export const metadata: Metadata = { title: 'Tours' };
type SP = { [k: string]: string | undefined };

export default async function ToursPage({ searchParams }: { searchParams: SP }) {
  const n = (v?: string) => (v ? Number(v) : undefined);
  const [destinations, categories, { tours, pagination }] = await Promise.all([
    getDestinations(), getCategories(),
    getTours({ page: n(searchParams.page), limit: 12, destination: searchParams.destination, category: searchParams.category, tour_type: searchParams.tour_type, max_price: n(searchParams.max_price), search: searchParams.search, sort: searchParams.sort }),
  ]);
  return (
    <>
      <PageHero image="/images/hero.jpg" title="Journeys worth looking forward to.">
        Filter by destination, style and budget to find the trip that fits.
      </PageHero>
      <Suspense fallback={null}><TourFilters destinations={destinations} categories={categories} /></Suspense>
      <p className="bt-count">{pagination?.total_items ?? tours.length} tours found</p>
      <div className="grid bt-tours">{tours.map((t) => <TourCard key={t.id} tour={t} />)}</div>
      {tours.length === 0 && (
        <div className="bt-empty">
          <b>No tours match these filters.</b>
          <p>Clear a filter to see more, or tell us what you are looking for.</p>
          <Link className="bt-go inline" href="/tours">Clear filters</Link>
        </div>
      )}
    </>
  );
}
