"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Field, SelectInput, TextInput } from "@/components/forms";
import { Badge, Button, Card, ErrorState, PageHeader, PageLoader } from "@/components/ui";
import { useToast } from "@/components/toast";
import { useAsync } from "@/lib/hooks";
import { bookingService } from "@/lib/services/bookings";
import { BOOKING_STATUSES, BookingStatus, PAYMENT_STATUSES, PaymentStatus } from "@/lib/types";
import { errorMessage, formatCurrency, formatDate, formatDateTime } from "@/lib/utils";

function Row({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <div className="flex justify-between gap-4 border-b border-slate-100 py-2 text-sm last:border-0">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-right font-medium text-slate-800">{value === undefined || value === null || value === "" ? "-" : value}</dd>
    </div>
  );
}

export default function BookingDetailPage() {
  const { id: idParam } = useParams<{ id: string }>();
  const id = Number(idParam);
  const { toast } = useToast();
  const { data, error, loading, reload } = useAsync(() => bookingService.get(id), [id]);

  const [status, setStatus] = useState<BookingStatus>("Pending");
  const [payment, setPayment] = useState<PaymentStatus>("Unpaid");
  const [paid, setPaid] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) {
      setStatus(data.status);
      setPayment(data.paymentStatus);
      setPaid(data.paidAmount);
    }
  }, [data]);

  if (loading && !data) return <PageLoader />;
  if (error || !data) return <ErrorState message={error ?? "Booking not found."} onRetry={reload} />;

  async function save() {
    if (paid < 0 || paid > data!.totalAmount) {
      toast("Paid amount must be between 0 and the total amount.", "error");
      return;
    }
    setSaving(true);
    try {
      await bookingService.update(id, { status, paymentStatus: payment, paidAmount: paid });
      toast("Booking updated. The customer is notified by the backend (email / WhatsApp).");
      reload();
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setSaving(false);
    }
  }

  const waLink = `https://wa.me/${(data.whatsapp ?? "").replace(/\D/g, "").replace(/^0/, "92")}?text=${encodeURIComponent(`Hello ${data.fullName}, this is Baig Tours regarding your booking ${data.reference} (${data.packageName}).`)}`;

  return (
    <>
      <PageHeader
        title={`Booking ${data.reference}`}
        description={`Submitted ${formatDateTime(data.createdAt)}`}
        actions={
          <>
            <Link href="/admin/bookings"><Button variant="ghost">&larr; Back</Button></Link>
            <a href={waLink} target="_blank" rel="noreferrer"><Button variant="secondary">WhatsApp customer</Button></a>
            <Link href={`/admin/bookings/${id}/voucher`}><Button>Print voucher</Button></Link>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card title="Customer details">
            <dl>
              <Row label="Full name" value={data.fullName} />
              <Row label="Phone" value={data.phone} />
              <Row label="WhatsApp" value={data.whatsapp} />
              <Row label="Email" value={data.email} />
              <Row label="CNIC / Passport" value={data.cnicPassport} />
              <Row label="City" value={data.city} />
            </dl>
            {data.customerId && (
              <Link href="/admin/customers" className="mt-3 inline-block text-sm font-medium text-brand-700 hover:underline">View in customers &rarr;</Link>
            )}
          </Card>
          <Card title="Trip details">
            <dl>
              <Row label="Package" value={data.packageName} />
              <Row label="Preferred travel date" value={formatDate(data.preferredTravelDate)} />
              <Row label="Adults" value={data.adults} />
              <Row label="Children" value={data.children} />
              <Row label="Special requests" value={data.specialRequests} />
            </dl>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Status & payment">
            <div className="mb-4 flex gap-2">
              <Badge value={data.status} />
              <Badge value={data.paymentStatus} />
            </div>
            <div className="space-y-4">
              <Field label="Booking status">
                <SelectInput value={status} onChange={(e) => setStatus(e.target.value as BookingStatus)}>
                  {BOOKING_STATUSES.map((s) => <option key={s}>{s}</option>)}
                </SelectInput>
              </Field>
              <Field label="Payment status">
                <SelectInput value={payment} onChange={(e) => setPayment(e.target.value as PaymentStatus)}>
                  {PAYMENT_STATUSES.map((s) => <option key={s}>{s}</option>)}
                </SelectInput>
              </Field>
              <Field label="Amount paid (PKR)" hint={`Total: ${formatCurrency(data.totalAmount)}`}>
                <TextInput type="number" min={0} value={paid} onChange={(e) => setPaid(Number(e.target.value))} />
              </Field>
              <Button onClick={save} loading={saving} className="w-full">Save changes</Button>
            </div>
          </Card>
          <Card title="Amount summary">
            <dl>
              <Row label="Total" value={formatCurrency(data.totalAmount)} />
              <Row label="Paid" value={formatCurrency(data.paidAmount)} />
              <Row label="Balance" value={formatCurrency(Math.max(data.totalAmount - data.paidAmount, 0))} />
            </dl>
          </Card>
        </div>
      </div>
    </>
  );
}
