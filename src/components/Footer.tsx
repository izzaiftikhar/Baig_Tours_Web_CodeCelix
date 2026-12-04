import Link from 'next/link';
import { getSettings } from '@/lib/api';

export default async function Footer() {
  const s = await getSettings();
  const wa = String(s.whatsapp ?? '').replace(/\D/g, '');
  const phone = String(s.phone ?? '').trim();
  const email = String(s.email ?? '').trim();
  const hasContact = Boolean(wa || phone || email);

  return (
    <footer className="bt-foot">
      <div className="bt-foot-in">
        <div>
          <div className="bt-logo light"><i aria-hidden="true" />Baig Tours</div>
          <p className="bt-foot-about">Group, private, family and honeymoon tours across Pakistan and abroad.</p>
        </div>
        <div>
          <h4>Explore</h4>
          <Link href="/tours">All tours</Link>
          <Link href="/destinations">Destinations</Link>
          <Link href="/gallery">Gallery</Link>
          <Link href="/blog">Blog</Link>
        </div>
        <div>
          <h4>Company</h4>
          <Link href="/about">About us</Link>
          <Link href="/testimonials">Reviews</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/booking">Book a tour</Link>
        </div>
        <div>
          <h4>Get in touch</h4>
          {wa && <a href={`https://wa.me/${wa}`}>WhatsApp</a>}
          {phone && <a href={`tel:${phone}`}>{phone}</a>}
          {email && <a href={`mailto:${email}`}>{email}</a>}
          {!hasContact && <Link href="/contact">Send us a message</Link>}
        </div>
      </div>
      <div className="bt-foot-bar">&copy; {new Date().getFullYear()} Baig Tours. All rights reserved.</div>
    </footer>
  );
}