"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Button, ErrorState, PageLoader } from "@/components/ui";
import { useAsync } from "@/lib/hooks";
import { bookingService } from "@/lib/services/bookings";
import { settingsService } from "@/lib/services/settings";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils";

/** Printable booking voucher. Use the Print button, then "Save as PDF" if a PDF is needed. */
export default function VoucherPage() {
  const { id: idParam } = useParams<{ id: string }>();
  const id = Number(idParam);
  const booking = useAsync(() => bookingService.get(id), [id]);
  const settings = useAsync(() => settingsService.get(), []);

  if ((booking.loading && !booking.data) || (settings.loading && !settings.data)) return <PageLoader />;
  if (booking.error || !booking.data) return <ErrorState message={booking.error ?? "Booking not found."} onRetry={booking.reload} />;

  const b = booking.data;
  const s = settings.data;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex justify-between no-print">
        <Link href={`/admin/bookings/${id}`}><Button variant="ghost">&larr; Back to booking</Button></Link>
        <Button onClick={() => window.print()}>Print / Save as PDF</Button>
      </div>

      <div className="print-area card p-8">
        <header className="flex items-start justify-between border-b-2 border-brand-600 pb-5">
          <div className="flex items-center gap-3">
            {s?.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={s.logo.url} alt="" className="h-12 w-auto" />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-brand-600 text-xl font-bold text-white">B</div>
            )}
            <div>
              <p className="text-xl font-bold text-slate-900">{s?.companyName ?? "Baig Tours"}</p>
              <p className="text-xs text-slate-500">{s?.address}</p>
              <p className="text-xs text-slate-500">{s?.phone} &middot; {s?.email}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-wider text-slate-500">Booking Voucher</p>
            <p className="text-lg font-bold text-brand-700">{b.reference}</p>
            <p className="text-xs text-slate-500">Issued {formatDateTime(b.createdAt)}</p>
          </div>
        </header>

        <section className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Customer</h2>
            <p className="font-semibold text-slate-900">{b.fullName}</p>
            <p className="text-sm text-slate-600">{b.phone}</p>
            <p className="text-sm text-slate-600">{b.email}</p>
            <p className="text-sm text-slate-600">{b.city}</p>
            {b.cnicPassport && <p className="text-sm text-slate-600">CNIC/Passport: {b.cnicPassport}</p>}
          </div>
          <div>
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Tour</h2>
            <p className="font-semibold text-slate-900">{b.packageName}</p>
            <p className="text-sm text-slate-600">Travel date: {formatDate(b.preferredTravelDate)}</p>
            <p className="text-sm text-slate-600">Adults: {b.adults} &middot; Children: {b.children}</p>
            <p className="text-sm text-slate-600">Status: {b.status}</p>
          </div>
        </section>

        <section className="mt-6">
          <table className="w-full text-sm">
            <tbody>
              <tr className="border-t border-slate-200"><td className="py-2 text-slate-600">Total amount</td><td className="py-2 text-right font-medium">{formatCurrency(b.totalAmount)}</td></tr>
              <tr className="border-t border-slate-200"><td className="py-2 text-slate-600">Paid</td><td className="py-2 text-right font-medium">{formatCurrency(b.paidAmount)}</td></tr>
              <tr className="border-t border-slate-200"><td className="py-2 text-slate-600">Balance</td><td className="py-2 text-right text-base font-bold">{formatCurrency(Math.max(b.totalAmount - b.paidAmount, 0))}</td></tr>
              <tr className="border-t border-slate-200"><td className="py-2 text-slate-600">Payment status</td><td className="py-2 text-right font-medium">{b.paymentStatus}</td></tr>
            </tbody>
          </table>
        </section>

        {b.specialRequests && (
          <section className="mt-6">
            <h2 className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">Special requests</h2>
            <p className="text-sm text-slate-700">{b.specialRequests}</p>
          </section>
        )}

        <footer className="mt-10 border-t border-slate-200 pt-4 text-center text-xs text-slate-400">
          Please carry this voucher and a valid ID on the day of travel. {s?.footerContent}
        </footer>
      </div>
    </div>
  );
}
