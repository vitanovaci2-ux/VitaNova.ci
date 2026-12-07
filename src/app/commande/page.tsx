"use client";
import { useState } from "react";
import { useCart } from "@/components/cart-provider";
import { formatFCFA } from "@/lib/money";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function CheckoutPage(){
 const {lines,total,clear}=useCart(); const router=useRouter();
 const [form,setForm]=useState({full_name:"",phone:"",email:"",city:"Abidjan",district:"",address:"",notes:"",payment_method:"cash_on_delivery"});
 const [busy,setBusy]=useState(false); const [error,setError]=useState("");
 const change=(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement>)=>setForm({...form,[e.target.name]:e.target.value});
 async function submit(e:React.FormEvent){e.preventDefault();setError("");if(!lines.length)return;setBusy(true);
  try{
   const supabase=createClient();
   const payload={customer_name:form.full_name,phone:form.phone,email:form.email||null,city:form.city,district:form.district,address:form.address,notes:form.notes||null,payment_method:form.payment_method,status:"pending",total_amount:total,currency:"XOF",items:lines.map(x=>({product_id:x.product.id,name:x.product.name,unit_price:x.product.price,quantity:x.quantity}))};
   const {data,error}=await supabase.rpc("create_public_order",{order_data:payload});
   if(error)throw error;
   clear();router.push(`/commande/confirmation?ref=${encodeURIComponent(data)}`);
  }catch(err){setError(err instanceof Error?err.message:"Impossible d'enregistrer la commande. Vérifiez la configuration Supabase.");}
  finally{setBusy(false);}
 }
 if(!lines.length)return <main className="container py-16 text-center"><h1 className="text-3xl font-black">Votre panier est vide</h1><a href="/produits" className="mt-4 inline-block text-emerald-700">Retour à la boutique</a></main>;
 return <main className="container py-12"><h1 className="text-4xl font-black">Finaliser ma commande</h1><div className="mt-8 grid gap-8 lg:grid-cols-[1fr_350px]"><form onSubmit={submit} className="space-y-5 rounded-2xl bg-white p-6 shadow-sm"><h2 className="text-xl font-bold">Vos coordonnées</h2><div className="grid gap-4 sm:grid-cols-2"><Field label="Nom et prénom *" name="full_name" value={form.full_name} onChange={change} required/><Field label="Téléphone *" name="phone" value={form.phone} onChange={change} required/><Field label="E-mail (facultatif)" name="email" type="email" value={form.email} onChange={change}/><Field label="Ville *" name="city" value={form.city} onChange={change} required/></div><Field label="Commune / quartier *" name="district" value={form.district} onChange={change} required/><Field label="Adresse de livraison *" name="address" value={form.address} onChange={change} required/><label className="block text-sm font-semibold">Mode de paiement<select name="payment_method" value={form.payment_method} onChange={change} className="mt-2 w-full rounded-xl border border-slate-200 p-3"><option value="cash_on_delivery">Paiement à la livraison</option><option value="mobile_money">Mobile Money (instructions après confirmation)</option></select></label><label className="block text-sm font-semibold">Informations complémentaires<textarea name="notes" value={form.notes} onChange={change} rows={3} className="mt-2 w-full rounded-xl border border-slate-200 p-3"/></label>{error&&<p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}<button disabled={busy} className="w-full rounded-xl bg-emerald-600 p-4 font-bold text-white disabled:opacity-50">{busy?"Enregistrement...":"Confirmer ma commande"}</button><p className="text-xs text-slate-500">Le paiement Mobile Money n'est pas débité automatiquement dans cette version. Il sera activé après configuration d'un prestataire de paiement.</p></form><aside className="h-fit rounded-2xl bg-white p-6"><h2 className="text-xl font-black">Votre commande</h2>{lines.map(x=><div key={x.product.id} className="mt-4 flex justify-between gap-3 text-sm"><span>{x.quantity} × {x.product.name}</span><strong>{formatFCFA(x.quantity*x.product.price)}</strong></div>)}<div className="mt-6 flex justify-between border-t pt-4 text-lg font-black"><span>Total</span><span className="text-emerald-700">{formatFCFA(total)}</span></div><p className="mt-3 text-xs text-slate-500">Frais de livraison à confirmer.</p></aside></div></main>;
}
function Field({label,...props}:React.InputHTMLAttributes<HTMLInputElement>&{label:string}){return <label className="block text-sm font-semibold">{label}<input {...props} className="mt-2 w-full rounded-xl border border-slate-200 p-3 font-normal outline-none focus:border-emerald-500"/></label>}
