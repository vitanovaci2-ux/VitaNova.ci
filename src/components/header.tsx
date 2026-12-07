"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useCart } from "./cart-provider";

const links = [
  { href: "/", label: "Accueil" },
  { href: "/produits", label: "Boutique" },
  { href: "/suivi", label: "Suivre ma commande" },
  { href: "/support", label: "Support" },
] as const;

export function Header() {
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-brand-100 bg-white/95 backdrop-blur">
      <div className="container grid h-20 grid-cols-[auto_1fr_auto] items-center gap-4">
        {/* Logo : hauteur fixe, largeur automatique (ratio conservé) */}
        <Link
          href="/"
          className="flex items-center"
          aria-label="VitaNova.ci - Accueil"
          onClick={() => setOpen(false)}
        >
          <Image
            src="/logo.png"
            alt="VitaNova.ci"
            width={610}
            height={455}
            priority
            className="h-14 w-auto object-contain sm:h-16"
          />
        </Link>

        {/* Navigation desktop, centrée */}
        <nav
          aria-label="Navigation principale"
          className="hidden items-center justify-center gap-8 text-sm font-semibold md:flex"
        >
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`border-b-2 py-1 transition-colors hover:text-brand-600 ${
                isActive(l.href)
                  ? "border-brand-gold text-brand-600"
                  : "border-transparent text-slate-700"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Panier + burger, à droite */}
        <div className="col-start-3 flex items-center gap-2">
          <Link
            href="/panier"
            aria-label={`Panier, ${count} article${count > 1 ? "s" : ""}`}
            className="relative grid h-11 w-11 place-items-center rounded-full bg-brand-50 text-brand-700 transition-colors hover:bg-brand-100"
          >
            <ShoppingBag size={20} aria-hidden="true" />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand-600 px-1 text-xs font-bold text-white">
                {count}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="grid h-11 w-11 place-items-center rounded-full text-slate-700 transition-colors hover:bg-brand-50 md:hidden"
          >
            {open ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Menu mobile */}
      {open && (
        <nav
          id="mobile-menu"
          aria-label="Navigation mobile"
          className="border-t border-brand-100 bg-white md:hidden"
        >
          <div className="container flex flex-col py-2">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={`rounded-lg px-2 py-3 text-sm font-semibold transition-colors hover:bg-brand-50 hover:text-brand-600 ${
                  isActive(l.href) ? "text-brand-600" : "text-slate-700"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
