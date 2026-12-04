import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import { getDestinations } from '@/lib/api';
import { destinationImage } from '@/lib/images';

export const metadata: Metadata = {
  title: 'Destinations',
  description: 'Explore domestic and international destinations with Baig Tours.',
};

export default async function DestinationsPage() {
  const destinations = await getDestinations();

  return (
    <>
      <PageHero image="/images/skardu.jpg" title="Places worth the journey.">
        Mountain valleys, glacial lakes and far-off cities, all with a local
        team on the ground.
      </PageHero>

      {destinations.length > 0 ? (
        <div className="lx-dest-grid">
          {destinations.map((d, i) => (
            <Link
              key={d.id}
              href={`/tours?destination=${encodeURIComponent(d.slug)}`}
              className={`lx-dest lx-dest-${i % 5}`}
              style={{ '--luxe-image': `url("${destinationImage(d)}")` } as CSSProperties}
            >
              <span className="lx-dest-info">
                <small>{d.country}</small>
                <strong>{d.name}</strong>
                {d.description ? <em>{d.description}</em> : null}
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="bt-empty">
          <b>Destinations are on their way.</b>
          <p>New places are added regularly. Check back soon.</p>
        </div>
      )}
    </>
  );
}
