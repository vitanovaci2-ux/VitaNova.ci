"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Loader2, Mail, Phone, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAdminGuard } from "@/lib/use-admin-guard";
import { fieldClass, statusLabels, statusStyles, topicLabels } from "@/lib/support";
import type { SupportTicket, TicketStatus } from "@/lib/types";

type Filter = "all" | TicketStatus;

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "Toutes" },
  { value: "new", label: "Nouvelles" },
  { value: "in_progress", label: "En cours" },
  { value: "resolved", label: "Résolues" },
];

function TicketCard({
  ticket,
  onSaved,
  onDeleted,
}: {
  ticket: SupportTicket;
  onSaved: (t: SupportTicket) => void;
  onDeleted: (id: string) => void;
}) {
  const [reply, setReply] = useState(ticket.admin_reply ?? "");
  const [status, setStatus] = useState<TicketStatus>(ticket.status);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function save() {
    setBusy(true);
    setMessage("");
    try {
      const supabase = createClient();
      const cleanReply = reply.trim() || null;
      const replyChanged = cleanReply !== ticket.admin_reply;
      const patch = {
        status,
        admin_reply: cleanReply,
        replied_at: replyChanged && cleanReply ? new Date().toISOString() : ticket.replied_at,
      };
      const { error } = await supabase.from("support_tickets").update(patch).eq("id", ticket.id);
      if (error) throw error;
      onSaved({ ...ticket, ...patch });
      setMessage("Enregistré");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Échec de l'enregistrement.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm(`Supprimer définitivement la demande ${ticket.reference} ?`)) return;
    const supabase = createClient();
    const { error } = await supabase.from("support_tickets").delete().eq("id", ticket.id);
    if (error) setMessage(error.message);
    else onDeleted(ticket.id);
  }

  return (
    <article className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono font-bold">{ticket.reference}</span>
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyles[ticket.status]}`}>
            {statusLabels[ticket.status]}
          </span>
          <span className="text-sm text-slate-500">{topicLabels[ticket.topic]}</span>
        </div>
        <time className="text-sm text-slate-400" dateTime={ticket.created_at}>
          {new Date(ticket.created_at).toLocaleString("fr-FR")}
        </time>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
        <span className="font-bold">{ticket.customer_name}</span>
        <a href={`tel:${ticket.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-1 text-brand-700 hover:underline">
          <Phone size={14} aria-hidden="true" /> {ticket.phone}
        </a>
        {ticket.email && (
          <a href={`mailto:${ticket.email}`} className="inline-flex items-center gap-1 break-all text-brand-700 hover:underline">
            <Mail size={14} aria-hidden="true" /> {ticket.email}
          </a>
        )}
        {ticket.order_reference && (
          <span className="font-mono text-slate-500">Commande : {ticket.order_reference}</span>
        )}
      </div>

      <p className="mt-4 whitespace-pre-line rounded-xl bg-slate-50 p-4 text-slate-700">{ticket.message}</p>

      <div className="mt-4 grid gap-4 md:grid-cols-[1fr_220px]">
        <label className="block text-sm font-semibold">
          Votre réponse (visible par le client)
          <textarea
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            rows={4}
            maxLength={4000}
            className={fieldClass}
          />
        </label>
        <label className="block text-sm font-semibold">
          Statut
          <select value={status} onChange={(e) => setStatus(e.target.value as TicketStatus)} className={fieldClass}>
            {(Object.keys(statusLabels) as TicketStatus[]).map((s) => (
              <option key={s} value={s}>
                {statusLabels[s]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={save}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 font-bold text-white transition hover:bg-brand-700 disabled:opacity-60"
        >
          {busy ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <Check size={18} aria-hidden="true" />}
          Enregistrer
        </button>
        <button
          type="button"
          onClick={remove}
          className="inline-flex items-center gap-2 rounded-xl border px-4 py-3 font-semibold text-red-600 transition hover:bg-red-50"
        >
          <Trash2 size={18} aria-hidden="true" /> Supprimer
        </button>
        {message && <span className="text-sm text-slate-500">{message}</span>}
      </div>
    </article>
  );
}

export default function AdminSupportPage() {
  const ready = useAdminGuard();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const supabase = createClient();
    const { data, error: err } = await supabase
      .from("support_tickets")
      .select("*")
      .order("created_at", { ascending: false });
    if (err) setError(err.message);
    else setTickets((data ?? []) as SupportTicket[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (ready) void load();
  }, [ready, load]);

  const visible = useMemo(
    () => (filter === "all" ? tickets : tickets.filter((t) => t.status === filter)),
    [tickets, filter]
  );
  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: tickets.length, new: 0, in_progress: 0, resolved: 0 };
    tickets.forEach((t) => (c[t.status] += 1));
    return c;
  }, [tickets]);

  if (!ready) return <main className="container py-16 text-slate-500">Chargement...</main>;

  return (
    <main className="container py-10 sm:py-12">
      <Link href="/admin" className="inline-flex items-center gap-1 text-sm font-bold text-brand-700">
        <ArrowLeft size={16} aria-hidden="true" /> Tableau de bord
      </Link>
      <h1 className="mt-3 text-3xl font-extrabold text-brand-600 sm:text-4xl">Support client</h1>

      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Filtrer les demandes">
        {filters.map((f) => (
          <button
            key={f.value}
            type="button"
            role="tab"
            aria-selected={filter === f.value}
            onClick={() => setFilter(f.value)}
            className={`rounded-full px-4 py-2 text-sm font-bold transition ${
              filter === f.value ? "bg-brand-600 text-white" : "bg-white text-slate-700 hover:bg-brand-100"
            }`}
          >
            {f.label} ({counts[f.value]})
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error} — avez-vous exécuté <code>supabase/support_and_infos.sql</code> ?
        </p>
      )}

      <div className="mt-6 space-y-5">
        {loading && <p className="text-slate-500">Chargement des demandes...</p>}
        {!loading && !error && visible.length === 0 && (
          <p className="rounded-2xl bg-white p-6 text-slate-500">Aucune demande dans cette catégorie.</p>
        )}
        {visible.map((t) => (
          <TicketCard
            key={t.id}
            ticket={t}
            onSaved={(u) => setTickets((list) => list.map((x) => (x.id === u.id ? u : x)))}
            onDeleted={(id) => setTickets((list) => list.filter((x) => x.id !== id))}
          />
        ))}
      </div>
    </main>
  );
}
