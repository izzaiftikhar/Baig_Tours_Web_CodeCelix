import type { Metadata } from "next";
import Link from "next/link";
import { getDestinations } from "@/lib/api";
export const metadata: Metadata = { title: "Destinations", description: "Explore domestic and international destinations with Baig Tours." };
export default async function DestinationsPage() {
  const destinations = await getDestinations();
  return <section className="stack"><p className="eyebrow">Explore</p><h1>Destinations</h1><p>Browse places included in our tour catalogue.</p><div className="grid">{destinations.map((d) => <Link key={d.id} className="card bd link-card" href={`/tours?destination=${encodeURIComponent(d.slug)}`}><b>{d.name}</b><br/><small className="meta">{d.country}</small>{d.description && <p>{d.description}</p>}</Link>)}</div>{destinations.length === 0 && <p>Destinations will appear here when the tour API is connected and destination records have been added.</p>}</section>;
}
