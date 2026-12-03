import type { Metadata } from "next";
import Link from "next/link";
import { getTour, getTours } from "@/lib/api";
import BookingForm from "@/components/BookingForm";
export const metadata: Metadata = { title: "Book a Tour", description: "Send a booking request for a Baig Tours package." };
type Props = { searchParams: { tour?: string } };
export default async function BookingPage({ searchParams }: Props) {
  if (searchParams.tour) {
    const tour = await getTour(searchParams.tour);
    if (!tour) return <section className="stack"><h1>Tour not found</h1><p>Choose an available tour to start a booking request.</p><Link className="btn" href="/tours">Browse tours</Link></section>;
    return <section className="stack"><p className="eyebrow">Booking request</p><h1>{tour.title}</h1><p>{tour.duration} · {tour.destination_name}</p><BookingForm tour={tour}/></section>;
  }
  const { tours } = await getTours({ limit: 100 });
  return <section className="stack"><h1>Book a tour</h1><p>Select a tour to open its booking form.</p><div className="grid">{tours.map((tour) => <Link key={tour.id} className="card bd link-card" href={`/booking?tour=${encodeURIComponent(tour.slug)}`}><b>{tour.title}</b><p>{tour.duration} · {tour.destination_name}</p></Link>)}</div>{tours.length === 0 && <p>No tours are currently listed.</p>}</section>;
}
