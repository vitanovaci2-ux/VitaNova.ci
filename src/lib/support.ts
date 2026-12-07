import type { TicketStatus, TicketTopic } from "./types";

export const topicLabels: Record<TicketTopic, string> = {
  commande: "Ma commande",
  livraison: "Livraison",
  produit: "Un produit",
  paiement: "Paiement",
  autre: "Autre question",
};

export const topicOptions = (Object.keys(topicLabels) as TicketTopic[]).map((value) => ({
  value,
  label: topicLabels[value],
}));

export const statusLabels: Record<TicketStatus, string> = {
  new: "Nouvelle",
  in_progress: "En cours de traitement",
  resolved: "Résolue",
};

export const statusStyles: Record<TicketStatus, string> = {
  new: "bg-amber-100 text-amber-800",
  in_progress: "bg-sky-100 text-sky-800",
  resolved: "bg-brand-100 text-brand-700",
};

export const fieldClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-base outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100";
