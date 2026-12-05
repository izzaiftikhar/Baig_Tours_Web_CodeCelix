import Link from 'next/link';
import { getSettings } from '@/lib/api';

export default async function Footer() {
  const s = await getSettings();
  const wa = String(s.whatsapp ?? '').replace(/\D/g, '');
  const phone = String(s.phone ?? '').trim();
  const email = String(s.email ?? '').trim();

  const socials = [
    { label: 'Instagram', url: s.instagram || 'https://www.instagram.com/baigtour_pakistan_' },
    { label: 'Facebook', url: s.facebook },
    { label: 'TikTok', url: s.tiktok || 'https://www.tiktok.com/@baigtourspakistan1' },
    { label: 'YouTube', url: s.youtube },
    { label: 'X / Twitter', url: s.twitter },
  ].filter((item) => {
    const url = String(item.url ?? '').trim();
    return /^https?:\/\//i.test(url);
  });

  const hasContact = Boolean(wa || phone || email);

  return (
    <footer className="bt-foot">
      <div className="bt-foot-in">
        <div>
          <Link href="/" className="bt-logo light" aria-label="Baig Tours"><i aria-hidden="true" />Baig Tours</Link>
          <p className="bt-foot-about">
            Group, private, family and honeymoon tours across Pakistan and abroad.
          </p>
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
          {wa && (
            <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          )}
          {phone && <a href={`tel:${phone}`}>{phone}</a>}
          {email && <a href={`mailto:${email}`}>{email}</a>}
          {!hasContact && <Link href="/contact">Send us a message</Link>}

          {socials.length > 0 && (
            <>
              <h4 className="mt-5">Follow us</h4>
              {socials.map((item) => (
                <a
                  key={item.label}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {item.label}
                </a>
              ))}
            </>
          )}
        </div>
      </div>

      <div className="bt-foot-bar">
        &copy; {new Date().getFullYear()} Baig Tours. All rights reserved.
      </div>
    </footer>
  );
}
