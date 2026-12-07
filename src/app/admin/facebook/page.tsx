"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Copy, ExternalLink, Facebook } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAdminGuard } from "@/lib/use-admin-guard";
import { fieldClass } from "@/lib/support";
import type { Product } from "@/lib/types";

type CopyButtonProps = { text: string; label: string };

function CopyButton({ text, label }: CopyButtonProps) {
  const [done, setDone] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      window.setTimeout(() => setDone(false), 1800);
    } catch {
      window.prompt("Copiez ce texte :", text);
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition hover:bg-brand-50"
    >
      {done ? <Check size={16} className="text-brand-600" aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
      {done ? "Copié" : label}
    </button>
  );
}

export default function AdminFacebookPage() {
  const ready = useAdminGuard();
  const [products, setProducts] = useState<Product[]>([]);
  const [campaign, setCampaign] = useState("publication");
  const [origin, setOrigin] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  useEffect(() => {
    if (!ready) return;
    (async () => {
      const supabase = createClient();
      const { data, error: err } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });
      if (err) setError(err.message);
      else setProducts((data ?? []) as Product[]);
    })();
  }, [ready]);

  const slugCampaign = useMemo(
    () => campaign.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "") || "publication",
    [campaign]
  );
  const link = (slug: string) =>
    `${origin}/produits/${slug}?utm_source=facebook&utm_medium=social&utm_campaign=${slugCampaign}`;
  const shopLink = `${origin}/produits?utm_source=facebook&utm_medium=social&utm_campaign=${slugCampaign}`;
  const feedUrl = `${origin}/catalogue.csv`;

  if (!ready) return <main className="container py-16 text-slate-500">Chargement...</main>;

  return (
    <main className="container py-10 sm:py-12">
      <Link href="/admin" className="inline-flex items-center gap-1 text-sm font-bold text-brand-700">
        <ArrowLeft size={16} aria-hidden="true" /> Tableau de bord
      </Link>
      <h1 className="mt-3 flex items-center gap-3 text-3xl font-extrabold text-brand-600 sm:text-4xl">
        <Facebook size={32} aria-hidden="true" /> Publications Facebook
      </h1>
      <p className="mt-2 max-w-3xl text-slate-600">
        Collez ces liens sous vos publications : le client clique et arrive directement sur le produit pour
        commander. L&apos;aperçu (photo, nom, prix) s&apos;affiche automatiquement dans Facebook.
      </p>

      <section className="mt-8 grid gap-5 rounded-2xl bg-white p-6 shadow-sm lg:grid-cols-2">
        <label className="block text-sm font-semibold">
          Nom de la campagne (pour savoir quelle publication ramène des clients)
          <input value={campaign} onChange={(e) => setCampaign(e.target.value)} maxLength={40} className={fieldClass} />
        </label>
        <div className="space-y-2 text-sm">
          <p className="font-semibold">Liens généraux</p>
          <div className="flex flex-wrap items-center gap-2">
            <CopyButton text={shopLink} label="Lien de la boutique" />
            <CopyButton text={feedUrl} label="Lien du catalogue (flux CSV)" />
          </div>
          <p className="break-all text-xs text-slate-400">{feedUrl}</p>
        </div>
      </section>

      {error && (
        <p role="alert" className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <ul className="mt-6 space-y-3">
        {products.length === 0 && !error && (
          <li className="rounded-2xl bg-white p-6 text-slate-500">Aucun produit actif pour le moment.</li>
        )}
        {products.map((p) => {
          const url = link(p.slug);
          const post = `${p.name} - ${Number(p.price).toLocaleString("fr-FR")} FCFA\nCommandez en ligne, livraison partout en Côte d'Ivoire :\n${url}`;
          return (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm">
              <div className="min-w-0">
                <p className="font-bold">{p.name}</p>
                <p className="text-sm text-slate-500">{Number(p.price).toLocaleString("fr-FR")} FCFA</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <CopyButton text={url} label="Copier le lien" />
                <CopyButton text={post} label="Copier le texte" />
                <a
                  href={`/produits/${p.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition hover:bg-brand-50"
                >
                  <ExternalLink size={16} aria-hidden="true" /> Voir
                </a>
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
