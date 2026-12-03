import type { Metadata } from 'next';
import ContactForm from '@/components/ContactForm';
import { getSettings } from '@/lib/api';

export const metadata: Metadata = { title: 'Contact' };

export default async function ContactPage() {
  const s = await getSettings();
  return (
    <>
      <h1>Contact us</h1>
      <div className="two">
        <ContactForm />
        <div className="card bd">
          <b>Reach us directly</b>
          <p>{s.phone}<br />{s.email}</p>
          <a className="btn alt" href={`https://wa.me/${s.whatsapp}`}>Chat on WhatsApp</a>
        </div>
      </div>
    </>
  );
}
