import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBlog } from "@/lib/api";
type Props = { params: { slug: string } };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getBlog(params.slug);
  return post ? { title: post.meta_title || post.title, description: post.meta_description || post.content.replace(/<[^>]*>/g, " ").slice(0, 155) } : { title: "Article not found" };
}
export default async function BlogDetailPage({ params }: Props) {
  const post = await getBlog(params.slug);
  if (!post) notFound();
  return <article className="stack"><Link href="/blog">← All articles</Link><p className="eyebrow">{post.category || "Travel"} · {post.author_name || "Baig Tours"}</p><h1>{post.title}</h1><p className="meta">Published {new Date(post.created_at).toLocaleDateString()}</p><div className="card bd" style={{ whiteSpace: "pre-wrap" }}>{post.content.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ")}</div></article>;
}
