import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MessageCircle, ShieldCheck, Truck } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type Advantage = {
  icon: LucideIcon;
  title: string;
  text: string;
};

const advantages: Advantage[] = [
  {
    icon: ShieldCheck,
    title: "Qualité garantie",
    text: "Des produits certifiés et testés en laboratoire.",
  },
  {
    icon: Truck,
    title: "Livraison rapide",
    text: "Livraison partout en Côte d'Ivoire sous 24/48h.",
  },
  {
    icon: MessageCircle,
    title: "Support client",
    text: "Une équipe à votre écoute pour vous conseiller.",
  },
];

export default function Home() {
  return (
    <main>
      {/* Hero */}
      <section className="overflow-hidden bg-white">
        <div className="container grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:gap-16 lg:py-24">
          {/* Texte */}
          <div className="text-center lg:text-left">
            <h1 className="font-sans text-4xl font-extrabold leading-tight text-brand-600 sm:text-5xl xl:text-6xl">
              Vitamines, minéraux et{" "}
              <span className="text-brand-gold">compléments</span> de qualité
            </h1>
            <p className="mt-4 font-script text-2xl italic text-brand-600 sm:text-3xl">
              Votre bien-être, notre priorité.
            </p>
            <p className="mx-auto mt-6 max-w-lg text-base text-slate-600 sm:text-lg lg:mx-0">
              Des compléments alimentaires de qualité supérieure pour toute la
              famille, livrés chez vous en Côte d&apos;Ivoire.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row lg:justify-start">
              <Link
                href="/produits"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-8 py-4 font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-brand-700 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
              >
                Découvrir nos produits
                <ArrowRight size={20} aria-hidden="true" />
              </Link>
              <Link
                href="/suivi"
                className="inline-flex items-center justify-center rounded-xl border-2 border-brand-600 px-8 py-4 font-bold text-brand-600 transition hover:bg-brand-600 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
              >
                Suivre ma commande
              </Link>
            </div>
          </div>

          {/* Image : conteneur à ratio fixe, l'image le remplit sans déborder */}
          <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
            <div
              className="absolute inset-0 scale-105 rounded-full bg-brand-100 opacity-60 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl shadow-soft lg:aspect-[5/4]">
              <Image
                src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80"
                alt="Professionnelle de santé souriante"
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Avantages */}
      <section className="bg-brand-50 py-14 sm:py-16">
        <div className="container">
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-8">
            {advantages.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                className="rounded-2xl bg-white p-8 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-soft"
              >
                <span className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full bg-brand-100 text-brand-600">
                  <Icon size={32} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <h3 className="text-xl font-bold text-brand-600">{title}</h3>
                <p className="mt-2 text-slate-600">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
