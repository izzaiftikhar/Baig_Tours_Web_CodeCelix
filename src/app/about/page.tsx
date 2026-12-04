import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '@/components/PageHero';

export const metadata: Metadata = {
  title: 'About Baig Tours',
  description:
    'Baig Tours designs group, private, family and honeymoon journeys across Pakistan and abroad.',
};

const WAYS = [
  {
    title: 'Group journeys',
    text: 'Small groups, fixed departures and a guide who knows every turn of the road.',
    img: '/images/group.jpg',
  },
  {
    title: 'Private escapes',
    text: 'Your own driver, your own pace. We plan the route, you decide how long to stay.',
    img: '/images/private.jpg',
  },
  {
    title: 'Family adventures',
    text: 'Comfortable days with time to rest, planned around children of every age.',
    img: '/images/family.jpg',
  },
  {
    title: 'Romantic retreats',
    text: 'Quiet hotels, views for two and small surprises arranged before you arrive.',
    img: '/images/honeymoon.jpg',
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero image="/images/bento.jpg" title="Travel plans built around people.">
        From the valleys of the north to the skylines of the Gulf, we plan
        journeys that feel personal from the first message to the last day.
      </PageHero>

      <section className="lx-split">
        <div>
          <h2>How we work</h2>
        </div>
        <div className="lx-prose">
          <p>
            Browse the tours, read the itinerary and send a booking request. No
            account is needed. Our team replies personally to confirm
            availability, answer questions and agree the details before
            anything is final.
          </p>
          <p>
            We keep groups small, hotels carefully chosen and itineraries
            unhurried, because the best moments on a trip are rarely the ones
            on the schedule.
          </p>
        </div>
      </section>

      <section className="lx-section">
        <h2 className="lx-h2">Four ways to travel</h2>
        <div className="lx-ways">
          {WAYS.map((w) => (
            <article key={w.title} className="lx-way">
              <div
                className="lx-way-img"
                style={{ backgroundImage: `url("${w.img}")` }}
                role="img"
                aria-label={w.title}
              />
              <h3>{w.title}</h3>
              <p>{w.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="lx-band">
        <h2>Tell us where you want to go.</h2>
        <p>Share your dates and ideas and we will build a plan around them.</p>
        <div className="lx-band-actions">
          <Link href="/tours" className="luxe-button luxe-button-light">
            Browse journeys <span>↗</span>
          </Link>
          <Link href="/contact" className="luxe-text-link luxe-light-link">
            Talk to our team <span>→</span>
          </Link>
        </div>
      </section>
    </>
  );
}
