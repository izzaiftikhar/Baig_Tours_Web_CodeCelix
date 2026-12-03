import Link from 'next/link';
const links = [['/', 'Home'], ['/tours', 'Tours'], ['/destinations', 'Destinations'], ['/about', 'About'], ['/blog', 'Blog'], ['/gallery', 'Gallery'], ['/testimonials', 'Reviews'], ['/contact', 'Contact']];
export default function Header() {
  return (
    <header className="site-header">
      <Link href="/" className="logo">Baig Tours</Link>
      <nav>
        {links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
        <Link href="/booking" className="btn sm gold">Book a tour</Link>
      </nav>
    </header>
  );
}
