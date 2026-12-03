import { getSettings } from '@/lib/api';
export default async function Footer() {
  const s = await getSettings();
  return (
    <footer className="site-footer">
      © {new Date().getFullYear()} Baig Tours · <a href={`https://wa.me/${s.whatsapp}`}>WhatsApp</a> · {s.phone} · {s.email}
    </footer>
  );
}
