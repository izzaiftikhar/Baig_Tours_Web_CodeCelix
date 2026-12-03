"use client";

import { useState } from "react";
import { SearchBox, SelectInput } from "@/components/forms";
import { Badge, Button, Card, ConfirmDialog, EmptyState, ErrorState, PageHeader, PageLoader, Pagination, Stars, TableWrap } from "@/components/ui";
import { useToast } from "@/components/toast";
import { useAsync, useDebounced } from "@/lib/hooks";
import { reviewService } from "@/lib/services/reviews";
import { REVIEW_STATUSES, Review, ReviewStatus } from "@/lib/types";
import { errorMessage, formatDate } from "@/lib/utils";

export default function ReviewsPage() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<Review | null>(null);
  const [busy, setBusy] = useState(false);
  const q = useDebounced(search);

  const { data, error, loading, reload } = useAsync(() => reviewService.list({ page, limit: 10, search: q, status }), [page, q, status]);

  async function setReviewStatus(r: Review, next: ReviewStatus) {
    try {
      await reviewService.setStatus(r.id, next);
      toast(`Review ${next.toLowerCase()}.`);
      reload();
    } catch (e) {
      toast(errorMessage(e), "error");
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setBusy(true);
    try {
      await reviewService.remove(toDelete.id);
      toast("Review deleted.");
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
      <PageHeader title="Reviews" description="Approve, reject or delete customer reviews. Only approved reviews appear on the website." />
      <Card className="!p-0">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row">
          <SearchBox value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Customer, tour or text" />
          <SelectInput className="sm:w-44" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Filter by status">
            <option value="all">All statuses</option>
            {REVIEW_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </SelectInput>
        </div>
        {loading && !data ? (
          <PageLoader />
        ) : error ? (
          <div className="p-4"><ErrorState message={error} onRetry={reload} /></div>
        ) : data && data.items.length === 0 ? (
          <EmptyState title="No reviews found" />
        ) : (
          data && (
            <>
              <TableWrap>
                <table className="w-full">
                  <thead className="bg-slate-50">
                    <tr><th className="th">Customer</th><th className="th">Tour</th><th className="th">Rating</th><th className="th">Review</th><th className="th">Date</th><th className="th">Status</th><th className="th text-right">Actions</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.items.map((r) => (
                      <tr key={r.id} className="align-top hover:bg-slate-50">
                        <td className="td font-medium text-slate-900">{r.customerName}</td>
                        <td className="td max-w-[180px]">{r.tourName}</td>
                        <td className="td"><Stars rating={r.rating} /></td>
                        <td className="td max-w-xs">{r.comment}</td>
                        <td className="td whitespace-nowrap">{formatDate(r.createdAt)}</td>
                        <td className="td"><Badge value={r.status} /></td>
                        <td className="td">
                          <div className="flex justify-end gap-1">
                            {r.status !== "Approved" && <Button variant="ghost" size="sm" className="text-emerald-700 hover:bg-emerald-50" onClick={() => setReviewStatus(r, "Approved")}>Approve</Button>}
                            {r.status !== "Rejected" && <Button variant="ghost" size="sm" className="text-amber-700 hover:bg-amber-50" onClick={() => setReviewStatus(r, "Rejected")}>Reject</Button>}
                            <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => setToDelete(r)}>Delete</Button>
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
      <ConfirmDialog open={!!toDelete} title="Delete review?" message={`The review by ${toDelete?.customerName} will be permanently removed.`} loading={busy} onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
    </>
  );
}
