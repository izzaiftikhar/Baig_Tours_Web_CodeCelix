import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import { getBlogs } from '@/lib/api';

export const metadata: Metadata = {
  title: 'Travel Blog',
  description: 'Destination guides and practical trip tips from Baig Tours.',
};

export default async function BlogPage() {
  const posts = await getBlogs();

  return (
    <>
      <PageHero image="/images/fairy-meadows.jpg" title="Stories and guides.">
        Practical advice and quiet inspiration for your next trip.
      </PageHero>

      {posts.length > 0 ? (
        <div className="lx-posts">
          {posts.map((post) => {
            const img =
              (post as { featured_image?: string | null }).featured_image ||
              '/images/hero.jpg';
            return (
              <article key={post.id} className="lx-post">
                <Link
                  href={`/blog/${post.slug}`}
                  className="lx-post-img"
                  style={{ '--luxe-image': `url("${img}")` } as CSSProperties}
                  aria-label={post.title}
                />
                <div className="lx-post-body">
                  <small>{post.category || 'Travel'}</small>
                  <h2>
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h2>
                  <p>{post.content.replace(/<[^>]*>/g, ' ').trim().slice(0, 150)}…</p>
                  <Link href={`/blog/${post.slug}`} className="luxe-text-link">
                    Read the article <span>→</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="bt-empty">
          <b>No articles yet.</b>
          <p>Published posts will appear here.</p>
        </div>
      )}
    </>
  );
}
