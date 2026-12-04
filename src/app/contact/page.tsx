import type { Metadata } from 'next';
import PageHero from '@/components/PageHero';
import ContactForm from '@/components/ContactForm';
import { getSettings } from '@/lib/api';

export const metadata: Metadata = { title: 'Contact' };

export default async function ContactPage() {
  const s = await getSettings();
  return (
    <>
      <PageHero image="/images/swat.jpg" title="Let us plan it with you.">
        Send a message or reach us directly. We usually reply the same day.
      </PageHero>
      <div className="lx-contact">
        <div className="lx-formwrap">
          <ContactForm />
        </div>
        <aside className="lx-contact-card">
          <h2>Reach us directly</h2>
          <p>
            {s.phone}
            <br />
            {s.email}
          </p>
          <a className="luxe-button luxe-button-light" href={`https://wa.me/${s.whatsapp}`}>
            Chat on WhatsApp <span>↗</span>
          </a>
        </aside>
      </div>
    </>
  );
}
