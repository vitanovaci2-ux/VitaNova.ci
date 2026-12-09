"use client";
import { useState, useEffect } from "react";
import { useCart } from "@/components/cart-provider";
import { formatFCFA } from "@/lib/money";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function CheckoutPage(){
 const {lines,total,clear}=useCart(); const router=useRouter();
 
 const [zones, setZones] = useState<any[]>([]);
 const [shippingFee, setShippingFee] = useState<number>(0);

 useEffect(() => {
   const fetchZones = async () => {
     const supabase = createClient();
     const { data } = await supabase.from('delivery_zones').select('*').eq('is_active', true).order('price', { ascending: true });
     if (data) setZones(data);
   };
   fetchZones();
 }, []);

 const [form,setForm]=useState({full_name:"",phone:"",email:"",city:"Abidjan",district:"",address:"",notes:"",payment_method:"cash_on_delivery"});
 const [busy,setBusy]=useState(false); const [error,setError]=useState("");
 
 const change=(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement>)=>{
   const { name, value } = e.target;
   setForm({...form,[name]:value});
   
   if (name === "district") {
     const selectedZone = zones.find(z => z.name === value);
     setShippingFee(selectedZone ? selectedZone.price : 0);
   }
 };

 async function submit(e:React.FormEvent){
  e.preventDefault();setError("");if(!lines.length)return;setBusy(true);
  try{
   const supabase=createClient();
   const grandTotal = total + shippingFee;

   // NOUVEAU : On nettoie le numéro de téléphone (retire espaces, tirets, points, parenthèses)
   const cleanPhone = form.phone.replace(/[\s\-\.\(\)]/g, '');

   const payload={
     customer_name:form.full_name,
     phone: cleanPhone, // Utilisation du numéro nettoyé
     email:form.email||null,
     city:form.city,
     district:form.district,
     address:form.address,
     notes:form.notes||null,
     payment_method:form.payment_method,
     status:"pending",
     total_amount:grandTotal, 
     shipping_fee: shippingFee,
     currency:"XOF",
     items:lines.map(x=>({product_id:x.product.id,name:x.product.name,unit_price:x.product.price,quantity:x.quantity}))
   };
   
   const {data,error}=await supabase.rpc("create_public_order",{order_data:payload});
   if(error)throw error;

   // Notification Push gratuite (via ntfy.sh)
   fetch('https://ntfy.sh/vitanova-commandes-secret-2026', {
     method: 'POST',
     body: `Nouvelle commande !\nRéf: ${data}\nClient: ${form.full_name}\nTotal: ${grandTotal} FCFA\nVille: ${form.city}`
   }).catch(err => console.error("Erreur notification:", err));

   clear();router.push(`/commande/confirmation?ref=${encodeURIComponent(data)}`);
  }catch(err){setError(err instanceof Error?err.message:"Impossible d'enregistrer la commande. Vérifiez la configuration Supabase.");}
  finally{setBusy(false);}
 }
 
 if(!lines.length)return <main className="container py-16 text-center"><h1 className="text-3xl font-black">Votre panier est vide</h1><a href="/produits" className="mt-4 inline-block text-brand-700">Retour à la boutique</a></main>;
 
 return (
   <main className="container py-12">
     <h1 className="text-4xl font-black">Finaliser ma commande</h1>
     <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_350px]">
       <form onSubmit={submit} className="space-y-5 rounded-2xl bg-white p-6 shadow-sm">
         <h2 className="text-xl font-bold">Vos coordonnées</h2>
         <div className="grid gap-4 sm:grid-cols-2">
           <Field label="Nom et prénom *" name="full_name" value={form.full_name} onChange={change} required/>
           <Field label="Téléphone *" name="phone" value={form.phone} onChange={change} required/>
           <Field label="E-mail (facultatif)" name="email" type="email" value={form.email} onChange={change}/>
           <Field label="Ville *" name="city" value={form.city} onChange={change} required/>
         </div>
         
         <label className="block text-sm font-semibold">
           Commune / Zone de livraison *
           <select name="district" value={form.district} onChange={change} required className="mt-2 w-full rounded-xl border border-slate-200 p-3">
             <option value="">Sélectionnez votre zone</option>
             {zones.map(z => (
               <option key={z.id} value={z.name}>{z.name} (+{formatFCFA(z.price)})</option>
             ))}
           </select>
         </label>
         
         <Field label="Adresse de livraison *" name="address" value={form.address} onChange={change} required/>
         
         <label className="block text-sm font-semibold">Mode de paiement
           <select name="payment_method" value={form.payment_method} onChange={change} className="mt-2 w-full rounded-xl border border-slate-200 p-3">
             <option value="cash_on_delivery">Paiement à la livraison</option>
             <option value="mobile_money">Mobile Money (instructions après confirmation)</option>
           </select>
         </label>
         
         <label className="block text-sm font-semibold">Informations complémentaires
           <textarea name="notes" value={form.notes} onChange={change} rows={3} className="mt-2 w-full rounded-xl border border-slate-200 p-3"/>
         </label>
         
         {error&&<p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
         
         <button disabled={busy} className="w-full rounded-xl bg-brand-600 p-4 font-bold text-white disabled:opacity-50">
           {busy?"Enregistrement...":"Confirmer ma commande"}
         </button>
       </form>

       <aside className="h-fit rounded-2xl bg-white p-6">
         <h2 className="text-xl font-black">Votre commande</h2>
         {lines.map(x=>
           <div key={x.product.id} className="mt-4 flex justify-between gap-3 text-sm">
             <span>{x.quantity} × {x.product.name}</span>
             <strong>{formatFCFA(x.quantity*x.product.price)}</strong>
           </div>
         )}
         
         <div className="mt-6 space-y-2 border-t pt-4 text-sm">
           <div className="flex justify-between text-slate-500">
             <span>Sous-total articles</span>
             <span>{formatFCFA(total)}</span>
           </div>
           <div className="flex justify-between text-slate-500">
             <span>Frais de livraison</span>
             <span>{shippingFee > 0 ? formatFCFA(shippingFee) : "À définir"}</span>
           </div>
         </div>
         
         <div className="mt-4 flex justify-between border-t pt-4 text-lg font-black">
           <span>Total à payer</span>
           <span className="text-brand-700">{formatFCFA(total + shippingFee)}</span>
         </div>
       </aside>
     </div>
   </main>
 );
}
function Field({label,...props}:React.InputHTMLAttributes<HTMLInputElement>&{label:string}){
  return <label className="block text-sm font-semibold">{label}<input {...props} className="mt-2 w-full rounded-xl border border-slate-200 p-3 font-normal outline-none focus:border-brand-500"/></label>
}