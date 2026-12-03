"use client";

import Link from "next/link";
import { useState } from "react";
import { SearchBox, SelectInput, TextInput } from "@/components/forms";
import { Badge, Button, Card, EmptyState, ErrorState, PageHeader, PageLoader, Pagination, TableWrap } from "@/components/ui";
import { useToast } from "@/components/toast";
import { useAsync, useDebounced } from "@/lib/hooks";
import { bookingService } from "@/lib/services/bookings";
import { BOOKING_STATUSES, PAYMENT_STATUSES } from "@/lib/types";
import { downloadCSV, errorMessage, formatCurrency, formatDate } from "@/lib/utils";

export default function BookingsPage() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [exporting, setExporting] = useState(false);
  const q = useDebounced(search);

  const filters = { search: q, status, paymentStatus, dateFrom, dateTo };
  const { data, error, loading, reload } = useAsync(() => bookingService.list({ page, limit: 10, ...filters }), [page, q, status, paymentStatus, dateFrom, dateTo]);

  const reset = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setPage(1);
  };

  async function exportExcel() {
    setExporting(true);
    try {
      const rows = await bookingService.listAll(filters);
      downloadCSV(`baig-tours-bookings-${new Date().toISOString().slice(0, 10)}.csv`, [
        ["Reference", "Package", "Full name", "Phone", "WhatsApp", "Email", "CNIC/Passport", "City", "Adults", "Children", "Travel date", "Status", "Payment", "Total (PKR)", "Paid (PKR)", "Special requests", "Booked on"],
        ...rows.map((b) => [b.reference, b.packageName, b.fullName, b.phone, b.whatsapp, b.email, b.cnicPassport, b.city, b.adults, b.children, b.preferredTravelDate, b.status, b.paymentStatus, b.totalAmount, b.paidAmount, b.specialRequests, b.createdAt.slice(0, 10)]),
      ]);
      toast(`Exported ${rows.length} bookings.`);
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setExporting(false);
    }
  }

  async function exportPdf() {
    // PDF = browser "Save as PDF" on the print view. Prints the currently filtered table.
    window.print();
  }

  return (
    <>
      <PageHeader
        title="Bookings"
        description="Review booking requests, update status and payments."
        actions={
          <>
            <Button variant="secondary" onClick={exportExcel} loading={exporting}>Export Excel</Button>
            <Button variant="secondary" onClick={exportPdf}>Export PDF</Button>
          </>
        }
      />

      <Card className="!p-0">
        <div className="grid gap-3 border-b border-slate-100 p-4 no-print sm:grid-cols-2 lg:grid-cols-5">
          <SearchBox value={search} onChange={reset(setSearch)} placeholder="Name, ref, phone, package" />
          <SelectInput value={status} onChange={(e) => reset(setStatus)(e.target.value)} aria-label="Booking status">
            <option value="all">All statuses</option>
            {BOOKING_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </SelectInput>
          <SelectInput value={paymentStatus} onChange={(e) => reset(setPaymentStatus)(e.target.value)} aria-label="Payment status">
            <option value="all">All payments</option>
            {PAYMENT_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </SelectInput>
          <TextInput type="date" value={dateFrom} onChange={(e) => reset(setDateFrom)(e.target.value)} aria-label="Booked from" />
          <TextInput type="date" value={dateTo} onChange={(e) => reset(setDateTo)(e.target.value)} aria-label="Booked to" />
        </div>

        {loading && !data ? (
          <PageLoader />
        ) : error ? (
          <div className="p-4"><ErrorState message={error} onRetry={reload} /></div>
        ) : data && data.items.length === 0 ? (
          <EmptyState title="No bookings found" description="Adjust the filters or wait for new booking requests." />
        ) : (
          data && (
            <>
              <TableWrap>
                <table className="w-full">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="th">Reference</th>
                      <th className="th">Customer</th>
                      <th className="th">Package</th>
                      <th className="th">Travel date</th>
                      <th className="th">Guests</th>
                      <th className="th">Total</th>
                      <th className="th">Payment</th>
                      <th className="th">Status</th>
                      <th className="th text-right no-print">View</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.items.map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50">
                        <td className="td font-medium">{b.reference}</td>
                        <td className="td">
                          <p className="font-medium text-slate-900">{b.fullName}</p>
                          <p className="text-xs text-slate-400">{b.phone}</p>
                        </td>
                        <td className="td max-w-[220px] truncate">{b.packageName}</td>
                        <td className="td whitespace-nowrap">{formatDate(b.preferredTravelDate)}</td>
                        <td className="td">{b.adults}A{b.children ? ` + ${b.children}C` : ""}</td>
                        <td className="td whitespace-nowrap">{formatCurrency(b.totalAmount)}</td>
                        <td className="td"><Badge value={b.paymentStatus} /></td>
                        <td className="td"><Badge value={b.status} /></td>
                        <td className="td text-right no-print">
                          <Link href={`/admin/bookings/${b.id}`}>
                            <Button variant="ghost" size="sm">Details</Button>
                          </Link>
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
    </>
  );
}
