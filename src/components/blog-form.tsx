"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card } from "./ui";
import { Field, MediaUploader, SelectInput, SeoFieldset, TextArea, TextInput } from "./forms";
import { useToast } from "./toast";
import { blogService } from "@/lib/services/blogs";
import { BLOG_CATEGORIES, BlogInput } from "@/lib/types";
import { errorMessage, slugify } from "@/lib/utils";

export const emptyBlog: BlogInput = {
  title: "",
  slug: "",
  featuredImage: null,
  excerpt: "",
  content: "",
  author: "",
  category: BLOG_CATEGORIES[0],
  tags: [],
  status: "draft",
  seo: { metaTitle: "", metaDescription: "", keywords: "", canonicalUrl: "" },
  publishedAt: null,
};

export function BlogForm({ initial, id }: { initial: BlogInput; id?: number }) {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState<BlogInput>(initial);
  const [tagsText, setTagsText] = useState(initial.tags.join(", "));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [slugTouched, setSlugTouched] = useState(!!id);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof BlogInput>(k: K, v: BlogInput[K]) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: FormEvent, status: BlogInput["status"]) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.title.trim()) errs.title = "Title is required.";
    if (!form.slug.trim()) errs.slug = "Slug is required.";
    else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)) errs.slug = "Use lowercase letters, numbers and hyphens only.";
    if (!form.author.trim()) errs.author = "Author is required.";
    if (!form.content.trim()) errs.content = "Content is required.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast("Please fix the highlighted fields.", "error");
      return;
    }
    const payload: BlogInput = {
      ...form,
      status,
      tags: tagsText.split(",").map((t) => t.trim()).filter(Boolean),
      publishedAt: status === "published" ? form.publishedAt ?? new Date().toISOString() : null,
    };
    setSaving(true);
    try {
      if (id) await blogService.update(id, payload);
      else await blogService.create(payload);
      toast(id ? "Blog post updated." : "Blog post created.");
      router.push("/admin/blogs");
    } catch (err) {
      toast(errorMessage(err), "error");
      setSaving(false);
    }
  }

  return (
    <form noValidate onSubmit={(e) => submit(e, form.status)} className="space-y-6">
      <Card title="Post details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Title" required error={errors.title} className="sm:col-span-2">
            <TextInput value={form.title} error={errors.title} onChange={(e) => { set("title", e.target.value); if (!slugTouched) set("slug", slugify(e.target.value)); }} />
          </Field>
          <Field label="Slug (URL)" required error={errors.slug}>
            <TextInput value={form.slug} error={errors.slug} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value); }} />
          </Field>
          <Field label="Author" required error={errors.author}>
            <TextInput value={form.author} error={errors.author} onChange={(e) => set("author", e.target.value)} />
          </Field>
          <Field label="Category">
            <SelectInput value={form.category} onChange={(e) => set("category", e.target.value)}>
              {BLOG_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </SelectInput>
          </Field>
          <Field label="Tags" hint="Comma separated, e.g. hunza, winter, tips">
            <TextInput value={tagsText} onChange={(e) => setTagsText(e.target.value)} />
          </Field>
          <Field label="Short excerpt" className="sm:col-span-2" hint="Shown on blog cards and the homepage 'Latest Blog Posts' section.">
            <TextArea rows={3} value={form.excerpt} onChange={(e) => set("excerpt", e.target.value)} />
          </Field>
          <Field label="Content" required error={errors.content} className="sm:col-span-2" hint="Plain text or HTML. A rich-text editor (e.g. TipTap) can replace this box - see README.">
            <TextArea rows={14} value={form.content} error={errors.content} onChange={(e) => set("content", e.target.value)} className="font-mono" />
          </Field>
        </div>
      </Card>

      <Card title="Featured image">
        <MediaUploader label="Featured image" value={form.featuredImage ? [form.featuredImage] : []} onChange={(v) => set("featuredImage", v[0] ?? null)} folder="baig-tours/blogs" hint="Recommended 1200x630, max 5 MB." />
      </Card>

      <Card title="SEO meta data">
        <SeoFieldset value={form.seo} onChange={(v) => set("seo", v)} />
      </Card>

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <Button type="button" variant="ghost" onClick={() => router.push("/admin/blogs")} disabled={saving}>Cancel</Button>
        <Button type="button" variant="secondary" loading={saving} onClick={(e) => submit(e as unknown as FormEvent, "draft")}>Save as draft</Button>
        <Button type="button" loading={saving} onClick={(e) => submit(e as unknown as FormEvent, "published")}>{id ? "Save & publish" : "Publish"}</Button>
      </div>
    </form>
  );
}
