"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Eye, EyeOff, Loader2, Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAdminGuard } from "@/lib/use-admin-guard";
import { defaultSettings } from "@/lib/site-settings";
import { fieldClass } from "@/lib/support";
import type { FaqItem, SiteSettings } from "@/lib/types";

/* ---------- Informations générales ---------- */
function SettingsForm() {
  const [s, setS] = useState<SiteSettings>(defaultSettings);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const { data } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
      if (data) setS({ ...defaultSettings, ...(data as Partial<SiteSettings>) });
    })();
  }, []);

  const set = <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) =>
    setS((prev) => ({ ...prev, [key]: value }));
  const text = (v: string | null) => v ?? "";

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const supabase = createClient();
      const clean = (v: string | null) => (v && v.trim() ? v.trim() : null);
      const { error } = await supabase.from("site_settings").upsert(
        {
          id: 1,
          announcement: clean(s.announcement),
          announcement_active: s.announcement_active,
          phone: clean(s.phone),
          whatsapp: clean(s.whatsapp),
          email: clean(s.email),
          address: clean(s.address),
          opening_hours: clean(s.opening_hours),
          facebook_url: clean(s.facebook_url),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );
      if (error) throw error;
      setMessage("Enregistré. Les visiteurs verront les changements d'ici une minute.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Échec de l'enregistrement.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-5 rounded-2xl bg-white p-6 shadow-sm sm:p-8">
      <label className="block text-sm font-semibold">
        Annonce affichée en haut du site
        <input
          value={text(s.announcement)}
          onChange={(e) => set("announcement", e.target.value)}
          maxLength={200}
          placeholder="Ex : Livraison offerte dès 25 000 FCFA cette semaine !"
          className={fieldClass}
        />
      </label>
      <label className="flex items-center gap-3 text-sm font-semibold">
        <input
          type="checkbox"
          checked={s.announcement_active}
          onChange={(e) => set("announcement_active", e.target.checked)}
          className="h-5 w-5 accent-brand-600"
        />
        Afficher l&apos;annonce sur le site
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">
          Téléphone
          <input type="tel" value={text(s.phone)} onChange={(e) => set("phone", e.target.value)} placeholder="+225 07 00 00 00 00" className={fieldClass} />
        </label>
        <label className="block text-sm font-semibold">
          WhatsApp
          <input type="tel" value={text(s.whatsapp)} onChange={(e) => set("whatsapp", e.target.value)} placeholder="+225 07 00 00 00 00" className={fieldClass} />
        </label>
        <label className="block text-sm font-semibold">
          E-mail de contact
          <input type="email" value={text(s.email)} onChange={(e) => set("email", e.target.value)} className={fieldClass} />
        </label>
        <label className="block text-sm font-semibold">
          Adresse
          <input value={text(s.address)} onChange={(e) => set("address", e.target.value)} placeholder="Abidjan, Cocody" className={fieldClass} />
        </label>
      </div>
      <label className="block text-sm font-semibold">
        Lien de votre page Facebook
        <input type="url" value={text(s.facebook_url)} onChange={(e) => set("facebook_url", e.target.value)} placeholder="https://www.facebook.com/votre-page" className={fieldClass} />
      </label>
      <label className="block text-sm font-semibold">
        Horaires
        <input value={text(s.opening_hours)} onChange={(e) => set("opening_hours", e.target.value)} placeholder="Lun - Sam : 8h - 19h" className={fieldClass} />
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 font-bold text-white transition hover:bg-brand-700 disabled:opacity-60"
        >
          {busy ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <Check size={18} aria-hidden="true" />}
          Enregistrer
        </button>
        {message && <span className="text-sm text-slate-500">{message}</span>}
      </div>
    </form>
  );
}

