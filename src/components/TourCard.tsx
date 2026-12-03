import Link from 'next/link';
import type { Tour } from '@/lib/types';
import { date, money } from '@/lib/format';

const SWATCHES = ['#2F5D62', '#3E4A59', '#A9553F', '#D98E43', '#F3EBDD'];

export default function TourCard({ tour: t }: { tour: Tour }) {
  return (
    <Link href={`/tours/${t.slug}`} className="card link-card">
      {t.featured_image
        // eslint-disable-next-line @next/next/no-img-element
        ? <img className="pic" src={t.featured_image} alt={t.title} />
        : <div className="pic" style={{ background: SWATCHES[t.id % SWATCHES.length] }} aria-hidden>🏔️</div>}
      <div className="bd">
        <span className="tag">{t.destination_name}</span><span className="tag warm">{t.tour_type}</span>
        <h3>{t.title}</h3>
        <div className="price">{t.discount_price ? <s>{money(t.price)}</s> : null}<b>{money(t.discount_price ?? t.price)}</b> <small className="meta">per adult</small></div>
        <small className="meta">{t.duration} · {t.available_seats} seats left · departs {date(t.departure_date)}</small>
      </div>
    </Link>
  );
}
