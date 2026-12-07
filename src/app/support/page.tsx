import type { Metadata } from "next";
import type { LucideIcon } from "lucide-react";
import { ChevronDown, Clock, Facebook, LifeBuoy, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getFaq, getSiteSettings } from "@/lib/site-settings";
import { SupportForm } from "@/components/support-form";
import { SupportTrack } from "@/components/support-track";

export const metadata: Metadata = {
  title: "Support client - VitaNova.ci",
  description: "Posez vos questions à l'équipe VitaNova.ci et suivez les réponses.",
};

export const revalidate = 60;

type ContactItem = { icon: LucideIcon; label: string; value: string; href?: string };

export default async function SupportPage() {
  const [settings, faq] = await Promise.all([getSiteSettings(), getFaq()]);
  const whatsappDigits = settings.whatsapp?.replace(/\D/g, "") ?? "";

  const contacts: ContactItem[] = [];
  if (settings.phone)
    contacts.push({ icon: Phone, label: "Téléphone", value: settings.phone, href: `tel:${settings.phone.replace(/\s/g, "")}` });
  if (whatsappDigits)
    contacts.push({ icon: MessageCircle, label: "WhatsApp", value: settings.whatsapp ?? "", href: `https://wa.me/${whatsappDigits}` });
  if (settings.email)
    contacts.push({ icon: Mail, label: "E-mail", value: settings.email, href: `mailto:${settings.email}` });
  if (settings.facebook_url)
    contacts.push({ icon: Facebook, label: "Facebook", value: "Notre page Facebook", href: settings.facebook_url });
  if (settings.address)
    contacts.push({ icon: MapPin, label: "Adresse", value: settings.address });
  if (settings.opening_hours)
    contacts.push({ icon: Clock, label: "Horaires", value: settings.opening_hours });

  return (
    <main className="py-12 sm:py-16">
      <div className="container">
        <header className="mx-auto max-w-2xl text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-100 text-brand-600">
            <LifeBuoy size={28} aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-3xl font-extrabold text-brand-600 sm:text-4xl">Support client</h1>
          <p className="mt-3 text-slate-600">
            Une question, une inquiétude ? Écrivez-nous, notre équipe vous répond directement sur cette page.
          </p>
        </header>

        {contacts.length > 0 && (
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {contacts.map(({ icon: Icon, label, value, href }) => (
              <li key={label} className="flex items-start gap-4 rounded-2xl bg-white p-5 shadow-sm">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-600">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-500">{label}</p>
                  {href ? (
                    <a
                      href={href}
                      target={href.startsWith("http") ? "_blank" : undefined}
                      rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                      className="break-words font-bold text-brand-700 hover:underline"
                    >
                      {value}
                    </a>
                  ) : (
                    <p className="font-bold text-slate-800">{value}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-12 grid gap-10 lg:grid-cols-5">
          <section className="lg:col-span-3" aria-labelledby="ecrire">
            <h2 id="ecrire" className="mb-4 text-2xl font-bold text-slate-800">
              Nous écrire
            </h2>
            <SupportForm />
          </section>

          <section className="lg:col-span-2" aria-labelledby="faq">
            <h2 id="faq" className="mb-4 text-2xl font-bold text-slate-800">
              Questions fréquentes
            </h2>
            {faq.length === 0 ? (
              <p className="rounded-2xl bg-white p-5 text-slate-500 shadow-sm">
                Les réponses aux questions fréquentes seront bientôt disponibles.
              </p>
            ) : (
              <div className="space-y-3">
                {faq.map((item) => (
                  <details key={item.id} className="group rounded-2xl bg-white p-5 shadow-sm">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold text-slate-800">
                      {item.question}
                      <ChevronDown
                        size={20}
                        className="shrink-0 text-brand-600 transition-transform group-open:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <p className="mt-3 whitespace-pre-line text-slate-600">{item.answer}</p>
                  </details>
                ))}
              </div>
            )}
          </section>
        </div>

        <section className="mx-auto mt-14 max-w-4xl" aria-labelledby="suivi-support">
          <h2 id="suivi-support" className="mb-1 text-2xl font-bold text-slate-800">
            Suivre ma demande
          </h2>
          <p className="mb-4 text-slate-600">
            Entrez la référence reçue après l&apos;envoi et votre numéro de téléphone pour lire notre réponse.
          </p>
          <SupportTrack />
        </section>
      </div>
    </main>
  );
}
