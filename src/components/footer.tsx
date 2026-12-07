import Link from "next/link";
import { Clock, Facebook, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getSiteSettings } from "@/lib/site-settings";

const navLinks = [
  { href: "/", label: "Accueil" },
  { href: "/produits", label: "Nos produits" },
  { href: "/panier", label: "Mon panier" },
  { href: "/suivi", label: "Suivre une commande" },
  { href: "/support", label: "Support client" },
] as const;

export async function Footer() {
  const s = await getSiteSettings();
  const whatsappDigits = s.whatsapp?.replace(/\D/g, "") ?? "";

  return (
    <footer className="bg-brand-900 py-12 text-white/75">
      <div className="container grid gap-10 md:grid-cols-3">
        <div>
          <div className="text-2xl font-extrabold text-white">
            Vita<span className="text-brand-gold">Nova</span>.ci
          </div>
          <p className="mt-3 max-w-sm font-script text-lg text-brand-gold">
            Votre bien-être, notre priorité.
          </p>
          <p className="mt-3 max-w-sm text-sm leading-6">
            Vitamines, minéraux et compléments alimentaires, livrés partout en Côte d&apos;Ivoire.
          </p>
        </div>

        <nav aria-label="Pied de page">
          <h3 className="font-bold text-white">Navigation</h3>
          <ul className="mt-3 flex flex-col gap-2 text-sm">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition-colors hover:text-brand-gold">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3 className="font-bold text-white">Service client</h3>
          <ul className="mt-3 flex flex-col gap-3 text-sm">
            {s.phone && (
              <li className="flex items-start gap-2">
                <Phone size={16} className="mt-0.5 shrink-0 text-brand-gold" aria-hidden="true" />
                <a href={`tel:${s.phone.replace(/\s/g, "")}`} className="hover:text-brand-gold">
                  {s.phone}
                </a>
              </li>
            )}
            {whatsappDigits && (
              <li className="flex items-start gap-2">
                <MessageCircle size={16} className="mt-0.5 shrink-0 text-brand-gold" aria-hidden="true" />
                <a
                  href={`https://wa.me/${whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-brand-gold"
                >
                  WhatsApp
                </a>
              </li>
            )}
            {s.email && (
              <li className="flex items-start gap-2">
                <Mail size={16} className="mt-0.5 shrink-0 text-brand-gold" aria-hidden="true" />
                <a href={`mailto:${s.email}`} className="break-all hover:text-brand-gold">
                  {s.email}
                </a>
              </li>
            )}
            {s.address && (
              <li className="flex items-start gap-2">
                <MapPin size={16} className="mt-0.5 shrink-0 text-brand-gold" aria-hidden="true" />
                <span>{s.address}</span>
              </li>
            )}
            {s.opening_hours && (
              <li className="flex items-start gap-2">
                <Clock size={16} className="mt-0.5 shrink-0 text-brand-gold" aria-hidden="true" />
                <span>{s.opening_hours}</span>
              </li>
            )}
            {s.facebook_url && (
              <li className="flex items-start gap-2">
                <Facebook size={16} className="mt-0.5 shrink-0 text-brand-gold" aria-hidden="true" />
                <a href={s.facebook_url} target="_blank" rel="noopener noreferrer" className="hover:text-brand-gold">
                  Notre page Facebook
                </a>
              </li>
            )}
            <li>
              <Link href="/support" className="font-semibold text-white underline-offset-4 hover:underline">
                Nous écrire
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="container mt-10 border-t border-white/10 pt-5 text-xs">
        © {new Date().getFullYear()} VitaNova.ci — Tous droits réservés.
      </div>
    </footer>
  );
}
