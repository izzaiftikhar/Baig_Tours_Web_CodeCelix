"use client";

import Link from "next/link";
import { useState } from "react";
import { SearchBox, SelectInput } from "@/components/forms";
import { Badge, Button, Card, ConfirmDialog, EmptyState, ErrorState, PageHeader, PageLoader, Pagination, TableWrap } from "@/components/ui";
import { useToast } from "@/components/toast";
import { useAsync, useDebounced } from "@/lib/hooks";
import { packageService } from "@/lib/services/packages";
import { TOUR_CATEGORIES, TourPackage } from "@/lib/types";
import { errorMessage, formatCurrency, formatDate } from "@/lib/utils";

export default function PackagesPage() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const q = useDebounced(search);
  const [toDelete, setToDelete] = useState<TourPackage | null>(null);
  const [busy, setBusy] = useState(false);

  const { data, error, loading, reload } = useAsync(() => packageService.list({ page, limit: 10, search: q, category, status }), [page, q, category, status]);

  async function confirmDelete() {
    if (!toDelete) return;
    setBusy(true);
    try {
      await packageService.remove(toDelete.id);
      toast("Package deleted.");
      setToDelete(null);
      reload();
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setBusy(false);
    }
  }

  async function duplicate(p: TourPackage) {
    try {
      await packageService.duplicate(p.id);
      toast("Package duplicated as a draft.");
      reload();
    } catch (e) {
      toast(errorMessage(e), "error");
    }
  }

  return (
    <>
      <PageHeader
        title="Tour Packages"
        description="Create, edit, duplicate and remove tour packages."
        actions={
          <Link href="/admin/packages/new">
            <Button>+ New package</Button>
          </Link>
        }
      />

      <Card className="!p-0">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center">
          <SearchBox value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search title or destination" />
          <SelectInput className="sm:w-52" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} aria-label="Filter by category">
            <option value="all">All categories</option>
            {TOUR_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </SelectInput>
          <SelectInput className="sm:w-40" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Filter by status">
            <option value="all">All status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </SelectInput>
        </div>

        {loading && !data ? (
          <PageLoader />
        ) : error ? (
          <div className="p-4">
            <ErrorState message={error} onRetry={reload} />
          </div>
        ) : data && data.items.length === 0 ? (
          <EmptyState title="No packages found" description="Try a different search or create your first package." />
        ) : (
          data && (
            <>
              <TableWrap>
                <table className="w-full">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="th">Package</th>
                      <th className="th">Category</th>
                      <th className="th">Price</th>
                      <th className="th">Seats</th>
                      <th className="th">Departure</th>
                      <th className="th">Status</th>
                      <th className="th text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.items.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="td">
                          <div className="flex items-center gap-3">
                            {p.featuredImage ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={p.featuredImage.url} alt="" className="h-11 w-16 rounded-md object-cover" />
                            ) : (
                              <div className="h-11 w-16 rounded-md bg-slate-100" />
                            )}
                            <div className="min-w-0">
                              <p className="truncate font-medium text-slate-900">{p.title}</p>
                              <p className="text-xs text-slate-400">{p.destination} &middot; {p.durationDays}D/{p.durationNights}N</p>
                            </div>
                          </div>
                        </td>
                        <td className="td">{p.category}</td>
                        <td className="td whitespace-nowrap">
                          {p.discountPrice ? (
                            <>
                              <span className="font-medium">{formatCurrency(p.discountPrice)}</span>
                              <span className="ml-1 text-xs text-slate-400 line-through">{formatCurrency(p.price)}</span>
                            </>
                          ) : (
                            formatCurrency(p.price)
                          )}
                        </td>
                        <td className="td">{p.availableSeats}</td>
                        <td className="td whitespace-nowrap">{formatDate(p.departureDate)}</td>
                        <td className="td">
                          <Badge value={p.status} />
                        </td>
                        <td className="td">
                          <div className="flex justify-end gap-1">
                            <Link href={`/admin/packages/${p.id}`}>
                              <Button variant="ghost" size="sm">Edit</Button>
                            </Link>
                            <Button variant="ghost" size="sm" onClick={() => duplicate(p)}>Duplicate</Button>
                            <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => setToDelete(p)}>Delete</Button>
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

      <ConfirmDialog
        open={!!toDelete}
        title="Delete package?"
        message={`"${toDelete?.title}" will be permanently removed. Existing bookings are kept. This cannot be undone.`}
        loading={busy}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
