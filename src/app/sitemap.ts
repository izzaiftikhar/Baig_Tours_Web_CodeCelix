import type { MetadataRoute } from 'next';
import { getBlogs, getTours } from '@/lib/api';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const [{ tours }, blogs] = await Promise.all([getTours({ limit: 200 }), getBlogs()]);
  return [
    ...['', '/tours', '/destinations', '/about', '/booking', '/blog', '/gallery', '/testimonials', '/contact'].map((p) => ({ url: base + p })),
    ...tours.map((t) => ({ url: `${base}/tours/${t.slug}` })),
    ...blogs.map((b) => ({ url: `${base}/blog/${b.slug}`, lastModified: b.updated_at ? new Date(b.updated_at) : new Date(b.created_at) })),
  ];
}
