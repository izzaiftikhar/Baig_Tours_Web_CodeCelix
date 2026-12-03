'use client';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ApiError, getBookings, getDashboardStats, getInquiries, getReviews, updateBooking, updateReview } from '@/lib/api';
import { clearToken, getToken } from '@/lib/auth';
import type { Booking, BookingStatus, DashboardStats, Inquiry, PaymentStatus, Review } from '@/lib/types';
import { money } from '@/lib/format';

type Tab = 'overview' | 'bookings' | 'reviews' | 'inquiries';
const BOOKING: BookingStatus[] = ['pending', 'confirmed', 'cancelled', 'completed'];
const PAY: PaymentStatus[] = ['unpaid', 'partially_paid', 'paid'];

export default function AdminDashboard() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('overview');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [error, setError] = useState('');

  const load = useCallback(async (t: string) => {
    try {
      const [s, b, r, i] = await Promise.all([getDashboardStats(t), getBookings(t), getReviews(t), getInquiries(t)]);
      setStats(s); setBookings(b); setReviews(r); setInquiries(i); setError('');
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) { clearToken(); router.replace('/admin/login'); return; }
      setError(e instanceof Error ? e.message : 'Could not load data');
    }
  }, [router]);

  useEffect(() => {
    const t = getToken();
    if (!t) { router.replace('/admin/login'); return; }
    setToken(t); load(t);
  }, [router, load]);

  if (!token) return <p>Checking your login…</p>;
  const act = async (fn: () => Promise<void>) => { try { await fn(); await load(token); } catch (e) { setError(e instanceof Error ? e.message : 'Update failed'); } };

  return (
    <>
      <h1>Admin dashboard</h1>
      <p className="row">
        {(['overview', 'bookings', 'reviews', 'inquiries'] as Tab[]).map((t) => <button key={t} className={`btn sm ${tab === t ? '' : 'alt'}`} onClick={() => setTab(t)}>{t[0].toUpperCase() + t.slice(1)}</button>)}
        <button className="btn sm alt" onClick={() => { clearToken(); router.replace('/admin/login'); }}>Log out</button>
      </p>
      {error && <p className="err">{error}</p>}

      {tab === 'overview' && stats && (
        <div className="stats">
          <div className="card bd"><b>{stats.total_packages}</b>Packages</div>
          <div className="card bd"><b>{stats.total_bookings}</b>Bookings</div>
          <div className="card bd"><b>{stats.pending_count}</b>Pending</div>
          <div className="card bd"><b>{money(stats.total_revenue)}</b>Revenue (paid)</div>
        </div>
      )}

      {tab === 'bookings' && (bookings.length ? (
        <div className="scroll"><table>
          <thead><tr><th>Code</th><th>Guest</th><th>Tour</th><th>Travel date</th><th>Status</th><th>Payment</th></tr></thead>
          <tbody>{bookings.map((b) => (
            <tr key={b.id}>
              <td>{b.booking_code}</td><td>{b.full_name}<br /><small>{b.phone}</small></td><td>{b.tour_title ?? `Tour #${b.tour_id}`}</td><td>{b.preferred_date}</td>
              <td><select value={b.booking_status} onChange={(e) => act(() => updateBooking(token, b.id, { booking_status: e.target.value as BookingStatus }))}>{BOOKING.map((s) => <option key={s}>{s}</option>)}</select></td>
              <td><select value={b.payment_status} onChange={(e) => act(() => updateBooking(token, b.id, { payment_status: e.target.value as PaymentStatus }))}>{PAY.map((s) => <option key={s}>{s}</option>)}</select></td>
            </tr>))}</tbody>
        </table></div>
      ) : <p>No bookings yet.</p>)}

      {tab === 'reviews' && (
        <div className="scroll"><table>
          <thead><tr><th>Customer</th><th>Rating</th><th>Review</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{reviews.map((r) => (
            <tr key={r.id}>
              <td>{r.customer_name}</td><td>{r.rating}</td><td>{r.review_text}</td><td>{r.status}{r.is_featured ? ' · featured' : ''}</td>
              <td className="row">
                <button className="btn sm" onClick={() => act(() => updateReview(token, r.id, { status: 'approved' }))}>Approve</button>
                <button className="btn sm alt" onClick={() => act(() => updateReview(token, r.id, { status: 'rejected' }))}>Reject</button>
                <button className="btn sm alt" onClick={() => act(() => updateReview(token, r.id, { is_featured: !r.is_featured }))}>Feature</button>
              </td>
            </tr>))}</tbody>
        </table></div>
      )}

      {tab === 'inquiries' && (inquiries.length ? (
        <div className="scroll"><table>
          <thead><tr><th>From</th><th>Subject</th><th>Message</th><th>Status</th></tr></thead>
          <tbody>{inquiries.map((q) => <tr key={q.id}><td>{q.name}<br /><small>{q.email}</small></td><td>{q.subject}</td><td>{q.message}</td><td>{q.status}</td></tr>)}</tbody>
        </table></div>
      ) : <p>No inquiries yet.</p>)}
    </>
  );
}
