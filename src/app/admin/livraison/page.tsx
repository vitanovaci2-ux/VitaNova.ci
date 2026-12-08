"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatFCFA } from "@/lib/money";

export default function AdminDelivery() {
  const [zones, setZones] = useState<any[]>([]);
  const [form, setForm] = useState({ name: "", price: "" });
  const [msg, setMsg] = useState("");

  async function load() {
    const supabase = createClient();
    const { data } = await supabase.from("delivery_zones").select("*").order("price");
    setZones(data || []);
  }

  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    const { error } = await supabase.from("delivery_zones").insert({ name: form.name, price: Number(form.price) });
    if (error) setMsg("Erreur : " + error.message);
    else { setMsg("Zone ajoutée."); setForm({ name: "", price: "" }); load(); }
  }

  async function updatePrice(id: string, newPrice: string) {
    const supabase = createClient();
    await supabase.from("delivery_zones").update({ price: Number(newPrice) }).eq("id", id);
    load();
  }

  async function remove(id: string) {
    if (!confirm("Supprimer cette zone ?")) return;
    const supabase = createClient();
    await supabase.from("delivery_zones").delete().eq("id", id);
    load();
  }

  return (
    <main className="container py-12">
      <a href="/admin" className="font-bold text-emerald-700">← Tableau de bord</a>
      <h1 className="mt-3 text-4xl font-black">Frais de livraison</h1>
      
      <form onSubmit={add} className="mt-8 flex gap-4 rounded-2xl bg-white p-6">
        <input required placeholder="Nom de la zone (ex: Cocody)" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="flex-1 rounded-xl border p-3" />
        <input required type="number" placeholder="Prix (FCFA)" value={form.price} onChange={e => setForm({...form, price: e.target.value})} className="w-40 rounded-xl border p-3" />
        <button className="rounded-xl bg-emerald-600 px-6 font-bold text-white">Ajouter</button>
      </form>
      {msg && <p className="mt-2 text-sm text-emerald-700">{msg}</p>}

      <div className="mt-8 space-y-3">
        {zones.map(z => (
          <div key={z.id} className="flex items-center justify-between rounded-xl bg-white p-4 shadow-sm">
            <span className="font-bold">{z.name}</span>
            <div className="flex items-center gap-4">
              <input 
                type="number" 
                defaultValue={z.price} 
                onBlur={(e) => updatePrice(z.id, e.target.value)}
                className="w-24 rounded-lg border p-2 text-right" 
              />
              <span className="text-sm text-slate-500">FCFA</span>
              <button onClick={() => remove(z.id)} className="text-sm font-bold text-red-600">Suppr.</button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}