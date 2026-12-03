"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { BookIcon, CogIcon, HomeIcon, ImageIcon, PackageIcon, StarIcon, TicketIcon, UsersIcon } from "./icons";

const NAV: { href: string; label: string; icon: ReactNode }[] = [
  { href: "/admin/dashboard", label: "Dashboard", icon: <HomeIcon /> },
  { href: "/admin/packages", label: "Packages", icon: <PackageIcon /> },
  { href: "/admin/bookings", label: "Bookings", icon: <TicketIcon /> },
  { href: "/admin/customers", label: "Customers", icon: <UsersIcon /> },
  { href: "/admin/blogs", label: "Blogs", icon: <BookIcon /> },
  { href: "/admin/gallery", label: "Gallery", icon: <ImageIcon /> },
  { href: "/admin/reviews", label: "Reviews", icon: <StarIcon /> },
  { href: "/admin/settings", label: "Settings", icon: <CogIcon /> },
];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden no-print" onClick={onClose} />}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-brand-900 text-brand-50 transition-transform lg:translate-x-0 no-print",
          open ? "translate-x-0" : "-translate-x-full",
        )}
        aria-label="Main navigation"
      >
        <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
          {/* Replace with the real logo (public/logo.png) once provided */}
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 text-lg font-bold">B</div>
          <div>
            <p className="text-base font-semibold leading-tight">Baig Tours</p>
            <p className="text-[11px] uppercase tracking-wider text-brand-200">Admin Panel</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                  active ? "bg-white/15 text-white" : "text-brand-100 hover:bg-white/10 hover:text-white",
                )}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/10 px-5 py-4 text-xs text-brand-200">CodeCelix &middot; Admin Frontend</div>
      </aside>
    </>
  );
}
