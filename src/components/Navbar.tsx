"use client";

import { useState } from "react";

type NavbarProps = {
  currentPath: string;
  onNavigate: (path: string) => void;
};

const Navbar = ({ currentPath, onNavigate }: NavbarProps) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { label: "Home", path: "/" },
    { label: "Tours", path: "/tours" },
    { label: "Destinations", path: "/destinations" },
  ];

  const handleNavigate = (path: string) => {
    onNavigate(path);
    setMenuOpen(false);
  };

  return (
    <header className="relative z-30 bg-[#0B1F33] text-white">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <button
          type="button"
          onClick={() => handleNavigate("/")}
          className="text-left"
          aria-label="Baig Tours home"
        >
          <span className="block text-lg font-bold tracking-[0.12em]">BAIG TOURS</span>
          <span className="block text-[10px] font-semibold tracking-[0.38em] text-[#D6B779]">PAKISTAN</span>
        </button>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          {links.map((link) => {
            const active = link.path === "/destinations"
              ? currentPath.startsWith("/destinations")
              : link.path === "/tours"
                ? currentPath.startsWith("/tours")
                : currentPath === "/";

            return (
              <button
                key={link.path}
                type="button"
                onClick={() => handleNavigate(link.path)}
                className={`text-sm transition-colors hover:text-[#D6B779] ${
                  active ? "text-[#D6B779]" : "text-white/75"
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        <a
          href="tel:+923079222271"
          className="hidden rounded-full bg-[#D6B779] px-5 py-3 text-sm font-semibold text-[#0B1F33] transition hover:bg-[#B99552] md:inline-flex"
        >
          Contact us
        </a>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          className="rounded-md border border-white/20 px-3 py-2 text-sm md:hidden"
          aria-expanded={menuOpen}
          aria-label="Toggle navigation"
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </div>

      {menuOpen && (
        <nav className="border-t border-white/10 bg-[#0B1F33] px-5 py-4 md:hidden" aria-label="Mobile navigation">
          <div className="mx-auto flex max-w-7xl flex-col gap-4">
            {links.map((link) => (
              <button
                key={link.path}
                type="button"
                onClick={() => handleNavigate(link.path)}
                className="text-left text-sm text-white/85 transition-colors hover:text-[#D6B779]"
              >
                {link.label}
              </button>
            ))}
            <a href="tel:+923079222271" className="text-sm text-[#D6B779]">
              0307 9222271
            </a>
          </div>
        </nav>
      )}
    </header>
  );
};

export default Navbar;
