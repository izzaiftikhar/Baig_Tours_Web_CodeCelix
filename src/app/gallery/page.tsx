import Link from 'next/link';
import type { Metadata } from 'next';
import GalleryWall from '@/components/GalleryWall';
import PageHero from '@/components/PageHero';
import { getGallery } from '@/lib/api';
import type { GalleryCategory } from '@/lib/types';

export const metadata: Metadata = { title: 'Gallery' };
const cats: GalleryCategory[] = ['Domestic Tours', 'International Tours', 'Customer Memories'];

export default async function GalleryPage({ searchParams }: { searchParams: { category?: string } }) {
  const active = cats.find((c) => c === searchParams.category);
  const items = await getGallery(active);
  return (
    <>
      <PageHero image="/images/group.jpg" title="Moments from the road.">
        Photographs from our tours and from the travellers who joined us.
      </PageHero>
      <div className="bt-pills">
        <Link className={`bt-pill${active ? '' : ' on'}`} href="/gallery">All</Link>
        {cats.map((c) => (
          <Link key={c} className={`bt-pill${active === c ? ' on' : ''}`} href={`/gallery?category=${encodeURIComponent(c)}`}>{c}</Link>
        ))}
      </div>
      {items.length > 0 ? (
        <GalleryWall items={items} />
      ) : (
        <div className="bt-empty">
          <b>Photos are coming soon.</b>
          <p>Our team adds new trip photos regularly.</p>
        </div>
      )}
    </>
  );
}
