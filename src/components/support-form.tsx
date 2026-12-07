"use client";

import { useState } from "react";
import { Check, Loader2, Send } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { fieldClass, topicOptions } from "@/lib/support";
import type { TicketTopic } from "@/lib/types";

type FormState = {
  customer_name: string;
  phone: string;
  email: string;
  order_reference: string;
  topic: TicketTopic;
  message: string;
  website: string; // champ piège anti-robots (doit rester vide)
};

const initial: FormState = {
  customer_name: "",
  phone: "",
  email: "",
  order_reference: "",
  topic: "commande",
  message: "",
  website: "",
};

export function SupportForm() {
  const [form, setForm] = useState<FormState>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (form.website) return; // robot détecté
    setBusy(true);
    setError("");
    try {
      const supabase = createClient();
      const { data, error: rpcError } = await supabase.rpc("create_support_ticket", {
        ticket_data: {
          customer_name: form.customer_name,
          phone: form.phone,
          email: form.email,
          order_reference: form.order_reference,
          topic: form.topic,
          message: form.message,
        },
      });
      if (rpcError) throw rpcError;
      setReference(String(data));
      setForm(initial);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Envoi impossible. Veuillez réessayer.");
    } finally {
      setBusy(false);
    }
  }

  if (reference) {
    return (
      <div className="rounded-2xl bg-white p-6 text-center shadow-sm sm:p-8">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-100 text-brand-600">
          <Check size={32} strokeWidth={2.5} aria-hidden="true" />
        </span>
        <h3 className="mt-5 text-xl font-bold text-brand-600">Demande envoyée</h3>
        <p className="mt-2 text-slate-600">
          Notre équipe vous répondra dès que possible. Conservez votre référence pour suivre la réponse :
        </p>
        <p className="mt-4 rounded-xl bg-brand-50 py-3 font-mono text-xl font-bold tracking-wider text-brand-700">
          {reference}
        </p>
        <button
          type="button"
          onClick={() => setReference("")}
          className="mt-6 rounded-xl border-2 border-brand-600 px-6 py-3 font-bold text-brand-600 transition hover:bg-brand-600 hover:text-white"
        >
          Envoyer une autre demande
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">
          Nom complet *
          <input
            value={form.customer_name}
            onChange={(e) => update("customer_name", e.target.value)}
            required
            minLength={2}
            maxLength={100}
            autoComplete="name"
            className={fieldClass}
          />
        </label>
        <label className="block text-sm font-semibold">
          Téléphone *
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            required
            minLength={6}
            maxLength={30}
            autoComplete="tel"
            inputMode="tel"
            className={fieldClass}
          />
        </label>
        <label className="block text-sm font-semibold">
          E-mail (facultatif)
          <input
            type="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            maxLength={200}
            autoComplete="email"
            className={fieldClass}
          />
        </label>
        <label className="block text-sm font-semibold">
          Référence de commande (facultatif)
          <input
            value={form.order_reference}
            onChange={(e) => update("order_reference", e.target.value)}
            maxLength={40}
            placeholder="VN-XXXXXXXXXX"
            className={fieldClass}
          />
        </label>
      </div>

      <label className="block text-sm font-semibold">
        Sujet
        <select
          value={form.topic}
          onChange={(e) => update("topic", e.target.value as TicketTopic)}
          className={fieldClass}
        >
          {topicOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>

      <label className="block text-sm font-semibold">
        Votre message *
        <textarea
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
          required
          minLength={10}
          maxLength={2000}
          rows={5}
          className={fieldClass}
        />
        <span className="mt-1 block text-right text-xs font-normal text-slate-400">
          {form.message.length}/2000
        </span>
      </label>

      {/* Champ piège : invisible pour les humains */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>
          Ne pas remplir
          <input
            tabIndex={-1}
            autoComplete="off"
            value={form.website}
            onChange={(e) => update("website", e.target.value)}
          />
        </label>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-4 font-bold text-white shadow transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? <Loader2 size={20} className="animate-spin" aria-hidden="true" /> : <Send size={20} aria-hidden="true" />}
        {busy ? "Envoi en cours..." : "Envoyer ma demande"}
      </button>
    </form>
  );
}
