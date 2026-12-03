import Link from 'next/link';
import TourCard from '@/components/TourCard';
import { getDestinations, getFeaturedReviews, getTours } from '@/lib/api';
import { stars } from '@/lib/format';

export default async function Home() {
  const [destinations, { tours }, reviews] = await Promise.all([getDestinations(), getTours({ featured: true, limit: 6 }), getFeaturedReviews()]);
  return (
    <>
      <section className="hero">
        <span className="eyebrow">Pakistan · Worldwide · Tailor-made</span>
        <h1>Pakistan’s peaks and the world’s cities, <em>planned for you.</em></h1>
        <p>Browse group, private, family and honeymoon tours. Book as a guest in a minute; our team confirms by WhatsApp.</p>
        <div className="row">
          <Link className="btn gold" href="/tours">Browse tours</Link>
          <Link className="btn alt" href="/gallery">See the gallery</Link>
        </div>
      </section>

      <section className="features" aria-label="Why Baig Tours">
        <div className="feature"><span className="ico" aria-hidden>🌍</span><h3>Across Pakistan &amp; abroad</h3><p>Domestic adventures and international trips in one catalog.</p></div>
        <div className="feature"><span className="ico" aria-hidden>👥</span><h3>Group, private, family, honeymoon</h3><p>Pick a tour style that fits who you’re travelling with.</p></div>
        <div className="feature"><span className="ico" aria-hidden>⚡</span><h3>Book as a guest</h3><p>No account needed. Book in a minute, no sign-up.</p></div>
        <div className="feature"><span className="ico" aria-hidden>💬</span><h3>Confirmed by WhatsApp</h3><p>Our team confirms every booking by phone or WhatsApp.</p></div>
      </section>

      <h2>Popular destinations</h2>
      <div className="grid">
        {destinations.filter((d) => d.is_popular).map((d) => (
          <Link key={d.id} href={`/tours?destination=${d.slug}`} className="card bd link-card"><b>{d.name}</b><br /><small className="meta">{d.country}</small></Link>
        ))}
      </div>
      <h2 className="gap">Featured tours</h2>
      <div className="grid">{tours.map((t) => <TourCard key={t.id} tour={t} />)}</div>
      {reviews.length > 0 && (<>
        <h2 className="gap">What travellers say</h2>
        <div className="grid">{reviews.map((r) => <div key={r.id} className="card bd"><div className="gold-text">{stars(r.rating)}</div><p>{r.review_text}</p><b>{r.customer_name}</b></div>)}</div>
      </>)}
    </>
  );
}
