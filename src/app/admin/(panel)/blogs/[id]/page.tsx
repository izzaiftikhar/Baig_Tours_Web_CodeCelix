"use client";

import { useParams } from "next/navigation";
import { BlogForm } from "@/components/blog-form";
import { ErrorState, PageHeader, PageLoader } from "@/components/ui";
import { useAsync } from "@/lib/hooks";
import { blogService } from "@/lib/services/blogs";
import type { BlogInput } from "@/lib/types";

export default function EditBlogPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const { data, error, loading, reload } = useAsync(() => blogService.get(id), [id]);

  if (loading) return <PageLoader />;
  if (error || !data) return <ErrorState message={error ?? "Blog post not found."} onRetry={reload} />;

  const { id: _id, createdAt: _c, updatedAt: _u, ...input } = data;
  return (
    <>
      <PageHeader title="Edit blog post" description={data.title} />
      <BlogForm initial={input as BlogInput} id={id} />
    </>
  );
}
