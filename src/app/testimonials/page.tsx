import type { Metadata } from "next";
import { getFeaturedReviews } from "@/lib/api";
import { stars } from "@/lib/format";
export const metadata: Metadata = { title: "Traveller Reviews", description: "Read reviews shared by Baig Tours travellers." };
export default async function TestimonialsPage() {
  const reviews = await getFeaturedReviews();
  return <section className="stack"><p className="eyebrow">Traveller feedback</p><h1>Testimonials</h1><div className="grid">{reviews.map((r) => <article className="card bd" key={r.id}><div className="gold-text">{stars(r.rating)}</div><p>{r.review_text}</p><b>{r.customer_name}</b></article>)}</div>{reviews.length === 0 && <p>Approved traveller reviews will appear here.</p>}</section>;
}
