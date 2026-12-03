import Link from 'next/link';
import type { Metadata } from 'next';
import { getGallery } from '@/lib/api';
import type { GalleryCategory } from '@/lib/types';

export const metadata: Metadata = { title: 'Gallery' };
const cats: GalleryCategory[] = ['Domestic Tours', 'International Tours', 'Customer Memories'];
const SWATCHES = ['#2F5D62', '#3E4A59', '#A9553F', '#D98E43', '#F3EBDD'];

export default async function GalleryPage({ searchParams }: { searchParams: { category?: string } }) {
  const active = cats.find((c) => c === searchParams.category);
  const items = await getGallery(active);
  return (
    <>
      <h1>Gallery</h1>
      <p className="row">
        <Link className={`btn sm ${active ? 'alt' : ''}`} href="/gallery">All</Link>
        {cats.map((c) => <Link key={c} className={`btn sm ${active === c ? '' : 'alt'}`} href={`/gallery?category=${encodeURIComponent(c)}`}>{c}</Link>)}
      </p>
      <div className="grid">
        {items.map((g) => (
          <figure key={g.id} className="card">
            {g.media_url
              ? g.media_type === 'video' ? <video className="pic" src={g.media_url} controls />
                // eslint-disable-next-line @next/next/no-img-element
                : <img className="pic" src={g.media_url} alt={g.title} />
              : <div className="pic" style={{ background: SWATCHES[g.id % SWATCHES.length] }} aria-hidden>📸</div>}
            <figcaption className="bd">{g.title}<br /><small>{g.category}</small></figcaption>
          </figure>
        ))}
      </div>
    </>
  );
}
