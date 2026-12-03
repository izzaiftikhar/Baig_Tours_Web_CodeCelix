'use client';
import { useState } from 'react';
import { ApiError, createBooking } from '@/lib/api';
import type { BookingInput, Tour } from '@/lib/types';
import { money } from '@/lib/format';

export default function BookingForm({ tour }: { tour: Tour }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [done, setDone] = useState<{ code: string; total: number } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget), s = (k: string) => String(f.get(k) ?? '');
    const input: BookingInput = {
      tour_id: tour.id, full_name: s('full_name'), phone: s('phone'), whatsapp: s('whatsapp'), email: s('email'),
      cnic_passport: s('cnic_passport'), city: s('city'), adults_count: Number(s('adults_count')), children_count: Number(s('children_count')),
      special_requests: s('special_requests'),
    };
    setBusy(true); setErrors([]);
    try { const b = await createBooking(input); setDone({ code: b.booking_code, total: b.total_amount }); }
    catch (err) { setErrors(err instanceof ApiError ? err.messages : ['Something went wrong. Please try again.']); }
    finally { setBusy(false); }
  }

  if (done) return <div className="ok"><b>Request received.</b> Your booking code is <b>{done.code}</b>. Estimated total {money(done.total)}. We will contact you to confirm.</div>;
  if (!open) return <button className="btn block" onClick={() => setOpen(true)}>Request booking</button>;
  return (
    <form onSubmit={onSubmit} className="stack">
      <p>No account needed. Our team confirms by phone or WhatsApp.</p>
      <label>Full name<input name="full_name" required /></label>
      <label>Phone<input name="phone" required /></label>
      <label>WhatsApp<input name="whatsapp" /></label>
      <label>Email<input name="email" type="email" required /></label>
      <label>CNIC / passport (optional)<input name="cnic_passport" /></label>
      <label>City<input name="city" required /></label>
      <label>Adults<input name="adults_count" type="number" min={1} defaultValue={2} required /></label>
      <label>Children<input name="children_count" type="number" min={0} defaultValue={0} /></label>
      <label>Tour departure date<input type="date" value={tour.departure_date} readOnly /></label>
      <label>Special requests<textarea name="special_requests" rows={2} /></label>
      {errors.map((m) => <p key={m} className="err">{m}</p>)}
      <button className="btn block" disabled={busy}>{busy ? 'Sending…' : 'Send booking request'}</button>
    </form>
  );
}
