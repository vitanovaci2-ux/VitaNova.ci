import Link from "next/link";
import { redirect } from "next/navigation";
import { Facebook, Info, LifeBuoy, Package, ShoppingBag } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/connexion");

  const { data: profile } = await supabase
    .from("admin_users")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!profile) redirect("/");

  const [{ count: products }, { count: orders }, { count: newTickets }, { data: recent }] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase.from("support_tickets").select("*", { count: "exact", head: true }).eq("status", "new"),
    supabase
      .from("orders")
      .select("reference,status,total_amount,created_at")
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const stats = [
    { label: "Produits", value: String(products ?? 0) },
    { label: "Commandes", value: String(orders ?? 0) },
    { label: "Demandes support à traiter", value: String(newTickets ?? 0) },
    { label: "Compte connecté", value: user.email ?? "Admin" },
  ];

  const actions = [
    { href: "/admin/produits", label: "Gérer les produits", icon: Package, primary: true },
    { href: "/admin/commandes", label: "Gérer les commandes", icon: ShoppingBag, primary: false },
    {
      href: "/admin/support",
      label: newTickets ? `Support client (${newTickets})` : "Support client",
      icon: LifeBuoy,
      primary: false,
    },
    { href: "/admin/facebook", label: "Publications Facebook", icon: Facebook, primary: false },
    { href: "/admin/infos", label: "Infos du site", icon: Info, primary: false },
  ];

  return (
    <main className="container py-10 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-brand-600">Administration</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Tableau de bord</h1>
        </div>
        <form action="/auth/signout" method="post">
          <button className="rounded-xl border bg-white px-4 py-2 font-semibold transition hover:bg-slate-50">
            Déconnexion
          </button>
        </form>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((x) => (
          <div key={x.label} className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">{x.label}</p>
            <p className="mt-2 break-all text-2xl font-extrabold">{x.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        {actions.map(({ href, label, icon: Icon, primary }) => (
          <Link
            key={href}
            href={href}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 font-bold transition ${
              primary
                ? "bg-brand-600 text-white hover:bg-brand-700"
                : "border bg-white text-slate-800 hover:bg-brand-50"
            }`}
          >
            <Icon size={18} aria-hidden="true" />
            {label}
          </Link>
        ))}
      </div>

      <h2 className="mt-10 text-xl font-extrabold">Commandes récentes</h2>
      <div className="mt-4 overflow-x-auto rounded-2xl bg-white">
        <table className="w-full min-w-[480px] text-left text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="p-4">Référence</th>
              <th className="p-4">Statut</th>
              <th className="p-4">Montant</th>
              <th className="p-4">Date</th>
            </tr>
          </thead>
          <tbody>
            {(recent ?? []).map((o) => (
              <tr key={o.reference} className="border-t">
                <td className="p-4 font-mono">{o.reference}</td>
                <td className="p-4">{o.status}</td>
                <td className="p-4">{Number(o.total_amount).toLocaleString("fr-FR")} FCFA</td>
                <td className="p-4">{new Date(o.created_at).toLocaleDateString("fr-FR")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
