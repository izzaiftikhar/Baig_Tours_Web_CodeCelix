import { Suspense } from 'react';
import type { Metadata } from 'next';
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
      <h1>Tour catalog</h1>
      <Suspense fallback={null}><TourFilters destinations={destinations} categories={categories} /></Suspense>
      <p>{pagination?.total_items ?? tours.length} tours found</p>
      <div className="grid">{tours.map((t) => <TourCard key={t.id} tour={t} />)}</div>
      {tours.length === 0 && <p>No tours match these filters. Clear a filter to see more.</p>}
    </>
  );
}
