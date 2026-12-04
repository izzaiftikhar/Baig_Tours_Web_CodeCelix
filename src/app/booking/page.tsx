import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import { getTour, getTours } from '@/lib/api';
import BookingForm from '@/components/BookingForm';

export const metadata: Metadata = {
  title: 'Book a Tour',
  description: 'Send a booking request for a Baig Tours package.',
};

type Props = { searchParams: { tour?: string } };

export default async function BookingPage({ searchParams }: Props) {
  if (searchParams.tour) {
    const tour = await getTour(searchParams.tour);
    if (!tour) {
      return (
        <div className="bt-empty">
          <b>That tour was not found.</b>
          <p>Choose an available journey to start your request.</p>
          <Link className="bt-go inline" href="/tours">
            Browse tours
          </Link>
        </div>
      );
    }
    return (
      <>
        <PageHero image="/images/honeymoon.jpg" title={tour.title}>
          {tour.duration} in {tour.destination_name}
        </PageHero>
        <div className="lx-formwrap">
          <BookingForm tour={tour} />
        </div>
      </>
    );
  }

  const { tours } = await getTours({ limit: 100 });
  return (
    <>
      <PageHero image="/images/honeymoon.jpg" title="Begin your journey.">
        Choose a tour and send a request. We reply personally to confirm.
      </PageHero>
      {tours.length > 0 ? (
        <div className="lx-picks">
          {tours.map((tour) => (
            <Link
              key={tour.id}
              className="lx-pick"
              href={`/booking?tour=${encodeURIComponent(tour.slug)}`}
            >
              <strong>{tour.title}</strong>
              <span>
                {tour.duration} in {tour.destination_name}
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="bt-empty">
          <b>No tours are listed yet.</b>
        </div>
      )}
    </>
  );
}
