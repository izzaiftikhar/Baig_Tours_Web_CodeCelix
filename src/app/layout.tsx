
import type { Metadata } from 'next';
import { Fraunces, Manrope } from 'next/font/google';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { AuthProvider } from '@/components/auth-context';
import './globals.css';
import '../../luxe-hero-v2.css';

const heading = Fraunces({
  subsets: ['latin'],
  variable: '--font-heading',
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
});

const body = Manrope({
  subsets: ['latin'],
  variable: '--font-body',
  weight: ['400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: {
    default: 'Baig Tours',
    template: '%s | Baig Tours',
  },
  description:
    'Discover and book exceptional group, private, family and honeymoon tours across Pakistan and abroad.',
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  ),
  openGraph: {
    title: 'Baig Tours',
    description: 'Discover and book exceptional journeys across Pakistan and abroad.',
    type: 'website',
    siteName: 'Baig Tours',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Baig Tours',
    description: 'Discover and book exceptional journeys across Pakistan and abroad.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable}`}>
      <body>
        <AuthProvider>
          <Header />
          <main>{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
