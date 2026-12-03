'use client';
import { useState } from 'react';
import { createReview } from '@/lib/api';

export default function ReviewForm({ tour_id }: { tour_id: number }) {
  const [open, setOpen] = useState(false), [sent, setSent] = useState(false), [err, setErr] = useState('');
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try { await createReview({ tour_id, customer_name: String(f.get('name')), rating: Number(f.get('rating')), review_text: String(f.get('text')) }); setSent(true); }
    catch { setErr('Could not send your review. Please try again.'); }
  }
  if (sent) return <p className="ok">Thank you. Your review will appear once an admin approves it.</p>;
  if (!open) return <button className="btn alt" onClick={() => setOpen(true)}>Write a review</button>;
  return (
    <form onSubmit={onSubmit} className="stack">
      <label>Your name<input name="name" required /></label>
      <label>Rating<select name="rating" defaultValue="5">{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select></label>
      <label>Review<textarea name="text" rows={3} required /></label>
      {err && <p className="err">{err}</p>}
      <button className="btn">Submit review</button>
    </form>
  );
}