/* ---------- FAQ ---------- */
function FaqRow({
  item,
  onSaved,
  onDeleted,
}: {
  item: FaqItem;
  onSaved: (f: FaqItem) => void;
  onDeleted: (id: string) => void;
}) {
  const [draft, setDraft] = useState(item);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function save() {
    setBusy(true);
    setMessage("");
    const supabase = createClient();
    const { error } = await supabase
      .from("faq_items")
      .update({
        question: draft.question.trim(),
        answer: draft.answer.trim(),
        position: draft.position,
        is_published: draft.is_published,
      })
      .eq("id", item.id);
    setBusy(false);
    if (error) setMessage(error.message);
    else {
      onSaved(draft);
      setMessage("Enregistré");
    }
  }

  async function remove() {
    if (!window.confirm("Supprimer cette question ?")) return;
    const supabase = createClient();
    const { error } = await supabase.from("faq_items").delete().eq("id", item.id);
    if (error) setMessage(error.message);
    else onDeleted(item.id);
  }

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 p-4">
      <input
        value={draft.question}
        onChange={(e) => setDraft({ ...draft, question: e.target.value })}
        aria-label="Question"
        className={`${fieldClass} mt-0 font-semibold`}
      />
      <textarea
        value={draft.answer}
        onChange={(e) => setDraft({ ...draft, answer: e.target.value })}
        aria-label="Réponse"
        rows={3}
        className={`${fieldClass} mt-0`}
      />
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm font-semibold">
          Ordre
          <input
            type="number"
            value={draft.position}
            onChange={(e) => setDraft({ ...draft, position: Number(e.target.value) || 0 })}
            className="w-20 rounded-lg border border-slate-200 p-2"
          />
        </label>
        <button
          type="button"
          onClick={() => setDraft({ ...draft, is_published: !draft.is_published })}
          className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold"
        >
          {draft.is_published ? <Eye size={16} aria-hidden="true" /> : <EyeOff size={16} aria-hidden="true" />}
          {draft.is_published ? "Publiée" : "Masquée"}
        </button>
        <button
          type="button"
          onClick={save}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Check size={16} aria-hidden="true" />}
          Enregistrer
        </button>
        <button type="button" onClick={remove} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50">
          <Trash2 size={16} aria-hidden="true" /> Supprimer
        </button>
        {message && <span className="text-sm text-slate-500">{message}</span>}
      </div>
    </div>
  );
}

function FaqManager() {
  const [items, setItems] = useState<FaqItem[]>([]);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const supabase = createClient();
    const { data, error: err } = await supabase
      .from("faq_items")
      .select("*")
      .order("position", { ascending: true });
    if (err) setError(err.message);
    else setItems((data ?? []) as FaqItem[]);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const supabase = createClient();
    const nextPosition = items.reduce((max, i) => Math.max(max, i.position), 0) + 1;
    const { data, error: err } = await supabase
      .from("faq_items")
      .insert({ question: question.trim(), answer: answer.trim(), position: nextPosition, is_published: true })
      .select()
      .single();
    setBusy(false);
    if (err) setError(err.message);
    else {
      setItems((list) => [...list, data as FaqItem]);
      setQuestion("");
      setAnswer("");
    }
  }

  return (
    <div className="space-y-5">
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {items.map((item) => (
        <FaqRow
          key={item.id}
          item={item}
          onSaved={(u) => setItems((list) => list.map((x) => (x.id === u.id ? u : x)))}
          onDeleted={(id) => setItems((list) => list.filter((x) => x.id !== id))}
        />
      ))}

      <form onSubmit={add} className="space-y-3 rounded-2xl bg-white p-6 shadow-sm">
        <h3 className="font-bold">Ajouter une question</h3>
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          required
          placeholder="Question"
          aria-label="Nouvelle question"
          className={`${fieldClass} mt-0`}
        />
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          required
          rows={3}
          placeholder="Réponse"
          aria-label="Nouvelle réponse"
          className={`${fieldClass} mt-0`}
        />
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 font-bold text-white transition hover:bg-brand-700 disabled:opacity-60"
        >
          {busy ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
          Ajouter
        </button>
      </form>
    </div>
  );
}

export default function AdminInfosPage() {
  const ready = useAdminGuard();
  if (!ready) return <main className="container py-16 text-slate-500">Chargement...</main>;

  return (
    <main className="container py-10 sm:py-12">
      <Link href="/admin" className="inline-flex items-center gap-1 text-sm font-bold text-brand-700">
        <ArrowLeft size={16} aria-hidden="true" /> Tableau de bord
      </Link>
      <h1 className="mt-3 text-3xl font-extrabold text-brand-600 sm:text-4xl">Infos du site</h1>
      <p className="mt-2 text-slate-600">
        Annonce, coordonnées et questions fréquentes affichées sur le site et la page Support.
      </p>

      <div className="mt-8 grid gap-10 xl:grid-cols-2">
        <section aria-labelledby="infos-generales">
          <h2 id="infos-generales" className="mb-4 text-2xl font-bold">
            Informations générales
          </h2>
          <SettingsForm />
        </section>
        <section aria-labelledby="faq-admin">
          <h2 id="faq-admin" className="mb-4 text-2xl font-bold">
            Questions fréquentes (FAQ)
          </h2>
          <FaqManager />
        </section>
      </div>
    </main>
  );
}
