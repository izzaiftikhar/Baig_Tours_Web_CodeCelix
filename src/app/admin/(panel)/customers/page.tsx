"use client";

import { useState } from "react";
import { SearchBox, SelectInput } from "@/components/forms";
import { Badge, Card, EmptyState, ErrorState, Modal, PageHeader, PageLoader, Pagination, TableWrap, Button } from "@/components/ui";
import { useAsync, useDebounced } from "@/lib/hooks";
import { customerService } from "@/lib/services/customers";
import type { Customer } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";

function CustomerModal({ customer, onClose }: { customer: Customer | null; onClose: () => void }) {
  const detail = useAsync(() => (customer ? customerService.get(customer.id) : Promise.resolve(null)), [customer?.id]);
  return (
    <Modal open={!!customer} onClose={onClose} title={customer?.name ?? ""} wide footer={<Button variant="secondary" onClick={onClose}>Close</Button>}>
      {detail.loading ? (
        <PageLoader />
      ) : detail.error ? (
        <ErrorState message={detail.error} onRetry={detail.reload} />
      ) : (
        detail.data && (
          <div className="space-y-5">
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-slate-500">Phone</dt><dd className="font-medium">{detail.data.phone}</dd></div>
              <div><dt className="text-slate-500">Email</dt><dd className="font-medium">{detail.data.email}</dd></div>
              <div><dt className="text-slate-500">City</dt><dd className="font-medium">{detail.data.city}</dd></div>
              <div><dt className="text-slate-500">Total paid</dt><dd className="font-medium">{formatCurrency(detail.data.totalSpent)}</dd></div>
            </dl>
            <div>
              <h4 className="mb-2 text-sm font-semibold text-slate-800">Booking history ({detail.data.bookings.length})</h4>
              {detail.data.bookings.length === 0 ? (
                <p className="text-sm text-slate-400">No bookings yet.</p>
              ) : (
                <TableWrap>
                  <table className="w-full">
                    <thead className="bg-slate-50">
                      <tr><th className="th">Ref</th><th className="th">Package</th><th className="th">Travel date</th><th className="th">Status</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {detail.data.bookings.map((b) => (
                        <tr key={b.id}>
                          <td className="td font-medium">{b.reference}</td>
                          <td className="td">{b.packageName}</td>
                          <td className="td whitespace-nowrap">{formatDate(b.preferredTravelDate)}</td>
                          <td className="td"><Badge value={b.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </TableWrap>
              )}
            </div>
          </div>
        )
      )}
    </Modal>
  );
}

export default function CustomersPage() {
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Customer | null>(null);
  const q = useDebounced(search);

  const cities = useAsync(() => customerService.cities(), []);
  const { data, error, loading, reload } = useAsync(() => customerService.list({ page, limit: 10, search: q, city }), [page, q, city]);

  return (
    <>
      <PageHeader title="Customers" description="Customers are created automatically from booking requests." />
      <Card className="!p-0">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row">
          <SearchBox value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Name, email or phone" />
          <SelectInput className="sm:w-48" value={city} onChange={(e) => { setCity(e.target.value); setPage(1); }} aria-label="Filter by city">
            <option value="all">All cities</option>
            {(cities.data ?? []).map((c) => <option key={c}>{c}</option>)}
          </SelectInput>
        </div>
        {loading && !data ? (
          <PageLoader />
        ) : error ? (
          <div className="p-4"><ErrorState message={error} onRetry={reload} /></div>
        ) : data && data.items.length === 0 ? (
          <EmptyState title="No customers found" />
        ) : (
          data && (
            <>
              <TableWrap>
                <table className="w-full">
                  <thead className="bg-slate-50">
                    <tr><th className="th">Name</th><th className="th">Phone</th><th className="th">Email</th><th className="th">City</th><th className="th">Bookings</th><th className="th">Joined</th><th className="th text-right">History</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.items.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50">
                        <td className="td font-medium text-slate-900">{c.name}</td>
                        <td className="td whitespace-nowrap">{c.phone}</td>
                        <td className="td">{c.email}</td>
                        <td className="td">{c.city}</td>
                        <td className="td">{c.totalBookings}</td>
                        <td className="td whitespace-nowrap">{formatDate(c.createdAt)}</td>
                        <td className="td text-right"><Button variant="ghost" size="sm" onClick={() => setSelected(c)}>View</Button></td>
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
      <CustomerModal customer={selected} onClose={() => setSelected(null)} />
    </>
  );
}
