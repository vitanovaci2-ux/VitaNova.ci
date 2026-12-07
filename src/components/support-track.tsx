"use client";

import { useState } from "react";
import { Loader2, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { fieldClass, statusLabels, statusStyles, topicLabels } from "@/lib/support";
import type { TrackedTicket } from "@/lib/types";

export function SupportTrack() {
  const [reference, setReference] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ticket, setTicket] = useState<TrackedTicket | null>(null);

  async function search(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setTicket(null);
    try {
      const supabase = createClient();
      const { data, error: rpcError } = await supabase.rpc("track_support_ticket", {
        ticket_reference: reference.trim(),
        customer_phone: phone.trim(),
      });
      if (rpcError) throw rpcError;
      if (!data) throw new Error("Demande introuvable. Vérifiez la référence et le téléphone.");
      setTicket(data as TrackedTicket);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Recherche impossible.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
      <form onSubmit={search} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label className="block text-sm font-semibold">
          Référence de la demande
          <input
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            required
            placeholder="SP-XXXXXXXX"
            className={fieldClass}
          />
        </label>
        <label className="block text-sm font-semibold">
          Téléphone
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            inputMode="tel"
            className={fieldClass}
          />
        </label>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 font-bold text-white transition hover:bg-brand-700 disabled:opacity-60 sm:mb-0"
        >
          {busy ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <Search size={18} aria-hidden="true" />}
          Consulter
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {ticket && (
        <div className="mt-6 space-y-4 rounded-xl border border-brand-100 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono font-bold">{ticket.reference}</p>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyles[ticket.status]}`}>
              {statusLabels[ticket.status]}
            </span>
          </div>
          <p className="text-sm text-slate-500">
            {topicLabels[ticket.topic]} · {new Date(ticket.created_at).toLocaleDateString("fr-FR")}
          </p>
          <div>
            <p className="text-sm font-semibold text-slate-500">Votre message</p>
            <p className="mt-1 whitespace-pre-line text-slate-700">{ticket.message}</p>
          </div>
          <div className="rounded-xl bg-brand-50 p-4">
            <p className="text-sm font-semibold text-brand-700">Réponse de VitaNova.ci</p>
            <p className="mt-1 whitespace-pre-line text-slate-700">
              {ticket.admin_reply ?? "Nous avons bien reçu votre demande. Une réponse sera publiée ici très bientôt."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
