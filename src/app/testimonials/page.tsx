import type { Metadata } from 'next';
import PageHero from '@/components/PageHero';
import { getFeaturedReviews } from '@/lib/api';
import { stars } from '@/lib/format';

export const metadata: Metadata = {
  title: 'Traveller Reviews',
  description: 'What travellers say about their journeys with Baig Tours.',
};

export default async function TestimonialsPage() {
  const reviews = await getFeaturedReviews();
  const avg =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

  return (
    <>
      <PageHero image="/images/private.jpg" title="In their own words.">
        Honest notes from the people who travelled with us.
      </PageHero>

      {reviews.length > 0 ? (
        <section className="lx-rv-field">
          <div className="lx-rv-summary">
            <span className="lx-rv-score">{avg.toFixed(1)}</span>
            <span className="lx-rv-meta">
              average rating from {reviews.length} travellers
            </span>
          </div>
          <div className="lx-rv-cols">
            {reviews.map((r) => (
              <figure key={r.id} className="lx-rv">
                <div className="lx-rv-stars">{stars(r.rating)}</div>
                <blockquote>“{r.review_text}”</blockquote>
                <figcaption>
                  <span className="lx-rv-av">
                    {r.customer_name?.charAt(0) || 'T'}
                  </span>
                  <span>{r.customer_name}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ) : (
        <div className="bt-empty">
          <b>No reviews yet.</b>
          <p>Traveller reviews will appear here.</p>
        </div>
      )}
    </>
  );
}
