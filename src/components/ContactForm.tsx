'use client';
import { useState } from 'react';
import { ApiError, createInquiry } from '@/lib/api';

export default function ContactForm() {
  const [state, setState] = useState<'idle' | 'sent'>('idle'), [errs, setErrs] = useState<string[]>([]);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form), s = (k: string) => String(f.get(k) ?? '');
    try { await createInquiry({ name: s('name'), email: s('email'), phone: s('phone'), subject: s('subject'), message: s('message') }); form.reset(); setState('sent'); setErrs([]); }
    catch (err) { setErrs(err instanceof ApiError ? err.messages : ['Could not send your message. Please try again.']); }
  }
  return (
    <form onSubmit={onSubmit} className="stack">
      <label>Name<input name="name" required /></label>
      <label>Email<input name="email" type="email" required /></label>
      <label>Phone<input name="phone" /></label>
      <label>Subject<input name="subject" required /></label>
      <label>Message<textarea name="message" rows={4} required /></label>
      {errs.map((m) => <p key={m} className="err">{m}</p>)}
      <button className="btn">Send message</button>
      {state === 'sent' && <p className="ok">Message sent. We usually reply within one working day.</p>}
    </form>
  );
}
