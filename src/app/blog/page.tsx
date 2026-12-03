import type { Metadata } from "next";
import Link from "next/link";
import { getBlogs } from "@/lib/api";
export const metadata: Metadata = { title: "Travel Blog", description: "Travel inspiration, destination guides and practical trip tips from Baig Tours." };
export default async function BlogPage() {
  const posts = await getBlogs();
  return <section className="stack"><p className="eyebrow">Ideas & guides</p><h1>Travel blog</h1><p>Destination inspiration and practical travel information.</p><div className="grid">{posts.map((post) => <article className="card bd" key={post.id}><p className="meta">{post.category || "Travel"} · {post.author_name || "Baig Tours"}</p><h2><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2><p>{post.content.replace(/<[^>]*>/g, " ").slice(0, 180)}…</p><Link href={`/blog/${post.slug}`} className="btn alt sm">Read article</Link></article>)}</div>{posts.length === 0 && <p>There are no published articles yet. Published posts will appear here.</p>}</section>;
}
