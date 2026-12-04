import Link from 'next/link';
import type { CSSProperties } from 'react';
import TourCarousel from '@/components/TourCarousel';
import {
  getCategories,
  getDestinations,
  getFeaturedReviews,
  getTours,
} from '@/lib/api';
import { stars } from '@/lib/format';
import { destinationImage } from '@/lib/images';

const STYLES = [
  { key: 'Group', title: 'Group journeys', text: 'Meet the world together.', img: 'group', number: '01' },
  { key: 'Private', title: 'Private escapes', text: 'Your journey. Your rhythm.', img: 'private', number: '02' },
  { key: 'Family', title: 'Family adventures', text: 'Moments worth remembering.', img: 'family', number: '03' },
  { key: 'Honeymoon', title: 'Romantic retreats', text: 'Some journeys are made for two.', img: 'honeymoon', number: '04' },
];

const BUDGETS = [
  { value: '50000', label: 'Up to PKR 50,000' },
  { value: '100000', label: 'Up to PKR 100,000' },
  { value: '200000', label: 'Up to PKR 200,000' },
  { value: '500000', label: 'Up to PKR 500,000' },
];

const imageStyle = (src: string) =>
  ({ '--luxe-image': `url("${src}")` }) as CSSProperties;

export default async function Home() {
  const [destinations, { tours }, reviews, categories] = await Promise.all([
    getDestinations(),
    getTours({ featured: true, limit: 8 }),
    getFeaturedReviews(),
    getCategories(),
  ]);

  const popular = destinations.filter((d) => d.is_popular);
  const shown = (popular.length > 0 ? popular : destinations).slice(0, 8);

  return (
    <div className="luxe-home">
      {/* CINEMATIC HERO */}
      <section className="luxe-hero">
        <div className="luxe-hero-bg" aria-hidden="true" />
        <span className="luxe-hero-word" aria-hidden="true">PAKISTAN</span>
        <div className="luxe-hero-fg" aria-hidden="true" />
        <div className="luxe-hero-overlay" />

        <div className="luxe-hero-content">
          <span className="luxe-eyebrow luxe-animate">
            <span />
            BAIG TOURS · PRIVATE & CURATED TRAVEL
          </span>

          <h1 className="luxe-animate luxe-delay-1">
            The world is
            <br />
            yours to <em>discover.</em>
          </h1>

          <p className="luxe-hero-copy luxe-animate luxe-delay-2">
            Extraordinary places. Meaningful experiences.
            Journeys thoughtfully designed around you.
          </p>

          <div className="luxe-hero-actions luxe-animate luxe-delay-3">
            <Link href="/tours" className="luxe-button luxe-button-light">
              Explore journeys <span>↗</span>
            </Link>
            <Link href="/about" className="luxe-text-link luxe-light-link">
              Discover our story <span>→</span>
            </Link>
          </div>
        </div>

        <div className="luxe-hero-bottom">
          <span>36°19&apos; N — THE NORTHERN FRONTIER</span>
          <span>MADE FOR THE JOURNEY</span>
        </div>

        {/* FLOATING SEARCH */}
        <div className="luxe-search-wrap">
          <form className="luxe-search" action="/tours" method="get">
            <label>
              <span className="luxe-search-label">01 / DESTINATION</span>
              <select name="destination" defaultValue="">
                <option value="">Where to?</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.slug}>
                    {d.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span className="luxe-search-label">02 / EXPERIENCE</span>
              <select name="tour_type" defaultValue="">
                <option value="">Choose your style</option>
                {STYLES.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.title}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span className="luxe-search-label">03 / YOUR BUDGET</span>
              <select name="max_price" defaultValue="">
                <option value="">Any budget</option>
                {BUDGETS.map((b) => (
                  <option key={b.value} value={b.value}>
                    {b.label}
                  </option>
                ))}
              </select>
            </label>

            <button type="submit" className="luxe-search-button">
              Find your journey <span>↗</span>
            </button>
          </form>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="luxe-intro">
        <div className="luxe-intro-left">
          <span className="luxe-kicker">TRAVEL, REIMAGINED</span>
          <h2>
            Not just places.
            <br />
            <em>Feelings that stay.</em>
          </h2>
        </div>

        <div className="luxe-intro-right">
          <p>
            From the quiet beauty of the northern valleys to extraordinary
            escapes beyond Pakistan, we help turn the places you dream about
            into journeys you will never forget.
          </p>
          <Link href="/about" className="luxe-text-link">
            Get to know us <span>↗</span>
          </Link>
        </div>
      </section>

      {/* FEATURED TOURS */}
      <section className="luxe-section luxe-tour-section">
        <div className="luxe-section-heading">
          <div>
            <span className="luxe-kicker">THE COLLECTION</span>
            <h2>
              Journeys worth
              <br />
              <em>looking forward to.</em>
            </h2>
          </div>
          <Link href="/tours" className="luxe-outline-link">
            View all journeys <span>↗</span>
          </Link>
        </div>

        {tours.length > 0 ? (
          <div className="luxe-tour-carousel">
            <TourCarousel tours={tours} />
          </div>
        ) : (
          <div className="luxe-empty">
            <span className="luxe-kicker">YOUR NEXT ADVENTURE</span>
            <h3>Something extraordinary is waiting.</h3>
            <p>
              Tell us where you would love to go. Our team can help plan
              a journey around your preferences.
            </p>
            <Link href="/contact" className="luxe-button luxe-button-dark">
              Plan a journey <span>↗</span>
            </Link>
          </div>
        )}
      </section>

      {/* BRAND EXPERIENCE / BENTO */}
      <section className="luxe-experience">
        <div className="luxe-experience-copy">
          <span className="luxe-kicker luxe-kicker-light">
            THE BAIG TOURS EXPERIENCE
          </span>

          <h2>
            Travel should
            <br />
            feel <em>like yours.</em>
          </h2>

          <p>
            No two travellers are the same. We believe the best journeys
            leave room for discovery, personal moments and the freedom
            to experience a destination your own way.
          </p>

          <Link href="/contact" className="luxe-button luxe-button-light">
            Let&apos;s plan yours <span>↗</span>
          </Link>
        </div>

        <div className="luxe-experience-photo">
          <span className="luxe-photo-caption">
            <small>THE ART OF EXPLORING</small>
            Experiences beyond the expected.
          </span>
        </div>

        <div className="luxe-experience-stats">
          <span className="luxe-kicker">OUR WORLD</span>

          <div>
            <strong>{destinations.length}</strong>
            <span>Destinations</span>
          </div>

          <div>
            <strong>{STYLES.length}</strong>
            <span>Ways to travel</span>
          </div>

          <div>
            <strong>{categories.length}</strong>
            <span>Tour categories</span>
          </div>
        </div>
      </section>

      {/* DESTINATIONS */}
      <section className="luxe-section luxe-destinations">
        <div className="luxe-section-heading">
          <div>
            <span className="luxe-kicker">PLACES THAT STAY WITH YOU</span>
            <h2>
              Somewhere
              <br />
              <em>beautiful awaits.</em>
            </h2>
          </div>

          <Link href="/destinations" className="luxe-outline-link">
            Explore destinations <span>↗</span>
          </Link>
        </div>

        {shown.length > 0 ? (
          <div className="luxe-destination-grid">
            {shown.map((d, i) => (
              <Link
                key={d.id}
                href={`/tours?destination=${d.slug}`}
                className={`luxe-destination luxe-destination-${i % 4}`}
                style={imageStyle(destinationImage(d))}
              >
                <span className="luxe-destination-number">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="luxe-destination-info">
                  <small>{d.country}</small>
                  <strong>{d.name}</strong>
                  <span className="luxe-destination-explore">
                    Explore destination ↗
                  </span>
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="luxe-empty">
            Destinations will appear here once they are added.
          </div>
        )}
      </section>

      {/* TRAVEL STYLES */}
      <section className="luxe-styles-section">
        <div className="luxe-section-heading">
          <div>
            <span className="luxe-kicker">MADE AROUND YOU</span>
            <h2>
              Your kind
              <br />
              of <em>escape.</em>
            </h2>
          </div>
          <p className="luxe-heading-note">
            However you like to travel, there is a journey
            waiting to be made yours.
          </p>
        </div>

        <div className="luxe-style-grid">
          {STYLES.map((s) => (
            <Link
              key={s.key}
              href={`/tours?tour_type=${s.key}`}
              className="luxe-style-card"
              style={imageStyle(`/images/${s.img}.jpg`)}
            >
              <span className="luxe-style-number">{s.number}</span>
              <span className="luxe-style-content">
                <small>{s.text}</small>
                <strong>{s.title}</strong>
                <span>Discover more ↗</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* REAL CUSTOMER REVIEWS */}
      {reviews.length > 0 && (
        <section className="luxe-reviews">
          <div className="luxe-section-heading">
            <div>
              <span className="luxe-kicker">WORDS FROM OUR TRAVELLERS</span>
              <h2>
                Memories in
                <br />
                <em>their own words.</em>
              </h2>
            </div>
            <Link href="/testimonials" className="luxe-outline-link">
              Read all reviews <span>↗</span>
            </Link>
          </div>

          <div className="luxe-review-grid">
            {reviews.map((r) => (
              <figure key={r.id} className="luxe-review-card">
                <div className="luxe-review-stars">{stars(r.rating)}</div>
                <blockquote>“{r.review_text}”</blockquote>
                <figcaption>
                  <span className="luxe-review-avatar">
                    {r.customer_name?.charAt(0) || 'T'}
                  </span>
                  <span>{r.customer_name}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* CINEMATIC CLOSING CTA */}
      <section className="luxe-final">
        <div className="luxe-final-overlay" />
        <div className="luxe-final-content">
          <span className="luxe-kicker luxe-kicker-light">
            YOUR NEXT CHAPTER STARTS HERE
          </span>
          <h2>
            The extraordinary
            <br />
            is <em>closer than you think.</em>
          </h2>
          <p>
            Tell us what you have been dreaming of.
            Let us help you make it happen.
          </p>
          <div className="luxe-final-actions">
            <Link href="/booking" className="luxe-button luxe-button-light">
              Begin your journey <span>↗</span>
            </Link>
            <Link href="/contact" className="luxe-text-link luxe-light-link">
              Speak with our team <span>→</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
