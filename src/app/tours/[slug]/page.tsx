import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import BookingForm from '@/components/BookingForm';
import ReviewForm from '@/components/ReviewForm';
import { getSettings, getTour } from '@/lib/api';
import { date, money, stars } from '@/lib/format';

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await getTour(params.slug);
  return t ? { title: t.title, description: t.highlights.join(', ') } : { title: 'Tour not found' };
}

export default async function TourPage({ params }: Props) {
  const [t, s] = await Promise.all([getTour(params.slug), getSettings()]);
  if (!t) notFound();
  const list = (a: string[]) => <ul>{a.map((x) => <li key={x}>{x}</li>)}</ul>;
  return (
    <div className="two">
      <div>
        <h1>{t.title}</h1>
        <p><span className="tag">{t.destination_name}</span><span className="tag">{t.category_name}</span><span className="tag">{t.tour_type}</span></p>
        <p>{t.duration} from {t.pickup_location}. Departs {date(t.departure_date)}. Hotel: {t.hotel_info}. Transport: {t.transport_info}. Meals: {t.meals}.</p>
        {t.description && <p>{t.description}</p>}
        <h3>Highlights</h3>{list(t.highlights)}
        <h3>Itinerary</h3>
        {t.itinerary?.map((d) => <details key={d.day_number} open={d.day_number === 1}><summary>Day {d.day_number}: {d.title}</summary>{d.description}</details>)}
        <div className="cols"><div><h3>Included</h3>{list(t.included)}</div><div><h3>Not included</h3>{list(t.excluded)}</div></div>
        <h3>FAQs</h3>
        {t.faqs.map((f) => <details key={f.question}><summary>{f.question}</summary>{f.answer}</details>)}
        <h3 className="gap">Reviews</h3>
        {t.reviews?.length ? t.reviews.map((r) => <p key={r.id}><span className="gold-text">{stars(r.rating)}</span> <b>{r.customer_name}</b><br />{r.review_text}</p>) : <p>No reviews yet.</p>}
        <ReviewForm tour_id={t.id} />
      </div>
      <aside className="card bd sticky">
        <div className="price">{t.discount_price ? <s>{money(t.price)}</s> : null}<b>{money(t.discount_price ?? t.price)}</b> <small>per adult</small></div>
        <p>{t.available_seats} seats left</p>
        <BookingForm tour={t} />
        <p><a href={`https://wa.me/${s.whatsapp}?text=${encodeURIComponent('Hi, I am interested in ' + t.title)}`}>Ask on WhatsApp</a></p>
      </aside>
    </div>
  );
}
