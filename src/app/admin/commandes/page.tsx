"use client";
import { ArrowLeft } from "lucide-react";
import { useEffect,useState } from "react";
import { createClient } from "@/lib/supabase/client";
export default function AdminOrders(){
 const [orders,setOrders]=useState<any[]>([]);const [msg,setMsg]=useState("");
 async function load(){const s=createClient();const {data}=await s.from("orders").select("*").order("created_at",{ascending:false});setOrders(data||[]);}
 useEffect(()=>{load();},[]);
 async function update(id:string,status:string){const s=createClient();const {error}=await s.from("orders").update({status}).eq("id",id);setMsg(error?.message||"Statut mis à jour.");load();}
 return <main className="container py-12"><a href="/admin" className="inline-flex items-center gap-1 font-bold text-brand-700"><ArrowLeft size={16} aria-hidden="true" /> Tableau de bord</a><h1 className="mt-3 text-4xl font-black">Gestion des commandes</h1>{msg&&<p className="mt-4 text-sm">{msg}</p>}<div className="mt-8 space-y-4">{orders.map(o=><article key={o.id} className="rounded-2xl bg-white p-5 shadow-sm"><div className="flex flex-wrap justify-between gap-3"><div><strong className="font-mono">{o.reference}</strong><p className="mt-1 text-sm">{o.customer_name} · {o.phone}</p><p className="text-sm text-slate-500">{o.city}, {o.district} — {o.address}</p></div><strong className="text-brand-700">{Number(o.total_amount).toLocaleString("fr-FR")} FCFA</strong></div><div className="mt-4 flex flex-wrap items-center gap-3"><span className="text-sm">Statut :</span><select value={o.status} onChange={e=>update(o.id,e.target.value)} className="rounded-lg border p-2 text-sm"><option value="pending">En attente</option><option value="confirmed">Confirmée</option><option value="processing">En préparation</option><option value="shipped">Expédiée</option><option value="delivered">Livrée</option><option value="cancelled">Annulée</option></select><span className="text-xs text-slate-500">Paiement : {o.payment_method==="mobile_money"?"Mobile Money":"À la livraison"}</span></div></article>)}</div></main>
}
