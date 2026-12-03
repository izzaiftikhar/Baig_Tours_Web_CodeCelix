"use client";

import Link from "next/link";
import { useState } from "react";
import { SearchBox, SelectInput } from "@/components/forms";
import { Badge, Button, Card, ConfirmDialog, EmptyState, ErrorState, PageHeader, PageLoader, Pagination, TableWrap } from "@/components/ui";
import { useToast } from "@/components/toast";
import { useAsync, useDebounced } from "@/lib/hooks";
import { blogService } from "@/lib/services/blogs";
import { BLOG_CATEGORIES, BlogPost } from "@/lib/types";
import { errorMessage, formatDate } from "@/lib/utils";

export default function BlogsPage() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<BlogPost | null>(null);
  const [busy, setBusy] = useState(false);
  const q = useDebounced(search);

  const { data, error, loading, reload } = useAsync(() => blogService.list({ page, limit: 10, search: q, category }), [page, q, category]);

  async function confirmDelete() {
    if (!toDelete) return;
    setBusy(true);
    try {
      await blogService.remove(toDelete.id);
      toast("Blog post deleted.");
      setToDelete(null);
      reload();
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title="Blog" description="Travel articles, tour guides, visa guides and travel tips." actions={<Link href="/admin/blogs/new"><Button>+ New post</Button></Link>} />
      <Card className="!p-0">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row">
          <SearchBox value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search title or author" />
          <SelectInput className="sm:w-48" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} aria-label="Filter by category">
            <option value="all">All categories</option>
            {BLOG_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </SelectInput>
        </div>
        {loading && !data ? (
          <PageLoader />
        ) : error ? (
          <div className="p-4"><ErrorState message={error} onRetry={reload} /></div>
        ) : data && data.items.length === 0 ? (
          <EmptyState title="No blog posts found" />
        ) : (
          data && (
            <>
              <TableWrap>
                <table className="w-full">
                  <thead className="bg-slate-50">
                    <tr><th className="th">Post</th><th className="th">Category</th><th className="th">Author</th><th className="th">Published</th><th className="th">Status</th><th className="th text-right">Actions</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.items.map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50">
                        <td className="td">
                          <div className="flex items-center gap-3">
                            {b.featuredImage ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={b.featuredImage.url} alt="" className="h-11 w-16 rounded-md object-cover" />
                            ) : (
                              <div className="h-11 w-16 rounded-md bg-slate-100" />
                            )}
                            <p className="max-w-xs truncate font-medium text-slate-900">{b.title}</p>
                          </div>
                        </td>
                        <td className="td">{b.category}</td>
                        <td className="td">{b.author}</td>
                        <td className="td whitespace-nowrap">{formatDate(b.publishedAt)}</td>
                        <td className="td"><Badge value={b.status} /></td>
                        <td className="td">
                          <div className="flex justify-end gap-1">
                            <Link href={`/admin/blogs/${b.id}`}><Button variant="ghost" size="sm">Edit</Button></Link>
                            <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => setToDelete(b)}>Delete</Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableWrap>
              <Pagination page={data.meta.page} totalPages={data.meta.totalPages} total={data.meta.total} onPage={setPage} />
            </>
          )
        )}
      </Card>
      <ConfirmDialog open={!!toDelete} title="Delete blog post?" message={`"${toDelete?.title}" will be permanently removed.`} loading={busy} onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
    </>
  );
}
