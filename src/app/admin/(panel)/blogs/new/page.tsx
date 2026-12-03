"use client";

import { BlogForm, emptyBlog } from "@/components/blog-form";
import { PageHeader } from "@/components/ui";

export default function NewBlogPage() {
  return (
    <>
      <PageHeader title="New blog post" />
      <BlogForm initial={emptyBlog} />
    </>
  );
}
