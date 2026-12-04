'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const links: [string, string][] = [
  ['/', 'Home'], ['/tours', 'Tours'], ['/destinations', 'Destinations'], ['/about', 'About'],
  ['/blog', 'Blog'], ['/gallery', 'Gallery'], ['/testimonials', 'Reviews'], ['/contact', 'Contact'],
];

export default function Header() {
  const pathname = usePathname() ?? '';
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <header className="bt-head">
      <div className="bt-head-in">
        <Link href="/" className="bt-logo" onClick={() => setOpen(false)}>
          <i aria-hidden="true" />
          Baig Tours
        </Link>
        <button
          type="button"
          className="bt-burger"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span /><span /><span />
        </button>
        <nav className={`bt-nav${open ? ' open' : ''}`} aria-label="Main">
          {links.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className="nl"
              aria-current={isActive(href) ? 'page' : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
          <Link href="/booking" className="bt-book" onClick={() => setOpen(false)}>Book a tour</Link>
        </nav>
      </div>
    </header>
  );
}
